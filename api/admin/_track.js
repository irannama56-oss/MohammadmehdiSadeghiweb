import crypto from "node:crypto";
import {
  readStore,
  writeStore,
  withLock,
  rateCheck,
  dstr,
  getBearer,
  verifyToken,
} from "../_lib.js";
import { pgInsertVisit, dbConfigured } from "../_pg.js";
import { resolveCountry } from "../_country.js";
import { normalizePath, parseUserAgent, parseAcquisition } from "../_ua.js";

const shortHash = (val) =>
  val
    ? crypto.createHash("sha256").update(String(val)).digest("hex").slice(0, 8)
    : "";

const inc = (obj, key, delta = 1) => {
  if (!key) return;
  obj[key] = (Number(obj[key]) || 0) + delta;
};

const ensureObj = (parent, key) => {
  if (!parent[key] || typeof parent[key] !== "object" || Array.isArray(parent[key])) {
    parent[key] = {};
  }
  return parent[key];
};

const pushCapped = (arr, item, max) => {
  if (!item) return;
  if (!arr.includes(item)) {
    arr.push(item);
    if (arr.length > max) arr.splice(0, arr.length - max);
  }
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "method not allowed" });
  }
  const token = getBearer(req) || req.body?.adminToken || "";
  if (token && verifyToken(token)) {
    const body = req.body || {};
    const sessionId = String(body.sessionId || "").trim().slice(0, 100);
    if (sessionId) {
      await withLock("online", async () => {
        const online = await readStore("online.json", {});
        if (online[sessionId]) {
          delete online[sessionId];
          await writeStore("online.json", online);
        }
      });
    }
    return res.json({ ok: true, ignored: "admin" });
  }

  const allowed = await rateCheck(req, "track", true);
  if (!allowed) return res.json({ ok: true });

  const body = req.body || {};
  const p = normalizePath(body.path || "/");
  const sessionId = String(body.sessionId || "").trim().slice(0, 100);
  const visitorId = String(body.visitorId || sessionId || "").trim().slice(0, 100);
  const heartbeat = !!body.heartbeat;
  const isEntry = !!body.entry;
  const engagedSecRaw = Number(body.engagedSec || 0);
  const engagedSec = Number.isFinite(engagedSecRaw)
    ? Math.max(0, Math.min(120, Math.round(engagedSecRaw)))
    : 0;

  const country = resolveCountry(req, body);
  const uaInfo = parseUserAgent(req.headers?.["user-agent"] || "");
  const selfHost = String(req.headers?.["x-forwarded-host"] || req.headers?.host || "");
  const acq = parseAcquisition({
    referrer: body.referrer || "",
    utmSource: body.utmSource || "",
    utmMedium: body.utmMedium || "",
    utmCampaign: body.utmCampaign || "",
    utmTerm: body.utmTerm || "",
    selfHost,
  });

  const sidHash = shortHash(sessionId);
  const uidHash = shortHash(visitorId);
  const now = new Date();
  const nowSec = Math.floor(now.getTime() / 1000);
  const today = dstr(now);

  if (sessionId) {
    await withLock("online", async () => {
      const online = await readStore("online.json", {});
      const prev = online[sessionId] && typeof online[sessionId] === "object"
        ? online[sessionId]
        : null;
      online[sessionId] = {
        seen: nowSec,
        country,
        path: p,
        device: uaInfo.device,
        browser: uaInfo.browser,
        os: uaInfo.os,
        source: heartbeat && prev?.source ? prev.source : acq.source,
        channel: heartbeat && prev?.channel ? prev.channel : acq.channel,
        startedAt: prev?.startedAt || nowSec,
        engagedSec: (Number(prev?.engagedSec) || 0) + (heartbeat ? engagedSec : 0),
        uid: uidHash || prev?.uid || "",
      };
      for (const [sid, val] of Object.entries(online)) {
        const seen = typeof val === "object" && val !== null ? val.seen : Number(val);
        if (nowSec - Number(seen) > 60) delete online[sid];
      }
      await writeStore("online.json", online);
    });
  }

  // Heartbeat updates engagement duration without incrementing pageview counts
  if (heartbeat) {
    if (engagedSec > 0) {
      await withLock("visits", async () => {
        const visits = await readStore("visits.json", { days: {} });
        const day = visits?.days?.[today];
        if (!day || typeof day !== "object") return;
        day.engagedSec = (Number(day.engagedSec) || 0) + engagedSec;
        const pe = ensureObj(day, "pathEngaged");
        inc(pe, p, engagedSec);
        if (Array.isArray(visits.recentVisits) && sidHash) {
          for (let i = visits.recentVisits.length - 1; i >= 0; i--) {
            const rv = visits.recentVisits[i];
            if (rv && rv.sid === sidHash && rv.p === p) {
              rv.eng = Math.min(3600, (Number(rv.eng) || 0) + engagedSec);
              break;
            }
          }
        }
        await writeStore("visits.json", visits);
      });
    }
    return res.json({ ok: true, country });
  }

  if (dbConfigured()) {
    pgInsertVisit({
      visitDate: today,
      visitHour: now.getHours(),
      pagePath: p,
      countryCode: country || "UNKNOWN",
      sessionId: sessionId || "anon",
      ipHash: null,
      userAgent: req.headers?.["user-agent"] || null,
    }).catch(() => {});
  }

  await withLock("visits", async () => {
    const visits = await readStore("visits.json", { days: {} });
    if (!visits.days || typeof visits.days !== "object") visits.days = {};
    if (!visits.seenVisitors || typeof visits.seenVisitors !== "object") visits.seenVisitors = {};
    if (!Array.isArray(visits.recentVisits)) visits.recentVisits = [];

    if (!visits.days[today] || typeof visits.days[today] !== "object") {
      visits.days[today] = { total: 0, paths: {}, hours: {}, countries: {}, visitors: [] };
    }
    const day = visits.days[today];
    const paths = ensureObj(day, "paths");
    const hours = ensureObj(day, "hours");
    const countries = ensureObj(day, "countries");
    const entries = ensureObj(day, "entries");
    const sources = ensureObj(day, "sources");
    const channels = ensureObj(day, "channels");
    const devices = ensureObj(day, "devices");
    const browsers = ensureObj(day, "browsers");
    const osMap = ensureObj(day, "os");
    const referrers = ensureObj(day, "referrers");
    const campaigns = ensureObj(day, "campaigns");
    const searchTerms = ensureObj(day, "searchTerms");
    const pathUnique = ensureObj(day, "pathUnique");
    const pathSources = ensureObj(day, "pathSources");
    const pathCountries = ensureObj(day, "pathCountries");
    const pathDevices = ensureObj(day, "pathDevices");
    const pathBrowsers = ensureObj(day, "pathBrowsers");

    if (!Array.isArray(day.visitors)) day.visitors = [];
    if (!Array.isArray(day.visitorIds)) day.visitorIds = [];

    // Determine new vs returning visitor on entry/first view
    let isReturning = false;
    if (uidHash) {
      const firstSeenDay = visits.seenVisitors[uidHash];
      if (firstSeenDay && firstSeenDay !== today) {
        isReturning = true;
      } else if (!firstSeenDay) {
        visits.seenVisitors[uidHash] = today;
        // Keep seenVisitors bounded at 5,000 oldest pruned
        const keys = Object.keys(visits.seenVisitors);
        if (keys.length > 5000) {
          for (const k of keys.slice(0, keys.length - 5000)) delete visits.seenVisitors[k];
        }
      }
    }

    day.total = (Number(day.total) || 0) + 1;
    inc(paths, p);
    inc(hours, String(now.getHours()).padStart(2, "0"));
    if (country) inc(countries, country);
    if (sessionId) pushCapped(day.visitors, sidHash || sessionId, 5000);
    if (uidHash) pushCapped(day.visitorIds, uidHash, 2500);

    // Count acquisition/entry strictly on external/initial hits (or whenever UTM/external ref exists)
    const countAsAcquisition = isEntry || (!acq.isInternal && acq.source !== "Direct");
    if (isEntry) {
      inc(entries, p);
      if (isReturning) day.returning = (Number(day.returning) || 0) + 1;
      else day.newVisitors = (Number(day.newVisitors) || 0) + 1;
    }
    if (countAsAcquisition) {
      inc(sources, acq.source);
      inc(channels, acq.channel);
      if (acq.refHost) inc(referrers, acq.refHost);
      if (acq.campaign) inc(campaigns, acq.campaign);
      if (acq.term) inc(searchTerms, acq.term);
    }

    inc(devices, uaInfo.device);
    inc(browsers, uaInfo.browser);
    inc(osMap, uaInfo.os);

    // Per-path breakdowns (powers Google Search Console-style URL drilldowns)
    if (!Array.isArray(pathUnique[p])) pathUnique[p] = [];
    if (uidHash || sidHash) pushCapped(pathUnique[p], uidHash || sidHash, 500);

    const ps = ensureObj(pathSources, p);
    inc(ps, countAsAcquisition ? acq.source : "Internal");
    const pc = ensureObj(pathCountries, p);
    if (country) inc(pc, country);
    const pd = ensureObj(pathDevices, p);
    inc(pd, uaInfo.device);
    const pb = ensureObj(pathBrowsers, p);
    inc(pb, uaInfo.browser);

    // Keep rolling recent individual visits (max 300 entries, ultra compact)
    const entryObj = {
      t: now.toISOString(),
      p,
      c: country || "UNKNOWN",
      s: countAsAcquisition ? acq.source : "Internal",
      ch: countAsAcquisition ? acq.channel : "Internal",
      r: acq.refHost || "",
      d: uaInfo.device,
      b: uaInfo.browser,
      o: uaInfo.os,
      sid: sidHash,
      uid: uidHash,
      e: isEntry ? 1 : 0,
      ret: isReturning ? 1 : 0,
      eng: 0,
    };
    if (acq.campaign) entryObj.camp = acq.campaign;
    if (acq.term) entryObj.q = acq.term;

    visits.recentVisits.push(entryObj);
    if (visits.recentVisits.length > 300) {
      visits.recentVisits = visits.recentVisits.slice(-300);
    }

    await writeStore("visits.json", visits);
  });

  res.json({ ok: true, country });
}

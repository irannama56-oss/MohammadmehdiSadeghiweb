import fsp from "node:fs/promises";
import { requireAuth, readStore, writeStore, withLock, storePath, dstr, daysAgo, pad } from "../_lib.js";
import { BUNDLED } from "../_data.js";
import { dbConfigured, pgListBlogPosts, pgListProjects, kvDel } from "../_pg.js";
import { fetchGscData } from "../_gsc.js";
import { formatCountryStats, getCountryName } from "../_country.js";
import { normalizePath, classifyPageType } from "../_ua.js";

const VISIT_FILES = ["visits.json", "online.json", "clicks.json"];

/* In-memory caches to keep /admin/stats snappy even when Postgres is slow */
const CATALOG_TTL_MS = 5 * 60 * 1000;
const STATS_CACHE_TTL_MS = 10 * 1000;
let articlesCache = { ts: 0, data: null };
let projectsCache = { ts: 0, data: null };
const statsResponseCache = new Map(); // cacheKey -> { ts, payload }

async function withTimeout(promise, ms, fallback) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(fallback), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function clearStatsCache() {
  statsResponseCache.clear();
}

const dec = (obj, key, delta = 1) => {
  if (!obj || typeof obj !== "object" || !key) return;
  const next = (Number(obj[key]) || 0) - delta;
  if (next <= 0) delete obj[key];
  else obj[key] = next;
};

async function handleDelete(req, res) {
  clearStatsCache();
  const body = req.body || {};
  const mode = String(body.mode || "").toLowerCase();

  // ── Wipe all analytics (visits, live presence, clicks) ──
  if (mode === "all") {
    const cleared = [];
    for (const f of VISIT_FILES) {
      try {
        await fsp.unlink(storePath(f));
        cleared.push(f);
      } catch {
        /* already gone */
      }
      await kvDel(f).catch(() => {});
    }
    return res.json({ ok: true, mode: "all", cleared });
  }

  // ── Delete a single visit entry & accurately adjust aggregates ──
  if (mode === "visit") {
    const target = body.visit || {};
    const targetTime = String(target.time || "");
    const targetPath = normalizePath(target.path || "/");
    const targetSid = String(target.sessionId || "");
    if (!targetTime) {
      return res.status(400).json({ error: "visit.time is required" });
    }

    let removed = null;
    await withLock("visits", async () => {
      const visits = await readStore("visits.json", { days: {} });
      if (!Array.isArray(visits.recentVisits)) visits.recentVisits = [];

      const idx = visits.recentVisits.findIndex(
        (rv) =>
          rv &&
          rv.t === targetTime &&
          normalizePath(rv.p || "/") === targetPath &&
          (!targetSid || String(rv.sid || "") === targetSid),
      );
      if (idx === -1) return;

      removed = visits.recentVisits.splice(idx, 1)[0];
      const dt = new Date(removed.t);
      const primaryKey = !Number.isNaN(dt.getTime()) ? dstr(dt) : String(removed.t).slice(0, 10);
      const fallbackKey = String(removed.t).slice(0, 10);
      const dayKey = visits.days?.[primaryKey] ? primaryKey : visits.days?.[fallbackKey] ? fallbackKey : null;
      const day = dayKey ? visits.days[dayKey] : null;

      if (day && typeof day === "object") {
        const p = normalizePath(removed.p || "/");
        day.total = Math.max(0, (Number(day.total) || 0) - 1);
        dec(day.paths, p);
        if (!Number.isNaN(dt.getTime())) {
          const hh = String(dt.getHours()).padStart(2, "0");
          dec(day.hours, hh);
        }
        if (removed.c) dec(day.countries, removed.c);
        if (removed.d) dec(day.devices, removed.d);
        if (removed.b) dec(day.browsers, removed.b);
        if (removed.o) dec(day.os, removed.o);

        const eng = Number(removed.eng) || 0;
        if (eng > 0) {
          day.engagedSec = Math.max(0, (Number(day.engagedSec) || 0) - eng);
          dec(day.pathEngaged, p, eng);
        }

        if (removed.e) {
          dec(day.entries, p);
          if (removed.ret) day.returning = Math.max(0, (Number(day.returning) || 0) - 1);
          else day.newVisitors = Math.max(0, (Number(day.newVisitors) || 0) - 1);
        }

        if (removed.s && removed.s !== "Internal") {
          dec(day.sources, removed.s);
          dec(day.channels, removed.ch);
          if (removed.r) dec(day.referrers, removed.r);
          if (removed.camp) dec(day.campaigns, removed.camp);
          if (removed.q) dec(day.searchTerms, removed.q);
        }

        dec(day.pathSources?.[p], removed.s);
        dec(day.pathCountries?.[p], removed.c);
        dec(day.pathDevices?.[p], removed.d);
        dec(day.pathBrowsers?.[p], removed.b);

        // Remove unique IDs only if no remaining visit from the same day shares them
        const sameDayRemaining = visits.recentVisits.filter((rv) => {
          if (!rv?.t) return false;
          const rdt = new Date(rv.t);
          const rk = !Number.isNaN(rdt.getTime()) ? dstr(rdt) : String(rv.t).slice(0, 10);
          return rk === dayKey || String(rv.t).slice(0, 10) === dayKey;
        });

        if (removed.sid && Array.isArray(day.visitors)) {
          const stillHasSid = sameDayRemaining.some((rv) => rv.sid === removed.sid);
          if (!stillHasSid) day.visitors = day.visitors.filter((id) => id !== removed.sid);
        }
        if (removed.uid && Array.isArray(day.visitorIds)) {
          const stillHasUid = sameDayRemaining.some((rv) => rv.uid === removed.uid);
          if (!stillHasUid) day.visitorIds = day.visitorIds.filter((id) => id !== removed.uid);
        }
        const pathUid = removed.uid || removed.sid;
        if (pathUid && Array.isArray(day.pathUnique?.[p])) {
          const stillHasPathUid = sameDayRemaining.some(
            (rv) => normalizePath(rv.p || "/") === p && (rv.uid || rv.sid) === pathUid,
          );
          if (!stillHasPathUid) {
            day.pathUnique[p] = day.pathUnique[p].filter((id) => id !== pathUid);
            if (day.pathUnique[p].length === 0) delete day.pathUnique[p];
          }
        }

        if (day.total <= 0) {
          delete visits.days[dayKey];
        }
      }

      await writeStore("visits.json", visits);
    });

    if (!removed) {
      return res.status(404).json({ error: "visit entry not found" });
    }
    return res.json({ ok: true, mode: "visit", path: targetPath });
  }

  // ── Delete all recorded visits & stats for a single URL ──
  if (mode === "path") {
    const targetPath = normalizePath(body.path || "");
    if (!body.path || !targetPath) {
      return res.status(400).json({ error: "path is required" });
    }

    let removedCount = 0;
    await withLock("visits", async () => {
      const visits = await readStore("visits.json", { days: {} });
      if (!visits.days || typeof visits.days !== "object") return;

      for (const [dk, day] of Object.entries(visits.days)) {
        if (!day || typeof day !== "object") continue;
        const pCount = Number(day.paths?.[targetPath]) || 0;
        if (pCount > 0) {
          removedCount += pCount;
          day.total = Math.max(0, (Number(day.total) || 0) - pCount);
          delete day.paths[targetPath];
        }
        if (day.entries) delete day.entries[targetPath];
        const pEng = Number(day.pathEngaged?.[targetPath]) || 0;
        if (pEng > 0) {
          day.engagedSec = Math.max(0, (Number(day.engagedSec) || 0) - pEng);
          delete day.pathEngaged[targetPath];
        }
        if (day.pathCountries?.[targetPath]) {
          for (const [c, cnt] of Object.entries(day.pathCountries[targetPath])) {
            dec(day.countries, c, Number(cnt) || 0);
          }
          delete day.pathCountries[targetPath];
        }
        if (day.pathSources?.[targetPath]) {
          for (const [s, cnt] of Object.entries(day.pathSources[targetPath])) {
            if (s !== "Internal") dec(day.sources, s, Number(cnt) || 0);
          }
          delete day.pathSources[targetPath];
        }
        if (day.pathDevices?.[targetPath]) {
          for (const [d, cnt] of Object.entries(day.pathDevices[targetPath])) {
            dec(day.devices, d, Number(cnt) || 0);
          }
          delete day.pathDevices[targetPath];
        }
        if (day.pathBrowsers?.[targetPath]) {
          for (const [b, cnt] of Object.entries(day.pathBrowsers[targetPath])) {
            dec(day.browsers, b, Number(cnt) || 0);
          }
          delete day.pathBrowsers[targetPath];
        }
        if (day.pathUnique) delete day.pathUnique[targetPath];

        if (day.total <= 0) delete visits.days[dk];
      }

      if (Array.isArray(visits.recentVisits)) {
        visits.recentVisits = visits.recentVisits.filter(
          (rv) => normalizePath(rv?.p || "/") !== targetPath,
        );
      }

      await writeStore("visits.json", visits);
    });

    return res.json({ ok: true, mode: "path", path: targetPath, removedCount });
  }

  // ── Delete a single click / interaction event ──
  if (mode === "click") {
    const target = body.click || {};
    const tTime = String(target.time || "");
    const tType = String(target.targetType || "");
    const tId = String(target.targetId || "");
    if (!tTime || !tType || !tId) {
      return res.status(400).json({ error: "click.time, targetType and targetId are required" });
    }

    let removed = null;
    await withLock("clicks", async () => {
      const clicks = await readStore("clicks.json", { events: [], summary: {} });
      if (!Array.isArray(clicks.events)) clicks.events = [];
      const idx = clicks.events.findIndex(
        (ev) => ev && ev.time === tTime && ev.targetType === tType && ev.targetId === tId,
      );
      if (idx === -1) return;
      removed = clicks.events.splice(idx, 1)[0];

      const key = `${tType}::${tId}`;
      const s = clicks.summary?.[key];
      if (s) {
        s.total = Math.max(0, (Number(s.total) || 0) - 1);
        const dt = new Date(removed.time);
        const dk = !Number.isNaN(dt.getTime()) ? dstr(dt) : String(removed.time).slice(0, 10);
        if (s.daily) dec(s.daily, dk);
        let todayCount = 0;
        let weekCount = 0;
        for (let i = 0; i < 7; i++) {
          const c = Number(s.daily?.[dstr(daysAgo(i))]) || 0;
          if (i === 0) todayCount = c;
          weekCount += c;
        }
        s.today = todayCount;
        s.week = weekCount;
        if (s.total <= 0) delete clicks.summary[key];
      }
      await writeStore("clicks.json", clicks);
    });

    if (!removed) return res.status(404).json({ error: "click event not found" });
    return res.json({ ok: true, mode: "click" });
  }

  // ── Reset/delete a single click summary item (e.g. one project or button) ──
  if (mode === "clicksummary") {
    const tType = String(body.targetType || "").trim();
    const tId = String(body.targetId || "").trim();
    if (!tType || !tId) {
      return res.status(400).json({ error: "targetType and targetId are required" });
    }
    const key = `${tType}::${tId}`;
    await withLock("clicks", async () => {
      const clicks = await readStore("clicks.json", { events: [], summary: {} });
      if (clicks.summary && typeof clicks.summary === "object") {
        delete clicks.summary[key];
      }
      if (Array.isArray(clicks.events)) {
        clicks.events = clicks.events.filter(
          (ev) => !(ev && ev.targetType === tType && ev.targetId === tId),
        );
      }
      await writeStore("clicks.json", clicks);
    });
    return res.json({ ok: true, mode: "clickSummary", targetId: tId });
  }

  // ── Delete a single search term (utm_term) from storage ──
  if (mode === "term") {
    const term = String(body.term || "").trim();
    if (!term) return res.status(400).json({ error: "term is required" });
    await withLock("visits", async () => {
      const visits = await readStore("visits.json", { days: {} });
      if (visits.days && typeof visits.days === "object") {
        for (const day of Object.values(visits.days)) {
          if (day?.searchTerms && Object.prototype.hasOwnProperty.call(day.searchTerms, term)) {
            delete day.searchTerms[term];
          }
        }
      }
      if (Array.isArray(visits.recentVisits)) {
        for (const rv of visits.recentVisits) {
          if (rv && rv.q === term) delete rv.q;
        }
      }
      await writeStore("visits.json", visits);
    });
    return res.json({ ok: true, mode: "term", term });
  }

  return res.status(400).json({ error: "invalid delete mode" });
}

const pctDelta = (cur, prev) =>
  prev <= 0 ? (cur > 0 ? 100 : 0) : Math.round(((cur - prev) / prev) * 100);

const addMap = (target, source) => {
  if (!source || typeof source !== "object") return;
  for (const [k, v] of Object.entries(source)) {
    const num = Number(v) || 0;
    if (num > 0) target[k] = (target[k] || 0) + num;
  }
};

const toSortedList = (map, total = 0, limit = 20) => {
  const denom = total || Object.values(map).reduce((s, v) => s + (Number(v) || 0), 0);
  return Object.entries(map)
    .filter(([name, count]) => name && Number(count) > 0)
    .map(([name, count]) => {
      const n = Number(count);
      return {
        name,
        total: n,
        percentage: denom > 0 ? Math.round((n / denom) * 1000) / 10 : 0,
      };
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
};

async function loadPublishedArticles() {
  if (articlesCache.data && Date.now() - articlesCache.ts < CATALOG_TTL_MS) {
    return articlesCache.data;
  }
  const bundledRaw = BUNDLED["blog.json"];
  const bundledList = Array.isArray(bundledRaw)
    ? bundledRaw
    : Array.isArray(bundledRaw?.posts)
      ? bundledRaw.posts
      : [];
  const bundledBySlug = new Map(
    bundledList.filter((p) => p && p.slug).map((p) => [p.slug, p]),
  );

  let all = null;
  if (dbConfigured()) {
    all = await withTimeout(pgListBlogPosts().catch(() => null), 2500, null);
  }
  if (!Array.isArray(all) || all.length === 0) {
    all = bundledList;
  } else {
    const seen = new Set();
    all = all.map((dbPost) => {
      if (dbPost?.slug) seen.add(dbPost.slug);
      const b = dbPost?.slug ? bundledBySlug.get(dbPost.slug) : null;
      if (!b) return dbPost;
      const dbUp = dbPost.updatedAt || dbPost.updated_at || "";
      if (b.updatedAt && (!dbUp || String(b.updatedAt) > String(dbUp))) {
        return { ...dbPost, ...b };
      }
      return { ...b, ...dbPost, cover: dbPost.cover || b.cover || "" };
    });
    for (const b of bundledList) {
      if (b && b.slug && b.published !== false && !seen.has(b.slug)) {
        all.push(b);
      }
    }
  }

  const out = (Array.isArray(all) ? all : [])
    .filter((p) => p && p.slug && p.published !== false)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  articlesCache = { ts: Date.now(), data: out };
  return out;
}

async function loadAllProjects() {
  if (projectsCache.data && Date.now() - projectsCache.ts < CATALOG_TTL_MS) {
    return projectsCache.data;
  }
  const readBundled = (key) => {
    const raw = BUNDLED[key];
    return Array.isArray(raw) ? raw : Array.isArray(raw?.projects) ? raw.projects : [];
  };
  let web = readBundled("projects.json");
  let mini = readBundled("mini-projects.json");
  if (dbConfigured()) {
    const [dbWeb, dbMini] = await Promise.all([
      withTimeout(pgListProjects("web").catch(() => null), 2500, null),
      withTimeout(pgListProjects("mini").catch(() => null), 2500, null),
    ]);
    if (Array.isArray(dbWeb) && dbWeb.length > 0) web = dbWeb;
    if (Array.isArray(dbMini) && dbMini.length > 0) mini = dbMini;
  }
  const mapRow = (p, type) => ({
    title: String(p?.title || "").trim(),
    id: String(p?.title || "").toLowerCase().trim().replace(/\s+/g, "-"),
    type,
    url: String(p?.url || "").trim().replace(/^\.\.\//, "/"),
    category: Array.isArray(p?.category) ? p.category : [],
  });
  const out = [
    ...web.filter((p) => p && p.title).map((p) => mapRow(p, "web")),
    ...mini.filter((p) => p && p.title).map((p) => mapRow(p, "mini")),
  ];
  projectsCache = { ts: Date.now(), data: out };
  return out;
}

function dateRangeKeys(fromStr, toStr) {
  const out = [];
  const start = new Date(`${fromStr}T00:00:00`);
  const end = new Date(`${toStr}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return out;
  }
  // Guard against absurd ranges (> 730 days)
  const cur = new Date(start);
  let guard = 0;
  while (cur <= end && guard < 730) {
    out.push(dstr(cur));
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return out;
}

function buildRangeInfo(rangeParam, fromParam, toParam, allDayKeys, today) {
  const todayKey = dstr(today);
  const validDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));

  if (validDate(fromParam) && validDate(toParam) && fromParam <= toParam) {
    const keys = dateRangeKeys(fromParam, toParam);
    const prevEnd = new Date(`${fromParam}T00:00:00`);
    prevEnd.setDate(prevEnd.getDate() - 1);
    const prevStart = new Date(prevEnd);
    prevStart.setDate(prevStart.getDate() - Math.max(0, keys.length - 1));
    return {
      mode: "custom",
      keys,
      prevKeys: dateRangeKeys(dstr(prevStart), dstr(prevEnd)),
      from: fromParam,
      to: toParam,
    };
  }

  const daysWindow = (n) => {
    const keys = [];
    const prevKeys = [];
    for (let i = n - 1; i >= 0; i--) keys.push(dstr(daysAgo(i)));
    for (let i = n * 2 - 1; i >= n; i--) prevKeys.push(dstr(daysAgo(i)));
    return { keys, prevKeys, from: keys[0], to: keys[keys.length - 1] };
  };

  switch (rangeParam) {
    case "24h":
      return { mode: "24h", keys: [todayKey], prevKeys: [dstr(daysAgo(1))], from: todayKey, to: todayKey };
    case "30d":
      return { mode: "30d", ...daysWindow(30) };
    case "90d":
      return { mode: "90d", ...daysWindow(90) };
    case "180d":
      return { mode: "180d", ...daysWindow(180) };
    case "12m":
      return { mode: "12m", ...daysWindow(365) };
    case "all": {
      const sorted = [...allDayKeys].sort();
      return {
        mode: "all",
        keys: sorted,
        prevKeys: [],
        from: sorted[0] || todayKey,
        to: sorted[sorted.length - 1] || todayKey,
      };
    }
    case "7d":
    default:
      return { mode: "7d", ...daysWindow(7) };
  }
}

export default async function handler(req, res) {
  if (requireAuth(req, res) === null) return;
  if (req.method === "DELETE") {
    return handleDelete(req, res);
  }
  if (req.method !== "GET") {
    return res.status(405).json({ error: "method not allowed" });
  }

  res.setHeader("Cache-Control", "no-store");

  const rangeParam = String(req.query?.range || "7d").toLowerCase();
  const fromParam = String(req.query?.from || "").trim();
  const toParam = String(req.query?.to || "").trim();
  const forceRefresh = req.query?.refresh === "1";
  const cacheKey = `${rangeParam}|${fromParam}|${toParam}`;
  if (!forceRefresh) {
    const hit = statsResponseCache.get(cacheKey);
    if (hit && Date.now() - hit.ts < STATS_CACHE_TTL_MS) {
      return res.json(hit.payload);
    }
  }

  const [visitsRaw, onlineRaw, clicksRaw, articles, allProjects] = await Promise.all([
    readStore("visits.json", { days: {} }),
    readStore("online.json", {}),
    readStore("clicks.json", { events: [], summary: {} }),
    loadPublishedArticles(),
    loadAllProjects(),
  ]);

  const visits = visitsRaw && typeof visitsRaw === "object" ? visitsRaw : { days: {} };
  const days = visits.days && typeof visits.days === "object" ? visits.days : {};
  const recentVisitsRaw = Array.isArray(visits.recentVisits) ? visits.recentVisits : [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = dstr(today);
  const yestKey = dstr(daysAgo(1));
  const nowSec = Math.floor(Date.now() / 1000);
  const nowHour = new Date().getHours();

  const allDayKeys = Object.keys(days);
  const activeRange = buildRangeInfo(rangeParam, fromParam, toParam, allDayKeys, today);

  // Fetch real Google Search Console data if service account env vars are configured
  const gscData = await fetchGscData(activeRange.from, activeRange.to);

  /* Global per-day totals & unique sets */
  const dayTotals = {};
  const dayVisitorSets = {};
  const monthTotals = {};
  const monthUniqueSets = {};
  const yearTotals = {};
  const yearUniqueSets = {};
  const allCountriesMap = {};
  const todayCountriesMap = {};
  let totalAllTime = 0;

  for (const [date, info] of Object.entries(days)) {
    const isObj = info && typeof info === "object";
    const total = isObj ? Number(info.total) || 0 : Number(info) || 0;
    dayTotals[date] = total;
    totalAllTime += total;

    const m = date.slice(0, 7);
    const y = date.slice(0, 4);
    monthTotals[m] = (monthTotals[m] || 0) + total;
    yearTotals[y] = (yearTotals[y] || 0) + total;

    if (isObj && Array.isArray(info.visitors)) {
      const set = new Set(info.visitors.map(String));
      dayVisitorSets[date] = set;
      if (!monthUniqueSets[m]) monthUniqueSets[m] = new Set();
      if (!yearUniqueSets[y]) yearUniqueSets[y] = new Set();
      for (const id of set) {
        monthUniqueSets[m].add(id);
        yearUniqueSets[y].add(id);
      }
    }
    if (isObj && info.countries) {
      addMap(allCountriesMap, info.countries);
      if (date === todayKey) addMap(todayCountriesMap, info.countries);
    }
  }

  const uniqueOn = (keys) => {
    const s = new Set();
    for (const k of keys) {
      const set = dayVisitorSets[k];
      if (set) for (const id of set) s.add(id);
    }
    return s.size;
  };

  /* Time-series builder for every range */
  const buildSeries = (n) => {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const key = dstr(daysAgo(i));
      out.push({
        date: key,
        total: dayTotals[key] || 0,
        unique: dayVisitorSets[key]?.size || 0,
      });
    }
    return out;
  };

  // Real rolling 24h series built from yesterday + today's hourly buckets
  const hourly24 = [];
  for (let offset = 23; offset >= 0; offset--) {
    const dt = new Date();
    dt.setMinutes(0, 0, 0);
    dt.setHours(nowHour - offset);
    const dk = dstr(dt);
    const hKey = String(dt.getHours()).padStart(2, "0");
    const dayObj = days[dk];
    const hMap = dayObj && typeof dayObj === "object" && dayObj.hours ? dayObj.hours : {};
    const val = Number(hMap[hKey] ?? hMap[String(dt.getHours())]) || 0;
    hourly24.push({
      hour: `${dk} ${hKey}:00`,
      total: val,
      unique: val,
    });
  }

  const last7 = buildSeries(7);
  const last30 = buildSeries(30);
  const last90 = buildSeries(90);
  const last180 = buildSeries(180);

  const last12Months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    last12Months.push({
      month: key,
      total: monthTotals[key] || 0,
      unique: monthUniqueSets[key]?.size || 0,
    });
  }

  const yearly = Object.entries(yearTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, total]) => ({
      year,
      total,
      unique: yearUniqueSets[year]?.size || 0,
    }));
  if (!yearly.length) yearly.push({ year: String(today.getFullYear()), total: 0, unique: 0 });

  const customDays =
    activeRange.mode === "custom"
      ? activeRange.keys.map((k) => ({
          date: k,
          total: dayTotals[k] || 0,
          unique: dayVisitorSets[k]?.size || 0,
        }))
      : null;

  /* ── Online visitors (active within last 60s) ── */
  const onlineCountriesMap = {};
  const onlineVisitors = [];
  if (onlineRaw && typeof onlineRaw === "object") {
    for (const [sid, val] of Object.entries(onlineRaw)) {
      const isObj = typeof val === "object" && val !== null;
      const seen = Number(isObj ? val.seen : val);
      if (!Number.isFinite(seen) || nowSec - seen > 60) continue;
      const country = isObj && val.country ? String(val.country) : "UNKNOWN";
      onlineCountriesMap[country] = (onlineCountriesMap[country] || 0) + 1;
      onlineVisitors.push({
        id: sid.slice(0, 8),
        path: normalizePath(isObj ? val.path || "/" : "/"),
        country,
        countryName: getCountryName(country),
        source: isObj && val.source ? String(val.source) : "Direct",
        channel: isObj && val.channel ? String(val.channel) : "Direct",
        device: isObj && val.device ? String(val.device) : "Unknown",
        browser: isObj && val.browser ? String(val.browser) : "Unknown",
        os: isObj && val.os ? String(val.os) : "Unknown",
        engagedSec: isObj ? Number(val.engagedSec) || 0 : 0,
        activeSec: isObj && val.startedAt ? Math.max(0, nowSec - Number(val.startedAt)) : 0,
        secondsAgo: Math.max(0, nowSec - seen),
      });
    }
  }
  onlineVisitors.sort((a, b) => a.secondsAgo - b.secondsAgo);
  const onlineNow = onlineVisitors.length;

  /* ── Clicks & interactions ── */
  const clicks = clicksRaw && typeof clicksRaw === "object" ? clicksRaw : { events: [], summary: {} };
  const clickEvents = Array.isArray(clicks.events) ? clicks.events : [];
  const clickSummary =
    clicks.summary && typeof clicks.summary === "object" ? Object.values(clicks.summary) : [];

  const activeKeySet = new Set(activeRange.keys);
  const pathClicksMap = {};
  const pathClickItemsMap = {};
  let rangeClicks = 0;
  let totalClicks = 0;
  let todayClicks = 0;
  let weekClicks = 0;
  const typeMap = {};

  for (const e of clickSummary) {
    const t = e.targetType || "unknown";
    totalClicks += Number(e.total) || 0;
    todayClicks += Number(e.today) || 0;
    weekClicks += Number(e.week) || 0;
    typeMap[t] = (typeMap[t] || 0) + (Number(e.total) || 0);
    if (e.daily && typeof e.daily === "object") {
      for (const [dk, c] of Object.entries(e.daily)) {
        if (activeKeySet.has(dk)) rangeClicks += Number(c) || 0;
      }
    }
  }

  // Group click events by normalized path (for per-URL click counts, CTR & drilldown)
  for (const ev of clickEvents) {
    if (!ev || typeof ev !== "object") continue;
    const dk = ev.time ? String(ev.time).slice(0, 10) : "";
    if (activeRange.mode !== "all" && dk && !activeKeySet.has(dk)) continue;
    const ep = normalizePath(ev.path || "/");
    pathClicksMap[ep] = (pathClicksMap[ep] || 0) + 1;
    if (!pathClickItemsMap[ep]) pathClickItemsMap[ep] = {};
    const label = ev.targetLabel || ev.targetId || "interaction";
    const k = `${ev.targetType || "click"}::${label}`;
    if (!pathClickItemsMap[ep][k]) {
      pathClickItemsMap[ep][k] = {
        type: ev.targetType || "click",
        label,
        total: 0,
      };
    }
    pathClickItemsMap[ep][k].total += 1;
  }

  const topClickItems = [...clickSummary]
    .sort((a, b) => (b.total || 0) - (a.total || 0))
    .slice(0, 15);
  const clicksByType = Object.entries(typeMap)
    .map(([type, total]) => ({ type, total }))
    .sort((a, b) => b.total - a.total);
  const clickTrend = [];
  for (let i = 6; i >= 0; i--) {
    const dk = dstr(daysAgo(i));
    let dayTotal = 0;
    for (const e of clickSummary) dayTotal += (e.daily || {})[dk] || 0;
    clickTrend.push({ date: dk, total: dayTotal });
  }
  const recentClicks = clickEvents.slice(-30).reverse();

  /* Button analytics (backwards compatible) */
  const BUTTON_TYPES = new Set(["button", "submit", "filter"]);
  const buttonPageFrom = (entry, targetId = "") => {
    if (targetId.startsWith("tab-")) return "/about";
    if (targetId.startsWith("filter-")) return "/project";
    if (targetId.startsWith("contact-")) return "/about";
    if (targetId.startsWith("music-")) return "/";
    if (targetId.startsWith("skill-")) return "/about";
    if (targetId.startsWith("404-")) return "/404";
    return entry.path || "/";
  };
  const buttonSummary = [];
  let buttonTotalClicks = 0, buttonTodayClicks = 0, buttonWeekClicks = 0;
  const buttonClicksByPage = {};
  for (const e of clickSummary) {
    if (!BUTTON_TYPES.has(e.targetType || "")) continue;
    const page = buttonPageFrom(e, e.targetId || "");
    buttonSummary.push({
      buttonId: e.targetId,
      label: e.targetLabel || e.targetId,
      page,
      type: e.targetType,
      total: e.total || 0,
      today: e.today || 0,
      week: e.week || 0,
    });
    buttonTotalClicks += e.total || 0;
    buttonTodayClicks += e.today || 0;
    buttonWeekClicks += e.week || 0;
    buttonClicksByPage[page] = (buttonClicksByPage[page] || 0) + (e.total || 0);
  }
  buttonSummary.sort((a, b) => (b.total || 0) - (a.total || 0));
  const clicksByPage = Object.entries(buttonClicksByPage)
    .map(([page, total]) => ({ page, total }))
    .sort((a, b) => b.total - a.total);
  const buttonTrend = [];
  for (let i = 6; i >= 0; i--) {
    const dk = dstr(daysAgo(i));
    let dayTotal = 0;
    for (const e of clickSummary) {
      if (!BUTTON_TYPES.has(e.targetType || "")) continue;
      dayTotal += (e.daily || {})[dk] || 0;
    }
    buttonTrend.push({ date: dk, total: dayTotal });
  }
  const buttonRecentClicks = clickEvents
    .filter((e) => BUTTON_TYPES.has(e?.targetType || ""))
    .slice(-20)
    .reverse()
    .map((e) => ({
      time: e.time || "",
      buttonId: e.targetId || "",
      label: e.targetLabel || e.targetId || "",
      page: e.path || "/",
      sessionId: e.sessionId || "",
    }));

  /* ── Period-scoped aggregation across activeRange.keys ── */
  const pathTotals = {};
  const pathPrevTotals = {};
  const pathUniqueSets = {};
  const pathEntries = {};
  const pathEngaged = {};
  const pathSources = {};
  const pathCountries = {};
  const pathDevices = {};
  const pathBrowsers = {};
  const pathDaily = {};

  const rangeCountriesMap = {};
  const rangeSourcesMap = {};
  const rangeChannelsMap = {};
  const rangeDevicesMap = {};
  const rangeBrowsersMap = {};
  const rangeOsMap = {};
  const rangeReferrersMap = {};
  const rangeCampaignsMap = {};
  const rangeSearchTermsMap = {};
  let rangeViews = 0;
  let rangeEngagedSec = 0;
  let rangeNewVisitors = 0;
  let rangeReturning = 0;

  for (const dk of activeRange.keys) {
    const info = days[dk];
    if (!info || typeof info !== "object") continue;
    rangeViews += Number(info.total) || 0;
    rangeEngagedSec += Number(info.engagedSec) || 0;
    rangeNewVisitors += Number(info.newVisitors) || 0;
    rangeReturning += Number(info.returning) || 0;

    addMap(rangeCountriesMap, info.countries);
    addMap(rangeSourcesMap, info.sources);
    addMap(rangeChannelsMap, info.channels);
    addMap(rangeDevicesMap, info.devices);
    addMap(rangeBrowsersMap, info.browsers);
    addMap(rangeOsMap, info.os);
    addMap(rangeReferrersMap, info.referrers);
    addMap(rangeCampaignsMap, info.campaigns);
    addMap(rangeSearchTermsMap, info.searchTerms);

    if (info.paths && typeof info.paths === "object") {
      for (const [rawP, count] of Object.entries(info.paths)) {
        const p = normalizePath(rawP);
        const c = Number(count) || 0;
        if (c <= 0) continue;
        pathTotals[p] = (pathTotals[p] || 0) + c;
        if (!pathDaily[p]) pathDaily[p] = {};
        pathDaily[p][dk] = (pathDaily[p][dk] || 0) + c;
      }
    }
    if (info.entries && typeof info.entries === "object") {
      for (const [rawP, c] of Object.entries(info.entries)) {
        const p = normalizePath(rawP);
        pathEntries[p] = (pathEntries[p] || 0) + (Number(c) || 0);
      }
    }
    if (info.pathEngaged && typeof info.pathEngaged === "object") {
      for (const [rawP, c] of Object.entries(info.pathEngaged)) {
        const p = normalizePath(rawP);
        pathEngaged[p] = (pathEngaged[p] || 0) + (Number(c) || 0);
      }
    }
    if (info.pathUnique && typeof info.pathUnique === "object") {
      for (const [rawP, arr] of Object.entries(info.pathUnique)) {
        if (!Array.isArray(arr)) continue;
        const p = normalizePath(rawP);
        if (!pathUniqueSets[p]) pathUniqueSets[p] = new Set();
        for (const id of arr) pathUniqueSets[p].add(String(id));
      }
    }
    const mergeNested = (target, src) => {
      if (!src || typeof src !== "object") return;
      for (const [rawP, sub] of Object.entries(src)) {
        const p = normalizePath(rawP);
        if (!target[p]) target[p] = {};
        addMap(target[p], sub);
      }
    };
    mergeNested(pathSources, info.pathSources);
    mergeNested(pathCountries, info.pathCountries);
    mergeNested(pathDevices, info.pathDevices);
    mergeNested(pathBrowsers, info.pathBrowsers);
  }

  let prevRangeViews = 0;
  for (const dk of activeRange.prevKeys) {
    const info = days[dk];
    if (!info || typeof info !== "object") continue;
    prevRangeViews += Number(info.total) || 0;
    if (info.paths && typeof info.paths === "object") {
      for (const [rawP, count] of Object.entries(info.paths)) {
        const p = normalizePath(rawP);
        pathPrevTotals[p] = (pathPrevTotals[p] || 0) + (Number(count) || 0);
      }
    }
  }

  const rangeUnique = uniqueOn(activeRange.keys);
  const prevRangeUnique = uniqueOn(activeRange.prevKeys);
  const rangeDelta = pctDelta(rangeViews, prevRangeViews);
  const rangeUniqueDelta = pctDelta(rangeUnique, prevRangeUnique);
  const avgEngagementSec =
    rangeUnique > 0
      ? Math.round(rangeEngagedSec / rangeUnique)
      : rangeViews > 0
        ? Math.round(rangeEngagedSec / rangeViews)
        : 0;

  /* ── Enrich recent individual visits (newest first) ── */
  const articleByPath = new Map();
  for (const a of articles) {
    articleByPath.set(`/blog/${a.slug}`, a);
  }

  const recentVisits = [...recentVisitsRaw]
    .reverse()
    .map((rv) => {
      const p = normalizePath(rv?.p || "/");
      const art = articleByPath.get(p);
      return {
        time: rv?.t || "",
        path: p,
        title: art?.title || "",
        type: classifyPageType(p),
        country: rv?.c || "UNKNOWN",
        countryName: getCountryName(rv?.c || "UNKNOWN"),
        source: rv?.s || "Direct",
        channel: rv?.ch || "Direct",
        refHost: rv?.r || "",
        device: rv?.d || "Unknown",
        browser: rv?.b || "Unknown",
        os: rv?.o || "Unknown",
        sessionId: rv?.sid || "",
        visitorId: rv?.uid || "",
        isEntry: Boolean(rv?.e),
        isReturning: Boolean(rv?.ret),
        engagedSec: Number(rv?.eng) || 0,
        campaign: rv?.camp || "",
        term: rv?.q || "",
      };
    });

  // Group recent visits & lastSeen by path
  const pathLastSeen = {};
  const pathRecentMap = {};
  for (const rv of recentVisits) {
    if (!pathLastSeen[rv.path] && rv.time) pathLastSeen[rv.path] = rv.time;
    if (!pathRecentMap[rv.path]) pathRecentMap[rv.path] = [];
    if (pathRecentMap[rv.path].length < 25) pathRecentMap[rv.path].push(rv);
  }

  /* ── Build Search Console-style per-URL Pages table ── */
  const allKnownPaths = new Set([
    ...Object.keys(pathTotals),
    ...Object.keys(pathClicksMap),
    ...articles.map((a) => `/blog/${a.slug}`),
  ]);

  const trendKeys =
    activeRange.mode === "24h"
      ? buildSeries(7).map((d) => d.date)
      : activeRange.keys.length > 60
        ? activeRange.keys.slice(-60)
        : activeRange.keys;

  const pages = [...allKnownPaths]
    .map((p) => {
      const views = pathTotals[p] || 0;
      const prevViews = pathPrevTotals[p] || 0;
      const unique = pathUniqueSets[p]?.size || 0;
      const entries = pathEntries[p] || 0;
      const clicksCount = pathClicksMap[p] || 0;
      const engaged = pathEngaged[p] || 0;
      const art = articleByPath.get(p);
      const srcMap = pathSources[p] || {};
      const cntMap = pathCountries[p] || {};
      const devMap = pathDevices[p] || {};
      const brMap = pathBrowsers[p] || {};
      const sourcesList = toSortedList(srcMap, 0, 10);
      const countriesList = formatCountryStats(
        cntMap,
        Object.values(cntMap).reduce((s, v) => s + (Number(v) || 0), 0),
      ).slice(0, 10);
      const devicesList = toSortedList(devMap, 0, 6);
      const browsersList = toSortedList(brMap, 0, 8);
      const topClicks = Object.values(pathClickItemsMap[p] || {})
        .sort((a, b) => b.total - a.total)
        .slice(0, 10);

      const organicVisits = (srcMap.Google || 0) + (srcMap.Bing || 0) + (srcMap.DuckDuckGo || 0) + (srcMap.Yahoo || 0) + (srcMap.Yandex || 0) + (srcMap["Brave Search"] || 0) + (srcMap.Ecosia || 0);
      const aiVisits = (srcMap.ChatGPT || 0) + (srcMap.Perplexity || 0) + (srcMap.Claude || 0) + (srcMap.Gemini || 0) + (srcMap.Copilot || 0);
      const gscRow = gscData.pageMap?.[p] || null;

      return {
        path: p,
        type: classifyPageType(p),
        title: art?.title || "",
        cover: art?.cover || "",
        slug: art?.slug || "",
        publishedAt: art?.date || "",
        views,
        prevViews,
        deltaPct: pctDelta(views, prevViews),
        unique,
        sharePct: rangeViews > 0 ? Math.round((views / rangeViews) * 1000) / 10 : 0,
        entries,
        avgTimeSec: unique > 0 ? Math.round(engaged / unique) : views > 0 ? Math.round(engaged / views) : 0,
        clicks: clicksCount,
        ctr: views > 0 ? Math.round((clicksCount / views) * 1000) / 10 : 0,
        organicVisits,
        aiVisits,
        gscClicks: gscRow ? gscRow.clicks : null,
        gscImpressions: gscRow ? gscRow.impressions : null,
        gscCtr: gscRow ? gscRow.ctr : null,
        gscPosition: gscRow ? gscRow.position : null,
        gscQueries: gscRow?.topQueries || [],
        topCountry: countriesList[0]?.code || "",
        topCountryName: countriesList[0]?.name || "",
        topSource: sourcesList[0]?.name || "",
        lastSeen: pathLastSeen[p] || "",
        trend: trendKeys.map((dk) => ({
          date: dk,
          total: pathDaily[p]?.[dk] || 0,
        })),
        sources: sourcesList,
        countries: countriesList,
        devices: devicesList,
        browsers: browsersList,
        topClicks,
        recentVisits: pathRecentMap[p] || [],
      };
    })
    // Hide completely untouched non-article URLs; keep all published articles even at 0 views
    .filter((row) => row.views > 0 || row.clicks > 0 || row.type === "Article")
    .sort((a, b) => b.views - a.views || b.clicks - a.clicks || a.path.localeCompare(b.path));

  const articlePages = pages.filter((row) => row.type === "Article");

  /* ── Per-project CTR & click performance ── */
  const projectPageViews = (pathTotals["/project"] || 0) + (pathTotals["/projects"] || 0);
  const projectClickSummaryById = new Map();
  let totalProjectClicksAll = 0;
  for (const e of clickSummary) {
    if (e?.targetType === "project") {
      const k = String(e.targetId || "").toLowerCase();
      projectClickSummaryById.set(k, e);
      totalProjectClicksAll += Number(e.total) || 0;
    }
  }
  const projectsPerf = allProjects
    .map((proj) => {
      const summaryEntry = projectClickSummaryById.get(proj.id);
      const allTimeClicks = Number(summaryEntry?.total) || 0;
      let rangeProjectClicks = 0;
      if (summaryEntry?.daily && typeof summaryEntry.daily === "object") {
        for (const [dk, c] of Object.entries(summaryEntry.daily)) {
          if (activeRange.mode === "all" || activeKeySet.has(dk)) {
            rangeProjectClicks += Number(c) || 0;
          }
        }
      }
      const urlPath = proj.url.startsWith("/") ? normalizePath(proj.url) : "";
      const gscRow = urlPath ? gscData.pageMap?.[urlPath] || null : null;
      return {
        id: proj.id,
        title: proj.title,
        type: proj.type,
        url: proj.url,
        category: proj.category,
        clicks: rangeProjectClicks,
        allTimeClicks,
        todayClicks: Number(summaryEntry?.today) || 0,
        weekClicks: Number(summaryEntry?.week) || 0,
        sharePct:
          totalProjectClicksAll > 0
            ? Math.round((allTimeClicks / totalProjectClicksAll) * 1000) / 10
            : 0,
        ctr:
          projectPageViews > 0
            ? Math.round((rangeProjectClicks / projectPageViews) * 1000) / 10
            : 0,
        gscClicks: gscRow ? gscRow.clicks : null,
        gscImpressions: gscRow ? gscRow.impressions : null,
        gscCtr: gscRow ? gscRow.ctr : null,
        gscPosition: gscRow ? gscRow.position : null,
        lastSeen: summaryEntry?.lastSeen || "",
      };
    })
    .sort((a, b) => b.clicks - a.clicks || b.allTimeClicks - a.allTimeClicks || a.title.localeCompare(b.title));

  /* ── Search & AI channels ── */
  const channels = toSortedList(rangeChannelsMap, 0, 10);
  const sources = toSortedList(rangeSourcesMap, 0, 20);
  const referrers = toSortedList(rangeReferrersMap, 0, 20);
  const campaigns = toSortedList(rangeCampaignsMap, 0, 15);
  const searchTerms = toSortedList(rangeSearchTermsMap, 0, 15);
  const searchEngineNames = new Set([
    "Google", "Bing", "DuckDuckGo", "Yahoo", "Yandex", "Baidu", "Brave Search", "Ecosia", "Startpage", "Qwant",
    "ChatGPT", "Perplexity", "Claude", "Gemini", "Copilot", "Phind", "You.com",
  ]);
  const searchSources = sources.filter((s) => searchEngineNames.has(s.name));
  const organicTotal = (rangeChannelsMap["Organic Search"] || 0) + (rangeChannelsMap["AI Search"] || 0);
  const totalAcq = Object.values(rangeChannelsMap).reduce((s, v) => s + (Number(v) || 0), 0);
  const organicSharePct = totalAcq > 0 ? Math.round((organicTotal / totalAcq) * 1000) / 10 : 0;

  /* ── Traffic heatmap (last 7 days × 24 hours) ── */
  const heatmap = [];
  for (let i = 6; i >= 0; i--) {
    const dt = daysAgo(i);
    const dk = dstr(dt);
    const info = days[dk];
    const rawHours = info && typeof info === "object" && info.hours ? info.hours : {};
    const normHours = {};
    for (let h = 0; h < 24; h++) {
      normHours[h] = Number(rawHours[String(h).padStart(2, "0")] ?? rawHours[String(h)]) || 0;
    }
    heatmap.push({ date: dk, hours: normHours });
  }

  /* ── Headline cards & deltas ── */
  const todayTotal = dayTotals[todayKey] || 0;
  const yesterdayTotal = dayTotals[yestKey] || 0;
  const last7Total = last7.reduce((s, d) => s + d.total, 0);
  const last30Total = last30.reduce((s, d) => s + d.total, 0);
  const thisMonthKey = `${today.getFullYear()}-${pad(today.getMonth() + 1)}`;
  const thisMonthTotal = monthTotals[thisMonthKey] || 0;
  const thisYearTotal = yearTotals[String(today.getFullYear())] || 0;
  let prev7Total = 0;
  for (let i = 13; i >= 7; i--) prev7Total += dayTotals[dstr(daysAgo(i))] || 0;
  const prevMonthD = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const prevMonthKey = `${prevMonthD.getFullYear()}-${pad(prevMonthD.getMonth() + 1)}`;

  const topCountries = formatCountryStats(allCountriesMap, totalAllTime);
  const rangeCountries = formatCountryStats(
    rangeCountriesMap,
    Object.values(rangeCountriesMap).reduce((s, v) => s + (Number(v) || 0), 0),
  );
  const todayCountries = formatCountryStats(todayCountriesMap, todayTotal);
  const onlineCountries = formatCountryStats(onlineCountriesMap, onlineNow);

  const topPaths = pages.slice(0, 10).map((p) => ({
    path: p.path,
    title: p.title,
    type: p.type,
    total: p.views,
    unique: p.unique,
  }));

  const payload = {
    range: {
      mode: activeRange.mode,
      from: activeRange.from,
      to: activeRange.to,
      views: rangeViews,
      prevViews: prevRangeViews,
      delta: rangeDelta,
      unique: rangeUnique,
      prevUnique: prevRangeUnique,
      uniqueDelta: rangeUniqueDelta,
      avgEngagementSec,
      clicks: rangeClicks,
      projectPageViews,
      newVisitors: rangeNewVisitors,
      returningVisitors: rangeReturning,
      organicTotal,
      organicSharePct,
    },
    onlineNow,
    onlineVisitors,
    onlineCountries,
    today: todayTotal,
    todayUnique: dayVisitorSets[todayKey]?.size || 0,
    yesterday: yesterdayTotal,
    yesterdayUnique: dayVisitorSets[yestKey]?.size || 0,
    todayDelta: pctDelta(todayTotal, yesterdayTotal),
    weekDelta: pctDelta(last7Total, prev7Total),
    monthDelta: pctDelta(thisMonthTotal, monthTotals[prevMonthKey] || 0),
    yearDelta: pctDelta(thisYearTotal, yearTotals[String(today.getFullYear() - 1)] || 0),
    hourly24,
    last7Days: last7,
    last7Total,
    last7Unique: uniqueOn(last7.map((d) => d.date)),
    last30Days: last30,
    last30Total,
    last30Unique: uniqueOn(last30.map((d) => d.date)),
    last90Days: last90,
    last180Days: last180,
    thisMonth: thisMonthTotal,
    thisMonthUnique: monthUniqueSets[thisMonthKey]?.size || 0,
    thisYear: thisYearTotal,
    thisYearUnique: yearUniqueSets[String(today.getFullYear())]?.size || 0,
    monthly: last12Months,
    yearly,
    custom: customDays
      ? {
          from: activeRange.from,
          to: activeRange.to,
          total: rangeViews,
          days: customDays,
        }
      : null,
    totalAllTime,
    totalUnique: uniqueOn(allDayKeys),
    topPaths,
    pages,
    articles: articlePages,
    projectsPerf,
    channels,
    sources,
    searchSources,
    referrers,
    campaigns,
    searchTerms,
    devices: toSortedList(rangeDevicesMap, 0, 6),
    browsers: toSortedList(rangeBrowsersMap, 0, 10),
    os: toSortedList(rangeOsMap, 0, 10),
    topCountries,
    rangeCountries,
    todayCountries,
    totalCountriesCount: topCountries.length,
    heatmap,
    recentVisits,
    totalClicks,
    todayClicks,
    weekClicks,
    topClickItems,
    clicksByType,
    clickTrend,
    recentClicks,
    gscStatus: {
      connected: gscData.connected,
      siteUrl: gscData.siteUrl,
      error: gscData.error || "",
    },
    gsc: {
      connected: gscData.connected,
      siteUrl: gscData.siteUrl,
      error: gscData.error || "",
      summary: gscData.summary,
      queries: gscData.queries || [],
      pages: gscData.pages || [],
    },
    buttonAnalytics: {
      totalClicks: buttonTotalClicks,
      todayClicks: buttonTodayClicks,
      weekClicks: buttonWeekClicks,
      topButtons: buttonSummary.slice(0, 20),
      clicksByPage,
      clickTrend: buttonTrend,
      recentClicks: buttonRecentClicks,
    },
  };
  if (statsResponseCache.size > 16) statsResponseCache.clear();
  statsResponseCache.set(cacheKey, { ts: Date.now(), payload });
  res.json(payload);
}

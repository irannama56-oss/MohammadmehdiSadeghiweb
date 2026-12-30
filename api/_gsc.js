/* Google Search Console API v3 client using pure Node.js crypto (RS256 JWT).
   Zero extra npm packages; underscore-prefixed so Vercel keeps function count = 1.

   Supported env vars:
     - GSC_SERVICE_ACCOUNT_JSON   (full service account JSON string)
       OR
     - GSC_CLIENT_EMAIL + GSC_PRIVATE_KEY (individual fields; "\n" unescaped)
     - GSC_SITE_URL               (defaults to https://mohammad-mehdi-sadeghi.vercel.app/)
*/

import crypto from "node:crypto";

const DEFAULT_SITE_URL = "https://mohammad-mehdi-sadeghi.vercel.app/";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

let tokenCache = { token: "", expiresAt: 0 };
const dataCache = new Map(); // key -> { ts, data }
const DATA_TTL_MS = 5 * 60 * 1000;

const b64url = (input) =>
  Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

export function getGscConfig() {
  const siteUrl = String(process.env.GSC_SITE_URL || DEFAULT_SITE_URL).trim();
  const rawJson = process.env.GSC_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_SEARCH_CONSOLE_CREDENTIALS || "";

  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.client_email && parsed.private_key) {
        return {
          configured: true,
          clientEmail: String(parsed.client_email),
          privateKey: String(parsed.private_key).replace(/\\n/g, "\n"),
          siteUrl,
        };
      }
    } catch {
      // fall through to individual env vars
    }
  }

  const clientEmail = String(process.env.GSC_CLIENT_EMAIL || "").trim();
  const privateKey = String(process.env.GSC_PRIVATE_KEY || "").replace(/\\n/g, "\n").trim();
  if (clientEmail && privateKey) {
    return { configured: true, clientEmail, privateKey, siteUrl };
  }

  return { configured: false, clientEmail: "", privateKey: "", siteUrl };
}

async function fetchAccessToken(cfg) {
  const nowSec = Math.floor(Date.now() / 1000);
  if (tokenCache.token && tokenCache.expiresAt > nowSec + 60) {
    return tokenCache.token;
  }

  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: cfg.clientEmail,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = b64url(signer.sign(cfg.privateKey));
  const assertion = `${signingInput}.${signature}`;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) {
    throw new Error(json.error_description || json.error || "GSC token request failed");
  }

  tokenCache = {
    token: json.access_token,
    expiresAt: nowSec + (Number(json.expires_in) || 3600),
  };
  return tokenCache.token;
}

async function queryGsc(cfg, token, body) {
  const encodedSite = encodeURIComponent(cfg.siteUrl);
  const res = await fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.error?.message || `GSC query failed (${res.status})`);
  }
  return Array.isArray(json.rows) ? json.rows : [];
}

const normalizeGscRow = (row, keyName = "key") => ({
  [keyName]: row?.keys?.[0] || "",
  clicks: Number(row?.clicks) || 0,
  impressions: Number(row?.impressions) || 0,
  ctr: Math.round((Number(row?.ctr) || 0) * 1000) / 10, // percent
  position: Math.round((Number(row?.position) || 0) * 10) / 10,
});

function toPathFromUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    const p = u.pathname.length > 1 ? u.pathname.replace(/\/+$/, "") : "/";
    return p || "/";
  } catch {
    return String(rawUrl || "/");
  }
}

export async function fetchGscData(startDate, endDate) {
  const cfg = getGscConfig();
  if (!cfg.configured) {
    return {
      connected: false,
      siteUrl: cfg.siteUrl,
      error: "",
      summary: null,
      queries: [],
      pages: [],
      pageMap: {},
      queryPages: [],
    };
  }

  const cacheKey = `${cfg.siteUrl}|${startDate}|${endDate}`;
  const cached = dataCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < DATA_TTL_MS) {
    return cached.data;
  }

  try {
    const token = await fetchAccessToken(cfg);
    const [totalRows, queryRows, pageRows, queryPageRows] = await Promise.all([
      queryGsc(cfg, token, { startDate, endDate, rowLimit: 1 }),
      queryGsc(cfg, token, { startDate, endDate, dimensions: ["query"], rowLimit: 50 }),
      queryGsc(cfg, token, { startDate, endDate, dimensions: ["page"], rowLimit: 100 }),
      queryGsc(cfg, token, { startDate, endDate, dimensions: ["page", "query"], rowLimit: 100 }),
    ]);

    const t = totalRows[0];
    const summary = t
      ? {
          clicks: Number(t.clicks) || 0,
          impressions: Number(t.impressions) || 0,
          ctr: Math.round((Number(t.ctr) || 0) * 1000) / 10,
          position: Math.round((Number(t.position) || 0) * 10) / 10,
        }
      : { clicks: 0, impressions: 0, ctr: 0, position: 0 };

    const queries = queryRows
      .map((r) => normalizeGscRow(r, "query"))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);

    const pages = pageRows
      .map((r) => {
        const base = normalizeGscRow(r, "url");
        return { ...base, path: toPathFromUrl(base.url) };
      })
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);

    const pageMap = {};
    for (const row of pages) {
      const prev = pageMap[row.path];
      if (!prev) {
        pageMap[row.path] = { ...row, topQueries: [] };
      } else {
        const clicks = prev.clicks + row.clicks;
        const impressions = prev.impressions + row.impressions;
        prev.clicks = clicks;
        prev.impressions = impressions;
        prev.ctr = impressions > 0 ? Math.round((clicks / impressions) * 1000) / 10 : 0;
        prev.position =
          impressions > 0
            ? Math.round(((prev.position + row.position) / 2) * 10) / 10
            : prev.position;
      }
    }

    const queryPages = queryPageRows.map((r) => {
      const p = toPathFromUrl(r?.keys?.[0] || "");
      const q = r?.keys?.[1] || "";
      const item = {
        path: p,
        query: q,
        clicks: Number(r?.clicks) || 0,
        impressions: Number(r?.impressions) || 0,
        ctr: Math.round((Number(r?.ctr) || 0) * 1000) / 10,
        position: Math.round((Number(r?.position) || 0) * 10) / 10,
      };
      if (pageMap[p] && pageMap[p].topQueries.length < 10) {
        pageMap[p].topQueries.push(item);
      }
      return item;
    });

    const data = {
      connected: true,
      siteUrl: cfg.siteUrl,
      error: "",
      summary,
      queries,
      pages,
      pageMap,
      queryPages,
    };
    dataCache.set(cacheKey, { ts: Date.now(), data });
    return data;
  } catch (err) {
    return {
      connected: true,
      siteUrl: cfg.siteUrl,
      error: err?.message || "Failed to fetch Google Search Console data",
      summary: null,
      queries: [],
      pages: [],
      pageMap: {},
      queryPages: [],
    };
  }
}

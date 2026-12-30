import crypto from "node:crypto";
import fsp from "node:fs/promises";
import path from "node:path";
import { kvGet, kvSet, dbConfigured, dbReady } from "./_pg.js";

/* ════════════════════════════════════════════════════════════════════
   Vercel serverless port of the local Node backend (server.js).

   DURABLE storage is Supabase/Postgres (see _pg.js) — one row per key in
   admin_settings, plus projects/skills/contact_messages tables. When
   SUPABASE_DB_URL is set, reads and writes go there and survive cold
   starts and redeploys.

   DATA_DIR (/tmp) is now only the FALLBACK cache: used on the local dev
   server, and on Vercel while no database is configured. /tmp is
   per-instance and short-lived, which is exactly the "panel doesn't
   save" bug this replaces.

   Admin credentials / HMAC secret come from env vars — never from git.
   ════════════════════════════════════════════════════════════════════ */

export const DATA_DIR = process.env.VERCEL_DATA_DIR || "/tmp/portfolio-data";
export const TOKEN_TTL = 60 * 60 * 24 * 7; // 7 days (reduced from 10y for security)
export const MESSAGE_STATUSES = new Set(["unseen", "seen", "archived"]);

export function storeBackend() {
  if (dbConfigured() && dbReady()) return "supabase-postgres";
  if (dbConfigured()) return "supabase-postgres (connecting)";
  return process.env.VERCEL ? "ephemeral-tmp" : "local-fs";
}

export function storeDurable() {
  /* Durable whenever a database is configured — that is the whole point.
     Without one, only the self-hosted server writes to real disk. */
  if (dbConfigured()) return true;
  return !process.env.VERCEL;
}

/* ── admin credentials ────────────────────────────────────────────────
   Credentials should be provided via environment variables:
   - VERCEL_ADMIN_USERNAME
   - VERCEL_ADMIN_PASSWORD_SHA256
   - VERCEL_ADMIN_SECRET
   ──────────────────────────────────────────────────────────────────── */
export const DEFAULT_ADMIN = {
  username: "",
  password_sha256: "",
};

export const ADMIN_COOKIE = "admin_session";

/* Fail-closed secret: read strictly from VERCEL_ADMIN_SECRET (never derived
   from source-code literals or password hashes). */
export function tokenSecret() {
  return String(process.env.VERCEL_ADMIN_SECRET || "").trim();
}

const baseConfig = () => ({
  username: String(process.env.VERCEL_ADMIN_USERNAME || "").trim(),
  password_sha256: String(
    process.env.VERCEL_ADMIN_PASSWORD_HASH ||
      process.env.VERCEL_ADMIN_PASSWORD_SHA256 ||
      "",
  ).trim(),
  secret: tokenSecret(),
  token_version: Number(process.env.VERCEL_ADMIN_TOKEN_VERSION || 0),
});

let CFG = null;
let CFG_LOADED = false;
let CFG_LOADED_AT = 0;
const CFG_TTL_MS = 60 * 1000;

export function getConfig() {
  if (!CFG) CFG = baseConfig();
  return CFG;
}

/* Pull the dashboard-saved password hash and resolve the stable secret.
   Cached briefly in memory (60s) so every /api/* request doesn't incur a
   blocking Postgres round-trip; saveAdminPassword() refreshes immediately. */
export async function loadConfig(force = false) {
  if (!force && CFG && CFG_LOADED && Date.now() - CFG_LOADED_AT < CFG_TTL_MS) {
    return CFG;
  }
  const base = baseConfig();
  let pwd = base.password_sha256;
  let uname = base.username;
  let ver = base.token_version;
  /* DB row wins over the /tmp file so a dashboard password change survives
     a cold start. Env vars still win over both (they are read in baseConfig). */
  let saved = null;
  if (dbConfigured()) {
    try {
      saved = await Promise.race([
        kvGet("admin_auth", null),
        new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
    } catch {
      saved = null;
    }
  }
  if (!saved || typeof saved !== "object") {
    saved = await readJSON(path.join(DATA_DIR, "admin-auth.json"), null);
  }
  if (saved && typeof saved === "object") {
    if (saved.password_hash) pwd = String(saved.password_hash);
    else if (saved.password_sha256) pwd = String(saved.password_sha256);
    if (saved.username) uname = String(saved.username);
    if (saved.token_version != null) ver = Number(saved.token_version);
  }
  CFG = {
    username: uname,
    password_sha256: pwd,
    secret: tokenSecret(),
    token_version: ver,
  };
  CFG_LOADED = true;
  CFG_LOADED_AT = Date.now();
  return CFG;
}

/* Persist a new salted password hash. When bumpVersion is true (explicit
   password change), every previously issued token is invalidated at once. */
export async function saveAdminPassword(username, passwordHash, bumpVersion = true) {
  const cur = getConfig();
  const next = {
    username: username || cur.username,
    password_hash: passwordHash,
    password_sha256: passwordHash,
    token_version: bumpVersion ? (cur.token_version || 0) + 1 : cur.token_version || 0,
  };
  await writeJSON(path.join(DATA_DIR, "admin-auth.json"), next);
  if (dbConfigured()) await kvSet("admin_auth", next);
  CFG = {
    ...baseConfig(),
    ...next,
    secret: tokenSecret(),
  };
  CFG_LOADED = true;
  CFG_LOADED_AT = Date.now();
  return CFG;
}

/* sha256 helper kept for legacy compatibility */
export const sha256 = (s) =>
  crypto.createHash("sha256").update(String(s)).digest("hex");

/* Salted scrypt password hashing (format: scrypt:<saltHex>:<keyHex>) */
export function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(String(plain), salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}

export function verifyPassword(plain, stored) {
  const s = String(stored || "");
  if (!s) return { valid: false, needsUpgrade: false };
  if (s.startsWith("scrypt:")) {
    const parts = s.split(":");
    if (parts.length !== 3) return { valid: false, needsUpgrade: false };
    const [, salt, keyHex] = parts;
    if (!salt || !keyHex) return { valid: false, needsUpgrade: false };
    try {
      const derived = crypto.scryptSync(String(plain), salt, 64).toString("hex");
      return { valid: timingSafeEq(derived, keyHex), needsUpgrade: false };
    } catch {
      return { valid: false, needsUpgrade: false };
    }
  }
  const ok = timingSafeEq(s, sha256(plain));
  return { valid: ok, needsUpgrade: ok };
}

/* ── JSON store with per-key serialization (parity with server.js) ── */
const locks = new Map();
export function withLock(key, fn) {
  if (!locks.has(key)) locks.set(key, Promise.resolve());
  const run = locks.get(key).then(fn);
  locks.set(key, run.catch(() => {}));
  return run;
}

export async function readJSON(file, fallback) {
  try {
    const raw = await fsp.readFile(file, "utf8");
    if (!raw) return fallback;
    const data = JSON.parse(raw);
    return data == null ? fallback : data;
  } catch {
    return fallback;
  }
}

export async function writeJSON(file, data) {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp";
  await fsp.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fsp.rename(tmp, file);
}

/* ── JSON store, DB-first with a file fallback ────────────────────────
   Every panel document is stored as ONE row in admin_settings, keyed by
   the same filename the file store uses ("telegram.json", "site.json",
   "skills.json", …). Because the key is a PRIMARY KEY and every write is
   an upsert, two concurrent lambdas writing different documents cannot
   overwrite one another — the old read-modify-write of a whole file was
   the reason one save could silently drop another.

   Order of operations:
     read  → Postgres if configured, else /tmp file
     write → Postgres (source of truth) AND /tmp file (warm-instance
             cache + graceful degradation if the DB hiccups)
   ──────────────────────────────────────────────────────────────────── */

export const storePath = (name) => path.join(/*turbopackIgnore: true*/ DATA_DIR, name);

export const readStore = async (name, fallback) => {
  const fromDb = await kvGet(name, null);
  if (fromDb !== null && fromDb !== undefined) return fromDb;
  const inStore = await readJSON(storePath(name), null);
  if (inStore !== null && inStore !== undefined) return inStore;
  const localRepoFile = path.join(process.cwd(), "data", name);
  const inRepo = await readJSON(localRepoFile, null);
  if (inRepo !== null && inRepo !== undefined) return inRepo;
  return fallback;
};

export const writeStore = async (name, data) => {
  await writeJSON(storePath(name), data);
  const ok = await kvSet(name, data);
  return ok;
};

/* ── dates ── */
export const pad = (n) => String(n).padStart(2, "0");
export const dstr = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

/* ── auth (token format identical to server.js) ── */
const b64url = (buf) =>
  Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

export function timingSafeEq(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export function issueToken(username) {
  const cfg = getConfig();
  if (!cfg.secret) return "";
  const payloadB64 = b64url(
    JSON.stringify({
      u: username,
      ver: cfg.token_version || 0,
      exp: Math.floor(Date.now() / 1000) + TOKEN_TTL,
    })
  );
  const sig = b64url(
    crypto.createHmac("sha256", String(cfg.secret)).update(payloadB64).digest()
  );
  return `${payloadB64}.${sig}`;
}

export function parseCookies(req) {
  const raw = String(req.headers?.cookie || "");
  const out = {};
  if (!raw) return out;
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function isHttpsReq(req) {
  const proto = String(req.headers?.["x-forwarded-proto"] || "").toLowerCase();
  return proto === "https" || process.env.NODE_ENV === "production";
}

export function setSessionCookie(req, res, token) {
  const parts = [
    `${ADMIN_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${TOKEN_TTL}`,
  ];
  if (isHttpsReq(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearSessionCookie(req, res) {
  const parts = [
    `${ADMIN_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ];
  if (isHttpsReq(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function verifyToken(token) {
  const cfg = getConfig();
  if (!cfg.secret || !token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  const expected = b64url(
    crypto.createHmac("sha256", String(cfg.secret)).update(payloadB64).digest()
  );
  if (!timingSafeEq(expected, sig)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64").toString("utf8")
    );
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000))
      return null;
    if (payload.ver !== (cfg.token_version || 0))
      return null;
    return payload;
  } catch {
    return null;
  }
}

export function getBearer(req) {
  const m = /^Bearer\s+(.*)$/i.exec(req.headers?.authorization || "");
  if (m && m[1].trim()) return m[1].trim();
  const cookies = parseCookies(req);
  return cookies[ADMIN_COOKIE] || null;
}

export function requireAuth(req, res) {
  const payload = verifyToken(getBearer(req));
  if (!payload) {
    res.status(401).json({ error: "unauthorized" });
    return null;
  }
  return payload;
}

/* ── rate limiting (in-memory per instance; parity budgets) ── */
const RATE_MAX = 5, RATE_WINDOW = 900; // hard: 5 / 15min → 429
const SOFT_BUDGET = 120, SOFT_WINDOW = 60; // soft: 120/min → silent drop
const rate = new Map();

export const clientIP = (req) => {
  // In serverless (Vercel) x-forwarded-for or x-real-ip is trusted; fallback safely
  const xf = req.headers["x-forwarded-for"] || req.headers["x-real-ip"];
  if (xf) return String(xf).split(",")[0].trim();
  return req.socket?.remoteAddress || req.connection?.remoteAddress || "127.0.0.1";
};

export async function rateCheck(req, key, soft) {
  const k = `${clientIP(req)}::${key}`;
  const now = Math.floor(Date.now() / 1000);
  const window = soft ? SOFT_WINDOW : RATE_WINDOW;
  const budget = soft ? SOFT_BUDGET : RATE_MAX;
  let entry = rate.get(k);
  if (!entry || now - entry.first > window) entry = { count: 0, first: now };
  if (entry.count >= budget) {
    rate.set(k, entry);
    return false;
  }
  entry.count += 1;
  rate.set(k, entry);
  return true;
}

export async function rateFail(k) {
  const now = Math.floor(Date.now() / 1000);
  const e = rate.get(k) || { count: 0, first: now };
  e.count += 1;
  rate.set(k, e);
}

export async function rateSuccess(k) {
  rate.delete(k);
}

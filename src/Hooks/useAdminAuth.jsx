"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const AdminAuthContext = createContext(null);
const TOKEN_KEY = "admin_token";
const ADMIN_FLAG_KEY = "admin_logged_in";
const MOCK_DB_KEY = "admin_mock_db";

// ── Mock DB helpers ──
function getDB() {
  try {
    const raw = localStorage.getItem(MOCK_DB_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setDB(db) {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
}

function initDB() {
  if (getDB()) return getDB();

  const today = new Date();
  const days = {};
  for (let i = 30; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    const base = Math.floor(Math.random() * 25) + 3;
    days[key] = {
      total: base,
      paths: {
        "/": Math.floor(base * 0.4),
        "/about": Math.floor(base * 0.2),
        "/project": Math.floor(base * 0.25),
        "/contact": Math.floor(base * 0.15),
      },
    };
  }

  const db = {
    config: {
      username: process.env.NEXT_PUBLIC_DEV_ADMIN_USER || "admin",
      password: process.env.NEXT_PUBLIC_DEV_ADMIN_PASS || "admin",
    },
    visits: { days },
    messages: [
      {
        id: "demo-1",
        name: "Ali Rezaei",
        phoneNumber: "09121234567",
        message: "Hi! I love your portfolio. The projects are really impressive.",
        status: "seen",
        date: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: "demo-2",
        name: "Sara Mohammadi",
        phoneNumber: "09351112233",
        message:
          "Would you be available for a freelance project? I need a React developer.",
        status: "unseen",
        date: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: "demo-3",
        name: "Mohammad Hosseini",
        phoneNumber: "",
        message: "Great work on the portfolio! The UI is very clean.",
        status: "unseen",
        date: new Date().toISOString(),
      },
    ],
    online: {},
  };
  setDB(db);
  return db;
}

function trackVisit(path, sessionId) {
  const db = initDB();
  const today = new Date().toISOString().split("T")[0];
  if (!db.visits.days[today])
    db.visits.days[today] = { total: 0, paths: {} };
  db.visits.days[today].total++;
  db.visits.days[today].paths[path] =
    (db.visits.days[today].paths[path] || 0) + 1;
  db.online[sessionId] = Math.floor(Date.now() / 1000);
  setDB(db);
}

function computeStats() {
  const db = initDB();
  const days = db.visits.days || {};
  const now = Math.floor(Date.now() / 1000);

  let onlineNow = 0;
  for (const [, ts] of Object.entries(db.online)) {
    if (now - Number(ts) <= 60) onlineNow++;
  }

  const dayTotals = {};
  const pathTotals = {};
  for (const [date, info] of Object.entries(days)) {
    const total = typeof info === "object" ? info.total || 0 : Number(info);
    dayTotals[date] = total;
    if (info?.paths) {
      for (const [path, count] of Object.entries(info.paths)) {
        pathTotals[path] = (pathTotals[path] || 0) + count;
      }
    }
  }

  const today = new Date();
  const dstr = (d) => d.toISOString().split("T")[0];

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    last7.push({ date: dstr(d), total: dayTotals[dstr(d)] || 0 });
  }

  const last30 = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    last30.push({ date: dstr(d), total: dayTotals[dstr(d)] || 0 });
  }

  const monthTotals = {};
  for (const [date, total] of Object.entries(dayTotals)) {
    const month = date.slice(0, 7);
    monthTotals[month] = (monthTotals[month] || 0) + total;
  }
  const last12 = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(today);
    d.setMonth(d.getMonth() - i);
    const key = d.toISOString().slice(0, 7);
    last12.push({ month: key, total: monthTotals[key] || 0 });
  }

  const yearTotals = {};
  for (const [date, total] of Object.entries(dayTotals)) {
    const year = date.slice(0, 4);
    yearTotals[year] = (yearTotals[year] || 0) + total;
  }
  const yearly = Object.entries(yearTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, total]) => ({ year, total }));
  if (!yearly.length)
    yearly.push({ year: String(today.getFullYear()), total: 0 });

  const topPaths = Object.entries(pathTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([path, total]) => ({ path, total }));

  /* Click / button analytics were removed: the buttons tab is gone and
     per-page visits are the only analytics the dashboard shows now. */

  return {
    onlineNow,
    today: dayTotals[dstr(today)] || 0,
    yesterday:
      dayTotals[dstr(new Date(today.getTime() - 86400000))] || 0,
    last7Days: last7,
    last7Total: last7.reduce((s, d) => s + d.total, 0),
    last30Days: last30,
    last30Total: last30.reduce((s, d) => s + d.total, 0),
    thisMonth: monthTotals[dstr(today).slice(0, 7)] || 0,
    thisYear: yearTotals[String(today.getFullYear())] || 0,
    monthly: last12,
    yearly,
    totalAllTime: Object.values(dayTotals).reduce((s, v) => s + v, 0),
    topPaths,
  };
}

// ── Mock API interceptor ──
function mockFetch(url, options = {}) {
  const path = new URL(url, window.location.origin).pathname;
  const method = options.method || "GET";
  let body = null;
  try {
    body = options.body ? JSON.parse(options.body) : null;
  } catch { /* invalid body is ignored */ }
  const db = initDB();

  // Auth
  if (path === "/api/admin/auth" && method === "POST") {
    if (
      body?.username === db.config.username &&
      body?.password === db.config.password
    ) {
      const token = btoa(JSON.stringify({ u: body.username, exp: Date.now() + 7 * 86400000 }));
      return ok({ token, username: body.username });
    }
    return err(401, "invalid username or password");
  }

  if (path === "/api/admin/auth-check") {
    return ok({ ok: true });
  }

  // Stats
  if (path === "/api/admin/stats" && method === "GET") {
    return ok(computeStats());
  }

  // Track
  if (path === "/api/admin/track" && method === "POST") {
    try {
      if (localStorage.getItem("admin_token")) return ok({ ok: true, ignored: "admin" });
    } catch {
      /* ignore storage error */
    }
    trackVisit(body?.path || "/", body?.sessionId || "unknown");
    return ok({ ok: true });
  }

  // Track Click
  if (path === "/api/admin/track-click" && method === "POST") {
    return ok({ ok: true });
  }

  // Messages
  if (path === "/api/admin/messages") {
    const db = initDB();
    if (method === "GET") return ok({ messages: db.messages });
    if (method === "POST") {
      const newMsg = {
        id: `msg-${Date.now()}`,
        name: body?.name || "Anonymous",
        phoneNumber: body?.phoneNumber || "",
        message: body?.message || "",
        status: "unseen",
        date: new Date().toISOString(),
      };
      db.messages.unshift(newMsg);
      setDB(db);
      return ok({ ok: true, id: newMsg.id });
    }
    if (method === "PATCH") {
      const idx = db.messages.findIndex((m) => m.id === body?.id);
      if (idx >= 0) {
        db.messages[idx].status = body.status;
        setDB(db);
      }
      return ok({ ok: true });
    }
    if (method === "DELETE") {
      db.messages = db.messages.filter((m) => m.id !== body?.id);
      setDB(db);
      return ok({ ok: true });
    }
  }

  // Projects
  if (path === "/api/admin/projects-admin") {
    const u = new URL(url, window.location.origin);
    const type = u.searchParams.get("type") || body?.type || "web";
    const file = type === "mini" ? "mini-projects.json" : "projects.json";
    const dbKey = type === "mini" ? "miniProjects" : "webProjects";
    if (!Array.isArray(db[dbKey])) db[dbKey] = null;

    if (method === "PUT") {
      if (Array.isArray(body?.projects)) {
        db[dbKey] = body.projects;
        setDB(db);
        return ok({ ok: true, projects: body.projects });
      }
      if (body?.id != null && db[dbKey]) {
        const idx = db[dbKey].findIndex((p) => String(p.id) === String(body.id));
        if (idx >= 0) {
          Object.assign(db[dbKey][idx], body);
          setDB(db);
          return ok({ ok: true });
        }
      }
      return ok({ ok: true });
    }
    if (method === "POST") {
      const list = db[dbKey] || [];
      const nextId = list.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;
      const entry = {
        id: nextId,
        url: String(body?.url || "").trim(),
        title: String(body?.title || "Untitled").trim(),
        description: String(body?.description || "").trim(),
        category: Array.isArray(body?.category) ? body.category : [],
        image: String(body?.image || "").trim(),
        githubUrl: String(body?.githubUrl || "").trim() || null,
        clone: Boolean(body?.clone),
      };
      list.push(entry);
      db[dbKey] = list;
      setDB(db);
      return ok({ ok: true, project: entry });
    }
    if (method === "DELETE") {
      const targetId = body?.id ?? u.searchParams.get("id");
      if (db[dbKey]) {
        db[dbKey] = db[dbKey].filter((p) => String(p.id) !== String(targetId));
        setDB(db);
      }
      return ok({ ok: true });
    }

    // GET
    if (db[dbKey]) {
      return ok({ projects: db[dbKey] });
    }
    return fetch(`/api/${file}`)
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data.projects || [];
        db[dbKey] = list;
        setDB(db);
        return ok({ projects: list });
      })
      .catch(() => ok({ projects: [] }));
  }

  // Blog
  if (path === "/api/admin/blog-admin" || path === "/api/blog") {
    const u = new URL(url, window.location.origin);
    const publishParam = u.searchParams.get("publish");

    if (method === "POST" && publishParam != null) {
      if (!db.blog) db.blog = [];
      const p = db.blog.find((x) => String(x.id) === String(body?.id));
      if (p) {
        p.published = publishParam === "1" || publishParam === "true";
        setDB(db);
        return ok({ ok: true, post: p });
      }
      return err(404, "post not found");
    }

    if (method === "POST") {
      if (!db.blog) db.blog = [];
      const entry = {
        id: db.blog.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1,
        slug: body?.slug || `post-${Date.now()}`,
        title: body?.title || "Untitled",
        excerpt: body?.excerpt || "",
        content: body?.content || "",
        cover: body?.cover || "",
        coverAlt: body?.coverAlt || "",
        tags: Array.isArray(body?.tags) ? body.tags : [],
        date: body?.date || new Date().toISOString().slice(0, 10),
        published: body?.published !== false,
      };
      db.blog.push(entry);
      setDB(db);
      return ok({ ok: true, post: entry });
    }

    if (method === "PUT") {
      if (!db.blog) db.blog = [];
      const idx = db.blog.findIndex((x) => String(x.id) === String(body?.id));
      if (idx !== -1) {
        db.blog[idx] = { ...db.blog[idx], ...body };
        setDB(db);
        return ok({ ok: true, post: db.blog[idx] });
      }
      return err(404, "post not found");
    }

    if (method === "DELETE") {
      const targetId = body?.id ?? u.searchParams.get("id");
      if (db.blog) {
        db.blog = db.blog.filter((x) => String(x.id) !== String(targetId));
        setDB(db);
      }
      return ok({ ok: true });
    }

    // GET
    if (db.blog) {
      if (path === "/api/blog") {
        const slug = u.searchParams.get("slug");
        if (slug) {
          const post = db.blog.find((p) => p.slug === slug);
          if (!post) return err(404, "post not found");
          return ok({ found: true, post });
        }
        return ok({ posts: db.blog.filter((p) => p.published !== false) });
      }
      return ok({ posts: db.blog });
    }

    return fetch("/api/blog.json")
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data.posts || [];
        db.blog = list;
        setDB(db);
        if (path === "/api/blog") {
          return ok({ posts: list.filter((p) => p.published !== false) });
        }
        return ok({ posts: list });
      })
      .catch(() => ok({ posts: [] }));
  }

  // Skills
  if (path === "/api/admin/skills-admin" || path === "/api/skills") {
    return fetch("/api/skills.json")
      .then((r) => r.json())
      .then((data) =>
        ok({
          skills: (Array.isArray(data) ? data : []).filter(
            (s) =>
              !/^(node(\.js)?|express(\.js)?)$/i.test(String(s?.name || "").trim())
          ),
        })
      )
      .catch(() => ok({ skills: [] }));
  }

  // Default: try real fetch
  return fetch(url, options);
}

function ok(data) {
  return Promise.resolve(new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } }));
}

function err(status, message) {
  return Promise.resolve(new Response(JSON.stringify({ error: message }), { status, headers: { "Content-Type": "application/json" } }));
}

// ── Provider ──
export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(""); // dev-only fallback; production uses HttpOnly cookie
  const [valid, setValid] = useState(false);
  const [checking, setChecking] = useState(true);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_FLAG_KEY);
    } catch {
      /* ignore */
    }
    fetch("/api/admin/auth", {
      method: "DELETE",
      credentials: "same-origin",
    }).catch(() => {});
    setToken("");
    setValid(false);
  }, []);

  const login = useCallback(async (username, password) => {
    let res;
    try {
      res = await fetch("/api/admin/auth", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
    } catch {
      if (process.env.NODE_ENV === "production") throw new Error("Network error, please try again.");
      res = await mockFetch("/api/admin/auth", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || (!data.ok && !data.token)) {
      throw new Error(data.error || "Sign in failed, please try again.");
    }
    try {
      // Remove any legacy raw JWT from localStorage; keep only a non-secret flag for VisitTracker
      localStorage.removeItem(TOKEN_KEY);
      localStorage.setItem(ADMIN_FLAG_KEY, "1");
    } catch {
      /* ignore */
    }
    if (data.token && process.env.NODE_ENV !== "production") setToken(data.token);
    setValid(true);
    return data;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      setChecking(true);
      try {
        let res;
        try {
          res = await fetch("/api/admin/auth-check", {
            credentials: "same-origin",
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          });
        } catch (e) {
          if (process.env.NODE_ENV === "production") throw e;
          res = await mockFetch("/api/admin/auth-check", {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          });
        }
        if (!cancelled) {
          setValid(res.ok);
          try {
            if (res.ok) {
              localStorage.removeItem(TOKEN_KEY);
              localStorage.setItem(ADMIN_FLAG_KEY, "1");
            } else {
              localStorage.removeItem(ADMIN_FLAG_KEY);
            }
          } catch {
            /* ignore */
          }
        }
      } catch {
        if (!cancelled) setValid(false);
      } finally {
        if (!cancelled) setChecking(false);
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const authFetch = useCallback(
    async (url, options = {}) => {
      let res;
      try {
        res = await fetch(url, {
          ...options,
          credentials: "same-origin",
          headers: {
            ...(options.headers || {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (res.status === 401) {
          logout();
          throw new Error("Authentication session expired. Please sign in again.");
        }
        const isNullBody = [204, 205, 304].includes(res.status);
        const body = isNullBody ? null : await res.text();
        return new Response(body, {
          status: res.status,
          headers: res.headers.has("Content-Type")
            ? res.headers
            : { "Content-Type": "application/json" },
        });
      } catch (err) {
        // In production, network error or auth failure is reported cleanly
        if (process.env.NODE_ENV === "production") {
          if (res?.status === 401) {
            logout();
            throw new Error("Authentication session expired. Please sign in again.");
          }
          throw new Error(err.message || "Network connection error. Please try again.");
        }
        // Dev only: fall back to mock
        res = await mockFetch(url, {
          ...options,
          headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.status === 401) {
          logout();
        }
        return res;
      }
    },
    [token, logout],
  );

  return (
    <AdminAuthContext.Provider
      value={{ token, valid, checking, login, logout, authFetch }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}

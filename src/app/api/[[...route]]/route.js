/* Catch-all Next.js App Router API handler that wraps the existing
   api/index.js dispatcher without duplicating any backend logic. */

import apiHandler from "../../../../api/index.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PUBLIC_CACHEABLE_GET_ROUTES = new Set([
  "projects",
  "projects.json",
  "mini-projects",
  "mini-projects.json",
  "skills",
  "skills.json",
  "blog",
  "blog.json",
  "site",
  "site.json",
  "music-analysis.json",
]);

async function dispatch(request, context) {
  const params = await context.params;
  const segments = Array.isArray(params?.route) ? params.route : [];
  const routePath = segments.join("/");

  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());
  if (routePath) query.__route = routePath;

  const headers = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  let body = undefined;
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    const ct = headers["content-type"] || "";
    try {
      if (ct.includes("application/json")) {
        const text = await request.text();
        body = text ? JSON.parse(text) : {};
      } else if (ct.includes("application/x-www-form-urlencoded")) {
        const text = await request.text();
        body = Object.fromEntries(new URLSearchParams(text).entries());
      } else if (ct.includes("multipart/form-data")) {
        body = Buffer.from(await request.arrayBuffer());
      } else {
        const text = await request.text();
        body = text || undefined;
      }
    } catch {
      body = undefined;
    }
  }

  const clientIp =
    headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    headers["x-real-ip"] ||
    "";

  const req = {
    method,
    url: `${url.pathname}${url.search}`,
    headers,
    query,
    body,
    ip: clientIp,
    connection: { remoteAddress: clientIp },
    socket: { remoteAddress: clientIp },
  };

  let statusCode = 200;
  const resHeaders = new Headers();
  let responseBody = null;
  let ended = false;

  const res = {
    get statusCode() {
      return statusCode;
    },
    set statusCode(code) {
      statusCode = Number(code) || 200;
    },
    setHeader(key, value) {
      if (Array.isArray(value)) {
        resHeaders.delete(key);
        for (const v of value) resHeaders.append(key, String(v));
      } else if (value !== undefined) {
        resHeaders.set(key, String(value));
      }
      return res;
    },
    getHeader(key) {
      return resHeaders.get(key);
    },
    removeHeader(key) {
      resHeaders.delete(key);
      return res;
    },
    status(code) {
      statusCode = Number(code) || 200;
      return res;
    },
    json(data) {
      if (ended) return res;
      ended = true;
      if (!resHeaders.has("content-type")) {
        resHeaders.set("content-type", "application/json; charset=utf-8");
      }
      responseBody = JSON.stringify(data);
      return res;
    },
    send(data) {
      if (ended) return res;
      ended = true;
      if (Buffer.isBuffer(data) || data instanceof Uint8Array) {
        responseBody = data;
      } else if (typeof data === "object" && data !== null) {
        if (!resHeaders.has("content-type")) {
          resHeaders.set("content-type", "application/json; charset=utf-8");
        }
        responseBody = JSON.stringify(data);
      } else {
        responseBody = data == null ? "" : String(data);
      }
      return res;
    },
    end(data) {
      if (ended) return res;
      ended = true;
      if (data !== undefined) {
        responseBody =
          Buffer.isBuffer(data) || data instanceof Uint8Array
            ? data
            : String(data);
      }
      return res;
    },
    redirect(codeOrUrl, maybeUrl) {
      if (ended) return res;
      ended = true;
      if (typeof maybeUrl === "string") {
        statusCode = Number(codeOrUrl) || 302;
        resHeaders.set("location", maybeUrl);
      } else {
        statusCode = 302;
        resHeaders.set("location", String(codeOrUrl));
      }
      responseBody = null;
      return res;
    },
  };

  try {
    await apiHandler(req, res);
  } catch (err) {
    console.error(`[api] unhandled error on ${routePath}:`, err);
    if (!ended) {
      statusCode = 500;
      resHeaders.set("content-type", "application/json; charset=utf-8");
      responseBody = JSON.stringify({ error: "Internal server error" });
    }
  }

  /* Enable edge/CDN caching on public read-only JSON routes so high traffic
     doesn't overwhelm serverless functions or Postgres. Admin & mutating routes
     remain strictly uncached. */
  if (
    method === "GET" &&
    statusCode === 200 &&
    PUBLIC_CACHEABLE_GET_ROUTES.has(routePath)
  ) {
    resHeaders.set(
      "cache-control",
      "public, max-age=30, s-maxage=60, stale-while-revalidate=300",
    );
  }

  const nullBodyStatus = statusCode === 204 || statusCode === 205 || statusCode === 304;
  return new Response(nullBodyStatus ? null : responseBody, {
    status: statusCode,
    headers: resHeaders,
  });
}

export const GET = dispatch;
export const POST = dispatch;
export const PUT = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
export const OPTIONS = dispatch;
export const HEAD = dispatch;

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "visitor_session_id";
const HEARTBEAT_MS = 25000; // matches ONLINE_WINDOW_SECONDS on the backend with room to spare

function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

function getClientGeoHints() {
  try {
    const timeZone = Intl?.DateTimeFormat?.()?.resolvedOptions?.()?.timeZone || "";
    const locale = navigator?.language || "";
    return { timeZone, locale };
  } catch {
    return {};
  }
}

const isBot = () => {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const host = window.location.hostname || "";
  if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host.endsWith(".local")) {
    return true;
  }
  return Boolean(
    navigator.webdriver ||
    /Lighthouse|Googlebot|bingbot|crawler|spider|HeadlessChrome|Playwright|Puppeteer/i.test(
      navigator.userAgent || "",
    ),
  );
};

export default function VisitTracker() {
  const pathname = usePathname() || "/";

  const getAdminToken = () => {
    try {
      return localStorage.getItem("admin_token") || "";
    } catch {
      return "";
    }
  };

  // record a page view (and mark the visitor online) whenever the route changes
  useEffect(() => {
    if (isBot()) return;
    const adminToken = getAdminToken();
    if (adminToken) {
      // Send one silent ping with adminToken to clean up online presence if any, without tracking a visit
      fetch("/api/admin/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          path: pathname,
          sessionId: getSessionId(),
          adminToken,
        }),
      }).catch(() => {});
      return;
    }

    const controller = new AbortController();
    fetch("/api/admin/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        sessionId: getSessionId(),
        ...getClientGeoHints(),
      }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [pathname]);

  // keep sending lightweight heartbeats so "online now" stays accurate
  // while the visitor stays on the same page
  useEffect(() => {
    if (isBot() || getAdminToken()) return;

    const interval = setInterval(() => {
      if (getAdminToken()) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      fetch("/api/admin/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: pathname,
          sessionId: getSessionId(),
          heartbeat: true,
          ...getClientGeoHints(),
        }),
      }).catch(() => {});
    }, HEARTBEAT_MS);
    return () => clearInterval(interval);
  }, [pathname]);

  return null;
}

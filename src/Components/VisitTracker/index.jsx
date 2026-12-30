"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "visitor_session_id";
const VISITOR_KEY = "visitor_uid";
const ENTRY_FLAG_KEY = "visitor_entry_sent";
const HEARTBEAT_MS = 25000;

function makeId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = makeId();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return makeId();
  }
}

function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = makeId();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

function consumeEntryFlag() {
  try {
    if (sessionStorage.getItem(ENTRY_FLAG_KEY)) return false;
    sessionStorage.setItem(ENTRY_FLAG_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

function getClientHints() {
  try {
    const timeZone = Intl?.DateTimeFormat?.()?.resolvedOptions?.()?.timeZone || "";
    const locale = navigator?.language || "";
    const sp = new URLSearchParams(window.location.search || "");
    return {
      timeZone,
      locale,
      referrer: document.referrer || "",
      utmSource: sp.get("utm_source") || "",
      utmMedium: sp.get("utm_medium") || "",
      utmCampaign: sp.get("utm_campaign") || "",
      utmTerm: sp.get("utm_term") || "",
    };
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

function getAdminToken() {
  try {
    return localStorage.getItem("admin_token") || "";
  } catch {
    return "";
  }
}

function sendBeaconJSON(payload) {
  try {
    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    if (navigator.sendBeacon?.("/api/admin/track", blob)) return;
  } catch {
    // fallback below
  }
  fetch("/api/admin/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

export default function VisitTracker() {
  const pathname = usePathname() || "/";
  const lastBeatRef = useRef(0);

  // Record a page view (and mark visitor online) whenever the route changes
  useEffect(() => {
    if (isBot()) return;
    const adminToken = getAdminToken();
    const sessionId = getSessionId();
    if (adminToken) {
      fetch("/api/admin/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ path: pathname, sessionId, adminToken }),
      }).catch(() => {});
      return;
    }

    lastBeatRef.current = Date.now();
    const controller = new AbortController();
    fetch("/api/admin/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        sessionId,
        visitorId: getVisitorId(),
        entry: consumeEntryFlag(),
        ...getClientHints(),
      }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [pathname]);

  // Lightweight heartbeat + active engagement seconds on visibility/unload
  useEffect(() => {
    if (isBot() || getAdminToken()) return;

    const flushEngagement = (beacon = false) => {
      if (getAdminToken()) return;
      const now = Date.now();
      const elapsed = lastBeatRef.current
        ? Math.min(120, Math.max(0, Math.round((now - lastBeatRef.current) / 1000)))
        : 0;
      lastBeatRef.current = now;
      const payload = {
        path: pathname,
        sessionId: getSessionId(),
        heartbeat: true,
        engagedSec: elapsed,
        timeZone: Intl?.DateTimeFormat?.()?.resolvedOptions?.()?.timeZone || "",
        locale: navigator?.language || "",
      };
      if (beacon) {
        sendBeaconJSON(payload);
      } else {
        fetch("/api/admin/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).catch(() => {});
      }
    };

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      flushEngagement(false);
    }, HEARTBEAT_MS);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushEngagement(true);
      } else {
        lastBeatRef.current = Date.now();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

  return null;
}

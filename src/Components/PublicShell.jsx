"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Header from "./Header";
import Footer from "./Footer";
import VisitTracker from "./VisitTracker";
import ErrorBoundary from "./ErrorBoundary";
import { SiteInfoProvider } from "../Hooks/useSiteInfo";

const Cursor = dynamic(() => import("./Cursor"), { ssr: false });

export default function PublicShell({ children, initialSite = null }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  const [isDesktopPointer, setIsDesktopPointer] = useState(false);
  const [navProgress, setNavProgress] = useState(0); // 0 = hidden, 1..100 = bar width
  const [navKey, setNavKey] = useState(0);
  const prevPath = useRef(pathname);
  const progressActive = useRef(false);
  const timers = useRef([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const finishProgress = useCallback(() => {
    clearTimers();
    progressActive.current = false;
    setNavProgress(100);
    timers.current.push(
      setTimeout(() => {
        setNavProgress(0);
      }, 220),
    );
  }, [clearTimers]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches) {
      setIsDesktopPointer(true);
    }
  }, []);

  /* Start the non-blocking top progress bar synchronously on internal link click
     (never slap an opaque overlay over a page that has already painted). */
  useEffect(() => {
    if (isAdmin) return;
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = e.target?.closest?.("a[href]");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (!rawHref.startsWith("/") || rawHref.startsWith("//") || rawHref.startsWith("/admin")) {
        return;
      }
      const nextUrl = new URL(anchor.href, window.location.origin);
      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.pathname === window.location.pathname) return;

      clearTimers();
      progressActive.current = true;
      setNavProgress(28);
      timers.current.push(setTimeout(() => setNavProgress(72), 180));
      timers.current.push(setTimeout(() => finishProgress(), 4000));
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, [isAdmin, clearTimers, finishProgress]);

  /* Complete progress bar & trigger smooth subtle entrance once the new route lands. */
  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      setNavKey((k) => k + 1);
      if (progressActive.current) finishProgress();
    }
  }, [pathname, finishProgress]);

  return (
    <SiteInfoProvider initialSite={initialSite}>
      {isDesktopPointer && <Cursor />}
      {isAdmin ? (
        children
      ) : (
        <>
          <VisitTracker />
          {navProgress > 0 && (
            <div
              aria-hidden="true"
              className="fixed top-0 left-0 right-0 z-[100] h-[2px] pointer-events-none"
            >
              <div
                className="h-full transition-all duration-200 ease-out"
                style={{
                  width: `${navProgress}%`,
                  opacity: navProgress === 100 ? 0 : 1,
                  background: "linear-gradient(90deg, #615FFF 0%, #00D5BE 100%)",
                  boxShadow: "0 0 10px rgba(0,213,190,0.65)",
                }}
              />
            </div>
          )}
          <Header />
          <ErrorBoundary key={pathname}>
            <main
              className={navKey > 0 ? "page-reveal" : undefined}
              key={pathname}
              style={{ minHeight: "calc(100vh - 116px)" }}
            >
              {children}
            </main>
          </ErrorBoundary>
          <Footer />
        </>
      )}
    </SiteInfoProvider>
  );
}

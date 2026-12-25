"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import VisitTracker from "./VisitTracker";
import ErrorBoundary from "./ErrorBoundary";
import BootLoader from "./BootLoader";
import PageTransition from "./PageTransition";
import Cursor from "./Cursor";
import { SiteInfoProvider } from "../Hooks/useSiteInfo";

export default function PublicShell({ children, initialSite = null }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  const [booted, setBooted] = useState(true);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("booted") !== "1") {
        setBooted(false);
      }
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const handleBooted = useCallback(() => {
    try {
      sessionStorage.setItem("booted", "1");
    } catch {
      /* private mode */
    }
    setBooted(true);
  }, []);

  const [transitioning, setTransitioning] = useState(false);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      setTransitioning(true);
      const timer = setTimeout(() => setTransitioning(false), 850);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <SiteInfoProvider initialSite={initialSite}>
      <Cursor />
      {isAdmin ? (
        children
      ) : (
        <>
          <VisitTracker />
          {!booted && <BootLoader onDone={handleBooted} />}
          <Header />
          <PageTransition active={transitioning} path={pathname} />
          <ErrorBoundary key={pathname}>
            <main
              className="page-reveal"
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

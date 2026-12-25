"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Header from "./Header";
import Footer from "./Footer";
import VisitTracker from "./VisitTracker";
import ErrorBoundary from "./ErrorBoundary";
import { SiteInfoProvider } from "../Hooks/useSiteInfo";

/* Lazy-load non-critical chrome so initial LCP/FCP JS stays tiny */
const PageTransition = dynamic(() => import("./PageTransition"), { ssr: false });
const Cursor = dynamic(() => import("./Cursor"), { ssr: false });

export default function PublicShell({ children, initialSite = null }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  const [isDesktopPointer, setIsDesktopPointer] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches) {
      setIsDesktopPointer(true);
    }
  }, []);

  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      setHasNavigated(true);
      setTransitioning(true);
      const timer = setTimeout(() => setTransitioning(false), 650);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <SiteInfoProvider initialSite={initialSite}>
      {isDesktopPointer && <Cursor />}
      {isAdmin ? (
        children
      ) : (
        <>
          <VisitTracker />
          <Header />
          {transitioning && <PageTransition active={transitioning} path={pathname} />}
          <ErrorBoundary key={pathname}>
            <main
              className={hasNavigated ? "page-reveal" : undefined}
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

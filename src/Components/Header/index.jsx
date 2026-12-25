"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActiveNav } from "../../Hooks/useActiveNav";
import { useSiteInfo } from "../../Hooks/useSiteInfo";

const CLOSE_ANIM_MS = 220;

export default function Header() {
  const { isActive } = useActiveNav();
  const site = useSiteInfo();
  const pathname = usePathname();
  const brand = site?.brand || "Mohammad-Mehdi-Sadeghi";
  const github = site?.github || "https://github.com/MohammadMehdiSadeghi";
  const linkedin =
    site?.linkedin || "https://www.linkedin.com/in/mohammad-mehdi-sadeghi";
  const telegram = site?.telegram || "https://t.me/Mohammad_sadeghi34";

  /* Keep menu conditionally mounted (zero duplicate nav links in initial DOM)
     while giving close transitions time to play smoothly. */
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeTimer = useRef(null);

  const openMenu = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setMenuMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setMenuOpen(true));
    });
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setMenuMounted(false);
      closeTimer.current = null;
    }, CLOSE_ANIM_MS);
  }, []);

  const toggleMenu = useCallback(() => {
    if (menuOpen) closeMenu();
    else openMenu();
  }, [menuOpen, openMenu, closeMenu]);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    if (!menuMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuMounted, closeMenu]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const links = [
    { to: "/", key: "home", label: "Home" },
    { to: "/about", key: "about", label: "About" },
    { to: "/project", key: "project", label: "Projects" },
    { to: "/blog", key: "blog", label: "Blog" },
    { to: "/contact", key: "contact", label: "Contact-me" },
  ];

  const middleLinks = links.slice(0, links.length - 1);

  return (
    <header className="sticky top-0 z-50 h-[58px] w-full bg-[#0F172B]">
      <div className="relative w-full h-[58px] flex items-center justify-between px-3 sm:px-6 md:px-0 border-b-[1px] border-[#90a1b977]">
        <div className="flex items-center h-full min-w-0">
          <Link
            href="/"
            onClick={menuMounted ? closeMenu : undefined}
            className="text-[13px] sm:text-[15px] md:text-[16px] text-[#90A1B9] py-[16px] px-3 sm:px-5 md:px-5 lg:px-6 md:w-60 lg:w-[344px] xl:w-[416px] 2xl:w-[513px] shrink-0 md:border-r-[1px] md:border-[#90a1b977] truncate max-w-[200px] sm:max-w-[280px] md:max-w-none"
          >
            {brand}
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center h-full">
            <ul className="flex items-center h-full">
              {middleLinks.map((link, index) => (
                <li
                  key={link.key}
                  className={`flex justify-center items-center h-full ${
                    link.key === "home" ? "border-r border-[#90a1b977]" : ""
                  } ${
                    index > 1 ? "border-l border-[#90a1b977]" : ""
                  } ${
                    index === middleLinks.length - 1
                      ? "border-r border-[#90a1b977]"
                      : ""
                  }`}
                >
                  <Link
                    className={`nav-underscore py-[16px] px-2 sm:px-2.5 md:px-3 lg:px-4 xl:px-6 text-[13px] md:text-[14px] lg:text-[15px] whitespace-nowrap text-center text-[#90A1B9] transition-all duration-300 border-b-4 ${
                      isActive(link.key)
                        ? "border-b-[#FFB86A] text-white"
                        : "border-b-transparent"
                    }`}
                    href={link.to}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <ul className="hidden md:flex items-center h-full shrink-0">
          <li className="border-l-[1px] border-[#90a1b977] flex justify-center items-center h-full">
            <Link
              className={`nav-underscore py-[16px] px-2.5 sm:px-3.5 md:px-4 lg:px-6 xl:px-[28px] text-[13px] md:text-[14px] lg:text-[15px] whitespace-nowrap text-center text-[#90A1B9] transition-all duration-300 border-b-4 ${
                isActive("contact")
                  ? "border-b-[#FFB86A] text-white"
                  : "border-b-transparent"
              }`}
              href="/contact"
            >
              Contact-me
            </Link>
          </li>
        </ul>

        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-overlay"
          aria-label="Toggle navigation menu"
          className={`mobile-menu md:hidden flex items-center justify-center w-10 h-10 cursor-pointer relative z-50 rounded-lg transition-colors duration-200 hover:bg-[#7888a022] ${
            menuOpen ? "is-open" : ""
          }`}
        >
          <div className="hamburger-icon">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>
      </div>

      {menuMounted && (
        <nav
          id="mobile-nav-overlay"
          aria-label="Mobile"
          className={`mobile-overlay md:hidden fixed inset-x-0 top-[58px] bottom-0 h-[calc(100dvh-58px)] z-40 flex flex-col overflow-y-auto bg-[#081224]/95 backdrop-blur-xl ${
            menuOpen ? "is-open" : ""
          }`}
        >
          {/* Ambient glow & subtle blueprint grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-[58px] bottom-0 -z-10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 85% 15%, rgba(97,95,255,0.22) 0%, transparent 50%), radial-gradient(circle at 15% 85%, rgba(0,213,190,0.14) 0%, transparent 50%), linear-gradient(rgba(144,161,185,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(144,161,185,0.04) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 100% 100%, 32px 32px, 32px 32px",
            }}
          />

          <div className="px-6 pt-6 pb-2 flex items-center justify-between text-[11px] font-mono text-[#68768C]">
            <span>// navigation</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D5BE]" />
              ready
            </span>
          </div>

          <ul className="flex-1 flex flex-col justify-center px-5 py-4 gap-2.5">
            {links.map((link, idx) => {
              const active = isActive(link.key);
              return (
                <li
                  key={link.key}
                  className="mobile-nav-item"
                  style={{ transitionDelay: menuOpen ? `${idx * 45}ms` : "0ms" }}
                >
                  <Link
                    href={link.to}
                    onClick={closeMenu}
                    className={`group relative flex items-center justify-between px-5 py-4 rounded-xl border transition-all duration-200 ${
                      active
                        ? "bg-[#615FFF1A] border-[#615FFF80] text-white shadow-[0_0_24px_-8px_rgba(97,95,255,0.55)]"
                        : "bg-[#0F172B]/70 border-[#90a1b926] text-[#90A1B9] hover:border-[#615FFF66] hover:text-white hover:bg-[#0F172B]"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#FFB86A]"
                      />
                    )}
                    <span className="flex items-center gap-4 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`text-[12px] font-mono ${
                          active ? "text-[#00D5BE]" : "text-[#4B576D]"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="nav-underscore text-[20px] sm:text-[22px] tracking-wide truncate">
                        {link.label}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex items-center gap-2 text-[14px] font-mono transition-transform duration-200 group-hover:translate-x-1 ${
                        active ? "text-[#FFB86A]" : "text-[#4B576D] group-hover:text-[#00D5BE]"
                      }`}
                    >
                      {active && (
                        <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#FFB86A1A] border border-[#FFB86A44]">
                          active
                        </span>
                      )}
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div
            className="mobile-nav-item px-6 py-5 border-t border-[#90a1b926] bg-[#0F172B]/60 flex items-center justify-between gap-4"
            style={{ transitionDelay: menuOpen ? `${links.length * 45}ms` : "0ms" }}
          >
            <span className="text-[12px] font-mono text-[#68768C]">// find-me-in</span>
            <div className="flex items-center gap-3">
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile of Mohammad Mehdi Sadeghi"
                className="w-10 h-10 rounded-lg bg-[#081224] border border-[#90a1b933] flex items-center justify-center hover:border-[#615FFF] transition-colors"
              >
                <img
                  src="/assets/Images/MdiGithub.webp"
                  width="22"
                  height="22"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  alt=""
                  aria-hidden="true"
                  className="w-[22px] h-[22px]"
                />
              </a>
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile of Mohammad Mehdi Sadeghi"
                className="w-10 h-10 rounded-lg bg-[#081224] border border-[#90a1b933] flex items-center justify-center hover:border-[#615FFF] transition-colors"
              >
                <img
                  src="/assets/Images/RiLinkedinFill.webp"
                  width="22"
                  height="22"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  alt=""
                  aria-hidden="true"
                  className="w-[22px] h-[22px]"
                />
              </a>
              <a
                href={telegram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram profile of Mohammad Mehdi Sadeghi"
                className="w-10 h-10 rounded-lg bg-[#081224] border border-[#90a1b933] flex items-center justify-center hover:border-[#615FFF] transition-colors"
              >
                <img
                  src="/assets/Images/BasilTelegramSolid.webp"
                  width="22"
                  height="22"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  alt=""
                  aria-hidden="true"
                  className="w-[22px] h-[22px]"
                />
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

"use client";

import React from "react";
import SnakeBar from "../../../Components/SnakeBar";
import ProjectSection from "../ProjectSection";
import useClickTrack from "../../../Hooks/useClickTrack";

const categories = [
  { name: "All Web Project" },
  { name: "React" },
  { name: "Next.js" },
  { name: "Node.js" },
  { name: "JavaScript" },
  { name: "Tailwind" },
  { name: "HTML" },
  { name: "CSS" },
];

/* All filter icons share one style: thin outline strokes in currentColor
   (the React atom is the reference), so they tint with the row text color. */
function TechIcon({ name, className }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };
  switch (name) {
    case "React":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
        </svg>
      );
    case "Next.js":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.2 16.8V7.2l7.6 9.6V7.2" strokeWidth={2.3} />
        </svg>
      );
    case "Node.js":
      return (
        <svg {...common}>
          <path d="M12 2.6l8 4.7v9.4l-8 4.7-8-4.7V7.3l8-4.7z" />
          <text x="12" y="16.2" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="currentColor" stroke="none" fontFamily="monospace">JS</text>
        </svg>
      );
    case "JavaScript":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
          <text x="18.2" y="18.4" textAnchor="end" fontSize="8.6" fontWeight="800" fill="currentColor" stroke="none" fontFamily="monospace">JS</text>
        </svg>
      );
    case "Tailwind":
      return (
        <svg {...common} strokeWidth={2}>
          <path d="M2.5 12.5c2.4-3.6 4.9-3.9 7.4-.9 2.1 2.5 4.2 2.9 6.6.7 1.7-1.6 3.3-2 5-1.2" />
          <path d="M5.8 17.8c1.9-2.5 3.9-2.7 5.9-.6 1.7 1.8 3.5 2.1 5.4.5 1.3-1.1 2.6-1.4 3.9-.9" opacity="0.55" strokeWidth={1.5} />
        </svg>
      );
    case "HTML":
      return (
        <svg {...common}>
          <path d="M4 3h16l-1.5 15.6L12 21l-6.5-2.4L4 3z" />
          <text x="12" y="16.4" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="currentColor" stroke="none" fontFamily="monospace">5</text>
        </svg>
      );
    case "CSS":
      return (
        <svg {...common}>
          <path d="M4 3h16l-1.5 15.6L12 21l-6.5-2.4L4 3z" />
          <text x="12" y="16.4" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="currentColor" stroke="none" fontFamily="monospace">3</text>
        </svg>
      );
    default:
      // "All Web Project" reuses the colored folder icon from the Bio tabs
      return (
        <img src="/assets/Images/icon folder.svg" width="20" height="20" loading="lazy" decoding="async" fetchPriority="low" className="w-4 h-4 lg:w-5 lg:h-5 shrink-0" alt="" aria-hidden="true" />
      );
  }
}

const miniCategory = { name: "All Mini Project", img: null };

function CheckMark() {
  return (
    <svg
      width="10"
      height="8"
      viewBox="0 0 10 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1 4L3.5 6.5L9 1"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FilterBox({
  activeCategory,
  setActiveCategory,
  projects,
  loading,
}) {
  const { trackClick } = useClickTrack();
  const isMini = activeCategory === miniCategory.name;
  const projectCount = Array.isArray(projects) ? projects.length : 0;

  const trackFilter = (name) => {
    trackClick({
      targetType: "filter",
      targetId: name?.toLowerCase().replace(/\s+/g, "-") || "all",
      targetLabel: name || "All",
    });
  };

  const scrollTopOnMobile = () => {
    if (typeof window !== "undefined" && window.scrollY > 80) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const selectCategory = (name, e) => {
    trackFilter(name);
    setActiveCategory(name);
    e?.currentTarget?.scrollIntoView?.({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
    scrollTopOnMobile();
  };

  return (
    <section className="flex justify-start md:h-full border-[#90a1b977]">
      <div className="hidden lg:block relative w-14 border-r border-[#90a1b977] h-[calc(100vh-116px)]">
        <SnakeBar />
      </div>

      {/* ── Mobile: Sticky Segmented Tabs + Horizontal Filter Chips ── */}
      <div className="w-full md:hidden text-[#90A1B9]">
        <nav
          aria-label="Project filters"
          className="sticky top-[58px] z-30 bg-[#0F172B]/95 backdrop-blur-md border-b border-[#90a1b933]"
        >
          {/* Row 1: Always-visible Web vs Mini segmented switcher */}
          <div className="px-3 pt-2.5 pb-2">
            <div
              role="tablist"
              aria-label="Project type"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#081224] border border-[#90a1b926]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isMini}
                onClick={() => {
                  if (isMini) {
                    trackFilter("All Web Project");
                    setActiveCategory("All Web Project");
                    scrollTopOnMobile();
                  }
                }}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[12px] font-medium border transition-all duration-150 cursor-pointer ${
                  !isMini
                    ? "bg-[#615FFF]/20 text-white border-[#615FFF]/60 shadow-[0_0_16px_-6px_rgba(97,95,255,0.65)]"
                    : "border-transparent text-[#90A1B9] hover:text-white"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
                <span>Web Projects</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={isMini}
                onClick={() => {
                  if (!isMini) {
                    trackFilter(miniCategory.name);
                    setActiveCategory(miniCategory.name);
                    scrollTopOnMobile();
                  }
                }}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[12px] font-medium border transition-all duration-150 cursor-pointer ${
                  isMini
                    ? "bg-[#00D5BE]/15 text-white border-[#00D5BE]/55 shadow-[0_0_16px_-6px_rgba(0,213,190,0.55)]"
                    : "border-transparent text-[#90A1B9] hover:text-white"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>Mini Projects</span>
              </button>
            </div>
          </div>

          {/* Row 2: Single-row scrollable tech chips (Web) or short hint (Mini) */}
          {!isMini ? (
            <div className="relative">
              <div className="flex items-center gap-1.5 px-3 pb-2 overflow-x-auto no-scrollbar">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.name;
                  const shortLabel =
                    cat.name === "All Web Project" ? "All" : cat.name;
                  return (
                    <button
                      type="button"
                      key={cat.name}
                      aria-pressed={isActive}
                      onClick={(e) => selectCategory(cat.name, e)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] border transition-all duration-150 cursor-pointer ${
                        isActive
                          ? "bg-[#615FFF] border-[#615FFF] text-white shadow-[0_2px_12px_rgba(97,95,255,0.4)]"
                          : "bg-[#081224] border-[#90a1b92e] text-[#90A1B9] hover:border-[#90a1b966] hover:text-white"
                      }`}
                    >
                      {cat.name !== "All Web Project" && (
                        <TechIcon name={cat.name} className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{shortLabel}</span>
                    </button>
                  );
                })}
                {/* Extra end spacer so last chip clears the right edge fade */}
                <span aria-hidden="true" className="w-4 shrink-0" />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 bottom-2 w-8"
                style={{
                  background: "linear-gradient(90deg, transparent 0%, rgba(15,23,43,0.95) 100%)",
                }}
              />
            </div>
          ) : (
            <p className="px-3.5 pb-2 text-[11px] text-[#68768C]">
              Quick tools, UI experiments &amp; interactive demos
            </p>
          )}

          {/* Row 3: Live count & quick reset */}
          <div className="px-3.5 py-1.5 border-t border-[#90a1b91f] bg-[#081224]/50 flex items-center justify-between text-[11px]">
            <span className="text-[#90A1B9] truncate">
              <span className={isMini ? "text-[#00D5BE]" : "text-[#615FFF]"}>
                {"// "}
              </span>
              {loading
                ? "Loading projects..."
                : `${projectCount} ${projectCount === 1 ? "project" : "projects"}${
                    !isMini && activeCategory !== "All Web Project"
                      ? ` in ${activeCategory}`
                      : ""
                  }`}
            </span>
            {!isMini && activeCategory !== "All Web Project" && (
              <button
                type="button"
                onClick={() => {
                  trackFilter("All Web Project");
                  setActiveCategory("All Web Project");
                  scrollTopOnMobile();
                }}
                className="shrink-0 ml-2 text-[#FFB86A] hover:text-white transition-colors cursor-pointer"
              >
                Reset ×
              </button>
            )}
          </div>
        </nav>

        <ProjectSection projects={projects} loading={loading} />
      </div>

      <nav className="hidden md:block w-60 lg:w-72 xl:w-[360px] 2xl:w-[457px] shrink-0 border-r-[1px] border-[#90a1b977] h-[calc(100vh-116px)] text-[#90A1B9] overflow-y-auto">
        <ul className="flex flex-col">
          <h2 className="px-5 lg:px-7 py-3.5 w-full flex items-center gap-2.5 border-b-[1px] border-[#90a1b977] text-white">
            projects
            <img loading="lazy" decoding="async" fetchPriority="low" width="12" height="12" aria-hidden="true" className="w-3 h-3" src="/assets/Images/Vector.svg" alt="" />
          </h2>
          {categories.map((cat) => {
            const isActive = activeCategory === cat.name;
            return (
              <li
                key={cat.name}
                onClick={() => { trackFilter(cat.name); setActiveCategory(cat.name); }}
                className={`px-5 lg:px-8 xl:px-12 py-3 cursor-pointer flex gap-3 items-center duration-100 ${
                  isActive ? "bg-[#7888a033] text-white" : "text-[#90A1B9]"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 duration-150 ${
                    isActive
                      ? "bg-[#615FFF] border-[#615FFF]"
                      : "border-[#90a1b966]"
                  }`}
                >
                  {isActive && <CheckMark />}
                </span>
                <TechIcon name={cat.name} className="w-5 h-5 lg:w-6 lg:h-6 shrink-0" />
                <span className="text-[13px]">{cat.name}</span>
              </li>
            );
          })}
        </ul>
        <ul className="flex flex-col border-t-[1px] border-[#90a1b977]">
          <h2 className="px-5 lg:px-7 py-3.5 w-full flex items-center gap-2.5 border-b-[1px] border-[#90a1b977] text-white">
            mini-projects
            <img loading="lazy" decoding="async" fetchPriority="low" width="12" height="12" aria-hidden="true" className="w-3 h-3" src="/assets/Images/Vector.svg" alt="" />
          </h2>
          {(() => {
            const isActive = activeCategory === miniCategory.name;
            return (
              <li
                onClick={() => { trackFilter(miniCategory.name); setActiveCategory(miniCategory.name); }}
                className={`px-5 lg:px-8 xl:px-12 py-3 cursor-pointer flex gap-3 items-center duration-100 ${
                  isActive ? "bg-[#7888a033] text-white" : "text-[#90A1B9]"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 duration-150 ${
                    isActive
                      ? "bg-[#615FFF] border-[#615FFF]"
                      : "border-[#90a1b966]"
                  }`}
                >
                  {isActive && <CheckMark />}
                </span>
                <span className="text-[13px]">{miniCategory.name}</span>
              </li>
            );
          })()}
        </ul>
      </nav>
    </section>
  );
}

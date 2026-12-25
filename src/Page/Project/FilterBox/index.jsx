"use client";

import React, { useState } from "react";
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
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [miniOpen, setMiniOpen] = useState(false);
  const { trackClick } = useClickTrack();

  const trackFilter = (name) => {
    trackClick({
      targetType: "filter",
      targetId: name?.toLowerCase().replace(/\s+/g, "-") || "all",
      targetLabel: name || "All",
    });
  };

  return (
    <section className="flex justify-start md:h-full border-[#90a1b977]">
      <div className="hidden lg:block relative w-14 border-r border-[#90a1b977] h-[calc(100vh-116px)]">
        <SnakeBar />
      </div>

      <nav className="w-full md:hidden text-[#90A1B9]">
        <h2
          onClick={() => {
            trackFilter("All Web Project");
            setProjectsOpen((prev) => {
              const next = !prev;
              if (next) {
                setMiniOpen(false);
                setActiveCategory("All Web Project");
              }
              return next;
            });
          }}
          className="px-4 py-3 w-full flex items-center gap-2.5 border-b-[1px] border-[#90a1b977] text-white cursor-pointer select-none"
        >
          projects
          <img loading="lazy" decoding="async" fetchPriority="low" width="12" height="12" aria-hidden="true"
            className={`w-3 h-3 duration-200 ${projectsOpen ? "rotate-90" : "rotate-0"}`}
            src="/assets/Images/Vector.svg"
            alt=""
          />
        </h2>
        <ul
          className={`${projectsOpen ? "flex" : "hidden"} flex-col border-b-[1px] border-[#90a1b977]`}
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.name;
            return (
              <li
                key={cat.name}
                onClick={() => { trackFilter(cat.name); setActiveCategory(cat.name); }}
                className={`px-6 py-3 cursor-pointer flex gap-3 items-center duration-100 ${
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
                <TechIcon name={cat.name} className="w-5 h-5 shrink-0" />
                <span className="text-[12px]">{cat.name}</span>
              </li>
            );
          })}
        </ul>

        {projectsOpen && (
          <ProjectSection projects={projects} loading={loading} />
        )}

        <h2 onClick={() => {
            trackFilter(miniCategory.name);
            setMiniOpen((prev) => {
              const next = !prev;
              if (next) {
                setProjectsOpen(false);
                setActiveCategory(miniCategory.name);
              }
              return next;
            });
          }}
          className={`px-4 py-3 w-full flex items-center gap-2.5 text-white cursor-pointer select-none ${miniOpen ? "border-b-[1px] border-[#90a1b977]" : ""}`}
        >
          mini-project
          <img loading="lazy" decoding="async" fetchPriority="low" width="12" height="12" aria-hidden="true"
            className={`w-3 h-3 duration-200 ${miniOpen ? "rotate-90" : "rotate-0"}`}
            src="/assets/Images/Vector.svg"
            alt=""
          />
        </h2>
        <ul
          className={`${miniOpen ? "flex" : "hidden"} flex-col border-b-[1px] border-[#90a1b977]`}
        >
          {(() => {
            const isActive = activeCategory === miniCategory.name;
            return (
              <li
                onClick={() => { trackFilter(miniCategory.name); setActiveCategory(miniCategory.name); }}
                className={`px-6 py-3 cursor-pointer flex gap-3 items-center duration-100 ${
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
                <span className="text-[12px]">{miniCategory.name}</span>
              </li>
            );
          })()}
        </ul>

        {miniOpen && <ProjectSection projects={projects} loading={loading} />}
      </nav>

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

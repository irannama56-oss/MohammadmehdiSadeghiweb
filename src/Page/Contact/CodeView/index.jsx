"use client";

import React, { useEffect, useState } from "react";

const PURPLE = "#615FFF";
const PINK = "#C27AFF";
const YELLOW = "#FFB86A";
const GRAY = "#68768C";

export default function CodeView({ name, phoneNumber, message }) {
  const [dateLabel, setDateLabel] = useState("");
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setDateLabel(new Date().toDateString());
  }, []);

  const lines = [
    [
      ["const", PINK],
      [" "],
      ["button", PURPLE],
      [" "],
      ["=", PINK],
      [" "],
      ["document", PURPLE],
      [".", GRAY],
      ["querySelector", PURPLE],
      ["(", GRAY],
      ["'#sendBtn'", YELLOW],
      [");", GRAY],
    ],
    [],
    [
      ["const", PINK],
      [" "],
      ["message", PURPLE],
      [" "],
      ["= {", PINK],
    ],
    [
      ["  name", PURPLE],
      [":", GRAY],
      [" "],
      [`"${name}"`, YELLOW],
      [",", GRAY],
    ],
    [
      ["  phoneNumber", PURPLE],
      [":", GRAY],
      [" "],
      [`"${phoneNumber}"`, YELLOW],
      [",", GRAY],
    ],
    [
      ["  message", PURPLE],
      [":", GRAY],
      [" "],
      [`"${message}"`, YELLOW],
      [",", GRAY],
    ],
    [
      ["  date", PURPLE],
      [":", GRAY],
      [" "],
      [`"${dateLabel}"`, YELLOW],
    ],
    [["}", GRAY]],
    [],
    [
      ["button", PURPLE],
      [".", GRAY],
      ["addEventListener", PURPLE],
      ["(", GRAY],
      ["'click'", YELLOW],
      [", () ", GRAY],
      ["=>", PINK],
      [" ", GRAY],
      ["{", GRAY],
    ],
    [
      ["  form", PURPLE],
      [".", GRAY],
      ["send", PURPLE],
      ["(", GRAY],
      ["message", PURPLE],
      [");", GRAY],
    ],
    [["})", GRAY]],
  ];

  return (
    <div className="w-full px-4 pb-6 md:hidden xl:block xl:w-auto xl:flex-1 xl:min-w-0 xl:h-[calc(100vh-116px)] xl:overflow-y-auto xl:py-6 xl:px-6 2xl:pr-16">
      <div className="rounded-xl border border-[#314158] bg-[#081224] overflow-hidden xl:rounded-none xl:border-0 xl:bg-transparent xl:overflow-visible">
        {/* Mobile/tablet terminal header */}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className={`xl:hidden w-full px-3.5 py-2.5 flex items-center justify-between text-[11px] text-[#90A1B9] bg-[#0b162b] cursor-pointer select-none ${
            open ? "border-b border-[#314158]" : ""
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-[#FF6B6B]/80" />
              <span className="w-2 h-2 rounded-full bg-[#FFB86A]/80" />
              <span className="w-2 h-2 rounded-full bg-[#00D5BE]/80" />
            </span>
            <span className="text-white/90">message.js</span>
            <span className="text-[10px] text-[#00D5BE] px-1.5 py-0.5 rounded bg-[#00D5BE]/10 border border-[#00D5BE]/30">
              live
            </span>
          </span>
          <svg
            className={`w-3.5 h-3.5 text-[#90A1B9] transition-transform duration-200 ${
              open ? "rotate-90 text-white" : "rotate-0"
            }`}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>

        <div
          className={`${
            open ? "block" : "hidden"
          } xl:block px-3 py-3 text-[11px] leading-5 xl:px-3 xl:py-0 xl:mt-2 xl:text-[12px] xl:leading-6 2xl:text-[13px] 2xl:leading-7 overflow-x-auto`}
        >
          {lines.map((tokens, i) => (
            <div key={i} className="flex items-start">
              <span
                className="shrink-0 w-5 mr-3 text-right select-none xl:w-6 xl:mr-5"
                style={{ color: GRAY }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">
                {tokens.length === 0
                  ? "\u00A0"
                  : tokens.map(([text, color], j) => (
                      <span key={j} style={color ? { color } : undefined}>
                        {text}
                      </span>
                    ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import "./index.css";
import MusicSearch from "./MusicSearch";
import InformationText from "./InformationText";

export default function Home() {
  return (
    <section className="bg-[#0F172B] min-h-[calc(100vh-116px)] lg:h-[calc(100vh-116px)] flex items-center justify-center overflow-hidden">
      <div className="relative home-page-div w-full flex flex-col lg:flex-row items-center justify-center gap-8 sm:gap-10 lg:gap-12 xl:gap-16 px-4 sm:px-8 py-8 sm:py-12 lg:py-0 min-h-[calc(100vh-116px)] lg:min-h-0 lg:h-full">
        <img
          src="/assets/Images/background%20blurs.webp"
          alt=""
          aria-hidden="true"
          width={900}
          height={900}
          fetchPriority="high"
          decoding="sync"
          className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full lg:w-[45%] h-auto max-w-none z-0"
        />
        <div className="relative z-10 w-full flex flex-col lg:flex-row items-center justify-center gap-8 sm:gap-10 lg:gap-12 xl:gap-16">
          <InformationText />
          <MusicSearch />
        </div>
      </div>
    </section>
  );
}

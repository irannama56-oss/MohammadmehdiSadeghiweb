"use client";

import React from "react";
import useClickTrack from "../../../Hooks/useClickTrack";
import { useSiteInfo } from "../../../Hooks/useSiteInfo";

const gray = "#90A1B9";
const purple = "#615FFF";
const turquoise = "#00D5BE";
const pink = "#FFA1AD";

export default function InformationText() {
  const { withTracking } = useClickTrack();
  const site = useSiteInfo();
  const github = site?.github || "https://github.com/MohammadMehdiSadeghi";

  return (
    <div className="w-full lg:w-auto min-w-0 flex flex-col gap-8 sm:gap-12 lg:gap-20 xl:gap-28 text-center lg:text-left items-center lg:items-start">
      <div>
        <ul className="flex min-h-[160px] sm:min-h-[180px] flex-col gap-2.5 sm:gap-4 items-center lg:items-start">
          <li>
            <p
              style={{ color: gray }}
              className="text-[13px] sm:text-[16px]"
              data-typed="done"
            >
              Hi all. I am
            </p>
          </li>
          <li>
            <h1
              className="text-white xl:min-w-[800px] text-[26px] sm:text-[38px] md:text-[46px] lg:text-[54px] xl:text-[58px] leading-tight"
              data-typed="done"
            >
              Mohammad Mehdi Sadeghi
            </h1>
          </li>
          <li>
            <p
              style={{ color: purple }}
              className="text-[16px] sm:text-[20px] md:text-[24px] lg:text-[28px]"
            >
              {"> Full-stack developer"}
              <span className="ti-cursor" aria-hidden="true" />
            </p>
          </li>
        </ul>
      </div>
      <div>
        <ul className="flex flex-col gap-2.5 sm:gap-4 items-center lg:items-start max-w-full">
          <li>
            <p style={{ color: gray }} className="text-[12px] sm:text-[14px]">
              // You can view my resume and projects in different sections of the site
            </p>
          </li>
          <li>
            <p style={{ color: gray }} className="text-[12px] sm:text-[14px]">
              // and find my profile on Github:
            </p>
          </li>
          <li className="flex flex-wrap gap-1.5 sm:gap-3 lg:gap-4 items-center justify-center lg:justify-start max-w-full">
            <span style={{ color: purple }} className="text-[12px] sm:text-[14px]">
              const
            </span>
            <span
              style={{ color: turquoise }}
              className="text-[12px] sm:text-[14px]"
            >
              githubLink
            </span>
            <span className="text-white text-[12px] sm:text-[14px]">=</span>
            <a
              style={{ color: pink }}
              className="text-[11px] sm:text-[14px] underline break-all"
              href={github}
              onClick={withTracking({
                targetType: "button",
                targetId: "github-link",
                targetLabel: "GitHub Profile",
              })}
            >
              {github}
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}

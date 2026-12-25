"use client";

import React, { useState } from "react";
import SnakeBar from "../../../Components/SnakeBar";
import useClickTrack from "../../../Hooks/useClickTrack";

const gray = "#90A1B9";

export default function SubjectBox({
  setActiveTab,
  activeTab,
  personalInfoOpen,
  setPersonalInfoOpen,
  mobileContent,
}) {
  const [contactsOpen, setContactsOpen] = useState(false);
  const { trackClick } = useClickTrack();

  return (
    <section className="flex justify-start md:h-full border-[#90a1b977]">
      <div className="hidden lg:block relative w-14 border-r-[1px] border-[#90a1b977] h-[calc(100vh-116px)]">
        <SnakeBar />
      </div>
      <nav
        className="w-full md:w-60 lg:w-72 xl:w-[360px] 2xl:w-[457px] shrink-0 md:border-r-[1px] border-[#90a1b977] md:max-h-none md:h-[calc(100vh-116px)] md:overflow-y-auto"
        style={{ color: gray }}
      >
        <ul className="flex flex-col h-fit">
          <h2
            onClick={() => setPersonalInfoOpen((prev) => !prev)}
            className="px-4 sm:px-7 py-3.5 w-full flex items-center gap-2.5 border-b-[1px] text-white border-[#90a1b977] cursor-pointer select-none md:cursor-default"
          >
            personal-info{" "}
            <img loading="lazy" decoding="async" fetchPriority="low" width="12" height="12" aria-hidden="true"
              className={`w-3 h-3 duration-200 ${personalInfoOpen ? "max-md:rotate-90" : "max-md:rotate-0"}`}
              src="/assets/Images/Vector.svg"
              alt=""
            />
          </h2>
          <li
            onClick={() => {
              trackClick({ targetType: "button", targetId: "tab-bio", targetLabel: "Bio Tab" });
              setActiveTab("aboutMe");
            }}
            className={`px-4 sm:px-8 md:px-6 lg:px-10 py-3 duration-100 ${activeTab === "aboutMe" ? "border-b border-b-[1px] border-[#90A1B9]" : ""} ${activeTab === "aboutMe" ? "bg-[#7888a033]" : ""} ${activeTab === "aboutMe" ? "text-white" : ""} hover:bg-[#7888a033] cursor-pointer gap-3 ${personalInfoOpen ? "flex" : "hidden"} md:flex`}
          >
            <img loading="lazy" decoding="async" fetchPriority="low" width="16" height="16" aria-hidden="true" className="w-4 h-4 shrink-0" src="/assets/Images/icon folder.svg" alt="" />
            bio
          </li>
          <li
            onClick={() => {
              trackClick({ targetType: "button", targetId: "tab-education", targetLabel: "Education Tab" });
              setActiveTab("education");
            }}
            className={`px-4 sm:px-8 md:px-6 lg:px-10 py-3 duration-100 ${activeTab === "education" ? "border-b border-b-[1px] border-[#90A1B9] border-t-[1px]" : ""} ${activeTab === "education" ? "bg-[#7888a033]" : ""} ${activeTab === "education" ? "text-white" : ""} hover:bg-[#7888a033] cursor-pointer gap-3 ${personalInfoOpen ? "flex" : "hidden"} md:flex`}
          >
            <img loading="lazy" decoding="async" fetchPriority="low" width="16" height="16" aria-hidden="true" className="w-4 h-4 shrink-0" src="/assets/Images/icon folder2.svg" alt="" />
            education
          </li>
          <li
            onClick={() => {
              trackClick({ targetType: "button", targetId: "tab-skills", targetLabel: "Skills Tab" });
              setActiveTab("skills");
            }}
            className={`px-4 sm:px-8 md:px-6 lg:px-10 py-3 duration-100 ${activeTab === "skills" ? "border-b border-b-[1px] border-[#90A1B9] border-t-[1px]" : ""} ${activeTab === "skills" ? "bg-[#7888a033]" : ""} ${activeTab === "skills" ? "text-white" : ""} hover:bg-[#7888a033] cursor-pointer gap-3 ${personalInfoOpen ? "flex" : "hidden"} md:flex`}
          >
            <img loading="lazy" decoding="async" fetchPriority="low" width="16" height="16" aria-hidden="true" className="w-4 h-4 shrink-0" src="/assets/Images/icon folder3.svg" alt="" />
            skills
          </li>
        </ul>

        {mobileContent}

        <ul className={`flex flex-col gap-1.5 h-fit ${contactsOpen ? "pb-2 md:pb-3" : "md:pb-3"}`}>
          <h2
            onClick={() => setContactsOpen((prev) => !prev)}
            className={`px-4 sm:px-7 py-3.5 w-full flex items-center gap-2.5 text-white border-[#90a1b977] cursor-pointer select-none md:cursor-default ${personalInfoOpen ? "border-t-[1px]" : "md:border-t-[1px]"} ${contactsOpen ? "border-b-[1px]" : "md:border-b-[1px]"}`}
          >
            contacts{" "}
            <img loading="lazy" decoding="async" fetchPriority="low" width="12" height="12" aria-hidden="true"
              className={`w-3 h-3 duration-200 ${contactsOpen ? "max-md:rotate-90" : "max-md:rotate-0"}`}
              src="/assets/Images/Vector.svg"
              alt=""
            />
          </h2>
          <li className={`${contactsOpen ? "flex" : "hidden"} md:flex`}>
            <a
              className="w-full flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 md:px-5 lg:px-8 py-2.5 text-[12px] sm:text-[14px] hover:text-white hover:bg-[#7888a01a] transition-all duration-150 cursor-pointer min-w-0"
              href="mailto:mohammad.m.sadeghi09@gmail.com"
              onClick={() => trackClick({ targetType: "button", targetId: "contact-email", targetLabel: "Email Contact" })}
            >
              <img loading="lazy" decoding="async" fetchPriority="low" width="20" height="20" aria-hidden="true"
                className="w-5 h-5 shrink-0"
                src="/assets/Images/icon message.svg"
                alt=""
              />
              <span className="truncate">mohammad.m.sadeghi09@gmail.com</span>
            </a>
          </li>
          <li className={`${contactsOpen ? "flex" : "hidden"} md:flex`}>
            <a
              className="w-full flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 md:px-5 lg:px-8 py-2.5 text-[12px] sm:text-[14px] hover:text-white hover:bg-[#7888a01a] transition-all duration-150 cursor-pointer min-w-0"
              href="tel:+989150669620"
              onClick={() => trackClick({ targetType: "button", targetId: "contact-phone", targetLabel: "Phone Contact" })}
            >
              <img loading="lazy" decoding="async" fetchPriority="low" width="20" height="20" aria-hidden="true"
                className="w-5 h-5 shrink-0"
                src="/assets/Images/icon phone.svg"
                alt=""
              />
              <span>+98 915 066 9620</span>
            </a>
          </li>
          <li className={`${contactsOpen ? "flex" : "hidden"} md:flex`}>
            <a
              className="w-full flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 md:px-5 lg:px-8 py-2.5 text-[12px] sm:text-[14px] hover:text-white hover:bg-[#7888a01a] transition-all duration-150 cursor-pointer min-w-0"
              href="https://t.me/Mohammad_sadeghi34"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackClick({ targetType: "button", targetId: "contact-telegram", targetLabel: "Telegram Contact" })}
            >
              <img loading="lazy" decoding="async" fetchPriority="low" width="20" height="20" aria-hidden="true"
                className="w-5 h-5 shrink-0"
                src="/assets/Images/BasilTelegramSolid.webp"
                alt=""
              />
              <span className="truncate">@Mohammad_sadeghi34</span>
            </a>
          </li>
          <li className={`${contactsOpen ? "flex" : "hidden"} md:flex`}>
            <a
              className="w-full flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 md:px-5 lg:px-8 py-2.5 text-[12px] sm:text-[14px] hover:text-white hover:bg-[#7888a01a] transition-all duration-150 cursor-pointer min-w-0"
              href="https://www.instagram.com/Mohammad_sadeghi3447"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackClick({ targetType: "button", targetId: "contact-instagram", targetLabel: "Instagram Contact" })}
            >
              <img loading="lazy" decoding="async" fetchPriority="low" width="20" height="20" aria-hidden="true"
                className="w-5 h-5 shrink-0"
                src="/assets/Images/TablerBrandInstagram.webp"
                alt=""
              />
              <span className="truncate">@Mohammad_sadeghi3447</span>
            </a>
          </li>
          <li className={`${contactsOpen ? "flex" : "hidden"} md:flex`}>
            <a
              className="w-full flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 md:px-5 lg:px-8 py-2.5 text-[12px] sm:text-[14px] hover:text-white hover:bg-[#7888a01a] transition-all duration-150 cursor-pointer min-w-0"
              href="https://github.com/MohammadMehdiSadeghi"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackClick({ targetType: "button", targetId: "contact-github", targetLabel: "GitHub Contact" })}
            >
              <img loading="lazy" decoding="async" fetchPriority="low" width="20" height="20" aria-hidden="true"
                className="w-5 h-5 shrink-0"
                src="/assets/Images/MdiGithub.webp"
                alt=""
              />
              <span className="truncate">@MohammadMehdiSadeghi</span>
            </a>
          </li>
          <li className={`${contactsOpen ? "flex" : "hidden"} md:flex`}>
            <a
              className="w-full flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 md:px-5 lg:px-8 py-2.5 text-[12px] sm:text-[14px] hover:text-white hover:bg-[#7888a01a] transition-all duration-150 cursor-pointer min-w-0"
              href="https://www.linkedin.com/in/mohammad-mehdi-sadeghi"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackClick({ targetType: "button", targetId: "contact-linkedin", targetLabel: "LinkedIn Contact" })}
            >
              <img loading="lazy" decoding="async" fetchPriority="low" width="20" height="20" aria-hidden="true"
                className="w-5 h-5 shrink-0"
                src="/assets/Images/RiLinkedinFill.webp"
                alt=""
              />
              <span className="truncate">in/mohammad-mehdi-sadeghi</span>
            </a>
          </li>
        </ul>
      </nav>
    </section>
  );
}

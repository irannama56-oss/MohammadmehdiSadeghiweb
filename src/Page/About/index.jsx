"use client";

import React, { useState } from "react";
import SubjectBox from "./SubjectBox";
import Bio from "./Bio";
import usePageSEO from "../../Hooks/usePageSEO";

const ABOUT_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About Mohammad Mehdi Sadeghi",
    "url": "https://mohammad-mehdi-sadeghi.vercel.app/about",
    "inLanguage": "en-US",
    "mainEntity": {
      "@type": "Person",
      "@id": "https://mohammad-mehdi-sadeghi.vercel.app/#person",
      "name": "Mohammad Mehdi Sadeghi",
      "alternateName": [
        "محمد مهدی صادقی",
        "محمد‌مهدی صادقی",
        "مهدی صادقی",
        "MohammadMehdi Sadeghi",
        "Mohammad-Mehdi Sadeghi"
      ],
      "jobTitle": "Full-Stack Developer",
      "worksFor": {
        "@type": "Organization",
        "name": "Rokad Studio"
      },
      "alumniOf": "Rokad Startup School",
      "url": "https://mohammad-mehdi-sadeghi.vercel.app",
      "sameAs": [
        "https://github.com/MohammadMehdiSadeghi",
        "https://www.linkedin.com/in/mohammad-mehdi-sadeghi",
        "https://t.me/Mohammad_sadeghi34",
        "https://www.instagram.com/Mohammad_sadeghi3447"
      ],
      "knowsLanguage": ["fa-IR", "en"],
      "knowsAbout": [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Next.js",
        "Tailwind CSS",
        "TypeScript",
        "WordPress",
        "Node.js",
        "Express",
        "REST APIs",
        "Full-Stack Development",
        "Corporate Website Design",
        "Technical SEO",
        "توسعه‌دهنده فول‌استک"
      ]
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://mohammad-mehdi-sadeghi.vercel.app/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "About",
        "item": "https://mohammad-mehdi-sadeghi.vercel.app/about"
      }
    ]
  }
];

export default function About() {
  usePageSEO({
    title: "About | Mohammad Mehdi Sadeghi — Full-Stack Dev",
    description:
      "About Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — full-stack developer and corporate website designer working with React, Next.js, TypeScript, Node.js, Express and WordPress.",
    canonical: "https://mohammad-mehdi-sadeghi.vercel.app/about",
    image: "/og-preview.png",
    schema: ABOUT_SCHEMA,
  });

  const [activeTab, setActiveTab] = useState("aboutMe");
  const [personalInfoOpen, setPersonalInfoOpen] = useState(true);
  return (
    <section className="bg-[#0F172B] min-h-[calc(100vh-116px)] flex flex-col md:flex-row md:h-[calc(100vh-116px)] md:overflow-hidden">
      <h1 className="sr-only">
        About Mohammad Mehdi Sadeghi — Full-Stack Developer
      </h1>
      <SubjectBox
        setActiveTab={setActiveTab}
        activeTab={activeTab}
        personalInfoOpen={personalInfoOpen}
        setPersonalInfoOpen={setPersonalInfoOpen}
        mobileContent={
          <Bio
            activeTab={activeTab}
            personalInfoOpen={personalInfoOpen}
            variant="mobile"
          />
        }
      />
      <Bio
        activeTab={activeTab}
        personalInfoOpen={personalInfoOpen}
        variant="desktop"
      />
    </section>
  );
}

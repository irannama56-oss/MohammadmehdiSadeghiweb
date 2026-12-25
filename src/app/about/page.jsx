import About from "../../Page/About";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const metadata = {
  title: "About | Mohammad Mehdi Sadeghi — Full-Stack Dev",
  description:
    "About Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — full-stack developer and corporate website designer in Mashhad, working with React, Next.js, TypeScript, Node.js, Express and WordPress.",
  alternates: { canonical: `${ORIGIN}/about` },
  openGraph: {
    title: "About | Mohammad Mehdi Sadeghi — Full-Stack Dev",
    description:
      "About Mohammad Mehdi Sadeghi — full-stack developer working with React, Next.js, TypeScript, Node.js, Express and WordPress.",
    url: `${ORIGIN}/about`,
    images: [`${ORIGIN}/og-preview.png`],
  },
};

const ABOUT_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Mohammad Mehdi Sadeghi",
    url: `${ORIGIN}/about`,
    inLanguage: "en-US",
    mainEntity: { "@id": `${ORIGIN}/#person` },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "About", item: `${ORIGIN}/about` },
    ],
  },
];

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_SCHEMA) }}
      />
      <About />
    </>
  );
}

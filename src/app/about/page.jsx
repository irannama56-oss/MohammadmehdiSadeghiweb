import About from "../../Page/About";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";
const OG_IMAGE = `${ORIGIN}/og-preview.png`;

export const metadata = {
  title: "About Mohammad Mehdi Sadeghi | Full-Stack Developer",
  description:
    "About Mohammad Mehdi Sadeghi (محمد مهدی صادقی | محمدمهدی صادقی) — Full-Stack Developer bio, skills, education and experience with React, Next.js, TypeScript and Node.js.",
  keywords: [
    "About Mohammad Mehdi Sadeghi",
    "Mohammad Mehdi Sadeghi",
    "MohammadMehdiSadeghi",
    "محمد مهدی صادقی",
    "محمد\u200cمهدی صادقی",
    "محمدمهدی صادقی",
    "مهدی صادقی",
    "محمد مهدی صادقی فول\u200cستک",
    "محمد مهدی صادقی فول استک دولوپر",
    "Full-Stack Developer",
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
  ],
  alternates: { canonical: `${ORIGIN}/about` },
  openGraph: {
    type: "profile",
    title: "About Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Bio, skills and education of Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — Full-Stack Developer working with React, Next.js, TypeScript and Node.js.",
    url: `${ORIGIN}/about`,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "About Mohammad Mehdi Sadeghi — Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Bio, skills and education of Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — Full-Stack Developer working with React, Next.js, TypeScript and Node.js.",
    images: [{ url: OG_IMAGE, alt: "About Mohammad Mehdi Sadeghi — Full-Stack Developer" }],
  },
};

const ABOUT_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${ORIGIN}/about#webpage`,
      name: "About Mohammad Mehdi Sadeghi | Full-Stack Developer",
      url: `${ORIGIN}/about`,
      inLanguage: "en-US",
      isPartOf: { "@id": `${ORIGIN}/#website` },
      about: { "@id": `${ORIGIN}/#person` },
      mainEntity: { "@id": `${ORIGIN}/#person` },
      breadcrumb: { "@id": `${ORIGIN}/about#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${ORIGIN}/about#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "About", item: `${ORIGIN}/about` },
      ],
    },
  ],
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_GRAPH) }}
      />
      <About />
    </>
  );
}

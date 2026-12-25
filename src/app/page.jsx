import Home from "../Page/Home";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";
const OG_IMAGE = `${ORIGIN}/og-preview.png`;

export const metadata = {
  title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
  description:
    "Mohammad Mehdi Sadeghi (محمد مهدی صادقی | محمد\u200cمهدی صادقی) — Full-Stack Developer crafting fast, responsive web apps with React, Next.js, TypeScript and Node.js.",
  keywords: [
    "Mohammad Mehdi Sadeghi",
    "MohammadMehdi Sadeghi",
    "MohammadMehdiSadeghi",
    "Mohammad-Mehdi Sadeghi",
    "Mohammad Mehdi Sadeghi Full-Stack Developer",
    "محمد مهدی صادقی",
    "محمد\u200cمهدی صادقی",
    "محمدمهدی صادقی",
    "مهدی صادقی",
    "محمد مهدی صادقی فول استک",
    "محمد مهدی صادقی فول\u200cستک",
    "محمد\u200cمهدی صادقی فول\u200cستک دولوپر",
    "Full-Stack Developer",
    "Full Stack Developer",
  ],
  alternates: { canonical: `${ORIGIN}/` },
  openGraph: {
    type: "profile",
    title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Portfolio of Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — Full-Stack Developer specializing in React, Next.js, TypeScript, and Node.js.",
    url: `${ORIGIN}/`,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Mohammad Mehdi Sadeghi — Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Portfolio of Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — Full-Stack Developer specializing in React, Next.js, TypeScript, and Node.js.",
    images: [{ url: OG_IMAGE, alt: "Mohammad Mehdi Sadeghi — Full-Stack Developer" }],
  },
};

const HOME_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${ORIGIN}/#profilepage`,
      url: `${ORIGIN}/`,
      name: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
      description:
        "Personal portfolio of Mohammad Mehdi Sadeghi (محمد مهدی صادقی), Full-Stack Developer.",
      inLanguage: "en-US",
      isPartOf: { "@id": `${ORIGIN}/#website` },
      about: { "@id": `${ORIGIN}/#person` },
      mainEntity: { "@id": `${ORIGIN}/#person` },
      primaryImageOfPage: { "@id": `${ORIGIN}/#primaryimage` },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_GRAPH) }}
      />
      <Home />
    </>
  );
}

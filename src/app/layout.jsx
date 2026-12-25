import localFont from "next/font/local";
import "../index.css";
import PublicShell from "../Components/PublicShell";
import { getServerSiteInfo } from "../lib/server-data";

const firaCode = localFont({
  src: "../../public/assets/Fonts/FiraCode-Medium.woff2",
  weight: "500",
  style: "normal",
  display: "swap",
  variable: "--font-fira",
  preload: true,
});

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";
const OG_IMAGE = `${ORIGIN}/og-preview.png`;

const PRIMARY_KEYWORDS = [
  "Mohammad Mehdi Sadeghi",
  "MohammadMehdi Sadeghi",
  "MohammadMehdiSadeghi",
  "Mohammad-Mehdi Sadeghi",
  "Mohammad Mehdi Sadeghi Full-Stack Developer",
  "Mohammad Mehdi Sadeghi Full Stack Developer",
  "محمد مهدی صادقی",
  "محمد\u200cمهدی صادقی",
  "محمدمهدی صادقی",
  "مهدی صادقی",
  "محمد مهدی صادقی فول استک",
  "محمد مهدی صادقی فول\u200cستک",
  "محمد\u200cمهدی صادقی فول\u200cستک",
  "محمدمهدی صادقی فول\u200cستک",
  "محمد مهدی صادقی فول استک دولوپر",
  "محمد مهدی صادقی فول\u200cستک دولوپر",
  "محمد\u200cمهدی صادقی فول\u200cستک دولوپر",
  "Full-Stack Developer",
  "Full Stack Developer",
  "React",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Express",
  "Tailwind CSS",
  "REST APIs",
  "Web Developer",
  "Full-Stack Portfolio",
];

export const metadata = {
  metadataBase: new URL(ORIGIN),
  title: {
    default: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    template: "%s",
  },
  description:
    "Portfolio of Mohammad Mehdi Sadeghi (محمد مهدی صادقی | محمد\u200cمهدی صادقی), Full-Stack Developer building fast, scalable web apps with React, Next.js, TypeScript and Node.js.",
  keywords: PRIMARY_KEYWORDS,
  authors: [{ name: "Mohammad Mehdi Sadeghi", url: ORIGIN }],
  creator: "Mohammad Mehdi Sadeghi",
  publisher: "Mohammad Mehdi Sadeghi",
  category: "technology",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: "Mohammad Mehdi Sadeghi — Full-Stack Developer",
    title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Portfolio of Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — Full-Stack Developer specializing in React, Next.js, TypeScript, Node.js and Express.",
    url: ORIGIN,
    locale: "en_US",
    alternateLocale: ["fa_IR"],
    images: [
      {
        url: OG_IMAGE,
        secureUrl: OG_IMAGE,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Mohammad Mehdi Sadeghi — Full-Stack Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Portfolio of Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — Full-Stack Developer specializing in React, Next.js, TypeScript, Node.js and Express.",
    images: [
      {
        url: OG_IMAGE,
        alt: "Mohammad Mehdi Sadeghi — Full-Stack Developer Portfolio",
      },
    ],
  },
  verification: {
    google: "ZyAxLP7WhwKZkW7SG2QnwG_rOzCXmcpZXQmF43eZqFk",
  },
};

export const viewport = {
  themeColor: "#020618",
  width: "device-width",
  initialScale: 1,
};

const GLOBAL_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${ORIGIN}/#person`,
      name: "Mohammad Mehdi Sadeghi",
      alternateName: [
        "محمد مهدی صادقی",
        "محمد\u200cمهدی صادقی",
        "محمدمهدی صادقی",
        "مهدی صادقی",
        "محمد مهدی صادقی فول استک",
        "محمد مهدی صادقی فول\u200cستک",
        "محمد\u200cمهدی صادقی فول\u200cستک دولوپر",
        "محمد مهدی صادقی فول استک دولوپر",
        "MohammadMehdi Sadeghi",
        "MohammadMehdiSadeghi",
        "Mohammad-Mehdi Sadeghi",
        "Mohammad Mehdi Sadeghi Full-Stack Developer",
      ],
      jobTitle: "Full-Stack Developer",
      description:
        "Mohammad Mehdi Sadeghi (محمد مهدی صادقی) is a Full-Stack Developer building modern, fast, and scalable web applications with React, Next.js, TypeScript, Node.js, and Express.",
      url: ORIGIN,
      image: {
        "@type": "ImageObject",
        "@id": `${ORIGIN}/#primaryimage`,
        url: OG_IMAGE,
        contentUrl: OG_IMAGE,
        width: 1200,
        height: 630,
        caption: "Mohammad Mehdi Sadeghi — Full-Stack Developer",
      },
      email: "mailto:mohammad.m.sadeghi09@gmail.com",
      knowsLanguage: ["en", "fa-IR"],
      alumniOf: {
        "@type": "EducationalOrganization",
        name: "Rokad Startup School",
      },
      hasOccupation: {
        "@type": "Occupation",
        name: "Full-Stack Developer",
        occupationalCategory: "15-1254.00",
        skills:
          "React, Next.js, TypeScript, JavaScript, Node.js, Express, Tailwind CSS, REST APIs, WordPress, Performance Optimization, Technical SEO",
      },
      sameAs: [
        "https://github.com/MohammadMehdiSadeghi",
        "https://www.linkedin.com/in/mohammad-mehdi-sadeghi",
        "https://t.me/Mohammad_sadeghi34",
        "https://www.instagram.com/Mohammad_sadeghi3447",
      ],
      knowsAbout: [
        "Full-Stack Development",
        "Full Stack Developer",
        "فول\u200cستک دولوپر",
        "React",
        "Next.js",
        "TypeScript",
        "JavaScript",
        "HTML",
        "CSS",
        "Tailwind CSS",
        "Node.js",
        "Express",
        "REST APIs",
        "WordPress",
        "Performance Optimization",
        "Technical SEO",
        "UI/UX Engineering",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${ORIGIN}/#website`,
      url: ORIGIN,
      name: "Mohammad Mehdi Sadeghi — Full-Stack Developer",
      alternateName: [
        "محمد مهدی صادقی",
        "محمد\u200cمهدی صادقی",
        "محمدمهدی صادقی",
        "MohammadMehdiSadeghi",
      ],
      description:
        "Personal portfolio and technical showcase of Mohammad Mehdi Sadeghi (محمد مهدی صادقی), Full-Stack Developer.",
      inLanguage: "en-US",
      author: { "@id": `${ORIGIN}/#person` },
      publisher: { "@id": `${ORIGIN}/#person` },
    },
  ],
};

export default async function RootLayout({ children }) {
  const initialSite = await getServerSiteInfo().catch(() => null);

  return (
    <html lang="en" className={firaCode.variable}>
      <head>
        <link
          rel="help"
          type="text/plain"
          href={`${ORIGIN}/llms.txt`}
          title="LLM Context"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(GLOBAL_GRAPH) }}
        />
      </head>
      <body>
        <PublicShell initialSite={initialSite}>{children}</PublicShell>
      </body>
    </html>
  );
}

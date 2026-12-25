import "../index.css";
import PublicShell from "../Components/PublicShell";
import { getServerSiteInfo } from "../lib/server-data";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const metadata = {
  metadataBase: new URL(ORIGIN),
  title: {
    default: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    template: "%s",
  },
  description:
    "Full-stack developer in Mashhad building fast, SEO-ready web apps and corporate websites with React, Next.js, Node.js and Express — محمد مهدی صادقی.",
  keywords: [
    "محمد مهدی صادقی",
    "محمد‌مهدی صادقی",
    "محمد مهدی صادقی مشهد",
    "مهدی صادقی",
    "Mohammad Mehdi Sadeghi",
    "MohammadMehdiSadeghi",
    "Mohammad-Mehdi Sadeghi",
    "طراحی سایت شرکتی در مشهد",
    "طراحی سایت در مشهد",
    "طراح سایت مشهد",
    "طراحی سایت شرکتی",
    "Full-Stack Developer",
    "Node.js Developer",
    "React Developer",
    "Next.js Developer",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
    "WordPress",
    "Technical SEO",
  ],
  authors: [{ name: "Mohammad Mehdi Sadeghi", url: ORIGIN }],
  creator: "Mohammad Mehdi Sadeghi",
  robots: {
    index: true,
    follow: true,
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
    siteName: "Mohammad Mehdi Sadeghi Portfolio",
    title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Full-stack developer in Mashhad building fast, SEO-ready web apps and corporate websites with React, Next.js, Node.js and Express.",
    url: ORIGIN,
    locale: "en_US",
    alternateLocale: ["fa_IR"],
    images: [
      {
        url: `${ORIGIN}/og-preview.png`,
        width: 1200,
        height: 630,
        alt: "Mohammad Mehdi Sadeghi — Full-Stack Developer in Mashhad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Full-stack developer in Mashhad building fast, SEO-ready web apps and corporate websites with React, Next.js, Node.js and Express.",
    images: [`${ORIGIN}/og-preview.png`],
  },
  verification: {
    google: "ZyAxLP7WhwKZkW7SG2QnwG_rOzCXmcpZXQmF43eZqFk",
  },
  other: {
    "geo.region": "IR-09",
    "geo.placename": "Mashhad",
    "geo.position": "36.2972;59.6067",
    ICBM: "36.2972, 59.6067",
  },
};

export const viewport = {
  themeColor: "#020618",
  width: "device-width",
  initialScale: 1,
};

const GLOBAL_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${ORIGIN}/#person`,
    name: "Mohammad Mehdi Sadeghi",
    alternateName: [
      "محمد مهدی صادقی",
      "محمد‌مهدی صادقی",
      "مهدی صادقی",
      "MohammadMehdi Sadeghi",
      "Mohammad-Mehdi Sadeghi",
      "محمدمهدی صادقی",
    ],
    jobTitle: "Full-Stack Developer",
    description:
      "Full-stack developer and corporate website designer based in Mashhad, Iran — specializing in React, Next.js, Node.js, Express and WordPress.",
    url: ORIGIN,
    image: `${ORIGIN}/og-preview.png`,
    email: "mailto:mohammad.m.sadeghi09@gmail.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "مشهد",
      addressRegion: "خراسان رضوی",
      addressCountry: "IR",
    },
    homeLocation: { "@type": "Place", name: "Mashhad, Iran" },
    areaServed: [
      { "@type": "City", name: "Mashhad" },
      { "@type": "Country", name: "Iran" },
    ],
    knowsLanguage: ["fa-IR", "en"],
    alumniOf: {
      "@type": "EducationalOrganization",
      name: "Rokad Startup School",
    },
    sameAs: [
      "https://github.com/MohammadMehdiSadeghi",
      "https://www.linkedin.com/in/mohammad-mehdi-sadeghi",
      "https://t.me/Mohammad_sadeghi34",
      "https://www.instagram.com/Mohammad_sadeghi3447",
    ],
    knowsAbout: [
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
      "Performance Optimization",
      "Technical SEO",
      "UI/UX Engineering",
      "طراحی سایت شرکتی در مشهد",
      "توسعه‌دهنده فول‌استک",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${ORIGIN}/#corporate-web-design`,
    name: "طراحی سایت شرکتی در مشهد",
    alternateName: ["Corporate Website Design in Mashhad", "طراحی سایت شرکتی مشهد"],
    serviceType: "طراحی سایت شرکتی",
    description:
      "طراحی و پیاده‌سازی سایت شرکتی سریع، ریسپانسیو و سئو‌شده در مشهد با React، Next.js، Node.js و وردپرس.",
    provider: { "@id": `${ORIGIN}/#person` },
    areaServed: {
      "@type": "City",
      name: "Mashhad",
      containedInPlace: { "@type": "Country", name: "Iran" },
    },
    availableLanguage: ["fa-IR", "en"],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${ORIGIN}/#website`,
    url: ORIGIN,
    name: "Mohammad Mehdi Sadeghi Portfolio",
    alternateName: "محمد مهدی صادقی",
    description:
      "Personal portfolio and technical showcase of Full-Stack Developer Mohammad Mehdi Sadeghi.",
    inLanguage: "en-US",
    author: { "@id": `${ORIGIN}/#person` },
  },
];

export default async function RootLayout({ children }) {
  const initialSite = await getServerSiteInfo().catch(() => null);

  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/assets/Fonts/FiraCode-Medium.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          as="image"
          href="/assets/Images/background%20blurs.webp"
          type="image/webp"
          fetchPriority="high"
        />
        <link
          rel="help"
          type="text/plain"
          href={`${ORIGIN}/llms.txt`}
          title="LLM Context"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(GLOBAL_SCHEMA) }}
        />
      </head>
      <body>
        <PublicShell initialSite={initialSite}>{children}</PublicShell>
      </body>
    </html>
  );
}

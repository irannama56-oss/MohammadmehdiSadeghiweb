import Contact from "../../Page/Contact";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";
const OG_IMAGE = `${ORIGIN}/og-preview.png`;

export const metadata = {
  title: "Contact Mohammad Mehdi Sadeghi | Full-Stack Developer",
  description:
    "Contact Mohammad Mehdi Sadeghi (محمد مهدی صادقی | محمدمهدی صادقی) for full-stack development projects or collaboration — via email, Telegram, GitHub or LinkedIn.",
  keywords: [
    "Contact Mohammad Mehdi Sadeghi",
    "Mohammad Mehdi Sadeghi",
    "MohammadMehdiSadeghi",
    "محمد مهدی صادقی",
    "محمد\u200cمهدی صادقی",
    "محمدمهدی صادقی",
    "تماس با محمد مهدی صادقی",
    "محمد مهدی صادقی فول\u200cستک",
    "Full-Stack Developer",
  ],
  alternates: { canonical: `${ORIGIN}/contact` },
  openGraph: {
    type: "website",
    title: "Contact Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Get in touch with Mohammad Mehdi Sadeghi (محمد مهدی صادقی) for full-stack development projects or collaboration.",
    url: `${ORIGIN}/contact`,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Contact Mohammad Mehdi Sadeghi — Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Mohammad Mehdi Sadeghi | Full-Stack Developer",
    description:
      "Get in touch with Mohammad Mehdi Sadeghi (محمد مهدی صادقی) for full-stack development projects or collaboration.",
    images: [{ url: OG_IMAGE, alt: "Contact Mohammad Mehdi Sadeghi — Full-Stack Developer" }],
  },
};

const CONTACT_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${ORIGIN}/contact#webpage`,
      name: "Contact Mohammad Mehdi Sadeghi | Full-Stack Developer",
      url: `${ORIGIN}/contact`,
      inLanguage: "en-US",
      isPartOf: { "@id": `${ORIGIN}/#website` },
      about: { "@id": `${ORIGIN}/#person` },
      mainEntity: { "@id": `${ORIGIN}/#person` },
      breadcrumb: { "@id": `${ORIGIN}/contact#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${ORIGIN}/contact#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Contact", item: `${ORIGIN}/contact` },
      ],
    },
  ],
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(CONTACT_GRAPH) }}
      />
      <Contact />
    </>
  );
}

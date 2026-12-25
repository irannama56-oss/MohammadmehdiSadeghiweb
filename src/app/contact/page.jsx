import Contact from "../../Page/Contact";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const metadata = {
  title: "Contact | Mohammad Mehdi Sadeghi",
  description:
    "Contact Mohammad Mehdi Sadeghi (محمد مهدی صادقی) for full-stack development and corporate website design in Mashhad — by email, Telegram or LinkedIn.",
  alternates: { canonical: `${ORIGIN}/contact` },
  openGraph: {
    title: "Contact | Mohammad Mehdi Sadeghi",
    description:
      "Contact Mohammad Mehdi Sadeghi for full-stack development and corporate website design — by email, Telegram or LinkedIn.",
    url: `${ORIGIN}/contact`,
    images: [`${ORIGIN}/og-preview.png`],
  },
};

const CONTACT_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Mohammad Mehdi Sadeghi",
    url: `${ORIGIN}/contact`,
    mainEntity: { "@id": `${ORIGIN}/#person` },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Contact", item: `${ORIGIN}/contact` },
    ],
  },
];

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(CONTACT_SCHEMA) }}
      />
      <Contact />
    </>
  );
}

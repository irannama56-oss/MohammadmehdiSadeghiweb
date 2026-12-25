import Project from "../../Page/Project";
import { getServerProjects } from "../../lib/server-data";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";
const OG_IMAGE = `${ORIGIN}/og-preview.png`;

export const revalidate = 60;

export const metadata = {
  title: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
  description:
    "Explore full-stack projects and web apps by Mohammad Mehdi Sadeghi (محمد مهدی صادقی | محمد\u200cمهدی صادقی) — built with React, Next.js, TypeScript, Tailwind CSS and Node.js.",
  keywords: [
    "Mohammad Mehdi Sadeghi Projects",
    "Mohammad Mehdi Sadeghi Portfolio",
    "MohammadMehdiSadeghi",
    "محمد مهدی صادقی",
    "محمد\u200cمهدی صادقی",
    "محمدمهدی صادقی",
    "نمونه کار محمد مهدی صادقی",
    "محمد مهدی صادقی فول\u200cستک",
    "Full-Stack Portfolio",
    "Full-Stack Developer",
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
    "Node.js",
  ],
  alternates: { canonical: `${ORIGIN}/project` },
  openGraph: {
    type: "website",
    title: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
    description:
      "Full-stack web projects and interactive UI builds by Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — React, Next.js, TypeScript and Node.js.",
    url: `${ORIGIN}/project`,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Projects & Portfolio — Mohammad Mehdi Sadeghi Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
    description:
      "Full-stack web projects and interactive UI builds by Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — React, Next.js, TypeScript and Node.js.",
    images: [{ url: OG_IMAGE, alt: "Projects & Portfolio — Mohammad Mehdi Sadeghi" }],
  },
};

export default async function ProjectPage() {
  const initialProjects = await getServerProjects("web").catch(() => []);

  const projectGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${ORIGIN}/project#webpage`,
        name: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
        description:
          "Showcase of full-stack development projects, web applications, and interactive user interfaces by Mohammad Mehdi Sadeghi.",
        url: `${ORIGIN}/project`,
        inLanguage: "en-US",
        isPartOf: { "@id": `${ORIGIN}/#website` },
        author: { "@id": `${ORIGIN}/#person` },
        mainEntity: { "@id": `${ORIGIN}/project#itemlist` },
        breadcrumb: { "@id": `${ORIGIN}/project#breadcrumb` },
      },
      {
        "@type": "ItemList",
        "@id": `${ORIGIN}/project#itemlist`,
        name: "Selected Full-Stack Projects",
        numberOfItems: initialProjects.length,
        itemListElement: initialProjects.slice(0, 20).map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: p.title,
          description: p.description || undefined,
          url:
            p.url && /^https?:\/\//i.test(p.url)
              ? p.url
              : `${ORIGIN}/project`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${ORIGIN}/project#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${ORIGIN}/project` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectGraph) }}
      />
      <Project initialProjects={initialProjects} />
    </>
  );
}

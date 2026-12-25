import Project from "../../Page/Project";
import { getServerProjects } from "../../lib/server-data";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const revalidate = 60;

export const metadata = {
  title: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
  description:
    "Full-stack web projects, corporate websites and interactive UI demos by Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — built with React, Next.js, Node.js, Express, Tailwind CSS and JavaScript.",
  alternates: { canonical: `${ORIGIN}/project` },
  openGraph: {
    title: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
    description:
      "Full-stack web projects, corporate websites and interactive UI demos built with React, Next.js, Node.js, Express, Tailwind CSS and JavaScript.",
    url: `${ORIGIN}/project`,
    images: [`${ORIGIN}/og-preview.png`],
  },
};

const PROJECT_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Projects by Mohammad Mehdi Sadeghi",
    description:
      "Showcase of full-stack development projects, web applications, Node.js APIs, and interactive user interfaces.",
    url: `${ORIGIN}/project`,
    author: { "@id": `${ORIGIN}/#person` },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${ORIGIN}/project` },
    ],
  },
];

export default async function ProjectPage() {
  const initialProjects = await getServerProjects("web").catch(() => []);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PROJECT_SCHEMA) }}
      />
      <Project initialProjects={initialProjects} />
    </>
  );
}

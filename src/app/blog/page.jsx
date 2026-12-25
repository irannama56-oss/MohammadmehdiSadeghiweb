import Blog from "../../Page/Blog";
import { getServerBlogPosts } from "../../lib/server-data";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const revalidate = 60;

export const metadata = {
  title: "Blog & Insights | Mohammad Mehdi Sadeghi",
  description:
    "Read full-stack development insights, React and Next.js patterns, Node.js backend notes, debugging stories, and UI engineering case studies by Mohammad Mehdi Sadeghi.",
  alternates: { canonical: `${ORIGIN}/blog` },
  openGraph: {
    title: "Blog & Insights | Mohammad Mehdi Sadeghi",
    description:
      "Read full-stack development insights, React and Next.js patterns, Node.js backend notes, debugging stories, and UI engineering case studies.",
    url: `${ORIGIN}/blog`,
    images: [`${ORIGIN}/og-preview.png`],
  },
};

const BLOG_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Engineering Blog by Mohammad Mehdi Sadeghi",
    description:
      "Technical insights on React, Next.js, Node.js, CSS debugging, and full-stack engineering.",
    url: `${ORIGIN}/blog`,
    author: { "@id": `${ORIGIN}/#person` },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${ORIGIN}/blog` },
    ],
  },
];

export default async function BlogPage() {
  const initialPosts = await getServerBlogPosts().catch(() => []);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BLOG_SCHEMA) }}
      />
      <Blog initialPosts={initialPosts} />
    </>
  );
}

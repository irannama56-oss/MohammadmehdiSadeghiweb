import Blog from "../../Page/Blog";
import { getServerBlogPosts } from "../../lib/server-data";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";
const OG_IMAGE = `${ORIGIN}/og-preview.png`;

export const revalidate = 60;

export const metadata = {
  title: "Blog & Full-Stack Insights | Mohammad Mehdi Sadeghi",
  description:
    "Articles by Mohammad Mehdi Sadeghi (محمد مهدی صادقی) on full-stack development, web performance, Core Web Vitals, React, Next.js and technical SEO.",
  keywords: [
    "Mohammad Mehdi Sadeghi Blog",
    "Mohammad Mehdi Sadeghi",
    "محمد مهدی صادقی",
    "محمد\u200cمهدی صادقی",
    "مقالات محمد مهدی صادقی",
    "Full-Stack Developer",
    "Web Performance",
    "Core Web Vitals",
    "Technical SEO",
    "React",
    "Next.js",
  ],
  alternates: { canonical: `${ORIGIN}/blog` },
  openGraph: {
    type: "website",
    title: "Blog & Full-Stack Insights | Mohammad Mehdi Sadeghi",
    description:
      "Technical articles by Mohammad Mehdi Sadeghi on full-stack development, web performance, React, Next.js and technical SEO.",
    url: `${ORIGIN}/blog`,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Blog & Full-Stack Insights — Mohammad Mehdi Sadeghi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog & Full-Stack Insights | Mohammad Mehdi Sadeghi",
    description:
      "Technical articles by Mohammad Mehdi Sadeghi on full-stack development, web performance, React, Next.js and technical SEO.",
    images: [{ url: OG_IMAGE, alt: "Blog & Full-Stack Insights — Mohammad Mehdi Sadeghi" }],
  },
};

export default async function BlogPage() {
  const initialPosts = await getServerBlogPosts().catch(() => []);

  const blogGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${ORIGIN}/blog#webpage`,
        name: "Blog & Full-Stack Insights | Mohammad Mehdi Sadeghi",
        description:
          "Technical writing on full-stack engineering, performance optimization, Core Web Vitals, React, and Next.js.",
        url: `${ORIGIN}/blog`,
        inLanguage: "en-US",
        isPartOf: { "@id": `${ORIGIN}/#website` },
        author: { "@id": `${ORIGIN}/#person` },
        publisher: { "@id": `${ORIGIN}/#person` },
        breadcrumb: { "@id": `${ORIGIN}/blog#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${ORIGIN}/blog#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${ORIGIN}/blog` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogGraph) }}
      />
      <Blog initialPosts={initialPosts} />
    </>
  );
}

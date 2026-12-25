import { notFound } from "next/navigation";
import BlogPost from "../../../Page/Blog/Post";
import { getServerBlogPost, getServerBlogPosts } from "../../../lib/server-data";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getServerBlogPosts().catch(() => []);
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getServerBlogPost(slug).catch(() => null);
  if (!post) {
    return {
      title: "Article Not Found | Mohammad Mehdi Sadeghi",
      robots: { index: false, follow: true },
    };
  }
  const title = post.title;
  const description = String(post.excerpt || post.title).slice(0, 160);
  const image = post.cover
    ? post.cover.startsWith("http")
      ? post.cover
      : `${ORIGIN}${post.cover.startsWith("/") ? "" : "/"}${post.cover}`
    : `${ORIGIN}/og-preview.png`;

  return {
    title,
    description,
    keywords: Array.isArray(post.tags)
      ? [...post.tags, "Mohammad Mehdi Sadeghi", "محمد مهدی صادقی", "Full-Stack Developer"]
      : ["Mohammad Mehdi Sadeghi", "Full-Stack Developer"],
    alternates: { canonical: `${ORIGIN}/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${ORIGIN}/blog/${post.slug}`,
      publishedTime: post.date || undefined,
      modifiedTime: post.updatedAt || post.date || undefined,
      authors: ["Mohammad Mehdi Sadeghi"],
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: post.coverAlt || post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt: post.coverAlt || post.title }],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getServerBlogPost(slug).catch(() => null),
    getServerBlogPosts().catch(() => []),
  ]);

  if (!post) notFound();

  const image = post.cover
    ? post.cover.startsWith("http")
      ? post.cover
      : `${ORIGIN}${post.cover.startsWith("/") ? "" : "/"}${post.cover}`
    : `${ORIGIN}/og-preview.png`;

  const faqItems = Array.isArray(post.faq)
    ? post.faq.filter((f) => f && f.question && f.answer)
    : [];

  const graph = [
    {
      "@type": "BlogPosting",
      "@id": `${ORIGIN}/blog/${post.slug}#article`,
      headline: post.title,
      description: post.excerpt || "",
      image: {
        "@type": "ImageObject",
        url: image,
        width: 1200,
        height: 630,
        caption: post.coverAlt || post.title,
      },
      datePublished: post.date || undefined,
      dateModified: post.updatedAt || post.date || undefined,
      inLanguage: "en-US",
      isPartOf: { "@id": `${ORIGIN}/blog#webpage` },
      author: { "@id": `${ORIGIN}/#person` },
      publisher: { "@id": `${ORIGIN}/#person` },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${ORIGIN}/blog/${post.slug}`,
      },
      keywords: Array.isArray(post.tags) ? post.tags.join(", ") : "",
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${ORIGIN}/blog/${post.slug}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${ORIGIN}/blog` },
        {
          "@type": "ListItem",
          position: 3,
          name: post.title,
          item: `${ORIGIN}/blog/${post.slug}`,
        },
      ],
    },
  ];

  if (faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${ORIGIN}/blog/${post.slug}#faq`,
      mainEntity: faqItems.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    });
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <BlogPost initialPost={post} initialAllPosts={allPosts} />
    </>
  );
}

import { getServerBlogPosts } from "../lib/server-data";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";

export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const posts = await getServerBlogPosts().catch(() => []);

  const staticRoutes = [
    { url: `${ORIGIN}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${ORIGIN}/project`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${ORIGIN}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${ORIGIN}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${ORIGIN}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  const blogRoutes = posts.map((post) => ({
    url: `${ORIGIN}/blog/${post.slug}`,
    lastModified: post.updatedAt || post.date ? new Date(post.updatedAt || post.date) : now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...blogRoutes];
}

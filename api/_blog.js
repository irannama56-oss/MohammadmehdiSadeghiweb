/* Public blog feed.

     GET /api/blog           → { posts: [...] }  published only, newest first
     GET /api/blog?slug=...  → { post: {...} }   single published post

   Drafts never leave here — the admin list at /api/admin/blog-admin is the
   only place unpublished posts are visible.
   ════════════════════════════════════════════════════════════════════ */

import { BUNDLED } from "./_data.js";
import { readTimeFrom } from "./_readtime.js";
import { dbConfigured, pgListBlogPosts } from "./_pg.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "method not allowed" });
  }

  const bundledRaw = BUNDLED["blog.json"];
  const bundledList = Array.isArray(bundledRaw)
    ? bundledRaw
    : Array.isArray(bundledRaw?.posts)
      ? bundledRaw.posts
      : [];
  const bundledBySlug = new Map(
    bundledList.filter((p) => p && p.slug).map((p) => [p.slug, p]),
  );

  let all = null;
  if (dbConfigured()) {
    all = await pgListBlogPosts();
  }
  if (!Array.isArray(all) || all.length === 0) {
    all = bundledList;
  } else {
    const seenSlugs = new Set();
    all = all.map((dbPost) => {
      if (dbPost?.slug) seenSlugs.add(dbPost.slug);
      const b = dbPost?.slug ? bundledBySlug.get(dbPost.slug) : null;
      if (!b) return dbPost;
      const dbUpdated = dbPost.updatedAt || dbPost.updated_at || "";
      if (b.updatedAt && (!dbUpdated || String(b.updatedAt) > String(dbUpdated))) {
        return { ...dbPost, ...b };
      }
      return {
        ...b,
        ...dbPost,
        cover: dbPost.cover || b.cover || "",
        coverAlt: dbPost.coverAlt || b.coverAlt || "",
        directAnswer: dbPost.directAnswer || b.directAnswer || "",
        faq: Array.isArray(dbPost.faq) && dbPost.faq.length > 0 ? dbPost.faq : b.faq || [],
        updatedAt: dbUpdated || b.updatedAt || dbPost.date,
      };
    });
    for (const b of bundledList) {
      if (b && b.slug && b.published !== false && !seenSlugs.has(b.slug)) {
        all.push(b);
      }
    }
  }

  const posts = (Array.isArray(all) ? all : [])
    .filter((p) => p && p.published !== false)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  const slug = String(req.query.slug || "").trim();
  res.setHeader("Cache-Control", "no-store");

  if (slug) {
    const post = posts.find((p) => p.slug === slug);
    if (!post) return res.status(404).json({ found: false, error: "post not found" });
    return res.json({ found: true, post });
  }

  /* the list view only needs the card fields — keep the payload small */
  return res.json({
    found: true,
    total: posts.length,
    posts: posts.map((p) => {
      const excerpt =
        p.excerpt ||
        (p.content
          ? p.content
              .replace(/!\[.*?\]\(.*?\)/g, "")
              .replace(/^#+\s+/gm, "")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 160)
          : "");
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        excerpt,
        cover: p.cover || "",
        coverAlt: p.coverAlt || "",
        tags: p.tags || [],
        date: p.date || "",
        readTime: readTimeFrom(p.content),
      };
    }),
  });
}

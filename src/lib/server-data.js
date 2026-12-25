/* Server-only data helpers for Next.js App Router Server Components,
   generateMetadata, generateStaticParams, and sitemap.js.

   High-traffic protections:
   - React `cache()` deduplicates identical calls within a single render pass.
   - Short in-memory TTL cache (60s) with in-flight promise coalescing prevents
     thundering-herd queries against Postgres during traffic spikes.
   - Always falls back cleanly to bundled JSON if DB is unreachable or unconfigured. */

import { cache } from "react";
import { BUNDLED, listData } from "../../api/_data.js";
import { readTimeFrom } from "../../api/_readtime.js";
import {
  dbConfigured,
  pgListBlogPosts,
  pgListProjects,
  pgListSkills,
} from "../../api/_pg.js";

const TTL_MS = 60_000;
const memCache = new Map();
const inFlight = new Map();

async function cachedLoad(key, loader, fallbackValue) {
  const now = Date.now();
  const hit = memCache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  const pending = inFlight.get(key);
  if (pending) return pending;

  const promise = (async () => {
    try {
      const value = await loader();
      memCache.set(key, { value, expiresAt: Date.now() + TTL_MS });
      return value;
    } catch {
      return hit ? hit.value : fallbackValue;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}

const RETIRED_TAGS = new Set(["supabase"]);
const mentionsRetired = (text) => /supabase/i.test(String(text || ""));

const PROJECT_PRIORITY = [
  "khodrochini 110",
  "sabz learn",
  "moblshoi shahrvand",
  "moblshoi soltani",
  "digikala",
  "rokad web",
  "ubisoft",
  "kodication",
  "teemi",
  "fit-pro",
];

function mergeBundledStacks(rows, bundled) {
  if (!Array.isArray(rows) || !Array.isArray(bundled)) return rows;
  const byTitle = new Map(
    bundled.map((p) => [String(p?.title || "").trim().toLowerCase(), p]),
  );
  return rows.map((row) => {
    const b = byTitle.get(String(row?.title || "").trim().toLowerCase());
    const current = Array.isArray(row.category) ? row.category : [];
    const merged = current.filter(
      (t) => !RETIRED_TAGS.has(String(t).trim().toLowerCase()),
    );
    if (b && Array.isArray(b.category)) {
      for (const tag of b.category) {
        const key = String(tag).trim().toLowerCase();
        if (!RETIRED_TAGS.has(key) && !merged.includes(tag)) merged.push(tag);
      }
    }
    let description = row.description;
    if (
      b &&
      typeof b.description === "string" &&
      mentionsRetired(row.description) &&
      !mentionsRetired(b.description)
    ) {
      description = b.description;
    }
    return { ...row, category: merged, description };
  });
}

function sortByPriority(list) {
  if (!Array.isArray(list)) return [];
  const rank = (p) => {
    const i = PROJECT_PRIORITY.indexOf(
      String(p?.title || "").trim().toLowerCase(),
    );
    return i === -1 ? PROJECT_PRIORITY.length : i;
  };
  return [...list].sort((a, b) => rank(a) - rank(b));
}

export const getServerProjects = cache(async (type = "web") => {
  const file = type === "mini" ? "mini-projects.json" : "projects.json";
  return cachedLoad(
    `projects:${type}`,
    async () => {
      if (dbConfigured()) {
        const rows = await pgListProjects(type);
        if (Array.isArray(rows) && rows.length > 0) {
          const merged = mergeBundledStacks(rows, BUNDLED[file]);
          return type === "web" ? sortByPriority(merged) : merged;
        }
      }
      const bundled = await listData(file);
      const list = Array.isArray(bundled) ? bundled : [];
      return type === "web" ? sortByPriority(list) : list;
    },
    type === "web"
      ? sortByPriority(Array.isArray(BUNDLED[file]) ? BUNDLED[file] : [])
      : Array.isArray(BUNDLED[file])
        ? BUNDLED[file]
        : [],
  );
});

export const getServerBlogPosts = cache(async () => {
  return cachedLoad(
    "blog:posts",
    async () => {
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
        /* Merge structured SEO fields (cover, directAnswer, faq, updatedAt) from
           the git-tracked BUNDLED blog.json when it is strictly newer than the DB row,
           and include any new git-tracked articles not yet inserted into Postgres. */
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

      return (Array.isArray(all) ? all : [])
        .filter((p) => p && p.slug && p.published !== false)
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
        .map((p) => ({
          ...p,
          tags: Array.isArray(p.tags) ? p.tags : [],
          faq: Array.isArray(p.faq) ? p.faq : [],
          excerpt:
            p.excerpt ||
            (typeof p.content === "string"
              ? p.content
                  .replace(/!\[.*?\]\(.*?\)/g, "")
                  .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                  .replace(/^#+\s+/gm, "")
                  .replace(/\s+/g, " ")
                  .trim()
                  .slice(0, 155)
              : ""),
          readTime: readTimeFrom(p.content),
        }));
    },
    [],
  );
});

export const getServerBlogPost = cache(async (slug) => {
  const posts = await getServerBlogPosts();
  return posts.find((p) => p.slug === slug) || null;
});

export const getServerSkills = cache(async () => {
  return cachedLoad(
    "skills",
    async () => {
      if (dbConfigured()) {
        const rows = await pgListSkills();
        if (Array.isArray(rows) && rows.length > 0) return rows;
      }
      const bundled = await listData("skills.json");
      return Array.isArray(bundled) ? bundled : [];
    },
    Array.isArray(BUNDLED["skills.json"]) ? BUNDLED["skills.json"] : [],
  );
});

export const getServerSiteInfo = cache(async () => {
  return cachedLoad(
    "site:info",
    async () => {
      const data = await listData("site.json");
      if (data && typeof data === "object" && !Array.isArray(data)) return data;
      return BUNDLED["site.json"] || {};
    },
    BUNDLED["site.json"] || {},
  );
});

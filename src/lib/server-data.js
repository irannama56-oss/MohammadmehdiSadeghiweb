/* Server-only data helpers for Next.js App Router Server Components,
   generateMetadata, generateStaticParams, and sitemap.js. */

import { BUNDLED, listData } from "../../api/_data.js";
import { readTimeFrom } from "../../api/_readtime.js";
import {
  dbConfigured,
  pgListBlogPosts,
  pgListProjects,
  pgListSkills,
} from "../../api/_pg.js";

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

export async function getServerProjects(type = "web") {
  const file = type === "mini" ? "mini-projects.json" : "projects.json";
  try {
    if (dbConfigured()) {
      const rows = await pgListProjects(type);
      if (Array.isArray(rows) && rows.length > 0) {
        const merged = mergeBundledStacks(rows, BUNDLED[file]);
        return type === "web" ? sortByPriority(merged) : merged;
      }
    }
  } catch {
    /* fallback to bundled JSON */
  }
  const bundled = await listData(file).catch(() => BUNDLED[file]);
  const list = Array.isArray(bundled) ? bundled : [];
  return type === "web" ? sortByPriority(list) : list;
}

export async function getServerBlogPosts() {
  let all = null;
  try {
    if (dbConfigured()) {
      all = await pgListBlogPosts();
    }
  } catch {
    /* fallback to bundled JSON */
  }
  if (!Array.isArray(all) || all.length === 0) {
    const raw = await listData("blog.json").catch(() => BUNDLED["blog.json"]);
    all = Array.isArray(raw) ? raw : Array.isArray(raw?.posts) ? raw.posts : [];
  }
  return (Array.isArray(all) ? all : [])
    .filter((p) => p && p.slug && p.published !== false)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .map((p) => ({
      ...p,
      tags: Array.isArray(p.tags) ? p.tags : [],
      excerpt:
        p.excerpt ||
        (typeof p.content === "string"
          ? p.content
              .replace(/!\[.*?\]\(.*?\)/g, "")
              .replace(/^#+\s+/gm, "")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 160)
          : ""),
      readTime: readTimeFrom(p.content),
    }));
}

export async function getServerBlogPost(slug) {
  const posts = await getServerBlogPosts();
  return posts.find((p) => p.slug === slug) || null;
}

export async function getServerSkills() {
  try {
    if (dbConfigured()) {
      const rows = await pgListSkills();
      if (Array.isArray(rows) && rows.length > 0) return rows;
    }
  } catch {
    /* fallback to bundled JSON */
  }
  const bundled = await listData("skills.json").catch(
    () => BUNDLED["skills.json"],
  );
  return Array.isArray(bundled) ? bundled : [];
}

export async function getServerSiteInfo() {
  try {
    const data = await listData("site.json");
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
    /* fallback to bundled */
  }
  return BUNDLED["site.json"] || {};
}

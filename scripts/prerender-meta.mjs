/* ════════════════════════════════════════════════════════════════════
   Per-route <head>, <noscript>, JSON-LD, and sitemap pre-render.

   WHY THIS EXISTS
     The site is a Vite SPA: every route is served the same dist/index.html,
     whose static canonical points at "/". Crawlers that don't execute JS
     therefore see /about, /project, /blog… as duplicates of the homepage,
     even though usePageSEO fixes the tags in the browser afterwards.

   WHAT IT DOES
     After `vite build`:
     1. Writes dist/<route>/index.html for each public route with the
        correct title, description, canonical, social tags, JSON-LD
        BreadcrumbList / BlogPosting schema, and unique 100% English
        <noscript> fallback content already in the HTML.
     2. Generates dist/sitemap.xml dynamically with all public routes and
        blog post URLs using accurate lastmod dates.

   NOTE
     Keep the copy below in sync with each page's usePageSEO() call.
   ════════════════════════════════════════════════════════════════════ */

import fs from "node:fs";
import path from "node:path";

const ORIGIN = "https://mohammad-mehdi-sadeghi.vercel.app";
const DIST = path.resolve("dist");
const TEMPLATE = path.join(DIST, "index.html");
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

function readJsonArray(filePath, key) {
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (Array.isArray(raw)) return raw;
    if (key && Array.isArray(raw?.[key])) return raw[key];
    return [];
  } catch (err) {
    console.warn(`[prerender] could not read ${filePath}:`, err.message);
    return [];
  }
}

const projects = readJsonArray("public/api/projects.json", "projects");
const posts = readJsonArray("public/api/blog.json", "posts").filter(
  (p) => p && p.slug && p.published !== false,
);

const NAV_HTML = `<nav aria-label="Primary"><a href="/">Home</a> · <a href="/about">About</a> · <a href="/project">Projects</a> · <a href="/blog">Blog</a> · <a href="/contact">Contact</a></nav>`;

const ROUTES = [
  {
    path: "/about",
    lastmod: TODAY,
    changefreq: "monthly",
    priority: "0.8",
    title: "About | Mohammad Mehdi Sadeghi — Full-Stack Dev",
    description:
      "About Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — full-stack developer and corporate website designer working with React, Next.js, TypeScript, Node.js, Express and WordPress.",
    noscript: `
      <h1>About Mohammad Mehdi Sadeghi — Full-Stack Developer</h1>
      <p>I am a full-stack developer building modern, responsive web applications from front-end to back-end using React, Next.js, TypeScript, Node.js, Express, Tailwind CSS, and WordPress.</p>
      <h2>Education &amp; Focus</h2>
      <p>Educated at Rokad Startup School. Focused on educational platforms, startup products, corporate websites, REST APIs, database schemas, performance optimization, and technical SEO.</p>
      ${NAV_HTML}`,
    breadcrumb: [
      { name: "Home", item: `${ORIGIN}/` },
      { name: "About", item: `${ORIGIN}/about` },
    ],
  },
  {
    path: "/project",
    lastmod: TODAY,
    changefreq: "weekly",
    priority: "0.9",
    title: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
    description:
      "Full-stack web projects, corporate websites and interactive UI demos by Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — built with React, Next.js, Node.js, Express, Tailwind CSS and JavaScript.",
    noscript: `
      <h1>Projects &amp; Portfolio by Mohammad Mehdi Sadeghi</h1>
      <p>A curated showcase of full-stack web applications, corporate websites, dashboards, and interactive UI projects built with React, Next.js, Node.js, Express, TypeScript, and Tailwind CSS.</p>
      <ul>${projects
        .slice(0, 20)
        .map(
          (p) =>
            `<li><strong>${esc(p.title)}</strong>: ${esc(p.description || "")}</li>`,
        )
        .join("")}</ul>
      ${NAV_HTML}`,
    breadcrumb: [
      { name: "Home", item: `${ORIGIN}/` },
      { name: "Projects", item: `${ORIGIN}/project` },
    ],
  },
  {
    path: "/blog",
    lastmod: TODAY,
    changefreq: "weekly",
    priority: "0.9",
    title: "Blog & Insights | Mohammad Mehdi Sadeghi",
    description:
      "Read full-stack development insights, React and Next.js patterns, Node.js backend notes, debugging stories, and UI engineering case studies by Mohammad Mehdi Sadeghi.",
    noscript: `
      <h1>Blog &amp; Engineering Insights by Mohammad Mehdi Sadeghi</h1>
      <p>Technical articles on web development, UI engineering, Core Web Vitals, technical SEO, and modern full-stack tools.</p>
      <ul>${posts
        .map(
          (p) =>
            `<li><a href="/blog/${esc(p.slug)}">${esc(p.title)}</a> — ${esc(p.excerpt || "")}</li>`,
        )
        .join("")}</ul>
      ${NAV_HTML}`,
    breadcrumb: [
      { name: "Home", item: `${ORIGIN}/` },
      { name: "Blog", item: `${ORIGIN}/blog` },
    ],
  },
  {
    path: "/contact",
    lastmod: TODAY,
    changefreq: "monthly",
    priority: "0.8",
    title: "Contact | Mohammad Mehdi Sadeghi",
    description:
      "Contact Mohammad Mehdi Sadeghi (محمد مهدی صادقی) for full-stack development and corporate website design — by email, Telegram or LinkedIn.",
    noscript: `
      <h1>Contact Mohammad Mehdi Sadeghi — Full-Stack Developer</h1>
      <p>Get in touch for full-stack web development, corporate website design, or collaboration opportunities.</p>
      <ul>
        <li>Email: <a href="mailto:mohammad.m.sadeghi09@gmail.com">mohammad.m.sadeghi09@gmail.com</a></li>
        <li>GitHub: <a href="https://github.com/MohammadMehdiSadeghi">github.com/MohammadMehdiSadeghi</a></li>
        <li>LinkedIn: <a href="https://www.linkedin.com/in/mohammad-mehdi-sadeghi">linkedin.com/in/mohammad-mehdi-sadeghi</a></li>
        <li>Telegram: <a href="https://t.me/Mohammad_sadeghi34">t.me/Mohammad_sadeghi34</a></li>
      </ul>
      ${NAV_HTML}`,
    breadcrumb: [
      { name: "Home", item: `${ORIGIN}/` },
      { name: "Contact", item: `${ORIGIN}/contact` },
    ],
  },
];

/* blog posts are data-driven — read them from the bundled JSON */
function blogRoutes() {
  return posts.map((p) => {
    const desc = String(p.excerpt || p.description || p.title || "").slice(0, 300);
    const bodyPreview = String(p.content || p.excerpt || "")
      .replace(/^#+\s+/gm, "")
      .split(/\n{2,}/)
      .slice(0, 8)
      .map((para) => `<p>${esc(para.trim())}</p>`)
      .join("");
    return {
      path: `/blog/${p.slug}`,
      lastmod: /^\d{4}-\d{2}-\d{2}/.test(String(p.date || ""))
        ? String(p.date).slice(0, 10)
        : TODAY,
      changefreq: "monthly",
      priority: "0.8",
      title: `${p.title} | Mohammad Mehdi Sadeghi`,
      description: desc,
      noscript: `<article><h1>${esc(p.title)}</h1><p>${esc(p.date || "")}</p>${bodyPreview}</article>${NAV_HTML}`,
      breadcrumb: [
        { name: "Home", item: `${ORIGIN}/` },
        { name: "Blog", item: `${ORIGIN}/blog` },
        { name: p.title, item: `${ORIGIN}/blog/${p.slug}` },
      ],
      article: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: p.title,
        description: desc,
        datePublished: p.date || TODAY,
        author: {
          "@type": "Person",
          "@id": `${ORIGIN}/#person`,
          name: "Mohammad Mehdi Sadeghi",
          alternateName: ["محمد مهدی صادقی", "مهدی صادقی"],
          url: ORIGIN,
          sameAs: [
            "https://github.com/MohammadMehdiSadeghi",
            "https://www.linkedin.com/in/mohammad-mehdi-sadeghi",
          ],
        },
        publisher: {
          "@type": "Person",
          "@id": `${ORIGIN}/#person`,
          name: "Mohammad Mehdi Sadeghi",
          url: ORIGIN,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${ORIGIN}/blog/${p.slug}`,
        },
      },
    };
  });
}

/* Replaces the tag whether the attributes sit on one line or are wrapped over
   several (index.html wraps the long ones), and drops any duplicate so a page
   can never ship two descriptions. */
function replaceMeta(html, attr, key, value) {
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
  const re = new RegExp(`<meta\\b[^>]*?\\b${attr}="${key}"[^>]*?>`, "gi");

  let replaced = false;
  const out = html.replace(re, () => {
    if (replaced) return "";
    replaced = true;
    return tag;
  });

  if (!replaced) return html.replace("</head>", `    ${tag}\n  </head>`);
  return out;
}

function render(template, route) {
  const url = ORIGIN + route.path;
  let html = template;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(route.title)}</title>`);
  html = replaceMeta(html, "name", "title", route.title);
  html = replaceMeta(html, "name", "description", route.description);
  html = replaceMeta(html, "property", "og:title", route.title);
  html = replaceMeta(html, "property", "og:description", route.description);
  html = replaceMeta(html, "property", "og:url", url);
  html = replaceMeta(html, "name", "twitter:title", route.title);
  html = replaceMeta(html, "name", "twitter:description", route.description);
  html = html.replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`);

  if (route.noscript) {
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, `<noscript>${route.noscript}</noscript>`);
  }

  const schemas = [];
  if (Array.isArray(route.breadcrumb)) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: route.breadcrumb.map((b, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: b.name,
        item: b.item,
      })),
    });
  }
  if (route.article) {
    schemas.push(route.article);
  }
  if (schemas.length > 0) {
    const ldTag = `<script id="prerender-page-schema" type="application/ld+json">${JSON.stringify(
      schemas.length === 1 ? schemas[0] : schemas,
    )}</script>`;
    html = html.replace("</head>", `    ${ldTag}\n  </head>`);
  }

  return html;
}

function writeSitemap(routes) {
  const entries = [
    { loc: `${ORIGIN}/`, lastmod: TODAY, changefreq: "weekly", priority: "1.0" },
    ...routes.map((r) => ({
      loc: `${ORIGIN}${r.path}`,
      lastmod: r.lastmod || TODAY,
      changefreq: r.changefreq || "monthly",
      priority: r.priority || "0.8",
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${esc(e.loc)}</loc>
    <lastmod>${esc(e.lastmod)}</lastmod>
    <changefreq>${esc(e.changefreq)}</changefreq>
    <priority>${esc(e.priority)}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), xml, "utf8");
  console.log(`[prerender] wrote dist/sitemap.xml (${entries.length} URLs)`);
}

if (!fs.existsSync(TEMPLATE)) {
  console.warn("[prerender] dist/index.html not found — skipping");
  process.exit(0);
}

const template = fs.readFileSync(TEMPLATE, "utf8");
const routes = [...ROUTES, ...blogRoutes()];
let written = 0;

for (const route of routes) {
  const outDir = path.join(DIST, route.path.replace(/^\//, ""));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), render(template, route), "utf8");
  written++;
}

writeSitemap(routes);
console.log(`[prerender] wrote ${written} route shells with per-page meta, noscript content, and JSON-LD`);

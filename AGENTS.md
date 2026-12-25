# AGENTS.md — Repository Rules & Conventions

Read this file before making edits, running tests, or writing content in this repository.

## 1. Do NOT Pollute Site Analytics During Tests
- **Never intentionally trigger `POST /api/admin/track` or `POST /api/admin/track-click`** during automated checks, smoke tests, curl/PowerShell probes, or browser audits.
- Prefer testing against `localhost` (which `VisitTracker` skips automatically) or blocking `/api/admin/track*` requests in browser/Playwright/Puppeteer tools.
- When smoke-testing the live site (`https://mohammad-mehdi-sadeghi.vercel.app`), stick to read-only `GET` checks (`Invoke-WebRequest` / `curl` do not execute JS trackers).
- Never use `POST /api/admin/reset` unless the user explicitly asks to wipe analytics/demo data.

## 2. Architecture & Protected Areas
- **Framework:** Next.js App Router (`src/app/`) with React 19, Tailwind CSS v4 (`@source "./"` in `src/index.css`), and Turbopack.
- **API:** Single catch-all route `src/app/api/[[...route]]/route.js` wrapping `api/index.js` (keeps serverless function count to 1). Public read-only JSON routes send `Cache-Control: public, max-age=30, s-maxage=60, stale-while-revalidate=300`.
- **Admin Panel:** Mounted client-side at `src/app/admin/[[...slug]]/page.jsx` via `AdminClient.jsx` with `<BrowserRouter>` (**no `basename`** — internal admin routes already use `/admin/...`).
- **Blog Data Sync:** `src/lib/server-data.js` and `api/_blog.js` merge git-tracked `BUNDLED["blog.json"]` over Postgres rows when `BUNDLED` has a newer `updatedAt` or a new `slug` missing from Postgres.
- **Do NOT modify `public/Projects/`** unless the user explicitly asks to edit an embedded project.
- **Do NOT modify SQL files (`*.sql`, `sql/`) or `api/_pg.js`** unless explicitly requested.

## 3. Language & SEO Constraints (CRITICAL)
- **Visible UI must be 100% English.** Do not display Persian text in visible UI, headings, navigation, footer, buttons, or forms. Do not add `/fa` or `/en` routes.
- **NO Cloaking:** Never hide Persian keywords with `sr-only`, `display: none`, `opacity: 0`, or matching text/background colors.
- **Persian SEO targeting (White-Hat metadata/JSON-LD only):** Focus strictly on the author's name and Full-Stack Developer role — including space, half-space (`\u200c`), and joined variants:
  - `محمد مهدی صادقی`, `محمد‌مهدی صادقی`, `محمدمهدی صادقی`, `مهدی صادقی`
  - `محمد مهدی صادقی فول استک`, `محمد مهدی صادقی فول‌ستک`, `محمد‌مهدی صادقی فول‌ستک دولوپر`
  - `Mohammad Mehdi Sadeghi`, `MohammadMehdi Sadeghi`, `MohammadMehdiSadeghi`, `Mohammad-Mehdi Sadeghi`, `Full-Stack Developer`
- **Do NOT re-add removed service/location keywords** (`طراحی سایت شرکتی در مشهد`, `طراحی سایت شرکتی`, `طراح سایت مشهد`, `توسعه‌دهنده فول‌استک`, `corporate website designer in Mashhad`, `geo.*` tags).
- Keep JSON-LD as a **connected `@graph`** (`#person` and `#website` in `src/app/layout.jsx`; page-specific nodes reference them by `@id` with zero duplicates).
- Align `<title>`, `<h1>`, `og:title`, `twitter:title`, and schema `headline`. Keep meta descriptions around `140–155` characters.

## 4. Blog Writing Standards
- **Write for ordinary, everyday readers — not just engineers.** Avoid intimidating jargon, unexplained acronyms, and robotic/promotional fluff. Translate necessary technical terms into plain English with relatable real-life analogies.
- **Research first:** Verify statistics from authoritative sources and link to them directly. Never invent numbers.
- **Structure:** Include a 45–55 word **Direct Answer Box**, comparison tables (Information Gain), 6 plain-English **FAQs** synced word-for-word with `FAQPage` JSON-LD, a TOC synced 100% with `H2` `id`s, and Hub & Spoke internal links (no `nofollow`) to `/`, `/project`, `/about`, `/contact`, and related articles.
- **Images:** Use descriptive, hyphenated English filenames (`.webp`), save under `public/assets/Blog/` via `sharp` **without `withMetadata()`** (strips file-level EXIF/XMP/IPTC/ICC/C2PA/JUMBF tags), verify zero metadata markers, set explicit `width`/`height` on all `<img>` tags, use `fetchPriority="high"` (no `loading="lazy"`) on above-the-fold cover/hero images, and `loading="lazy" decoding="async" fetchPriority="low"` on below-the-fold images (never duplicate attributes).

## 5. Workflow & Performance
- Keep `src/index.css` scoped to `src/` via `@import "tailwindcss" source(none); @source "./";`.
- Do **not** enable `experimental.inlineCss: true` on Next.js 16.5.3 (it duplicates the full stylesheet twice inside RSC inline `<script>` payloads).
- Run `npx eslint api src next.config.mjs postcss.config.mjs` and `npm run build` before pushing.
- **Do NOT sleep/schedule timers waiting for Vercel deployments after `git push`.** Push and report immediately.

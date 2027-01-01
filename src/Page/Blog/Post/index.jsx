"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SnakeBar from "../../../Components/SnakeBar";
import Loading from "../../../Components/Loading";
import { formatDate, headingId, isRTL, parseBlocks, readTime } from "../../../lib/blog";

const PURPLE = "#615FFF";
const GRAY = "#90A1B9";

/* Renders inline markdown: [label](url), **bold**, and `code`.
   Internal links use Next.js <Link> with no nofollow and target="_self". */
function InlineText({ text }) {
  const input = String(text || "");
  const tokenRe = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = input.split(tokenRe);

  return parts.map((part, idx) => {
    if (!part) return null;

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isInternal = href.startsWith("/") || href.startsWith("#");
      if (isInternal) {
        return (
          <Link
            key={idx}
            href={href}
            className="text-[#00D5BE] underline decoration-[#00D5BE55] underline-offset-4 hover:text-white hover:decoration-white transition-colors duration-150"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#00D5BE] underline decoration-[#00D5BE55] underline-offset-4 hover:text-white hover:decoration-white transition-colors duration-150"
        >
          {label}
        </a>
      );
    }

    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="text-white font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded text-[0.9em] bg-[#081224] text-[#C7C6FF] border border-[#1E293B]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function Blocks({ content }) {
  const blocks = parseBlocks(content);

  return (
    <div className="flex flex-col gap-6 text-[#CBD5E1]">
      {blocks.map((b, i) => {
        const rtl = isRTL(b.text || b.alt || (b.items || []).join(" "));
        const dirProps = {
          dir: rtl ? "rtl" : "ltr",
          style: { textAlign: rtl ? "right" : "left" },
        };

        if (b.type === "h") {
          return (
            <h2
              key={i}
              id={headingId(b.text, i)}
              {...dirProps}
              className="scroll-mt-20 text-white text-[18px] sm:text-[22px] font-bold leading-8 mt-5 pb-2 border-b border-[#1E293B] flex items-center gap-2"
            >
              <span style={{ color: PURPLE }} className="select-none font-mono" aria-hidden="true">
                ##
              </span>{" "}
              {b.text}
            </h2>
          );
        }

        if (b.type === "h3") {
          return (
            <h3
              key={i}
              {...dirProps}
              className="text-[#E2E8F0] text-[15px] sm:text-[17px] font-semibold leading-7 mt-2 flex items-center gap-2"
            >
              <span style={{ color: "#00D5BE" }} className="select-none font-mono" aria-hidden="true">
                ###
              </span>{" "}
              {b.text}
            </h3>
          );
        }

        if (b.type === "table") {
          return (
            <div
              key={i}
              className="w-full overflow-x-auto rounded-xl border border-[#1E293B] bg-[#081224]"
            >
              <table className="w-full text-left border-collapse text-[13px] sm:text-[14px]">
                <thead>
                  <tr className="border-b border-[#1E293B] bg-[#0F172B]">
                    {(b.headers || []).map((h, hi) => (
                      <th
                        key={hi}
                        className="px-4 py-3 text-white font-semibold whitespace-nowrap"
                      >
                        <InlineText text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(b.rows || []).map((row, ri) => (
                    <tr
                      key={ri}
                      className="border-b border-[#1E293B]/60 last:border-b-0 hover:bg-[#0F172B]/50 transition-colors"
                    >
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className="px-4 py-3 text-[#90A1B9] align-top"
                        >
                          <InlineText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (b.type === "img") {
          return (
            <figure key={i} className="my-4 flex flex-col items-center">
              <div className="relative w-full rounded-xl overflow-hidden border border-[#1E293B] shadow-2xl bg-[#081224]">
                <img
                  src={b.url}
                  alt={b.alt || "Article visual illustration"}
                  width={1200}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="w-full h-auto aspect-video object-cover"
                />
                <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
                <div className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
                <div className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
                <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
              </div>
              {(b.caption || b.alt) && (
                <figcaption className="text-[12px] text-[#90A1B9] mt-2.5 text-center italic">
                  {b.caption || b.alt}
                </figcaption>
              )}
            </figure>
          );
        }

        if (b.type === "quote") {
          return (
            <blockquote
              key={i}
              {...dirProps}
              className="border-l-4 border-[#615FFF] bg-[#615FFF12] p-4 sm:p-5 rounded-r-lg text-[14px] sm:text-[15px] italic text-[#C7C6FF] my-2 leading-relaxed"
            >
              <InlineText text={b.text} />
            </blockquote>
          );
        }

        if (b.type === "code") {
          return (
            <div
              key={i}
              dir="ltr"
              className="w-full rounded-xl overflow-hidden border border-[#1E293B] bg-[#081224] shadow-xl my-1"
            >
              {b.lang && (
                <div className="px-4 py-2 border-b border-[#1E293B] bg-[#0F172B] text-[11px] uppercase tracking-wider text-[#90A1B9] font-mono">
                  {b.lang}
                </div>
              )}
              <pre className="p-4 overflow-x-auto text-[12.5px] sm:text-[13px] leading-6 text-[#E2E8F0] font-mono">
                <code>{b.text}</code>
              </pre>
            </div>
          );
        }

        if (b.type === "ul" || b.type === "ol") {
          const Tag = b.type === "ul" ? "ul" : "ol";
          return (
            <Tag
              key={i}
              {...dirProps}
              className="flex flex-col gap-2.5 text-[14px] sm:text-[15px] leading-7 list-none my-1"
              style={{ ...dirProps.style, color: GRAY }}
            >
              {b.items.map((it, j) => (
                <li key={j} className="flex gap-3">
                  <span style={{ color: PURPLE }} className="select-none font-mono" aria-hidden="true">
                    {b.type === "ul" ? "▸" : `${j + 1}.`}
                  </span>
                  <span className="flex-1">
                    <InlineText text={it} />
                  </span>
                </li>
              ))}
            </Tag>
          );
        }

        return (
          <p
            key={i}
            {...dirProps}
            className="text-[14px] sm:text-[15px] leading-7 sm:leading-8"
            style={{ ...dirProps.style, color: GRAY }}
          >
            <InlineText text={b.text} />
          </p>
        );
      })}
    </div>
  );
}

const KEY_LINKS = [
  { href: "/", label: "Home — Mohammad Mehdi Sadeghi", desc: "Portfolio overview and full-stack profile" },
  { href: "/project", label: "Projects & Portfolio", desc: "Live React, Next.js, TypeScript, and Node.js builds" },
  { href: "/about", label: "About & Technical Skills", desc: "Education, experience, and core engineering stack" },
  { href: "/contact", label: "Contact", desc: "Start a conversation or collaborate on a project" },
];

function FaqItem({ item, idx, isOpen, onToggle }) {
  const panelId = `faq-panel-${idx}`;
  return (
    <div
      className={`rounded-xl border transition-colors duration-200 overflow-hidden ${
        isOpen
          ? "border-[#615FFF] bg-[#0B152B] shadow-[0_0_24px_-12px_rgba(97,95,255,0.65)]"
          : "border-[#1E293B] bg-[#081224] hover:border-[#314158]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#615FFF] focus-visible:ring-inset"
      >
        <span className={`text-[14px] sm:text-[15px] font-semibold leading-6 transition-colors duration-200 ${isOpen ? "text-white" : "text-[#E2E8F0]"}`}>
          {item.question}
        </span>
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 font-mono text-[16px] leading-none transition-all duration-300 ${
            isOpen
              ? "border-[#00D5BE66] bg-[#00D5BE18] text-[#00D5BE] rotate-45"
              : "border-[#615FFF44] bg-[#615FFF14] text-[#8F8DFF] rotate-0"
          }`}
        >
          +
        </span>
      </button>
      <div
        id={panelId}
        className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
        style={{
          gridTemplateRows: isOpen ? "1fr" : "0fr",
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-4 pt-1 text-[13px] sm:text-[14px] leading-7 text-[#90A1B9] border-t border-[#1E293B]/60">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function BlogPost({ initialPost = null, initialAllPosts = null }) {
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug || initialPost?.slug || "";
  const [post, setPost] = useState(initialPost);

  const [allPosts, setAllPosts] = useState(() =>
    Array.isArray(initialAllPosts) ? initialAllPosts : [],
  );
  const [loading, setLoading] = useState(() => !initialPost);
  const [error, setError] = useState("");
  const [outlineOpen, setOutlineOpen] = useState(true);
  const [otherPostsOpen, setOtherPostsOpen] = useState(true);
  const [openFaq, setOpenFaq] = useState(-1);

  useEffect(() => {
    if (!slug) return;
    if (initialPost && initialPost.slug === slug && Array.isArray(initialAllPosts)) {
      return;
    }
    let alive = true;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    (async () => {
      try {
        const [postRes, allRes] = await Promise.all([
          fetch(`/api/blog?slug=${encodeURIComponent(slug)}`, { signal: controller.signal }),
          fetch("/api/blog", { signal: controller.signal }).catch(() => null),
        ]);
        const json = await postRes.json().catch(() => ({}));
        if (!alive) return;
        if (!postRes.ok || !json?.post) {
          throw new Error(json?.error || "Post not found");
        }
        setPost(json.post);

        if (allRes && allRes.ok) {
          const allJson = await allRes.json().catch(() => ({}));
          if (alive && Array.isArray(allJson?.posts)) {
            setAllPosts(allJson.posts.filter((p) => p && p.slug));
          }
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (alive) setError(err.message || "Post not found");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
      controller.abort();
    };
  }, [slug, initialPost, initialAllPosts]);

  const postContent = post?.content;
  const faqItems = Array.isArray(post?.faq) ? post.faq : [];

  const headings = useMemo(() => {
    const items = [];
    if (postContent) {
      const blocks = parseBlocks(postContent);
      blocks.forEach((b, idx) => {
        if (b.type === "h") {
          items.push({ text: b.text, id: headingId(b.text, idx) });
        }
      });
    }
    if (faqItems.length > 0) {
      items.push({ text: "Frequently Asked Questions", id: "frequently-asked-questions" });
    }
    return items;
  }, [postContent, faqItems.length]);

  const titleRTL = isRTL(post?.title);

  return (
    <section className="bg-[#0F172B] min-h-[calc(100vh-116px)] flex flex-col md:flex-row md:h-[calc(100vh-116px)] md:overflow-hidden">
      {/* ── Left SnakeBar ── */}
      <div className="hidden lg:block relative w-14 border-r border-[#90a1b977] h-[calc(100vh-116px)]">
        <SnakeBar />
      </div>

      {/* ── Middle Sidebar (Navigation, Outline & Related Articles) ──
          On mobile, moves cleanly BELOW the article so the H1 + cover image
          land immediately above the fold. */}
      <nav
        aria-label="Article navigation"
        className="order-2 md:order-1 w-full md:w-64 lg:w-72 xl:w-[340px] 2xl:w-[420px] shrink-0 border-t md:border-t-0 md:border-r border-[#90a1b944] md:h-[calc(100vh-116px)] md:overflow-y-auto text-[#90A1B9] bg-[#0B1324] md:bg-transparent"
      >
        <div className="hidden md:block p-4 border-b border-[#90a1b944]">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center gap-2 text-[13px] font-medium px-4 py-2.5 rounded-lg border border-[#314158] hover:border-[#615FFF] hover:text-white hover:bg-[#615FFF15] duration-150 text-[#90A1B9] w-full"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M11 3L6 8l5 5" />
            </svg>
            Back to all articles
          </Link>
        </div>

        {/* Outline / Table of contents (100% synced with H2 IDs & text) */}
        {headings.length > 0 && (
          <div className="border-b border-[#90a1b944]">
            <button
              type="button"
              onClick={() => setOutlineOpen((prev) => !prev)}
              aria-expanded={outlineOpen}
              className="px-4 sm:px-6 py-3.5 w-full flex items-center justify-between text-white cursor-pointer select-none hover:bg-[#7888a011] duration-150"
            >
              <span className="flex items-center gap-2 text-[13px] font-semibold">
                <img
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  width="14"
                  height="14"
                  aria-hidden="true"
                  src="/assets/Images/icon folder.svg"
                  alt=""
                  className="w-3.5 h-3.5 shrink-0"
                />
                Table of Contents
              </span>
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={`text-[#90A1B9] shrink-0 transition-transform duration-200 ${outlineOpen ? "rotate-90" : "rotate-0"}`}
              >
                <path d="M6 4l4 4-4 4" />
              </svg>
            </button>
            <div
              className="grid transition-[grid-template-rows,opacity] duration-200 ease-out"
              style={{
                gridTemplateRows: outlineOpen ? "1fr" : "0fr",
                opacity: outlineOpen ? 1 : 0,
              }}
            >
              <ul className="overflow-hidden flex flex-col gap-1 px-3 pb-3">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="px-3 py-2 rounded-lg text-[12.5px] leading-5 flex items-start gap-2 hover:text-white hover:bg-[#7888a01a] duration-150"
                    >
                      <span style={{ color: PURPLE }} aria-hidden="true" className="shrink-0 font-mono">
                        #
                      </span>
                      <span className="break-words min-w-0">{h.text}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Other articles */}
        {allPosts.length > 1 && (
          <div className="border-b border-[#90a1b944]">
            <button
              type="button"
              onClick={() => setOtherPostsOpen((prev) => !prev)}
              aria-expanded={otherPostsOpen}
              className="px-4 sm:px-6 py-3.5 w-full flex items-center justify-between text-white cursor-pointer select-none hover:bg-[#7888a011] duration-150"
            >
              <span className="flex items-center gap-2 text-[13px] font-semibold">
                <img
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  width="14"
                  height="14"
                  aria-hidden="true"
                  src="/assets/Images/icon folder2.svg"
                  alt=""
                  className="w-3.5 h-3.5 shrink-0"
                />
                More Articles
              </span>
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={`text-[#90A1B9] shrink-0 transition-transform duration-200 ${otherPostsOpen ? "rotate-90" : "rotate-0"}`}
              >
                <path d="M6 4l4 4-4 4" />
              </svg>
            </button>
            <div
              className="grid transition-[grid-template-rows,opacity] duration-200 ease-out"
              style={{
                gridTemplateRows: otherPostsOpen ? "1fr" : "0fr",
                opacity: otherPostsOpen ? 1 : 0,
              }}
            >
              <ul className="overflow-hidden flex flex-col gap-1 px-3 pb-3">
                {allPosts
                  .filter((p) => p.slug !== slug)
                  .slice(0, 6)
                  .map((p) => (
                    <li key={p.id ?? p.slug}>
                      <Link
                        href={`/blog/${p.slug}`}
                        className="px-3 py-2 rounded-lg text-[12.5px] leading-5 flex items-start gap-2 hover:text-white hover:bg-[#7888a01a] duration-150"
                      >
                        <span style={{ color: PURPLE }} aria-hidden="true" className="shrink-0">
                          •
                        </span>
                        <span className="break-words min-w-0">{p.title}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        )}

        {/* Metadata section */}
        {post && (
          <div className="p-5 text-[11.5px] leading-6 text-[#68768C] flex flex-col gap-1.5">
            <p className="text-[#90A1B9] font-semibold">// Article Info</p>
            <p>Author: Mohammad Mehdi Sadeghi</p>
            <p>Published: {formatDate(post.date)}</p>
            {post.updatedAt && post.updatedAt !== post.date && (
              <p>Updated: {formatDate(post.updatedAt)}</p>
            )}
            <p>Reading Time: {readTime(post)}</p>
            {Array.isArray(post.tags) && post.tags.length > 0 && (
              <p className="break-words">Topics: {post.tags.join(", ")}</p>
            )}
          </div>
        )}
      </nav>

      {/* ── Right Content / Article Body ── */}
      <div className="order-1 md:order-2 flex-1 min-w-0 overflow-x-hidden p-4 sm:p-6 md:p-8 lg:p-12 md:h-[calc(100vh-116px)] md:overflow-y-auto">
        <Link
          href="/blog"
          className="md:hidden inline-flex items-center gap-1.5 text-[12.5px] font-medium px-3 py-1.5 mb-4 rounded-lg border border-[#314158] bg-[#081224] text-[#90A1B9] hover:border-[#615FFF] hover:text-white transition-colors"
        >
          <svg
            className="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 3L6 8l5 5" />
          </svg>
          All articles
        </Link>
        {loading ? (
          <div className="max-w-3xl mx-auto">
            <Loading variant="article" />
          </div>
        ) : error ? (
          <div className="max-w-2xl mx-auto flex flex-col gap-4 py-12">
            <p className="text-[13px] rounded-md px-4 py-3 text-[#FF6B6B] bg-[#FF6B6B14] border border-[#FF6B6B33]">
              // {error}
            </p>
            <Link href="/blog" className="text-[13px] underline" style={{ color: PURPLE }}>
              Back to all articles
            </Link>
          </div>
        ) : (
          <article className="max-w-3xl mx-auto flex flex-col gap-6 sm:gap-8">
            {/* Header */}
            <header className="flex flex-col gap-4">
              <h1
                dir={titleRTL ? "rtl" : "ltr"}
                className="text-white text-[20px] sm:text-[26px] md:text-[30px] lg:text-[34px] font-bold leading-tight"
                style={{ textAlign: titleRTL ? "right" : "left" }}
              >
                {post.title}
              </h1>

              {/* Post meta */}
              <div className="flex items-center gap-3 flex-wrap text-[12px] text-[#68768C] pt-1 border-b border-[#1E293B] pb-4">
                <span className="text-[#90A1B9]">By Mohammad Mehdi Sadeghi</span>
                <span>·</span>
                <time dateTime={post.date} className="text-[#90A1B9]">
                  {formatDate(post.date)}
                </time>
                {post.updatedAt && post.updatedAt !== post.date && (
                  <>
                    <span>·</span>
                    <time dateTime={post.updatedAt}>Updated {formatDate(post.updatedAt)}</time>
                  </>
                )}
                <span>·</span>
                <span>{readTime(post)}</span>
              </div>
            </header>

            {/* Main LCP Cover Image — NO lazy loading, fetchPriority="high", explicit dimensions */}
            {post.cover && (
              <figure className="relative rounded-xl overflow-hidden border border-[#1E293B] shadow-2xl bg-[#081224]">
                <img
                  src={post.cover}
                  alt={post.coverAlt || post.title}
                  width={1200}
                  height={630}
                  fetchPriority="high"
                  decoding="sync"
                  className="w-full h-auto aspect-[1200/630] object-cover"
                />
                <div className="absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
                <div className="absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
                <div className="absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
                <div className="absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 pointer-events-none" style={{ borderColor: "#615FFF" }} />
              </figure>
            )}

            {/* Direct Answer Box (AEO / Google AI Overview — 45–55 words) */}
            {post.directAnswer && (
              <aside
                aria-label="Quick answer"
                className="rounded-xl border border-[#00D5BE44] bg-[#081224] p-4 sm:p-5 flex flex-col gap-2"
              >
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#00D5BE]">
                  // Quick Answer
                </p>
                <p className="text-[14px] sm:text-[15px] leading-7 text-[#E2E8F0]">
                  <InlineText text={post.directAnswer} />
                </p>
              </aside>
            )}

            {/* Post Content Blocks */}
            <div className="pt-1">
              <Blocks content={post.content} />
            </div>

            {/* FAQ Section — synced word-for-word with FAQPage JSON-LD */}
            {faqItems.length > 0 && (
              <section aria-labelledby="frequently-asked-questions" className="pt-4 flex flex-col gap-4">
                <h2
                  id="frequently-asked-questions"
                  className="scroll-mt-20 text-white text-[18px] sm:text-[22px] font-bold leading-8 pb-2 border-b border-[#1E293B] flex items-center gap-2"
                >
                  <span style={{ color: PURPLE }} className="select-none font-mono" aria-hidden="true">
                    ##
                  </span>{" "}
                  Frequently Asked Questions
                </h2>
                <div className="flex flex-col gap-3">
                  {faqItems.map((item, idx) => (
                    <FaqItem
                      key={idx}
                      item={item}
                      idx={idx}
                      isOpen={openFaq === idx}
                      onToggle={() => setOpenFaq((prev) => (prev === idx ? -1 : idx))}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Key Internal Links Box (Hub & Spoke) */}
            <aside
              aria-label="Explore more"
              className="rounded-xl border border-[#1E293B] bg-[#081224] p-5 flex flex-col gap-3 mt-2"
            >
              <p className="text-[12px] font-mono text-[#615FFF]">// Explore More</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {KEY_LINKS.map((lnk) => (
                  <li key={lnk.href}>
                    <Link
                      href={lnk.href}
                      className="block rounded-lg border border-[#1E293B] bg-[#0F172B] px-4 py-3 hover:border-[#615FFF] transition-colors duration-150"
                    >
                      <span className="block text-[13px] font-semibold text-white">
                        {lnk.label}
                      </span>
                      <span className="block text-[11.5px] text-[#90A1B9] mt-0.5">
                        {lnk.desc}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>

            {/* Bottom navigation */}
            <div className="mt-4 pt-6 border-t border-[#1E293B] flex items-center justify-between flex-wrap gap-3">
              <Link
                href="/blog"
                className="text-[13px] inline-flex items-center gap-2 px-4 py-2 rounded-lg
                  transition-all duration-150 border border-[#90a1b955] bg-[#0F172B]
                  hover:border-[#615FFF] hover:text-white hover:bg-[#615FFF11]"
                style={{ color: GRAY }}
              >
                ← Back to all articles
              </Link>
              <Link
                href="/contact"
                className="text-[13px] inline-flex items-center gap-2 px-4 py-2 rounded-lg
                  transition-all duration-150 bg-[#615FFF] text-white hover:bg-[#4F46E5]"
              >
                Get in touch →
              </Link>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}

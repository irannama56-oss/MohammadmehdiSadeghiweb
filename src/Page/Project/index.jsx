import React, { useState, useEffect } from "react";
import FilterBox from "./FilterBox";
import ProjectSection from "./ProjectSection";
import usePageSEO from "../../Hooks/usePageSEO";

const PROJECT_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Projects by Mohammad Mehdi Sadeghi",
    "description": "Showcase of full-stack development projects, web applications, Node.js APIs, and interactive user interfaces.",
    "url": "https://mohammad-mehdi-sadeghi.vercel.app/project",
    "author": {
      "@type": "Person",
      "name": "Mohammad Mehdi Sadeghi",
      "alternateName": ["محمد مهدی صادقی", "مهدی صادقی"],
      "url": "https://mohammad-mehdi-sadeghi.vercel.app"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://mohammad-mehdi-sadeghi.vercel.app/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Projects",
        "item": "https://mohammad-mehdi-sadeghi.vercel.app/project"
      }
    ]
  }
];

export default function Project() {
  usePageSEO({
    title: "Projects & Portfolio | Mohammad Mehdi Sadeghi",
    description: "Full-stack web projects, corporate websites and interactive UI demos by Mohammad Mehdi Sadeghi (محمد مهدی صادقی) — built with React, Next.js, Node.js, Express, Tailwind CSS and JavaScript.",
    canonical: "https://mohammad-mehdi-sadeghi.vercel.app/project",
    image: "/og-preview.png",
    schema: PROJECT_SCHEMA,
  });

  const [activeCategory, setActiveCategory] = useState("All Web Project");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const fetchProjects = async () => {
      setLoading(true);
      try {
        let data = [];
        const opts = {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        };
        const ts = Date.now();
        if (activeCategory === "All Web Project") {
          const res = await fetch(`/api/projects?t=${ts}`, opts);
          const json = await res.json().catch(() => []);
          if (!res.ok) throw new Error(json?.error || "Failed to load projects");
          data = Array.isArray(json)
            ? json
            : Array.isArray(json?.projects)
              ? json.projects
              : [];
        } else if (activeCategory === "All Mini Project") {
          const res = await fetch(`/api/mini-projects?t=${ts}`, opts);
          const json = await res.json().catch(() => []);
          if (!res.ok) throw new Error(json?.error || "Failed to load mini projects");
          data = Array.isArray(json)
            ? json
            : Array.isArray(json?.projects)
              ? json.projects
              : [];
        } else {
          const res = await fetch(`/api/projects?t=${ts}`, opts);
          const json = await res.json().catch(() => []);
          if (!res.ok) throw new Error(json?.error || "Failed to load projects");
          const all = Array.isArray(json)
            ? json
            : Array.isArray(json?.projects)
              ? json.projects
              : [];
          data = all.filter(
            (p) =>
              p &&
              Array.isArray(p.category) &&
              p.category.includes(activeCategory),
          );
        }
        if (alive) setProjects(data.filter((p) => p && typeof p === "object"));
      } catch (err) {
        console.error("Error fetching projects:", err);
        if (alive) setProjects([]);
      } finally {
        if (alive) setLoading(false);
      }
    };

    fetchProjects();
    return () => {
      alive = false;
    };
  }, [activeCategory]);

  return (
    <section className="bg-[#0F172B] min-h-[calc(100vh-116px)] flex flex-col md:flex-row md:h-[calc(100vh-116px)] md:overflow-hidden">
      <h1 className="sr-only">
        Projects &amp; Portfolio by Mohammad Mehdi Sadeghi
      </h1>
      <FilterBox
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        projects={projects}
        loading={loading}
      />
      <ProjectSection
        projects={projects}
        loading={loading}
        className="hidden md:block"
      />
    </section>
  );
}

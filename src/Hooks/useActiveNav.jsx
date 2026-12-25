"use client";

import { usePathname } from "next/navigation";

const routes = {
  home: "/",
  about: "/about",
  project: "/project",
  blog: "/blog",
  contact: "/contact",
};

export function useActiveNav() {
  const pathname = usePathname() || "/";

  /* /blog/<slug> must keep the Blog tab lit, so match by prefix for nested
     routes instead of an exact pathname comparison. */
  const isActive = (name) => {
    const target = routes[name];
    if (!target) return false;
    if (target === "/") return pathname === "/";
    return pathname === target || pathname.startsWith(`${target}/`);
  };

  return { isActive };
}

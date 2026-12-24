import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useActiveNav } from "../../Hooks/useActiveNav";
import { useSiteInfo } from "../../Hooks/useSiteInfo";

export default function Header() {
  const { isActive } = useActiveNav();
  const site = useSiteInfo();
  const location = useLocation();
  const brand = site?.brand || "Mohammad-Mehdi-Sadeghi";
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const closeMobileMenu = () => setMenuOpen(false);

  const links = [
    { to: "/", key: "home", label: "Home" },
    { to: "/about", key: "about", label: "About" },
    { to: "/project", key: "project", label: "Projects" },
    { to: "/blog", key: "blog", label: "Blog" },
    { to: "/contact", key: "contact", label: "Contact-me" },
  ];

  /* the last entry (Contact-me) is rendered on the right edge; the rest sit
     in the middle group */
  const middleLinks = links.slice(0, links.length - 1);

  return (
    <header className="sticky top-0 z-50 h-[58px] w-full bg-[#0F172B]">
      <div className="relative w-full h-[58px] flex items-center justify-between px-3 sm:px-6 md:px-0 border-b-[1px] border-[#90a1b977]">
        <div className="flex items-center h-full min-w-0">
          <Link
            to="/"
            className="text-[13px] sm:text-[15px] md:text-[16px] text-[#90A1B9] py-[16px] px-3 sm:px-5 md:px-5 lg:px-6 md:w-60 lg:w-[344px] xl:w-[416px] 2xl:w-[513px] shrink-0 md:border-r-[1px] md:border-[#90a1b977] truncate max-w-[200px] sm:max-w-[280px] md:max-w-none"
          >
            {brand}
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center h-full">
            <ul className="flex items-center h-full">
              {middleLinks.map((link, index) => (
                <li
                  key={link.key}
                  className={`flex justify-center items-center h-full ${
                    link.key === "home" ? "border-r border-[#90a1b977]" : ""
                  } ${
                    index > 1 ? "border-l border-[#90a1b977]" : ""
                  } ${
                    index === middleLinks.length - 1
                      ? "border-r border-[#90a1b977]"
                      : ""
                  }`}
                >
                  <Link
                    className={`nav-underscore py-[16px] px-2 sm:px-2.5 md:px-3 lg:px-4 xl:px-6 text-[13px] md:text-[14px] lg:text-[15px] whitespace-nowrap text-center text-[#90A1B9] transition-all duration-300 border-b-4 ${
                      isActive(link.key)
                        ? "border-b-[#FFB86A] text-white"
                        : "border-b-transparent"
                    }`}
                    to={link.to}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <ul className="hidden md:flex items-center h-full shrink-0">
          <li className="border-l-[1px] border-[#90a1b977] flex justify-center items-center h-full">
            <Link
              className={`nav-underscore py-[16px] px-2.5 sm:px-3.5 md:px-4 lg:px-6 xl:px-[28px] text-[13px] md:text-[14px] lg:text-[15px] whitespace-nowrap text-center text-[#90A1B9] transition-all duration-300 border-b-4 ${
                isActive("contact")
                  ? "border-b-[#FFB86A] text-white"
                  : "border-b-transparent"
              }`}
              to="/contact"
            >
              Contact-me
            </Link>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className={`mobile-menu md:hidden flex items-center justify-center w-10 h-10 cursor-pointer relative z-50 ${
            menuOpen ? "is-open" : ""
          }`}
        >
          <div className="hamburger-icon">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>

        {menuOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden absolute top-[57px] left-0 w-full bg-[#0F172B] border-t-[1px] border-b-[1px] border-[#90a1b977] z-40 shadow-2xl"
          >
            <ul className="flex flex-col">
              {links.map((link) => (
                <li key={link.key} className="border-b-[1px] border-[#90a1b977]">
                  <Link
                    className={`nav-underscore block w-full py-4 px-6 text-[14px] text-[#90A1B9] transition-all duration-300 ${
                      isActive(link.key)
                        ? "text-white bg-[#7888a033] border-l-4 border-l-[#FFB86A]"
                        : ""
                    }`}
                    to={link.to}
                    onClick={closeMobileMenu}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
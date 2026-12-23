import React, { useState, useEffect, useCallback, useRef } from "react";
import { NAV_ITEMS } from "../../data/roles.js";
import BrandMark from "./BrandMark.jsx";

const HomeHeader = React.memo(function HomeHeader({ isMobile, onAnchorClick }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollRef = useRef(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY || 0;
        const delta = y - lastScrollRef.current;
        setScrolled(y > 10);
        if (!menuOpen) {
          if (delta > 4 && y > 120) {
            setHidden(true);
          } else if (delta < -2 || y <= 120) {
            setHidden(false);
          }
        }
        lastScrollRef.current = y;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [menuOpen]);

  const handleToggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const handleMobileNav = useCallback(
    (e, href) => {
      setMenuOpen(false);
      onAnchorClick(e, href);
    },
    [onAnchorClick]
  );

  const handleTopClick = useCallback((e) => {
    e.preventDefault();
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const drawerOpen = isMobile && menuOpen;

  return (
    <header
      className={`home-header ${hidden ? "is-hidden" : ""} ${
        scrolled ? "is-scrolled" : ""
      }`.trim()}
    >
      <div className="home-container home-header-inner">
        <a href="#home" className="home-brand-link" onClick={handleTopClick}>
          <BrandMark compact={isMobile} />
        </a>

        <nav className="home-nav-desktop" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="home-nav-link link-underline"
              onClick={(e) => onAnchorClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className={`home-hamburger ${drawerOpen ? "is-open" : ""}`.trim()}
          aria-label={drawerOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={drawerOpen}
          onClick={handleToggleMenu}
        >
          <span className="home-hamburger-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      {/* Refined mobile navigation drawer (no CTA button inside navbar) */}
      <div className={`home-mobile-drawer ${drawerOpen ? "is-open" : ""}`.trim()}>
        <div className="home-mobile-drawer-inner">
          <nav className="home-mobile-nav-list" aria-label="Navigasi mobile">
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                className="home-mobile-nav-link"
                onClick={(e) => handleMobileNav(e, item.href)}
              >
                <span className="home-mobile-nav-left">
                  <span className="home-mobile-nav-idx">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="home-mobile-nav-label">{item.label}</span>
                </span>
                <svg
                  className="home-mobile-nav-arrow"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
});

export default HomeHeader;

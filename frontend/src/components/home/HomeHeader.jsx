import React, { useState, useEffect, useCallback, useRef } from "react";
import { NAV_ITEMS } from "../../data/roles.js";
import BrandMark from "./BrandMark.jsx";
import CtaButton from "./CtaButton.jsx";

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

  if (isMobile) {
    return (
      <header
        className={`home-header-mobile ${hidden ? "is-hidden" : ""} ${
          scrolled ? "is-scrolled" : ""
        }`.trim()}
      >
        <div className="home-header-mobile-bar">
          <a href="#home" className="home-brand-link" onClick={handleTopClick}>
            <BrandMark compact />
          </a>
          <button
            type="button"
            className={`home-hamburger ${menuOpen ? "is-open" : ""}`.trim()}
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            onClick={handleToggleMenu}
          >
            <span />
            <span />
          </button>
        </div>
        <div className={`home-mobile-drawer ${menuOpen ? "is-open" : ""}`.trim()}>
          <div className="home-mobile-drawer-inner">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="home-mobile-nav-link"
                onClick={(e) => handleMobileNav(e, item.href)}
              >
                {item.label}
              </a>
            ))}
            <div style={{ paddingTop: "8px" }}>
              <CtaButton
                to="/pilih"
                style={{ width: "100%", height: "52px" }}
                onClick={() => setMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      className={`home-header ${hidden ? "is-hidden" : ""} ${
        scrolled ? "is-scrolled" : ""
      }`.trim()}
    >
      <div className="home-header-canvas">
        <a
          href="#home"
          className="home-brand-link"
          onClick={handleTopClick}
          style={{ position: "absolute", left: "48px", top: "21px" }}
        >
          <BrandMark />
        </a>

        <nav aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="home-nav-link link-underline"
              style={{ left: `${item.desktopX}px` }}
              onClick={(e) => onAnchorClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
});

export default HomeHeader;

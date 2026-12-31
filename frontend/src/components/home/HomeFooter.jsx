import React, { useMemo, useEffect, useRef, useState } from "react";
import { FaGithub, FaInstagram } from "react-icons/fa";
import { CAREER_PHOTOS } from "./CareerPhotos.jsx";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import CtaButton from "./CtaButton.jsx";

const WORDMARK_LETTERS = [..."SIMULAB"];
const COLLAGE_LAYOUT = [
  { x: -34.5, rise: 13, angle: -11, label: -10 },
  { x: -25.2, rise: 5, angle: -6, label: -5 },
  { x: -15.2, rise: 0, angle: -3, label: 0 },
  { x: -5.1, rise: 3, angle: 4, label: -5 },
  { x: 4.8, rise: -2, angle: -3, label: 5 },
  { x: 14.7, rise: 3, angle: 5, label: 0 },
  { x: 24.8, rise: 7, angle: 7, label: 5 },
  { x: 34.2, rise: 14, angle: 10, label: 10 },
];

function FooterCollage({ reducedMotion }) {
  const [ref, visible] = useInViewOnce(0.2, reducedMotion);
  const [active, setActive] = useState(null);
  const pointerType = useRef("");

  useEffect(() => {
    function dismiss(event) {
      if (!ref.current?.contains(event.target)) setActive(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [ref]);

  return (
    <div ref={ref} className={`footer-studio ${visible ? "is-visible" : ""}`}>
      <div className="footer-collage" role="group" aria-label="Delapan profesi SimuLab">
        {CAREER_PHOTOS.map((photo, i) => {
          const layout = COLLAGE_LAYOUT[i];
          return (
            <div
              key={photo.alt}
              className="footer-collage-slot"
              data-active={active === i}
              style={{ "--i": i, "--x": layout.x, "--rise": layout.rise, "--angle": `${layout.angle}deg`, "--label-shift": `${layout.label}px` }}
            >
              <button type="button" className="footer-collage-card"
                aria-label={photo.alt}
                aria-pressed={active === i}
                onPointerDown={(event) => { pointerType.current = event.pointerType; }}
                onClick={(event) => {
                  if (event.detail === 0 || pointerType.current === "touch") {
                    setActive((previous) => previous === i ? null : i);
                  }
                }}
                onBlur={() => setActive((previous) => previous === i ? null : previous)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") { setActive(null); event.currentTarget.blur(); }
                }}>
                <img src={photo.src} alt="" loading="lazy" draggable={false} width="480" height="640" />
                <span className="footer-profession" aria-hidden="true">{photo.alt}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const HomeFooter = React.memo(function HomeFooter({ reducedMotion }) {
  const [wordmarkRef, wordmarkVisible] = useInViewOnce(0.25, reducedMotion);

  const contactItems = useMemo(
    () => [
      {
        label: "Rafal Rialdi",
        href: "https://github.com/rafalrialdi",
        icon: <FaGithub size={16} aria-hidden="true" />,
        external: true,
      },
      {
        label: "@_refamldna",
        href: "https://www.instagram.com/_refamldna/",
        icon: <FaInstagram size={16} aria-hidden="true" />,
        external: true,
      },
      {
        label: "@in.tz_",
        href: "https://www.instagram.com/in.tz_/",
        icon: <FaInstagram size={16} aria-hidden="true" />,
        external: true,
      },
      {
        label: "Rezki Fajar Pratama",
        href: "https://github.com/rezkifp",
        icon: <FaGithub size={16} aria-hidden="true" />,
        external: true,
      },
    ],
    []
  );

  return (
    <footer className="home-footer">
      <div className="home-container">
        <FooterCollage reducedMotion={reducedMotion} />
        {/* Giant SIMULAB wordmark (staggered rise + spring-pop hover) */}
        <div ref={wordmarkRef} aria-label="SIMULAB" className="footer-wordmark">
          {WORDMARK_LETTERS.map((ch, idx) => (
            <span key={idx} className="footer-wordmark-slot">
              <span
                className={`footer-wordmark-char ${wordmarkVisible ? "is-visible" : ""}`.trim()}
                style={{ "--d": `${idx * 55}ms` }}
              >
                {ch}
              </span>
            </span>
          ))}
        </div>

        <div className="footer-details">
          <div>
            <p style={colLabelStyle}>INFORMASI</p>
            <p className="footer-description">Simulasi kerja berbasis AI.</p>
            <div className="footer-privacy" style={colListStyle}>
              <span style={colLinkStyle}>Tanpa login</span>
              <span style={colLinkStyle}>Tanpa database</span>
              <span style={colLinkStyle}>Privasi CV</span>
            </div>
          </div>

          <div>
            <p style={colLabelStyle}>KONTAK</p>
            <div className="footer-contact-list" style={colListStyle}>
              {contactItems.map((item) => (
                <a
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="link-underline"
                  style={{
                    ...colLinkStyle,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    wordBreak: "break-word",
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© SimuLab</span>
          <CtaButton to="/pilih" />
          <a href="#home" className="link-underline" onClick={(event) => {
            event.preventDefault();
            document.getElementById("home")?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
          }}>Kembali ke atas ↑</a>
        </div>
      </div>
    </footer>
  );
});

const colLabelStyle = {
  fontFamily: "var(--font-body)",
  fontSize: "11px",
  fontWeight: 700,
  lineHeight: "16px",
  letterSpacing: "1.4px",
  color: "var(--text-tertiary)",
  marginBottom: "14px",
};

const colListStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "6px",
};

const colLinkStyle = {
  fontFamily: "var(--font-body)",
  fontSize: "clamp(0.9rem, 1.05vw, 1rem)",
  fontWeight: 400,
  lineHeight: "24px",
  letterSpacing: "-0.02em",
  color: "var(--text-secondary)",
};

export default HomeFooter;

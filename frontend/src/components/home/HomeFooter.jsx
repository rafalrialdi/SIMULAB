import React, { useMemo } from "react";
import { FaGithub, FaInstagram } from "react-icons/fa";
import { CAREER_PHOTOS } from "./CareerPhotos.jsx";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import CtaButton from "./CtaButton.jsx";

const WORDMARK_LETTERS = [..."SIMULAB"];

const HomeFooter = React.memo(function HomeFooter({ reducedMotion }) {
  const [wordmarkRef, wordmarkVisible] = useInViewOnce(0.25, reducedMotion);

  const [collageRef, collageVisible] = useInViewOnce(0.15, reducedMotion);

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
        <div ref={collageRef} className={`footer-studio ${collageVisible ? "is-visible" : ""}`}>
          <div className="footer-collage" aria-hidden="true">
            {CAREER_PHOTOS.map((photo, i) => <img key={photo.alt} src={photo.src} alt="" loading="lazy"
              draggable={false} style={{ "--i": i, "--offset": i - 3.5 }} />)}
          </div>
          <div className="footer-details">
          <div>
            <p style={colLabelStyle}>INFORMASI</p>
            <div style={colListStyle}>
              <span style={colLinkStyle}>Tanpa login</span>
              <span style={colLinkStyle}>Tanpa database</span>
              <span style={colLinkStyle}>Privasi CV</span>
            </div>
          </div>

          <div>
            <p style={colLabelStyle}>KONTAK</p>
            <div style={colListStyle}>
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
        </div>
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

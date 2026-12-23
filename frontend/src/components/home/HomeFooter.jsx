import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { FaInstagram, FaTiktok, FaGithub } from "react-icons/fa";
import { ROLES, FOOTER_ROLE_SLUGS } from "../../data/roles.js";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import Reveal from "./Reveal.jsx";
import CtaButton from "./CtaButton.jsx";

const WORDMARK_LETTERS = [..."SIMULAB"];

const MailIcon = React.memo(function MailIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7L12 13L21 7" />
    </svg>
  );
});

const HomeFooter = React.memo(function HomeFooter({ isMobile, reducedMotion, onAnchorClick }) {
  const [wordmarkRef, wordmarkVisible] = useInViewOnce(0.25, reducedMotion);

  const footerRoles = useMemo(
    () => ROLES.filter((r) => FOOTER_ROLE_SLUGS.includes(r.slug)),
    []
  );

  const contactItems = useMemo(
    () => [
      {
        label: "rafalrialdi71@gmail.com",
        href: isMobile
          ? "mailto:rafalrialdi71@gmail.com"
          : "https://mail.google.com/mail/?view=cm&fs=1&to=rafalrialdi71@gmail.com",
        icon: <MailIcon />,
        external: !isMobile,
      },
      {
        label: "@rafalsxc",
        href: "https://www.instagram.com/rafalsxc/",
        icon: <FaInstagram size={16} aria-hidden="true" />,
        external: true,
      },
      {
        label: "@rafalsxc",
        href: "https://www.tiktok.com/@rafalsxc",
        icon: <FaTiktok size={15} aria-hidden="true" />,
        external: true,
      },
      {
        label: "rafalrialdi",
        href: "https://github.com/rafalrialdi",
        icon: <FaGithub size={16} aria-hidden="true" />,
        external: true,
      },
    ],
    [isMobile]
  );

  return (
    <footer className="home-footer">
      <div className="home-container">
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

        {/* Description left + CTA right */}
        <div className="footer-mid">
          <Reveal delay={0} threshold={0.15} reducedMotion={reducedMotion}>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "clamp(1rem, 1.3vw, 1.125rem)",
                lineHeight: 1.55,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                maxWidth: "46ch",
              }}
            >
              Simulasi kerja berbasis AI. Tanpa login, tanpa database.
            </p>
          </Reveal>

          <Reveal delay={120} threshold={0.15} reducedMotion={reducedMotion}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: isMobile ? "flex-start" : "flex-end",
                gap: "10px",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "15px",
                  lineHeight: "22px",
                  color: "var(--text-tertiary)",
                }}
              >
                Siap mulai?
              </p>
              <CtaButton to="/pilih" />
            </div>
          </Reveal>
        </div>

        {/* 4 evenly distributed columns */}
        <div className="footer-cols">
          <div>
            <p style={colLabelStyle}>HALAMAN</p>
            <div style={colListStyle}>
              <a
                href="#tugas"
                className="link-underline"
                onClick={(e) => onAnchorClick(e, "#tugas")}
                style={colLinkStyle}
              >
                Tugas
              </a>
              <a
                href="#penilaian"
                className="link-underline"
                onClick={(e) => onAnchorClick(e, "#penilaian")}
                style={colLinkStyle}
              >
                Penilaian
              </a>
              <a
                href="#cara-kerja"
                className="link-underline"
                onClick={(e) => onAnchorClick(e, "#cara-kerja")}
                style={colLinkStyle}
              >
                Cara Kerja
              </a>
            </div>
          </div>

          <div>
            <p style={colLabelStyle}>ROLE</p>
            <div style={colListStyle}>
              {footerRoles.map((role) => (
                <Link
                  key={role.slug}
                  to={`/simulasi/${role.slug}`}
                  className="link-underline"
                  style={colLinkStyle}
                >
                  {role.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p style={colLabelStyle}>INFO</p>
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

        <p
          style={{
            marginTop: "clamp(2rem, 4vw, 3rem)",
            textAlign: isMobile ? "left" : "right",
            fontSize: "14px",
            lineHeight: "22px",
            color: "var(--text-tertiary)",
          }}
        >
          © SimuLab
        </p>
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

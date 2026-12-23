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
  const [wordmarkRef, wordmarkVisible] = useInViewOnce(0.3, reducedMotion);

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

  if (isMobile) {
    return (
      <footer
        style={{
          background: "var(--bg-default)",
          padding: "60px 20px 36px",
          overflow: "hidden",
        }}
      >
        <div
          ref={wordmarkRef}
          aria-label="SIMULAB"
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "28px",
          }}
        >
          {WORDMARK_LETTERS.map((ch, idx) => (
            <span key={idx} className="footer-wordmark-slot">
              <span
                className={`footer-wordmark-char ${wordmarkVisible ? "is-visible" : ""}`.trim()}
                style={{
                  fontSize: "clamp(3.6rem, 20vw, 6.2rem)",
                  lineHeight: 0.92,
                  letterSpacing: "-2px",
                  "--d": `${idx * 55}ms`,
                }}
              >
                {ch}
              </span>
            </span>
          ))}
        </div>

        <p style={{ fontSize: "16px", lineHeight: "24px", color: "#FFFFFF" }}>
          Simulasi kerja berbasis AI. Tanpa login, tanpa database.
        </p>

        <div style={{ marginTop: "24px" }}>
          <p style={{ fontSize: "14px", color: "var(--text-tertiary)", marginBottom: "10px" }}>
            Siap mulai?
          </p>
          <CtaButton to="/pilih" />
        </div>

        <div
          style={{
            marginTop: "36px",
            paddingTop: "28px",
            borderTop: "1px solid var(--divider)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "28px 16px",
          }}
        >
          <div>
            <p className="footer-col-label" style={colLabelStyle}>
              HALAMAN
            </p>
            <div style={colListStyle}>
              <a href="#tugas" onClick={(e) => onAnchorClick(e, "#tugas")} style={colLinkStyle}>
                Tugas
              </a>
              <a
                href="#penilaian"
                onClick={(e) => onAnchorClick(e, "#penilaian")}
                style={colLinkStyle}
              >
                Penilaian
              </a>
              <a
                href="#cara-kerja"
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
                <Link key={role.slug} to={`/simulasi/${role.slug}`} style={colLinkStyle}>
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
                  style={{
                    ...colLinkStyle,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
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
            marginTop: "32px",
            fontSize: "13px",
            color: "var(--text-tertiary)",
          }}
        >
          © SimuLab
        </p>
      </footer>
    );
  }

  return (
    <footer
      className="home-section"
      style={{
        "--design-h": "900px",
        background: "var(--bg-default)",
      }}
    >
      <div className="home-canvas">
        {/* Giant SIMULAB wordmark (Bebas Neue 440px, staggered rise + spring-pop hover) */}
        <div
          ref={wordmarkRef}
          aria-label="SIMULAB"
          style={{
            position: "absolute",
            left: 0,
            top: "50px",
            width: "1440px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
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

        {/* Left description */}
        <Reveal
          delay={0}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{ position: "absolute", left: "48px", top: "500px", width: "520px" }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "18px",
              lineHeight: "28px",
              letterSpacing: "-0.4px",
              color: "#FFFFFF",
            }}
          >
            Simulasi kerja berbasis AI. Tanpa login, tanpa database.
          </p>
        </Reveal>

        {/* Right CTA block (right edge aligned at 1392) */}
        <Reveal
          delay={120}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: "1032px",
            top: "496px",
            width: "360px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "10px",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "16px",
              lineHeight: "24px",
              letterSpacing: "-0.4px",
              color: "var(--text-tertiary)",
            }}
          >
            Siap mulai?
          </p>
          <CtaButton to="/pilih" />
        </Reveal>

        {/* Horizontal divider */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "48px",
            top: "640px",
            width: "1344px",
            height: "1px",
            background: "var(--divider)",
          }}
        />

        {/* 4 evenly spaced columns (x: 48, 380, 712, 1044 — pitch 332px) */}
        <div style={{ position: "absolute", left: "48px", top: "670px" }}>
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

        <div style={{ position: "absolute", left: "380px", top: "670px" }}>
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

        <div style={{ position: "absolute", left: "712px", top: "670px" }}>
          <p style={colLabelStyle}>INFO</p>
          <div style={colListStyle}>
            <span style={colLinkStyle}>Tanpa login</span>
            <span style={colLinkStyle}>Tanpa database</span>
            <span style={colLinkStyle}>Privasi CV</span>
          </div>
        </div>

        <div style={{ position: "absolute", left: "1044px", top: "670px" }}>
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
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <p
          style={{
            position: "absolute",
            left: "1000px",
            top: "850px",
            width: "392px",
            textAlign: "right",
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
  fontSize: "16px",
  fontWeight: 400,
  lineHeight: "24px",
  letterSpacing: "-0.4px",
  color: "var(--text-secondary)",
};

export default HomeFooter;

import React, { useState, useEffect, useRef, useMemo } from "react";
import { ABOUT_STAGES } from "../../data/roles.js";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import Reveal from "./Reveal.jsx";

const STATEMENT =
  "Kamu mengerjakan tugas khas sebuah pekerjaan, diwawancara HRD AI, lalu melihat persentase kecocokanmu dengan pekerjaan itu.";

const AboutPanelContent = React.memo(function AboutPanelContent() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        borderRadius: "25px",
        background: "var(--bg-paper)",
        border: "1px solid var(--border)",
        overflow: "hidden",
        padding: "clamp(1.5rem, 2.6vw, 2.25rem) clamp(1.25rem, 2.2vw, 2rem) clamp(1.5rem, 2.4vw, 2rem)",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 0 5px -1.5px rgba(0,0,0,0.3)",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(145deg, rgba(66,165,245,0.18) 0%, rgba(var(--canvas-rgb), 0) 75%)",
          pointerEvents: "none",
        }}
      />

      <p
        style={{
          position: "relative",
          fontFamily: "var(--font-body)",
          fontSize: "11px",
          fontWeight: 700,
          lineHeight: "16px",
          letterSpacing: "1.2px",
          color: "var(--text-tertiary)",
          marginBottom: "20px",
        }}
      >
        INDIKATOR TAHAP
      </p>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "10px" }}>
        {ABOUT_STAGES.map((stage) => (
          <div
            key={stage.num}
            style={{
              height: "48px",
              borderRadius: "10px",
              padding: "0 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: stage.active ? "var(--primary-soft)" : "transparent",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-num)",
                  fontSize: "13px",
                  fontWeight: 600,
                  background: stage.active ? "var(--primary)" : "transparent",
                  border: stage.active ? "none" : "1.5px solid var(--border)",
                  color: stage.active ? "var(--on-primary)" : "var(--text-secondary)",
                }}
              >
                {stage.num}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "16px",
                  fontWeight: 700,
                  lineHeight: "24px",
                  letterSpacing: "-0.4px",
                  color: "var(--text-primary)",
                }}
              >
                {stage.label}
              </span>
            </div>
            <span
              style={{
                fontFamily: "var(--font-num)",
                fontSize: "13px",
                fontWeight: 600,
                color: "var(--text-tertiary)",
              }}
            >
              {stage.weight}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: "28px",
          padding: "20px 22px",
          borderRadius: "10px",
          background: "var(--primary-soft)",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        <p style={{ fontSize: "13px", fontWeight: 600, lineHeight: "20px", color: "var(--primary-tint)" }}>
          Tugas 1: 20% · Tugas 2: 20% · Tugas 3: 20%
        </p>
        <p style={{ fontSize: "13px", fontWeight: 600, lineHeight: "20px", color: "var(--primary-tint)" }}>
          Tahap 4: 40% (CV 15% + Interview 25%)
        </p>
        <p
          style={{
            marginTop: "10px",
            fontSize: "12px",
            fontWeight: 700,
            lineHeight: "18px",
            letterSpacing: "0.8px",
            color: "var(--text-tertiary)",
          }}
        >
          Total 100%
        </p>
      </div>

      <p
        style={{
          position: "relative",
          marginTop: "20px",
          paddingBottom: "18px",
          fontSize: "14px",
          lineHeight: "22px",
          color: "var(--text-tertiary)",
        }}
      >
        Setiap tahap boleh dilewati.
      </p>
    </div>
  );
});

const AboutSection = React.memo(function AboutSection({ isTabletOrBelow, reducedMotion }) {
  const words = useMemo(() => STATEMENT.split(" "), []);
  const quoteRef = useRef(null);
  const [revealCount, setRevealCount] = useState(0);
  const [dividerRef, dividerVisible] = useInViewOnce(0.35, reducedMotion);
  const [panelRef, panelVisible] = useInViewOnce(0.2, reducedMotion);

  useEffect(() => {
    if (reducedMotion || isTabletOrBelow) return undefined;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = quoteRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const raw = (0.85 * vh - rect.top) / (0.85 * vh - 0.55 * vh + rect.height);
      const p = Math.max(0, Math.min(1, raw));
      setRevealCount(Math.ceil(p * words.length));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    rafId = window.requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [words.length, reducedMotion, isTabletOrBelow]);

  const effectiveRevealCount = reducedMotion || isTabletOrBelow ? words.length : revealCount;

  return (
    <section id="tentang" className="about-section">
      <div className="home-container about-grid">
        {/* Left copy column */}
        <div className="about-copy">
          <div className="about-quote-wrap">
            <svg
              className="about-quote-icon"
              viewBox="0 0 40 25"
              fill="var(--primary)"
              aria-hidden="true"
            >
              <path d="M0 25 V13 C0 6 4 1 11 0 L12 4 C8 5 6 8 6 11 H12 V25 Z M20 25 V13 C20 6 24 1 31 0 L32 4 C28 5 26 8 26 11 H32 V25 Z" />
            </svg>

            <p ref={quoteRef} className="about-statement">
              {words.map((word, idx) => (
                <span
                  key={idx}
                  style={{
                    color: idx < effectiveRevealCount ? "var(--text-primary)" : "rgba(var(--ink-rgb), 0.2)",
                    transition: "color 300ms ease",
                  }}
                >
                  {word}
                  {idx < words.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          </div>

          <Reveal delay={0} threshold={0.15} reducedMotion={reducedMotion}>
            <p className="about-paragraph">
              Tidak ada akun, tidak ada database. Seluruh jawaban, CV, dan transkrip hidup di
              halaman ini saja dan hilang saat kamu keluar.
            </p>
          </Reveal>

          <div
            ref={dividerRef}
            className={`about-divider ${dividerVisible ? "is-visible" : ""}`.trim()}
          />
        </div>

        {/* Right visual mock panel + floating score card */}
        <div className="about-panel-col">
          <div
            ref={panelRef}
            className={`about-panel-wrap ${panelVisible ? "is-visible" : ""}`.trim()}
          >
            <AboutPanelContent />
          </div>

          <Reveal delay={150} threshold={0.15} reducedMotion={reducedMotion}>
            <div className="about-score-chip">
              <p
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  lineHeight: "14px",
                  letterSpacing: "1.2px",
                  color: "var(--text-tertiary)",
                }}
              >
                SKOR KECOCOKAN
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "4px" }}>
                <span
                  style={{
                    fontFamily: "var(--font-num)",
                    fontSize: "38px",
                    fontWeight: 600,
                    lineHeight: 1.1,
                    letterSpacing: "-2px",
                    color: "var(--text-primary)",
                  }}
                >
                  78%
                </span>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      width: "100%",
                      height: "8px",
                      borderRadius: "4px",
                      background: "var(--divider)",
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ width: "78%", height: "100%", background: "var(--primary)" }} />
                  </div>
                  <p
                    style={{
                      marginTop: "6px",
                      fontSize: "11px",
                      lineHeight: "14px",
                      color: "var(--text-tertiary)",
                    }}
                  >
                    dari 100
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
});

export default AboutSection;

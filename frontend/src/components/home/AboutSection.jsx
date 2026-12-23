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
        height: "100%",
        borderRadius: "25px",
        background: "var(--bg-paper)",
        border: "1px solid var(--border)",
        overflow: "hidden",
        padding: "36px 32px 28px",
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
            "linear-gradient(145deg, rgba(66,165,245,0.18) 0%, rgba(18,18,18,0) 75%)",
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
          marginBottom: "22px",
        }}
      >
        INDIKATOR TAHAP
      </p>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "12px" }}>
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
                  color: stage.active ? "#121212" : "var(--text-secondary)",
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
                  color: "#FFFFFF",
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
          marginTop: "32px",
          padding: "24px",
          borderRadius: "10px",
          background: "var(--primary-soft)",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        <p style={{ fontSize: "13px", fontWeight: 600, lineHeight: "20px", color: "#90CAF9" }}>
          Tugas 1: 20% · Tugas 2: 20% · Tugas 3: 20%
        </p>
        <p style={{ fontSize: "13px", fontWeight: 600, lineHeight: "20px", color: "#90CAF9" }}>
          Tahap 4: 40% (CV 15% + Interview 25%)
        </p>
        <p
          style={{
            marginTop: "12px",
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
          marginTop: "24px",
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

const AboutSection = React.memo(function AboutSection({ isMobile, reducedMotion }) {
  const words = useMemo(() => STATEMENT.split(" "), []);
  const quoteRef = useRef(null);
  const [revealCount, setRevealCount] = useState(reducedMotion ? words.length : 0);
  const [dividerRef, dividerVisible] = useInViewOnce(0.5, reducedMotion);
  const [panelRef, panelVisible] = useInViewOnce(0.2, reducedMotion);

  useEffect(() => {
    if (reducedMotion || isMobile) return undefined;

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
  }, [words.length, reducedMotion, isMobile]);

  const effectiveRevealCount = reducedMotion || isMobile ? words.length : revealCount;

  if (isMobile) {
    return (
      <section
        id="tentang"
        style={{
          background: "var(--bg-default)",
          paddingBlock: "clamp(3rem, 10vw, 4.5rem)",
          paddingInline: "clamp(1rem, 5vw, 2rem)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "clamp(1.5rem, 6.8vw, 2.2rem)",
              fontWeight: 700,
              lineHeight: 1.3,
              letterSpacing: "-0.8px",
              color: "#FFFFFF",
              textIndent: "36px",
              position: "relative",
            }}
          >
            <svg
              width="28"
              height="18"
              viewBox="0 0 40 25"
              fill="#42A5F5"
              aria-hidden="true"
              style={{ position: "absolute", left: 0, top: "6px" }}
            >
              <path d="M0 25 V13 C0 6 4 1 11 0 L12 4 C8 5 6 8 6 11 H12 V25 Z M20 25 V13 C20 6 24 1 31 0 L32 4 C28 5 26 8 26 11 H32 V25 Z" />
            </svg>
            {STATEMENT}
          </p>

          <p style={{ fontSize: "15px", lineHeight: "24px", color: "var(--text-secondary)" }}>
            Tidak ada akun, tidak ada database. Seluruh jawaban, CV, dan transkrip hidup di halaman
            ini saja dan hilang saat kamu keluar.
          </p>

          <div style={{ width: "100%" }}>
            <AboutPanelContent />
          </div>

          <div
            style={{
              alignSelf: "flex-end",
              width: "240px",
              height: "96px",
              borderRadius: "16px",
              background: "var(--bg-default)",
              border: "1px solid var(--primary)",
              padding: "16px 20px",
              boxShadow: "0 12px 32px -8px rgba(0,0,0,0.5)",
            }}
          >
            <p
              style={{
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "1.2px",
                color: "var(--text-tertiary)",
              }}
            >
              SKOR KECOCOKAN
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "4px" }}>
              <span
                style={{
                  fontFamily: "var(--font-num)",
                  fontSize: "38px",
                  fontWeight: 600,
                  lineHeight: 1.1,
                  letterSpacing: "-2px",
                }}
              >
                78%
              </span>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    height: "8px",
                    borderRadius: "4px",
                    background: "var(--divider)",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ width: "78%", height: "100%", background: "var(--primary)" }} />
                </div>
                <p style={{ marginTop: "6px", fontSize: "11px", color: "var(--text-tertiary)" }}>
                  dari 100
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="tentang"
      className="home-section"
      style={{
        "--design-h": "900px",
        background: "var(--bg-default)",
      }}
    >
      <div className="home-canvas">
        {/* Quote SVG icon */}
        <svg
          width="40"
          height="25"
          viewBox="0 0 40 25"
          fill="#42A5F5"
          aria-hidden="true"
          style={{ position: "absolute", left: "48px", top: "148px" }}
        >
          <path d="M0 25 V13 C0 6 4 1 11 0 L12 4 C8 5 6 8 6 11 H12 V25 Z M20 25 V13 C20 6 24 1 31 0 L32 4 C28 5 26 8 26 11 H32 V25 Z" />
        </svg>

        {/* Scroll-linked word-by-word reveal statement */}
        <p
          ref={quoteRef}
          style={{
            position: "absolute",
            left: "48px",
            top: "138px",
            width: "805px",
            fontFamily: "var(--font-body)",
            fontSize: "54px",
            fontWeight: 700,
            lineHeight: "64px",
            letterSpacing: "-2px",
            textIndent: "67px",
          }}
        >
          {words.map((word, idx) => (
            <span
              key={idx}
              style={{
                color: idx < effectiveRevealCount ? "#FFFFFF" : "rgba(255,255,255,0.2)",
                transition: "color 300ms ease",
              }}
            >
              {word}
              {idx < words.length - 1 ? " " : ""}
            </span>
          ))}
        </p>

        {/* Privacy paragraph */}
        <Reveal
          delay={0}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{ position: "absolute", left: "48px", top: "528px", width: "845px" }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "18px",
              lineHeight: "28px",
              letterSpacing: "-0.4px",
              color: "var(--text-secondary)",
            }}
          >
            Tidak ada akun, tidak ada database. Seluruh jawaban, CV, dan transkrip hidup di halaman
            ini saja dan hilang saat kamu keluar.
          </p>
        </Reveal>

        {/* Divider line scaleX */}
        <div
          ref={dividerRef}
          className={`about-divider ${dividerVisible ? "is-visible" : ""}`.trim()}
          style={{
            position: "absolute",
            left: "48px",
            top: "632px",
            width: "845px",
            height: "1px",
            background: "var(--divider)",
          }}
        />

        {/* Right visual mock panel */}
        <div
          ref={panelRef}
          className={`about-panel-wrap ${panelVisible ? "is-visible" : ""}`.trim()}
          style={{
            position: "absolute",
            left: "933px",
            top: "128px",
            width: "459px",
            height: "643px",
          }}
        >
          <AboutPanelContent />
        </div>

        {/* Floating SKOR KECOCOKAN 78% card */}
        <Reveal
          delay={150}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: "1152px",
            top: "734px",
            width: "240px",
            height: "96px",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "16px",
              background: "var(--bg-default)",
              border: "1px solid var(--primary)",
              padding: "16px 20px",
              boxShadow: "0 12px 32px -8px rgba(0,0,0,0.5)",
            }}
          >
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
                  fontSize: "40px",
                  fontWeight: 600,
                  lineHeight: "46px",
                  letterSpacing: "-2px",
                  color: "#FFFFFF",
                }}
              >
                78%
              </span>
              <div style={{ width: "102px" }}>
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
    </section>
  );
});

export default AboutSection;

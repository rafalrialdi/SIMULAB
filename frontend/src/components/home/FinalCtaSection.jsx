import React, { useState, useEffect, useRef } from "react";
import { CTA_WEIGHTS } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";
import MockArt from "./MockArt.jsx";

const PARALLAX_PANELS = [
  {
    name: "Data Analyst",
    art: "chart",
    left: 48,
    top: 1020.3,
    w: 400,
    h: 250,
    artTop: 150,
    artH: 72,
    grad: "linear-gradient(135deg, rgba(66,165,245,0.25) 0%, rgba(18,18,18,0) 75%)",
    speed: 0.1,
  },
  {
    name: "Software Developer",
    art: "code",
    left: 992,
    top: -33.95,
    w: 400,
    h: 399.16,
    artTop: 220,
    artH: 140,
    grad: "linear-gradient(135deg, rgba(25,118,210,0.25) 0%, rgba(18,18,18,0) 75%)",
    speed: -0.08,
  },
  {
    name: "Project Manager",
    art: "gantt",
    left: 314,
    top: -189.44,
    w: 400,
    h: 354.63,
    artTop: 190,
    artH: 130,
    grad: "linear-gradient(135deg, rgba(129,199,132,0.25) 0%, rgba(18,18,18,0) 75%)",
    speed: 0.16,
  },
];

const FinalCtaSection = React.memo(function FinalCtaSection({ isMobile, reducedMotion }) {
  const sectionRef = useRef(null);
  const [shifts, setShifts] = useState([0, 0, 0]);

  useEffect(() => {
    if (isMobile || reducedMotion) return undefined;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const delta = rect.top + rect.height / 2 - vh / 2;
      setShifts(PARALLAX_PANELS.map((p) => -delta * p.speed));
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
  }, [isMobile, reducedMotion]);

  if (isMobile) {
    return (
      <section
        id="mulai"
        style={{
          position: "relative",
          background: "var(--bg-paper)",
          paddingBlock: "clamp(3.5rem, 12vw, 5rem)",
          paddingInline: "clamp(1rem, 5vw, 2rem)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "20px",
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
            <span className="status-dot-wrap" aria-hidden="true">
              <span className="status-dot-ping" />
              <span className="status-dot-core" />
            </span>
            <span style={{ fontSize: "15px", color: "#FFFFFF" }}>Tanpa login</span>
          </div>

          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2.6rem, 12vw, 3.8rem)",
              fontWeight: 400,
              lineHeight: 1.02,
              letterSpacing: "-1px",
            }}
          >
            COBA SATU ROLE,{" "}
            <span style={{ color: "var(--text-tertiary)" }}>LIHAT</span> KECOCOKANMU.
          </h2>

          <p style={{ fontSize: "15px", lineHeight: "24px", color: "var(--text-secondary)" }}>
            Delapan role, tiga tugas, satu interview. Semua di halaman ini.
          </p>

          <div
            style={{
              width: "100%",
              marginTop: "12px",
              borderRadius: "16px",
              background: "var(--bg-default)",
              border: "2px solid var(--primary)",
              padding: "24px",
              textAlign: "left",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <h3 style={{ fontSize: "24px", fontWeight: 700 }}>Mulai simulasi</h3>
              <span
                style={{
                  padding: "4px 10px",
                  borderRadius: "9999px",
                  background: "var(--primary-soft)",
                  border: "1px solid rgba(66,165,245,0.4)",
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.8px",
                  color: "#90CAF9",
                }}
              >
                GRATIS · TANPA AKUN
              </span>
            </div>
            <p style={{ marginTop: "6px", fontSize: "14px", color: "var(--text-tertiary)" }}>
              Isi tiga bagian ini, semuanya boleh dilewati.
            </p>

            <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
              {CTA_WEIGHTS.map((row) => (
                <div
                  key={row.label}
                  style={{
                    borderBottom: "1px solid var(--divider)",
                    paddingBottom: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "16px", fontWeight: 700 }}>{row.label}</span>
                    <span
                      style={{
                        fontFamily: "var(--font-num)",
                        fontSize: "16px",
                        fontWeight: 600,
                        color: "var(--primary)",
                      }}
                    >
                      {row.weight}
                    </span>
                  </div>
                  <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                    {row.note}
                  </span>
                </div>
              ))}
            </div>

            <p style={{ marginTop: "16px", fontSize: "12px", lineHeight: "18px", color: "var(--text-tertiary)" }}>
              CV tidak disimpan, tetapi teksnya diproses AI. Jangan kirim data yang tidak perlu.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="mulai"
      ref={sectionRef}
      className="home-section"
      style={{
        "--design-h": "1275px",
        background: "var(--bg-paper)",
      }}
    >
      <div className="home-canvas">
        {/* 3 Parallax background role panels */}
        {PARALLAX_PANELS.map((panel, idx) => (
          <div
            key={panel.name}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: `${panel.left}px`,
              top: `${panel.top}px`,
              width: `${panel.w}px`,
              height: `${panel.h}px`,
              borderRadius: "25px",
              background: "var(--bg-paper)",
              border: "1px solid var(--border)",
              overflow: "hidden",
              transform: `translate3d(0, ${shifts[idx] || 0}px, 0)`,
              willChange: "transform",
            }}
          >
            <div style={{ position: "absolute", inset: 0, background: panel.grad }} />
            <p
              style={{
                position: "relative",
                padding: "24px 28px 0",
                fontSize: "22px",
                fontWeight: 700,
                lineHeight: "28px",
                letterSpacing: "-0.4px",
                color: "#FFFFFF",
              }}
            >
              {panel.name}
            </p>
            <div
              style={{
                position: "absolute",
                left: "28px",
                right: "28px",
                top: `${panel.artTop}px`,
                height: `${panel.artH}px`,
              }}
            >
              <MockArt kind={panel.art} height={panel.artH} />
            </div>
          </div>
        ))}

        {/* Dark overlay #121212CC */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(18, 18, 18, 0.8)",
          }}
        />

        {/* Status: Tanpa login with ping dot */}
        <Reveal
          delay={0}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: 0,
            top: "260px",
            width: "1440px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <span className="status-dot-wrap" aria-hidden="true">
            <span className="status-dot-ping" />
            <span className="status-dot-core" />
          </span>
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "16px",
              lineHeight: "24px",
              letterSpacing: "-0.4px",
              color: "#FFFFFF",
            }}
          >
            Tanpa login
          </span>
        </Reveal>

        {/* Main CTA Title */}
        <Reveal
          delay={150}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: 0,
            top: "326px",
            width: "1440px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "112px",
              fontWeight: 400,
              lineHeight: "112px",
              letterSpacing: "-2px",
              color: "#FFFFFF",
            }}
          >
            COBA SATU ROLE,{" "}
            <span style={{ color: "var(--text-tertiary)" }}>LIHAT</span> KECOCOKANMU.
          </h2>
        </Reveal>

        {/* Subtitle */}
        <Reveal
          delay={250}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: 0,
            top: "470px",
            width: "1440px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "18px",
              lineHeight: "28px",
              letterSpacing: "-0.5px",
              color: "#FFFFFF",
            }}
          >
            Delapan role, tiga tugas, satu interview. Semua di halaman ini.
          </p>
        </Reveal>

        {/* Panel mulai (824 × 372 per sec-mulai.png) */}
        <Reveal
          delay={300}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: "308px",
            top: "545px",
            width: "824px",
            height: "372px",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "16px",
              background: "var(--bg-default)",
              border: "2px solid var(--primary)",
              padding: "36px 40px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h3
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "28px",
                    fontWeight: 700,
                    lineHeight: "34px",
                    letterSpacing: "-0.6px",
                    color: "#FFFFFF",
                  }}
                >
                  Mulai simulasi
                </h3>
                <p
                  style={{
                    marginTop: "4px",
                    fontSize: "15px",
                    lineHeight: "22px",
                    color: "var(--text-tertiary)",
                  }}
                >
                  Isi tiga bagian ini, semuanya boleh dilewati.
                </p>
              </div>
              <span
                style={{
                  padding: "5px 12px",
                  borderRadius: "9999px",
                  background: "var(--primary-soft)",
                  border: "1px solid rgba(66,165,245,0.4)",
                  fontSize: "11px",
                  fontWeight: 700,
                  lineHeight: "16px",
                  letterSpacing: "0.8px",
                  color: "#90CAF9",
                  whiteSpace: "nowrap",
                }}
              >
                GRATIS · TANPA AKUN
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              {CTA_WEIGHTS.map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "180px 60px 1fr",
                    gap: "20px",
                    alignItems: "center",
                    paddingBlock: "14px",
                    borderBottom: "1px solid var(--divider)",
                  }}
                >
                  <span style={{ fontSize: "18px", fontWeight: 700, color: "#FFFFFF" }}>
                    {row.label}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-num)",
                      fontSize: "18px",
                      fontWeight: 600,
                      color: "var(--primary)",
                      textAlign: "right",
                    }}
                  >
                    {row.weight}
                  </span>
                  <span style={{ fontSize: "15px", color: "var(--text-secondary)" }}>
                    {row.note}
                  </span>
                </div>
              ))}
            </div>

            <p style={{ fontSize: "14px", lineHeight: "22px", color: "var(--text-tertiary)" }}>
              CV tidak disimpan, tetapi teksnya diproses AI. Jangan kirim data yang tidak perlu.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
});

export default FinalCtaSection;

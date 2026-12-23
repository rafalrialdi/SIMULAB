import React, { useState, useEffect, useRef } from "react";
import { CTA_WEIGHTS } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";
import MockArt from "./MockArt.jsx";

const PARALLAX_PANELS = [
  {
    name: "Data Analyst",
    art: "chart",
    pos: { left: "3%", bottom: "4%" },
    w: "clamp(220px, 26vw, 380px)",
    h: 240,
    artH: 72,
    grad: "linear-gradient(135deg, rgba(66,165,245,0.25) 0%, rgba(18,18,18,0) 75%)",
    speed: 0.1,
  },
  {
    name: "Software Developer",
    art: "code",
    pos: { right: "3%", top: "-3%" },
    w: "clamp(240px, 27vw, 390px)",
    h: 360,
    artH: 130,
    grad: "linear-gradient(135deg, rgba(25,118,210,0.25) 0%, rgba(18,18,18,0) 75%)",
    speed: -0.08,
  },
  {
    name: "Project Manager",
    art: "gantt",
    pos: { left: "22%", top: "-12%" },
    w: "clamp(240px, 27vw, 390px)",
    h: 320,
    artH: 118,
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

  return (
    <section id="mulai" ref={sectionRef} className="final-cta-section">
      {/* 3 Parallax background role panels (hidden on small mobile to stay clean) */}
      {!isMobile &&
        PARALLAX_PANELS.map((panel, idx) => (
          <div
            key={panel.name}
            aria-hidden="true"
            style={{
              position: "absolute",
              ...panel.pos,
              width: panel.w,
              height: `${panel.h}px`,
              borderRadius: "25px",
              background: "var(--bg-paper)",
              border: "1px solid var(--border)",
              overflow: "hidden",
              padding: "24px 26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `translate3d(0, ${reducedMotion ? 0 : shifts[idx] || 0}px, 0)`,
              willChange: "transform",
              pointerEvents: "none",
            }}
          >
            <div style={{ position: "absolute", inset: 0, background: panel.grad }} />
            <p
              style={{
                position: "relative",
                fontSize: "20px",
                fontWeight: 700,
                lineHeight: "26px",
                letterSpacing: "-0.4px",
                color: "#FFFFFF",
              }}
            >
              {panel.name}
            </p>
            <div style={{ position: "relative" }}>
              <MockArt kind={panel.art} height={panel.artH} />
            </div>
          </div>
        ))}

      <div className="final-cta-overlay" aria-hidden="true" />

      <div className="home-container final-cta-content">
        <Reveal delay={0} threshold={0.15} reducedMotion={reducedMotion}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
            <span className="status-dot-wrap" aria-hidden="true">
              <span className="status-dot-ping" />
              <span className="status-dot-core" />
            </span>
            <span style={{ fontSize: "16px", lineHeight: "24px", color: "#FFFFFF" }}>
              Tanpa login
            </span>
          </div>
        </Reveal>

        <Reveal delay={140} threshold={0.15} reducedMotion={reducedMotion}>
          <h2
            className="section-heading"
            style={{
              marginTop: "clamp(1.25rem, 2.5vw, 2rem)",
              fontSize: "clamp(2.6rem, 7.2vw, 6.8rem)",
            }}
          >
            COBA SATU ROLE,{" "}
            <span style={{ color: "var(--text-tertiary)" }}>LIHAT</span> KECOCOKANMU.
          </h2>
        </Reveal>

        <Reveal delay={220} threshold={0.15} reducedMotion={reducedMotion}>
          <p
            style={{
              marginTop: "clamp(0.85rem, 1.8vw, 1.25rem)",
              fontSize: "clamp(0.95rem, 1.25vw, 1.125rem)",
              lineHeight: 1.55,
              color: "var(--text-secondary)",
            }}
          >
            Delapan role, tiga tugas, satu interview. Semua di halaman ini.
          </p>
        </Reveal>

        <Reveal
          delay={280}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{ width: "100%", display: "flex", justifyContent: "center" }}
        >
          <div className="final-cta-panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div>
                <h3
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "clamp(1.4rem, 2vw, 1.75rem)",
                    fontWeight: 700,
                    lineHeight: 1.2,
                    letterSpacing: "-0.02em",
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

            <div style={{ marginTop: "20px", display: "flex", flexDirection: "column" }}>
              {CTA_WEIGHTS.map((row) => (
                <div key={row.label} className="final-cta-row">
                  <span style={{ fontSize: "17px", fontWeight: 700, color: "#FFFFFF" }}>
                    {row.label}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-num)",
                      fontSize: "17px",
                      fontWeight: 600,
                      color: "var(--primary)",
                      textAlign: "right",
                    }}
                  >
                    {row.weight}
                  </span>
                  <span
                    className="final-cta-row-note"
                    style={{ fontSize: "15px", color: "var(--text-secondary)" }}
                  >
                    {row.note}
                  </span>
                </div>
              ))}
            </div>

            <p
              style={{
                marginTop: "18px",
                fontSize: "14px",
                lineHeight: "22px",
                color: "var(--text-tertiary)",
              }}
            >
              CV tidak disimpan, tetapi teksnya diproses AI. Jangan kirim data yang tidak perlu.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
});

export default FinalCtaSection;

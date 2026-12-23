import React, { useState, useCallback } from "react";
import { SCORING_ROWS } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";
import MockArt from "./MockArt.jsx";

const PreviewPanel = React.memo(function PreviewPanel({ kind, taskLabel }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "10px",
        background: "var(--bg-default)",
        border: "1px solid var(--border)",
        padding: "14px 16px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {kind === "Soal" && (
        <>
          <div>
            <p
              style={{
                fontSize: "10px",
                fontWeight: 700,
                lineHeight: "14px",
                letterSpacing: "1px",
                color: "var(--text-tertiary)",
              }}
            >
              SOAL
            </p>
            <p
              style={{
                marginTop: "2px",
                fontSize: "13px",
                fontWeight: 700,
                lineHeight: "18px",
                color: "#FFFFFF",
              }}
            >
              {taskLabel}
            </p>
            <div style={{ marginTop: "8px" }}>
              <MockArt kind="text" height={58} />
            </div>
          </div>
          <div
            style={{
              height: "22px",
              borderRadius: "6px",
              background: "var(--primary-soft)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              fontWeight: 700,
              color: "var(--primary)",
            }}
          >
            Jawab
          </div>
        </>
      )}

      {kind === "Rubrik" && (
        <>
          <p
            style={{
              fontSize: "10px",
              fontWeight: 700,
              lineHeight: "14px",
              letterSpacing: "1px",
              color: "var(--text-tertiary)",
            }}
          >
            RUBRIK
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[
              { label: "Ketepatan", score: "5", pct: "82%" },
              { label: "Kedalaman", score: "4", pct: "68%" },
              { label: "Struktur", score: "4", pct: "58%" },
            ].map((row) => (
              <div key={row.label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "4px",
                  }}
                >
                  <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                    {row.label}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-num)",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--primary)",
                    }}
                  >
                    {row.score}
                  </span>
                </div>
                <div
                  style={{
                    height: "5px",
                    borderRadius: "3px",
                    background: "var(--divider)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: row.pct,
                      height: "100%",
                      borderRadius: "3px",
                      background: "var(--primary)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {kind === "CV" && (
        <>
          <div>
            <p
              style={{
                fontSize: "10px",
                fontWeight: 700,
                lineHeight: "14px",
                letterSpacing: "1px",
                color: "var(--text-tertiary)",
              }}
            >
              CV
            </p>
            <p style={{ marginTop: "2px", fontSize: "13px", fontWeight: 700, color: "#FFFFFF" }}>
              Nama Kandidat
            </p>
            <p style={{ fontSize: "11px", color: "var(--text-tertiary)" }}>Pengalaman · Skill</p>
            <div style={{ marginTop: "8px" }}>
              <MockArt kind="text" height={40} />
            </div>
          </div>
          <div
            style={{
              height: "22px",
              borderRadius: "6px",
              background: "var(--primary-soft)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              fontWeight: 700,
              color: "var(--primary)",
            }}
          >
            Analisis CV
          </div>
        </>
      )}

      {kind === "Chat HRD" && (
        <>
          <p
            style={{
              fontSize: "10px",
              fontWeight: 700,
              lineHeight: "14px",
              letterSpacing: "1px",
              color: "var(--text-tertiary)",
            }}
          >
            CHAT HRD
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div
              style={{
                alignSelf: "flex-start",
                maxWidth: "80%",
                padding: "6px 8px",
                borderRadius: "8px",
                background: "var(--divider)",
                fontSize: "9.5px",
                lineHeight: "12px",
                color: "var(--text-secondary)",
              }}
            >
              Ceritakan proyek terbesarmu.
            </div>
            <div
              style={{
                alignSelf: "flex-end",
                maxWidth: "80%",
                padding: "6px 8px",
                borderRadius: "8px",
                background: "var(--primary)",
                fontSize: "9.5px",
                fontWeight: 600,
                lineHeight: "12px",
                color: "#0B1B2B",
              }}
            >
              Saya memimpin migrasi data.
            </div>
          </div>
          <div
            style={{
              height: "24px",
              borderRadius: "6px",
              border: "1px solid var(--border)",
              padding: "0 8px",
              display: "flex",
              alignItems: "center",
              fontSize: "10px",
              color: "var(--text-tertiary)",
            }}
          >
            Tulis jawaban…
          </div>
        </>
      )}
    </div>
  );
});

const ScoringSection = React.memo(function ScoringSection({ isMobile, reducedMotion }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const handleSelect = useCallback((idx) => {
    setActiveIdx(idx);
  }, []);

  if (isMobile) {
    return (
      <section
        id="penilaian"
        style={{
          background: "var(--bg-paper)",
          paddingBlock: "clamp(3rem, 10vw, 4.5rem)",
          paddingInline: "clamp(1rem, 5vw, 2rem)",
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.8rem, 13vw, 4rem)",
            fontWeight: 400,
            lineHeight: 1.05,
            letterSpacing: "-1px",
            marginBottom: "28px",
          }}
        >
          <span style={{ color: "var(--text-tertiary)" }}>YANG </span>
          <span style={{ color: "#FFFFFF" }}>DINILAI</span>
        </h2>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {SCORING_ROWS.map((row, idx) => {
            const isOpen = activeIdx === idx;
            return (
              <div
                key={row.no}
                style={{
                  borderBottom: "1px solid var(--border)",
                  background: isOpen ? "var(--primary)" : "transparent",
                  borderRadius: isOpen ? "12px" : "0",
                  padding: isOpen ? "20px 18px" : "18px 0",
                  transition: "background-color 300ms ease, padding 300ms ease",
                  marginBottom: isOpen ? "8px" : "0",
                }}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(idx)}
                  aria-expanded={isOpen}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: 0,
                    padding: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    textAlign: "left",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "38px",
                        lineHeight: "42px",
                        color: isOpen ? "#121212" : "#FFFFFF",
                      }}
                    >
                      {row.name}
                    </div>
                    {!isOpen && (
                      <p style={{ fontSize: "13px", color: "var(--text-tertiary)", marginTop: "2px" }}>
                        {row.note}
                      </p>
                    )}
                  </div>
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: "9999px",
                      background: isOpen ? "rgba(18,18,18,0.16)" : "var(--primary-soft)",
                      color: isOpen ? "#121212" : "var(--primary)",
                      fontFamily: "var(--font-num)",
                      fontSize: "14px",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {row.weight}
                  </span>
                </button>

                <div className={`mobile-accordion-body ${isOpen ? "is-open" : ""}`.trim()}>
                  <div className="mobile-accordion-inner">
                    <p style={{ fontSize: "13px", color: "#121212CC", marginTop: "8px" }}>
                      {row.note}
                    </p>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "10px",
                        marginTop: "14px",
                        height: "150px",
                      }}
                    >
                      <PreviewPanel kind={row.leftKind} taskLabel={row.taskLabel} />
                      <PreviewPanel kind={row.rightKind} taskLabel={row.taskLabel} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      id="penilaian"
      className="home-section"
      style={{
        "--design-h": "1378px",
        background: "var(--bg-paper)",
      }}
    >
      <div className="home-canvas">
        <Reveal
          delay={0}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{ position: "absolute", left: "48px", top: "160px" }}
        >
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "112px",
              fontWeight: 400,
              lineHeight: "112px",
              letterSpacing: "-2px",
            }}
          >
            <span style={{ color: "var(--text-tertiary)" }}>YANG </span>
            <span style={{ color: "#FFFFFF" }}>DINILAI</span>
          </h2>
        </Reveal>

        <div
          style={{
            position: "absolute",
            left: "48px",
            top: "384px",
            width: "1344px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {SCORING_ROWS.map((row, idx) => {
            const isActive = activeIdx === idx;
            return (
              <Reveal
                key={row.no}
                delay={idx * 90}
                threshold={0.15}
                reducedMotion={reducedMotion}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  className={`score-row ${isActive ? "is-active" : ""}`.trim()}
                  onMouseEnter={() => handleSelect(idx)}
                  onFocus={() => handleSelect(idx)}
                  onClick={() => handleSelect(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelect(idx);
                    }
                  }}
                >
                  {/* Active blue panel scaling from bottom */}
                  <div className="score-row-bg" aria-hidden="true" />

                  {/* Active big weight */}
                  <span className="score-row-weight">{row.weight}</span>

                  {/* Title sliding right on active */}
                  <span className="score-row-name">{row.name}</span>

                  {/* Inactive note + pills */}
                  <div className="score-row-meta">
                    <span
                      style={{
                        position: "absolute",
                        left: "24px",
                        top: "156px",
                        fontFamily: "var(--font-body)",
                        fontSize: "14px",
                        lineHeight: "20px",
                        color: "var(--text-tertiary)",
                      }}
                    >
                      {row.note}
                    </span>

                    <span
                      style={{
                        position: "absolute",
                        left: `${1320 - 118 - 14 - 120}px`,
                        top: "84px",
                        height: "36px",
                        padding: "0 16px",
                        borderRadius: "9999px",
                        border: "1px solid var(--border)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        fontWeight: 600,
                        letterSpacing: "0.6px",
                        color: "var(--text-secondary)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      LIHAT RUBRIK
                    </span>

                    <span
                      style={{
                        position: "absolute",
                        left: `${1320 - 118}px`,
                        top: "84px",
                        width: "118px",
                        height: "36px",
                        borderRadius: "9999px",
                        background: "var(--primary-soft)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "var(--font-num)",
                        fontSize: "14px",
                        fontWeight: 700,
                        color: "var(--primary)",
                      }}
                    >
                      {row.weight}
                    </span>
                  </div>

                  {/* Staggered preview panels on active */}
                  <div className="score-preview-left">
                    <PreviewPanel kind={row.leftKind} taskLabel={row.taskLabel} />
                  </div>
                  <div className="score-preview-right">
                    <PreviewPanel kind={row.rightKind} taskLabel={row.taskLabel} />
                  </div>

                  <div className="score-row-divider" aria-hidden="true" />
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
});

export default ScoringSection;

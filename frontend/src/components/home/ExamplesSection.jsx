import React, { useState, useMemo } from "react";
import { ROLES } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";
import MockArt from "./MockArt.jsx";

const ExampleCard = React.memo(function ExampleCard({ role }) {
  return (
    <figure className="example-card">
      <div className="example-card-grad" aria-hidden="true" />
      <div className="example-card-inner">
        <span className="example-card-index">{role.index}</span>

        <span className="example-card-tag">{role.taskCategory}</span>

        <div className="example-card-art">
          <MockArt kind={role.taskArt} height={96} />
        </div>

        <p className="example-card-text">{role.taskExample}</p>

        {/* Mock JAWABANMU box (3 lines matching FigCraft 6761) */}
        <div className="example-card-answer">
          <p className="example-card-answer-label">JAWABANMU</p>
          <div className="example-card-answer-lines" aria-hidden="true">
            <span style={{ width: "100%", background: "var(--primary)" }} />
            <span style={{ width: "86%" }} />
            <span style={{ width: "62%" }} />
          </div>
        </div>

        {/* Single Lewati pill aligned left per FigCraft 6771 */}
        <div className="example-card-actions">
          <span className="example-card-skip">Lewati</span>
        </div>

        {/* Caption footer */}
        <figcaption className="example-card-caption">
          <p className="example-card-role">{role.name}</p>
          <p className="example-card-sub">Contoh tugas · tahap 1–3</p>
        </figcaption>
      </div>
    </figure>
  );
});

const ExamplesSection = React.memo(function ExamplesSection({ isMobile, reducedMotion }) {
  // Exact 3 example task cards matching FigCraft Frame 6136 (Viewport id: 6738)
  const exampleRoles = useMemo(() => ROLES.slice(0, 3), []);
  const [mobileIdx, setMobileIdx] = useState(0);

  if (isMobile) {
    const activeRole = exampleRoles[mobileIdx];
    return (
      <section id="tugas" className="examples-section">
        <div className="home-container">
          <h2 className="section-heading">
            <span style={{ color: "var(--text-tertiary)" }}>CONTOH </span>
            <span style={{ color: "var(--text-primary)" }}>TUGAS</span>
          </h2>

          <div style={{ marginTop: "24px" }}>
            <ExampleCard role={activeRole} />
          </div>

          <div
            style={{
              marginTop: "18px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {exampleRoles.map((role, idx) => {
              const active = idx === mobileIdx;
              return (
                <button
                  key={role.slug}
                  type="button"
                  aria-label={`Lihat contoh tugas ${role.name}`}
                  onClick={() => setMobileIdx(idx)}
                  style={{
                    width: active ? "24px" : "8px",
                    height: "8px",
                    padding: 0,
                    border: 0,
                    borderRadius: "9999px",
                    background: active ? "var(--primary)" : "rgba(var(--ink-rgb), 0.2)",
                    transition: "all 500ms var(--ease-expo-out)",
                  }}
                />
              );
            })}
          </div>

          <p className="examples-hint">beberapa contoh tugas yang bakal HRD AI kasih</p>
        </div>
      </section>
    );
  }

  return (
    <section id="tugas" className="examples-section">
      <div className="home-container">
        <Reveal delay={0} threshold={0.15} reducedMotion={reducedMotion}>
          <h2 className="section-heading">
            <span style={{ color: "var(--text-tertiary)" }}>CONTOH </span>
            <span style={{ color: "var(--text-primary)" }}>TUGAS</span>
          </h2>
        </Reveal>

        <div className="examples-grid">
          {exampleRoles.map((role, idx) => (
            <Reveal
              key={role.slug}
              delay={100 + idx * 100}
              threshold={0.1}
              reducedMotion={reducedMotion}
            >
              <ExampleCard role={role} />
            </Reveal>
          ))}
        </div>

        <p className="examples-hint">beberapa contoh tugas yang bakal HRD AI kasih</p>
      </div>
    </section>
  );
});

export default ExamplesSection;

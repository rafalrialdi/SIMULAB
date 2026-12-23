import React, { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { ROLES } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";
import MockArt from "./MockArt.jsx";

const CARD_GAP = 24;

const ExampleCard = React.memo(function ExampleCard({ role, isMobile = false }) {
  return (
    <figure
      className="example-card"
      style={
        isMobile
          ? {
              flex: "0 0 100%",
              width: "100%",
              minHeight: "560px",
            }
          : undefined
      }
    >
      <div className="example-card-grad" aria-hidden="true" />
      <div className="example-card-inner">
        <span
          style={{
            display: "block",
            fontFamily: "var(--font-display)",
            fontSize: "clamp(4rem, 6.2vw, 5.75rem)",
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
            color: "rgba(255,255,255,0.2)",
          }}
        >
          {role.index}
        </span>

        <span
          style={{
            alignSelf: "flex-start",
            display: "inline-flex",
            marginTop: "12px",
            padding: "6px 14px",
            borderRadius: "9999px",
            border: "1px solid var(--border)",
            fontSize: "11px",
            fontWeight: 600,
            lineHeight: "16px",
            letterSpacing: "0.6px",
            color: "#FFFFFF",
          }}
        >
          {role.taskCategory}
        </span>

        <div style={{ marginTop: "20px", height: "clamp(96px, 9vw, 128px)" }}>
          <MockArt kind={role.taskArt} height={110} />
        </div>

        <p
          style={{
            marginTop: "22px",
            fontFamily: "var(--font-body)",
            fontSize: "clamp(1.1rem, 1.45vw, 1.35rem)",
            fontWeight: 500,
            lineHeight: 1.38,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
          }}
        >
          {role.taskExample}
        </p>

        {/* Mock JAWABANMU box */}
        <div
          style={{
            marginTop: "20px",
            padding: "12px 16px",
            borderRadius: "10px",
            border: "1px solid var(--border)",
            background: "rgba(255,255,255,0.06)",
          }}
        >
          <p
            style={{
              fontSize: "10px",
              fontWeight: 700,
              lineHeight: "14px",
              letterSpacing: "1px",
              color: "var(--text-tertiary)",
              marginBottom: "8px",
            }}
          >
            JAWABANMU
          </p>
          <MockArt kind="text" height={24} />
        </div>

        {/* Single Lewati pill aligned left per FigCraft 6136 */}
        <div style={{ marginTop: "14px" }}>
          <span
            style={{
              display: "inline-flex",
              padding: "6px 16px",
              borderRadius: "9999px",
              border: "1px solid var(--border)",
              background: "rgba(255,255,255,0.06)",
              fontSize: "12px",
              fontWeight: 600,
              lineHeight: "18px",
              letterSpacing: "0.4px",
              color: "var(--text-secondary)",
            }}
          >
            Lewati
          </span>
        </div>

        {/* Caption pushed cleanly to bottom via marginTop: auto */}
        <figcaption
          style={{
            marginTop: "auto",
            paddingTop: "18px",
            borderTop: "1px solid rgba(255,255,255,0.35)",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "16px",
              fontWeight: 700,
              lineHeight: "24px",
              letterSpacing: "-0.4px",
              color: "#FFFFFF",
            }}
          >
            {role.name}
          </p>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "14px",
              lineHeight: "22px",
              color: "rgba(255,255,255,0.8)",
            }}
          >
            Contoh tugas · tahap 1–3
          </p>
        </figcaption>
      </div>
    </figure>
  );
});

const ExamplesSection = React.memo(function ExamplesSection({ isMobile, reducedMotion }) {
  const tripleRoles = useMemo(() => [...ROLES, ...ROLES, ...ROLES], []);

  const trackRef = useRef(null);
  const setWidthRef = useRef(ROLES.length * 448);
  const offsetRef = useRef(-ROLES.length * 448);
  const dragRef = useRef(null);
  const momentumRef = useRef(0);

  const [offset, setOffset] = useState(-ROLES.length * 448);
  const [dragging, setDragging] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(0);

  const wrap = useCallback((x) => {
    const sw = Math.max(1, setWidthRef.current);
    return (((x % sw) + sw) % sw) - sw;
  }, []);

  const applyOffset = useCallback(
    (next) => {
      const wrapped = wrap(next);
      offsetRef.current = wrapped;
      setOffset(wrapped);
    },
    [wrap]
  );

  useEffect(() => {
    if (isMobile) return undefined;
    const tr = trackRef.current;
    if (!tr) return undefined;

    const measure = () => {
      const firstCard = tr.querySelector(".example-card");
      if (!firstCard) return;
      const step = firstCard.getBoundingClientRect().width + CARD_GAP;
      const nextSetWidth = ROLES.length * step;
      if (Math.abs(nextSetWidth - setWidthRef.current) > 2) {
        setWidthRef.current = nextSetWidth;
        applyOffset(-nextSetWidth);
      }
    };

    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(tr);
    return () => {
      if (ro) ro.disconnect();
    };
  }, [isMobile, applyOffset]);

  useEffect(() => {
    return () => {
      if (momentumRef.current) window.cancelAnimationFrame(momentumRef.current);
    };
  }, []);

  const handlePointerDown = useCallback(
    (e) => {
      if (reducedMotion || isMobile) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (momentumRef.current) {
        window.cancelAnimationFrame(momentumRef.current);
        momentumRef.current = 0;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      const now = performance.now();
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startOffset: offsetRef.current,
        samples: [{ x: e.clientX, t: now }],
      };
      setDragging(true);
    },
    [reducedMotion, isMobile]
  );

  const handlePointerMove = useCallback(
    (e) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      const dx = e.clientX - d.startX;
      applyOffset(d.startOffset + dx);

      const now = performance.now();
      d.samples.push({ x: e.clientX, t: now });
      const cutoff = now - 100;
      while (d.samples.length > 1 && d.samples[0].t < cutoff) {
        d.samples.shift();
      }
    },
    [applyOffset]
  );

  const handlePointerUp = useCallback(
    (e) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      dragRef.current = null;
      setDragging(false);

      const samples = d.samples;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = Math.max(16, last.t - first.t);
      const velocity = (last.x - first.x) / dt;

      if (Math.abs(velocity) < 0.05) return;

      const startPos = offsetRef.current;
      const travel = 420 * velocity;
      const duration = Math.max(500, Math.min(1400, 700 * Math.abs(velocity)));
      const startTime = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        applyOffset(startPos + travel * eased);
        if (t < 1) {
          momentumRef.current = window.requestAnimationFrame(tick);
        } else {
          momentumRef.current = 0;
        }
      };

      momentumRef.current = window.requestAnimationFrame(tick);
    },
    [applyOffset]
  );

  if (isMobile) {
    const activeRole = ROLES[mobileIdx];
    return (
      <section id="tugas" className="examples-section">
        <div className="home-container">
          <h2 className="section-heading">
            <span style={{ color: "var(--text-tertiary)" }}>CONTOH </span>
            <span style={{ color: "#FFFFFF" }}>TUGAS</span>
          </h2>

          <div style={{ marginTop: "28px" }}>
            <ExampleCard role={activeRole} isMobile />
          </div>

          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {ROLES.map((role, idx) => {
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
                    background: active ? "var(--primary)" : "rgba(255,255,255,0.2)",
                    transition: "all 500ms var(--ease-expo-out)",
                  }}
                />
              );
            })}
          </div>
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
            <span style={{ color: "#FFFFFF" }}>TUGAS</span>
          </h2>
        </Reveal>

        <Reveal delay={120} threshold={0.1} reducedMotion={reducedMotion}>
          <div className="examples-viewport">
            <div
              ref={trackRef}
              className={`examples-track ${dragging ? "is-dragging" : ""}`.trim()}
              style={{ transform: `translate3d(${offset}px, 0, 0)` }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              {tripleRoles.map((role, idx) => (
                <ExampleCard key={`${role.slug}-${idx}`} role={role} />
              ))}
            </div>
          </div>
        </Reveal>

        <p
          style={{
            marginTop: "28px",
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: "22px",
            letterSpacing: "0.2px",
            color: "var(--text-tertiary)",
          }}
        >
          8 contoh tugas, satu per role — geser kartu untuk melihat semua →
        </p>
      </div>
    </section>
  );
});

export default ExamplesSection;

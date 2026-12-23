import React, { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { ROLES } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";
import MockArt from "./MockArt.jsx";

const CARD_W = 432;
const CARD_GAP = 24;
const CARD_STEP = CARD_W + CARD_GAP; // 456
const SET_WIDTH = ROLES.length * CARD_STEP; // 3648

const wrapOffset = (x) => (((x % SET_WIDTH) + SET_WIDTH) % SET_WIDTH) - SET_WIDTH;

const ExampleCard = React.memo(function ExampleCard({ role, isMobile = false }) {
  return (
    <figure
      className="example-card"
      style={
        isMobile
          ? {
              flex: "0 0 100%",
              width: "100%",
              height: "600px",
            }
          : undefined
      }
    >
      <div className="example-card-grad" aria-hidden="true" />
      <div className="example-card-inner" style={{ padding: isMobile ? "32px 26px" : "44px 50px" }}>
        <span
          style={{
            display: "block",
            fontFamily: "var(--font-display)",
            fontSize: isMobile ? "72px" : "96px",
            lineHeight: 1,
            letterSpacing: "-2px",
            color: "rgba(255,255,255,0.2)",
          }}
        >
          {role.index}
        </span>

        <span
          style={{
            display: "inline-flex",
            marginTop: "14px",
            padding: "6px 14px",
            borderRadius: "9999px",
            border: "1px solid var(--border)",
            fontSize: "12px",
            fontWeight: 600,
            lineHeight: "18px",
            letterSpacing: "0.6px",
            color: "#FFFFFF",
          }}
        >
          {role.taskCategory}
        </span>

        <div style={{ marginTop: "24px", height: isMobile ? "104px" : "132px" }}>
          <MockArt kind={role.taskArt} height={isMobile ? 104 : 132} />
        </div>

        <p
          style={{
            marginTop: "26px",
            fontFamily: "var(--font-body)",
            fontSize: isMobile ? "19px" : "22px",
            fontWeight: 500,
            lineHeight: isMobile ? "26px" : "30px",
            letterSpacing: "-0.5px",
            color: "#FFFFFF",
            minHeight: isMobile ? "56px" : "64px",
          }}
        >
          {role.taskExample}
        </p>

        {/* Mock JAWABANMU box */}
        <div
          style={{
            marginTop: "22px",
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
          <MockArt kind="text" height={26} />
        </div>

        {/* Single Lewati pill (aligned left per sec-contoh-tugas.png) */}
        <div style={{ marginTop: "16px" }}>
          <span
            style={{
              display: "inline-flex",
              padding: "7px 16px",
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

        {/* Caption footer */}
        <figcaption
          style={{
            position: "absolute",
            left: isMobile ? "26px" : "50px",
            right: isMobile ? "26px" : "50px",
            bottom: isMobile ? "28px" : "40px",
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

const ExamplesSection = React.memo(function ExamplesSection({ k, isMobile, reducedMotion }) {
  // 3 copies of 8 role cards for seamless infinite wrap
  const tripleRoles = useMemo(() => [...ROLES, ...ROLES, ...ROLES], []);

  const [offset, setOffset] = useState(-SET_WIDTH);
  const [dragging, setDragging] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(0);

  const offsetRef = useRef(-SET_WIDTH);
  const dragRef = useRef(null);
  const momentumRef = useRef(0);

  const applyOffset = useCallback((next) => {
    const wrapped = wrapOffset(next);
    offsetRef.current = wrapped;
    setOffset(wrapped);
  }, []);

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
      const scaleFactor = Math.max(0.25, k);
      const dx = (e.clientX - d.startX) / scaleFactor;
      applyOffset(d.startOffset + dx);

      const now = performance.now();
      d.samples.push({ x: e.clientX, t: now });
      const cutoff = now - 100;
      while (d.samples.length > 1 && d.samples[0].t < cutoff) {
        d.samples.shift();
      }
    },
    [k, applyOffset]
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
      const scaleFactor = Math.max(0.25, k);
      const velocity = (last.x - first.x) / scaleFactor / dt; // px/ms

      if (Math.abs(velocity) < 0.05) return;

      const startPos = offsetRef.current;
      const travel = 420 * velocity;
      const duration = Math.max(500, Math.min(1400, 700 * Math.abs(velocity)));
      const startTime = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        // easeOutQuart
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
    [k, applyOffset]
  );

  if (isMobile) {
    const activeRole = ROLES[mobileIdx];
    return (
      <section
        id="tugas"
        style={{
          background: "var(--bg-default)",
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
          <span style={{ color: "var(--text-tertiary)" }}>CONTOH </span>
          <span style={{ color: "#FFFFFF" }}>TUGAS</span>
        </h2>

        <ExampleCard role={activeRole} isMobile />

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
      </section>
    );
  }

  return (
    <section
      id="tugas"
      className="home-section"
      style={{
        "--design-h": "1243px",
        background: "var(--bg-default)",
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
            <span style={{ color: "var(--text-tertiary)" }}>CONTOH </span>
            <span style={{ color: "#FFFFFF" }}>TUGAS</span>
          </h2>
        </Reveal>

        <Reveal
          delay={120}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: "48px",
            top: "384px",
            width: "1344px",
            height: "699.16px",
            overflow: "hidden",
          }}
        >
          <div
            className={`examples-track ${dragging ? "is-dragging" : ""}`.trim()}
            style={{
              transform: `translate3d(${offset}px, 0, 0)`,
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {tripleRoles.map((role, idx) => (
              <ExampleCard key={`${role.slug}-${idx}`} role={role} />
            ))}
          </div>
        </Reveal>

        <p
          style={{
            position: "absolute",
            left: "48px",
            top: "1152px",
            width: "1344px",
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

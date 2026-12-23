import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ROLES, HERO_FACTS } from "../../data/roles.js";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import CtaButton from "./CtaButton.jsx";
import Reveal from "./Reveal.jsx";
import RoleIcon from "./RoleIcon.jsx";

const STACK_SLOTS = ROLES.map((r) => r.stack);

const HeroCardContent = React.memo(function HeroCardContent({ role, isMobile = false }) {
  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(66,165,245,0.22) 0%, rgba(18,18,18,0) 68%)",
          pointerEvents: "none",
        }}
      />

      {/* Index top-left */}
      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          padding: isMobile ? "18px 18px 0" : "22px 24px 0",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: isMobile ? "38px" : "48px",
            lineHeight: 1,
            letterSpacing: "0.5px",
            color: "rgba(255,255,255,0.28)",
          }}
        >
          {role.index}
        </span>
        <span
          aria-hidden="true"
          style={{
            width: isMobile ? "34px" : "40px",
            height: isMobile ? "34px" : "40px",
            borderRadius: "50%",
            border: "1px solid rgba(66,165,245,0.5)",
            background: "rgba(66,165,245,0.14)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <RoleIcon art={role.art} size={isMobile ? 16 : 18} color="#42A5F5" />
        </span>
      </div>

      {/* Middle title + sub + pills */}
      <div
        style={{
          position: "relative",
          padding: isMobile ? "24px 18px 0" : "66px 24px 0",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <h3
          style={{
            fontFamily: "var(--font-body)",
            fontSize: isMobile ? "18px" : "22px",
            fontWeight: 700,
            lineHeight: isMobile ? "22px" : "28px",
            letterSpacing: "-0.4px",
            color: "#FFFFFF",
          }}
        >
          {role.name}
        </h3>
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: isMobile ? "12px" : "13px",
            lineHeight: "18px",
            color: "rgba(255,255,255,0.68)",
          }}
        >
          {role.shortSub}
        </p>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
          {role.tags.map((tag) => (
            <span
              key={tag}
              style={{
                padding: "4px 10px",
                borderRadius: "9999px",
                border: "1px solid rgba(255,255,255,0.22)",
                background: "rgba(255,255,255,0.04)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                fontWeight: 600,
                lineHeight: "14px",
                letterSpacing: "0.6px",
                color: "rgba(255,255,255,0.8)",
                textTransform: "uppercase",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom footer note + arrow */}
      <div
        style={{
          position: "absolute",
          left: isMobile ? "18px" : "24px",
          right: isMobile ? "18px" : "24px",
          bottom: isMobile ? "16px" : "20px",
          paddingTop: "12px",
          borderTop: "1px solid rgba(255,255,255,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontSize: isMobile ? "11px" : "12px",
            lineHeight: "16px",
            color: "rgba(255,255,255,0.52)",
          }}
        >
          {role.footerNote}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          <path
            d="M4 12L12 4M12 4H5.5M12 4V10.5"
            stroke="#42A5F5"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
});

const HeroSection = React.memo(function HeroSection({
  k = 1,
  viewportHeight = 900,
  isMobile,
  reducedMotion,
}) {
  const navigate = useNavigate();
  const [stackRef, stackVisible] = useInViewOnce(0.05, reducedMotion);

  // Order stores role indices from back (0) to front (7)
  const [order, setOrder] = useState(() => ROLES.map((_, idx) => idx));
  // Per-card status: "entering" | "idle" | "dragging" | "returning-idle" | "thrown" | "hidden-reset" | "reentering"
  const [cardPhase, setCardPhase] = useState(() => ({}));
  const [dragState, setDragState] = useState(null); // { roleIdx, x, y }
  const [throwVector, setThrowVector] = useState(null); // { roleIdx, dx, dy, x, y, rot }
  const [entranceDone, setEntranceDone] = useState(reducedMotion);

  const dragRef = useRef(null);
  const timersRef = useRef([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  useEffect(() => {
    if (!stackVisible || entranceDone || reducedMotion) return undefined;
    const maxDelay = 150 + 7 * 110 + 1300;
    const t = window.setTimeout(() => setEntranceDone(true), maxDelay);
    timersRef.current.push(t);
    return () => window.clearTimeout(t);
  }, [stackVisible, entranceDone, reducedMotion]);

  const schedule = useCallback((fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const handleCardClick = useCallback(
    (role) => {
      navigate(`/simulasi/${role.slug}`);
    },
    [navigate]
  );

  const handlePointerDown = useCallback(
    (e, roleIdx) => {
      if (reducedMotion || isMobile) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const phase = cardPhase[roleIdx];
      if (phase === "thrown" || phase === "hidden-reset" || phase === "reentering") return;

      e.currentTarget.setPointerCapture(e.pointerId);
      const now = performance.now();
      dragRef.current = {
        roleIdx,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        samples: [{ x: e.clientX, y: e.clientY, t: now }],
        moved: false,
      };
      setDragState({ roleIdx, x: 0, y: 0 });
      setCardPhase((prev) => ({ ...prev, [roleIdx]: "dragging" }));
    },
    [cardPhase, reducedMotion, isMobile]
  );

  const handlePointerMove = useCallback((e) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    d.lastX = e.clientX;
    d.lastY = e.clientY;

    const now = performance.now();
    d.samples.push({ x: e.clientX, y: e.clientY, t: now });
    const cutoff = now - 100;
    while (d.samples.length > 1 && d.samples[0].t < cutoff) {
      d.samples.shift();
    }
    setDragState({ roleIdx: d.roleIdx, x: dx, y: dy });
  }, []);

  const handlePointerUp = useCallback(
    (e, role) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      dragRef.current = null;
      const { roleIdx, startX, startY, samples, moved } = d;

      const x = e.clientX - startX;
      const y = e.clientY - startY;
      const dist = Math.hypot(x, y);

      if (!moved && dist < 8) {
        setDragState(null);
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "idle" }));
        handleCardClick(role);
        return;
      }

      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = Math.max(16, last.t - first.t);
      const vx = (last.x - first.x) / dt;
      const vy = (last.y - first.y) / dt;
      const speed = Math.hypot(vx, vy);

      setDragState(null);

      if (dist < 300 && speed < 1.6) {
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "returning-idle" }));
        schedule(() => {
          setCardPhase((prev) => ({ ...prev, [roleIdx]: "idle" }));
        }, 720);
        return;
      }

      const len = Math.max(1, dist);
      const dirX = speed >= 1.6 ? vx / Math.max(0.001, speed) : x / len;
      const dirY = speed >= 1.6 ? vy / Math.max(0.001, speed) : y / len;
      const rot = Math.max(-14, Math.min(14, 0.03 * x));

      setThrowVector({ roleIdx, dx: dirX, dy: dirY, x, y, rot });
      setCardPhase((prev) => ({ ...prev, [roleIdx]: "thrown" }));

      // 280ms: move card to back of stack
      schedule(() => {
        setOrder((prev) => {
          const rest = prev.filter((item) => item !== roleIdx);
          return [roleIdx, ...rest];
        });
      }, 280);

      // 1150ms: snap to hidden entry point
      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "hidden-reset" }));
        setThrowVector((prev) => (prev?.roleIdx === roleIdx ? null : prev));
      }, 1150);

      // 1210ms: smoothly return to slot
      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "reentering" }));
      }, 1210);

      // 2610ms: settle back to idle
      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "idle" }));
      }, 2610);
    },
    [handleCardClick, schedule]
  );

  const factsList = useMemo(() => HERO_FACTS, []);

  // ---------- MOBILE LAYOUT (fluid clamp, order: title -> CTA -> cards -> facts) ----------
  if (isMobile) {
    return (
      <section
        id="home"
        style={{
          position: "relative",
          width: "100%",
          background: "var(--bg-default)",
          paddingTop: "calc(60px + clamp(1.5rem, 5vw, 2.5rem))",
          paddingBottom: "clamp(2rem, 6vw, 3rem)",
          paddingInline: "clamp(1rem, 5vw, 2rem)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "clamp(1.25rem, 4vw, 2rem)",
            maxWidth: "600px",
            marginInline: "auto",
          }}
        >
          {/* 1. Headline (locked 3 lines) */}
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 400,
              letterSpacing: "-1px",
              color: "#FFFFFF",
              textAlign: "left",
            }}
          >
            <span style={{ display: "block", fontSize: "clamp(4.2rem, 22vw, 6.2rem)", lineHeight: 0.92 }}>
              SIMULASI
            </span>
            <span style={{ display: "block", fontSize: "clamp(5.2rem, 27vw, 7.6rem)", lineHeight: 0.88 }}>
              KERJA
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(3.2rem, 16.5vw, 4.8rem)",
                lineHeight: 0.95,
                color: "var(--text-tertiary)",
              }}
            >
              BERBASIS AI
            </span>
          </h1>

          {/* 2. Primary CTA */}
          <div>
            <CtaButton to="/pilih" />
          </div>

          {/* 3. Role cards preview (horizontal scroll-snap stack on mobile) */}
          <div
            className="mobile-card-strip"
            style={{
              display: "flex",
              gap: "14px",
              overflowX: "auto",
              scrollSnapType: "x mandatory",
              paddingBottom: "8px",
              marginInline: "calc(clamp(1rem, 5vw, 2rem) * -1)",
              paddingInline: "clamp(1rem, 5vw, 2rem)",
            }}
          >
            {ROLES.map((role) => (
              <button
                key={role.slug}
                type="button"
                onClick={() => handleCardClick(role)}
                style={{
                  position: "relative",
                  flex: "0 0 250px",
                  height: "240px",
                  borderRadius: "25px",
                  background: "var(--bg-paper)",
                  border: "1px solid var(--border)",
                  overflow: "hidden",
                  textAlign: "left",
                  padding: 0,
                  scrollSnapAlign: "start",
                }}
              >
                <HeroCardContent role={role} isMobile />
              </button>
            ))}
          </div>

          {/* 4. Strip 4 facts */}
          <div
            style={{
              borderTop: "1px solid var(--divider)",
              paddingTop: "20px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "18px 14px",
            }}
          >
            {factsList.map((fact) => (
              <div key={fact.label}>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "15px",
                    fontWeight: 700,
                    lineHeight: "20px",
                    color: "#FFFFFF",
                  }}
                >
                  {fact.label}
                </p>
                <p
                  style={{
                    marginTop: "4px",
                    fontFamily: "var(--font-body)",
                    fontSize: "12px",
                    lineHeight: "17px",
                    color: "var(--text-tertiary)",
                  }}
                >
                  {fact.sub}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ---------- DESKTOP LAYOUT (FigCraft 6136 1440 canvas + Lunix one-screen fit) ----------
  const safeK = Math.max(0.5, k);
  const tinggiA = Math.min(1100, Math.max(700, Math.round(viewportHeight / safeK)));
  const heroScale = Math.min(1, Math.max(0.7, (tinggiA - 245) / 778));
  const contentTop = tinggiA >= 1080 ? 140 : 108;
  const factsLineY = tinggiA >= 1080 ? 950 : tinggiA - 108;
  const factsTop = factsLineY + 22;

  return (
    <section
      id="home"
      className="home-section"
      style={{
        "--design-h": `${tinggiA}px`,
        background: "var(--bg-default)",
      }}
    >
      <div className="home-canvas hero-short-pad">
        {/* Left column: Locked 3-line display headline + CTA (scaled cleanly for single-screen fit) */}
        <div
          style={{
            position: "absolute",
            left: "48px",
            top: `${contentTop}px`,
            width: "660px",
            height: "778px",
            transform: `scale(${heroScale})`,
            transformOrigin: "left top",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontWeight: 400,
              color: "#FFFFFF",
            }}
          >
            <Reveal delay={0} threshold={0.05} reducedMotion={reducedMotion}>
              <span
                style={{
                  display: "block",
                  fontSize: "222px",
                  lineHeight: "222px",
                  letterSpacing: "-2px",
                }}
              >
                SIMULASI
              </span>
            </Reveal>
            <Reveal delay={100} threshold={0.05} reducedMotion={reducedMotion}>
              <span
                style={{
                  display: "block",
                  fontSize: "291px",
                  lineHeight: "291px",
                  letterSpacing: "-3px",
                }}
              >
                KERJA
              </span>
            </Reveal>
            <Reveal delay={200} threshold={0.05} reducedMotion={reducedMotion}>
              <span
                style={{
                  display: "block",
                  fontSize: "176px",
                  lineHeight: "176px",
                  letterSpacing: "-2px",
                  color: "var(--text-tertiary)",
                }}
              >
                BERBASIS AI
              </span>
            </Reveal>
          </h1>

          {/* Primary CTA button (FigCraft 6136 proportions) */}
          <Reveal
            delay={280}
            threshold={0.05}
            reducedMotion={reducedMotion}
            style={{ position: "absolute", left: "0px", top: "722px" }}
          >
            <CtaButton to="/pilih" />
          </Reveal>
        </div>

        {/* Right column: 8 interactive stacked role cards (Lunix drag/throw) */}
        <div
          ref={stackRef}
          aria-label="Tumpukan 8 kartu role SimuLab"
          style={{
            position: "absolute",
            left: "714px",
            top: `${contentTop - 8}px`,
            width: "678px",
            height: "695px",
            transform: `scale(${heroScale})`,
            transformOrigin: "right top",
          }}
        >
          {order.map((roleIdx, slotIdx) => {
            const role = ROLES[roleIdx];
            const slot = STACK_SLOTS[slotIdx];
            const explicitPhase = cardPhase[roleIdx];
            const isDragging = dragState?.roleIdx === roleIdx;
            const isThrown = throwVector?.roleIdx === roleIdx && explicitPhase === "thrown";

            let className = "hero-stack-card";
            let style = {
              left: `${slot.x}px`,
              top: `${slot.y}px`,
              width: `${slot.w}px`,
              height: `${slot.h}px`,
              zIndex: slotIdx + 1,
            };

            if (explicitPhase === "dragging" && isDragging) {
              className += " is-dragging";
              const rot = Math.max(-14, Math.min(14, 0.03 * dragState.x));
              style.transform = `translate(${dragState.x}px, ${dragState.y}px) rotate(${rot}deg) scale(1.03)`;
            } else if (isThrown) {
              className += " is-thrown";
              style.opacity = 0;
              style.transform = `translate(${throwVector.x + 2400 * throwVector.dx}px, ${
                throwVector.y + 2400 * throwVector.dy
              }px) rotate(${throwVector.rot + 30 * throwVector.dx}deg)`;
            } else if (explicitPhase === "hidden-reset") {
              className += " is-hidden-reset";
            } else if (explicitPhase === "reentering") {
              className += " is-reentering";
            } else if (explicitPhase === "returning-idle") {
              className += " is-returning-idle";
            } else if (entranceDone || explicitPhase === "idle") {
              className += " is-idle";
            } else if (stackVisible) {
              const delay = 150 + (7 - slotIdx) * 110;
              className += " is-entering";
              style.transition = `transform 1300ms cubic-bezier(0.2,1.15,0.35,1) ${delay}ms, opacity 700ms ease ${delay}ms`;
            }

            return (
              <div
                key={role.slug}
                role="button"
                tabIndex={0}
                aria-label={`Mulai simulasi ${role.name}`}
                className={className}
                style={style}
                onPointerDown={(e) => handlePointerDown(e, roleIdx)}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => handlePointerUp(e, role)}
                onPointerCancel={(e) => handlePointerUp(e, role)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleCardClick(role);
                  }
                }}
              >
                <HeroCardContent role={role} />
              </div>
            );
          })}
        </div>

        {/* Bottom strip: divider + 4 facts */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "48px",
            top: `${factsLineY}px`,
            width: "1344px",
            height: "1px",
            background: "var(--divider)",
          }}
        />
        {factsList.map((fact, idx) => (
          <Reveal
            key={fact.label}
            delay={300 + idx * 90}
            threshold={0.05}
            reducedMotion={reducedMotion}
            style={{
              position: "absolute",
              left: `${48 + idx * 341}px`,
              top: `${factsTop}px`,
              width: "321px",
            }}
          >
            <div className="hero-fact-item">
              <div style={{ display: "flex", alignItems: "center" }}>
                <span className="hero-fact-dot-wrap" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="8" fill="rgba(66,165,245,0.2)" />
                    <path
                      d="M5.5 9.2L7.8 11.5L12.5 6.8"
                      stroke="#42A5F5"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span
                  className="hero-fact-title"
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "20px",
                    fontWeight: 700,
                    lineHeight: "26px",
                    letterSpacing: "-0.4px",
                    color: "#FFFFFF",
                  }}
                >
                  {fact.label}
                </span>
              </div>
              <p
                style={{
                  marginTop: "6px",
                  fontFamily: "var(--font-body)",
                  fontSize: "13px",
                  lineHeight: "18px",
                  color: "var(--text-tertiary)",
                }}
              >
                {fact.sub}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
});

export default HeroSection;

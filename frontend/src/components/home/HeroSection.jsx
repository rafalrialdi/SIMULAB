import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ROLES, HERO_FACTS } from "../../data/roles.js";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import CtaButton from "./CtaButton.jsx";
import Reveal from "./Reveal.jsx";
import RoleIcon from "./RoleIcon.jsx";

const STACK_SLOTS = ROLES.map((r) => r.stack);
const STACK_BASE_W = 678;
const STACK_BASE_H = 695;

const HeroCardContent = React.memo(function HeroCardContent({ role, compact = false }) {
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

      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          padding: compact ? "18px 18px 0" : "22px 24px 0",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: compact ? "38px" : "48px",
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
            width: compact ? "34px" : "40px",
            height: compact ? "34px" : "40px",
            borderRadius: "50%",
            border: "1px solid rgba(66,165,245,0.5)",
            background: "rgba(66,165,245,0.14)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <RoleIcon art={role.art} size={compact ? 16 : 18} color="#42A5F5" />
        </span>
      </div>

      <div
        style={{
          position: "relative",
          padding: compact ? "16px 18px 0" : "66px 24px 0",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <h3
          style={{
            fontFamily: "var(--font-body)",
            fontSize: compact ? "18px" : "22px",
            fontWeight: 700,
            lineHeight: compact ? "22px" : "28px",
            letterSpacing: "-0.4px",
            color: "#FFFFFF",
          }}
        >
          {role.name}
        </h3>
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: compact ? "12px" : "13px",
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

      <div
        style={{
          position: "absolute",
          left: compact ? "18px" : "24px",
          right: compact ? "18px" : "24px",
          bottom: compact ? "16px" : "20px",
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
            fontSize: compact ? "11px" : "12px",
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
  isTabletOrBelow = false,
  reducedMotion = false,
}) {
  const navigate = useNavigate();
  const [stackRef, stackVisible] = useInViewOnce(0.05, reducedMotion);
  const stackOuterRef = useRef(null);
  const [stackBoxW, setStackBoxW] = useState(678);

  const [order, setOrder] = useState(() => ROLES.map((_, idx) => idx));
  const [cardPhase, setCardPhase] = useState(() => ({}));
  const [dragState, setDragState] = useState(null);
  const [throwVector, setThrowVector] = useState(null);
  const [entranceDone, setEntranceDone] = useState(reducedMotion);

  // Mobile/tablet horizontal strip state (swipe + mouse drag + prev/next buttons)
  const mobileStripRef = useRef(null);
  const mobileDragRef = useRef(null);
  const mobileDraggedRecentlyRef = useRef(false);
  const [mobileDragging, setMobileDragging] = useState(false);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);

  const dragRef = useRef(null);
  const timersRef = useRef([]);

  useEffect(() => {
    if (isTabletOrBelow) return undefined;
    const el = stackOuterRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;

    const updateW = () => {
      const w = el.clientWidth;
      if (w > 0) setStackBoxW(w);
    };
    updateW();

    const ro = new ResizeObserver(updateW);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isTabletOrBelow]);

  // Scale purely from right-column width so the 8 cards ALWAYS match FigCraft 6136 proportions
  // at 1280px, 1366px, 1440px, and 1920px without shrinking into an empty middle gap
  const stackScale = useMemo(
    () => Math.min(1, Math.max(0.62, stackBoxW / STACK_BASE_W)),
    [stackBoxW]
  );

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

  const handleMobileScroll = useCallback(() => {
    const el = mobileStripRef.current;
    if (!el) return;
    const firstCard = el.querySelector(".mobile-hero-card");
    const step = (firstCard?.getBoundingClientRect().width || 272) + 14;
    const idx = Math.max(0, Math.min(ROLES.length - 1, Math.round(el.scrollLeft / step)));
    setMobileActiveIdx(idx);
  }, []);

  const scrollMobileBy = useCallback((dir) => {
    const el = mobileStripRef.current;
    if (!el) return;
    const firstCard = el.querySelector(".mobile-hero-card");
    const step = (firstCard?.getBoundingClientRect().width || 272) + 14;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }, []);

  const handleMobilePointerDown = useCallback((e) => {
    if (e.pointerType === "touch") return; // native touch momentum is already smooth
    if (e.button !== 0) return;
    const el = mobileStripRef.current;
    if (!el) return;
    mobileDragRef.current = {
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    mobileDraggedRecentlyRef.current = false;
  }, []);

  const handleMobilePointerMove = useCallback((e) => {
    const d = mobileDragRef.current;
    const el = mobileStripRef.current;
    if (!d || !el) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) {
      d.moved = true;
      mobileDraggedRecentlyRef.current = true;
      setMobileDragging(true);
    }
    if (d.moved) {
      el.scrollLeft = d.startScrollLeft - dx;
    }
  }, []);

  const handleMobilePointerUp = useCallback(() => {
    if (!mobileDragRef.current) return;
    mobileDragRef.current = null;
    setMobileDragging(false);
  }, []);

  const handlePointerDown = useCallback(
    (e, roleIdx) => {
      if (reducedMotion || isTabletOrBelow) return;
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
        samples: [{ x: e.clientX, y: e.clientY, t: now }],
        moved: false,
      };
      setDragState({ roleIdx, x: 0, y: 0 });
      setCardPhase((prev) => ({ ...prev, [roleIdx]: "dragging" }));
    },
    [cardPhase, reducedMotion, isTabletOrBelow]
  );

  const handlePointerMove = useCallback(
    (e) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      const inv = 1 / Math.max(0.5, stackScale);
      const dx = (e.clientX - d.startX) * inv;
      const dy = (e.clientY - d.startY) * inv;
      if (Math.hypot(dx, dy) > 6) d.moved = true;

      const now = performance.now();
      d.samples.push({ x: e.clientX, y: e.clientY, t: now });
      const cutoff = now - 100;
      while (d.samples.length > 1 && d.samples[0].t < cutoff) {
        d.samples.shift();
      }
      setDragState({ roleIdx: d.roleIdx, x: dx, y: dy });
    },
    [stackScale]
  );

  const handlePointerUp = useCallback(
    (e, role) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      dragRef.current = null;
      const { roleIdx, startX, startY, samples, moved } = d;

      const inv = 1 / Math.max(0.5, stackScale);
      const x = (e.clientX - startX) * inv;
      const y = (e.clientY - startY) * inv;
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
      const vx = ((last.x - first.x) * inv) / dt;
      const vy = ((last.y - first.y) * inv) / dt;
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

      schedule(() => {
        setOrder((prev) => {
          const rest = prev.filter((item) => item !== roleIdx);
          return [roleIdx, ...rest];
        });
      }, 280);

      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "hidden-reset" }));
        setThrowVector((prev) => (prev?.roleIdx === roleIdx ? null : prev));
      }, 1150);

      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "reentering" }));
      }, 1210);

      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [roleIdx]: "idle" }));
      }, 2610);
    },
    [handleCardClick, schedule, stackScale]
  );

  const factsList = useMemo(() => HERO_FACTS, []);

  return (
    <section id="home" className="home-hero">
      <div className="home-container home-hero-inner">
        <div className="home-hero-grid">
          {/* Column 1: Locked 3-line display headline + CTA in normal flow */}
          <div className="home-hero-copy">
            <h1 className="home-hero-title">
              <Reveal delay={0} threshold={0.05} reducedMotion={reducedMotion}>
                <span className="home-hero-line1">SIMULASI</span>
              </Reveal>
              <Reveal delay={100} threshold={0.05} reducedMotion={reducedMotion}>
                <span className="home-hero-line2">KERJA</span>
              </Reveal>
              <Reveal delay={200} threshold={0.05} reducedMotion={reducedMotion}>
                <span className="home-hero-line3">BERBASIS AI</span>
              </Reveal>
            </h1>

            <Reveal delay={280} threshold={0.05} reducedMotion={reducedMotion}>
              <CtaButton to="/pilih" />
            </Reveal>
          </div>

          {/* Column 2: 8 Interactive Role Cards */}
          <div className="home-hero-stack-outer" ref={stackOuterRef}>
            {isTabletOrBelow ? (
              <>
                <div className="mobile-strip-bar">
                  <span className="mobile-strip-meta">
                    <span>GESER ROLE</span>
                    <span className="mobile-strip-counter">
                      {String(mobileActiveIdx + 1).padStart(2, "0")} / {String(ROLES.length).padStart(2, "0")}
                    </span>
                  </span>
                  <div className="mobile-strip-nav">
                    <button
                      type="button"
                      className="mobile-strip-btn"
                      aria-label="Role sebelumnya"
                      disabled={mobileActiveIdx === 0}
                      onClick={() => scrollMobileBy(-1)}
                    >
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M10 3.5L5.5 8L10 12.5"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="mobile-strip-btn"
                      aria-label="Role berikutnya"
                      disabled={mobileActiveIdx === ROLES.length - 1}
                      onClick={() => scrollMobileBy(1)}
                    >
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M6 3.5L10.5 8L6 12.5"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div
                  ref={mobileStripRef}
                  className={`mobile-card-strip ${mobileDragging ? "is-dragging" : ""}`.trim()}
                  aria-label="Daftar 8 role SimuLab"
                  onScroll={handleMobileScroll}
                  onPointerDown={handleMobilePointerDown}
                  onPointerMove={handleMobilePointerMove}
                  onPointerUp={handleMobilePointerUp}
                  onPointerLeave={handleMobilePointerUp}
                  onPointerCancel={handleMobilePointerUp}
                >
                  {ROLES.map((role) => (
                    <button
                      key={role.slug}
                      type="button"
                      className="mobile-hero-card"
                      onClick={() => {
                        if (mobileDraggedRecentlyRef.current) {
                          mobileDraggedRecentlyRef.current = false;
                          return;
                        }
                        handleCardClick(role);
                      }}
                    >
                      <HeroCardContent role={role} compact />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div
                ref={stackRef}
                className="home-hero-stack-stage"
                aria-label="Tumpukan 8 kartu role SimuLab"
                style={{
                  width: `${Math.round(STACK_BASE_W * stackScale)}px`,
                  height: `${Math.round(STACK_BASE_H * stackScale)}px`,
                }}
              >
                <div
                  className="home-hero-stack-canvas"
                  style={{ transform: `scale(${stackScale})` }}
                >
                  {order.map((roleIdx, slotIdx) => {
                    const role = ROLES[roleIdx];
                    const slot = STACK_SLOTS[slotIdx];
                    const explicitPhase = cardPhase[roleIdx];
                    const isDragging = dragState?.roleIdx === roleIdx;
                    const isThrown =
                      throwVector?.roleIdx === roleIdx && explicitPhase === "thrown";

                    let className = "hero-stack-card";
                    const style = {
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
              </div>
            )}
          </div>
        </div>

        {/* Bottom 4 Facts strip — normal flow, NEVER overlaps CTA */}
        <div className="home-hero-facts">
          {factsList.map((fact, idx) => (
            <Reveal
              key={fact.label}
              delay={300 + idx * 90}
              threshold={0.05}
              reducedMotion={reducedMotion}
            >
              <div className="hero-fact-item">
                <div className="hero-fact-head">
                  <span className="hero-fact-dot-wrap" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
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
                  <span className="hero-fact-title">{fact.label}</span>
                </div>
                <p className="hero-fact-sub">{fact.sub}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
});

export default HeroSection;

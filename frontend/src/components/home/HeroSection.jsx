import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { HERO_FACTS } from "../../data/roles.js";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import CtaButton from "./CtaButton.jsx";
import Reveal from "./Reveal.jsx";

import cardImg1 from "../../assets/hero-cards/hero-card-1.jpg";
import cardImg2 from "../../assets/hero-cards/hero-card-2.jpg";
import cardImg3 from "../../assets/hero-cards/hero-card-3.jpg";
import cardImg4 from "../../assets/hero-cards/hero-card-4.jpg";
import cardImg5 from "../../assets/hero-cards/hero-card-5.jpg";
import cardImg6 from "../../assets/hero-cards/hero-card-6.jpg";
import cardImg7 from "../../assets/hero-cards/hero-card-7.jpg";
import cardImg8 from "../../assets/hero-cards/hero-card-8.jpg";

// 8 pure visual showcase cards (independent from the 8 roles, Lunix isometric image stack)
// Ordered back (slot 0, top-right) -> front (slot 7, bottom-left) for strong tonal contrast
const HERO_GALLERY = [
  { id: "showcase-1", src: cardImg3, alt: "Meja kerja pengembangan perangkat lunak modern" },
  { id: "showcase-2", src: cardImg6, alt: "Ruang kerja minimalis dengan laptop" },
  { id: "showcase-3", src: cardImg7, alt: "Kolaborasi strategi dan diskusi tim profesional" },
  { id: "showcase-4", src: cardImg4, alt: "Arsitektur kaca modern bernuansa biru" },
  { id: "showcase-5", src: cardImg8, alt: "Interior kantor modern dilihat dari atas" },
  { id: "showcase-6", src: cardImg1, alt: "Suasana studio kerja teknologi kontemporer" },
  { id: "showcase-7", src: cardImg5, alt: "Persiapan wawancara kerja di ruang kantor" },
  { id: "showcase-8", src: cardImg2, alt: "Tampilan layar metrik dan analitik performa" },
];

const STACK_SLOTS = [
  { x: 348, y: 12, w: 324, h: 224 },
  { x: 298, y: 58, w: 324, h: 224 },
  { x: 248, y: 104, w: 324, h: 224 },
  { x: 198, y: 150, w: 324, h: 224 },
  { x: 148, y: 196, w: 324, h: 224 },
  { x: 98, y: 242, w: 324, h: 224 },
  { x: 48, y: 288, w: 324, h: 224 },
  { x: 0, y: 334, w: 324, h: 224 },
];

const STACK_BASE_W = 678;
const STACK_BASE_H = 650;

const HeroSection = React.memo(function HeroSection({
  isTabletOrBelow = false,
  reducedMotion = false,
}) {
  const [stackRef, stackVisible] = useInViewOnce(0.05, reducedMotion);
  const stackOuterRef = useRef(null);
  const [stackBoxW, setStackBoxW] = useState(STACK_BASE_W);

  const [order, setOrder] = useState(() => HERO_GALLERY.map((_, idx) => idx));
  const [cardPhase, setCardPhase] = useState(() => ({}));
  const [dragState, setDragState] = useState(null);
  const [throwVector, setThrowVector] = useState(null);
  const [entranceDone, setEntranceDone] = useState(reducedMotion);

  // Mobile/tablet horizontal strip state
  const mobileStripRef = useRef(null);
  const mobileDragRef = useRef(null);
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
    const maxDelay = 150 + (HERO_GALLERY.length - 1) * 110 + 1300;
    const t = window.setTimeout(() => setEntranceDone(true), maxDelay);
    timersRef.current.push(t);
    return () => window.clearTimeout(t);
  }, [stackVisible, entranceDone, reducedMotion]);

  const schedule = useCallback((fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const cycleCardToBack = useCallback(
    (cardIdx, dirX = -0.85, dirY = 0.52, startX = 0, startY = 0, rot = -6) => {
      setThrowVector({ cardIdx, dx: dirX, dy: dirY, x: startX, y: startY, rot });
      setCardPhase((prev) => ({ ...prev, [cardIdx]: "thrown" }));

      schedule(() => {
        setOrder((prev) => {
          const rest = prev.filter((item) => item !== cardIdx);
          return [cardIdx, ...rest];
        });
      }, 280);

      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [cardIdx]: "hidden-reset" }));
        setThrowVector((prev) => (prev?.cardIdx === cardIdx ? null : prev));
      }, 1150);

      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [cardIdx]: "reentering" }));
      }, 1210);

      schedule(() => {
        setCardPhase((prev) => ({ ...prev, [cardIdx]: "idle" }));
      }, 2610);
    },
    [schedule]
  );

  const handleMobileScroll = useCallback(() => {
    const el = mobileStripRef.current;
    if (!el) return;
    const firstCard = el.querySelector(".mobile-hero-card");
    const step = (firstCard?.getBoundingClientRect().width || 272) + 14;
    const idx = Math.max(0, Math.min(HERO_GALLERY.length - 1, Math.round(el.scrollLeft / step)));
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
    if (e.pointerType === "touch") return;
    if (e.button !== 0) return;
    const el = mobileStripRef.current;
    if (!el) return;
    mobileDragRef.current = {
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  }, []);

  const handleMobilePointerMove = useCallback((e) => {
    const d = mobileDragRef.current;
    const el = mobileStripRef.current;
    if (!d || !el) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) {
      d.moved = true;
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
    (e, cardIdx) => {
      if (reducedMotion || isTabletOrBelow) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const phase = cardPhase[cardIdx];
      if (phase === "thrown" || phase === "hidden-reset" || phase === "reentering") return;

      e.currentTarget.setPointerCapture(e.pointerId);
      const now = performance.now();
      dragRef.current = {
        cardIdx,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        samples: [{ x: e.clientX, y: e.clientY, t: now }],
        moved: false,
      };
      setDragState({ cardIdx, x: 0, y: 0 });
      setCardPhase((prev) => ({ ...prev, [cardIdx]: "dragging" }));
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
      setDragState({ cardIdx: d.cardIdx, x: dx, y: dy });
    },
    [stackScale]
  );

  const handlePointerUp = useCallback(
    (e) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      dragRef.current = null;
      const { cardIdx, startX, startY, samples, moved } = d;

      const inv = 1 / Math.max(0.5, stackScale);
      const x = (e.clientX - startX) * inv;
      const y = (e.clientY - startY) * inv;
      const dist = Math.hypot(x, y);

      if (!moved && dist < 8) {
        setDragState(null);
        cycleCardToBack(cardIdx);
        return;
      }

      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = Math.max(16, last.t - first.t);
      const vx = ((last.x - first.x) * inv) / dt;
      const vy = ((last.y - first.y) * inv) / dt;
      const speed = Math.hypot(vx, vy);

      setDragState(null);

      if (dist < 260 && speed < 1.5) {
        setCardPhase((prev) => ({ ...prev, [cardIdx]: "returning-idle" }));
        schedule(() => {
          setCardPhase((prev) => ({ ...prev, [cardIdx]: "idle" }));
        }, 720);
        return;
      }

      const len = Math.max(1, dist);
      const dirX = speed >= 1.5 ? vx / Math.max(0.001, speed) : x / len;
      const dirY = speed >= 1.5 ? vy / Math.max(0.001, speed) : y / len;
      const rot = Math.max(-14, Math.min(14, 0.03 * x));

      cycleCardToBack(cardIdx, dirX, dirY, x, y, rot);
    },
    [cycleCardToBack, schedule, stackScale]
  );

  const factsList = useMemo(() => HERO_FACTS, []);
  const mobileGallery = useMemo(() => [...HERO_GALLERY].reverse(), []);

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

          {/* Column 2: 3D Isometric Stacked Visual Image Cards (Lunix style) */}
          <div className="home-hero-stack-outer" ref={stackOuterRef}>
            {isTabletOrBelow ? (
              <>
                <div className="mobile-strip-bar">
                  <div className="mobile-strip-nav">
                    <button
                      type="button"
                      className="mobile-strip-btn"
                      aria-label="Gambar sebelumnya"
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
                      aria-label="Gambar berikutnya"
                      disabled={mobileActiveIdx === mobileGallery.length - 1}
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
                  aria-label="Galeri visual SimuLab"
                  onScroll={handleMobileScroll}
                  onPointerDown={handleMobilePointerDown}
                  onPointerMove={handleMobilePointerMove}
                  onPointerUp={handleMobilePointerUp}
                  onPointerLeave={handleMobilePointerUp}
                  onPointerCancel={handleMobilePointerUp}
                >
                  {mobileGallery.map((item) => (
                    <div key={item.id} className="mobile-hero-card">
                      <img
                        src={item.src}
                        alt={item.alt}
                        className="mobile-hero-card-img"
                        draggable={false}
                      />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div
                ref={stackRef}
                className="home-hero-stack-stage"
                aria-label="Tumpukan kartu visual SimuLab"
                style={{
                  width: `${Math.round(STACK_BASE_W * stackScale)}px`,
                  height: `${Math.round(STACK_BASE_H * stackScale)}px`,
                }}
              >
                <div
                  className="home-hero-stack-canvas"
                  style={{ transform: `scale(${stackScale})` }}
                >
                  {order.map((cardIdx, slotIdx) => {
                    const item = HERO_GALLERY[cardIdx];
                    const slot = STACK_SLOTS[slotIdx];
                    const explicitPhase = cardPhase[cardIdx];
                    const isDragging = dragState?.cardIdx === cardIdx;
                    const isThrown =
                      throwVector?.cardIdx === cardIdx && explicitPhase === "thrown";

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
                      const delay = 150 + (HERO_GALLERY.length - 1 - slotIdx) * 110;
                      className += " is-entering";
                      style.transition = `transform 1300ms cubic-bezier(0.2,1.15,0.35,1) ${delay}ms, opacity 700ms ease ${delay}ms`;
                    }

                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Geser kartu: ${item.alt}`}
                        className={className}
                        style={style}
                        onPointerDown={(e) => handlePointerDown(e, cardIdx)}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            cycleCardToBack(cardIdx);
                          }
                        }}
                      >
                        <div className="hero-stack-card-sheet">
                          <img
                            src={item.src}
                            alt={item.alt}
                            className="hero-stack-card-img"
                            draggable={false}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom 4 Facts strip — static info items (no hover effect) */}
        <div className="home-hero-facts">
          {factsList.map((fact, idx) => (
            <Reveal
              key={fact.label}
              delay={300 + idx * 90}
              threshold={0.05}
              reducedMotion={reducedMotion}
            >
              <div className="hero-fact-item">
                <div className="hero-fact-title">{fact.label}</div>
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

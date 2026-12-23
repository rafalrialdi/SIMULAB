import React, { useEffect, useRef } from "react";

const HomeAmbientBg = React.memo(function HomeAmbientBg({ reducedMotion = false }) {
  const spotlightRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return undefined;
    const isFinePointer = window.matchMedia?.("(pointer: fine)").matches;
    if (!isFinePointer) return undefined;

    const el = spotlightRef.current;
    if (!el) return undefined;

    let targetX = window.innerWidth * 0.72;
    let targetY = window.innerHeight * 0.42;
    let curX = targetX;
    let curY = targetY;
    let rafId = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.12;
      curY += (targetY - curY) * 0.12;
      el.style.setProperty("--mx", `${curX.toFixed(1)}px`);
      el.style.setProperty("--my", `${curY.toFixed(1)}px`);

      if (Math.hypot(targetX - curX, targetY - curY) > 0.5) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onPointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    el.style.setProperty("--mx", `${curX}px`);
    el.style.setProperty("--my", `${curY}px`);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div className="home-ambient-bg" aria-hidden="true">
      <div className="home-ambient-grid" />
      <div className="home-ambient-dots" />
      <div className="home-ambient-grain" />
      {!reducedMotion && <div ref={spotlightRef} className="home-ambient-spotlight" />}
    </div>
  );
});

export default HomeAmbientBg;

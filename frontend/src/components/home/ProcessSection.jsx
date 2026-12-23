import React, { useState, useEffect, useRef } from "react";
import { PROCESS_STEPS } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";

import stage1Img from "../../assets/process-stages/stage-1-pilih-role.png";
import stage2Img from "../../assets/process-stages/stage-2-tugas.png";
import stage3Img from "../../assets/process-stages/stage-3-cv.png";
import stage4Img from "../../assets/process-stages/stage-4-interview.png";
import stage5Img from "../../assets/process-stages/stage-5-hasil.png";

const STAGE_IMAGES = {
  "01": stage1Img,
  "02": stage2Img,
  "03": stage3Img,
  "04": stage4Img,
  "05": stage5Img,
};

const StepCard = React.memo(function StepCard({ step, stacked = false }) {
  const stageImg = STAGE_IMAGES[step.num];

  return (
    <div
      className="process-card"
      style={stacked ? { flex: "1 1 auto", width: "100%" } : undefined}
    >
      <div className="process-card-panel">
        <img
          src={stageImg}
          alt={`Tahap ${step.num} — ${step.title}`}
          className="process-card-img"
          draggable={false}
        />
      </div>

      <div className="process-card-meta">
        <span className="process-card-num">{step.num}</span>
        <span className="process-card-chip">{step.chip}</span>
      </div>

      <h3 className="process-card-title">{step.title}</h3>
      <p className="process-card-desc">{step.desc}</p>
    </div>
  );
});

const ProcessSection = React.memo(function ProcessSection({ isTabletOrBelow, reducedMotion }) {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [travel, setTravel] = useState(1100);
  const [translateX, setTranslateX] = useState(0);

  useEffect(() => {
    if (isTabletOrBelow || reducedMotion) return undefined;

    const measure = () => {
      const vp = viewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;
      const styles = window.getComputedStyle(vp);
      const padL = parseFloat(styles.paddingLeft) || 0;
      const padR = parseFloat(styles.paddingRight) || 0;
      const innerW = vp.clientWidth - padL - padR;
      const nextTravel = Math.max(0, Math.ceil(tr.scrollWidth - innerW));
      setTravel(nextTravel);
    };

    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro && viewportRef.current) ro.observe(viewportRef.current);
    if (ro && trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [isTabletOrBelow, reducedMotion]);

  useEffect(() => {
    if (isTabletOrBelow || reducedMotion) return undefined;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScroll = Math.max(1, el.offsetHeight - (window.innerHeight || 900));
      const raw = -rect.top / maxScroll;
      const progress = Math.max(0, Math.min(1, raw));
      setTranslateX(-travel * progress);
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
  }, [travel, isTabletOrBelow, reducedMotion]);

  // Tablet & Mobile: clean responsive grid/stack (all 5 stages)
  if (isTabletOrBelow) {
    return (
      <section
        id="cara-kerja"
        style={{
          background: "var(--bg-default)",
          paddingBlock: "clamp(3.5rem, 8vw, 5.5rem)",
        }}
      >
        <div className="home-container">
          <h2 className="section-heading" style={{ textAlign: "center" }}>
            <span style={{ color: "var(--text-tertiary)" }}>ALUR </span>
            <span style={{ color: "#FFFFFF" }}>SIMULASI</span>
          </h2>
          <div
            style={{
              marginTop: "clamp(2.25rem, 5vw, 3.25rem)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "clamp(2rem, 4vw, 2.75rem)",
            }}
          >
            {PROCESS_STEPS.map((step) => (
              <StepCard key={step.num} step={step} stacked />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Reduced motion desktop: clean scrollable horizontal row without pinning
  if (reducedMotion) {
    return (
      <section
        id="cara-kerja"
        style={{
          background: "var(--bg-default)",
          paddingBlock: "clamp(4rem, 7vw, 6rem)",
        }}
      >
        <div className="home-container">
          <h2 className="section-heading" style={{ textAlign: "center" }}>
            <span style={{ color: "var(--text-tertiary)" }}>ALUR </span>
            <span style={{ color: "#FFFFFF" }}>SIMULASI</span>
          </h2>
        </div>
        <div className="process-track-viewport" style={{ overflowX: "auto" }}>
          <div className="process-track">
            {PROCESS_STEPS.map((step) => (
              <StepCard key={step.num} step={step} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Desktop: pinned vertical-to-horizontal scroll across all 5 stages
  return (
    <section
      id="cara-kerja"
      ref={sectionRef}
      style={{
        position: "relative",
        width: "100%",
        height: `calc(100vh + ${travel}px)`,
        background: "var(--bg-default)",
      }}
    >
      <div className="process-sticky-shell">
        <div className="home-container">
          <Reveal delay={0} threshold={0.1} reducedMotion={reducedMotion}>
            <h2 className="section-heading" style={{ textAlign: "center" }}>
              <span style={{ color: "var(--text-tertiary)" }}>ALUR </span>
              <span style={{ color: "#FFFFFF" }}>SIMULASI</span>
            </h2>
          </Reveal>
        </div>

        <div className="process-track-viewport" ref={viewportRef}>
          <div
            ref={trackRef}
            className="process-track"
            style={{ transform: `translate3d(${translateX}px, 0, 0)` }}
          >
            {PROCESS_STEPS.map((step, idx) => (
              <Reveal
                key={step.num}
                delay={100 + idx * 80}
                threshold={0.01}
                reducedMotion={reducedMotion}
              >
                <StepCard step={step} />
              </Reveal>
            ))}
          </div>
        </div>

        <div className="home-container" style={{ marginTop: "clamp(1.25rem, 2.5vh, 2rem)" }}>
          <p
            style={{
              fontSize: "14px",
              fontWeight: 600,
              lineHeight: "22px",
              letterSpacing: "0.2px",
              color: "var(--text-tertiary)",
            }}
          >
            Gulir ke bawah untuk menelusuri 5 tahap →
          </p>
        </div>
      </div>
    </section>
  );
});

export default ProcessSection;

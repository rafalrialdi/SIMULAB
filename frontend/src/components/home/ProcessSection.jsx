import React, { useState, useEffect, useRef } from "react";
import { PROCESS_STEPS } from "../../data/roles.js";
import Reveal from "./Reveal.jsx";
import MockArt from "./MockArt.jsx";

const STEP_BG = {
  "primary-grad": "linear-gradient(135deg, #3F9DE9 0%, rgba(66,165,245,0.75) 100%)",
  "secondary-grad": "linear-gradient(135deg, #1870C8 0%, rgba(25,118,210,0.75) 100%)",
  elevated: "#252525",
  primary: "#42A5F5",
  "success-grad": "linear-gradient(135deg, #7BBD7D 0%, rgba(129,199,132,0.75) 100%)",
};

// Lunix horizontal travel distance on 1440 canvas:
// 48 + (5 - 1) * 468.83 + 222.415 - 720 = 1425.735
const TRAVEL_PX = 1425.735;
const VIEW_H_PX = 852;

const StepCard = React.memo(function StepCard({ step, isMobile = false }) {
  const numColor = step.dark ? "rgba(11,27,43,0.45)" : "rgba(255,255,255,0.35)";
  const chipBg = step.dark ? "rgba(11,27,43,0.14)" : "rgba(255,255,255,0.16)";
  const chipBorder = step.dark ? "rgba(11,27,43,0.25)" : "rgba(255,255,255,0.28)";
  const chipColor = step.dark ? "#0B1B2B" : "#FFFFFF";
  const subColor = step.dark ? "rgba(11,27,43,0.82)" : "rgba(255,255,255,0.9)";
  const artAccent = step.dark ? "#0B1B2B" : "#42A5F5";
  const artBase = step.dark ? "rgba(11,27,43,0.22)" : "rgba(255,255,255,0.22)";

  return (
    <div
      className="process-card"
      style={{
        flex: isMobile ? "1 1 auto" : "0 0 444.83px",
        width: isMobile ? "100%" : "444.83px",
      }}
    >
      <div
        className="process-card-panel"
        style={{
          position: "relative",
          width: "100%",
          height: isMobile ? "auto" : "270.52px",
          aspectRatio: isMobile ? "444.83 / 270.52" : undefined,
          borderRadius: "25px",
          background: STEP_BG[step.variant],
          padding: isMobile ? "22px" : "24px 28px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-num)",
              fontSize: isMobile ? "clamp(3.2rem, 15vw, 4.5rem)" : "84px",
              fontWeight: 600,
              lineHeight: isMobile ? "1" : "92px",
              letterSpacing: "-4px",
              color: numColor,
            }}
          >
            {step.num}
          </span>
          <span
            style={{
              marginTop: isMobile ? "4px" : "10px",
              padding: "5px 12px",
              borderRadius: "9999px",
              background: chipBg,
              border: `1px solid ${chipBorder}`,
              fontSize: "11px",
              fontWeight: 700,
              lineHeight: "16px",
              letterSpacing: "0.8px",
              color: chipColor,
              whiteSpace: "nowrap",
            }}
          >
            {step.chip}
          </span>
        </div>

        <div>
          <p
            style={{
              fontSize: "14px",
              fontWeight: 600,
              lineHeight: "20px",
              color: subColor,
              marginBottom: "14px",
            }}
          >
            {step.sub}
          </p>
          <div className="process-card-art">
            <MockArt
              kind={step.art}
              height={isMobile ? 54 : 68}
              accent={artAccent}
              base={artBase}
            />
          </div>
        </div>
      </div>

      <h3
        style={{
          marginTop: "24px",
          fontFamily: "var(--font-body)",
          fontSize: isMobile ? "22px" : "24px",
          fontWeight: 700,
          lineHeight: "30px",
          letterSpacing: "-0.5px",
          color: "#FFFFFF",
        }}
      >
        {step.title}
      </h3>
      <p
        style={{
          marginTop: "8px",
          fontFamily: "var(--font-body)",
          fontSize: isMobile ? "16px" : "18px",
          lineHeight: isMobile ? "25px" : "28px",
          letterSpacing: "-0.4px",
          color: "var(--text-secondary)",
        }}
      >
        {step.desc}
      </p>
    </div>
  );
});

const ProcessSection = React.memo(function ProcessSection({ k, isMobile, reducedMotion }) {
  const sectionRef = useRef(null);
  const [translateX, setTranslateX] = useState(0);
  const [stickyTop, setStickyTop] = useState(0);

  useEffect(() => {
    if (isMobile || reducedMotion) return undefined;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const m = VIEW_H_PX * k;
      const g = TRAVEL_PX * k;
      const topOffset = m <= vh ? (vh - m) / 2 : vh - m;
      setStickyTop(topOffset);
      const raw = (topOffset - rect.top) / Math.max(1, g);
      const progress = Math.max(0, Math.min(1, raw));
      setTranslateX(-TRAVEL_PX * progress);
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
  }, [k, isMobile, reducedMotion]);

  if (isMobile) {
    return (
      <section
        id="cara-kerja"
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
            textAlign: "center",
            marginBottom: "36px",
          }}
        >
          <span style={{ color: "var(--text-tertiary)" }}>ALUR </span>
          <span style={{ color: "#FFFFFF" }}>SIMULASI</span>
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "42px" }}>
          {PROCESS_STEPS.map((step) => (
            <StepCard key={step.num} step={step} isMobile />
          ))}
        </div>
      </section>
    );
  }

  // Non-pinned horizontal fallback for reduced motion
  if (reducedMotion) {
    return (
      <section
        id="cara-kerja"
        className="home-section"
        style={{ "--design-h": `${VIEW_H_PX}px`, background: "var(--bg-default)" }}
      >
        <div className="home-canvas" style={{ overflowX: "auto" }}>
          <h2
            style={{
              position: "absolute",
              left: 0,
              top: "112px",
              width: "1440px",
              textAlign: "center",
              fontFamily: "var(--font-display)",
              fontSize: "112px",
              fontWeight: 400,
              lineHeight: "112px",
              letterSpacing: "-2px",
            }}
          >
            <span style={{ color: "var(--text-tertiary)" }}>ALUR </span>
            <span style={{ color: "#FFFFFF" }}>SIMULASI</span>
          </h2>
          <div
            style={{
              position: "absolute",
              left: "48px",
              top: "304px",
              display: "flex",
              gap: "24px",
              paddingRight: "48px",
            }}
          >
            {PROCESS_STEPS.map((step) => (
              <StepCard key={step.num} step={step} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const totalHeight = (VIEW_H_PX + TRAVEL_PX) * k;

  return (
    <section
      id="cara-kerja"
      ref={sectionRef}
      style={{
        position: "relative",
        width: "100%",
        height: `${totalHeight}px`,
        background: "var(--bg-default)",
      }}
    >
      <div
        style={{
          position: "sticky",
          top: `${stickyTop}px`,
          width: "100%",
          height: `${VIEW_H_PX * k}px`,
          overflow: "hidden",
        }}
      >
        <div
          className="home-canvas"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "1440px",
            height: `${VIEW_H_PX}px`,
            transform: `scale(${k})`,
            transformOrigin: "top left",
          }}
        >
          <Reveal
            delay={0}
            threshold={0.15}
            reducedMotion={reducedMotion}
            style={{
              position: "absolute",
              left: 0,
              top: "112px",
              width: "1440px",
              textAlign: "center",
            }}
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
              <span style={{ color: "var(--text-tertiary)" }}>ALUR </span>
              <span style={{ color: "#FFFFFF" }}>SIMULASI</span>
            </h2>
          </Reveal>

          <div
            style={{
              position: "absolute",
              left: "48px",
              top: "304px",
              display: "flex",
              gap: "24px",
              transform: `translate3d(${translateX}px, 0, 0)`,
              willChange: "transform",
            }}
          >
            {PROCESS_STEPS.map((step, idx) => (
              <Reveal
                key={step.num}
                delay={150 + idx * 100}
                threshold={0.05}
                reducedMotion={reducedMotion}
              >
                <StepCard step={step} />
              </Reveal>
            ))}
          </div>

          <p
            style={{
              position: "absolute",
              left: "48px",
              top: "768px",
              width: "1344px",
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

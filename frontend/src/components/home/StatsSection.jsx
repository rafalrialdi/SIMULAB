import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ROLES, STATS_ITEMS } from "../../data/roles.js";
import { useInViewOnce } from "../../hooks/useHomepageMotion.js";
import Reveal from "./Reveal.jsx";

const CountUpNumber = React.memo(function CountUpNumber({
  target,
  suffix = "",
  started,
  reducedMotion,
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reducedMotion || !started) return undefined;

    const duration = 1600;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(Math.round(target * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, started, reducedMotion]);

  const displayed = reducedMotion ? target : value;

  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {displayed}
      {suffix}
    </span>
  );
});

const StatsSection = React.memo(function StatsSection({ isMobile, reducedMotion }) {
  const [countRef, countVisible] = useInViewOnce(0.25, reducedMotion);

  return (
    <section id="angka" className="stats-section" ref={countRef}>
      {isMobile ? (
        <div style={{ overflow: "hidden", marginBottom: "8px" }}>
          <div className="stats-marquee-track">
            {[0, 1, 2].map((copy) => (
              <span
                key={copy}
                aria-hidden={copy > 0}
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(2.8rem, 13vw, 4.2rem)",
                  lineHeight: 1,
                  letterSpacing: "-0.015em",
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                SEMUA TAHAP PUNYA <span style={{ color: "var(--primary-tint)" }}>BOBOT</span> ANGKA
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="home-container">
          <Reveal delay={100} threshold={0.15} reducedMotion={reducedMotion}>
            <h2 className="stats-title">
              SEMUA TAHAP PUNYA{" "}
              <span style={{ color: "var(--primary-tint)" }}>BOBOT</span> ANGKA
            </h2>
          </Reveal>
        </div>
      )}

      <div className="home-container">
        <div className="stats-grid">
          {STATS_ITEMS.map((item, idx) => (
            <Reveal
              key={item.title}
              delay={120 + idx * 100}
              threshold={0.15}
              reducedMotion={reducedMotion}
            >
              <div>
                <div className="stats-num">
                  <CountUpNumber
                    target={item.value}
                    suffix={item.suffix}
                    started={countVisible}
                    reducedMotion={reducedMotion}
                  />
                </div>
                <div className="stats-col-body">
                  <h3 className="stats-col-title">{item.title}</h3>
                  <p className="stats-col-text">{item.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="stats-roles-block">
          <p className="stats-roles-label">8 ROLE YANG TERSEDIA</p>
          <div className="stats-roles-pills">
            {ROLES.map((role) => (
              <Link key={role.slug} to={`/simulasi/${role.slug}`} className="stats-role-pill">
                {role.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

export default StatsSection;

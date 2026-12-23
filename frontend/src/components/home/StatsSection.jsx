import React, { useState, useEffect, useMemo } from "react";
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
      // easeOutQuart: 1 - (1 - t)^4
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
  const [countRef, countVisible] = useInViewOnce(0.3, reducedMotion);

  const row1 = useMemo(() => ROLES.slice(0, 4), []);
  const row2 = useMemo(() => ROLES.slice(4), []);

  if (isMobile) {
    return (
      <section
        id="angka"
        style={{
          background: "var(--secondary)",
          paddingBlock: "clamp(3rem, 10vw, 4.5rem)",
          overflow: "hidden",
        }}
      >
        {/* Mobile marquee title */}
        <div style={{ overflow: "hidden", marginBottom: "36px" }}>
          <div className="stats-marquee-track">
            {[0, 1, 2].map((copy) => (
              <span
                key={copy}
                aria-hidden={copy > 0}
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(2.8rem, 13vw, 4.2rem)",
                  lineHeight: 1,
                  letterSpacing: "-1px",
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                SEMUA TAHAP PUNYA <span style={{ color: "var(--primary-tint)" }}>BOBOT</span> ANGKA
              </span>
            ))}
          </div>
        </div>

        <div
          ref={countRef}
          style={{
            paddingInline: "clamp(1rem, 5vw, 2rem)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "28px 18px",
          }}
        >
          {STATS_ITEMS.map((item) => (
            <div key={item.title}>
              <div
                style={{
                  fontFamily: "var(--font-num)",
                  fontSize: "clamp(3rem, 14vw, 4.5rem)",
                  fontWeight: 600,
                  lineHeight: 1.05,
                  letterSpacing: "-3px",
                  color: "#FFFFFF",
                }}
              >
                <CountUpNumber
                  target={item.value}
                  suffix={item.suffix}
                  started={countVisible}
                  reducedMotion={reducedMotion}
                />
              </div>
              <div
                style={{
                  marginTop: "14px",
                  paddingTop: "14px",
                  borderTop: "1px solid rgba(255,255,255,0.35)",
                }}
              >
                <h3 style={{ fontSize: "17px", fontWeight: 700, color: "#FFFFFF" }}>
                  {item.title}
                </h3>
                <p
                  style={{
                    marginTop: "6px",
                    fontSize: "13px",
                    lineHeight: "19px",
                    color: "rgba(255,255,255,0.82)",
                  }}
                >
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "36px", paddingInline: "clamp(1rem, 5vw, 2rem)" }}>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.4px",
              color: "rgba(255,255,255,0.65)",
              marginBottom: "14px",
            }}
          >
            8 ROLE YANG TERSEDIA
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {ROLES.map((role) => (
              <Link
                key={role.slug}
                to={`/simulasi/${role.slug}`}
                className="stats-role-pill"
                style={{ fontSize: "12px", padding: "6px 12px" }}
              >
                {role.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="angka"
      className="home-section"
      style={{
        "--design-h": "800px",
        background: "var(--secondary)",
      }}
    >
      <div className="home-canvas" ref={countRef}>
        <Reveal
          delay={120}
          threshold={0.15}
          reducedMotion={reducedMotion}
          style={{
            position: "absolute",
            left: 0,
            top: "64px",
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
              color: "#FFFFFF",
            }}
          >
            SEMUA TAHAP PUNYA{" "}
            <span style={{ color: "var(--primary-tint)" }}>BOBOT</span> ANGKA
          </h2>
        </Reveal>

        {STATS_ITEMS.map((item, idx) => (
          <Reveal
            key={item.title}
            delay={120 + idx * 100}
            threshold={0.15}
            reducedMotion={reducedMotion}
            style={{
              position: "absolute",
              left: `${48 + idx * 341}px`,
              top: "330px",
              width: "321px",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-num)",
                fontSize: "112px",
                fontWeight: 600,
                lineHeight: "148px",
                letterSpacing: "-6px",
                color: "#FFFFFF",
              }}
            >
              <CountUpNumber
                target={item.value}
                suffix={item.suffix}
                started={countVisible}
                reducedMotion={reducedMotion}
              />
            </div>
            <div
              style={{
                marginTop: "30px",
                borderTop: "1px solid rgba(255,255,255,0.35)",
                paddingTop: "36px",
              }}
            >
              <h3
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "24px",
                  fontWeight: 700,
                  lineHeight: "30px",
                  letterSpacing: "-0.5px",
                  color: "#FFFFFF",
                }}
              >
                {item.title}
              </h3>
              <p
                style={{
                  marginTop: "8px",
                  fontFamily: "var(--font-body)",
                  fontSize: "16px",
                  lineHeight: "24px",
                  color: "rgba(255,255,255,0.8)",
                }}
              >
                {item.text}
              </p>
            </div>
          </Reveal>
        ))}

        {/* Bottom 2 rows of clickable role pills */}
        <p
          style={{
            position: "absolute",
            left: "48px",
            top: "638px",
            fontFamily: "var(--font-body)",
            fontSize: "11px",
            fontWeight: 700,
            lineHeight: "16px",
            letterSpacing: "1.4px",
            color: "rgba(255,255,255,0.6)",
          }}
        >
          8 ROLE YANG TERSEDIA
        </p>

        <div
          style={{
            position: "absolute",
            left: "48px",
            top: "668px",
            display: "flex",
            gap: "8px",
          }}
        >
          {row1.map((role) => (
            <Link key={role.slug} to={`/simulasi/${role.slug}`} className="stats-role-pill">
              {role.name}
            </Link>
          ))}
        </div>

        <div
          style={{
            position: "absolute",
            left: "48px",
            top: "712px",
            display: "flex",
            gap: "8px",
          }}
        >
          {row2.map((role) => (
            <Link key={role.slug} to={`/simulasi/${role.slug}`} className="stats-role-pill">
              {role.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
});

export default StatsSection;

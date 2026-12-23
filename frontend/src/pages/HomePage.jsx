import React, { useCallback, useMemo } from "react";
import { useViewportScale, useReducedMotion } from "../hooks/useHomepageMotion.js";
import HomeHeader from "../components/home/HomeHeader.jsx";
import HeroSection from "../components/home/HeroSection.jsx";
import StatsSection from "../components/home/StatsSection.jsx";
import AboutSection from "../components/home/AboutSection.jsx";
import ScoringSection from "../components/home/ScoringSection.jsx";
import ProcessSection from "../components/home/ProcessSection.jsx";
import ExamplesSection from "../components/home/ExamplesSection.jsx";
import FinalCtaSection from "../components/home/FinalCtaSection.jsx";
import HomeFooter from "../components/home/HomeFooter.jsx";
import "../styles/homepage.css";

export default function HomePage() {
  const { k, isMobile, viewportHeight } = useViewportScale();
  const reducedMotion = useReducedMotion();

  const rootStyle = useMemo(
    () => ({
      "--k": k,
    }),
    [k]
  );

  const handleAnchorClick = useCallback((e, href) => {
    if (!href?.startsWith("#")) return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="home-page" style={rootStyle}>
      <HomeHeader isMobile={isMobile} onAnchorClick={handleAnchorClick} />
      <main>
        <HeroSection
          k={k}
          viewportHeight={viewportHeight}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
        <StatsSection isMobile={isMobile} reducedMotion={reducedMotion} />
        <AboutSection isMobile={isMobile} reducedMotion={reducedMotion} />
        <ScoringSection isMobile={isMobile} reducedMotion={reducedMotion} />
        <ProcessSection k={k} isMobile={isMobile} reducedMotion={reducedMotion} />
        <ExamplesSection k={k} isMobile={isMobile} reducedMotion={reducedMotion} />
        <FinalCtaSection isMobile={isMobile} reducedMotion={reducedMotion} />
      </main>
      <HomeFooter
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onAnchorClick={handleAnchorClick}
      />
    </div>
  );
}

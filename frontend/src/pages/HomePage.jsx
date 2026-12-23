import React, { useCallback, useLayoutEffect } from "react";
import { useViewportInfo, useReducedMotion } from "../hooks/useHomepageMotion.js";
import { scrollToSelector, scrollToTopImmediate } from "../lib/lenis.js";
import HomeHeader from "../components/home/HomeHeader.jsx";
import HomeAmbientBg from "../components/home/HomeAmbientBg.jsx";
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
  const { isMobile, isTabletOrBelow } = useViewportInfo();
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (!window.location.hash) {
      scrollToTopImmediate();
    }
  }, []);

  const handleAnchorClick = useCallback((e, href) => {
    if (!href?.startsWith("#")) return;
    e.preventDefault();
    scrollToSelector(href);
  }, []);

  return (
    <div className="home-page">
      <HomeAmbientBg reducedMotion={reducedMotion} />
      <HomeHeader isMobile={isMobile} onAnchorClick={handleAnchorClick} />
      <main className="home-main">
        <HeroSection
          isTabletOrBelow={isTabletOrBelow}
          reducedMotion={reducedMotion}
        />
        <StatsSection isMobile={isMobile} reducedMotion={reducedMotion} />
        <AboutSection isTabletOrBelow={isTabletOrBelow} reducedMotion={reducedMotion} />
        <ScoringSection isTabletOrBelow={isTabletOrBelow} reducedMotion={reducedMotion} />
        <ProcessSection isTabletOrBelow={isTabletOrBelow} reducedMotion={reducedMotion} />
        <ExamplesSection isMobile={isMobile} reducedMotion={reducedMotion} />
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

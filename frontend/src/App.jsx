import React, { useEffect, useLayoutEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import ThemeToggle from "./components/ThemeToggle.jsx";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import HomePage from "./pages/HomePage.jsx";
import PilihRolePage from "./pages/PilihRolePage.jsx";
import SimulasiPage from "./pages/SimulasiPage.jsx";
import { useReducedMotion } from "./hooks/useHomepageMotion.js";
import { setLenisInstance, scrollToTopImmediate } from "./lib/lenis.js";

function SmoothScrollManager() {
  const { pathname, hash, key } = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setLenisInstance(null);
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      allowNestedScroll: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    setLenisInstance(lenis);

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      setLenisInstance(null);
      lenis.destroy();
    };
  }, [reducedMotion]);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (hash) return;
    scrollToTopImmediate();
  }, [pathname, hash, key]);

  return null;
}

export default function App() {
  return (
    <>
      <SmoothScrollManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pilih" element={<PilihRolePage />} />
        <Route path="/simulasi/:slug" element={<SimulasiPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ThemeToggle />
    </>
  );
}

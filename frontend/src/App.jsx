import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { Routes, Route, Navigate, Link, useLocation, useParams } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import HomePage from "./pages/HomePage.jsx";
import PilihRolePage from "./pages/PilihRolePage.jsx";
import { ROLES } from "./data/roles.js";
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

const placeholderStyle = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "16px",
  background: "var(--bg-default)",
  color: "var(--text-primary)",
  padding: "24px",
  textAlign: "center",
  fontFamily: "var(--font-sans)",
};

const placeholderBtnStyle = {
  padding: "12px 24px",
  borderRadius: "10px",
  background: "var(--grad-cta)",
  color: "#FFFFFF",
  fontWeight: 700,
  fontSize: "13px",
  letterSpacing: "0.8px",
  textTransform: "uppercase",
};

const SimulasiPlaceholder = React.memo(function SimulasiPlaceholder() {
  const { slug } = useParams();
  const role = useMemo(() => ROLES.find((item) => item.slug === slug), [slug]);

  if (!role) {
    return <Navigate to="/pilih" replace />;
  }

  return (
    <main style={placeholderStyle}>
      <p style={{ color: "var(--primary)", fontSize: "12px", fontWeight: 700, letterSpacing: "1.4px" }}>
        FASE 3 · SEGERA DIBUAT
      </p>
      <h1 style={{ fontSize: "36px", fontWeight: 700 }}>Simulasi {role.name}</h1>
      <p style={{ color: "var(--text-secondary)", maxWidth: "460px" }}>
        Slug rute: <code>/simulasi/{role.slug}</code>. Halaman simulasi 5 tahap akan dibangun setelah halaman Pilih Role.
      </p>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
        <Link to="/" style={placeholderBtnStyle}>
          ← Kembali ke Homepage
        </Link>
        <Link
          to="/pilih"
          style={{
            padding: "12px 24px",
            borderRadius: "10px",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            fontWeight: 600,
            fontSize: "13px",
          }}
        >
          Ke Pilih Role
        </Link>
      </div>
    </main>
  );
});

export default function App() {
  return (
    <>
      <SmoothScrollManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/pilih" element={<PilihRolePage />} />
        <Route path="/simulasi/:slug" element={<SimulasiPlaceholder />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

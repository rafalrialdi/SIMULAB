import { useState, useEffect, useRef } from "react";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event) => setReduced(event.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  return reduced;
}

export function useViewportScale() {
  const [state, setState] = useState(() => {
    if (typeof window === "undefined") {
      return { k: 1, isMobile: false, viewportHeight: 900 };
    }
    const width = document.documentElement.clientWidth || window.innerWidth;
    return {
      k: width / 1440,
      isMobile: width < 768,
      viewportHeight: window.innerHeight,
    };
  });

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const width = document.documentElement.clientWidth || window.innerWidth;
      const height = window.innerHeight;
      setState((prev) => {
        const nextK = width / 1440;
        const nextMobile = width < 768;
        if (
          Math.abs(prev.k - nextK) < 0.0005 &&
          prev.isMobile === nextMobile &&
          prev.viewportHeight === height
        ) {
          return prev;
        }
        return { k: nextK, isMobile: nextMobile, viewportHeight: height };
      });
    };

    const onResize = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return state;
}

export function useInViewOnce(threshold = 0.15, reducedMotion = false) {
  const ref = useRef(null);
  const [observed, setObserved] = useState(false);

  useEffect(() => {
    if (reducedMotion || observed) return undefined;
    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setObserved(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const shouldReveal = entries.some(
          (entry) =>
            entry.isIntersecting ||
            entry.boundingClientRect.top < (window.innerHeight || 900)
        );
        if (shouldReveal) {
          setObserved(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px 60px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, reducedMotion, observed]);

  return [ref, reducedMotion || observed];
}

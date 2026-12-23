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

export function useViewportInfo() {
  const [state, setState] = useState(() => {
    if (typeof window === "undefined") {
      return { width: 1440, height: 900, isMobile: false, isTabletOrBelow: false };
    }
    const width = document.documentElement.clientWidth || window.innerWidth;
    const height = window.innerHeight;
    return {
      width,
      height,
      isMobile: width < 768,
      isTabletOrBelow: width < 1024,
    };
  });

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const width = document.documentElement.clientWidth || window.innerWidth;
      const height = window.innerHeight;
      setState((prev) => {
        if (prev.width === width && prev.height === height) return prev;
        return {
          width,
          height,
          isMobile: width < 768,
          isTabletOrBelow: width < 1024,
        };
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

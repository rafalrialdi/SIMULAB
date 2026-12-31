import React, { useRef, useState } from "react";
import CtaButton from "./CtaButton.jsx";
import Reveal from "./Reveal.jsx";
import { CAREER_PHOTOS } from "./CareerPhotos.jsx";

function CareerFolder() {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const pointerType = useRef("");
  const open = hovered || pinned;

  function close() {
    setHovered(false);
    setPinned(false);
  }

  return (
    <button
      type="button"
      className="career-folder"
      data-open={open}
      aria-label={open ? "Tutup folder profesi" : "Buka folder profesi"}
      aria-expanded={open}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") close();
      }}
      onPointerDown={(event) => { pointerType.current = event.pointerType; }}
      onClick={(event) => {
        if (event.detail === 0 || pointerType.current === "touch") {
          setPinned((value) => !value);
        }
      }}
      onBlur={() => setPinned(false)}
      onKeyDown={(event) => { if (event.key === "Escape") close(); }}
    >
      <span className="career-folder-back" aria-hidden="true" />
      <span className="career-folder-photos" aria-hidden="true">
        {CAREER_PHOTOS.map((photo, i) => (
          <img key={photo.alt} src={photo.src} alt="" draggable={false}
            width="480" height="640" style={{ "--i": i, "--offset": i - 3.5, "--distance": Math.abs(i - 3.5) }} />
        ))}
      </span>
      <span className="career-folder-front" aria-hidden="true" />
    </button>
  );
}

export default function HeroSection({ reducedMotion = false }) {
  return (
    <section id="home" className="home-hero">
      <div className="home-container home-hero-inner">
        <div className="home-hero-grid">
          <div className="home-hero-copy">
            <h1 className="home-hero-title" aria-label="Simulasi Kerja Berbasis AI">
              <div className="home-hero-first-lines">
                <Reveal delay={0} threshold={0.05} reducedMotion={reducedMotion}>
                  <span className="home-hero-line1">SIMULASI</span>
                </Reveal>
                <Reveal delay={100} threshold={0.05} reducedMotion={reducedMotion}>
                  <span className="home-hero-line2">KERJA</span>
                </Reveal>
              </div>
              <Reveal delay={200} threshold={0.05} reducedMotion={reducedMotion}>
                <span className="home-hero-line3">BERBASIS AI</span>
              </Reveal>
            </h1>
            <Reveal delay={280} threshold={0.05} reducedMotion={reducedMotion}>
              <div className="home-hero-cta-wrap"><CtaButton to="/pilih" /></div>
            </Reveal>
          </div>
          <Reveal delay={160} threshold={0.05} reducedMotion={reducedMotion}>
            <CareerFolder />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

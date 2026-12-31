import React, { useState } from "react";
import CtaButton from "./CtaButton.jsx";
import Reveal from "./Reveal.jsx";
import { CAREER_PHOTOS } from "./CareerPhotos.jsx";
import folder from "../../assets/profesi/career-folder.webp";

function CareerFolder({ reducedMotion }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="career-folder" data-open={open} onPointerLeave={(e) => {
      if (e.pointerType === "mouse") setOpen(false);
    }}>
      <div className="career-folder-back" aria-hidden="true" />
      <div className="career-folder-photos" aria-hidden="true">
        {CAREER_PHOTOS.map((photo, i) => (
          <img key={photo.alt} src={photo.src} alt="" draggable={false}
            style={{ "--i": i, "--offset": i - 3.5 }} />
        ))}
      </div>
      <button type="button" className="career-folder-trigger"
        aria-label={open ? "Tutup folder profesi" : "Buka folder profesi"}
        aria-expanded={open} onClick={() => setOpen((value) => !value)}
        onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
        data-reduced-motion={reducedMotion}>
        <img src={folder} alt="" draggable={false} />
      </button>
    </div>
  );
}

export default function HeroSection({ reducedMotion = false }) {
  return (
    <section id="home" className="home-hero">
      <div className="home-container home-hero-inner">
        <div className="home-hero-grid">
          <div className="home-hero-copy">
            <h1 className="home-hero-title">
              <Reveal delay={0} threshold={0.05} reducedMotion={reducedMotion}>
                <span className="home-hero-line1">SIMULASI</span>
              </Reveal>
              <Reveal delay={100} threshold={0.05} reducedMotion={reducedMotion}>
                <span className="home-hero-line2">KERJA</span>
              </Reveal>
              <Reveal delay={200} threshold={0.05} reducedMotion={reducedMotion}>
                <span className="home-hero-line3">BERBASIS AI</span>
              </Reveal>
            </h1>
            <Reveal delay={280} threshold={0.05} reducedMotion={reducedMotion}>
              <div className="home-hero-cta-wrap"><CtaButton to="/pilih" /></div>
            </Reveal>
          </div>
          <Reveal delay={160} threshold={0.05} reducedMotion={reducedMotion}>
            <CareerFolder reducedMotion={reducedMotion} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

import React, { useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROLES } from "../data/roles.js";
import logoWhite from "../assets/simulab-logo-white.svg";
import "../styles/pilih-role.css";

const BannerMotif = React.memo(function BannerMotif() {
  const dotsLeft = useMemo(() => {
    const pts = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        pts.push({ x: 164 + c * 22, y: 27 + r * 24 });
      }
    }
    return pts;
  }, []);

  const dotsCenter = useMemo(() => {
    const pts = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        pts.push({ x: 636 + c * 22, y: 27 + r * 24 });
      }
    }
    return pts;
  }, []);

  const dotsRight = useMemo(() => {
    const pts = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        pts.push({ x: 1068 + c * 22, y: 27 + r * 24 });
      }
    }
    return pts;
  }, []);

  return (
    <div className="pilih-banner pilih-reveal" style={{ "--d": "90ms" }} aria-hidden="true">
      <svg
        className="pilih-banner-svg"
        viewBox="0 0 1344 102"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle diagonal ribbons */}
        <g opacity="0.14" fill="#FFFFFF">
          <polygon points="-40,0 120,0 260,102 100,102" />
          <polygon points="210,0 280,0 420,102 350,102" />
          <polygon points="480,0 590,0 730,102 620,102" />
          <polygon points="790,0 850,0 990,102 930,102" />
          <polygon points="1030,0 1180,0 1320,102 1170,102" />
        </g>

        {/* Concentric rings (left, center, right) */}
        <g stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.2">
          <circle cx="46" cy="51" r="68" />
          <circle cx="46" cy="51" r="108" />
          <circle cx="672" cy="51" r="68" />
          <circle cx="672" cy="51" r="108" />
          <circle cx="1298" cy="51" r="68" />
          <circle cx="1298" cy="51" r="108" />
        </g>

        {/* Dot matrices */}
        <g fill="#FFFFFF" fillOpacity="0.34">
          {dotsLeft.map((p, idx) => (
            <circle key={`l-${idx}`} cx={p.x} cy={p.y} r="2.2" />
          ))}
          {dotsCenter.map((p, idx) => (
            <circle key={`c-${idx}`} cx={p.x} cy={p.y} r="2.2" />
          ))}
          {dotsRight.map((p, idx) => (
            <circle key={`r-${idx}`} cx={p.x} cy={p.y} r="2.2" />
          ))}
        </g>

        {/* 6 crisp plus signs */}
        <g stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round">
          {[
            [102, 51],
            [404, 34],
            [494, 72],
            [850, 72],
            [938, 34],
            [1242, 51],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <line x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} />
              <line x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
});

const RoleCard = React.memo(function RoleCard({ role, index, onSelect }) {
  const handleClick = useCallback(() => {
    onSelect(role.slug);
  }, [onSelect, role.slug]);

  const cardStyle = useMemo(
    () => ({ "--d": `${300 + index * 65}ms` }),
    [index]
  );

  return (
    <div className="role-card-wrap pilih-reveal" style={cardStyle}>
      <button
        type="button"
        className="role-card"
        onClick={handleClick}
        aria-label={`Pilih role ${role.name}`}
      >
        <div className="role-card-top">
          <span className="role-card-cat">{role.pilihCategory}</span>
          <h2 className="role-card-name">{role.name}</h2>
          <p className="role-card-desc">{role.pilihDesc}</p>
        </div>

        <div className="role-card-bottom">
          <div className="role-card-meta-row">
            <div>
              <span className="role-card-meta-label">Tugas</span>
              <span className="role-card-meta-val">3 tugas</span>
            </div>
            <div>
              <span className="role-card-meta-label">Aspek</span>
              <span className="role-card-meta-val">{role.pilihAspect}</span>
            </div>
          </div>

          <div className="role-card-action">
            <svg
              className="role-card__icon"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <circle className="icon-bg" cx="128" cy="128" r="96" />
              <circle className="icon-stroke" cx="128" cy="128" r="96" strokeWidth="16" />
              <polyline
                className="icon-stroke"
                points="134.1 161.9 168 128 134.1 94.1"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line
                className="icon-stroke"
                x1="88"
                y1="128"
                x2="168"
                y2="128"
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </button>
    </div>
  );
});

export default function PilihRolePage() {
  const navigate = useNavigate();

  const handleSelectRole = useCallback(
    (slug) => {
      navigate(`/simulasi/${slug}`);
    },
    [navigate]
  );

  return (
    <div className="pilih-page">
      <div className="pilih-container">
        {/* Floating Header Bar (FigCraft 3141) */}
        <header className="pilih-header pilih-header-in" style={{ "--d": "0ms" }}>
          <Link to="/" className="pilih-brand" aria-label="Kembali ke Homepage SimuLab">
            <img src={logoWhite} alt="Logo SimuLab" width={36} height={36} />
            <span className="pilih-brand-text">SIMULAB</span>
          </Link>

          <span className="pilih-theme-icon" aria-hidden="true" title="Mode Gelap">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
            </svg>
          </span>
        </header>

        {/* Blue Geometric Motif Banner (FigCraft 3145) */}
        <BannerMotif />

        {/* Heading (FigCraft 3208 & 3209) */}
        <section className="pilih-heading" aria-labelledby="pilih-role-heading">
          <h1 id="pilih-role-heading" className="pilih-title pilih-reveal" style={{ "--d": "170ms" }}>
            Pilih Role
          </h1>
          <p className="pilih-subtitle pilih-reveal" style={{ "--d": "240ms" }}>
            Pilih satu role untuk memulai simulasi kerja.
          </p>
        </section>

        {/* 8-Card Grid */}
        <main className="pilih-grid" aria-label="Daftar 8 role pekerjaan">
          {ROLES.map((role, index) => (
            <RoleCard key={role.slug} role={role} index={index} onSelect={handleSelectRole} />
          ))}
        </main>
      </div>
    </div>
  );
}

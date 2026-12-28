import React, { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ROLES } from "../data/roles.js";
import { useReducedMotion } from "../hooks/useHomepageMotion.js";
import HomeAmbientBg from "../components/home/HomeAmbientBg.jsx";
import logoWhite from "../assets/simulab-logo-white.svg";
import "../styles/pilih-role.css";

const EXPO_EASE = [0.16, 1, 0.3, 1];
const CARD_INITIAL = { opacity: 0, y: 34, scale: 0.94, filter: "blur(8px)" };
const CARD_ANIMATE = { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" };
const CARD_EXIT = {
  opacity: 0,
  y: -12,
  scale: 0.92,
  filter: "blur(6px)",
  transition: { duration: 0.22, delay: 0, ease: EXPO_EASE },
};
const CARD_TAP = { scale: 0.98 };
const LAYOUT_SPRING = { type: "spring", stiffness: 320, damping: 28, mass: 0.85 };

const RoleCardButton = React.memo(function RoleCardButton({ role, onSelect }) {
  const handleClick = useCallback(() => {
    onSelect(role.slug);
  }, [onSelect, role.slug]);

  return (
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
  );
});

export default function PilihRolePage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [hasInteractedSearch, setHasInteractedSearch] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredRoles = useMemo(() => {
    if (!normalizedQuery) return ROLES;
    return ROLES.filter((role) => {
      const haystack = [
        role.name,
        role.pilihCategory,
        role.pilihDesc,
        role.pilihAspect,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const handleSearchChange = useCallback((e) => {
    setQuery(e.target.value);
    setHasInteractedSearch(true);
  }, []);

  const handleClearSearch = useCallback(() => {
    setQuery("");
    setHasInteractedSearch(true);
  }, []);

  const handleSelectRole = useCallback(
    (slug) => {
      navigate(`/simulasi/${slug}`);
    },
    [navigate]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="pilih-page">
        <HomeAmbientBg reducedMotion={reducedMotion} />
        <div className="pilih-container">
          {/* Floating Header Bar (FigCraft 3141) */}
          <motion.header
            className="pilih-header"
            initial={{ opacity: 0, y: -18, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.75, ease: EXPO_EASE }}
          >
            <Link to="/" className="pilih-brand" aria-label="Kembali ke Homepage SimuLab">
              <img src={logoWhite} alt="Logo SimuLab" width={36} height={36} />
              <span className="pilih-brand-text">SIMULAB</span>
            </Link>

            <span className="pilih-theme-icon" aria-hidden="true" title="Mode Gelap">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
              </svg>
            </span>
          </motion.header>

          {/* Search Bar (Mentari dark input style) */}
          <motion.div
            className="pilih-search-wrap"
            initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.75, delay: 0.08, ease: EXPO_EASE }}
          >
            <label htmlFor="pilih-role-search" className="pilih-sr-only">
              Cari role pekerjaan
            </label>
            <div className="pilih-search-box">
              <svg
                className="pilih-search-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="11"
                  cy="11"
                  r="7"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M20 20L16.2 16.2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              <input
                id="pilih-role-search"
                type="search"
                className="pilih-search-input"
                placeholder="Pencarian"
                value={query}
                onChange={handleSearchChange}
                autoComplete="off"
                spellCheck={false}
              />

              {query && (
                <button
                  type="button"
                  className="pilih-search-clear"
                  onClick={handleClearSearch}
                  aria-label="Hapus pencarian"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M18 6L6 18M6 6L18 18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </motion.div>

          {/* Heading — Editorial Display Typography */}
          <section className="pilih-heading" aria-labelledby="pilih-role-heading">
            <motion.h1
              id="pilih-role-heading"
              className="pilih-title"
              initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.78, delay: 0.14, ease: EXPO_EASE }}
            >
              <span className="pilih-title-lead">PILIH </span>
              <span className="pilih-title-accent">ROLE</span>
            </motion.h1>
            <motion.p
              className="pilih-subtitle"
              initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.78, delay: 0.2, ease: EXPO_EASE }}
            >
              Pilih satu role untuk memulai simulasi kerja.
            </motion.p>
          </section>

          {/* Motion-powered Role Cards Grid */}
          <main className="pilih-grid" aria-label="Daftar role pekerjaan">
            <AnimatePresence mode="popLayout">
              {filteredRoles.length > 0 ? (
                filteredRoles.map((role, index) => {
                  const delay = hasInteractedSearch ? index * 0.04 : 0.24 + index * 0.055;
                  return (
                    <motion.div
                      key={role.slug}
                      layout="position"
                      className="role-card-wrap"
                      initial={CARD_INITIAL}
                      animate={CARD_ANIMATE}
                      exit={CARD_EXIT}
                      whileTap={CARD_TAP}
                      transition={{
                        layout: LAYOUT_SPRING,
                        opacity: { duration: hasInteractedSearch ? 0.42 : 0.72, delay, ease: EXPO_EASE },
                        y: { duration: hasInteractedSearch ? 0.48 : 0.8, delay, ease: EXPO_EASE },
                        scale: { duration: hasInteractedSearch ? 0.45 : 0.78, delay, ease: EXPO_EASE },
                        filter: { duration: hasInteractedSearch ? 0.42 : 0.75, delay, ease: EXPO_EASE },
                      }}
                    >
                      <RoleCardButton role={role} onSelect={handleSelectRole} />
                    </motion.div>
                  );
                })
              ) : (
                <motion.div
                  key="pilih-empty"
                  layout="position"
                  className="pilih-empty"
                  initial={{ opacity: 0, y: 20, scale: 0.97, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, scale: 0.97, filter: "blur(4px)", transition: { duration: 0.2 } }}
                  transition={{ duration: 0.45, ease: EXPO_EASE }}
                >
                  <svg
                    width="84"
                    height="84"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.45)"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ margin: "0 auto 14px", display: "block" }}
                  >
                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                    <path d="m3.3 7 8.7 5 8.7-5" />
                    <path d="M12 22V12" />
                  </svg>
                  <p className="pilih-empty-title">Role tidak ditemukan</p>
                  <p className="pilih-empty-sub" style={{ marginBottom: 0 }}>
                    0 hasil untuk &ldquo;{query.trim()}&rdquo;
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

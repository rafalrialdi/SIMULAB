import React, { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROLES } from "../data/roles.js";
import logoWhite from "../assets/simulab-logo-white.svg";
import "../styles/pilih-role.css";

const RoleCard = React.memo(function RoleCard({
  role,
  index,
  isSearching,
  onSelect,
}) {
  const handleClick = useCallback(() => {
    onSelect(role.slug);
  }, [onSelect, role.slug]);

  const cardStyle = useMemo(
    () => ({
      "--d": isSearching ? `${index * 55}ms` : `${260 + index * 65}ms`,
    }),
    [index, isSearching]
  );

  return (
    <div
      className={`role-card-wrap ${isSearching ? "pilih-search-in" : "pilih-reveal"}`}
      style={cardStyle}
    >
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

        {/* Search Bar (Mentari dark input style) */}
        <div className="pilih-search-wrap pilih-reveal" style={{ "--d": "80ms" }}>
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
        </div>

        {/* Heading (FigCraft 3208 & 3209) */}
        <section className="pilih-heading" aria-labelledby="pilih-role-heading">
          <h1 id="pilih-role-heading" className="pilih-title pilih-reveal" style={{ "--d": "150ms" }}>
            Pilih Role
          </h1>
          <p className="pilih-subtitle pilih-reveal" style={{ "--d": "210ms" }}>
            Pilih satu role untuk memulai simulasi kerja.
          </p>
        </section>

        {/* Filtered Role Cards Grid */}
        <main className="pilih-grid" aria-label="Daftar role pekerjaan">
          {filteredRoles.length > 0 ? (
            filteredRoles.map((role, index) => (
              <RoleCard
                key={`${normalizedQuery || "all"}-${role.slug}`}
                role={role}
                index={index}
                isSearching={hasInteractedSearch}
                onSelect={handleSelectRole}
              />
            ))
          ) : (
            <div className="pilih-empty pilih-search-in" style={{ "--d": "0ms" }}>
              <p className="pilih-empty-title">Role tidak ditemukan</p>
              <p className="pilih-empty-sub">
                Tidak ada role yang cocok dengan &ldquo;{query.trim()}&rdquo;. Coba kata kunci lain.
              </p>
              <button
                type="button"
                className="pilih-empty-btn"
                onClick={handleClearSearch}
              >
                Tampilkan Semua Role
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

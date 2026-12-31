import React, { useMemo } from "react";

const NADA_MAP = {
  success: {
    teks: "var(--success)",
    tint: "rgba(129, 199, 132, 0.10)",
    garis: "rgba(129, 199, 132, 0.30)",
  },
  warning: {
    teks: "var(--warning)",
    tint: "rgba(255, 213, 79, 0.10)",
    garis: "rgba(255, 213, 79, 0.30)",
  },
  error: {
    teks: "var(--error)",
    tint: "rgba(229, 115, 115, 0.10)",
    garis: "rgba(229, 115, 115, 0.30)",
  },
  primary: {
    teks: "var(--primary)",
    tint: "rgba(66, 165, 245, 0.10)",
    garis: "rgba(66, 165, 245, 0.30)",
  },
};

const getNada = (value) => NADA_MAP[value] ?? NADA_MAP.primary;

const NUMERIC_RE = /^[\s\d.,$%+\-–—/()]+$/;
const isNumericCell = (val) => {
  const s = String(val ?? "").trim();
  return s.length > 0 && /\d/.test(s) && NUMERIC_RE.test(s);
};

const BlokTabel = React.memo(function BlokTabel({ blok }) {
  const sorotMap = useMemo(() => {
    const map = new Map();
    for (const s of blok.sorot ?? []) {
      map.set(`${s.baris}:${s.kolom}`, s.nada);
    }
    return map;
  }, [blok.sorot]);

  const kolom = Array.isArray(blok.kolom) ? blok.kolom : [];
  const baris = Array.isArray(blok.baris) ? blok.baris : [];

  return (
    <div className="sim-block-card">
      {blok.judul && (
        <div className="sim-block-header">
          <span className="sim-block-header-title">{blok.judul}</span>
        </div>
      )}
      <div className="sim-table-scroll" data-lenis-prevent>
        <table className="sim-table">
          <thead>
            <tr>
              {kolom.map((col, idx) => (
                <th key={idx}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {baris.map((row, rIdx) => (
              <tr key={rIdx}>
                {kolom.map((_, cIdx) => {
                  const raw = Array.isArray(row) ? row[cIdx] : "";
                  const text = String(raw ?? "").trim();
                  const toneKey = sorotMap.get(`${rIdx}:${cIdx}`);
                  const tone = toneKey ? getNada(toneKey) : null;
                  const numeric = isNumericCell(text);

                  return (
                    <td
                      key={cIdx}
                      className={numeric ? "sim-table-num" : undefined}
                      style={
                        tone
                          ? {
                              backgroundColor: tone.tint,
                              color: tone.teks,
                              fontWeight: 600,
                            }
                          : undefined
                      }
                    >
                      {text ? text : <span className="sim-table-empty">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

const BlokMetrik = React.memo(function BlokMetrik({ blok }) {
  const items = Array.isArray(blok.items) ? blok.items : [];
  if (items.length === 0) return null;

  return (
    <div className="sim-metrics-row">
      {items.map((item, idx) => {
        const tone = getNada(item.nada);
        const borderColor =
          item.nada && item.nada !== "primary"
            ? tone.garis
            : "rgba(255, 255, 255, 0.2)";

        return (
          <div key={idx} className="sim-metric-card" style={{ borderColor }}>
            <span className="sim-metric-label">{item.label}</span>
            <div className="sim-metric-val-row">
              <span className="sim-metric-val">{item.nilai}</span>
              {item.badge && (
                <span
                  className="sim-metric-badge"
                  style={{ backgroundColor: tone.tint, color: tone.teks }}
                >
                  {item.badge}
                </span>
              )}
            </div>
            {item.catatan && <span className="sim-metric-note">{item.catatan}</span>}
          </div>
        );
      })}
    </div>
  );
});

const BlokDaftar = React.memo(function BlokDaftar({ blok }) {
  const items = Array.isArray(blok.items) ? blok.items : [];
  if (items.length === 0) return null;

  return (
    <div className="sim-list-card">
      {blok.judul && <h3 className="sim-list-title">{blok.judul}</h3>}
      <ul className="sim-list-items">
        {items.map((text, idx) => (
          <li key={idx} className="sim-list-item">
            <span className="sim-list-dot" aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
});

const BlokKode = React.memo(function BlokKode({ blok }) {
  const sorotMap = useMemo(() => {
    const map = new Map();
    for (const s of blok.sorot ?? []) {
      map.set(s.baris, s.nada);
    }
    return map;
  }, [blok.sorot]);

  const baris = Array.isArray(blok.baris) ? blok.baris : [];

  return (
    <div className="sim-block-card">
      <div className="sim-block-header">
        <span className="sim-block-header-title">{blok.judul || "snippet"}</span>
        {blok.bahasa && <span className="sim-block-header-lang">{blok.bahasa}</span>}
      </div>
      <div className="sim-code-scroll" data-lenis-prevent>
        {baris.map((line, idx) => {
          const toneKey = sorotMap.get(idx);
          const tone = toneKey ? getNada(toneKey) : null;
          const lineNo = String(idx + 1).padStart(2, "0");

          return (
            <div
              key={idx}
              className="sim-code-line"
              style={tone ? { backgroundColor: tone.tint } : undefined}
            >
              <span
                className="sim-code-accent"
                style={{ backgroundColor: tone ? tone.teks : "transparent" }}
                aria-hidden="true"
              />
              <span className="sim-code-num">{lineNo}</span>
              <span
                className="sim-code-text"
                style={tone ? { color: tone.teks, fontWeight: 700 } : undefined}
              >
                {line}
              </span>
            </div>
          );
        })}
      </div>
      {blok.catatan && <p className="sim-code-note">{blok.catatan}</p>}
    </div>
  );
});

const BlokSorotan = React.memo(function BlokSorotan({ blok }) {
  const items = Array.isArray(blok.items) ? blok.items : [];
  if (items.length === 0) return null;

  return (
    <div className="sim-sorotan-card">
      {blok.judul && <h3 className="sim-list-title">{blok.judul}</h3>}
      {items.map((item, idx) => {
        const tone = getNada(item.nada);
        return (
          <div
            key={idx}
            className="sim-sorotan-item"
            style={{
              backgroundColor: tone.tint,
              border: `1px solid ${tone.garis}`,
            }}
          >
            {item.label && (
              <span className="sim-sorotan-label" style={{ color: tone.teks }}>
                {item.label}
              </span>
            )}
            <p className="sim-sorotan-text">{item.isi}</p>
          </div>
        );
      })}
    </div>
  );
});

const BlokPanel = React.memo(function BlokPanel({ blok }) {
  const items = Array.isArray(blok.items) ? blok.items : [];
  if (items.length === 0) return null;

  return (
    <div className="sim-panel-row">
      {items.map((item, idx) => (
        <div key={idx} className="sim-info-panel">
          {item.judul && <h3 className="sim-info-panel-title">{item.judul}</h3>}
          <p className="sim-info-panel-text">{item.isi}</p>
        </div>
      ))}
    </div>
  );
});

const BlokKomentar = React.memo(function BlokKomentar({ blok }) {
  const items = Array.isArray(blok.items) ? blok.items : [];
  if (items.length === 0) return null;

  return (
    <div className="sim-comments-wrap">
      {items.map((item, idx) => {
        const tone = getNada(item.nada);
        return (
          <div key={idx} className="sim-comment-card">
            <span
              className="sim-comment-bar"
              style={{ backgroundColor: tone.teks }}
              aria-hidden="true"
            />
            <div className="sim-comment-meta">
              <span className="sim-comment-user">{item.user}</span>
              {item.waktu && <span className="sim-comment-time">· {item.waktu}</span>}
              {item.tag && (
                <span
                  className="sim-comment-tag"
                  style={{ backgroundColor: tone.tint, color: tone.teks }}
                >
                  {item.tag}
                </span>
              )}
            </div>
            <p className="sim-comment-body">{item.isi}</p>
          </div>
        );
      })}
      {blok.catatan && <p className="sim-comment-note">{blok.catatan}</p>}
    </div>
  );
});

const RENDERERS = {
  tabel: BlokTabel,
  metrik: BlokMetrik,
  daftar: BlokDaftar,
  kode: BlokKode,
  sorotan: BlokSorotan,
  panel: BlokPanel,
  komentar: BlokKomentar,
};

export const TaskBlock = React.memo(function TaskBlock({ blok }) {
  if (!blok || typeof blok !== "object") return null;
  const Component = RENDERERS[blok.tipe];
  if (!Component) return null;
  return <Component blok={blok} />;
});

export const ExpectationBox = React.memo(function ExpectationBox({ items }) {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (list.length === 0) return null;

  return (
    <div className="sim-expect-box">
      <span className="sim-expect-label">EKSPEKTASI HASIL</span>
      <ol className="sim-expect-list">
        {list.map((text, idx) => (
          <li key={idx} className="sim-expect-item">
            <span className="sim-expect-num">{idx + 1})</span>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
});

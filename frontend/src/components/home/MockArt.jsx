import React from "react";

const MockArt = React.memo(function MockArt({
  kind,
  width,
  height,
  accent = "var(--primary)",
  base = "rgba(var(--ink-rgb), 0.12)",
  style,
  className = "",
}) {
  const renderArt = () => {
    switch (kind) {
      case "chart": {
        const hs = [0.42, 0.68, 0.34, 0.92, 0.58];
        return (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: "8px",
              alignItems: "end",
              width: "100%",
              height: "100%",
            }}
          >
            {hs.map((f, idx) => (
              <div
                key={idx}
                style={{
                  height: `${Math.round(f * 100)}%`,
                  borderRadius: "4px",
                  background: idx === 3 ? accent : base,
                }}
              />
            ))}
          </div>
        );
      }

      case "code": {
        const rows = [0.62, 0.86, 0.44, 0.74, 0.52, 0.34];
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "100%",
              height: "100%",
            }}
          >
            {rows.map((f, idx) => (
              <div
                key={idx}
                style={{
                  marginLeft: idx % 2 ? "18px" : "0",
                  width: `calc((100% - ${idx % 2 ? 18 : 0}px) * ${f})`,
                  height: "7px",
                  borderRadius: "4px",
                  background: idx === 2 ? accent : base,
                }}
              />
            ))}
          </div>
        );
      }

      case "funnel": {
        const rows = [1, 0.76, 0.54, 0.32];
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              height: "100%",
              gap: "8px",
            }}
          >
            {rows.map((f, idx) => (
              <div
                key={idx}
                style={{
                  width: `${Math.round(f * 100)}%`,
                  flex: 1,
                  borderRadius: "4px",
                  background: idx === 0 ? accent : base,
                }}
              />
            ))}
          </div>
        );
      }

      case "text": {
        const rows = [1, 0.9, 0.96, 0.58, 0.86, 0.4];
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "100%",
              height: "100%",
            }}
          >
            {rows.map((f, idx) => (
              <div
                key={idx}
                style={{
                  width: `${Math.round(f * 100)}%`,
                  height: height <= 36 ? "3px" : "7px",
                  borderRadius: "4px",
                  background: idx === 0 ? accent : base,
                }}
              />
            ))}
          </div>
        );
      }

      case "chat":
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "100%",
              height: "100%",
            }}
          >
            <div style={{ width: "62%", height: "26%", borderRadius: "10px", background: base }} />
            <div
              style={{
                width: "62%",
                height: "26%",
                borderRadius: "10px",
                background: accent,
                alignSelf: "flex-end",
              }}
            />
            <div style={{ width: "50%", height: "26%", borderRadius: "10px", background: base }} />
          </div>
        );

      case "list":
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "100%",
              height: "100%",
            }}
          >
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    background: idx === 0 ? accent : base,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    width: idx === 0 ? "80%" : "60%",
                    height: "7px",
                    borderRadius: "4px",
                    background: idx === 0 ? accent : base,
                  }}
                />
              </div>
            ))}
          </div>
        );

      case "table":
        return (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gridTemplateRows: "repeat(4, 1fr)",
              gap: "6px",
              width: "100%",
              height: "100%",
            }}
          >
            {Array.from({ length: 16 }).map((_, idx) => {
              const r = Math.floor(idx / 4);
              const c = idx % 4;
              const bg =
                r === 0 ? accent : r === 2 && c === 1 ? "rgba(var(--ink-rgb), 0.04)" : base;
              return <div key={idx} style={{ borderRadius: "3px", background: bg }} />;
            })}
          </div>
        );

      case "gantt": {
        const rows = [
          { offset: 0, w: 0.5 },
          { offset: 0.16, w: 0.38 },
          { offset: 0.32, w: 0.44 },
          { offset: 0.5, w: 0.3 },
        ];
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "8px",
              width: "100%",
              height: "100%",
            }}
          >
            {rows.map((row, idx) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: `${row.offset * 100}%`,
                    width: `${row.w * 100}%`,
                    top: 0,
                    bottom: 0,
                    borderRadius: "4px",
                    background: idx === 1 ? accent : base,
                  }}
                />
              </div>
            ))}
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      className={className}
      aria-hidden="true"
      style={{
        width: width ?? "100%",
        height: height ?? "100%",
        ...style,
      }}
    >
      {renderArt()}
    </div>
  );
});

export default MockArt;

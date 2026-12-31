import React from "react";
import logoWhite from "../../assets/simulab-logo-white.svg";

const BrandMark = React.memo(function BrandMark({ compact = false }) {
  const iconSize = compact ? 28 : 42;
  const fontSize = compact ? 26 : 40;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? "10px" : "13px",
      }}
    >
      <img
        className="theme-logo"
        src={logoWhite}
        alt="Logo SimuLab"
        width={iconSize}
        height={Math.round(iconSize * 0.99)}
        style={{ display: "block", flexShrink: 0 }}
      />
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontSize: `${fontSize}px`,
          fontWeight: 400,
          lineHeight: 1,
          letterSpacing: compact ? "0.04em" : "0.03em",
          color: "var(--text-primary)",
          transform: "translateY(1px)",
        }}
      >
        SIMULAB
      </span>
    </span>
  );
});

export default BrandMark;

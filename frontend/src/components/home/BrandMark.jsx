import React from "react";
import logoWhite from "../../assets/simulab-logo-white.svg";

const BrandMark = React.memo(function BrandMark({ compact = false }) {
  const iconSize = compact ? 28 : 48;
  const fontSize = compact ? 28 : 46;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? "10px" : "15px",
      }}
    >
      <img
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
          lineHeight: `${fontSize}px`,
          letterSpacing: compact ? "0.6px" : "0.8px",
          color: "#FFFFFF",
        }}
      >
        SIMULAB
      </span>
    </span>
  );
});

export default BrandMark;

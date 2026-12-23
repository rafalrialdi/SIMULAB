import React from "react";
import { Link } from "react-router-dom";

const CtaButton = React.memo(function CtaButton({
  to = "/pilih",
  label = "MULAI SIMULASI",
  style,
  className = "",
  onClick,
}) {
  return (
    <Link
      to={to}
      className={`simulab-cta ${className}`.trim()}
      style={style}
      onClick={onClick}
    >
      <span className="simulab-cta-slide" aria-hidden="true" />
      <span className="simulab-cta-label-wrap">
        <span className="simulab-cta-label">{label}</span>
        <span className="simulab-cta-label simulab-cta-label--clone" aria-hidden="true">
          {label}
        </span>
      </span>
      <span className="simulab-cta-disc" aria-hidden="true">
        <svg
          className="simulab-cta-arrow"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </Link>
  );
});

export default CtaButton;

import React from "react";

const RoleIcon = React.memo(function RoleIcon({ art, color = "var(--primary)", size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 1.9,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (art) {
    case "chart":
      return (
        <svg {...common}>
          <path d="M5 20V12" />
          <path d="M12 20V5" />
          <path d="M19 20V9" />
        </svg>
      );
    case "code":
      return (
        <svg {...common}>
          <path d="M8 9L4 12L8 15" />
          <path d="M16 9L20 12L16 15" />
          <path d="M13 6L11 18" />
        </svg>
      );
    case "funnel":
      return (
        <svg {...common}>
          <path d="M4 17L9.5 11.5L13.5 15.5L20 8" />
          <path d="M15 8H20V13" />
        </svg>
      );
    case "text":
      return (
        <svg {...common}>
          <path d="M12 20H20" />
          <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" />
        </svg>
      );
    case "chat":
      return (
        <svg {...common}>
          <path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.2-4.2A8 8 0 1 1 21 12Z" />
        </svg>
      );
    case "list":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="M16 11l2 2 3.5-3.5" />
        </svg>
      );
    case "table":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 9h8" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </svg>
      );
    case "gantt":
    default:
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2.5" />
          <path d="M8 3v4" />
          <path d="M16 3v4" />
          <path d="M3 10h18" />
        </svg>
      );
  }
});

export default RoleIcon;

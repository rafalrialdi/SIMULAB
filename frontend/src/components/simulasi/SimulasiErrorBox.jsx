import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import HomeAmbientBg from "../home/HomeAmbientBg.jsx";

const EXPO_EASE = [0.16, 1, 0.3, 1];

function formatSeconds(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

const SimulasiErrorBox = React.memo(function SimulasiErrorBox({
  variant = "panel", // "fullscreen" | "panel"
  isRateLimit = false,
  retryAfterSeconds = 60,
  title,
  message,
  progressNote = "",
  buttonLabel = "COBA LAGI",
  onRetry,
  secondaryLabel = "",
  onSecondary = null,
  reducedMotion = false,
}) {
  const initialRemaining = isRateLimit ? Math.max(1, Number(retryAfterSeconds) || 60) : 0;
  const [remaining, setRemaining] = useState(initialRemaining);

  useEffect(() => {
    if (!isRateLimit || remaining <= 0) return undefined;
    const id = window.setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRateLimit, remaining]);

  const card = (
    <motion.div
      className={`sim-error-card ${isRateLimit ? "sim-error-card--rate-limit" : ""}`}
      initial={{ opacity: 0, y: 24, scale: 0.97, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.55, ease: EXPO_EASE }}
      role="alert"
    >
      {isRateLimit && <span className="sim-rate-pill">BATAS PERMINTAAN TERCAPAI</span>}

      <div
        className={`sim-error-icon ${isRateLimit ? "sim-error-icon--rate-limit" : ""}`}
        aria-hidden="true"
      >
        {isRateLimit ? (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 2H18M6 22H18M7 2V6.5C7 8.4 8.2 10.1 10 10.9L12 12L10 13.1C8.2 13.9 7 15.6 7 17.5V22M17 2V6.5C17 8.4 15.8 10.1 14 10.9L12 12L14 13.1C15.8 13.9 17 15.6 17 17.5V22"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.9" />
            <path
              d="M12 7.5V12.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="12" cy="16.4" r="1.2" fill="currentColor" />
          </svg>
        )}
      </div>

      <h2 className="sim-error-title">
        {isRateLimit ? "Terlalu Banyak Permintaan" : title}
      </h2>

      <p className="sim-error-message">
        {isRateLimit
          ? "Aktivitas dari jaringan atau perangkat Anda melebihi batas sementara (30 permintaan per menit). Silakan tunggu beberapa menit lalu coba lagi."
          : message}
      </p>

      {progressNote && <p className="sim-error-note">{progressNote}</p>}

      {isRateLimit && remaining > 0 && (
        <p className="sim-error-countdown">
          Anda dapat mencoba kembali dalam {formatSeconds(remaining)}...
        </p>
      )}

      <div className="sim-error-actions">
        <button
          type="button"
          className="sim-btn-deep-blue"
          disabled={isRateLimit && remaining > 0}
          onClick={onRetry}
        >
          {isRateLimit && remaining > 0 ? `TUNGGU (${remaining}D)` : buttonLabel}
        </button>

        {secondaryLabel && onSecondary && (
          <button
            type="button"
            className="sim-error-secondary-link"
            onClick={onSecondary}
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </motion.div>
  );

  if (variant === "fullscreen") {
    return (
      <div className="sim-error-fullscreen">
        <HomeAmbientBg reducedMotion={reducedMotion} />
        {card}
      </div>
    );
  }

  return <div className="sim-panel sim-error-panel">{card}</div>;
});

export default SimulasiErrorBox;

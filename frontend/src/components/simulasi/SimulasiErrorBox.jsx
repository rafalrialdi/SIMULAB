import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import DinoRunnerScene from "./DinoRunnerScene.jsx";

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
  errorCode = "",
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

  const resolvedTitle = isRateLimit ? "Terlalu banyak permintaan" : title;
  const resolvedMessage = isRateLimit
    ? "Aktivitas dari jaringan atau perangkat Anda melebihi batas sementara (30 permintaan per menit). Silakan tunggu beberapa menit lalu coba lagi."
    : message;
  const resolvedCode = isRateLimit
    ? "ERR_TOO_MANY_REQUESTS"
    : errorCode || "ERR_SERVICE_UNAVAILABLE";

  const content = (
    <motion.div
      className="sim-error-layout"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EXPO_EASE }}
      role="alert"
    >
      <DinoRunnerScene reducedMotion={reducedMotion} />

      <div className="sim-error-copy">
        <h2 className="sim-error-title">{resolvedTitle}</h2>

        <p className="sim-error-message">{resolvedMessage}</p>

        {progressNote && <p className="sim-error-note">{progressNote}</p>}

        {isRateLimit && remaining > 0 && (
          <p className="sim-error-countdown">
            Tersedia kembali dalam {formatSeconds(remaining)}
          </p>
        )}

        <p className="sim-error-code">{resolvedCode}</p>
      </div>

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
    return <div className="sim-error-fullscreen">{content}</div>;
  }

  return <div className="sim-panel sim-error-panel">{content}</div>;
});

export default SimulasiErrorBox;

import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

const EXPO_EASE = [0.16, 1, 0.3, 1];

const STEPS = [
  { num: 1, label: "Tugas 1", sub: "" },
  { num: 2, label: "Tugas 2", sub: "20%" },
  { num: 3, label: "Tugas 3", sub: "20%" },
  { num: 4, label: "CV & Interview", sub: "40%" },
  { num: 5, label: "Hasil", sub: "Skor Akhir" },
];

const PentagonIcon = React.memo(function PentagonIcon({ num, state }) {
  const isDone = state === "done";
  const isActive = state === "active";
  const gradId = `sim-pent-grad-${num}`;

  return (
    <div
      className={`sim-pentagon-wrap ${
        isActive
          ? "sim-pentagon-wrap--active"
          : isDone
            ? "sim-pentagon-wrap--done"
            : ""
      }`}
    >
      <svg width="48" height="46" viewBox="0 0 48 46" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="48" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1976D2" />
            <stop offset="100%" stopColor="#42A5F5" />
          </linearGradient>
        </defs>
        <polygon
          points="24,2 46,18 38,44 10,44 2,18"
          fill={isDone || isActive ? `url(#${gradId})` : "var(--surface-inset)"}
          stroke={
            isActive
              ? "#FFFFFF"
              : isDone
                ? "#42A5F5"
                : "var(--border)"
          }
          strokeWidth={isActive ? "2.2" : "1.5"}
          strokeLinejoin="round"
        />
        {isActive && (
          <polygon
            points="24,5.5 42.5,19 35.5,40.8 12.5,40.8 5.5,19"
            fill="none"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <span className="sim-pentagon-num">{num}</span>
    </div>
  );
});

const SimulasiStepper = React.memo(function SimulasiStepper({ roleName, activeStep }) {
  return (
    <>
      {/* Context Bar */}
      <motion.header
        className="sim-context-bar"
        initial={{ opacity: 0, y: -16, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: EXPO_EASE }}
      >
        <Link to="/pilih" className="sim-back-btn">
          <span aria-hidden="true">←</span>
          <span>Kembali ke Pilih Role</span>
        </Link>

        <div className="sim-context-info">
          <span className="sim-context-eyebrow">SIMULASI PEKERJAAN</span>
          <h1 className="sim-context-role">{roleName}</h1>
        </div>
      </motion.header>

      {/* Stepper 5 Tahap */}
      <motion.section
        className="sim-stepper-card"
        aria-label="Tahapan simulasi"
        initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.72, delay: 0.08, ease: EXPO_EASE }}
      >
        <div className="sim-stepper-track">
          {STEPS.map((s, idx) => {
            const state =
              s.num < activeStep ? "done" : s.num === activeStep ? "active" : "todo";
            const showSub =
              s.sub && !(s.num < activeStep && (s.num === 2 || s.num === 3 || s.num === 4))
                ? s.sub
                : s.num === 5 && activeStep === 5
                  ? ""
                  : s.sub && s.num >= activeStep
                    ? s.sub
                    : "";

            return (
              <div key={s.num} className={`sim-step-item sim-step-item--${state}`}>
                {idx < STEPS.length - 1 && (
                  <span
                    className={`sim-step-line ${
                      s.num < activeStep ? "sim-step-line--done" : "sim-step-line--todo"
                    }`}
                    aria-hidden="true"
                  />
                )}
                <PentagonIcon num={s.num} state={state} />
                <span className="sim-step-label">{s.label}</span>
                {showSub && <span className="sim-step-sub">{showSub}</span>}
              </div>
            );
          })}
        </div>

        <div className="sim-stepper-divider" />

        <p className="sim-stepper-weights">
          <strong>Bobot penilaian:</strong> Tugas 1 (20%) &nbsp;·&nbsp; Tugas 2 (20%) &nbsp;·&nbsp;
          Tugas 3 (20%) &nbsp;·&nbsp; Tahap 4: 40% (CV 15% + Interview 25%)
        </p>
      </motion.section>
    </>
  );
});

export default SimulasiStepper;

import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import MentariCubeLoader from "./MentariCubeLoader.jsx";
import SimulasiErrorBox from "./SimulasiErrorBox.jsx";

const EXPO_EASE = [0.16, 1, 0.3, 1];

const COMPONENT_META = [
  { key: "tugas1", label: "Tugas 1", weight: "Bobot 20%" },
  { key: "tugas2", label: "Tugas 2", weight: "Bobot 20%" },
  { key: "tugas3", label: "Tugas 3", weight: "Bobot 20%" },
  { key: "cv", label: "Kecocokan CV", weight: "Bobot 15%" },
  { key: "interview", label: "Interview", weight: "Bobot 25%" },
];

const EVAL_META = [
  { key: "tugas1", label: "TUGAS 1" },
  { key: "tugas2", label: "TUGAS 2" },
  { key: "tugas3", label: "TUGAS 3" },
  { key: "interview", label: "INTERVIEW" },
];

function getScoreBarColor(score) {
  if (score >= 80) return "var(--success)";
  if (score >= 60) return "var(--warning)";
  return "var(--error)";
}

// Pure SVG ring polygon generator (240 segments, starts at 12 o'clock, clockwise, exact 170x170 circle)
function buildDonutArcPath(percent, cx = 85, cy = 85, rOuter = 85, rInner = 61, segments = 240) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  if (clamped <= 0) return "";

  const startAngle = -Math.PI / 2;
  const sweep = (clamped / 100) * Math.PI * 2;
  const steps = Math.max(8, Math.round((clamped / 100) * segments));

  const outerPts = [];
  const innerPts = [];

  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (sweep * i) / steps;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    outerPts.push(`${(cx + rOuter * cos).toFixed(2)},${(cy + rOuter * sin).toFixed(2)}`);
    innerPts.push(`${(cx + rInner * cos).toFixed(2)},${(cy + rInner * sin).toFixed(2)}`);
  }

  if (clamped >= 100) {
    return `M ${outerPts.join(" L ")} Z M ${innerPts.reverse().join(" L ")} Z`;
  }

  return `M ${outerPts.join(" L ")} L ${innerPts.reverse().join(" L ")} Z`;
}

const ScoreDonut = React.memo(function ScoreDonut({ total }) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(total) || 0)));
  const remaining = 100 - clamped;

  const trackPath = useMemo(() => buildDonutArcPath(100), []);
  const activePath = useMemo(() => buildDonutArcPath(clamped), [clamped]);

  return (
    <div className="sim-result-box">
      <span className="sim-result-box-label">Kecocokan Total</span>
      <div className="sim-donut-body">
        <div className="sim-donut-wrap">
          <svg
            width="170"
            height="170"
            viewBox="0 0 170 170"
            role="img"
            aria-label={`Kecocokan total ${clamped}%`}
          >
            <defs>
              <linearGradient id="sim-donut-grad" x1="0" y1="0" x2="170" y2="170" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1565C0" />
                <stop offset="50%" stopColor="#1976D2" />
                <stop offset="100%" stopColor="var(--primary)" />
              </linearGradient>
            </defs>
            <path d={trackPath} fill="var(--chart-track)" fillRule="evenodd" />
            {activePath && (
              <path d={activePath} fill="url(#sim-donut-grad)" fillRule="evenodd" />
            )}
          </svg>
          <div className="sim-donut-center">
            <span className="sim-donut-pct">{clamped}%</span>
            <span className="sim-donut-cap">Kecocokan</span>
          </div>
        </div>

        <div className="sim-donut-legend">
          <div className="sim-legend-row">
            <span className="sim-legend-left">
              <span className="sim-legend-dot" style={{ background: "var(--primary)" }} />
              <span>Cocok</span>
            </span>
            <span className="sim-legend-val">{clamped}%</span>
          </div>
          <div className="sim-legend-row">
            <span className="sim-legend-left">
              <span className="sim-legend-dot" style={{ background: "var(--chart-track)" }} />
              <span>Belum cocok</span>
            </span>
            <span className="sim-legend-val">{remaining}%</span>
          </div>
        </div>
      </div>
    </div>
  );
});

const ResultStagePanel = React.memo(function ResultStagePanel({
  roleName,
  status, // "loading" | "ready" | "error"
  score,
  errorInfo,
  onRetryScore,
}) {
  const evaluations = useMemo(() => {
    const evalObj = score?.evaluasi ?? {};
    return EVAL_META.map((item) => ({
      key: item.key,
      label: item.label,
      text: typeof evalObj[item.key] === "string" ? evalObj[item.key].trim() : "",
    })).filter((item) => item.text.length > 0);
  }, [score]);

  if (status === "loading") {
    return (
      <MentariCubeLoader subtitle="Menghitung skor kecocokan dan menyusun evaluasi jawaban..." />
    );
  }

  if (status === "error") {
    return (
      <SimulasiErrorBox
        variant="panel"
        isRateLimit={Boolean(errorInfo?.isRateLimit)}
        retryAfterSeconds={errorInfo?.retryAfter || 60}
        errorCode="ERR_SCORING_FAILED"
        title="Gagal menghitung skor akhir"
        message={
          errorInfo?.message ||
          "Layanan penilaian AI sedang sibuk atau terputus. Seluruh jawaban dan riwayat interview Anda masih tersimpan di halaman ini."
        }
        progressNote="Progres jawaban Anda di halaman ini tetap aman selama tab tidak ditutup."
        buttonLabel="COBA LAGI"
        onRetry={onRetryScore}
      />
    );
  }

  const total = Math.max(0, Math.min(100, Math.round(Number(score?.total) || 0)));
  const komponen = score?.komponen ?? {};
  const ringkasan =
    typeof score?.ringkasan === "string" && score.ringkasan.trim()
      ? score.ringkasan.trim()
      : "Penilaian selesai dihitung berdasarkan jawaban yang Anda kirimkan.";

  return (
    <motion.section
      className="sim-panel sim-result-panel"
      aria-label="Hasil Simulasi"
      initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.65, ease: EXPO_EASE }}
    >
      {/* 1. Kepala Hasil */}
      <div>
        <span className="sim-result-eyebrow">HASIL SIMULASI</span>
        <h2 className="sim-result-title">Kecocokan Anda dengan {roleName}</h2>
      </div>

      {/* 2. Baris Ringkasan: Donat + Ringkasan Penilaian */}
      <div className="sim-result-summary-row">
        <ScoreDonut total={total} />

        <div className="sim-result-box">
          <span className="sim-result-box-label">Ringkasan Penilaian</span>
          <div className="sim-summary-text-wrap">
            <p className="sim-summary-text">{ringkasan}</p>
          </div>
        </div>
      </div>

      {/* 3. Skor per Komponen (5 kartu) */}
      <div>
        <h3 className="sim-result-section-title">Skor per Komponen</h3>
        <div className="sim-components-grid">
          {COMPONENT_META.map((item, idx) => {
            const val = Math.max(
              0,
              Math.min(100, Math.round(Number(komponen[item.key]) || 0))
            );
            const barColor = getScoreBarColor(val);

            return (
              <motion.div
                key={item.key}
                className="sim-comp-card"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 + idx * 0.06, ease: EXPO_EASE }}
              >
                <span className="sim-comp-label">{item.label}</span>
                <div className="sim-comp-score-row">
                  <span className="sim-comp-score">{val}</span>
                  <span className="sim-comp-of">/100</span>
                </div>
                <div className="sim-comp-track">
                  <div
                    className="sim-comp-fill"
                    style={{
                      width: `${Math.max(4, val)}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
                <span className="sim-comp-weight">{item.weight}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 4. Evaluasi per Jawaban (sembunyikan bila semua kosong) */}
      {evaluations.length > 0 && (
        <div>
          <h3 className="sim-result-section-title">Evaluasi per Jawaban</h3>
          <p className="sim-result-section-sub">
            Catatan tiap jawaban di bawah ini jadi bahan belajar untuk percobaan berikutnya.
          </p>

          <div className="sim-eval-grid">
            {evaluations.map((item, idx) => (
              <motion.article
                key={item.key}
                className="sim-eval-card"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 + idx * 0.07, ease: EXPO_EASE }}
              >
                <span className="sim-eval-label">{item.label}</span>
                <p className="sim-eval-text">{item.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      )}

      {/* 5. Footer: Satu tombol rata kanan */}
      <div className="sim-nav-bar sim-nav-bar--end">
        <Link to="/pilih" className="sim-btn-deep-blue">
          <span>KEMBALI KE PILIH ROLE</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </motion.section>
  );
});

export default ResultStagePanel;

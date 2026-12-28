import React, { useCallback, useRef, useState } from "react";
import { TaskBlock, ExpectationBox } from "./TaskBlockRenderer.jsx";

const MAX_ANSWER_CHARS = 5000;
const MAX_TASK_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TASK_EXTS = new Set(["pdf", "docx", "csv", "xlsx", "sql", "png", "txt", "pptx"]);
const TEXT_READABLE_EXTS = new Set(["csv", "sql", "txt"]);

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

function getFileExt(name) {
  const parts = String(name || "").split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

const TaskStagePanel = React.memo(function TaskStagePanel({
  step,
  isLoading,
  task,
  draft,
  onChangeDraft,
  onPrev,
  onNext,
}) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState("");

  const text = draft?.text ?? "";
  const fileInfo = draft?.file ?? null;
  const isFilled = text.trim().length > 0 || Boolean(fileInfo);
  const charCount = text.length;
  const nearLimit = charCount >= 4500;

  const handleTextChange = useCallback(
    (e) => {
      const nextText = e.target.value.slice(0, MAX_ANSWER_CHARS);
      onChangeDraft({ text: nextText, file: fileInfo });
    },
    [fileInfo, onChangeDraft]
  );

  const processFile = useCallback(
    async (selected) => {
      if (!selected) return;
      const ext = getFileExt(selected.name);
      if (!ALLOWED_TASK_EXTS.has(ext)) {
        setFileError("Format file tidak didukung. Gunakan PDF, DOCX, CSV, XLSX, SQL, atau PNG.");
        return;
      }
      if (selected.size > MAX_TASK_FILE_BYTES) {
        setFileError("Ukuran file melebihi batas maksimal 10 MB.");
        return;
      }

      setFileError("");
      let extractedText = "";
      if (TEXT_READABLE_EXTS.has(ext)) {
        try {
          extractedText = (await selected.text()).trim().slice(0, 4000);
        } catch {
          extractedText = "";
        }
      } else if (ext === "pdf" || ext === "docx") {
        try {
          const form = new FormData();
          form.append("file", selected);
          const res = await fetch("/api/tasks/extract", { method: "POST", body: form });
          if (res.ok) {
            const data = await res.json();
            extractedText = String(data?.text || "").trim().slice(0, 4000);
          }
        } catch {
          extractedText = "";
        }
      }

      onChangeDraft({
        text,
        file: {
          name: selected.name,
          size: selected.size,
          ext: ext.toUpperCase(),
          extractedText,
        },
      });
    },
    [onChangeDraft, text]
  );

  const handleFileInputChange = useCallback(
    (e) => {
      const selected = e.target.files?.[0];
      if (selected) processFile(selected);
      e.target.value = "";
    },
    [processFile]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      if (isLoading) return;
      const selected = e.dataTransfer?.files?.[0];
      if (selected) processFile(selected);
    },
    [isLoading, processFile]
  );

  const handleRemoveFile = useCallback(() => {
    setFileError("");
    onChangeDraft({ text, file: null });
  }, [onChangeDraft, text]);

  const handlePickClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className="sim-task-grid">
      {/* Left Panel: Panel Soal (788px) */}
      <section className="sim-panel sim-question-panel" aria-label={`Soal Tugas ${step}`}>
        {isLoading ? (
          <>
            <div className="sim-skeleton sim-skeleton-title" />
            <div className="sim-skeleton sim-skeleton-context" />
            <div className="sim-skeleton sim-skeleton-block" />
            <div className="sim-skeleton sim-skeleton-block--sm" />
            <div className="sim-skeleton sim-skeleton-expect" />
          </>
        ) : (
          <>
            <h2 className="sim-task-title">{task?.judul || `Tugas ${step}`}</h2>
            {task?.konteks && <p className="sim-task-context">{task.konteks}</p>}

            <div className="sim-blocks-stack">
              {(task?.blok ?? []).map((blok, idx) => (
                <TaskBlock key={idx} blok={blok} />
              ))}
            </div>

            <ExpectationBox items={task?.ekspektasi} />
          </>
        )}
      </section>

      {/* Right Panel: Panel Jawaban (536px) */}
      <section className="sim-panel sim-answer-panel" aria-label={`Jawaban Tugas ${step}`}>
        <div className="sim-answer-head">
          <span className="sim-answer-label">JAWABANMU</span>
          <span
            className={`sim-status-pill ${isFilled ? "sim-status-pill--filled" : ""}`}
          >
            {isFilled ? "SUDAH DI ISI" : "Belum dijawab"}
          </span>
        </div>

        <textarea
          className="sim-textarea"
          value={text}
          onChange={handleTextChange}
          maxLength={MAX_ANSWER_CHARS}
          disabled={isLoading}
          placeholder={
            fileInfo
              ? "Tambahkan catatan penjelasan (opsional karena file sudah dilampirkan)..."
              : "Tuliskan analisis dan jawabanmu secara jelas dan terstruktur di sini..."
          }
          aria-label={`Jawaban tertulis untuk Tugas ${step}`}
        />

        <div className="sim-answer-meta">
          <span>Disimpan sementara di state halaman</span>
          <span className={nearLimit ? "sim-char-count--warn" : undefined}>
            {charCount.toLocaleString("id-ID")} / 5.000 karakter
          </span>
        </div>

        {/* Optional File Attachment Dropzone / Card */}
        <div className="sim-attach-section">
          <div className="sim-attach-head">
            <span className="sim-attach-label">LAMPIRAN FILE JAWABAN (OPSIONAL)</span>
            <span className="sim-attach-hint">Ketik · File · Keduanya</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.csv,.xlsx,.sql,.png,.txt,.pptx"
            style={{ display: "none" }}
            onChange={handleFileInputChange}
            disabled={isLoading}
          />

          {!fileInfo ? (
            <div
              className={`sim-attach-dropzone ${dragOver ? "is-dragover" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                if (!isLoading) setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <div className="sim-attach-left">
                <div className="sim-attach-icon-box" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 19V5M12 5L6 11M12 5L18 11"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="sim-attach-text">
                  <span className="sim-attach-title">Tambah file jawaban (opsional)</span>
                  <span className="sim-attach-sub">
                    PDF, DOCX, CSV, XLSX, SQL, PNG · Maks. 10 MB
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="sim-outline-blue-btn"
                onClick={handlePickClick}
                disabled={isLoading}
              >
                Pilih File
              </button>
            </div>
          ) : (
            <div className="sim-attach-card">
              <div className="sim-attach-left">
                <div className="sim-attach-icon-box">{fileInfo.ext}</div>
                <div className="sim-attach-text">
                  <span className="sim-attach-title" title={fileInfo.name}>
                    {fileInfo.name}
                  </span>
                  <span className="sim-attach-sub sim-attach-sub--ready">
                    {formatBytes(fileInfo.size)} · Siap dikirim
                  </span>
                </div>
              </div>

              <div className="sim-attach-actions">
                <button
                  type="button"
                  className="sim-outline-ghost-btn"
                  onClick={handlePickClick}
                  disabled={isLoading}
                >
                  Ganti
                </button>
                <button
                  type="button"
                  className="sim-outline-ghost-btn"
                  onClick={handleRemoveFile}
                  disabled={isLoading}
                  aria-label="Hapus lampiran file"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {fileError && <p className="sim-attach-error">{fileError}</p>}
        </div>

        {/* Navigation Bar */}
        <div className={`sim-nav-bar ${step === 1 ? "sim-nav-bar--end" : ""}`}>
          {step > 1 && (
            <button
              type="button"
              className="sim-btn-secondary"
              onClick={onPrev}
              disabled={isLoading}
            >
              <span aria-hidden="true">←</span>
              <span>Tahap {step - 1}</span>
            </button>
          )}

          <button
            type="button"
            className="sim-btn-primary"
            onClick={onNext}
            disabled={isLoading}
          >
            <span>NEXT</span>
          </button>
        </div>
      </section>
    </div>
  );
});

export default TaskStagePanel;

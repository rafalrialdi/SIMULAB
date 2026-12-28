import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import hrdAvatar from "../../assets/hrd-avatar.jpg";
import MentariCubeLoader from "./MentariCubeLoader.jsx";
import SimulasiErrorBox from "./SimulasiErrorBox.jsx";
import VoiceInterviewRoom from "./VoiceInterviewRoom.jsx";

const EXPO_EASE = [0.16, 1, 0.3, 1];
const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_CHAT_CHARS = 1000;
const ALLOWED_CV_EXTS = new Set(["pdf", "docx", "txt"]);

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

function getExt(name) {
  const parts = String(name || "").split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

const InterviewStagePanel = React.memo(function InterviewStagePanel({
  roleName,
  phase, // "cvInput" | "loading" | "chat" | "error"
  cvFile,
  transcript,
  isSendingChat,
  interviewEnded,
  errorInfo,
  onSelectCvFile,
  onStartInterview,
  onSendMessage,
  onResetPhase4,
  onPrevToStep3,
  onSkipToStep5,
  onContinueToStep5,
}) {
  const fileInputRef = useRef(null);
  const messagesListRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const [interviewMode, setInterviewMode] = useState("voice"); // "voice" | "text"

  // Scroll ONLY the internal chat box — never touch outer window scroll (prevents scroll-to-top with Lenis)
  useEffect(() => {
    if (phase !== "chat") return;
    const listEl = messagesListRef.current;
    if (!listEl) return;
    listEl.scrollTo({ top: listEl.scrollHeight, behavior: "smooth" });
  }, [phase, transcript.length, isSendingChat]);

  const validateAndSetCv = useCallback(
    (file) => {
      if (!file) return;
      const ext = getExt(file.name);
      if (!ALLOWED_CV_EXTS.has(ext)) {
        setFileError("Format file CV harus PDF atau DOCX.");
        return;
      }
      if (file.size > MAX_CV_BYTES) {
        setFileError("Ukuran file CV melebihi batas maksimal 5 MB.");
        return;
      }
      setFileError("");
      onSelectCvFile(file);
    },
    [onSelectCvFile]
  );

  const handleCvInputChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) validateAndSetCv(file);
      e.target.value = "";
    },
    [validateAndSetCv]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) validateAndSetCv(file);
    },
    [validateAndSetCv]
  );

  const handleSubmitMessage = useCallback(
    (e) => {
      e.preventDefault();
      const trimmed = draftMessage.trim();
      if (!trimmed || isSendingChat || interviewEnded) return;
      setDraftMessage("");
      onSendMessage(trimmed);
    },
    [draftMessage, interviewEnded, isSendingChat, onSendMessage]
  );

  return (
    <AnimatePresence mode="wait">
      {phase === "cvInput" && (
        <motion.section
          key="phase-cv"
          className="sim-panel sim-cv-panel"
          aria-label="Tahap 4 Unggah CV"
          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
          transition={{ duration: 0.45, ease: EXPO_EASE }}
        >
          <div>
            <h2 className="sim-cv-title">Masukkan CV</h2>
            <p className="sim-cv-sub">
              HRD AI membaca CV-mu untuk membuka percakapan interview.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            style={{ display: "none" }}
            onChange={handleCvInputChange}
          />

          <div
            className={`sim-cv-dropzone ${cvFile ? "is-filled" : ""} ${dragOver ? "is-dragover" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={cvFile ? "Klik untuk mengganti file CV" : "Klik atau tarik file CV ke sini"}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            {!cvFile ? (
              <>
                <div className="sim-cv-upload-icon" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 16V4M12 4L7 9M12 4L17 9M4 17V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V17"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="sim-cv-drop-title">Tarik file CV ke sini</p>
                <p className="sim-cv-drop-sub">
                  atau klik untuk memilih file dari perangkat
                </p>
                <button
                  type="button"
                  className="sim-cv-pick-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  Pilih File CV
                </button>
                <span className="sim-attach-sub">PDF, DOCX · Maks. 5 MB</span>
              </>
            ) : (
              <div className="sim-cv-selected-box">
                <div className="sim-attach-icon-box">{getExt(cvFile.name).toUpperCase()}</div>
                <p className="sim-cv-file-name">{cvFile.name}</p>
                <p className="sim-cv-file-meta">
                  {formatBytes(cvFile.size)} · Siap dianalisis HRD AI
                </p>
                <div className="sim-attach-actions">
                  <button
                    type="button"
                    className="sim-outline-blue-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    Ganti File
                  </button>
                  <button
                    type="button"
                    className="sim-outline-ghost-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCvFile(null);
                    }}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            )}

            {(fileError || errorInfo?.message) && (
              <p className="sim-attach-error">{fileError || errorInfo?.message}</p>
            )}
          </div>

          <p className="sim-cv-privacy">
            <strong>CATATAN PRIVASI</strong>
            CV tidak disimpan, tetapi teksnya diproses AI. Jangan kirim data yang tidak perlu.
          </p>

          <div className="sim-nav-bar">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="sim-btn-secondary"
                onClick={onPrevToStep3}
              >
                <span aria-hidden="true">←</span>
                <span>Tahap 3</span>
              </button>

              <button
                type="button"
                className="sim-btn-secondary"
                onClick={onSkipToStep5}
              >
                Lewati Tahap 4
              </button>
            </div>

            <button
              type="button"
              className="sim-btn-primary"
              disabled={!cvFile}
              onClick={onStartInterview}
            >
              <span>ANALISIS CV &amp; MULAI INTERVIEW</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </motion.section>
      )}

      {phase === "loading" && (
        <motion.div
          key="phase-loading"
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
          transition={{ duration: 0.4, ease: EXPO_EASE }}
        >
          <MentariCubeLoader subtitle="Menganalisis CV dan menyiapkan sesi interview bersama HRD AI..." />
        </motion.div>
      )}

      {phase === "chat" && interviewMode === "voice" && (
        <VoiceInterviewRoom
          roleName={roleName}
          transcript={transcript}
          interviewEnded={interviewEnded}
          onSendMessage={onSendMessage}
          onSkipToStep5={onSkipToStep5}
          onContinueToStep5={onContinueToStep5}
          onSwitchToText={() => setInterviewMode("text")}
        />
      )}

      {phase === "chat" && interviewMode === "text" && (
        <motion.section
          key="phase-chat"
          className="sim-panel sim-chat-panel"
          aria-label="Room Chat Interview HRD AI"
          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
          transition={{ duration: 0.45, ease: EXPO_EASE }}
        >
          {/* Header Room Chat */}
          <div className="sim-chat-header">
            <div className="sim-chat-hrd">
              <div className="sim-hrd-avatar">
                <img src={hrdAvatar} alt="HRD" className="sim-hrd-avatar-img" />
              </div>
              <div>
                <h2 className="sim-chat-hrd-name">HRD</h2>
                <p className="sim-chat-hrd-sub">HRD · {roleName}</p>
              </div>
            </div>

            <div className="sim-voice-header-actions">
              <button
                type="button"
                className="sim-voice-mode-btn"
                onClick={() => setInterviewMode("voice")}
              >
                Mode Suara
              </button>
              <span className="sim-online-pill">Online</span>
            </div>
          </div>

          {/* Messages List */}
          <div ref={messagesListRef} className="sim-chat-messages">
            {transcript.map((msg, idx) => {
              const isUser = msg.from === "user";
              return (
                <motion.div
                  key={`${idx}-${msg.from}`}
                  className={`sim-bubble-row ${
                    isUser ? "sim-bubble-row--user" : "sim-bubble-row--hrd"
                  }`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EXPO_EASE }}
                >
                  {!isUser && (
                    <div className="sim-hrd-avatar sim-hrd-avatar--sm" aria-hidden="true">
                      <img src={hrdAvatar} alt="" className="sim-hrd-avatar-img" />
                    </div>
                  )}
                  <div
                    className={`sim-bubble ${
                      isUser ? "sim-bubble--user" : "sim-bubble--hrd"
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              );
            })}

            {isSendingChat && (
              <motion.div
                className="sim-bubble-row sim-bubble-row--hrd"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="sim-hrd-avatar sim-hrd-avatar--sm" aria-hidden="true">
                  <img src={hrdAvatar} alt="" className="sim-hrd-avatar-img" />
                </div>
                <div className="sim-bubble sim-bubble--hrd" aria-label="HRD sedang mengetik">
                  <span className="sim-typing-dots">
                    <span />
                    <span />
                    <span />
                  </span>
                </div>
              </motion.div>
            )}

          </div>

          {interviewEnded && (
            <div className="sim-chat-ended-banner" role="status">
              Sesi interview telah ditutup oleh HRD AI. Lanjut ke Tahap 5 untuk melihat skor
              kecocokan dan evaluasi lengkap.
            </div>
          )}

          {/* Text-Only Composer (NO file upload, NO voice/mic) */}
          <form className="sim-chat-composer-wrap" onSubmit={handleSubmitMessage}>
            <div className="sim-chat-composer">
              <input
                type="text"
                className={`sim-chat-input ${isSendingChat ? "is-sending" : ""}`}
                placeholder={
                  interviewEnded
                    ? "Interview selesai — silakan lanjut ke Tahap 5"
                    : "Tulis jawabanmu…"
                }
                value={draftMessage}
                maxLength={MAX_CHAT_CHARS}
                readOnly={isSendingChat}
                disabled={interviewEnded}
                aria-busy={isSendingChat}
                onChange={(e) => {
                  if (isSendingChat) return;
                  setDraftMessage(e.target.value.slice(0, MAX_CHAT_CHARS));
                }}
                aria-label="Tulis jawaban interview"
              />
              <button
                type="submit"
                className="sim-chat-send-btn"
                disabled={isSendingChat || interviewEnded || !draftMessage.trim()}
                aria-label="Kirim jawaban"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <div className="sim-chat-composer-hint">
              <span>Hanya teks · Enter untuk mengirim</span>
              <span>
                {draftMessage.length} / {MAX_CHAT_CHARS.toLocaleString("id-ID")} karakter
              </span>
            </div>
          </form>

          {/* Navigation Bar — both always active */}
          <div className="sim-nav-bar">
            <button
              type="button"
              className="sim-btn-secondary"
              onClick={onSkipToStep5}
            >
              Lewati Tahap 4
            </button>

            <button
              type="button"
              className={`sim-btn-primary ${interviewEnded ? "sim-btn-primary--pulse" : ""}`}
              onClick={onContinueToStep5}
            >
              <span>NEXT</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </motion.section>
      )}

      {phase === "error" && (
        <motion.div
          key="phase-error"
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
          transition={{ duration: 0.4, ease: EXPO_EASE }}
        >
          <SimulasiErrorBox
            variant="panel"
            isRateLimit={Boolean(errorInfo?.isRateLimit)}
            retryAfterSeconds={errorInfo?.retryAfter || 60}
            errorCode="ERR_INTERVIEW_DISCONNECTED"
            title="Koneksi interview terputus"
            message={
              errorInfo?.message ||
              "Sesi analisis CV atau percakapan interview mengalami kendala. Jawaban tugas Anda di tahap 1–3 tetap aman."
            }
            progressNote="Progres jawaban Anda di halaman ini tetap aman selama tab tidak ditutup."
            buttonLabel="COBA LAGI"
            onRetry={onResetPhase4}
            secondaryLabel="Lewati ke Tahap 5 →"
            onSecondary={onSkipToStep5}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
});

export default InterviewStagePanel;

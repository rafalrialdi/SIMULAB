import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import hrdAvatar from "../../assets/hrd-avatar.jpg";

const EXPO_EASE = [0.16, 1, 0.3, 1];
const VAD_SPEECH_RMS = 0.012;
const VAD_SILENCE_RMS = 0.008;
const VAD_SPEECH_HOLD_MS = 120;
const VAD_SILENCE_HOLD_MS = 1200;
const MAX_RECORD_MS = 45_000;

function formatTimer(totalSec) {
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function WaveformBars() {
  return (
    <div className="sim-voice-waveform" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

function UserSilhouette() {
  return (
    <svg
      className="sim-voice-silhouette"
      viewBox="0 0 112 112"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="56" cy="56" r="56" fill="#E6E6E6" />
      <circle cx="56" cy="41" r="19" fill="#9E9E9E" />
      <path
        d="M21 97C25 76 39 67 56 67C73 67 87 76 91 97"
        fill="#9E9E9E"
      />
    </svg>
  );
}

const VoiceInterviewRoom = React.memo(function VoiceInterviewRoom({
  roleName,
  transcript,
  interviewEnded,
  onSendMessage,
  onSkipToStep5,
  onContinueToStep5,
  onSwitchToText,
}) {
  // Half-duplex state machine:
  // "menunggu" | "mendengar" | "memproses" | "hrdaBicara" | "selesai"
  const [giliran, setGiliran] = useState(() => {
    if (interviewEnded) return "selesai";
    const hasInitialHrd = transcript.some((m) => m.from === "hrd" && m.text);
    return hasInitialHrd ? "hrdaBicara" : "menunggu";
  });
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micIssue, setMicIssue] = useState("");
  const [useBrowserStt, setUseBrowserStt] = useState(false);
  const [pendingAudioUnlock, setPendingAudioUnlock] = useState(false);
  const pendingAudioDoneRef = useRef(null);

  const giliranRef = useRef(giliran);
  useEffect(() => {
    giliranRef.current = giliran;
  }, [giliran]);

  const isMountedRef = useRef(true);
  const mengirimRef = useRef(false);
  const audioElRef = useRef(null);
  const audioUrlRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(0);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recTimeoutRef = useRef(null);
  const speechRecRef = useRef(null);
  const spokenInitialRef = useRef(false);
  const startRecorderRef = useRef(null);
  const stopRecorderRef = useRef(null);
  const manualRecordRef = useRef(false);

  const speechStartAtRef = useRef(0);
  const silenceStartAtRef = useRef(0);

  // Live call duration timer
  useEffect(() => {
    if (giliran === "selesai") return undefined;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [giliran]);

  const stopAudioPlayback = useCallback(() => {
    setPendingAudioUnlock(false);
    pendingAudioDoneRef.current = null;
    if (audioElRef.current) {
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stopRecordingImmediate = useCallback(() => {
    if (recTimeoutRef.current) {
      window.clearTimeout(recTimeoutRef.current);
      recTimeoutRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.onstop = null;
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    recorderRef.current = null;
    if (speechRecRef.current) {
      try {
        speechRecRef.current.onresult = null;
        speechRecRef.current.onerror = null;
        speechRecRef.current.onend = null;
        speechRecRef.current.abort();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    }
  }, []);

  // Fallback Web Speech TTS
  const speakWithBrowserTts = useCallback((text, onDone) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      window.setTimeout(onDone, 600);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "id-ID";
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang?.toLowerCase().startsWith("id"));
      if (idVoice) u.voice = idVoice;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        onDone();
      };
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
    } catch {
      window.setTimeout(onDone, 600);
    }
  }, []);

  // Primary Edge-TTS via backend /api/interview/tts with browser fallback
  const speakHrdReply = useCallback(
    async (text, ttsToken, onDone, prefetchedUrl = "", onStart = null) => {
      stopRecordingImmediate();
      stopAudioPlayback();

      try {
        let url = prefetchedUrl;
        if (!url) {
          const res = await fetch("/api/interview/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, ttsToken }),
          });

          if (!res.ok) throw new Error(`TTS status ${res.status}`);
          const blob = await res.blob();
          if (!isMountedRef.current) return;

          url = URL.createObjectURL(blob);
        }
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioElRef.current = audio;

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (audioUrlRef.current === url) {
            URL.revokeObjectURL(url);
            audioUrlRef.current = null;
          }
          audioElRef.current = null;
          onDone();
        };

        audio.onended = finish;
        audio.onerror = () => {
          if (!isMountedRef.current) return;
          speakWithBrowserTts(text, finish);
        };

        try {
          await audio.play();
          if (isMountedRef.current) onStart?.();
        } catch (playErr) {
          if (playErr?.name === "NotAllowedError" && isMountedRef.current) {
            pendingAudioDoneRef.current = finish;
            setPendingAudioUnlock(true);
            return;
          }
          throw playErr;
        }
      } catch {
        if (!isMountedRef.current) return;
        onStart?.();
        speakWithBrowserTts(text, onDone);
      }
    },
    [speakWithBrowserTts, stopAudioPlayback, stopRecordingImmediate]
  );

  // Send transcribed text to /api/interview/chat via SimulasiPage handler
  const submitSpokenTranscript = useCallback(
    async (spokenText) => {
      const cleaned = String(spokenText || "").trim();
      if (!cleaned) {
        if (isMountedRef.current && !interviewEnded) {
          setGiliran("menunggu");
        }
        return;
      }
      if (mengirimRef.current || interviewEnded) return;

      mengirimRef.current = true;
      setGiliran("memproses");

      try {
        const result = await onSendMessage(cleaned);
        if (!isMountedRef.current || !result) return;

        if (result.interviewEnded) {
          speakHrdReply(
            result.reply,
            result.ttsToken,
            () => {
              if (isMountedRef.current) setGiliran("selesai");
            },
            "",
            () => {
              if (isMountedRef.current) setGiliran("hrdaBicara");
            }
          );
          return;
        }

        speakHrdReply(
          result.reply,
          result.ttsToken,
          () => {
            if (isMountedRef.current) {
              setGiliran("menunggu");
            }
          },
          "",
          () => {
            if (isMountedRef.current) setGiliran("hrdaBicara");
          }
        );
      } finally {
        mengirimRef.current = false;
      }
    },
    [interviewEnded, onSendMessage, speakHrdReply]
  );

  // Upload recorded audio blob to /api/interview/stt
  const transcribeAudioBlob = useCallback(
    async (blob) => {
      if (!blob || blob.size < 800) {
        if (isMountedRef.current) setGiliran("menunggu");
        return;
      }

      setGiliran("memproses");
      try {
        const form = new FormData();
        form.append("audio", blob, "speech.webm");

        const res = await fetch("/api/interview/stt", {
          method: "POST",
          body: form,
        });

        if (res.status === 503) {
          // GROQ_API_KEY not configured yet: switch to browser SpeechRecognition if available
          const SpeechRec =
            window.SpeechRecognition || window.webkitSpeechRecognition;
          if (SpeechRec) {
            setUseBrowserStt(true);
            setMicIssue(
              "STT server belum aktif; beralih otomatis ke pengenalan suara browser."
            );
          } else {
            setMicIssue(
              "STT server belum aktif (GROQ_API_KEY belum diisi) dan browser ini tidak mendukung STT bawaan."
            );
          }
          if (isMountedRef.current) setGiliran("menunggu");
          return;
        }

        if (!res.ok) {
          throw new Error("Transkripsi gagal.");
        }

        const data = await res.json();
        const text = String(data?.text || "").trim();
        if (!text) {
          if (isMountedRef.current) setGiliran("menunggu");
          return;
        }

        await submitSpokenTranscript(text);
      } catch {
        if (isMountedRef.current) {
          setMicIssue("Suara gagal diproses, silakan ulangi jawaban Anda.");
          setGiliran("menunggu");
        }
      }
    },
    [submitSpokenTranscript]
  );

  // Browser Web Speech API fallback when server STT returns 503
  useEffect(() => {
    if (!useBrowserStt || giliran !== "menunggu" || interviewEnded) {
      return undefined;
    }
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return undefined;

    const rec = new SpeechRec();
    rec.lang = "id-ID";
    rec.interimResults = false;
    rec.continuous = false;

    rec.onstart = () => {
      if (isMountedRef.current && giliranRef.current === "menunggu") {
        setGiliran("mendengar");
      }
    };
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || "";
      try {
        rec.stop();
      } catch {
        // ignore
      }
      submitSpokenTranscript(text);
    };
    rec.onerror = () => {
      if (isMountedRef.current && giliranRef.current === "mendengar") {
        setGiliran("menunggu");
      }
    };
    rec.onend = () => {
      if (isMountedRef.current && giliranRef.current === "mendengar") {
        setGiliran("menunggu");
      }
    };

    speechRecRef.current = rec;
    try {
      rec.start();
    } catch {
      // ignore start race
    }

    return () => {
      try {
        rec.abort();
      } catch {
        // ignore
      }
    };
  }, [giliran, interviewEnded, submitSpokenTranscript, useBrowserStt]);

  // Speak initial HRD greeting on mount
  useEffect(() => {
    if (spokenInitialRef.current || interviewEnded) return;
    const lastHrd = [...transcript].reverse().find((m) => m.from === "hrd");
    if (!lastHrd?.text) return;
    spokenInitialRef.current = true;

    speakHrdReply(
      lastHrd.text,
      lastHrd.ttsToken || "",
      () => {
        if (isMountedRef.current) {
          setGiliran("menunggu");
        }
      },
      lastHrd.prefetchedAudioUrl || ""
    );
  }, [interviewEnded, speakHrdReply, transcript]);

  // Initialize microphone & Auto-VAD loop (active only for MediaRecorder mode)
  useEffect(() => {
    if (useBrowserStt || interviewEnded) return undefined;
    let cancelled = false;

    async function initMic() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicIssue(
          "Browser tidak mendukung akses mikrofon. Gunakan Mode Teks untuk melanjutkan."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        if (ctx.state === "suspended") {
          await ctx.resume().catch(() => {});
        }
        audioCtxRef.current = ctx;

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);
        analyserRef.current = analyser;

        const buf = new Float32Array(analyser.fftSize);

        const startRecorder = (isManual = false) => {
          if (recorderRef.current || !streamRef.current) return;
          manualRecordRef.current = Boolean(isManual);
          const mimeCandidates = [
            "audio/webm;codecs=opus",
            "audio/webm",
            "audio/mp4",
          ];
          const mimeType = mimeCandidates.find((m) =>
            MediaRecorder.isTypeSupported(m)
          );
          const rec = mimeType
            ? new MediaRecorder(streamRef.current, { mimeType })
            : new MediaRecorder(streamRef.current);

          chunksRef.current = [];
          rec.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
          };
          rec.onstop = () => {
            if (recTimeoutRef.current) {
              window.clearTimeout(recTimeoutRef.current);
              recTimeoutRef.current = null;
            }
            manualRecordRef.current = false;
            const blob = new Blob(chunksRef.current, {
              type: rec.mimeType || "audio/webm",
            });
            chunksRef.current = [];
            recorderRef.current = null;
            if (isMountedRef.current && giliranRef.current === "mendengar") {
              transcribeAudioBlob(blob);
            }
          };

          recorderRef.current = rec;
          rec.start(250);
          setGiliran("mendengar");
          silenceStartAtRef.current = 0;

          recTimeoutRef.current = window.setTimeout(() => {
            if (recorderRef.current?.state === "recording") {
              recorderRef.current.stop();
            }
          }, MAX_RECORD_MS);
        };

        startRecorderRef.current = startRecorder;
        stopRecorderRef.current = () => {
          manualRecordRef.current = false;
          if (recorderRef.current?.state === "recording") {
            recorderRef.current.stop();
          }
        };

        const tick = (now) => {
          if (cancelled) return;
          const currentState = giliranRef.current;

          if (
            (currentState === "menunggu" || currentState === "mendengar") &&
            analyserRef.current
          ) {
            analyserRef.current.getFloatTimeDomainData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i += 1) {
              sum += buf[i] * buf[i];
            }
            const rms = Math.sqrt(sum / buf.length);

            if (currentState === "menunggu") {
              if (rms > VAD_SPEECH_RMS) {
                if (!speechStartAtRef.current) speechStartAtRef.current = now;
                if (now - speechStartAtRef.current >= VAD_SPEECH_HOLD_MS) {
                  speechStartAtRef.current = 0;
                  startRecorder();
                }
              } else {
                speechStartAtRef.current = 0;
              }
            } else if (currentState === "mendengar" && !manualRecordRef.current) {
              if (rms < VAD_SILENCE_RMS) {
                if (!silenceStartAtRef.current) silenceStartAtRef.current = now;
                if (now - silenceStartAtRef.current >= VAD_SILENCE_HOLD_MS) {
                  silenceStartAtRef.current = 0;
                  if (recorderRef.current?.state === "recording") {
                    recorderRef.current.stop();
                  }
                }
              } else {
                silenceStartAtRef.current = 0;
              }
            }
          } else {
            speechStartAtRef.current = 0;
            silenceStartAtRef.current = 0;
          }

          rafRef.current = window.requestAnimationFrame(tick);
        };

        rafRef.current = window.requestAnimationFrame(tick);
      } catch {
        if (!cancelled) {
          setMicIssue(
            "Izin mikrofon ditolak atau perangkat tidak tersedia. Anda dapat beralih ke Mode Teks."
          );
        }
      }
    }

    initMic();

    return () => {
      cancelled = true;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      stopRecordingImmediate();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      startRecorderRef.current = null;
      stopRecorderRef.current = null;
    };
  }, [interviewEnded, stopRecordingImmediate, transcribeAudioBlob, useBrowserStt]);

  // Ensure AudioContext resumes whenever it's the user's turn
  useEffect(() => {
    if (giliran === "menunggu" && audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, [giliran]);

  const handleUnlockAudio = useCallback(async () => {
    setPendingAudioUnlock(false);
    const audio = audioElRef.current;
    const done = pendingAudioDoneRef.current;
    pendingAudioDoneRef.current = null;
    if (!audio) {
      done?.();
      return;
    }
    try {
      await audio.play();
    } catch {
      done?.();
    }
  }, []);

  const handleUserTileClick = useCallback(() => {
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    if (giliranRef.current === "menunggu") {
      startRecorderRef.current?.(true);
    } else if (giliranRef.current === "mendengar") {
      stopRecorderRef.current?.();
    }
  }, []);

  // Global unmount cleanup
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopRecordingImmediate();
      stopAudioPlayback();
    };
  }, [stopAudioPlayback, stopRecordingImmediate]);

  const hrdActive = giliran === "hrdaBicara";
  const userActive = giliran === "mendengar";

  const hrdStatusText =
    giliran === "memproses"
      ? "HRD sedang berpikir…"
      : giliran === "mendengar"
        ? "Mendengarkan…"
        : giliran === "selesai"
          ? "Interview selesai"
          : "Menunggu giliran bicara";

  const userStatusText =
    giliran === "memproses"
      ? "HRD sedang berpikir…"
      : giliran === "hrdaBicara"
        ? "HRD sedang bicara…"
        : giliran === "selesai"
          ? "Interview selesai"
          : "Silakan bicara… (atau klik di sini)";

  return (
    <motion.section
      key="phase-voice"
      className="sim-panel sim-chat-panel"
      aria-label="Room Voice Interview HRD AI"
      initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
      transition={{ duration: 0.45, ease: EXPO_EASE }}
    >
      {/* Header Room Voice */}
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
            onClick={onSwitchToText}
          >
            Mode Teks
          </button>
          <span className="sim-online-pill sim-voice-timer-pill">
            <span>Terhubung · {formatTimer(elapsedSec)}</span>
          </span>
        </div>
      </div>

      {pendingAudioUnlock && (
        <div className="sim-voice-mic-banner" role="status">
          <span>Browser memblokir pemutaran audio otomatis.</span>
          <button
            type="button"
            className="sim-outline-blue-btn"
            onClick={handleUnlockAudio}
          >
            Putar Suara HRD
          </button>
        </div>
      )}

      {micIssue && (
        <div className="sim-voice-mic-banner" role="status">
          <span>{micIssue}</span>
          <button
            type="button"
            className="sim-outline-blue-btn"
            onClick={onSwitchToText}
          >
            Pindah ke Mode Teks
          </button>
        </div>
      )}

      {/* Panggung Voice: 2 Tile berdampingan (HRD & Anda) */}
      <div className="sim-voice-stage">
        <div
          className={`sim-voice-tile ${hrdActive ? "sim-voice-tile--active" : ""}`}
        >
          <div className="sim-voice-avatar">
            <img src={hrdAvatar} alt="HRD" className="sim-hrd-avatar-img" />
          </div>

          <div className="sim-voice-mid">
            {hrdActive ? (
              <WaveformBars />
            ) : (
              <p className="sim-voice-status">{hrdStatusText}</p>
            )}
          </div>

          <span className="sim-voice-name-pill">HRD</span>
        </div>

        <div
          className={`sim-voice-tile ${userActive ? "sim-voice-tile--active" : ""}`}
          role="button"
          tabIndex={0}
          style={{ cursor: giliran === "menunggu" || giliran === "mendengar" ? "pointer" : "default" }}
          onClick={handleUserTileClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleUserTileClick();
            }
          }}
        >
          <div className="sim-voice-avatar sim-voice-avatar--user">
            <UserSilhouette />
          </div>

          <div className="sim-voice-mid">
            {userActive ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <WaveformBars />
                <p className="sim-voice-status">Merekam… klik lagi untuk kirim</p>
              </div>
            ) : (
              <p className="sim-voice-status">{userStatusText}</p>
            )}
          </div>

          <span className="sim-voice-name-pill">Anda</span>
        </div>
      </div>

      {interviewEnded && (
        <div className="sim-chat-ended-banner" role="status">
          Sesi interview telah ditutup oleh HRD AI. Lanjut ke Tahap 5 untuk melihat skor
          kecocokan dan evaluasi lengkap.
        </div>
      )}

      <p className="sim-voice-hint">
        Suara langsung · HRD dan Anda bicara bergantian
      </p>

      {/* Navigation Bar */}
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
          <span>LANJUT KE TAHAP 5</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </motion.section>
  );
});

export default VoiceInterviewRoom;

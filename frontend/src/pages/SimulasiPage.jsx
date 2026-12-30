import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ROLES } from "../data/roles.js";
import { api } from "../lib/api.js";
import { scrollToTopImmediate } from "../lib/lenis.js";
import { useReducedMotion } from "../hooks/useHomepageMotion.js";
import HomeAmbientBg from "../components/home/HomeAmbientBg.jsx";
import SimulasiStepper from "../components/simulasi/SimulasiStepper.jsx";
import TaskStagePanel from "../components/simulasi/TaskStagePanel.jsx";
import InterviewStagePanel from "../components/simulasi/InterviewStagePanel.jsx";
import ResultStagePanel from "../components/simulasi/ResultStagePanel.jsx";
import SimulasiErrorBox from "../components/simulasi/SimulasiErrorBox.jsx";
import "../styles/simulasi.css";

const EXPO_EASE = [0.16, 1, 0.3, 1];
const MAX_CHAT_HISTORY = 20;

function extractErrorInfo(err, fallbackMsg) {
  return {
    message: err?.message || fallbackMsg,
    isRateLimit: Boolean(err?.isRateLimit || err?.status === 429),
    retryAfter: err?.retryAfter || 60,
    status: err?.status || 0,
  };
}

function buildTaskAnswerString(draft) {
  const typed = (draft?.text ?? "").trim();
  const file = draft?.file ?? null;

  if (!typed && !file) return "";
  if (typed && !file) return typed.slice(0, 5000);

  const filePart = file.extractedText
    ? `[Lampiran: ${file.name}]\n${file.extractedText}`
    : `[Lampiran file jawaban: ${file.name}]`;

  if (!typed) return filePart.slice(0, 5000);
  return `${typed}\n\n${filePart}`.slice(0, 5000);
}

function Simulation({ role }) {
  const reducedMotion = useReducedMotion();

  // Stage 1..5 state (strictly stateless React useState — NO localStorage/sessionStorage)
  const [step, setStep] = useState(1);

  // Tasks (Stage 1-3)
  const [tasksState, setTasksState] = useState({
    status: "loading", // "loading" | "ready" | "error"
    tasks: [],
    error: null,
  });
  const [answers, setAnswers] = useState([
    { text: "", file: null },
    { text: "", file: null },
    { text: "", file: null },
  ]);

  // Stage 4: CV & Interview
  const [phase4, setPhase4] = useState("cvInput"); // "cvInput" | "loading" | "chat" | "error"
  const [cvFile, setCvFile] = useState(null);
  const [cvAnalysis, setCvAnalysis] = useState(null);
  const [cvSignature, setCvSignature] = useState("");
  const [transcript, setTranscript] = useState([]);
  const [interviewEnded, setInterviewEnded] = useState(false);
  const [phase4Error, setPhase4Error] = useState(null);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const mengirimRef = useRef(false);

  // Stage 5: Final Score
  const [scoreState, setScoreState] = useState({
    status: "idle", // "idle" | "loading" | "ready" | "error"
    data: null,
    error: null,
  });

  // StrictMode-safe mount tracking & once-guards
  const isMountedRef = useRef(true);
  const tasksFetchedRef = useRef(false);
  const scoreFetchedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // TanStack Query mutations for the 4 stateless POST endpoints
  const tasksMutation = useMutation({
    mutationFn: (roleName) =>
      api("/tasks", { method: "POST", body: { role: roleName } }),
  });

  const interviewStartMutation = useMutation({
    mutationFn: (formData) =>
      api("/interview/start", { method: "POST", body: formData }),
  });

  const interviewChatMutation = useMutation({
    mutationFn: (payload) =>
      api("/interview/chat", { method: "POST", body: payload }),
  });

  const scoreMutation = useMutation({
    mutationFn: (payload) => api("/score", { method: "POST", body: payload }),
  });

  // 1. Fetch 3 tasks ONCE on mount (StrictMode-safe via isMountedRef)
  const triggerTasksMutate = tasksMutation.mutateAsync;
  useEffect(() => {
    if (tasksFetchedRef.current) return;
    tasksFetchedRef.current = true;

    (async () => {
      try {
        const data = await triggerTasksMutate(role.name);
        if (!isMountedRef.current) return;
        if (!Array.isArray(data?.tasks) || data.tasks.length !== 3) {
          throw new Error("Format tugas dari layanan AI tidak valid.");
        }
        setTasksState({ status: "ready", tasks: data.tasks, error: null });
      } catch (err) {
        if (!isMountedRef.current) return;
        setTasksState({
          status: "error",
          tasks: [],
          error: extractErrorInfo(
            err,
            "Terjadi kendala saat menyiapkan tiga tugas untuk role ini. Muat ulang halaman untuk mencoba kembali."
          ),
        });
      }
    })();
  }, [role.name, triggerTasksMutate]);

  // Smooth scroll back to top on stage change
  useEffect(() => {
    scrollToTopImmediate();
  }, [step]);

  // Draft update handler for current task (step 1..3)
  const handleChangeDraft = useCallback(
    (nextDraft) => {
      setAnswers((prev) => {
        const copy = [...prev];
        copy[step - 1] = nextDraft;
        return copy;
      });
    },
    [step]
  );

  const handlePrevTask = useCallback(() => {
    setStep((prev) => Math.max(1, prev - 1));
  }, []);

  const handleNextTask = useCallback(() => {
    setStep((prev) => Math.min(4, prev + 1));
  }, []);

  // 2. Stage 4: Start interview (multipart FormData with CV file)
  const handleStartInterview = useCallback(async () => {
    if (!cvFile) return;
    setPhase4("loading");
    setPhase4Error(null);

    try {
      const formData = new FormData();
      formData.append("role", role.name);
      formData.append("localTime", new Date().toISOString());
      formData.append("cv", cvFile);

      const data = await interviewStartMutation.mutateAsync(formData);
      if (typeof data?.reply !== "string" || !data.reply.trim()) {
        throw new Error("Respon pembuka HRD AI tidak valid.");
      }

      let prefetchedAudioUrl = "";
      if (data.ttsToken) {
        try {
          const ttsRes = await fetch("/api/interview/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: data.reply, ttsToken: data.ttsToken }),
          });
          if (ttsRes.ok) {
            const blob = await ttsRes.blob();
            prefetchedAudioUrl = URL.createObjectURL(blob);
          }
        } catch {
          // Fallback: VoiceInterviewRoom will fetch TTS normally
        }
      }

      setCvAnalysis(data.cvAnalysis ?? null);
      setCvSignature(data.cvSignature || "");
      setInterviewEnded(Boolean(data.interviewEnded));
      setTranscript([
        {
          from: "hrd",
          text: data.reply,
          ttsToken: data.ttsToken || "",
          prefetchedAudioUrl,
        },
      ]);
      setPhase4("chat");
    } catch (err) {
      setPhase4Error(
        extractErrorInfo(
          err,
          "Sesi analisis CV mengalami kendala. Jawaban tugas Anda di tahap 1–3 tetap aman."
        )
      );
      setPhase4(err?.status === 400 ? "cvInput" : "error");
    }
  }, [cvFile, interviewStartMutation, role.name]);

  // 3. Stage 4: Send chat turn (history BEFORE message, max 20 messages, single-flight guard)
  const handleSendMessage = useCallback(
    async (text) => {
      if (mengirimRef.current || interviewEnded) return null;
      const trimmed = text.trim();
      if (!trimmed) return null;

      mengirimRef.current = true;
      setIsSendingChat(true);

      const historyBeforeMessage = transcript.slice(-MAX_CHAT_HISTORY);
      setTranscript((prev) => [...prev, { from: "user", text: trimmed }]);

      try {
        const data = await interviewChatMutation.mutateAsync({
          role: role.name,
          cvAnalysis: cvAnalysis ?? {},
          cvSignature,
          history: historyBeforeMessage,
          message: trimmed,
        });

        if (typeof data?.reply !== "string" || !data.reply.trim()) {
          throw new Error("Balasan HRD AI tidak valid.");
        }

        const ended = Boolean(data.interviewEnded);
        const ttsToken = data.ttsToken || "";
        setTranscript((prev) => [
          ...prev,
          { from: "hrd", text: data.reply, ttsToken },
        ]);
        if (ended) {
          setInterviewEnded(true);
        }
        return { reply: data.reply, interviewEnded: ended, ttsToken };
      } catch (err) {
        setPhase4Error(
          extractErrorInfo(
            err,
            "Sesi percakapan interview mengalami kendala. Jawaban tugas Anda di tahap 1–3 tetap aman."
          )
        );
        setPhase4("error");
        return null;
      } finally {
        mengirimRef.current = false;
        setIsSendingChat(false);
      }
    },
    [cvAnalysis, cvSignature, interviewChatMutation, interviewEnded, role.name, transcript]
  );

  // Reset ONLY Stage 4 state (Stage 1-3 answers stay completely intact)
  const handleResetPhase4 = useCallback(() => {
    setCvFile(null);
    setCvAnalysis(null);
    setCvSignature("");
    setTranscript([]);
    setInterviewEnded(false);
    setPhase4Error(null);
    setIsSendingChat(false);
    mengirimRef.current = false;
    setPhase4("cvInput");
  }, []);

  // Build final /api/score payload from React state
  const buildScorePayload = useCallback(
    (skipInterview = false) => {
      const formattedTasks = [0, 1, 2].map((idx) => {
        const taskObj = tasksState.tasks[idx];
        const draft = answers[idx];
        const answerStr = buildTaskAnswerString(draft);
        const isAnswered = answerStr.trim().length > 0;
        return {
          status: isAnswered ? "answered" : "skipped",
          question: taskObj?.judul || `Tugas ${idx + 1}`,
          answer: isAnswered ? answerStr : "",
        };
      });

      const userTurnCount = transcript.filter((m) => m.from === "user").length;
      const interviewAnswered = !skipInterview && userTurnCount >= 3;

      return {
        role: role.name,
        cvAnalysis: cvAnalysis ?? {
          name: "",
          summary: "",
          cvScore: 0,
          strengths: [],
          gaps: [],
        },
        cvSignature,
        tasks: formattedTasks,
        interview: {
          status: interviewAnswered ? "answered" : "skipped",
          transcript: skipInterview ? [] : transcript,
        },
      };
    },
    [answers, cvAnalysis, cvSignature, role.name, tasksState.tasks, transcript]
  );

  const submitScore = useCallback(
    async (skipInterview = false) => {
      setScoreState({ status: "loading", data: null, error: null });
      try {
        const payload = buildScorePayload(skipInterview);
        const data = await scoreMutation.mutateAsync(payload);
        if (typeof data?.total !== "number" || !data?.komponen) {
          throw new Error("Format penilaian akhir dari layanan AI tidak valid.");
        }
        setScoreState({ status: "ready", data, error: null });
      } catch (err) {
        setScoreState({
          status: "error",
          data: null,
          error: extractErrorInfo(
            err,
            "Layanan penilaian AI sedang sibuk atau terputus. Seluruh jawaban dan riwayat interview Anda masih tersimpan di halaman ini."
          ),
        });
      }
    },
    [buildScorePayload, scoreMutation]
  );

  // Track whether user skipped stage 4 completely so retryScore uses the exact same intent
  const skippedStage4Ref = useRef(false);

  const handleGoToStep5 = useCallback(
    (skipInterview) => {
      skippedStage4Ref.current = Boolean(skipInterview);
      setStep(5);
      if (!scoreFetchedRef.current) {
        scoreFetchedRef.current = true;
        submitScore(Boolean(skipInterview));
      }
    },
    [submitScore]
  );

  const handleSkipStage4 = useCallback(() => {
    handleGoToStep5(true);
  }, [handleGoToStep5]);

  const handleContinueStage5 = useCallback(() => {
    handleGoToStep5(false);
  }, [handleGoToStep5]);

  // Retry ONLY POST /api/score without reload and without clearing any state
  const handleRetryScore = useCallback(() => {
    submitScore(skippedStage4Ref.current);
  }, [submitScore]);

  const handleReloadPage = useCallback(() => {
    window.location.reload();
  }, []);

  // Fullscreen Error / Rate Limit when initial POST /api/tasks fails
  if (tasksState.status === "error") {
    return (
      <MotionConfig reducedMotion="user">
        <SimulasiErrorBox
          variant="fullscreen"
          isRateLimit={Boolean(tasksState.error?.isRateLimit)}
          retryAfterSeconds={tasksState.error?.retryAfter || 60}
          errorCode="ERR_SERVICE_UNAVAILABLE"
          title="Gagal memuat tugas simulasi"
          message={
            tasksState.error?.message ||
            "Terjadi kendala saat menyiapkan tiga tugas untuk role ini. Muat ulang halaman untuk mencoba kembali."
          }
          buttonLabel="COBA LAGI"
          onRetry={handleReloadPage}
          reducedMotion={reducedMotion}
        />
      </MotionConfig>
    );
  }

  const currentTask = tasksState.tasks[step - 1] ?? null;
  const currentDraft = answers[step - 1] ?? { text: "", file: null };

  return (
    <MotionConfig reducedMotion="user">
      <div className="sim-page">
        <HomeAmbientBg reducedMotion={reducedMotion} />
        <div className="sim-container">
          <SimulasiStepper roleName={role.name} activeStep={step} />

          <main className="sim-stage-shell">
            <AnimatePresence mode="wait">
              {step <= 3 && (
                <motion.div
                  key={`stage-task-${step}`}
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -14, filter: "blur(4px)" }}
                  transition={{ duration: 0.52, ease: EXPO_EASE }}
                >
                  <TaskStagePanel
                    step={step}
                    isLoading={tasksState.status === "loading"}
                    task={currentTask}
                    draft={currentDraft}
                    onChangeDraft={handleChangeDraft}
                    onPrev={handlePrevTask}
                    onNext={handleNextTask}
                  />
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="stage-interview"
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -14, filter: "blur(4px)" }}
                  transition={{ duration: 0.52, ease: EXPO_EASE }}
                >
                  <InterviewStagePanel
                    roleName={role.name}
                    phase={phase4}
                    cvFile={cvFile}
                    transcript={transcript}
                    isSendingChat={isSendingChat}
                    interviewEnded={interviewEnded}
                    errorInfo={phase4Error}
                    onSelectCvFile={setCvFile}
                    onStartInterview={handleStartInterview}
                    onSendMessage={handleSendMessage}
                    onResetPhase4={handleResetPhase4}
                    onPrevToStep3={handlePrevTask}
                    onSkipToStep5={handleSkipStage4}
                    onContinueToStep5={handleContinueStage5}
                  />
                </motion.div>
              )}

              {step === 5 && (
                <motion.div
                  key="stage-result"
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -14, filter: "blur(4px)" }}
                  transition={{ duration: 0.52, ease: EXPO_EASE }}
                >
                  <ResultStagePanel
                    roleName={role.name}
                    status={scoreState.status === "idle" ? "loading" : scoreState.status}
                    score={scoreState.data}
                    errorInfo={scoreState.error}
                    onRetryScore={handleRetryScore}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

export default function SimulasiPage() {
  const { slug } = useParams();
  const role = useMemo(() => ROLES.find((item) => item.slug === slug), [slug]);

  if (!role) {
    return <Navigate to="/pilih" replace />;
  }

  return <Simulation key={role.slug} role={role} />;
}

import mammoth from "mammoth";
import { createRequire } from "node:module";
import { signPayload, verifyPayload } from "../lib/signing.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse/lib/pdf-parse.js");

export const ROLES = [
  "Data Analyst",
  "Software Developer",
  "Digital Marketing Specialist",
  "Content Writer",
  "Customer Service Specialist",
  "HR Officer",
  "Finance Staff",
  "Project Manager",
];

const MAX_TURNS = 10;
const N8N_TIMEOUT_MS = 90_000;
const MAX_CV_CHARS = 15_000;

const isStr = (v, max) => typeof v === "string" && v.length <= max;
const cut = (v, max) => String(v ?? "").slice(0, max);

function cleanCv(c = {}) {
  const safe = c && typeof c === "object" ? c : {};
  return {
    name: cut(safe.name, 100),
    summary: cut(safe.summary, 3000),
    cvScore: Math.max(0, Math.min(100, Number(safe.cvScore) || 0)),
    strengths: Array.isArray(safe.strengths)
      ? safe.strengths.slice(0, 10).map((s) => cut(s, 200))
      : [],
    gaps: Array.isArray(safe.gaps)
      ? safe.gaps.slice(0, 10).map((s) => cut(s, 200))
      : [],
  };
}

function cleanMsgs(list, max) {
  return (Array.isArray(list) ? list : []).slice(0, max).map((m) => ({
    from: m?.from === "user" ? "user" : "hrd",
    text: cut(m?.text, 2000),
  }));
}

async function callN8n(url, payload) {
  const headers = { "Content-Type": "application/json" };
  if (process.env.N8N_SECRET) {
    headers["x-api-secret"] = process.env.N8N_SECRET;
  }

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(N8N_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`n8n merespons status ${response.status}`);
  }
  return response.json();
}

async function forwardToN8n(res, url, payload) {
  try {
    const data = await callN8n(url, payload);
    if (data && data.error) {
      return res.status(502).json(data);
    }
    if (data?.isCv === false) {
      return res.status(400).json({
        error: "Dokumen yang diunggah bukan CV atau resume. Silakan unggah file CV yang valid.",
      });
    }
    return res.json(data);
  } catch (err) {
    console.error("[n8n error]", err.message);
    return res.status(502).json({ error: "Layanan AI gagal, coba lagi." });
  }
}

function validateMagicBytes(buffer, ext, mime) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) return false;
  if (ext === "pdf" || mime === "application/pdf") {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (
    ext === "docx" ||
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return (
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }
  if (ext === "txt" || mime === "text/plain") {
    const sample = buffer.subarray(0, Math.min(512, buffer.length));
    return !sample.includes(0x00);
  }
  return false;
}

async function extractTextFromFile(file) {
  const ext = (file.originalname?.split(".").pop() || "").toLowerCase();
  const mime = (file.mimetype || "").toLowerCase();

  if (!validateMagicBytes(file.buffer, ext, mime)) {
    const error = new Error("Isi file tidak sesuai format yang diizinkan.");
    error.statusCode = 400;
    throw error;
  }

  let rawText = "";
  if (ext === "pdf" || mime === "application/pdf") {
    const parsed = await pdfParse(file.buffer);
    rawText = parsed?.text || "";
  } else if (
    ext === "docx" ||
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const parsed = await mammoth.extractRawText({ buffer: file.buffer });
    rawText = parsed?.value || "";
  } else if (ext === "txt" || mime === "text/plain") {
    rawText = file.buffer.toString("utf8");
  } else {
    const error = new Error("Format file CV tidak didukung. Gunakan PDF atau DOCX.");
    error.statusCode = 400;
    throw error;
  }

  const normalized = rawText.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!normalized) {
    const error = new Error("Isi teks di dalam file CV kosong atau tidak dapat dibaca.");
    error.statusCode = 400;
    throw error;
  }

  return normalized.slice(0, MAX_CV_CHARS);
}

// 1. POST /api/tasks -> Workflow A (generateTasks)
export async function generateTasks(req, res) {
  const b = req.body ?? {};
  if (!ROLES.includes(b.role)) {
    return res.status(400).json({ error: "Input tidak valid" });
  }

  return forwardToN8n(res, process.env.N8N_A_URL, {
    action: "generateTasks",
    role: b.role,
  });
}

// 2. POST /api/interview/start -> Workflow B (mode: start)
// Mendukung application/json ({ role, cvText, localTime }) maupun multipart/form-data (file cv PDF/DOCX)
export async function startInterview(req, res) {
  const b = req.body ?? {};
  if (!ROLES.includes(b.role) || !isStr(b.localTime, 50) || !b.localTime.trim()) {
    return res.status(400).json({ error: "Input tidak valid" });
  }

  const uploadedFile =
    req.file ||
    req.files?.cv?.[0] ||
    req.files?.file?.[0] ||
    null;

  let cvText = "";
  if (uploadedFile) {
    try {
      cvText = await extractTextFromFile(uploadedFile);
    } catch (err) {
      if (err.statusCode === 400) {
        return res.status(400).json({ error: err.message });
      }
      console.error("[cv extract error]", err.message);
      return res.status(400).json({ error: "File CV gagal dibaca. Pastikan file tidak rusak." });
    }
  } else {
    if (!isStr(b.cvText, MAX_CV_CHARS) || !b.cvText.trim()) {
      return res.status(400).json({ error: "Input tidak valid" });
    }
    cvText = b.cvText;
  }

  try {
    const data = await callN8n(process.env.N8N_B_URL, {
      mode: "start",
      role: b.role,
      cvText,
      localTime: b.localTime,
    });
    if (data && data.error) {
      return res.status(502).json(data);
    }
    if (data?.isCv === false) {
      return res.status(400).json({
        error: "Dokumen yang diunggah bukan CV atau resume. Silakan unggah file CV yang valid.",
      });
    }

    const cleanedCv = cleanCv(data?.cvAnalysis);
    const cvSignature = signPayload("cv", { role: b.role, cvAnalysis: cleanedCv });
    const ttsToken =
      typeof data?.reply === "string" && data.reply.trim()
        ? signPayload("tts", { text: data.reply.trim() })
        : "";

    return res.json({
      ...data,
      cvAnalysis: cleanedCv,
      cvSignature,
      ttsToken,
    });
  } catch (err) {
    console.error("[n8n error]", err.message);
    return res.status(502).json({ error: "Layanan AI gagal, coba lagi." });
  }
}

// 3. POST /api/interview/chat -> Workflow B (mode: chat)
export async function chatInterview(req, res) {
  const b = req.body ?? {};
  if (
    !ROLES.includes(b.role) ||
    !isStr(b.message, 1000) ||
    !b.message.trim() ||
    !Array.isArray(b.history) ||
    b.history.length > MAX_TURNS * 2
  ) {
    return res.status(400).json({ error: "Input tidak valid" });
  }

  const cleanedCv = cleanCv(b.cvAnalysis);
  const hasCv = cleanedCv.cvScore > 0 || cleanedCv.summary.length > 0;
  const cvValid =
    !hasCv || verifyPayload("cv", { role: b.role, cvAnalysis: cleanedCv }, b.cvSignature);
  const safeCv = cvValid
    ? cleanedCv
    : { name: "", summary: "", cvScore: 0, strengths: [], gaps: [] };

  try {
    const data = await callN8n(process.env.N8N_B_URL, {
      mode: "chat",
      role: b.role,
      cvAnalysis: safeCv,
      history: cleanMsgs(b.history, MAX_TURNS * 2),
      message: b.message,
    });
    if (data && data.error) {
      return res.status(502).json(data);
    }
    if (data?.isCv === false) {
      return res.status(400).json({
        error: "Dokumen yang diunggah bukan CV atau resume. Silakan unggah file CV yang valid.",
      });
    }

    const ttsToken =
      typeof data?.reply === "string" && data.reply.trim()
        ? signPayload("tts", { text: data.reply.trim() })
        : "";

    return res.json({ ...data, ttsToken });
  } catch (err) {
    console.error("[n8n error]", err.message);
    return res.status(502).json({ error: "Layanan AI gagal, coba lagi." });
  }
}

// 4. POST /api/score -> Workflow A (finalScore)
export async function scoreSimulation(req, res) {
  const b = req.body ?? {};
  if (!ROLES.includes(b.role)) {
    return res.status(400).json({ error: "Input tidak valid" });
  }
  if (!Array.isArray(b.tasks) || b.tasks.length > 3) {
    return res.status(400).json({ error: "Input tidak valid" });
  }

  const cleanedCv = cleanCv(b.cvAnalysis);
  const hasCv = cleanedCv.cvScore > 0 || cleanedCv.summary.length > 0;
  const cvValid =
    !hasCv || verifyPayload("cv", { role: b.role, cvAnalysis: cleanedCv }, b.cvSignature);

  const safeCv = cvValid
    ? cleanedCv
    : { name: "", summary: "", cvScore: 0, strengths: [], gaps: [] };

  const payload = {
    action: "finalScore",
    role: b.role,
    cvAnalysis: safeCv,
    tasks: b.tasks.map((t = {}) => {
      const answer = cut(t?.answer, 5000);
      const isAnswered = t?.status === "answered" && answer.trim().length > 0;
      return {
        status: isAnswered ? "answered" : "skipped",
        question: cut(t?.question, 3000),
        answer: isAnswered ? answer : "",
      };
    }),
    interview: {
      status: b.interview?.status === "answered" ? "answered" : "skipped",
      transcript: cleanMsgs(b.interview?.transcript, MAX_TURNS * 2 + 2),
    },
  };

  return forwardToN8n(res, process.env.N8N_A_URL, payload);
}

// 5. POST /api/tasks/extract -> Ekstrak teks lampiran PDF/DOCX/TXT untuk tugas Tahap 1-3
export async function extractTaskAttachment(req, res) {
  const uploadedFile =
    req.file ||
    req.files?.file?.[0] ||
    req.files?.cv?.[0] ||
    null;

  if (!uploadedFile) {
    return res.status(400).json({ error: "File lampiran tidak ditemukan." });
  }

  try {
    const extracted = await extractTextFromFile(uploadedFile);
    return res.json({ text: extracted.slice(0, 4000) });
  } catch (err) {
    if (err.statusCode === 400) {
      return res.status(400).json({ error: err.message });
    }
    console.error("[task extract error]", err.message);
    return res.status(400).json({ error: "File gagal dibaca." });
  }
}

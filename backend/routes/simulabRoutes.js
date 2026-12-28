import { Router } from "express";
import multer from "multer";
import {
  chatInterview,
  extractTaskAttachment,
  generateTasks,
  scoreSimulation,
  startInterview,
} from "../controller/simulabController.js";
import { speechToText, textToSpeech } from "../controller/voiceController.js";

const router = Router();

const MAX_CV_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

const uploadCv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CV_FILE_BYTES },
  fileFilter: (_req, file, cb) => {
    const parts = (file.originalname || "").split(".");
    const ext = parts.length > 1 ? parts.pop().toLowerCase() : "";
    const mime = (file.mimetype || "").toLowerCase();
    const validExt = ["pdf", "docx", "txt"].includes(ext);
    const validMime = ALLOWED_MIME.has(mime);
    const neutralMime = !mime || mime === "application/octet-stream";
    if (validExt && (validMime || neutralMime)) {
      cb(null, true);
    } else {
      const err = new Error("Format file harus PDF, DOCX, atau TXT.");
      err.status = 400;
      cb(err);
    }
  },
});

const cvUploadMiddleware = uploadCv.fields([
  { name: "cv", maxCount: 1 },
  { name: "file", maxCount: 1 },
]);

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB

const uploadAudio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AUDIO_BYTES },
  fileFilter: (_req, file, cb) => {
    const mime = (file.mimetype || "").toLowerCase();
    if (!mime || mime.startsWith("audio/") || mime === "video/webm") {
      cb(null, true);
    } else {
      const err = new Error("Format audio tidak didukung.");
      err.status = 400;
      cb(err);
    }
  },
});

router.post("/tasks", generateTasks);
router.post("/tasks/extract", cvUploadMiddleware, extractTaskAttachment);
router.post("/interview/start", cvUploadMiddleware, startInterview);
router.post("/interview/chat", chatInterview);
router.post("/interview/tts", textToSpeech);
router.post("/interview/stt", uploadAudio.single("audio"), speechToText);
router.post("/score", scoreSimulation);

export default router;

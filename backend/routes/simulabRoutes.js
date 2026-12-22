import { Router } from "express";
import multer from "multer";
import {
  chatInterview,
  generateTasks,
  scoreSimulation,
  startInterview,
} from "../controller/simulabController.js";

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
    if (ext ? validExt : validMime) {
      cb(null, true);
    } else {
      const err = new Error("Format file CV harus PDF atau DOCX.");
      err.status = 400;
      cb(err);
    }
  },
});

const cvUploadMiddleware = uploadCv.fields([
  { name: "cv", maxCount: 1 },
  { name: "file", maxCount: 1 },
]);

router.post("/tasks", generateTasks);
router.post("/interview/start", cvUploadMiddleware, startInterview);
router.post("/interview/chat", chatInterview);
router.post("/score", scoreSimulation);

export default router;

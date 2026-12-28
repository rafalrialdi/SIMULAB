import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import multer from "multer";
import simulabRoutes from "./routes/simulabRoutes.js";

const { N8N_A_URL, N8N_B_URL, ALLOWED_ORIGIN, PORT = 3000, NODE_ENV } = process.env;

if (!N8N_A_URL || !N8N_B_URL) {
  console.error("Error: N8N_A_URL dan N8N_B_URL wajib diisi di .env");
  process.exit(1);
}

if (NODE_ENV === "production" && !process.env.N8N_SECRET) {
  console.error("Error: N8N_SECRET wajib diisi saat NODE_ENV=production");
  process.exit(1);
}

const app = express();
app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: ALLOWED_ORIGIN
      ? ALLOWED_ORIGIN.split(",").map((origin) => origin.trim())
      : "http://localhost:5173",
  })
);
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "200kb" }));

const RATE_LIMIT_MESSAGE =
  "Terlalu banyak permintaan dari IP Anda. Silakan coba beberapa menit lagi.";

const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).type("text/plain; charset=utf-8").send(RATE_LIMIT_MESSAGE);
  },
});

const heavyAiHourlyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).type("text/plain; charset=utf-8").send(RATE_LIMIT_MESSAGE);
  },
});

const voiceHourlyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).type("text/plain; charset=utf-8").send(RATE_LIMIT_MESSAGE);
  },
});

const extractHourlyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).type("text/plain; charset=utf-8").send(RATE_LIMIT_MESSAGE);
  },
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/tasks/extract", extractHourlyLimiter);
app.use(["/api/tasks", "/api/interview/start", "/api/score"], heavyAiHourlyLimiter);
app.use(["/api/interview/chat", "/api/interview/stt", "/api/interview/tts"], voiceHourlyLimiter);
app.use("/api", apiLimiter, simulabRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan" });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(413)
        .json({ error: "Ukuran file melebihi batas maksimal." });
    }
    return res.status(400).json({ error: "Upload file tidak valid." });
  }

  if (err?.type === "entity.too.large" || err?.status === 413) {
    return res.status(413).json({ error: "Ukuran permintaan terlalu besar." });
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Input tidak valid" });
  }

  if (err?.status === 400) {
    return res.status(400).json({ error: err.message || "Input tidak valid" });
  }

  console.error("[server error]", err);
  return res.status(500).json({ error: "Terjadi kesalahan pada server." });
});

app.listen(PORT, () => {
  console.log(`SimuLab API berjalan di http://localhost:${PORT}`);
});

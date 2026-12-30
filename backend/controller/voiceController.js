import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { verifyPayload } from "../lib/signing.js";

const MAX_TTS_CHARS = 1200;
const MAX_STT_CHARS = 1000;
const GROQ_STT_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const GROQ_STT_MODEL = "whisper-large-v3-turbo";
const PLACEHOLDER_KEY = "PASTE_YOUR_GROQ_API_KEY_HERE";

function validateAudioMagicBytes(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return false;
  // WebM / Matroska (EBML): 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return true;
  // OGG: OggS
  if (buf.subarray(0, 4).toString("ascii") === "OggS") return true;
  // WAV: RIFF....WAVE
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WAVE"
  ) {
    return true;
  }
  // MP3: ID3 or frame sync 0xFF 0xE0
  if (buf.subarray(0, 3).toString("ascii") === "ID3") return true;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  // MP4 / M4A: ....ftyp
  if (buf.length >= 8 && buf.subarray(4, 8).toString("ascii") === "ftyp") return true;
  return false;
}

const EDGE_TTS_TIMEOUT_MS = 6000;

async function synthesizeEdgeTts(text) {
  const voice = (process.env.TTS_VOICE || "id-ID-GadisNeural").trim();
  const tts = new MsEdgeTTS();
  let timer;
  try {
    const work = (async () => {
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, { rate: "+10%" });
      const chunks = [];
      for await (const chunk of audioStream) {
        chunks.push(chunk);
      }
      const buf = Buffer.concat(chunks);
      if (!buf.length) throw new Error("Audio Edge TTS kosong");
      return buf;
    })();

    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Edge TTS timeout 4s")), EDGE_TTS_TIMEOUT_MS);
    });

    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

/**
 * POST /api/interview/tts
 * Pure Microsoft Edge TTS (id-ID-GadisNeural, rate +10%, 4s timeout).
 */
export async function textToSpeech(req, res) {
  const raw = req.body?.text;
  if (typeof raw !== "string" || !raw.trim() || raw.length > MAX_TTS_CHARS) {
    return res.status(400).json({ error: "Teks suara tidak valid." });
  }

  const text = raw.trim();
  if (!verifyPayload("tts", { text }, req.body?.ttsToken)) {
    return res.status(403).json({ error: "Token suara tidak valid." });
  }

  try {
    const audioBuffer = await synthesizeEdgeTts(text);

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Length": String(audioBuffer.length),
      "Cache-Control": "no-store",
      "X-TTS-Provider": "edge-tts",
    });
    return res.send(audioBuffer);
  } catch (err) {
    console.error("[tts error]", err.message);
    return res.status(502).json({ error: "Layanan suara HRD gagal, coba lagi." });
  }
}

/**
 * POST /api/interview/stt
 * Transcribes candidate audio using Groq Whisper (whisper-large-v3-turbo).
 */
export async function speechToText(req, res) {
  const apiKey = (process.env.GROQ_API_KEY || "").trim();
  if (!apiKey || apiKey === PLACEHOLDER_KEY) {
    return res.status(503).json({
      error: "GROQ_API_KEY belum dikonfigurasi.",
      code: "STT_UNAVAILABLE",
    });
  }

  const file = req.file;
  if (!file || !file.buffer?.length) {
    return res.status(400).json({ error: "Rekaman suara tidak ditemukan." });
  }
  if (!validateAudioMagicBytes(file.buffer)) {
    return res.status(400).json({ error: "Isi file audio tidak valid." });
  }

  try {
    const form = new FormData();
    const mimeType = (file.mimetype || "audio/webm").split(";")[0].trim();
    const ext = mimeType.includes("ogg")
      ? "ogg"
      : mimeType.includes("mp4") || mimeType.includes("m4a")
        ? "m4a"
        : mimeType.includes("wav")
          ? "wav"
          : "webm";

    form.append("file", new Blob([file.buffer], { type: mimeType }), `speech.${ext}`);
    form.append("model", GROQ_STT_MODEL);
    form.append("language", "id");
    form.append("response_format", "json");

    const response = await fetch(GROQ_STT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.error("[stt groq error]", response.status, errText.slice(0, 200));
      return res.status(502).json({ error: "Transkripsi suara gagal, coba lagi." });
    }

    const data = await response.json();
    const text = String(data?.text || "").trim().slice(0, MAX_STT_CHARS);
    return res.json({ text });
  } catch (err) {
    console.error("[stt error]", err.message);
    return res.status(502).json({ error: "Transkripsi suara gagal, coba lagi." });
  }
}

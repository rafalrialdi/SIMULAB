# SimuLab — Backend API

Backend Express (ES Modules) untuk **SimuLab**, platform simulasi kerja berbasis AI yang **stateless** (tanpa login dan tanpa database). Backend ini berperan sebagai proxy aman, validator input, ekstraktor file CV (`PDF`/`DOCX`/`TXT`), dan rate limiter antara frontend React dan workflow AI di n8n.

---

## Arsitektur

```
Frontend (React :5173) ──► Express (Backend :3000) ──► n8n (Webhook :5678) ──► LLM
```

- **Stateless penuh:** Tidak ada database, akun, atau penyimpanan sesi di server.
- **Keamanan batas lapis:** Browser hanya berkomunikasi dengan Express. URL webhook n8n dan API key LLM tetap tersembunyi di sisi server/n8n.
- **Penentuan jalur di server:** Field `action` (Workflow A) dan `mode` (Workflow B) selalu ditulis oleh Express setelah input divalidasi.

---

## Struktur Folder `backend/`

```text
backend/
├── controller/
│   └── simulabController.js   # Validasi, sanitasi, ekstraksi CV, & pemanggilan n8n
├── routes/
│   └── simulabRoutes.js       # Definisi route /api/* & middleware upload Multer
├── .env.example               # Template variabel lingkungan
├── .gitignore                 # Abaikan node_modules/ dan .env
├── package.json
├── package-lock.json
└── server.js                  # Entrypoint Express, CORS, Helmet, Morgan, Rate Limit, Error Handler
```

---

## Prasyarat & Instalasi

- **Node.js** `>= 18`
- **n8n** berjalan dengan dua webhook aktif (`workflow-a` dan `workflow-b`)

1. Masuk ke folder `backend`:
   ```bash
   cd backend
   ```

2. Pasang dependensi:
   ```bash
   npm install
   ```

3. Salin `.env.example` menjadi `.env` dan sesuaikan nilainya:
   ```bash
   cp .env.example .env
   ```

   Isi `.env`:
   ```env
   PORT=3000
   N8N_A_URL=http://localhost:5678/webhook/workflow-a
   N8N_B_URL=http://localhost:5678/webhook/workflow-b
   ALLOWED_ORIGIN=http://localhost:5173
   # Opsional jika webhook n8n memakai Header Auth:
   # N8N_SECRET=your-secret-here
   ```

4. Jalankan server:
   ```bash
   # Mode development (nodemon)
   npm run dev

   # Mode production
   npm start
   ```

Server berjalan di `http://localhost:3000` (atau sesuai `PORT` di `.env`).

---

## Daftar 8 Role Baku

Nama `role` bersifat *case-sensitive* dan wajib persis sama dengan daftar berikut:

1. `Data Analyst`
2. `Software Developer`
3. `Digital Marketing Specialist`
4. `Content Writer`
5. `Customer Service Specialist`
6. `HR Officer`
7. `Finance Staff`
8. `Project Manager`

---

## Endpoint API

Seluruh endpoint berada di bawah prefix `/api` (kecuali `/health`) dan dilindungi oleh rate limiter **30 permintaan per menit per IP**.

| Method | Endpoint | Deskripsi | Target n8n |
|---|---|---|---|
| `GET` | `/health` | Cek status server (`{ "status": "ok" }`) | — |
| `POST` | `/api/tasks` | Menghasilkan 3 tugas simulasi terstruktur untuk role terpilih | Workflow A (`action: "generateTasks"`) |
| `POST` | `/api/interview/start` | Menganalisis CV (upload file `PDF`/`DOCX`/`TXT` maks. 5 MB via `multipart/form-data` **atau** JSON `cvText`) dan memulai sesi interview HRD | Workflow B (`mode: "start"`) |
| `POST` | `/api/interview/chat` | Mengirim jawaban kandidat beserta riwayat chat (maks. 20 pesan) ke HRD AI | Workflow B (`mode: "chat"`) |
| `POST` | `/api/score` | Menghitung skor akhir berbobot (`tugas1..3` @ 20%, `cv` 15%, `interview` 25%) beserta ringkasan & evaluasi | Workflow A (`action: "finalScore"`) |

### Batas & Penanganan Error

- **Timeout n8n:** `90.000 ms` (`90 detik`).
- **Batas body JSON:** `200 KB` (`413` jika melebihi).
- **Batas file CV:** `5 MB`, format `.pdf`, `.docx`, atau `.txt` (field `cv` atau `file`).
- **Kode status error:**
  - `400` — Input tidak valid / format file CV tidak didukung / isi CV kosong (`application/json`).
  - `404` — Endpoint tidak ditemukan (`application/json`).
  - `413` — Payload JSON > 200 KB atau file CV > 5 MB (`application/json`).
  - `429` — Rate limit > 30 permintaan/menit per IP terlampaui (`text/plain; charset=utf-8`).
  - `502` — n8n tidak terjangkau, timeout, atau respons AI tidak valid (`application/json`).

---

## Teknologi Utama

- [Express](https://expressjs.com/) — HTTP server & routing REST API
- [Helmet](https://helmetjs.github.io/) & [CORS](https://github.com/expressjs/cors) — keamanan header HTTP & kontrol origin
- [Morgan](https://github.com/expressjs/morgan) — logging HTTP request
- [Multer](https://github.com/expressjs/multer) — penanganan upload file CV di memori
- [pdf-parse](https://www.npmjs.com/package/pdf-parse) & [Mammoth](https://www.npmjs.com/package/mammoth) — ekstraksi teks dari file PDF dan DOCX
- [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) — pembatasan request per IP

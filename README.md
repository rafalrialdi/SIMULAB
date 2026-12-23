# SimuLab — Simulasi Kerja Berbasis AI

**SimuLab** adalah aplikasi web simulasi kerja berbasis AI yang **stateless penuh** — terbuka tanpa login, tanpa database, dan tanpa `localStorage`/`sessionStorage`. Peserta memilih 1 dari 8 role pekerjaan, mengerjakan 3 tugas nyata yang dibuat otomatis oleh AI, mengunggah CV lalu mengikuti interview berbasis chat teks dengan HRD AI, hingga melihat persentase kecocokan serta evaluasi per jawaban.

---

## Arsitektur

```text
React + Vite (Browser :5173) ──► Express API (Backend :3000) ──► n8n (Webhook :5678) ──► LLM
```

### Prinsip Inti
- **Stateless penuh:** Tidak ada database, akun, login, riwayat tersimpan, maupun penyimpanan browser (`localStorage`/`sessionStorage`). Seluruh state simulasi hidup di memori React (`useState`) dan otomatis bersih saat peserta keluar atau me-refresh halaman.
- **Keamanan batas lapis:** Browser hanya berkomunikasi dengan backend Express melalui proxy `/api`. URL webhook n8n dan API key LLM tidak pernah dikirim ke frontend.
- **Penentuan jalur di server:** Field `action` (Workflow A) dan `mode` (Workflow B) selalu ditulis oleh Express setelah seluruh input divalidasi dan disanitasi.
- **Prompt terpusat di n8n:** Logika prompt AI, fallback model LLM, dan validasi struktur output dikelola di 2 workflow n8n (`workflow-a` & `workflow-b`).

---

## Fitur Utama

### 1. Homepage (`/`)
- Tema dark-mode responsif dengan **Lenis smooth scroll** dan latar blueprint halus.
- Hero interaktif dengan tumpukan 8 kartu 3D yang dapat di-drag/lempar.
- Statistik count-up, accordion bobot penilaian, showcase alur simulasi 5 tahap, contoh tugas, CTA akhir, dan footer interaktif.

### 2. Pilih Role (`/pilih`)
- Grid 8 role pekerjaan dengan efek kartu interaktif dan pencarian *real-time* bertenaga animasi `motion/react`.

### 3. Simulasi 5 Tahap (`/simulasi/:slug`)
- **Stepper 5 Tahap** (segilima) + ringkasan bobot penilaian tetap terlihat di atas area kerja.
- **Tahap 1–3 (3 Tugas AI):**
  - 3 soal terstruktur dibuat sekaligus lewat `POST /api/tasks` dengan *skeleton loading*.
  - Mendukung renderer aman **7 tipe blok** (`tabel`, `metrik`, `daftar`, `kode`, `sorotan`, `panel`, `komentar`) tanpa `dangerouslySetInnerHTML`, dilengkapi kotak ekspektasi hasil.
  - Panel jawaban fleksibel: ketik teks (maks. 5.000 karakter), lampirkan file opsional (`PDF`, `DOCX`, `CSV`, `XLSX`, `SQL`, `PNG`, `TXT`, `PPTX` maks. 10 MB), atau keduanya.
- **Tahap 4 (Unggah CV & Interview HRD AI):**
  - Dropzone CV (`PDF`, `DOCX`, `TXT` maks. 5 MB) diekstrak otomatis di sisi backend.
  - Animasi loader kubus 3D + scanner `Menunggu...` saat analisis CV berlangsung.
  - Room chat interview khusus teks (maks. 1.000 karakter per pesan) bersama HRD AI dengan konteks hasil analisis CV dan riwayat percakapan.
- **Tahap 5 (Hasil & Evaluasi Akhir):**
  - Animasi loader kubus 3D saat menghitung skor akhir.
  - Diagram donat SVG kecocokan total, ringkasan penilaian, 5 kartu skor komponen, dan kartu evaluasi paragraf per jawaban (`Tugas 1`, `Tugas 2`, `Tugas 3`, `Interview`).
- **Penanganan Error & Rate Limit (`429`):**
  - Tampilan error dark-mode bersih dengan animasi pixel-art **Chrome Dino auto-run** (berlari & melompati kaktus secara otomatis).
  - Pemulihan aman per tahap: reload halaman pada error awal tugas, reset khusus Tahap 4 tanpa menghapus jawaban Tahap 1–3, dan retry langsung `POST /api/score` pada Tahap 5 tanpa menghilangkan progres.
  - Hitung mundur otomatis untuk rate limit IP `429` (30 permintaan/menit).

---

## Bobot Penilaian

$$\text{Total} = \text{round}(\text{Tugas 1} \times 0.20 + \text{Tugas 2} \times 0.20 + \text{Tugas 3} \times 0.20 + \text{CV} \times 0.15 + \text{Interview} \times 0.25)$$

| Komponen | Bobot | Keterangan |
|---|---:|---|
| Tugas 1 | `20%` | Dinilai bila dijawab (`answered`), `0` bila dilewati |
| Tugas 2 | `20%` | Dinilai bila dijawab (`answered`), `0` bila dilewati |
| Tugas 3 | `20%` | Dinilai bila dijawab (`answered`), `0` bila dilewati |
| Kecocokan CV | `15%` | Hasil analisis CV oleh Workflow B |
| Interview HRD AI | `25%` | Dinilai bila peserta mengirim minimal 3 pesan jawaban |

---

## Daftar 8 Role Baku

Nama `role` bersifat *case-sensitive* dan selaras antara frontend, backend, dan workflow n8n:

| # | Role | Slug URL |
|---|---|---|
| 1 | `Data Analyst` | `/simulasi/data-analyst` |
| 2 | `Software Developer` | `/simulasi/software-developer` |
| 3 | `Digital Marketing Specialist` | `/simulasi/digital-marketing-specialist` |
| 4 | `Content Writer` | `/simulasi/content-writer` |
| 5 | `Customer Service Specialist` | `/simulasi/customer-service-specialist` |
| 6 | `HR Officer` | `/simulasi/hr-officer` |
| 7 | `Finance Staff` | `/simulasi/finance-staff` |
| 8 | `Project Manager` | `/simulasi/project-manager` |

---

## Struktur Direktori

```text
SimuLab/
├── backend/
│   ├── controller/
│   │   └── simulabController.js   # Validasi, sanitasi, ekstraksi CV, & pemanggilan n8n
│   ├── routes/
│   │   └── simulabRoutes.js       # Definisi route /api/* & middleware upload Multer
│   ├── .env.example               # Template variabel lingkungan backend
│   ├── package.json
│   └── server.js                  # Entrypoint Express (CORS, Helmet, Morgan, Rate Limit)
├── frontend/
│   ├── public/                    # Favicon & aset statis publik
│   ├── src/
│   │   ├── assets/                # Font, logo SVG, foto HRD, kartu hero, preview tahap
│   │   ├── components/
│   │   │   ├── home/              # Komponen section Homepage & latar ambient
│   │   │   └── simulasi/          # Stepper, renderer 7 blok tugas, chat HRD, hasil, loader 3D, Dino error
│   │   ├── data/
│   │   │   └── roles.js           # Daftar 8 role baku & metadata
│   │   ├── hooks/
│   │   │   └── useHomepageMotion.js
│   │   ├── lib/
│   │   │   ├── api.js             # Fetch helper aman (cek 429 & !res.ok sebelum JSON)
│   │   │   └── lenis.js           # Pengelola Lenis smooth scroll
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── PilihRolePage.jsx
│   │   │   └── SimulasiPage.jsx
│   │   ├── styles/                # tokens.css, homepage.css, pilih-role.css, simulasi.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js             # Konfigurasi Vite & proxy /api -> http://localhost:3000
└── README.md
```

---

## Endpoint API Backend

Seluruh endpoint berada di bawah prefix `/api` (kecuali `/health`) dan dilindungi oleh rate limiter **30 permintaan per menit per IP**.

| Method | Endpoint | Deskripsi | Target n8n |
|---|---|---|---|
| `GET` | `/health` | Cek status server (`{ "status": "ok" }`) | — |
| `POST` | `/api/tasks` | Menghasilkan 3 tugas simulasi terstruktur untuk role terpilih | Workflow A (`action: "generateTasks"`) |
| `POST` | `/api/interview/start` | Menganalisis CV (upload file `PDF`/`DOCX`/`TXT` maks. 5 MB via `multipart/form-data` **atau** JSON `cvText`) dan membuka interview HRD | Workflow B (`mode: "start"`) |
| `POST` | `/api/interview/chat` | Mengirim jawaban kandidat beserta riwayat chat (maks. 20 pesan) ke HRD AI | Workflow B (`mode: "chat"`) |
| `POST` | `/api/score` | Menghitung skor akhir berbobot, ringkasan penilaian, dan evaluasi per jawaban | Workflow A (`action: "finalScore"`) |

### Batas & Penanganan Error API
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

## Prasyarat & Cara Menjalankan Lokal

### Prasyarat
- **Node.js** `>= 18`
- **n8n** berjalan lokal (`http://localhost:5678`) dengan dua webhook aktif:
  - `POST /webhook/workflow-a` (`generateTasks` & `finalScore`)
  - `POST /webhook/workflow-b` (`start` & `chat`)

### 1. Jalankan Backend (`:3000`)

```bash
cd backend
npm install
cp .env.example .env
```

Sesuaikan isi `backend/.env`:

```env
PORT=3000
N8N_A_URL=http://localhost:5678/webhook/workflow-a
N8N_B_URL=http://localhost:5678/webhook/workflow-b
ALLOWED_ORIGIN=http://localhost:5173
# Opsional jika webhook n8n memakai Header Auth:
# N8N_SECRET=your-secret-here
```

Jalankan server backend:

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

### 2. Jalankan Frontend (`:5173`)

Buka terminal baru:

```bash
cd frontend
npm install
npm run dev
```

Buka aplikasi di browser pada `http://localhost:5173`.

### 3. Lint & Build Produksi Frontend

```bash
cd frontend
npm run lint
npm run build
```

---

## Tech Stack

- **Frontend:** [React 19](https://react.dev/), [Vite 8](https://vite.dev/), [React Router](https://reactrouter.com/), [TanStack Query](https://tanstack.com/query), [Motion](https://motion.dev/), [Lenis](https://lenis.darkroom.engineering/), [React Icons](https://react-icons.github.io/react-icons/), [Oxlint](https://oxc.rs/)
- **Backend:** [Express](https://expressjs.com/), [Helmet](https://helmetjs.github.io/), [CORS](https://github.com/expressjs/cors), [Morgan](https://github.com/expressjs/morgan), [Multer](https://github.com/expressjs/multer), [pdf-parse](https://www.npmjs.com/package/pdf-parse), [Mammoth](https://github.com/mwilliamson/mammoth.js), [express-rate-limit](https://express-rate-limit.mintlify.app/)
- **Orkestrasi AI:** [n8n](https://n8n.io/) (Docker) dengan integrasi LLM (Groq, OpenRouter, & Google Gemini fallback)

# Frontend AVM Ames (Next.js)

Halaman tunggal untuk prototipe **Automated Valuation Model** rumah Ames, Iowa
(2006–2010). Form 10 fitur dibangun otomatis dari
[`public/features.json`](./public/features.json) — berkas itu dihasilkan oleh
`scripts/export_config.py` dari `src/config.py` dan **tidak boleh diedit manual**.

## Menjalankan

Dari folder `frontend/`:

```bash
cp .env.example .env.local   # sekali saja
npm install
npm run dev                  # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` menunjuk ke API FastAPI. Saat `npm run dev`
(`NODE_ENV === "development"`), frontend jatuh ke `http://localhost:8000` bila
variabel ini kosong. Pada build produksi, fallback itu **tidak aktif**: tanpa
`NEXT_PUBLIC_API_URL`, request tidak dikirim dan UI menampilkan pesan
**"API belum dikonfigurasi"** lewat jalur error yang sudah ada. Di Vercel, isi
variabel ini dengan URL API publik (tanpa slash di akhir) sebelum deploy.
Panduan lengkap dua project Vercel ada di [`../DEPLOY.md`](../DEPLOY.md).

API lokal dijalankan dari **root repo**:

```bash
uvicorn api.main:app --reload --port 8000
```

## Perilaku halaman

Halaman utama dirender oleh `app/page.tsx` → `components/sims/SimsApp.tsx`
(tampilan simulator: HUD atas, denah rumah, dock bawah, dan modal). Semua ikon
memakai SVG inline atau emoji; proyek **tidak** memakai `lucide-react`.

- Saat dibuka, `ServerStatusProvider` memanggil `GET /health` dan menampilkan
  status warm-up sampai model termuat. Pengecekan diulang tiap 3 detik
  (maksimal ±60 detik) untuk mengakomodasi cold start free tier, lalu prediksi
  otomatis aktif. Jika gagal, tersedia tombol **Coba lagi**.
- `BuildDock` membaca label, rentang (`min`/`max`), default, dan kategori
  langsung dari `features.json` melalui `lib/features.ts`; tidak ada nilai
  cadangan literal di komponen.
- `lib/features.ts` memvalidasi bentuk `features.json` saat dimuat dan melempar
  error jelas (`features.json tidak valid: ...`) jika ada fitur, `min`, `max`,
  atau `categories` yang hilang/keliru.
- Form memvalidasi setiap kolom di klien memakai `lib/validation.ts`; pesan
  galat tampil inline dan fokus berpindah ke kolom pertama yang salah.
- Prediksi memanggil `POST /predict` (debounce + `AbortController`) dan
  menampilkan harga, rentang, serta grafik `FactorChart` dari `top_factors`
  (label Indonesia untuk `TotalSF`/`HouseAge`; hijau menaikkan, merah
  menurunkan). Metadata `/model-info` dipakai untuk badge dan modal analisis.
- Banner disclaimer dari PRD selalu tampil di halaman.

## Perintah lain

```bash
npm run lint     # ESLint
npx tsc --noEmit # cek tipe
npm run build    # build produksi
```

Struktur utama:

```text
app/page.tsx                          # halaman tunggal: ServerStatusProvider + SimsApp
app/layout.tsx                        # font & metadata
components/server-status-provider.tsx # polling /health (context warm-up)
components/FactorChart.tsx            # grafik batang top_factors (naik/turun)
components/sims/SimsApp.tsx           # halaman utama UI simulator
components/sims/HudBar.tsx            # HUD atas
components/sims/WorldViewport.tsx     # viewport denah (pan/zoom)
components/sims/WorldScene.tsx        # scene/denah rumah
components/sims/ZoomControls.tsx      # kontrol zoom
components/sims/BuildDock.tsx         # dock tab input dari features.json
components/sims/cards/*.tsx           # ChoiceCard, SliderCard, StepperCard
components/sims/QualitySelector.tsx   # selector OverallQual
components/sims/AnalyticsModal.tsx    # modal analisis + FactorChart
components/sims/SavedScenarios.tsx    # skenario tersimpan
components/sims/Toast.tsx             # toast status/error
lib/api.ts                            # tipe & pemanggilan /health dan /predict
lib/features.ts                       # pemuat + validator features.json
lib/validation.ts                     # validasi nilai form
lib/use-prediction.ts                 # debounce, abort, status prediksi
lib/use-model-info.ts                 # pemuat /model-info
lib/disclaimer.ts                     # teks disclaimer baku PRD
```

Komponen lama berikut **tidak dipakai, dipertahankan** (tidak dirender oleh
halaman dan tidak boleh dihapus):

```text
components/valuation-form.tsx         # form lama sebelum UI simulator
components/health-status.tsx           # indikator status server lama
```

# Real Estate AVM — Automated Valuation Model Ames, Iowa

Proyek ini adalah prototipe *Automated Valuation Model* (AVM) berbasis web untuk memperkirakan rentang harga rumah di Ames, Iowa, berdasarkan 10 fitur fisik dan lokasi. Model dilatih secara offline dengan `scikit-learn` `Pipeline` dan disajikan melalui API FastAPI yang memuat artefak `joblib` beserta metadata rentang prediksi. Antarmuka Next.js menampilkan estimasi harga, rentang, dan faktor penentu, dengan disclaimer akademik yang wajib tampil.

## Arsitektur

```text
data/raw/train.csv
        │
        ▼
notebooks/ + src/            pelatihan offline (scikit-learn Pipeline)
        │
        ├── models/model_pipeline_v1.joblib
        └── models/model_meta_v1.json
        │
        ▼
api/ (FastAPI)               GET /health · GET /model-info · POST /predict
        ▲
        │ NEXT_PUBLIC_API_URL
        │
frontend/ (Next.js)          form 10 fitur → harga + rentang + top_factors
```

Deployment aktual memakai dua project Vercel: backend dengan *Root Directory* `./` dan frontend dengan *Root Directory* `frontend/`. Detail langkah dan batasan ada di [`DEPLOY.md`](DEPLOY.md).

## Quickstart

```bash
# Dari root repo
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt

# Konfigurasi lokal
cp .env.example .env                 # .env tidak di-commit

# Tes
MODEL_PATH=models/model_pipeline_v1.joblib \
META_PATH=models/model_meta_v1.json \
pytest -q

# Jalankan API (dari root repo agar import src.* konsisten)
uvicorn api.main:app --reload --port 8000
```

Jalankan frontend di terminal terpisah:

```bash
cd frontend
cp .env.example .env.local           # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev                          # http://localhost:3000
```

Dokumentasi API interaktif tersedia di <http://localhost:8000/docs>.

## Produksi

- Backend API: <https://real-estate-avm-api.vercel.app> — `GET /health` diverifikasi `200` dengan `{"status":"ok","model_loaded":true,"model_version":"v1"}`.
- Frontend: <https://prediksi-properti.vercel.app> — diverifikasi `200`.

## Dokumentasi

- [`PRD.md`](PRD.md) — konteks produk, arsitektur, kontrak API, dan deviasi dari rencana awal.
- [`AGENTS.md`](AGENTS.md) — aturan teknis, kepemilikan file, dan alur kerja Git.
- [`DEPLOY.md`](DEPLOY.md) — verifikasi lokal, deploy dua project Vercel, CORS, dan batasan yang diketahui.

## Disclaimer

> Estimasi akademik berbasis data pasar Ames, Iowa (2006–2010). Tidak mencerminkan harga pasar saat ini.

Model ini adalah prototipe akademik untuk tugas mata kuliah Machine Learning (SI-5203), Program Studi Sistem Informasi, Universitas Tanjungpura, dan tidak berlaku untuk kota lain maupun kondisi pasar saat ini.

# AUDIT FAKTA — `real-estate-avm`

**Tanggal audit:** 2026-12-03
**Commit yang diperiksa:** `51f2d83` (`role5/mailmap-identitas`), dengan `main`/`origin/main` di `e2694f5`
**Python environment:** 3.13.13 (`.venv`)

> Dokumen ini disusun hanya dari isi repo: kode, notebook **beserta output selnya**, `models/model_meta_v1.json`, `models/model_meta_stub.json`, tes, riwayat git, dan deskripsi PR. Setiap angka diberi rujukan path dan, untuk notebook, nomor sel. Jika sesuatu tidak ada di repo, ditulis **TIDAK DITEMUKAN**; tidak ada angka yang ditebak.

## Cara audit & perintah yang dijalankan

```text
$ .venv/bin/python --version
Python 3.13.13

$ MODEL_PATH=models/model_pipeline_v1.joblib META_PATH=models/model_meta_v1.json pytest -q
217 passed, 6 warnings in 6.18s

$ python scripts/check_notebooks.py
3 notebook diperiksa. Lolos.

$ git log --oneline --decorate -60
$ git shortlog -sne --all
$ gh pr list --state all --limit 60
```

`git shortlog -sne --all` pada branch ini (sudah memakai `.mailmap`):

```text
56  kaniaa-kr <kaniaa.kirani@gmail.com>
 8  Shalwa Nafiisa <shalwanafiisa@gmail.com>
 8  aull251 <h1101241025@student.untan.ac.id>
 5  Veer <h1101241004@student.untan.ac.id>
```

> Catatan: `.mailmap` dibuat di PR #40 dan **belum merged** ke `main` saat audit ini disusun. Tanpa `.mailmap`, identitas yang sama muncul dua kali (`Andriadie`/`Veer` dan `JerukMandarinm`/`Shalwa Nafiisa`).

---

## 1. Peta repositori, kepemilikan, dan fungsi

Pemilik resmi diambil dari `AGENTS.md` Bagian 1 dan 3. Kolom "Bukti aktual" menunjukkan siapa yang benar-benar menyentuh file menurut `git log`.

### 1.1 Struktur dan fungsi

| Path | Fungsi | Pemilik di `AGENTS.md` | Bukti aktual (git/PR) |
| :--- | :--- | :--- | :--- |
| `PRD.md` | Sumber kebenaran produk, arsitektur, kontrak API, kriteria sukses, deviasi (Bagian 12) | Role 1 | Diperbarui v1.3 lewat PR #35 oleh `kaniaa-kr` (Role 1 & 5) |
| `AGENTS.md` | Aturan teknis, kepemilikan file, alur Git | Shared | Diperbarui lewat PR #15 dan #35 |
| `CLAUDE.md` | Satu baris `@AGENTS.md` untuk Claude Code | Role 1 | Ada, isi `@AGENTS.md` |
| `GEMINI.md` | Opsional, satu baris `@AGENTS.md` | Role 1 | **TIDAK DITEMUKAN** |
| `.mailmap` | Menyatukan nama tampilan commit berdasarkan email | Tidak ada di peta `AGENTS.md` | Dibuat PR #40 (`role5/mailmap-identitas`, **OPEN**) |
| `.gitignore` | Mengabaikan `.venv`, `__pycache__`, `.ipynb_checkpoints`, `.env`, `node_modules`, `.next` | Role 1 | Ada |
| `.env.example` | Contoh variabel lingkungan backend & frontend (bukan rahasia) | Role 5 | Ada; berisi `MODEL_PATH`, `META_PATH`, `ALLOWED_ORIGINS`, `ALLOWED_ORIGIN_REGEX`, `NEXT_PUBLIC_API_URL` |
| `data/raw/train.csv` | Data mentah Ames, tidak diubah | Role 2 | PR #5 oleh `JerukMandarinm` (Shalwa Nafiisa) |
| `reports/feature_candidates.csv` | Kandidat fitur + ranking importance | Role 2 | PR #9 oleh `JerukMandarinm` |
| `reports/na_mapping.csv` | Pemetaan NA bermakna vs missing murni | Role 2 | PR #9 |
| `reports/outliers_flagged.csv` | Dua outlier yang ditandai | Role 2 | PR #9 |
| `reports/figures/*.png` | Empat grafik 300 DPI | Role 2 | PR #9; dicek di notebook 01 sel #27 |
| `notebooks/01_eda.ipynb` | EDA, audit NA, outlier, ranking fitur | Role 2 | PR #9 oleh `JerukMandarinm` |
| `notebooks/02_preprocessing.ipynb` | Demonstrasi pipeline `ui10` dan `full` | Role 3 | PR #14 oleh `Andriadie` (Veer) + PR #33 oleh `kaniaa-kr` |
| `notebooks/03_modeling.ipynb` | CV 4 model x 2 skenario, evaluasi test, interval, explainer, ekspor artefak | Role 4 | PR #17 oleh `aull251` + PR #34 oleh `kaniaa-kr` |
| `src/config.py` | Sumber kebenaran 10 fitur, `TARGET`, `REF_YEAR`, `RANDOM_STATE`, `TEST_SIZE`, `MODEL_VERSION`, `ENGINEERED_FEATURES` | Role 3 (isi fitur diputuskan Role 1) | PR #3 dan #10 oleh `Andriadie` (Veer) |
| `src/data.py` | Loader Ames `keep_default_na=False, na_values=["NA"]` | Role 3 | Ditambahkan PR #33 oleh `kaniaa-kr` |
| `src/features.py` | `HouseFeatureEngineer`: `TotalSF`, `HouseAge`, buang `YearBuilt` | Role 3 | PR #14 oleh `Andriadie` (Veer) |
| `src/preprocessing.py` | `build_preprocessor("ui10" atau "full", for_linear=...)` | Role 3 | PR #14 oleh `Andriadie` (Veer) |
| `src/evaluation.py` | RMSLE, MAE/RMSE USD, R², residual OOF, kuantil, `apply_interval`, `coverage` | Role 4 | PR #17 oleh `aull251` |
| `src/explainer.py` | `explain()`: SHAP tree / kontribusi linear / ablation, agregasi one-hot ke fitur asal | Role 4 | PR #17 oleh `aull251`; tidak diubah PR #36 |
| `scripts/make_stub.py` | Model stub Minggu 1 | Role 4 | PR #6/#7 oleh `aull251` |
| `scripts/export_config.py` | `src/config.py` → `frontend/public/features.json` | Role 3 | PR #14 oleh `Andriadie` (Veer) |
| `scripts/check_notebooks.py` | CI: tolak class/lambda/path lokal/token di notebook (source + output) | Role 5 | PR #1 dan #21 oleh `kaniaa-kr` |
| `scripts/reproduce_results.py` | Membangun ulang model dari data mentah dan membandingkan dengan meta | Tidak ada di peta `AGENTS.md` | PR #34 oleh `kaniaa-kr` |
| `api/main.py` | FastAPI: lifecycle load artefak, `/health`, `/model-info`, `/predict`, CORS | Role 5 | PR #8, #23, #36 oleh `kaniaa-kr` |
| `api/schemas.py` | Pydantic request/response dibangun dari `src/config.py` | Role 5 | PR #8 dan #23 oleh `kaniaa-kr` |
| `tests/test_api.py` | Tes end-to-end API (health, model-info, predict, validasi, CORS) | Role 2 & 5 | PR #22 oleh `JerukMandarinm`; PR #36 oleh `kaniaa-kr` |
| `tests/test_api_stub.py` | Tes API dasar memakai stub | Role 2 & 5 | Ada |
| `tests/test_artifact.py` | Load joblib di proses bersih, predict, explain, versi, kontrak meta | Role 4 | PR #17 oleh `aull251` |
| `tests/test_evaluation.py` | Tes metrik dan interval | Role 4 | PR #17 |
| `tests/test_explainer.py` | Tes tiga metode explainer | Role 4 | PR #17 |
| `tests/test_preprocessing.py` | Tes `ui10`/`full`, kategori tak dikenal, round-trip joblib, loader | Role 3 | PR #14 + PR #33 |
| `tests/test_schema_sync.py` | `schemas.py` == `FEATURES` == `features.json` | Role 2 | PR #13 oleh `JerukMandarinm` |
| `tests/test_smoke.py` | Smoke test minimal | Role 5 | Ada |
| `frontend/` | UI Next.js: simulator, form 10 fitur, hasil, `FactorChart`, disclaimer | Role 5 (kecuali `FactorChart.*` Role 2) | Banyak PR Role 5; `FactorChart` PR #18 oleh `JerukMandarinm`, diperbaiki PR #20 oleh `kaniaa-kr` |
| `frontend/public/features.json` | Output `export_config.py`, jangan diedit manual | Role 3 | Diturunkan dari `src/config.py` |
| `frontend/components/FactorChart.tsx` | Grafik batang horizontal `top_factors` | Role 2 | PR #18 oleh `JerukMandarinm`; PR #20 oleh `kaniaa-kr` |
| `frontend/components/sims/*` | Simulator UI (HUD, BuildDock, WorldScene, AnalyticsModal, SavedScenarios) | Role 5 | PR #25–#32 |
| `frontend/components/valuation-form.tsx` | Form lama; **tidak dipakai** oleh `app/page.tsx` | Role 5 | Ada; PR #37 menandainya tidak dipakai |
| `frontend/components/health-status.tsx` | Indikator kesehatan lama; **tidak dipakai** | Role 5 | Ada; PR #37 menandainya tidak dipakai |
| `Dockerfile` | Alternatif deployment Docker, bukan jalur produksi | Role 5 | PR #4; diperbarui PR #35 |
| `vercel.json` | Konfigurasi Vercel backend (root `./`) | Role 5 | PR #23 |
| `frontend/vercel.json` | Konfigurasi Vercel frontend (`framework: nextjs`) | Role 5 | PR #23 |
| `pyproject.toml` | Manifest dependensi khusus Vercel, **tanpa** `shap` | Role 5 | PR #23 |
| `requirements.txt` | Dependensi runtime/API/Colab/CI, termasuk `shap` | Role 3 | Versi dikunci `==` |
| `requirements-dev.txt` | Jupyter, matplotlib, seaborn, pytest, httpx | Role 3 | Ada |
| `.github/workflows/ci.yml` | CI: cek notebook, pytest, artefak v1, frontend typecheck/lint/build | Role 5 | PR #4, #21 |
| `.github/pull_request_template.md` | Checklist PR | Role 5 | PR #1 |
| `docs/LOG_KEPUTUSAN.md` | ADR untuk tujuh keputusan | Role 1 | PR #38, **tracked** |
| `docs/REKOMENDASI_BISNIS.md` | Rekomendasi bisnis dari 5 skenario model v1 | Role 1 | PR #39, **tracked** |
| `docs/AUDIT_FAKTA.md` | Dokumen audit ini | Shared | **Untracked** saat audit disusun |
| `docs/BANK_PERTANYAAN_SIDANG.md` | Bank pertanyaan sidang | Shared | **Untracked** |
| `docs/PROJECT_GUIDE.md` | Panduan proyek | Shared | **Untracked** |

### 1.2 File di luar peta `AGENTS.md`

- `scripts/reproduce_results.py` — ditambahkan PR #34; tidak tercantum di peta `AGENTS.md`.
- `.mailmap` — ditambahkan PR #40; tidak tercantum di peta `AGENTS.md`.
- `docs/BANK_PERTANYAAN_SIDANG.md`, `docs/PROJECT_GUIDE.md` — ada di working tree tetapi **untracked**.
- `uv.lock` — ada di root; tidak tercantum di peta `AGENTS.md`.
- `frontend/SIMS_SPEC.md`, `frontend/README.md` — ada; tidak tercantum di peta `AGENTS.md`.
- `frontend/components/valuation-form.tsx` dan `frontend/components/health-status.tsx` — ada tetapi tidak diimpor oleh halaman utama (`frontend/app/page.tsx` hanya memakai `SimsApp`).

---

## 2. Kontribusi nyata tiap Role

Sumber: `git log --format='%an' -- <file>`, `git shortlog -sne --all`, `gh pr list --state all`, dan deskripsi PR. Nama sudah dipetakan lewat `.mailmap` (`Andriadie` → `Veer`, `JerukMandarinm` → `Shalwa Nafiisa`).

### 2.1 Ringkasan identitas

| Nama tampilan | Email | Commit (`--all`) | Peran utama (menurut PR) |
| :--- | :--- | ---: | :--- |
| `kaniaa-kr` | `kaniaa.kirani@gmail.com` | 56 | Role 5 (MLOps/full-stack) dan beberapa perbaikan lintas role; PR #1, #2, #4, #8, #12, #16, #19–#21, #23, #24, #29–#40 |
| `Shalwa Nafiisa` | `shalwanafiisa@gmail.com` | 8 | Role 2 (EDA/QA): PR #5, #9, #13, #18, #22 |
| `aull251` | `h1101241025@student.untan.ac.id` | 8 | Role 4 (modeling): PR #6, #7, #11, #17 |
| `Veer` | `h1101241004@student.untan.ac.id` | 5 | Role 3 (preprocessing/config): PR #3, #10, #14 |

> Tanpa `.mailmap`, `git shortlog -sne --all` menampilkan 6 baris: `kaniaa-kr` 54, `aull251` 8, `Shalwa Nafiisa` 5, `JerukMandarinm` 3, `Veer` 3, `Andriadie` 2. `.mailmap` menggabungkan dua pasangan itu.

### 2.2 Role 1 — Project Lead & Business Strategist

| Keluaran | File/PR | Bukti | Dipakai oleh |
| :--- | :--- | :--- | :--- |
| `PRD.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore` | PR bootstrap + PR #15, #35 | `PRD.md` v1.3, `AGENTS.md` v1.3 | Seluruh tim |
| Keputusan 10 fitur | `src/config.py` (PR #10 oleh Role 3), `reports/feature_candidates.csv` (PR #9 oleh Role 2) | `docs/LOG_KEPUTUSAN.md` D-01 mencatat alasan historis **tidak terdokumentasi** dan memberikan pembenaran retrospektif | Role 3 (pipeline), Role 4 (modeling), Role 5 (form/API) |
| Log keputusan | `docs/LOG_KEPUTUSAN.md` | PR #38 | Audit, sidang, tim |
| Rekomendasi bisnis | `docs/REKOMENDASI_BISNIS.md` | PR #39; 5 skenario dihitung dengan model v1 | Agen/investor (materi presentasi) |
| Slide & laporan akhir | — | **TIDAK DITEMUKAN** | — |

Catatan kejujuran: `docs/LOG_KEPUTUSAN.md` sendiri menyatakan bahwa alasan asli pemilihan 10 fitur, pemilihan Vercel, dan tidak dikerjakannya Supabase **tidak terdokumentasi**; isi alasannya adalah pembenaran retrospektif, bukan catatan rapat.

### 2.3 Role 2 — Data Analyst: EDA & QA

| Keluaran | File/PR | Isi yang terbukti | Dipakai oleh |
| :--- | :--- | :--- | :--- |
| Data mentah | `data/raw/train.csv` (PR #5) | 1460 × 81; tidak diubah | Role 3, 4 |
| EDA | `notebooks/01_eda.ipynb` (PR #9) | Split 1168/292; audit NA; outlier 2 baris; ranking fitur | Role 1 (pilih fitur), Role 3 (NA mapping), Role 4 (outlier) |
| Kandidat fitur | `reports/feature_candidates.csv` (PR #9) | 79 baris kandidat; ranking importance | Role 1 |
| NA mapping | `reports/na_mapping.csv` (PR #9) | 19 kolom: 15 NA bermakna, 4 missing murni | Role 3 |
| Outlier | `reports/outliers_flagged.csv` (PR #9) | `Id` 524 dan 1299 | Role 4 |
| Grafik | `reports/figures/01..04_*.png` (PR #9) | 300 DPI; dicek di sel #27 | Laporan/presentasi |
| Tes skema | `tests/test_schema_sync.py` (PR #13) | `schemas.py` == `FEATURES` == `features.json` | CI |
| Tes API | `tests/test_api.py` (PR #22) | 36 fungsi tes; kontrak, validasi, CORS, 503/500 | CI |
| `FactorChart` | `frontend/components/FactorChart.tsx` (PR #18) | Batang horizontal hijau/merah | UI Role 5 |

### 2.4 Role 3 — Data Engineer: Preprocessing & Feature Engineering

| Keluaran | File/PR | Isi yang terbukti | Dipakai oleh |
| :--- | :--- | :--- | :--- |
| Config fitur | `src/config.py` (PR #3, #10) | 10 fitur final, batas, kategori, label | `api/schemas.py`, `export_config.py`, notebook, tes |
| Loader | `src/data.py` (PR #33) | `keep_default_na=False, na_values=["NA"]` | Notebook 02/03, tes, training |
| Feature engineering | `src/features.py` (PR #14) | `TotalSF`, `HouseAge`, buang `YearBuilt` | Pipeline |
| Preprocessor | `src/preprocessing.py` (PR #14) | `build_preprocessor("ui10"/"full")`, imputer/encoder/scaler | Notebook 03, tes |
| Export fitur | `scripts/export_config.py` (PR #14) | `frontend/public/features.json` | Frontend |
| Tes preprocessing | `tests/test_preprocessing.py` (PR #14, #33) | 8 fungsi tes | CI |
| Notebook 02 | `notebooks/02_preprocessing.ipynb` (PR #14, #33) | `ui10` 35 kolom, `full` 261 kolom | Dokumentasi pipeline |

### 2.5 Role 4 — ML Modeler & Evaluator

| Keluaran | File/PR | Isi yang terbukti | Dipakai oleh |
| :--- | :--- | :--- | :--- |
| Stub | `scripts/make_stub.py`, `models/model_pipeline_stub.joblib`, `models/model_meta_stub.json` (PR #6/#7/#11) | RandomForest, data sintetis, metrik 0, `explanation_method: "placeholder"` | Tes API stub, pengembangan paralel |
| Modeling | `notebooks/03_modeling.ipynb` (PR #17, #34) | CV 4 model × 2 skenario; Ridge terpilih; test metrics; interval; explainer; ekspor | Role 5 (API) |
| Evaluasi | `src/evaluation.py` (PR #17) | RMSLE, MAE/RMSE USD, R², OOF residual, `apply_interval`, `coverage` | Notebook, API |
| Explainer | `src/explainer.py` (PR #17) | `shap_tree`, `linear_coef`, `ablation`; agregasi one-hot | API `/predict` |
| Artefak v1 | `models/model_pipeline_v1.joblib`, `models/model_meta_v1.json` (PR #17, #34) | Ridge, alpha 3.1622776601683795; metrik dan interval | API, frontend `/model-info` |
| Reproduksi | `scripts/reproduce_results.py` (PR #34) | Fit ulang model dari data mentah, bandingkan meta | Audit |
| Tes artefak/eval/explainer | `tests/test_artifact.py`, `tests/test_evaluation.py`, `tests/test_explainer.py` | 5 + 6 + 4 fungsi tes | CI |

### 2.6 Role 5 — MLOps & Full-Stack Developer

| Keluaran | File/PR | Isi yang terbukti | Dipakai oleh |
| :--- | :--- | :--- | :--- |
| API | `api/main.py`, `api/schemas.py` (PR #8, #23, #36) | 3 endpoint, lifecycle, CORS, validasi, error | Frontend |
| Tes API | `tests/test_api.py` (PR #36) | `explanation_method` diambil dari model yang dimuat | CI |
| CI | `.github/workflows/ci.yml` (PR #4, #21) | Cek notebook, pytest, artefak v1, frontend typecheck/lint/build | GitHub Actions |
| Docker | `Dockerfile` (PR #4, #35) | `python:3.13-slim`, `CMD ... ${PORT:-7860}` | Alternatif deployment |
| Vercel backend | `vercel.json`, `pyproject.toml`, `.vercelignore`, `.python-version` (PR #23) | FastAPI, tanpa `shap`, exclude folder non-runtime | Deployment |
| Vercel frontend | `frontend/vercel.json`, `frontend/.vercelignore` (PR #23, #24) | Next.js, root `frontend/` | Deployment |
| Frontend | `frontend/app/*`, `frontend/components/*`, `frontend/lib/*` (PR #2, #12, #16, #20, #23, #25–#32, #37) | Simulator, form, hasil, grafik, disclaimer, health polling | Pengguna |
| Dokumentasi deploy | `DEPLOY.md`, `README.md` (PR #23, #35) | Dua project Vercel, CORS, troubleshooting | Tim/deployer |
| `.mailmap` | `.mailmap` (PR #40, **OPEN**) | Menyatukan identitas commit | Audit |

### 2.7 Siapa memakai keluaran siapa

- `reports/feature_candidates.csv` (Role 2) → dipakai Role 1 untuk memilih 10 fitur → dikunci di `src/config.py` (Role 3).
- `reports/na_mapping.csv` dan `reports/outliers_flagged.csv` (Role 2) → dipakai Role 3 (imputasi) dan Role 4 (hapus outlier dari train).
- `src/config.py` (Role 3) → dipakai `api/schemas.py` (Role 5), `scripts/export_config.py` → `frontend/public/features.json` (Role 5), dan notebook (Role 4).
- `models/model_pipeline_v1.joblib` + `models/model_meta_v1.json` (Role 4) → dimuat `api/main.py` (Role 5) → dipanggil frontend (Role 5).
- `src/explainer.py` (Role 4) → dipanggil `api/main.py` untuk `top_factors` → ditampilkan `FactorChart` (Role 2/5).

---

## 3. Data dan pipeline

### 3.1 Sumber data dan bentuk

| Fakta | Nilai | Bukti |
| :--- | ---: | :--- |
| Dataset mentah | 1460 baris × 81 kolom | `notebooks/01_eda.ipynb` sel #2; `notebooks/02_preprocessing.ipynb` sel #1; `notebooks/03_modeling.ipynb` sel #4 (`assert df.shape == (1460, 81)`) |
| Target | `SalePrice` | `src/config.py:3` |
| Target dilatih | `np.log1p(SalePrice)`, dikembalikan `np.expm1` | `src/evaluation.py:1-5`; `notebooks/03_modeling.ipynb` sel #4 |
| Split | 80/20, `random_state=42`, `test_size=0.2` | `src/config.py:5-6`; `notebooks/01_eda.ipynb` sel #4; `notebooks/02_preprocessing.ipynb` sel #3 |
| Train/test sebelum outlier | 1168 / 292 baris; 80 kolom fitur | `notebooks/01_eda.ipynb` sel #4; `notebooks/02_preprocessing.ipynb` sel #3 |
| Outlier dibuang dari train | 2 baris → train 1166 baris; test tetap 292 | `notebooks/03_modeling.ipynb` sel #4 |
| Kolom `Id` | Dibuang di pipeline `full`; tidak dipakai di `ui10` | `src/preprocessing.py:59-91` |

### 3.2 Penanganan `NA` Ames

Temuan QA Role 2: pembacaan `pd.read_csv()` default mengubah kategori sah `"None"` menjadi `NaN`. Di data latih, `MasVnrType` kehilangan **864** nilai `"None"`; setelah pembacaan benar, tersisa 677 kategori `"None"` yang sah dan 6 missing murni.

- `notebooks/01_eda.ipynb` sel #2: `Kolom yang 'bertambah NaN' akibat default pandas: {'MasVnrType': 864}`.
- `notebooks/01_eda.ipynb` sel #10: `Kolom bernilai 'None' (kategori sah, bukan NA): {'MasVnrType': 677}`.
- `src/data.py:11-41` memperbaiki dengan `keep_default_na=False, na_values=["NA"]`.
- `reports/na_mapping.csv` memisahkan:
  - **NA bermakna** (15 kolom): `PoolQC`, `MiscFeature`, `Alley`, `Fence`, `FireplaceQu`, `GarageType`, `GarageFinish`, `GarageQual`, `GarageCond`, `GarageYrBlt`, `BsmtQual`, `BsmtCond`, `BsmtExposure`, `BsmtFinType1`, `BsmtFinType2`.
  - **Missing murni** (4 kolom): `LotFrontage`, `MasVnrType`, `MasVnrArea`, `Electrical`.
- Di pipeline:
  - `ui10`: `KitchenQual` diimputasi `most_frequent`, lalu `OrdinalEncoder`; `Neighborhood` diimputasi `most_frequent`, lalu `OneHotEncoder(handle_unknown="ignore")`; numerik diimputasi median.
  - `full`: NA bermakna kategorikal → `"None"`; `GarageYrBlt` → 0; missing murni → median/modus; semua imputer di-`fit` pada data latih saja (`src/preprocessing.py`).

### 3.3 Outlier

- Aturan: `GrLivArea > 4000` **dan** `SalePrice < 300000`.
- Hanya **ditandai** di EDA; penghapusan dilakukan Role 4 hanya pada `X_train`/`y_train`.
- Jumlah ditandai: **2** dari 1168 baris latih; `Id` 524 dan 1299.
- Bukti: `notebooks/01_eda.ipynb` sel #15 dan #17; `reports/outliers_flagged.csv`; `notebooks/03_modeling.ipynb` sel #4 (`Outlier dibuang dari train: 2`).
- Test set tidak disentuh: `notebooks/03_modeling.ipynb` sel #4 menunjukkan `Test: (292, 80)`.

### 3.4 10 fitur final dan alasan pemilihannya

10 fitur di `src/config.py` (urutan `FEATURE_NAMES`):

1. `OverallQual`
2. `GrLivArea`
3. `TotalBsmtSF`
4. `YearBuilt`
5. `Neighborhood`
6. `GarageCars`
7. `FullBath`
8. `LotArea`
9. `Fireplaces`
10. `KitchenQual`

Bukti: `src/config.py:11-127`; `models/model_meta_v1.json` `features_used`; `frontend/public/features.json`.

Alasan yang **dapat dibuktikan** dari repo:

- `reports/feature_candidates.csv` memberi ranking importance. Fitur terpilih menempati peringkat 1, 2, 3, 4, 7, 9, 11, 12, 15, dan 17.
- Enam fitur berperingkat lebih tinggi yang tidak dipilih semuanya ditandai redundan di CSV: `ExterQual` (dengan `KitchenQual`), `BsmtQual` (dengan `YearBuilt`), `GarageArea` (dengan `GarageCars`), `1stFlrSF` (dengan `TotalBsmtSF`), `FireplaceQu` (dengan `Fireplaces`), `GarageYrBlt` (dengan `YearBuilt`).
- Fitur transaksi `SaleType`, `SaleCondition`, `MoSold`, `YrSold` dikecualikan (kriteria #4 PRD).
- `Neighborhood` dipilih sebagai satu-satunya fitur lokasi (kriteria #5 PRD).

**Batas kejujuran:** alasan historis pemilihan ini **tidak terdokumentasi** pada saat keputusan diambil. `docs/LOG_KEPUTUSAN.md` D-01 secara eksplisit menyebut status "ALASAN ASLI BELUM TERDOKUMENTASI, ISI OLEH ROLE 1" dan menyajikan pembenaran retrospektif dari CSV. Dokumen itu juga mencatat bahwa CSV tidak merekam mengapa `KitchenQual` dipilih dan bukan `ExterQual`, atau mengapa `LotArea` dipilih setelah enam fitur di atasnya ditolak.

### 3.5 Fitur rekayasa

`src/features.py:11-42`:

- `TotalSF = GrLivArea + TotalBsmtSF`
- `HouseAge = REF_YEAR − YearBuilt`, dengan `REF_YEAR = 2010` dari `src/config.py:4`
- `YearBuilt` dibuang setelah `HouseAge` dibuat untuk menghindari kolinearitas sempurna.

Pipeline `ui10` setelah transformasi menghasilkan **35 kolom**; pipeline `full` menghasilkan **261 kolom** (sebelum perbaikan loader, `full` hanya 260 kolom karena `MasVnrType_None` hilang). Bukti: `notebooks/02_preprocessing.ipynb` sel #5 dan #7.

### 3.6 Langkah preprocessing

Urutan pipeline di `src/preprocessing.py:122+`:

1. `AmesColumnSelector` memilih kolom berdasarkan nama (bukan urutan); `ui10` memakai `FEATURE_NAMES`, `full` membuang `Id` dan `SalePrice`.
2. `HouseFeatureEngineer` membuat `TotalSF` dan `HouseAge`, membuang `YearBuilt`.
3. `ColumnTransformer`:
   - Numerik miring (`GrLivArea`, `TotalBsmtSF`, `TotalSF`, `LotArea`): median imputer; `log1p` dan `StandardScaler` hanya jika `for_linear=True`.
   - Numerik reguler: median imputer; scaler hanya jika `for_linear=True`.
   - `full`: `GarageYrBlt` diisi 0.
   - Ordinal kualitas: `SimpleImputer` + `OrdinalEncoder` dengan urutan `Po < Fa < TA < Gd < Ex` (untuk `full`, `None` di level terendah).
   - Nominal: `SimpleImputer` + `OneHotEncoder(handle_unknown="ignore")`.
4. `remainder="drop"`.

Catatan: `for_linear=True` dipakai untuk OLS/Ridge/Lasso; Random Forest memakai `for_linear=False`.

### 3.7 Pembagian data dan skema cross-validation

- Split dilakukan di awal, sebelum `fit()` apa pun (`notebooks/02_preprocessing.ipynb` sel #2–#3).
- CV: `KFold(n_splits=5, shuffle=True, random_state=42)` (`notebooks/03_modeling.ipynb` sel #6).
- Tuning: `GridSearchCV` dengan `scoring="neg_root_mean_squared_error"` (`notebooks/03_modeling.ipynb` sel #6).
- Model final dipilih dari CV Skenario 2; test dievaluasi sekali (`notebooks/03_modeling.ipynb` sel #7–#11).

---

## 4. Pemodelan

### 4.1 Model yang dibandingkan dan hyperparameter

Empat model × dua skenario (`notebooks/03_modeling.ipynb` sel #6):

| Model | Grid hyperparameter |
| :--- | :--- |
| OLS (`LinearRegression`) | tidak ada |
| Ridge | `alpha` ∈ `np.logspace(-2, 3, 11)` |
| Lasso (`max_iter=50000`) | `alpha` ∈ `np.logspace(-4, -1, 8)` |
| Random Forest | `n_estimators=100`; `max_depth` ∈ {8, 10, 12}; `min_samples_leaf` ∈ {1, 3, 5}; `max_features` ∈ {0.5, 1.0} |

Batasan `n_estimators <= 100` dan `max_depth <= 12` sesuai `AGENTS.md`.

### 4.2 Hasil CV (RMSLE)

| Skenario | Model | RMSLE CV | Hyperparameter terbaik |
| :---: | :--- | ---: | :--- |
| 1 (full) | OLS | 0.129179 | — |
| 1 (full) | Ridge | 0.109151 | `alpha = 31.622776601683793` |
| 1 (full) | Lasso | **0.109043** | `alpha = 0.0007196856730011522` |
| 1 (full) | Random Forest | 0.131527 | `max_depth=12`, `max_features=0.5`, `min_samples_leaf=1` |
| 2 (ui10) | OLS | 0.134313 | — |
| 2 (ui10) | Ridge | **0.134129** | `alpha = 3.1622776601683795` |
| 2 (ui10) | Lasso | 0.134279 | `alpha = 0.0001` |
| 2 (ui10) | Random Forest | 0.141980 | `max_depth=12`, `max_features=0.5`, `min_samples_leaf=1` |

Bukti: `notebooks/03_modeling.ipynb` sel #6 (output), `models/model_meta_v1.json` `selected_models`.

### 4.3 Model terpilih dan alasannya

Aturan seleksi (`notebooks/03_modeling.ipynb` sel #7):

1. Ambil semua model Skenario 2 dengan RMSLE CV dalam 1% dari skor terbaik.
2. OLS/Ridge/Lasso diberi `complexity=1`; Random Forest `complexity=2`.
3. Urutkan menurut (`complexity`, `rmsle_cv`); pilih yang pertama.

Output sel #8: `CV terbaik Skenario 2: 0.1341`; `Model final terpilih: Ridge`.

Alasan yang tercatat: Ridge memiliki RMSLE CV terendah di antara kandidat linear yang masuk ambang 1%; model linear lebih sederhana daripada Random Forest. Notebook sel #12 juga mencatat **hipotesis yang belum diuji terpisah**: target `log1p` membuat hubungan lebih dekat ke linear, dan data latih relatif kecil (1166 baris).

### 4.4 Metrik dua skenario

Dari `models/model_meta_v1.json` dan output `notebooks/03_modeling.ipynb` sel #11 dan #19:

| Metrik | Skenario 2 (10 fitur, Ridge) | Skenario 1 (full, Lasso benchmark) |
| :--- | ---: | ---: |
| RMSLE | **0.15** (notebook: 0.149996) | **0.1259** |
| MAE (USD) | 18063 (notebook: 18063.39) | 14088 |
| RMSE (USD) | 29256 (notebook: 29255.77) | 22123 |
| R² (USD) | 0.8884 (notebook: 0.888414) | 0.9362 |
| RMSLE CV | 0.134129 | 0.109043 |

Interpretasi yang dapat dibuktikan: model 10 fitur lebih lemah dari benchmark fitur penuh; selisih RMSLE test = 0.0241 (`notebooks/03_modeling.ipynb` sel #11). PRD menargetkan RMSLE 10 fitur ≈ 0.15–0.18; nilai 0.15 berada di batas bawah target. PRD juga menargetkan MAE ≤ ±12% dari median harga latih; median `SalePrice` latih = 165000 (`notebooks/01_eda.ipynb` sel #6), 12% = 19800, dan MAE 18063 berada di bawah ambang itu.

### 4.5 Rentang prediksi dan cakupan

Dari `models/model_meta_v1.json`:

```json
{
  "method": "oof_log_residual_quantile",
  "nominal_coverage": 0.9,
  "q_low": -0.20929642722291097,
  "q_high": 0.19238363046831042,
  "test_coverage": 0.8767123287671232
}
```

Cara hitung (`src/evaluation.py:67-101`; `notebooks/03_modeling.ipynb` sel #14):

1. Hitung residual **out-of-fold** pada data latih dengan `cross_val_predict` (bukan residual in-sample).
2. Ambil persentil ke-5 dan ke-95 residual skala log.
3. Saat inference: `low = expm1(pred_log + q_low)`, `high = expm1(pred_log + q_high)`, dengan `0 ≤ low ≤ pred ≤ high`.

Cakupan test = **0.876712** (87,67%), di atas target PRD ≥ 80%. Persentil ditetapkan sejak awal (5, 95); test set tidak dipakai untuk memperlebar interval (`notebooks/03_modeling.ipynb` sel #13–#14).

### 4.6 Metode penjelasan faktor

`src/explainer.py` menyediakan tiga metode:

- `shap_tree` — `shap.TreeExplainer` untuk model tree.
- `linear_coef` — `coef × (x − mean background)`, lalu dikonversi ke USD.
- `ablation` — selisih prediksi saat fitur diganti median/modus background.

`detect_method(pipeline)` memilih otomatis: Random Forest → `shap_tree`; model dengan `coef_` → `linear_coef`; selain itu → `ablation` (`src/explainer.py:28-35`).

Model v1 adalah Ridge, sehingga `/predict` dan `/model-info` melaporkan **`linear_coef`** (`models/model_meta_v1.json`; `notebooks/03_modeling.ipynb` sel #16). Konversi USD:

```text
impact_usd = int(round(expm1(base + contrib) − expm1(base)))
```

`src/explainer.py:71-78` menjumlahkan kolom one-hot kembali ke fitur asal lewat `_group()`/`_origin()`, lalu mengurutkan menurun berdasarkan `|impact_usd|` dan mengambil `top_n`.

**Bentuk stub:** `models/model_meta_stub.json` menulis `"explanation_method": "placeholder"`, metrik semua 0, dan `test_coverage: 0.0`. Stub adalah RandomForest; karena itu `detect_method()` pada stub mengembalikan `shap_tree`, bukan `placeholder`. PR #36 mengubah `api/main.py` agar melaporkan metode dari model yang benar-benar dimuat, bukan dari meta; startup hanya mencatat warning jika meta berbeda. Jadi:

- Model **asli** (`models/model_pipeline_v1.joblib`) memakai `linear_coef`.
- Stub masih ada dan masih dipakai tes; metadata stub masih menulis `placeholder` (stale), tetapi runtime melaporkan `shap_tree`.
- Placeholder `top_factors` di API hanya jaring pengaman jika `explain()` gagal pada model tanpa `explain_background_` (`api/main.py:156-192`).

### 4.7 Artefak

| Artefak | Ukuran | Bukti |
| :--- | ---: | :--- |
| `models/model_pipeline_v1.joblib` | 6.614 byte (≈ 0.006 MB) | `ls -la models/`; notebook sel #18: `0.01 MB` |
| `models/model_meta_v1.json` | 1.625 byte | `ls -la models/` |
| `models/model_pipeline_stub.joblib` | 85.507 byte | `ls -la models/` |
| `models/model_meta_stub.json` | 1.049 byte | `ls -la models/` |

`joblib.dump(..., compress=3)` dan guard ukuran `< 25 MB` ada di `notebooks/03_modeling.ipynb` sel #18. `test_artifact.py` memuat joblib di proses bersih, memprediksi, dan memeriksa kontrak meta.

---

## 5. API

### 5.1 Endpoint

| Endpoint | Metode | Fungsi | Bukti |
| :--- | :--- | :--- | :--- |
| `/health` | GET | Status server; selalu 200 selama server hidup; `model_loaded` menunjukkan apakah model termuat | `api/main.py:194-203` |
| `/model-info` | GET | Metadata model: versi, algoritma, `trained_at`, `features_used`, `metrics`, `interval`, `explanation_method` | `api/main.py:205-216` |
| `/predict` | POST | Prediksi harga, rentang, `top_factors`, versi, disclaimer | `api/main.py:219-252` |

### 5.2 Kontrak request

`PredictRequest` dibangun otomatis dari `FEATURES` di `src/config.py` (`api/schemas.py:37-52`):

- Semua 10 fitur wajib diisi; tidak ada `null`.
- `extra="forbid"`: field tambahan → 422.
- Kategorikal memakai `Literal[...]`: nilai di luar daftar → 422.
- Numerik memakai `Field(..., strict=True, ge=min, le=max)`: tipe salah, pecahan untuk `int`, atau di luar batas → 422.
- `YearBuilt` maksimal 2010 (`src/config.py`), sehingga `HouseAge ≥ 0`.

### 5.3 Kontrak response

`PredictResponse` (`api/schemas.py:66-78`):

```json
{
  "predicted_price": 215000,
  "price_range": { "low": 192000, "high": 241000 },
  "top_factors": [
    { "feature": "OverallQual", "impact_usd": 24000, "direction": "up" }
  ],
  "explanation_method": "linear_coef",
  "model_version": "v1",
  "disclaimer": "Estimasi akademik berbasis data pasar Ames, Iowa (2006–2010). Tidak mencerminkan harga pasar saat ini."
}
```

Invarian yang divalidasi `model_validator`:

- `0 ≤ price_range.low ≤ predicted_price ≤ price_range.high`.
- `top_factors` maksimal 5 item.
- `direction` ∈ {`"up"`, `"down"`}.

`/predict` membulatkan harga dan batas interval ke `int`, lalu meng-clamp sekali lagi (`api/main.py:227-238`). `top_factors` dihitung `src.explainer.explain()`; jika gagal dan model tidak punya `explain_background_`, API memakai placeholder bentuk sama (`api/main.py:175-192`).

### 5.4 Validasi, error, dan startup

| Kode | Kondisi | Bentuk | Bukti |
| :---: | :--- | :--- | :--- |
| 422 | Input di luar rentang/kategori, field kurang/lebih, tipe salah | Format default FastAPI `{"detail": [...]}` | `api/schemas.py`; `tests/test_api.py` |
| 503 | Model/meta belum termuat | `{"detail": "Model belum siap"}` | `api/main.py:149-154` |
| 500 | Galat internal | `{"detail": "Terjadi kesalahan pada server"}` tanpa stack trace | `api/main.py:251-252` |

Startup (`api/main.py:91-136`):

- `MODEL_PATH`/`META_PATH` dibaca dari env; default ke model v1 (`api/main.py:49-50`).
- `joblib.load()` dijalankan setelah `src.features`/`src.preprocessing` diimpor, agar kelas kustom sudah terdaftar.
- `detect_method()` menentukan `explanation_method` dari model yang dimuat.
- `_warn_on_version_mismatch()` mencatat warning jika versi runtime berbeda dari `library_versions` di meta; tidak menggagalkan startup.
- Jika load gagal, server tetap hidup; `/predict` → 503, `/health` → `model_loaded: false`.

CORS (`api/main.py:138-146`):

- `ALLOWED_ORIGINS` (dipisah koma), default `http://localhost:3000`.
- `ALLOWED_ORIGIN_REGEX` default `^https://.*\.vercel\.app$`.
- Tidak memakai `allow_origins=["*"]`.

### 5.5 Catatan keterbatasan API

- Tidak ada autentikasi, rate limiting, atau logging prediksi ke database; Supabase tidak dikerjakan.
- `/predict` adalah endpoint sinkron; FastAPI menjalankannya di threadpool.
- Tidak ada bukti load test atau pengukuran latency nyata di repo; klaim PRD `< 2 detik` tidak diverifikasi di audit ini.

---

## 6. Deployment dan CI

### 6.1 Layanan yang dipakai

- **Dua project Vercel**:
  - Backend `avm-api`: Root Directory `./`, framework `fastapi` (`vercel.json`).
  - Frontend `avm-web`: Root Directory `frontend/`, framework `nextjs` (`frontend/vercel.json`).
- **Docker** hanya alternatif, bukan jalur produksi (`Dockerfile` komentar; `DEPLOY.md` Bagian 6).
- **Supabase** tidak dikerjakan (`PRD.md` Bagian 12 butir 4; tidak ada kode Supabase di repo).

### 6.2 Variabel lingkungan (hanya nama)

| Variabel | Dipakai | Bukti |
| :--- | :--- | :--- |
| `MODEL_PATH` | Backend | `api/main.py:97`; `.env.example` |
| `META_PATH` | Backend | `api/main.py:98`; `.env.example` |
| `ALLOWED_ORIGINS` | Backend | `api/main.py:139` |
| `ALLOWED_ORIGIN_REGEX` | Backend | `api/main.py:143` |
| `NEXT_PUBLIC_API_URL` | Frontend | `frontend/lib/api.ts`; `frontend/.env.example` |
| `PORT` | Docker | `Dockerfile` (`${PORT:-7860}`) |

Tidak ada rahasia (API key/token) yang di-commit; `.env` tidak tracked dan ada di `.gitignore`. `.env.example` berisi nilai contoh/default, bukan kredensial.

### 6.3 Workflow CI

`.github/workflows/ci.yml` punya dua job:

**Job `test`:**

1. `actions/checkout@v4`
2. `actions/setup-python@v5` dengan Python `3.13`
3. `pip install -r requirements.txt -r requirements-dev.txt`
4. `python scripts/check_notebooks.py`
5. `pytest -v`
6. `pytest tests/test_artifact.py -v` (hanya jika `models/model_pipeline_v1.joblib` ada) dengan `MODEL_PATH`/`META_PATH` v1

**Job `frontend`:**

1. `npm ci`
2. `npx next typegen && npx tsc --noEmit`
3. `npx eslint app components lib`
4. `npm run build`

### 6.4 Tes yang ada dan cakupannya

`pytest --collect-only` = **217 tes**; hasil `pytest -q` = **217 passed, 6 warnings in 6.18s**.

| File | Fungsi tes | Cakupan utama |
| :--- | ---: | :--- |
| `tests/test_api.py` | 36 | Kontrak `/health`, `/model-info`, `/predict`; invarian harga; `top_factors`; determinisme; 422/503/500; CORS; kategori/batas; metode penjelasan |
| `tests/test_api_stub.py` | 7 | API dasar dengan stub |
| `tests/test_artifact.py` | 5 | File ada dan ringan; load di proses bersih; `explain`; versi meta; kontrak meta |
| `tests/test_evaluation.py` | 6 | RMSLE, metrik, invarian interval, coverage, urutan kuantil |
| `tests/test_explainer.py` | 4 | `linear_coef` menggabungkan one-hot; `shap_tree`; `ablation`; error tanpa background |
| `tests/test_preprocessing.py` | 8 | `HouseFeatureEngineer`; `ui10`; kategori tak dikenal; round-trip joblib; loader; `full` |
| `tests/test_schema_sync.py` | 12 | `FEATURES` == `schemas.py` == `features.json`; batas/kategori; deteksi drift |
| `tests/test_smoke.py` | 1 | Smoke minimal |

Jumlah 217 berasal dari parametrisasi pytest, bukan 79 fungsi unik di atas.

**Yang tidak ada di CI:** `scripts/reproduce_results.py` tidak dijalankan; tidak ada pengukuran coverage (coverage.py); tidak ada smoke test ke URL produksi; tidak ada load test.

### 6.5 Klaim deployment live

`README.md` mencantumkan:

- `https://real-estate-avm-api.vercel.app` — diklaim `200` dengan `model_loaded: true`.
- `https://prediksi-properti.vercel.app` — diklaim `200`.

PR #23 juga mencantumkan hasil verifikasi live (`GET /health`, `/model-info`, `/predict`, `/docs`). **Status live tidak diverifikasi ulang dalam audit ini**; bukti di repo hanya berupa klaim README dan deskripsi PR #23. Artefak log deployment, screenshot, atau bukti timestamp tidak ada di repo → **TIDAK DITEMUKAN**.

---

## 7. UI

### 7.1 Struktur halaman

`frontend/app/page.tsx` merender:

```tsx
<ServerStatusProvider>
  <SimsApp />
</ServerStatusProvider>
```

Jadi halaman utama adalah **simulator** `SimsApp`, bukan `valuation-form.tsx`. `valuation-form.tsx` dan `health-status.tsx` ada tetapi tidak diimpor oleh halaman utama (PR #37 menandainya "tidak dipakai, dipertahankan").

### 7.2 Fitur UI yang terbukti

| Fitur | Bukti |
| :--- | :--- |
| Form 10 fitur dari `features.json` | `frontend/lib/features.ts`; `frontend/components/sims/BuildDock.tsx` |
| Validasi klien (wajib, angka, bilangan bulat, min/max, kategori) | `frontend/lib/validation.ts` |
| Prediksi reaktif dengan debounce 600 ms dan `AbortController` | `frontend/lib/use-prediction.ts` |
| Cek `/health` saat halaman dibuka; polling 3 detik, maksimal 20 percobaan | `frontend/components/server-status-provider.tsx` |
| Tampilan harga, rentang, dan `top_factors` | `frontend/components/sims/HudBar.tsx`, `AnalyticsModal.tsx` |
| Grafik faktor horizontal (hijau naik, merah turun) | `frontend/components/FactorChart.tsx` |
| Modal analisis dengan metrik model (algoritma, R², RMSLE, MAE, metode) | `frontend/components/sims/AnalyticsModal.tsx`; `frontend/lib/use-model-info.ts` |
| Simpan skenario di `localStorage`, maksimal 5 | `frontend/components/sims/SavedScenarios.tsx` |
| Preset skenario | `frontend/lib/presets.ts`; `SimsApp` |
| Denah dunia interaktif, pan/zoom | `frontend/components/sims/WorldScene.tsx`, `WorldViewport.tsx`, `ZoomControls.tsx` |
| Efek suara dan partikel selebrasi | `frontend/lib/sound.ts`; `SimsApp` |
| Disclaimer permanen | `frontend/lib/disclaimer.ts`; `SimsApp` baris 408; `AnalyticsModal` |
| Pesan error 422/503/500 yang ramah | `frontend/lib/api.ts` (`messageForStatus`, `readErrorDetail`) |

### 7.3 Cara UI memanggil API

- `frontend/lib/api.ts` membaca `NEXT_PUBLIC_API_URL`.
- Fallback `http://localhost:8000` **hanya** saat `NODE_ENV === "development"`; di produksi tanpa env, request tidak dikirim dan muncul pesan "API belum dikonfigurasi".
- `GET /health` → `fetchHealth`; `POST /predict` → `requestPrediction`.
- `GET /model-info` → `use-model-info.ts`, menampilkan metrik `test_10_features`.
- Payload dikirim sebagai JSON; `top_factors` dipetakan ke label Indonesia dari `features.json` (`featureLabel`), termasuk label turunan `TotalSF`/`HouseAge`.

### 7.4 Catatan UI

- `FactorChart` menerima `maxItems=5`, mengurutkan `|impact_usd|`, dan menampilkan satuan USD.
- `usePrediction` mempertahankan hasil lama (`isStale`) saat input berubah, lalu mengganti setelah respons baru.
- `ServerStatusProvider` masih menyebut "HF Spaces / Render" di komentar `MAX_ATTEMPTS`; ini komentar lama, bukan konfigurasi deployment saat ini.
- Tidak ada tes otomatis untuk komponen UI (hanya typecheck/lint/build di CI).

---

## 8. Ketidaksesuaian PRD/AGENTS vs implementasi, keputusan menyimpang, dan keterbatasan

### 8.1 Ketidaksesuaian dan keputusan yang menyimpang

| ID | Hal | PRD/AGENTS | Implementasi nyata | Bukti | Status/alasan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| D1 | Platform deployment | Rencana awal Hugging Face Spaces/Render | Dua project Vercel | `vercel.json`, `frontend/vercel.json`, `DEPLOY.md`, PR #23 | Didokumentasikan di `PRD.md` Bagian 12 butir 1; alasan historis "isi oleh tim" |
| D2 | Penjelasan faktor | Rencana awal `shap.TreeExplainer` untuk Random Forest | Model produksi Ridge + `linear_coef`; `shap` dikeluarkan dari `pyproject.toml` Vercel | `pyproject.toml`, `models/model_meta_v1.json`, PR #23 | Alasan: batas fungsi Vercel 225 MB; `requirements.txt` tetap memuat `shap` |
| D3 | Model final | Rencana awal Random Forest sebagai model utama | Ridge dipilih lewat CV Skenario 2 | `models/model_meta_v1.json`, notebook 03 sel #8 | Didokumentasikan di `PRD.md` Bagian 12 butir 3; alasan "isi oleh tim" |
| D4 | Alasan 10 fitur | PRD menetapkan lima kriteria | Tidak ada memo/PR body/sel yang mencatat alasan historis | `docs/LOG_KEPUTUSAN.md` D-01 | Alasan asli **BELUM TERDOKUMENTASI**; ADR berisi pembenaran retrospektif |
| D5 | Metadata stub | Meta harus mencerminkan metode final | `model_meta_stub.json` masih `"placeholder"`, tetapi runtime melaporkan `shap_tree` | `models/model_meta_stub.json`; `api/main.py:110-123`; PR #36 | Stub hanya untuk tes; API sengaja memakai `detect_method()` agar jujur. Meta stub **stale** |
| D6 | Supabase | Bonus opsional | Tidak dikerjakan | Tidak ada kode/integrasi Supabase | `PRD.md` Bagian 12 butir 4; alasan "isi oleh tim" |
| D7 | Docker | Alternatif, bukan produksi | `Dockerfile` ada; `CMD ... ${PORT:-7860}` | `Dockerfile`, `DEPLOY.md` Bagian 6 | Bukan jalur produksi; build/run tidak diverifikasi dalam audit ini |
| D8 | Ownership `src/data.py` | Role 3 | Ditambahkan PR #33 oleh `kaniaa-kr` (Role 5) | `git log -- src/data.py` | Perbaikan lintas role; PR #33 menyebut Role 3 dan disetujui |
| D9 | Ownership `PRD.md` | Role 1 | PR #35 oleh `kaniaa-kr` (Role 1 & 5) | `git log -- PRD.md`; PR #35 | Perubahan dokumentasi lintas role |
| D10 | Ownership `FactorChart` | Role 2 | PR #18 oleh `JerukMandarinm` (Role 2), diperbaiki PR #20 oleh `kaniaa-kr` (Role 5) | `git log -- frontend/components/FactorChart.tsx` | Perbaikan review lintas role |
| D11 | `.mailmap` | Tidak ada di peta `AGENTS.md` | File baru, PR #40 **OPEN** | `.mailmap`; `gh pr list` | Belum merged; pada `main` duplikat identitas masih ada |
| D12 | Frontend lama | `AGENTS.md` menyebut `frontend/components/FactorChart.*` Role 2; komponen lain Role 5 | `page.tsx` memakai `SimsApp`; `valuation-form.tsx` dan `health-status.tsx` tidak dipakai | `frontend/app/page.tsx`; PR #37 | Komponen lama dipertahankan, bukan dihapus |
| D13 | `.env.example` | AGENTS menyebut "nama variabel saja" | File berisi nilai contoh/default | `.env.example` | Tidak ada rahasia; nilai contoh membantu lokal |
| D14 | CI | AGENTS menyebut cek notebook + pytest | CI juga menjalankan frontend typecheck/lint/build dan artefak v1 kondisional | `.github/workflows/ci.yml` | Sesuai perkembangan repo |
| D15 | Live deployment | PRD/README menyebut live app | Klaim `200` di README/PR #23 | `README.md`; PR #23 | Tidak diverifikasi ulang; log/screenshot **TIDAK DITEMUKAN** |
| D16 | Test coverage | PRD tidak mewajibkan coverage | Tidak ada laporan coverage | Tidak ada `coverage`/`pytest-cov` di repo | Keterbatasan, bukan pelanggaran eksplisit |
| D17 | Benchmark pipeline | PRD meminta benchmark Skenario 1 | Angka benchmark ada di meta, tetapi pipeline benchmark tidak diekspor | `models/model_meta_v1.json`; `notebooks/03_modeling.ipynb` | `scripts/reproduce_results.py` dapat membangun ulang; artefak benchmark tidak ada |
| D18 | Slide/laporan | PRD/AGENTS meminta slide, laporan, rekomendasi bisnis | Rekomendasi bisnis ada; slide dan laporan akhir tidak ada | `docs/REKOMENDASI_BISNIS.md`; tidak ada `.pptx`/`.pdf` | **TIDAK DITEMUKAN** |
| D19 | Stub Python version | `requirements.txt`/meta v1 Python 3.13.13 | `model_meta_stub.json` menulis Python 3.13.17 | `models/model_meta_stub.json` | Stub hanya untuk tes; meta asli 3.13.13 |
| D20 | `PRD.md` contoh meta | Contoh memakai `RandomForestRegressor`, `shap_tree` | Meta asli Ridge, `linear_coef` | `PRD.md` Bagian 5; `models/model_meta_v1.json` | Contoh bersifat ilustrasi; deviasi di Bagian 12 |
| D21 | Komentar UI | — | `server-status-provider.tsx` menyebut "HF Spaces / Render" | `frontend/components/server-status-provider.tsx` | Komentar lama; deployment aktual Vercel |
| D22 | Notebook 01 header | — | Menulis "Role 2 · Awa" | `notebooks/01_eda.ipynb` sel #0 | Nama "Awa" tidak muncul di `git shortlog`/identitas commit → tidak dapat diverifikasi |

### 8.2 Keterbatasan yang terlihat

1. **Data Ames 2006–2010.** Model tidak berlaku untuk kota lain atau kondisi pasar saat ini. Disclaimer ada di API (`api/main.py:53-56`), UI (`frontend/lib/disclaimer.ts`), dan dokumen bisnis.
2. **`top_factors` adalah aproksimasi.** `impact_usd` dihitung dari `coef × (x − mean background)`, bukan sebab-akibat, dan tidak menjumlah persis ke selisih harga total (`src/explainer.py:71-78`; PRD Bagian 4).
3. **Fitur turunan tumpang tindih.** `TotalSF = GrLivArea + TotalBsmtSF`; `TotalSF` dan `GrLivArea` dapat muncul bersamaan di `top_factors`. Jangan menjumlahkan keduanya sebagai pengaruh independen.
4. **Model 10 fitur lebih lemah dari benchmark.** RMSLE 0.15 vs 0.1259; dilaporkan terbuka, bukan disembunyikan.
5. **Interval 87,67% pada test.** Memenuhi target ≥ 80%, tetapi bukan jaminan untuk setiap rumah.
6. **Tidak ada evaluasi ekstrem di luar data latih.** UI membatasi input pada `min`/`max` data; tetap tidak ada jaminan untuk kombinasi ekstrem.
7. **Tidak ada autentikasi/rate limit.** API publik; tidak ada proteksi penyalahgunaan.
8. **Tidak ada logging prediksi.** Supabase tidak dikerjakan.
9. **Tidak ada tes UI otomatis.** Hanya typecheck/lint/build.
10. **Tidak ada bukti live deployment di repo.** Hanya klaim README/PR #23.
11. **`docs/AUDIT_FAKTA.md`, `BANK_PERTANYAAN_SIDANG.md`, `PROJECT_GUIDE.md` untracked.** Tidak ikut CI/PR sampai di-commit.
12. **`.mailmap` belum merged.** Pada `main`, `git shortlog --all` masih menampilkan duplikat.

---

## 9. Daftar "TIDAK DITEMUKAN"

Hal-hal yang seharusnya ada atau relevan, tetapi tidak ditemukan di repo:

1. **Slide presentasi** (`.pptx`, `.pdf`, Google Slides export) — **TIDAK DITEMUKAN**.
2. **Laporan akhir** (`.pdf`, `.docx`) — **TIDAK DITEMUKAN**.
3. **Memo/notulen/PR body yang mencatat alasan historis pemilihan 10 fitur** — **TIDAK DITEMUKAN**. `docs/LOG_KEPUTUSAN.md` hanya berisi pembenaran retrospektif.
4. **Alasan historis memilih Vercel dibanding HF Spaces/Render** — **TIDAK DITEMUKAN**; PRD Bagian 12 menulis "isi oleh tim".
5. **Alasan historis 0 approval pada ruleset** — **TIDAK DITEMUKAN**; `docs/LOG_KEPUTUSAN.md` D-07 menandainya belum terdokumentasi.
6. **Integrasi Supabase** (`prediction_logs`, service role, RLS) — **TIDAK DITEMUKAN**.
7. **Bukti live deployment** (log Vercel, screenshot, timestamp health check) — **TIDAK DITEMUKAN**; hanya klaim README/PR #23.
8. **Log build Docker** atau bukti `docker build`/`docker run` — **TIDAK DITEMUKAN**; PR #35 mengklaim sudah diuji, tetapi tidak ada artefak log.
9. **Laporan coverage** (`coverage.py`, `pytest-cov`, badge) — **TIDAK DITEMUKAN**.
10. **Artefak pipeline benchmark Skenario 1** — **TIDAK DITEMUKAN**; hanya angka di `model_meta_v1.json`.
11. **Prediksi test set yang disimpan** (CSV/parquet) — **TIDAK DITEMUKAN**.
12. **Tes otomatis komponen UI** (Jest/Playwright/Vitest) — **TIDAK DITEMUKAN**; hanya typecheck/lint/build.
13. **Autentikasi, rate limiting, atau API key** — **TIDAK DITEMUKAN**.
14. **Monitoring/alerting produksi** — **TIDAK DITEMUKAN**.
15. **`GEMINI.md`** — **TIDAK DITEMUKAN** (opsional di `AGENTS.md`).
16. **`docs/AUDIT_FAKTA.md` yang tracked di git** — saat audit ini disusun, file ini **untracked** (`git status`).
17. **`.mailmap` yang sudah merged ke `main`** — **TIDAK DITEMUKAN**; PR #40 masih **OPEN**.
18. **Penjelasan tertulis mengapa `KitchenQual` dipilih dan bukan `ExterQual`** — **TIDAK DITEMUKAN**; CSV hanya mencatat keduanya redundan.
19. **Angka latency `/predict` nyata** — **TIDAK DITEMUKAN**; PRD menargetkan < 2 detik, tetapi tidak ada benchmark latency di repo.

---

## Lampiran A — Rujukan cepat angka kunci

| Angka | Nilai | Sumber |
| :--- | ---: | :--- |
| Baris/kolom mentah | 1460 × 81 | notebook 01 sel #2; notebook 02 sel #1 |
| Split train/test | 1168 / 292 | notebook 01 sel #4; notebook 02 sel #3 |
| Train setelah outlier | 1166 | notebook 03 sel #4 |
| Outlier dibuang | 2 | notebook 03 sel #4 |
| `ui10` output | 35 kolom | notebook 02 sel #5 |
| `full` output | 261 kolom | notebook 02 sel #7 |
| CV terbaik Skenario 2 | Ridge 0.134129 | notebook 03 sel #6/#8 |
| Test RMSLE 10 fitur | 0.15 (0.149996) | `model_meta_v1.json`; notebook 03 sel #11 |
| Test MAE 10 fitur | 18063 (18063.39) | `model_meta_v1.json`; notebook 03 sel #11 |
| Test RMSE 10 fitur | 29256 (29255.77) | `model_meta_v1.json`; notebook 03 sel #11 |
| Test R² 10 fitur | 0.8884 (0.888414) | `model_meta_v1.json`; notebook 03 sel #11 |
| Benchmark RMSLE | 0.1259 | `model_meta_v1.json` |
| Benchmark MAE | 14088 | `model_meta_v1.json` |
| Benchmark RMSE | 22123 | `model_meta_v1.json` |
| Benchmark R² | 0.9362 | `model_meta_v1.json` |
| `q_low` | -0.20929642722291097 | `model_meta_v1.json` |
| `q_high` | 0.19238363046831042 | `model_meta_v1.json` |
| Cakupan test | 0.8767123287671232 | `model_meta_v1.json`; notebook 03 sel #14 |
| Ukuran model v1 | 6.614 byte | `ls -la models/`; notebook 03 sel #18 |
| Jumlah tes | 217 | `pytest -q`; `pytest --collect-only` |
| Notebook diperiksa | 3 | `python scripts/check_notebooks.py` |
| Python | 3.13.13 | `.venv/bin/python --version`; `model_meta_v1.json` |

## Lampiran B — Perbedaan model asli vs stub

| Aspek | Model asli (`model_meta_v1.json`) | Stub (`model_meta_stub.json`) |
| :--- | :--- | :--- |
| Algoritma | Ridge | RandomForestRegressor |
| `explanation_method` di meta | `linear_coef` | `placeholder` |
| Metode runtime (`detect_method`) | `linear_coef` | `shap_tree` |
| Metrik test | RMSLE 0.15; MAE 18063; RMSE 29256; R² 0.8884 | Semua 0.0 |
| `test_coverage` | 0.8767123287671232 | 0.0 |
| `trained_at` | 2026-12-02T11:07:11+00:00 | 2026-11-23 |
| Python di meta | 3.13.13 | 3.13.17 |
| Dipakai default API | Ya (`DEFAULT_MODEL_PATH`) | Tidak; hanya untuk tes |
| Catatan | Model produksi | Data sintetis; **bukan** estimasi nyata |

**Kesimpulan kejujuran:** model yang dipakai default oleh API adalah **model asli Ridge v1**, bukan stub. Stub masih ada dan masih diuji, dan metadata stub masih menulis `placeholder`; runtime API melaporkan metode yang benar-benar dijalankan (`shap_tree` untuk stub), sehingga tidak ada klaim palsu di response. Namun, angka metrik stub semuanya 0 dan tidak boleh dipakai sebagai hasil evaluasi.

# Log Keputusan Proyek (ADR) — Real Estate AVM Ames

**Pemilik:** Role 1 (Project Lead & Business Strategist)
**Tanggal penyusunan:** 2026-12-03
**Sumber masalah:** `docs/AUDIT_FAKTA.md` D3, D18, dan §9 butir 1.

Dokumen ini mencatat **Konteks, Keputusan, Alasan, Konsekuensi, dan Bukti di repo** untuk tujuh keputusan besar proyek. Dokumen ini dibuat setelah proyek berjalan, sehingga tidak semua alasan asli pernah dicatat pada saat keputusan diambil.

## Konvensi status bukti

Setiap keputusan diberi salah satu label berikut:

- **Terdokumentasi** — alasan dapat ditelusuri ke berkas/commit di repo.
- **ALASAN ASLI BELUM TERDOKUMENTASI, ISI OLEH ROLE 1** — tidak ada catatan alasan asli di repo (memo, PR body, atau sel notebook).
- **Pembenaran retrospektif** — alasan disusun **setelah kejadian** dari data yang tersedia di repo. Bagian ini **bukan** catatan keputusan yang dulu dibuat dan tidak boleh dibaca sebagai niat historis.

> Catatan cakupan: dokumen ini **tidak** menggantikan slide presentasi, laporan akhir, atau rekomendasi bisnis yang diminta `AGENTS.md` Bagian 3 (AUDIT_FAKTA D18). Deliverable tersebut tetap belum ada di repo; dokumen ini hanya menutup celah alasan keputusan (D3/§9 butir 1).

## Ringkasan

| ID | Keputusan | Status alasan |
| :--- | :--- | :--- |
| D-01 | Memilih 10 fitur UI | **ALASAN ASLI BELUM TERDOKUMENTASI** + pembenaran retrospektif |
| D-02 | Model final Ridge, bukan Random Forest | Terdokumentasi (aturan seleksi + hipotesis di notebook) |
| D-03 | Deployment Vercel dua project | **ALASAN ASLI BELUM TERDOKUMENTASI** + pembenaran retrospektif |
| D-04 | `shap` dikeluarkan dari bundle produksi | Terdokumentasi |
| D-05 | Interval 5–95 persentil residual OOF | Terdokumentasi |
| D-06 | Supabase tidak dikerjakan | **ALASAN ASLI BELUM TERDOKUMENTASI** + pembenaran retrospektif |
| D-07 | Aturan review PR yang sebenarnya | Sebagian terdokumentasi; alasan 0 approval **BELUM TERDOKUMENTASI** |

---

## D-01 — Pemilihan 10 fitur UI

### Konteks

- PRD Bagian 3 menetapkan lima kriteria pemilihan: (1) importance tinggi dari data latih, (2) realistis/mudah diisi pengguna, (3) tidak redundan, (4) bukan fitur transaksi/tidak membocorkan target, (5) memuat minimal satu fitur lokasi.
- Role 2 menghasilkan `reports/feature_candidates.csv` sebagai bahan keputusan.
- `src/config.py` memuat 10 fitur final, dan `models/model_meta_v1.json` mencatat `features_used` yang sama.
- AUDIT_FAKTA D3 dan §9 butir 1 menyatakan tidak ada memo/PR body/sel notebook yang menjelaskan alasan pemilihan.

### Keputusan

10 fitur UI final (dari `src/config.py`, 10 entri):

`OverallQual`, `GrLivArea`, `TotalBsmtSF`, `YearBuilt`, `Neighborhood`, `GarageCars`, `FullBath`, `KitchenQual`, `LotArea`, `Fireplaces`.

### Alasan

**Status: ALASAN ASLI BELUM TERDOKUMENTASI, ISI OLEH ROLE 1.**

Bagian berikut adalah **pembenaran retrospektif**, disusun dari kolom di `reports/feature_candidates.csv` dan lima kriteria PRD Bagian 3. Tabel memuat 10 fitur terpilih **dan** fitur berperingkat lebih tinggi yang tidak dipilih (`ExterQual`, `BsmtQual`, `GarageArea`, `1stFlrSF`, `FireplaceQu`, `GarageYrBlt`).

| Peringkat | Fitur | Dipilih? | Asosiasi target | Redundan dengan (r) | % missing | Kriteria PRD yang relevan |
| ---: | :--- | :--- | ---: | :--- | ---: | :--- |
| 1 | `OverallQual` | Ya | 0.801 | `ExterQual` (0.702) | 0.0 | #1 importance; #2 numerik int 1–10; #3 `ExterQual` tidak dipilih |
| 2 | `GrLivArea` | Ya | 0.7234 | `TotRmsAbvGrd` (0.824) | 0.0 | #1; #3 `TotRmsAbvGrd` tidak dipilih |
| 3 | `YearBuilt` | Ya | 0.6432 | `GarageYrBlt` (0.887) | 0.0 | #1; #3 `GarageYrBlt` tidak dipilih |
| 4 | `GarageCars` | Ya | 0.6868 | `GarageArea` (0.843) | 0.0 | #1; #3 dipilih daripada `GarageArea` yang redundan |
| 5 | `ExterQual` | **Tidak** | 0.6648 | `KitchenQual` (0.723) | 0.0 | #3 redundan dengan `KitchenQual` |
| 6 | `BsmtQual` | **Tidak** | 0.6743 | `YearBuilt` (0.766) | 2.4 | #3 redundan dengan `YearBuilt`; ada missing |
| 7 | `TotalBsmtSF` | Ya | 0.595 | `1stFlrSF` (0.824) | 0.0 | #1; #3 dipilih daripada `1stFlrSF` yang redundan |
| 8 | `GarageArea` | **Tidak** | 0.6387 | `GarageCars` (0.843) | 0.0 | #3 redundan dengan `GarageCars` |
| 9 | `KitchenQual` | Ya | 0.6648 | `ExterQual` (0.723) | 0.0 | #1/#2 ordinal 4 kategori; #3 dipilih daripada `ExterQual` |
| 10 | `1stFlrSF` | **Tidak** | 0.5663 | `TotalBsmtSF` (0.824) | 0.0 | #3 redundan dengan `TotalBsmtSF` |
| 11 | `LotArea` | Ya | 0.4636 | `LotFrontage` (0.645) | 0.0 | #1 moderat; #3 `LotFrontage` tidak dipilih; #4 bukan transaksi |
| 12 | `FullBath` | Ya | 0.6256 | `GrLivArea` (0.647) | 0.0 | #1; #2 numerik int 0–3; CSV tidak menandainya redundan |
| 13 | `FireplaceQu` | **Tidak** | 0.5329 | `Fireplaces` (0.891) | 46.83 | #2 missing sangat tinggi; #3 redundan dengan `Fireplaces` |
| 14 | `GarageYrBlt` | **Tidak** | 0.5818 | `YearBuilt` (0.887) | 5.48 | #3 redundan dengan `YearBuilt`; ada missing |
| 15 | `Neighborhood` | Ya | 0.7444 | — (tidak ada di CSV) | 0.0 | #5 wajib fitur lokasi; #1 asosiasi tinggi |
| 17 | `Fireplaces` | Ya | 0.5136 | `FireplaceQu` (0.891) | 0.0 | #3 dipilih karena `FireplaceQu` 46.83% missing dan redundan |

**Penerapan lima kriteria (retrospektif, hanya dari CSV):**

- **#1 Importance:** 10 fitur terpilih menempati peringkat 1, 2, 3, 4, 7, 9, 11, 12, 15, dan 17. Enam fitur berperingkat lebih tinggi (5, 6, 8, 10, 13, 14) **semuanya** tercatat di CSV sebagai pasangan redundan dari fitur yang sudah dipilih.
- **#2 Realistis/mudah diisi:** semua fitur terpilih adalah numerik int atau ordinal 4 kategori, kecuali `Neighborhood` (nominal 25 kategori); semuanya `pct_missing = 0.0`. Penilaian "mudah diisi" sendiri bersifat kualitatif dan tidak dapat diuji dari CSV.
- **#3 Tidak redundan:** CSV menandai pasangan redundan berikut, dan yang dipilih adalah salah satu anggota: `OverallQual` vs `ExterQual`; `GarageCars` vs `GarageArea`; `TotalBsmtSF` vs `1stFlrSF`; `KitchenQual` vs `ExterQual`; `YearBuilt` vs `GarageYrBlt`; `Fireplaces` vs `FireplaceQu`.
- **#4 Bukan transaksi:** CSV menandai `MoSold`, `YrSold`, `SaleType`, `SaleCondition` sebagai "transaksi: dikecualikan (kriteria #4)". Tidak satu pun masuk 10 fitur.
- **#5 Fitur lokasi:** `Neighborhood` (peringkat 15, asosiasi 0.7444) dipilih.

**Batas pembenaran retrospektif ini:**

- CSV mencatat `ExterQual` dan `KitchenQual` memiliki asosiasi target yang sama persis (0.6648) dan saling redundan (0.723). CSV **tidak** merekam alasan memilih `KitchenQual` dan bukan `ExterQual`; pilihan akhir hanya tercatat di `src/config.py`.
- CSV juga tidak merekam mengapa `LotArea` (peringkat 11) dipilih setelah enam fitur berperingkat lebih tinggi ditolak, selain karena kandidat yang lebih tinggi sudah redundan. Kesimpulan ini adalah pembenaran retrospektif, bukan catatan rapat.

### Konsekuensi

- Daftar fitur terkunci di `src/config.py` dan diturunkan ke `frontend/public/features.json`, `api/schemas.py`, serta pipeline. Perubahan daftar memerlukan training ulang dan PR yang diumumkan ke tim (PRD Bagian 3).
- Model produksi hanya memakai 10 fitur ini + `TotalSF`/`HouseAge`; benchmark fitur penuh tetap dilaporkan terpisah dan tidak setara cakupannya.
- Keputusan ini sebelumnya tidak dapat diaudit (D3); dokumen ini menutup celah tersebut, tetapi **bukan** bukti bahwa alasan di atas adalah alasan yang benar-benar dipakai pada Minggu 2.

### Bukti di repo

- `PRD.md` Bagian 3 (lima kriteria).
- `reports/feature_candidates.csv` (peringkat, asosiasi, pasangan redundan, `pct_missing`).
- `src/config.py` (`FEATURES`, 10 entri).
- `models/model_meta_v1.json` (`features_used`, 10 entri).
- `docs/AUDIT_FAKTA.md` D3 dan §9 butir 1.

---

## D-02 — Model final Ridge, bukan Random Forest

### Konteks

- PRD Bagian 4: bandingkan OLS, Ridge, Lasso, dan Random Forest; jika Ridge/Lasso setara atau lebih baik dari Random Forest pada Skenario 2, model yang lebih sederhana dipilih dan alasannya dijelaskan.
- Model final dipilih dari skor CV Skenario 2, bukan skor test.

### Keputusan

Model produksi (Skenario 2, 10 fitur UI) adalah **Ridge** dengan `alpha = 3.1622776601683795`. `models/model_meta_v1.json` mencatat `algorithm: "Ridge"` dan `selected_models.test_10_features.cv_rmsle = 0.134129`.

### Alasan

**Status: Terdokumentasi (aturan seleksi dan output), dengan hipotesis yang belum diuji.**

- Aturan seleksi di `notebooks/03_modeling.ipynb` sel #7–#8: ambil model dengan RMSLE CV dalam 1% dari yang terbaik; OLS/Ridge/Lasso diberi `complexity = 1`, Random Forest `complexity = 2`; urutkan menurut (`complexity`, `rmsle_cv`).
- Output Skenario 2 yang tercatat di sel #12: Ridge 0.134129; OLS 0.134313; Lasso 0.134279; Random Forest 0.141980. Ketiga model linear berada dalam ambang 1%, dan Ridge memiliki RMSLE CV terendah di antara kandidat linear, sehingga terpilih **sebelum** test set dievaluasi.
- Sel #12 mencatat dugaan penyebab (secara eksplisit disebut **hipotesis, belum diuji terpisah**): target sudah `log1p` sehingga hubungan lebih dekat ke linear, dan data latih relatif kecil. Ini bukan klaim kausal yang terbukti.

### Konsekuensi

- Model linear lebih sederhana dan tidak memerlukan SHAP saat inference; `explanation_method` menjadi `linear_coef`.
- Artefak lebih kecil dan cocok untuk batas fungsi Vercel (lihat D-04).
- Benchmark Skenario 1 memilih Lasso berdasarkan CV, tetapi pipeline benchmark tidak diekspor; angka benchmark di meta tidak dapat direproduksi dari artefak (AUDIT_FAKTA D8).
- Model 10 fitur lebih lemah dari benchmark fitur penuh (`test_rmsle` meta 0.15 vs `benchmark_full_features.rmsle` 0.1259); hal ini dilaporkan terbuka, bukan disembunyikan.

### Bukti di repo

- `notebooks/03_modeling.ipynb` sel #7–#8 (aturan seleksi), #11 (evaluasi test sekali), #12 (output dan analisis), #18 (guard regresi `algorithm: "Ridge"`).
- `models/model_meta_v1.json` (`algorithm`, `metrics`, `selected_models.test_10_features`).
- `PRD.md` Bagian 4.

---

## D-03 — Deployment Vercel dua project

### Konteks

- PRD versi awal menargetkan Hugging Face Spaces (SDK Docker) atau Render (Docker).
- Kondisi aktual: satu repo dideploy sebagai **dua project Vercel** — backend FastAPI (Root Directory `./`) dan frontend Next.js (Root Directory `frontend/`).
- PRD Bagian 12 butir 1 secara eksplisit menulis "Alasan: isi oleh tim", sehingga alasan asli tidak terdokumentasi.

### Keputusan

- Project backend `avm-api`: Root Directory `./`, framework `fastapi`, memuat `api/`, `src/`, `models/`.
- Project frontend `avm-web`: Root Directory `frontend/`, framework `nextjs`, memuat UI.
- Urutan deploy: API → frontend → kunci CORS → redeploy API.

### Alasan

**Status: ALASAN ASLI BELUM TERDOKUMENTASI, ISI OLEH ROLE 1.**

**Pembenaran retrospektif (bukan catatan keputusan historis):** repo hanya membuktikan konfigurasi yang dipakai, bukan alasan memilih Vercel dibanding HF Spaces/Render. Yang dapat diturunkan dari repo:

- Dua berkas konfigurasi terpisah ada dan saling eksklusif: `vercel.json` (root) menetapkan `"framework": "fastapi"` dan `frontend/vercel.json` menetapkan `"framework": "nextjs"`.
- `DEPLOY.md` mencatat bahwa frontend **wajib** memakai Root Directory `frontend`; jika tidak, Vercel membaca `vercel.json` root dan gagal dengan `FASTAPI_ENTRYPOINT_NOT_FOUND`.
- Pemisahan root memungkinkan backend hanya membawa `api/`, `src/`, `models/`, sedangkan frontend membawa `app/`, `components/`, `public/`.

Alasan historis mengapa Vercel dipilih tetap **belum terdokumentasi** dan tidak diisi dengan tebakan.

### Konsekuensi

- Dua deployment dan dua set environment variable: `MODEL_PATH`, `META_PATH`, `ALLOWED_ORIGINS`, `ALLOWED_ORIGIN_REGEX` di backend; `NEXT_PUBLIC_API_URL` di frontend.
- Perlu kunci CORS setelah domain frontend diketahui, lalu redeploy backend.
- Cold start dan batas ukuran fungsi Vercel menjadi batasan nyata (lihat D-04).
- Jalur HF Spaces/Render dan `Dockerfile` bukan jalur produksi yang diuji; AUDIT_FAKTA mencatat `Dockerfile` bahkan tidak valid.

### Bukti di repo

- `vercel.json` (root), `frontend/vercel.json`.
- `DEPLOY.md` Bagian 2–6.
- `PRD.md` Bagian 9 dan Bagian 12 butir 1.
- `docs/AUDIT_FAKTA.md` D1 (dua project Vercel, PR #23).

---

## D-04 — `shap` dikeluarkan dari bundle produksi

### Konteks

- Vercel membatasi ukuran bundle fungsi. `DEPLOY.md` Bagian 6 dan `pyproject.toml` menyebut batas **225 MB**.
- Rantai dependensi `shap` menarik `numba`/`llvmlite` yang berat.
- Model produksi adalah Ridge, sehingga penjelasan dapat memakai koefisien linear tanpa SHAP.

### Keputusan

- `pyproject.toml` (manifest yang dipakai Vercel) **tidak** memuat `shap`.
- `requirements.txt` tetap memuat `shap==0.50.0` untuk Colab/CI.
- `src/explainer.py` mengimpor `shap` secara **lambat** (di dalam fungsi), sehingga tidak diimpor saat inference model linear.
- Model produksi memakai `explanation_method = "linear_coef"`.

### Alasan

**Status: Terdokumentasi.**

- Komentar `pyproject.toml` menyatakan: "Rantai numba+llvmlite saja ~197 MB dan membuat bundle melewati batas fungsi Vercel 225 MB", dan menyebut model produksi Ridge memakai `linear_coef` sehingga `shap` tidak diimpor saat inference (impor lambat di `src/explainer.py`).
- `DEPLOY.md` Bagian 5–6 mengulang alasan yang sama dan menambahkan bahwa `requirements.txt` tetap utuh untuk Colab/CI.
- `PRD.md` Bagian 9 dan Bagian 12 butir 2 mencatat keputusan dan alasan batas ukuran fungsi ini.

### Konsekuensi

- Produksi tidak dapat menjalankan `shap_tree`; ini konsisten dengan model Ridge.
- Jika suatu saat model produksi diganti ke model pohon, batas ukuran harus diuji ulang (dinyatakan di `DEPLOY.md` Bagian 6).
- CI/Colab tetap dapat memakai SHAP karena `requirements.txt` tidak diubah.
- Angka 225 MB dan ~197 MB adalah **klaim yang tertulis di repo**, bukan hasil pengukuran ulang pada tugas ini.

### Bukti di repo

- `pyproject.toml` (komentar dan daftar dependensi tanpa `shap`).
- `requirements.txt` (`shap==0.50.0` tetap ada).
- `src/explainer.py` baris `import shap  # impor lambat: hanya saat dibutuhkan`.
- `DEPLOY.md` Bagian 5–6; `PRD.md` Bagian 9 dan 12 butir 2.
- `models/model_meta_v1.json` (`explanation_method: "linear_coef"`).

---

## D-05 — Interval 5–95 persentil residual OOF

### Konteks

- PRD Bagian 4 dan `AGENTS.md` Bagian 2.9 mewajibkan interval dari residual **out-of-fold (OOF)** skala log pada data latih, bukan residual in-sample.
- Target empiris: cakupan test ≥ 80%.

### Keputusan

- Ambil persentil ke-5 dan ke-95 dari residual OOF skala log pada data latih; nominal coverage 0.9.
- Nilai dalam `models/model_meta_v1.json`: `q_low = -0.20929642722291097`, `q_high = 0.19238363046831042`.
- Cakupan test dilaporkan **sekali** sebagai `test_coverage = 0.8767123287671232`, tidak dipakai untuk menyetel ulang interval.
- Saat inference: `low = expm1(pred_log + q_low)`, `high = expm1(pred_log + q_high)`, dengan `low` di-clip ke ≥ 0.

### Alasan

**Status: Terdokumentasi.**

- `notebooks/03_modeling.ipynb` sel #13 menyatakan persentil ditetapkan **dari awal** pada (5, 95) dari residual OOF data latih, dan cakupan test hanya dilaporkan.
- Sel #14 menetapkan `INTERVAL_PCT = (5, 95)` sebelum menghitung cakupan, lalu mencetak cakupan sekali.
- `src/evaluation.py` menghitung residual OOF dengan `cross_val_predict`, lalu `np.percentile(res, [lower, upper])`.
- `AGENTS.md` Bagian 2.9 melarang residual in-sample.

### Konsekuensi

- Rentang prediksi memenuhi target cakupan: `0.8767123287671232` ≥ 0.80 (dibulatkan 87,67% bila perlu).
- Karena kuantil tidak disesuaikan dari test, cakupan test adalah laporan jujur, bukan hasil tuning.
- **Catatan audit:** AUDIT_FAKTA D4 mencatat versi lama notebook menyetel interval berdasarkan cakupan test. Kode yang terbaca saat ini (sel #13–#14) sudah menyatakan persentil ditetapkan dari awal. Tugas ini **tidak** menjalankan ulang notebook; klaim ini hanya berdasarkan isi sel saat ini, bukan hasil eksekusi ulang.

### Bukti di repo

- `notebooks/03_modeling.ipynb` sel #13–#14.
- `src/evaluation.py` (`oof_residuals`, `oof_residual_quantiles`, `apply_interval`).
- `models/model_meta_v1.json` (`interval`).
- `PRD.md` Bagian 4; `AGENTS.md` Bagian 2.9.

---

## D-06 — Supabase tidak dikerjakan

### Konteks

- PRD Bagian 10 mendefinisikan bonus opsional `prediction_logs` di Supabase PostgreSQL, hanya dikerjakan jika jalur 1–3 lulus uji end-to-end.
- PRD Bagian 12 butir 4 menyatakan Supabase **tidak dikerjakan** dan menulis "Alasan: isi oleh tim".

### Keputusan

Tidak ada implementasi Supabase `prediction_logs` di repo.

### Alasan

**Status: ALASAN ASLI BELUM TERDOKUMENTASI, ISI OLEH ROLE 1.**

**Pembenaran retrospektif (bukan catatan keputusan historis):**

- Repo membuktikan **ketiadaan** implementasi: tidak ada kode, skema SQL, migrasi, dependensi, atau variabel `SUPABASE_*`; pencarian `supabase|SUPABASE|prediction_logs` hanya menemukan `PRD.md` dan `docs/AUDIT_FAKTA.md`.
- PRD menempatkannya sebagai bonus yang bergantung pada kelulusan jalur utama. Namun repo **tidak** merekam bahwa gate tersebut benar-benar menjadi alasan keputusan; jadi alasan historis tetap belum terdokumentasi.

### Konsekuensi

- Tidak ada pencatatan prediksi anonim; PRD Bagian 10 (bonus) tidak terpenuhi.
- Tidak ada risiko kunci `service_role` atau PII dari fitur ini karena fitur tidak ada.
- Jika bonus akan dikerjakan, dibutuhkan PR baru dengan skema, RLS, dan variabel server (tidak boleh ada di frontend/repo).

### Bukti di repo

- Hasil pencarian `supabase|SUPABASE|prediction_logs` (hanya `PRD.md` dan `docs/AUDIT_FAKTA.md`).
- `PRD.md` Bagian 2 butir 4, Bagian 10, Bagian 12 butir 4.
- `docs/AUDIT_FAKTA.md` §9 butir 6.

---

## D-07 — Aturan review PR yang sebenarnya

### Konteks

- `AGENTS.md` versi 1.2 mewajibkan "minimal 1 reviewer".
- AUDIT_FAKTA D10 mencatat ruleset `ML` sebenarnya memakai `required_approving_review_count: 0`, sehingga banyak PR merged tanpa review.
- Commit `32b8114` (PR #35) mengubah `AGENTS.md` menjadi v1.3 dengan aturan **0 approval wajib**.

### Keputusan (kondisi aktual)

- PR harus berstatus check **`test` hijau** sebelum merge.
- **0 approval** wajib; review tetap disarankan.
- Merge hanya **Squash**; force push dan deletion diblokir; conversation resolution diwajibkan.
- Target ruleset hanya default branch, bukan semua branch.

### Alasan

**Status: Sebagian terdokumentasi; alasan penetapan 0 approval BELUM TERDOKUMENTASI.**

- Yang terdokumentasi: `AGENTS.md` v1.3 (commit `32b8114`) menyelaraskan teks dengan ruleset aktual — dari "minimal 1 reviewer" menjadi "0 approval wajib".
- Yang **tidak** terdokumentasi: alasan mengapa ruleset disetel ke 0 approval. Repo tidak memuat memo/PR body yang menjelaskan hal itu.
- **ALASAN ASLI BELUM TERDOKUMENTASI, ISI OLEH ROLE 1.** Tidak ada pembenaran retrospektif yang disusun di sini karena tidak ada data repo yang cukup untuk mendukungnya.

### Konsekuensi

- Review manusia tidak ditegakkan oleh sistem; satu-satunya gerbang otomatis adalah CI `test` (termasuk `frontend` job: typecheck, lint, build).
- Template PR tetap meminta checklist dan "Alat AI yang dipakai", tetapi tidak ada approval yang memverifikasi pengisiannya.
- Ini adalah keputusan tata kelola yang lemah untuk audit; AUDIT_FAKTA D10 tetap relevan meskipun dokumen sudah diselaraskan.

### Bukti di repo

- `AGENTS.md` Bagian 5 (baris aturan alur git dan ruleset `ML`).
- Commit `32b8114` — diff `AGENTS.md` dari "minimal 1 reviewer" menjadi "0 approval wajib".
- `.github/workflows/ci.yml` (job `test` dan `frontend`).
- `.github/pull_request_template.md`.
- `docs/AUDIT_FAKTA.md` D10.

---

## Hal yang masih tidak ditemukan (tidak diisi dengan tebakan)

1. **Alasan historis** pemilihan 10 fitur (D-01) — hanya ada pembenaran retrospektif di dokumen ini.
2. **Alasan historis** memilih Vercel dua project (D-03).
3. **Alasan historis** tidak mengerjakan Supabase (D-06).
4. **Alasan historis** ruleset 0 approval (D-07).
5. **Slide, laporan akhir, dan rekomendasi bisnis** (AUDIT_FAKTA D18) — tetap belum ada; dokumen ini bukan penggantinya.
6. **Nilai produksi** `ALLOWED_ORIGINS` dan `NEXT_PUBLIC_API_URL` — hanya ada di dashboard Vercel, tidak di repo.

## Referensi

- `PRD.md`
- `AGENTS.md`
- `reports/feature_candidates.csv`
- `src/config.py`, `src/evaluation.py`, `src/explainer.py`
- `notebooks/03_modeling.ipynb`
- `models/model_meta_v1.json`
- `pyproject.toml`, `requirements.txt`
- `vercel.json`, `frontend/vercel.json`, `DEPLOY.md`
- `.github/workflows/ci.yml`, `.github/pull_request_template.md`
- `docs/AUDIT_FAKTA.md`

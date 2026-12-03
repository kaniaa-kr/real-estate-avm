# PROJECT GUIDE — Real Estate AVM (Ames, Iowa)

**Tanggal penyusunan:** 2026-12-03
**Sumber utama:** `docs/AUDIT_FAKTA.md` (724 baris), diverifikasi ulang terhadap isi repo saat panduan ini disusun.
**Commit yang diperiksa:** `51f2d83` (`role5/mailmap-identitas`), dengan `main`/`origin/main` di `e2694f5`.
**Lingkungan Python:** 3.13.13 (`.venv`).

> **Cara memakai dokumen ini.** Setiap anggota tim harus bisa menjelaskan bagiannya sendiri dan bagian tetangganya. Kalimat yang aman dipakai adalah kalimat yang punya rujukan file/notebook di repo. Jika sebuah angka tidak ada di repo, dokumen ini menulis **TIDAK DITEMUKAN** atau **BELUM DIVERIFIKASI**, bukan menebak. Dokumen ini **bukan** pengganti `PRD.md` atau `AGENTS.md`; jika ada konflik, `PRD.md` dan `AGENTS.md` yang berlaku.

> **Aturan kejujuran.** Repo adalah satu-satunya sumber kebenaran. Model asli dan stub dibedakan secara eksplisit. Alasan historis yang tidak tercatat tidak dikarang; `docs/LOG_KEPUTUSAN.md` menandainya sebagai pembenaran retrospektif. Klaim live deployment di `README.md` tidak diverifikasi ulang dalam penyusunan panduan ini.

---

## Status kesiapan (baca dulu sebelum presentasi)

| Hal | Status | Bukti/catatan |
| :--- | :--- | :--- |
| Model produksi | **Final: Ridge v1** | `models/model_meta_v1.json`; `notebooks/03_modeling.ipynb` sel #8 |
| Artefak model | Ada, 6.614 byte | `models/model_pipeline_v1.joblib`; `ls -la models/` |
| API | Ada dan diuji lokal | `api/main.py`; `pytest -q` = **217 passed** |
| Frontend | Ada dan dipakai | `frontend/app/page.tsx` → `SimsApp`; `frontend/components/sims/SimsApp.tsx` |
| Stub | Masih ada, **bukan** model produksi | `models/model_meta_stub.json`; metrik stub semua 0; default API menunjuk v1 |
| Slide presentasi | **TIDAK DITEMUKAN** | Tidak ada `.pptx`/`.pdf` di repo |
| Laporan akhir | **TIDAK DITEMUKAN** | Tidak ada `.pdf`/`.docx` di repo |
| Bukti live deployment terbaru | **BELUM DIVERIFIKASI** | `README.md` dan PR #23 mengklaim live; log/screenshot/timestamp tidak ada |
| Angka latency produksi | **TIDAK DITEMUKAN** | Ada tes lokal `tests/test_api.py` yang mengecek < 2 detik, tetapi tidak ada benchmark produksi |
| Laporan coverage | **TIDAK DITEMUKAN** | Tidak ada `coverage.py`/`pytest-cov` |
| Artefak pipeline benchmark | **TIDAK DITEMUKAN** | Angka benchmark ada di meta, pipeline benchmark tidak diekspor |
| Tes otomatis UI | **TIDAK DITEMUKAN** | CI hanya typecheck, lint, build |
| Supabase / logging prediksi | **TIDAK DITEMUKAN** | Tidak dikerjakan |
| Autentikasi/rate limit/monitoring | **TIDAK DITEMUKAN** | API publik tanpa proteksi penyalahgunaan |

**Konsekuensi untuk presentasi:** jangan mengatakan "sudah terbukti live dan cepat" kecuali dosen melihat sendiri. Yang boleh dikatakan: "kode, artefak, dan tesnya ada; klaim live ada di README, tetapi bukti terbaru tidak tersimpan di repo."

**Catatan status dokumen:** `docs/AUDIT_FAKTA.md`, `docs/BANK_PERTANYAAN_SIDANG.md`, dan `docs/PROJECT_GUIDE.md` masih **untracked** saat panduan ini disusun; `.mailmap` di PR #40 juga **belum merged**. Dokumen ini belum otomatis ikut CI/PR sampai di-commit.

---

## 1. Proyek ini tentang apa

### 1.1 Versi 1 menit (3–5 kalimat)

Proyek ini adalah prototipe **Automated Valuation Model (AVM)**, yaitu sistem yang menaksir harga rumah secara otomatis. Pengguna memasukkan 10 karakteristik fisik dan lokasi rumah di Ames, Iowa — misalnya kualitas material, luas bangunan, luas tanah, tahun dibangun, dan lingkungan. Model machine learning yang dilatih dari 1.460 transaksi historis (2006–2010) menghasilkan **estimasi harga, rentang harga, dan lima faktor yang paling memengaruhi estimasi**. Sistem disajikan lewat API FastAPI dan antarmuka Next.js, dengan disclaimer bahwa ini estimasi akademik, bukan appraisal resmi dan bukan harga pasar saat ini. Model produksinya adalah **Ridge** pada target `log1p(SalePrice)`, dipilih lewat cross-validation pada skenario 10 fitur.

### 1.2 Versi 5 menit

Gunakan kerangka berikut. Angka yang disebut semuanya ada di repo; rujukan ada di bagian belakang panduan.

| Waktu | Yang disampaikan | Inti yang harus keluar |
| :--- | :--- | :--- |
| 0:00–0:40 | Masalah dan pengguna | Agen/investor butuh estimasi awal yang cepat, konsisten, dan punya rentang ketidakpastian; appraisal manual mahal dan subjektif. |
| 0:40–1:20 | Data dan batasan | Ames, Iowa 2006–2010; 1.460 baris × 81 kolom; hanya 10 fitur UI yang dipakai produksi; hasil tidak berlaku untuk kota lain/zaman sekarang. |
| 1:20–2:10 | Cara kerja model | Split 80/20 lebih dulu (1.168/292); outlier hanya dibuang dari train; target `log1p`; 4 model × 2 skenario; Ridge dipilih dari CV Skenario 2. |
| 2:10–2:50 | Hasil jujur | Test 10 fitur: RMSLE 0,15; MAE 18.063 USD; RMSE 29.256 USD; R² 0,8884. Benchmark fitur penuh lebih baik (RMSLE 0,1259), dan itu dilaporkan terbuka. |
| 2:50–3:30 | Rentang dan faktor | Interval dari residual out-of-fold (OOF), cakupan test 87,67%; `top_factors` memakai `linear_coef` dan skalanya aproksimasi, bukan sebab-akibat. |
| 3:30–4:20 | Sistem | Offline training (`notebooks/` + `src/`) → artefak `joblib` + meta JSON → API stateless FastAPI → frontend Next.js; dua project Vercel. |
| 4:20–5:00 | Kejujuran dan pengembangan | Stub masih ada tetapi bukan produksi; slide/laporan belum ada; live belum diverifikasi ulang; rencana lanjutan adalah validasi temporal, monitoring, dan kalibrasi interval. |

**Narasi 5 menit yang bisa dibaca hampir apa adanya:**

> “Bayangkan seorang agen properti harus menaksir harga rumah. Cara manual membutuhkan data pembanding, pengalaman, dan waktu. Kami membuat prototipe yang menerima 10 input sederhana lalu mengembalikan estimasi harga, rentang, dan faktor utamanya. Datanya berasal dari Ames, Iowa, 2006–2010, sebanyak 1.460 transaksi. Kami sengaja membagi data lebih dulu menjadi data latih dan data uji, lalu semua analisis, pemilihan fitur, dan penghapusan outlier hanya memakai data latih agar tidak bocor ke data uji. Target harga kami ubah dengan `log1p` karena distribusinya sangat miring. Kami membandingkan OLS, Ridge, Lasso, dan Random Forest pada dua skenario: semua fitur sebagai benchmark, dan 10 fitur UI sebagai model produksi. Model dipilih dari cross-validation skenario 10 fitur, bukan dari skor test. Ridge terpilih karena skor CV-nya terbaik di antara model linear dan lebih sederhana daripada Random Forest. Pada test set, model 10 fitur menghasilkan RMSLE 0,15, MAE sekitar 18 ribu USD, dan R² 0,8884. Benchmark semua fitur lebih baik, RMSLE 0,1259, dan kami tidak menyembunyikan itu. Rentang harga dihitung dari residual out-of-fold, dengan cakupan test 87,67 persen. Faktor penentu memakai kontribusi koefisien linear; angkanya aproksimasi dan tidak menjumlah persis ke selisih harga. Sistemnya adalah API FastAPI stateless yang memuat artefak saat startup, dan frontend Next.js yang menampilkan harga, rentang, grafik faktor, serta disclaimer. Yang belum ada adalah slide, laporan akhir, dan bukti live terbaru; itu kami nyatakan terbuka.”

**Jika hanya punya 1 menit dan gugup:** sebut empat hal: *AVM Ames 2006–2010*, *10 fitur*, *Ridge dari CV*, *RMSLE 0,15 dengan rentang 87,67%*.

---

## 2. Masalah bisnis, pengguna, dan mengapa pendekatan ML cocok

### 2.1 Masalah bisnis

Menentukan harga rumah secara manual membutuhkan:

- data pembanding (comparable sales) yang relevan,
- penilaian kondisi fisik,
- pengetahuan tentang lingkungan,
- dan waktu untuk menyusun argumen harga.

Untuk agen dan investor, keputusan awal sering harus cepat: apakah sebuah properti layak dikejar, berapa kisaran tawaran, dan faktor apa yang membuat harganya tinggi/rendah. Tanpa alat bantu, estimasi awal bisa tidak konsisten antar-orang dan antar-waktu. PRD merumuskan tujuan ini sebagai prototipe AVM berbasis web untuk membantu agen dan investor menaksir **rentang harga** secara objektif berdasarkan karakteristik fisik dan lokasi (`PRD.md` Bagian 1).

### 2.2 Pengguna

| Pengguna | Kebutuhan utama | Yang disediakan sistem |
| :--- | :--- | :--- |
| Agen properti | Estimasi awal cepat, rentang negosiasi, faktor yang bisa dijelaskan ke klien | Harga, rentang, `top_factors`, laporan yang bisa disalin |
| Investor | Membandingkan beberapa skenario properti sebelum survei | Form 10 fitur, preset, simpan skenario di browser, grafik faktor |
| Dosen/penguji | Memeriksa apakah metodologi benar dan tidak ada leakage | Notebook, artefak, tes, meta JSON, dokumen keputusan |
| Pengguna umum | Gambaran kasar, bukan appraisal resmi | Disclaimer permanen di UI dan response API |

PRD hanya menyebut agen dan investor sebagai pengguna utama (`PRD.md` Bagian 1). Pengguna lain di tabel adalah audiens pemakaian, bukan klaim riset pengguna.

### 2.3 Mengapa pendekatan ML cocok

Harga rumah tidak ditentukan satu rumus sederhana. Ada banyak fitur yang saling berinteraksi: kualitas material, luas, usia, lokasi, garasi, kamar mandi, dan perapian. Pola “berapa tambahan harga untuk 100 sq ft tambahan di lingkungan tertentu” tidak seragam. ML cocok karena:

1. **Belajar dari data historis**, bukan dari aturan yang ditebak manual.
2. **Bisa diuji out-of-sample**: model dinilai pada rumah yang tidak dipakai saat training.
3. **Bisa menghasilkan interval**, bukan hanya satu angka.
4. **Bisa menjelaskan kontribusi fitur** lewat koefisien/SHAP/ablation.
5. **Bisa dibandingkan secara adil** dengan beberapa algoritma dan dua skenario fitur.

Namun ada batas penting: model ini **linear pada target log** dan hanya memakai 10 fitur. Jadi “ML cocok” bukan berarti “model ini menangkap semua faktor pasar”. Yang benar: ML memberi kerangka yang bisa diukur, diuji, dan diperbaiki; model v1 adalah versi sederhana yang hasilnya dilaporkan apa adanya.

### 2.4 Mengapa bukan sekadar aturan/rumus

Aturan sederhana seperti “harga = luas × harga per sq ft” akan mengabaikan:

- perbedaan lingkungan (`Neighborhood`),
- kualitas material (`OverallQual`, `KitchenQual`),
- usia bangunan (`HouseAge`),
- dan kombinasi fitur.

Kita bisa saja membuat rumus manual, tetapi koefisiennya tetap harus ditentukan. ML menentukan koefisien dari data dan memvalidasinya dengan CV. Yang perlu ditekankan: model final **Ridge** memang model linear, jadi ia bukan “jaringan saraf rumit”. Nilainya ada pada pipeline yang mencegah leakage, pemilihan fitur, evaluasi, interval, dan penyajian yang bisa diaudit.

### 2.5 Definisi sukses versi PRD

Target di `PRD.md` Bagian 7:

| Aspek | Target PRD | Status aktual (lihat §8) |
| :--- | :--- | :--- |
| RMSLE 10 fitur | ≈ 0,15–0,18 | **0,15** (batas bawah target) |
| MAE | ≤ ±12% median harga latih | **18.063 USD**, median latih 165.000 USD → sekitar 10,95% |
| Cakupan rentang | ≥ 80% | **87,67%** pada test |
| API `/predict` | < 2 detik di luar cold start | Ada tes lokal < 2 detik; **angka produksi tidak ada** |
| End-to-end | Frontend memanggil API, menampilkan hasil + grafik + status cold start | Kode ada; **bukti live terbaru tidak diverifikasi** |
| Reprodusibilitas | Notebook bersih, CI hijau | `pytest -q` 217 passed; `check_notebooks.py` 3 notebook lolos |

---

## 3. Data Ames: isi, batasan, dan konsekuensinya

### 3.1 Fakta dataset

| Fakta | Nilai | Bukti |
| :--- | ---: | :--- |
| Dataset mentah | 1.460 baris × 81 kolom | `notebooks/01_eda.ipynb` sel #2; `notebooks/02_preprocessing.ipynb` sel #1 |
| Target | `SalePrice` | `src/config.py` baris 3 |
| Target dilatih | `np.log1p(SalePrice)`, dikembalikan `np.expm1` | `src/evaluation.py`; `notebooks/03_modeling.ipynb` sel #4 |
| Split | 80/20, `random_state=42`, `test_size=0.2` | `src/config.py` baris 5–6; notebook 01 sel #4; notebook 02 sel #3 |
| Train/test sebelum outlier | 1.168 / 292 baris | notebook 01 sel #4; notebook 02 sel #3 |
| Outlier dibuang dari train | 2 baris → train 1.166; test tetap 292 | notebook 03 sel #4 |
| Median `SalePrice` latih | 165.000 USD | notebook 01 sel #6 |
| Skewness `SalePrice` → `log1p` | 1,743 → 0,125 | notebook 01 sel #6 |

### 3.2 Apa isinya

Dataset Ames Housing berisi transaksi rumah di Ames, Iowa, dengan 81 kolom: `Id`, `SalePrice`, dan 79 kolom penjelas. Kolom penjelas mencakup:

- **Ukuran:** `GrLivArea`, `TotalBsmtSF`, `LotArea`, `1stFlrSF`, `GarageArea`, dan lain-lain.
- **Kualitas:** `OverallQual`, `OverallCond`, `ExterQual`, `KitchenQual`, `BsmtQual`, dan lain-lain.
- **Waktu:** `YearBuilt`, `YearRemodAdd`, `MoSold`, `YrSold`.
- **Lokasi:** `Neighborhood`, `Condition1`, `Condition2`.
- **Fasilitas:** `GarageCars`, `FullBath`, `Fireplaces`, `PoolArea`, dan lain-lain.
- **Transaksi:** `SaleType`, `SaleCondition`.

Model produksi hanya memakai 10 fitur UI: `OverallQual`, `GrLivArea`, `TotalBsmtSF`, `YearBuilt`, `Neighborhood`, `GarageCars`, `FullBath`, `LotArea`, `Fireplaces`, `KitchenQual` (`src/config.py` baris 11–127).

### 3.3 `NA` di Ames: dua makna yang berbeda

Ini temuan QA yang sering ditanyakan penguji.

- **`NA` bermakna “fasilitas tidak ada”** — 15 kolom, misalnya `PoolQC`, `MiscFeature`, `Alley`, `Fence`, `FireplaceQu`, `GarageType`, `GarageFinish`, `GarageQual`, `GarageCond`, `GarageYrBlt`, `BsmtQual`, `BsmtCond`, `BsmtExposure`, `BsmtFinType1`, `BsmtFinType2`.
- **Missing murni** — 4 kolom: `LotFrontage`, `MasVnrType`, `MasVnrArea`, `Electrical`.

Masalah besar yang ditemukan Role 2: `pd.read_csv()` default mengubah string sah `"None"` menjadi `NaN`. Di data latih, `MasVnrType` kehilangan **864** nilai `"None"`; setelah pembacaan benar, tersisa **677** kategori `"None"` yang sah dan **6** missing murni. Perbaikannya ada di `src/data.py` dengan `keep_default_na=False, na_values=["NA"]`.

Di pipeline:

- `ui10`: `KitchenQual` diimputasi `most_frequent` lalu ordinal; `Neighborhood` diimputasi `most_frequent` lalu one-hot; numerik diimputasi median.
- `full`: `NA` bermakna kategorikal diisi `"None"`; `GarageYrBlt` diisi 0; missing murni diisi median/modus. Semua imputer di-`fit` pada data latih saja (`src/preprocessing.py`).

**Kalimat aman:** “Kami membedakan `NA` yang berarti fasilitas tidak ada dari data yang benar-benar hilang. Kalau keduanya dicampur, imputer bisa mengisi ‘tidak punya basement’ dengan nilai basement rumah lain.”

### 3.4 Outlier

- Aturan: `GrLivArea > 4000` **dan** `SalePrice < 300000`.
- Hanya **ditandai** di EDA; penghapusan dilakukan Role 4 hanya pada `X_train`/`y_train`.
- Jumlah: **2** dari 1.168 baris latih; `Id` 524 dan 1299.
- Bukti: notebook 01 sel #15 dan #17; `reports/outliers_flagged.csv`; notebook 03 sel #4.

**Mengapa hanya 2?** Karena rumah besar yang harganya wajar (mahal) tidak boleh dibuang. Yang dibuang adalah rumah sangat besar tetapi harganya tidak sebanding dengan ukurannya. Test set tidak disentuh.

### 3.5 Batasan data dan konsekuensinya

| Batasan | Konsekuensi |
| :--- | :--- |
| Data hanya Ames, Iowa | Tidak boleh dipakai untuk kota lain; `Neighborhood` hanya 25 kategori Ames. |
| Periode 2006–2010 | Tidak mencerminkan harga pasar sekarang; inflasi, suku bunga, dan kondisi makro tidak masuk model. |
| Hanya 1.460 baris | Data kecil; model kompleks berisiko overfit; CV dan test split bisa sensitif. |
| Split acak, bukan temporal | Model tidak diuji untuk “prediksi tahun berikutnya”; performa bisa lebih optimistis untuk periode lain. |
| Hanya 10 fitur produksi | Banyak faktor (kondisi atap, renovasi, sekolah, akses jalan) tidak masuk. |
| Tidak ada koordinat/alamat | Lokasi hanya lewat `Neighborhood`, bukan jarak ke pusat kota/sekolah. |
| Kategori terbatas | API menolak kategori di luar daftar (`Literal[...]`); bukan model yang otomatis mengenali kategori baru. |
| Nilai ekstrem terbatas oleh min/max | UI membatasi input pada rentang data; kombinasi ekstrem tetap tidak divalidasi secara khusus. |

### 3.6 Satu kalimat jika ditanya “kenapa Ames?”

“Karena dataset Ames adalah dataset publik yang lengkap untuk pembelajaran, tetapi konsekuensinya model ini hanya prototipe akademik untuk Ames 2006–2010, bukan penilai harga universal.”

---

## 4. Alur end-to-end: dari form di UI sampai harga muncul

### 4.1 Diagram teks

```text
Pengguna membuka halaman
        │
        ▼
frontend/app/page.tsx
  <ServerStatusProvider>
      <SimsApp />
  </ServerStatusProvider>
        │
        ├── ServerStatusProvider segera memanggil GET /health
        │     ├── model_loaded = false → banner "Memuat model ML..." / "Server bangun..."
        │     ├── polling tiap 3 detik, maksimal 20 percobaan (±60 detik)
        │     └── setelah 20 gagal → "Server belum terhubung" + tombol Coba lagi
        │
        ▼
SimsApp (setelah phase = "ready")
  BuildDock + QualitySelector: 10 fitur
        │
        ▼
Validasi klien (frontend/lib/validation.ts)
  - wajib diisi
  - harus angka / bilangan bulat
  - min/max dari features.json
  - kategori harus salah satu opsi
        │
        ├── tidak valid → field error, request TIDAK dikirim
        │
        ▼
usePrediction (debounce 600 ms, AbortController)
  POST /predict  JSON 10 field
        │
        ▼
FastAPI (api/main.py)
  Pydantic PredictRequest
  - Literal untuk kategori
  - int strict + ge/le untuk numerik
  - extra="forbid"
        │
        ├── tidak valid → 422 {"detail": [...]}
        ├── model/meta belum termuat → 503 {"detail": "Model belum siap"}
        │
        ▼
Pipeline (models/model_pipeline_v1.joblib)
  1. AmesColumnSelector: pilih 10 kolom berdasarkan nama
  2. HouseFeatureEngineer:
       TotalSF = GrLivArea + TotalBsmtSF
       HouseAge = 2010 − YearBuilt
       YearBuilt dibuang
  3. ColumnTransformer:
       numerik: imputer median; log1p + scaler hanya untuk model linear
       KitchenQual: ordinal Po < Fa < TA < Gd < Ex
       Neighborhood: one-hot 25 kategori
  4. Ridge memprediksi log1p(SalePrice)
        │
        ▼
src/evaluation.apply_interval
  low  = expm1(pred_log + q_low)
  pred = expm1(pred_log)
  high = expm1(pred_log + q_high)
  q_low = -0.209296..., q_high = 0.192383...
        │
        ▼
src/explainer.explain (linear_coef)
  coef × (x − mean background) → agregasi one-hot → USD
  ambil 5 dengan |impact_usd| terbesar
        │
        ▼
PredictResponse (api/schemas.py)
  predicted_price, price_range, top_factors,
  explanation_method, model_version, disclaimer
  validator: 0 ≤ low ≤ predicted_price ≤ high
        │
        ▼
Frontend
  - HudBar: harga, rentang, harga per sq ft, R²
  - AnalyticsModal: metrik model + FactorChart (hijau naik, merah turun)
  - Toast error 422/503/500
  - Disclaimer permanen
```

### 4.2 Langkah demi langkah

1. **Halaman dibuka.** `frontend/app/page.tsx` merender `ServerStatusProvider` dan `SimsApp`. Halaman utama adalah simulator, bukan `valuation-form.tsx` yang lama dan tidak dipakai (`PRD`/`AGENTS` belum memperbarui ini; lihat AUDIT_FAKTA D12).
2. **Cek kesehatan.** `ServerStatusProvider` memanggil `GET /health`; jika `model_loaded: false`, UI menampilkan status warm-up. Polling 3 detik, maksimal 20 percobaan (`frontend/components/server-status-provider.tsx`).
3. **Input.** `BuildDock` memiliki tab Luas & Struktur, Material & Tahun, Lokasi, Fasilitas; `OverallQual` lewat `QualitySelector`. Nilai awal dari `features.json` (`frontend/lib/validation.ts`).
4. **Validasi klien.** `validateAll()` memeriksa wajib, angka, bilangan bulat, min/max, dan kategori. Jika gagal, prediksi tidak dikirim dan error tampil di field.
5. **Debounce.** `usePrediction` menunggu 600 ms agar input yang berubah cepat tidak membanjiri API; `AbortController` membatalkan request lama.
6. **Request.** `POST /predict` dengan 10 field. `API_URL` dari `NEXT_PUBLIC_API_URL`; fallback `http://localhost:8000` hanya di development (`frontend/lib/api.ts`).
7. **Validasi server.** `PredictRequest` dibangun dari `FEATURES`; field tambahan, tipe salah, nilai di luar batas, atau kategori asing → 422.
8. **Prediksi.** Pipeline menerima `DataFrame` mentah 10 kolom; `TotalSF`/`HouseAge` dibuat; `YearBuilt` dibuang; encoding dan imputasi terjadi di dalam pipeline; Ridge menghasilkan `pred_log`.
9. **Interval.** `apply_interval()` memakai kuantil residual OOF dari meta; hasilnya `low ≤ pred ≤ high`; API membulatkan ke `int` dan meng-clamp sekali lagi agar invarian tetap terjaga.
10. **Faktor.** `explain()` memakai `linear_coef` untuk Ridge; kontribusi satu-hot dijumlahkan kembali ke fitur asal; dikonversi ke USD; diambil 5 teratas.
11. **Response.** `PredictResponse` memvalidasi invarian harga; `top_factors` maksimal 5; `direction` hanya `"up"`/`"down"`.
12. **Tampilan.** `HudBar` menampilkan harga/rentang; `AnalyticsModal` menampilkan metrik, grafik, dan laporan yang bisa disalin; `FactorChart` menampilkan batang hijau/merah; disclaimer selalu ada.

**Teks disclaimer baku:** “Estimasi akademik berbasis data pasar Ames, Iowa (2006–2010). Tidak mencerminkan harga pasar saat ini.” Teks ini muncul di response API (`api/main.py`), UI (`frontend/lib/disclaimer.ts`), dan dokumen bisnis.

### 4.3 Apa yang terjadi saat input salah

| Skenario | Yang terjadi | Bukti |
| :--- | :--- | :--- |
| Field kosong / bukan angka / pecahan untuk `int` | Validasi klien menampilkan pesan di field; request tidak dikirim | `frontend/lib/validation.ts` |
| Nilai di luar min/max | Validasi klien menolak; jika tetap dikirim, API 422 | `frontend/lib/validation.ts`; `api/schemas.py` |
| Kategori di luar daftar | Validasi klien menolak; API 422 karena `Literal[...]` | `api/schemas.py` |
| Field kurang | API 422 | `tests/test_api.py` |
| Field tambahan (mis. `PoolArea`) | API 422 karena `extra="forbid"` | `tests/test_api.py` |
| `YearBuilt > 2010` | API 422; menjaga `HouseAge ≥ 0` | `src/config.py`; `api/schemas.py` |
| Model belum termuat | API 503 `{"detail": "Model belum siap"}` | `api/main.py` |
| Error internal | API 500 `{"detail": "Terjadi kesalahan pada server"}` tanpa stack trace | `api/main.py`; `tests/test_api.py` |

**Catatan penting:** validasi Pydantic terjadi **sebelum** pengecekan model. Jadi input yang salah tetap mendapat 422 walaupun model belum siap; ini didokumentasikan di `tests/test_api.py::test_invalid_input_is_checked_before_model_state`. Jika 422 berasal dari server, `usePrediction` mencoba memetakan detail error ke field terkait (`frontend/lib/use-prediction.ts`).

### 4.4 Apa yang terjadi saat server baru bangun (cold start)

- Vercel dapat “membekukan” fungsi saat idle. Request pertama setelah idle bisa lebih lambat karena runtime dan dependensi dimuat.
- UI sudah mengantisipasi: `GET /health` dipanggil saat halaman dibuka, lalu polling tiap **3 detik**, maksimal **20 percobaan** (sekitar 60 detik).
- Jika server menjawab tetapi model belum termuat, banner berbunyi **“Memuat model ML…”**; jika belum ada jawaban, **“Server bangun (30–60 dtk)…”**.
- Setelah 20 percobaan gagal, phase menjadi `offline` dan muncul **“Server belum terhubung”** + tombol **Coba lagi**.
- Prediksi otomatis baru aktif setelah `phase === "ready"` (`frontend/components/sims/SimsApp.tsx` baris 98–103).
- Angka “30–60 dtk” adalah teks UI, **bukan hasil pengukuran**. Tidak ada benchmark cold start di repo. PRD menargetkan `/predict` < 2 detik **di luar cold start**; angka produksi tidak tersedia.

### 4.5 Stub vs model asli pada alur ini

| Aspek | Model asli (default API) | Stub |
| :--- | :--- | :--- |
| File | `models/model_pipeline_v1.joblib` | `models/model_pipeline_stub.joblib` |
| Algoritma | Ridge | RandomForestRegressor |
| Meta | `models/model_meta_v1.json` | `models/model_meta_stub.json` |
| `explanation_method` di meta | `linear_coef` | `placeholder` (stale) |
| Metode runtime (`detect_method`) | `linear_coef` | `shap_tree` |
| Metrik | RMSLE 0,15; MAE 18.063; RMSE 29.256; R² 0,8884 | Semua 0,0 |
| Dipakai default API | **Ya** | Tidak; hanya untuk tes |

`api/main.py` sengaja menentukan metode dari model yang benar-benar dimuat, bukan dari meta. Ini mencegah response stub mengklaim `placeholder` padahal runtime menjalankan SHAP. Namun metadata stub tetap **stale** dan tidak boleh dipakai sebagai hasil evaluasi.

### 4.6 Jalur gagal yang perlu bisa dijelaskan

1. **`explain()` gagal pada model tanpa background** → API memakai placeholder bentuk sama. Untuk model v1, background ada; jadi jalur ini bukan jalur normal.
2. **`explain()` gagal pada model dengan background** → `top_factors` dikosongkan, bukan diisi angka palsu.
3. **Model gagal dimuat** → server tetap hidup; `/health` 200 dengan `model_loaded: false`; `/predict` 503.
4. **Versi library berbeda** → startup hanya mencatat warning, tidak menggagalkan server (`_warn_on_version_mismatch`).
5. **CORS salah** → browser memblokir; API tetap 200 untuk origin yang diizinkan, dan `allow_origins=["*"]` tidak dipakai di produksi.
6. **`NEXT_PUBLIC_API_URL` kosong di produksi** → frontend tidak mengirim request dan menampilkan “API belum dikonfigurasi”; fallback `localhost` hanya aktif di development (`frontend/lib/api.ts`).

---

## 5. Per Role: apa yang dikerjakan, artefaknya, dan 5 hal yang wajib bisa dijelaskan

> **Cara membaca bagian ini.** “Pemilik” mengikuti `AGENTS.md`; “bukti aktual” mengikuti git/PR di `docs/AUDIT_FAKTA.md`. Beberapa file dikerjakan lintas role (mis. `src/data.py` ditambahkan `kaniaa-kr`), dan itu dicatat jujur.

### 5.1 Role 1 — Project Lead & Business Strategist

**Yang dikerjakan**

- Bootstrap repo: `PRD.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`.
- Mengunci 10 fitur UI bersama Role 3 berdasarkan `reports/feature_candidates.csv`.
- Menyusun `docs/LOG_KEPUTUSAN.md` (ADR) dan `docs/REKOMENDASI_BISNIS.md`.
- Menginterpretasikan faktor model menjadi rekomendasi bisnis dan memastikan disclaimer.

**File/artefak**

`PRD.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `docs/LOG_KEPUTUSAN.md`, `docs/REKOMENDASI_BISNIS.md`; keputusan fitur berujung di `src/config.py` (ditulis Role 3).

**Fungsi bagi sistem**

Menjaga ruang lingkup, definisi sukses, kontrak produk, dan narasi bisnis. Tanpa Role 1, tim bisa punya model yang benar secara teknis tetapi tidak menjawab masalah atau tidak punya disclaimer.

**Bergantung pada**

- Role 2: `reports/feature_candidates.csv` dan ranking importance.
- Role 3: realisasi daftar fitur di `src/config.py`.
- Role 4/5: angka evaluasi dan status deployment untuk materi bisnis.

**5 hal yang wajib bisa dijelaskan**

1. **Masalah dan pengguna:** agen/investor butuh estimasi awal berupa rentang, bukan appraisal resmi; disclaimer Ames 2006–2010 wajib.
2. **10 fitur dan lima kriteria PRD:** importance, mudah diisi, tidak redundan, bukan fitur transaksi, ada fitur lokasi (`PRD.md` Bagian 3).
3. **Kejujuran alasan fitur:** alasan historis pemilihan 10 fitur **tidak terdokumentasi**; `docs/LOG_KEPUTUSAN.md` D-01 adalah pembenaran retrospektif, bukan catatan rapat.
4. **Rekomendasi bisnis:** lima skenario di `docs/REKOMENDASI_BISNIS.md` adalah ilustrasi, bukan rumah nyata; `impact_usd` bukan sebab-akibat.
5. **Yang belum ada:** slide dan laporan akhir **TIDAK DITEMUKAN**; jangan mengklaim sudah ada.

**Kalimat aman:** “Saya yang menjaga definisi masalah dan batas cakupan. Angka teknisnya dari Role 4; keputusan fitur saya kunci bersama Role 3, dan alasannya saya tulis terbuka sebagai rekonstruksi, bukan catatan rapat.”

---

### 5.2 Role 2 — Data Analyst: EDA & QA

**Yang dikerjakan**

- EDA dengan split lebih dulu, hanya data latih.
- Audit `NA` bermakna vs missing murni; menemukan masalah `MasVnrType` 864 nilai `"None"` hilang karena default pandas.
- Menandai 2 outlier (`Id` 524, 1299).
- Menghasilkan ranking fitur dan `reports/feature_candidates.csv`.
- Menulis tes skema dan tes API (tes API bersama Role 5); membangun `FactorChart`.

**File/artefak**

`notebooks/01_eda.ipynb`; `reports/feature_candidates.csv`; `reports/na_mapping.csv`; `reports/outliers_flagged.csv`; `reports/figures/01..04_*.png` (4 grafik 300 DPI); `tests/test_schema_sync.py`; `tests/test_api.py`; `frontend/components/FactorChart.tsx`.

**Fungsi bagi sistem**

Memastikan data dan kualitasnya dapat dipercaya sebelum dipakai; menyediakan bahan keputusan fitur; menjaga kontrak schema/API lewat tes; menyediakan visual faktor di UI.

**Bergantung pada**

- `data/raw/train.csv` (Role 2 sendiri yang menambahkan).
- Kriteria fitur dari Role 1.
- `src/config.py` dan `api/schemas.py` untuk tes sinkronisasi.

**5 hal yang wajib bisa dijelaskan**

1. **Split dulu, baru EDA:** 1.168/292; seluruh analisis, ranking, dan outlier hanya data latih; test tidak disentuh.
2. **Dua makna `NA`:** 15 kolom bermakna “tidak ada”, 4 kolom missing murni; default pandas menghilangkan 864 `"None"` di `MasVnrType`, diperbaiki `keep_default_na=False, na_values=["NA"]`.
3. **Outlier:** aturan `GrLivArea > 4000` dan `SalePrice < 300000`; 2 baris; hanya dihapus dari train, bukan test.
4. **Ranking fitur:** 10 fitur terpilih menempati peringkat 1, 2, 3, 4, 7, 9, 11, 12, 15, 17; enam fitur lebih tinggi ditolak karena redundan; `SaleType`/`SaleCondition`/`MoSold`/`YrSold` dikecualikan.
5. **QA dan kontrak:** `test_schema_sync.py` memastikan `FEATURES` == `schemas.py` == `features.json`; `test_api.py` menguji 200/422/503/500, CORS, invarian harga; `FactorChart` hijau naik/merah turun.

**Catatan kejujuran:** header notebook 01 menulis “Role 2 · Awa”; nama “Awa” tidak muncul di `git shortlog`, jadi tidak bisa diverifikasi dari commit (AUDIT_FAKTA D22). Jangan memakai nama itu sebagai klaim kontribusi tanpa bukti.

**Kalimat aman:** “Saya memastikan data dibaca dengan benar dan dianalisis hanya pada data latih. Temuan paling penting adalah `"None"` bukan `NaN`, dan outlier hanya ditandai, bukan dibuang dari test.”

---

### 5.3 Role 3 — Data Engineer: Preprocessing & Feature Engineering

**Yang dikerjakan**

- Menulis `src/config.py` sebagai sumber kebenaran 10 fitur.
- Menulis loader Ames yang benar (`src/data.py`; realisasi file ditambahkan lintas role lewat PR #33 — lihat §5.7).
- Menulis `HouseFeatureEngineer` (`src/features.py`) dan `build_preprocessor()` (`src/preprocessing.py`).
- Menulis `scripts/export_config.py` dan `tests/test_preprocessing.py`.
- Mendemonstrasikan pipeline `ui10` dan `full` di notebook 02.

**File/artefak**

`src/config.py`; `src/data.py`; `src/features.py`; `src/preprocessing.py`; `scripts/export_config.py`; `frontend/public/features.json`; `tests/test_preprocessing.py`; `notebooks/02_preprocessing.ipynb`.

**Fungsi bagi sistem**

Menjembatani data mentah dan model: memilih kolom, membuat fitur turunan, imputasi, encoding, scaling, dan memastikan transformasi yang sama dipakai saat training dan inference. Config yang sama menurunkan schema API dan form frontend.

**Bergantung pada**

- Role 1: keputusan 10 fitur.
- Role 2: `reports/na_mapping.csv` dan temuan `MasVnrType`.
- Role 4/5: pemakaian pipeline dan schema.

**5 hal yang wajib bisa dijelaskan**

1. **Satu sumber kebenaran:** nama, tipe, min/max, kategori, label hanya di `src/config.py`; `api/schemas.py` dan `features.json` diturunkan dari sana, tidak ditulis ulang.
2. **Loader yang benar:** `keep_default_na=False, na_values=["NA"]` agar `"None"` tetap kategori sah; ini mencegah imputasi salah.
3. **Fitur turunan:** `TotalSF = GrLivArea + TotalBsmtSF`; `HouseAge = 2010 − YearBuilt`; `YearBuilt` dibuang setelah `HouseAge` dibuat untuk menghindari kolinearitas sempurna.
4. **Dua skenario:** `ui10` → 35 kolom setelah encoding; `full` → 261 kolom (`notebooks/02_preprocessing.ipynb` sel #5/#7); `for_linear=True` mengaktifkan `log1p` pada fitur miring dan `StandardScaler`; Random Forest memakai `for_linear=False`.
5. **Anti-leakage di pipeline:** semua imputer/encoder/scaler ada di dalam `Pipeline` dan hanya di-`fit` pada data latih; kategori tak dikenal memakai `handle_unknown="ignore"`/`use_encoded_value`, tetapi API tetap menolak kategori di luar daftar lewat `Literal`.

**Kalimat aman:** “Saya yang membuat pipeline-nya. Kuncinya: daftar fitur hanya di config, `"None"` jangan dianggap `NaN`, dan semua transformasi belajar dari data latih saja.”

---

### 5.4 Role 4 — ML Modeler & Evaluator

**Yang dikerjakan**

- Membuat stub Minggu 1 (`scripts/make_stub.py`, artefak stub).
- Membandingkan OLS, Ridge, Lasso, Random Forest pada dua skenario dengan K-Fold CV.
- Memilih model dari CV Skenario 2, mengevaluasi test sekali.
- Menghitung interval OOF, explainer, mengekspor artefak v1 + meta JSON (`compress=3`, guard ukuran < 25 MB).
- Menulis tes artefak/evaluasi/explainer; tersedia `scripts/reproduce_results.py` untuk verifikasi ulang (file ditambahkan lintas role lewat PR #34 — lihat §5.7).

**File/artefak**

`notebooks/03_modeling.ipynb`; `src/evaluation.py`; `src/explainer.py`; `models/model_pipeline_v1.joblib`; `models/model_meta_v1.json`; `models/model_pipeline_stub.joblib`; `models/model_meta_stub.json`; `tests/test_artifact.py`; `tests/test_evaluation.py`; `tests/test_explainer.py`; `scripts/reproduce_results.py`.

**Fungsi bagi sistem**

Menghasilkan model dan metadata yang dipakai API: prediksi log, interval, metrik, metode penjelasan, versi library. Tanpa artefak yang konsisten, API tidak bisa jalan.

**Bergantung pada**

- Role 2: outlier dan ranking fitur.
- Role 3: `build_preprocessor`, config, loader.
- Role 1: 10 fitur final.
- Role 5: pemuatan artefak dan kontrak meta.

**5 hal yang wajib bisa dijelaskan**

1. **4 model × 2 skenario:** OLS, Ridge, Lasso, Random Forest; Skenario 1 semua fitur (benchmark), Skenario 2 10 fitur (produksi); `KFold(5, shuffle=True, random_state=42)`.
2. **Seleksi dari CV, bukan test:** ambil model Skenario 2 dengan RMSLE CV dalam 1% terbaik; model linear `complexity=1`, Random Forest `complexity=2`; Ridge terpilih (`0,134129`) sebelum test dievaluasi.
3. **Hasil test jujur:** Ridge 10 fitur RMSLE 0,15; MAE 18.063; RMSE 29.256; R² 0,8884. Benchmark Lasso semua fitur RMSLE 0,1259; MAE 14.088; RMSE 22.123; R² 0,9362. Model 10 fitur memang lebih lemah.
4. **Interval OOF:** residual dari `cross_val_predict` pada data latih, persentil 5/95, `q_low=-0,209296...`, `q_high=0,192383...`; cakupan test 87,67%; bukan residual in-sample.
5. **Explainer:** Ridge memakai `linear_coef` (`coef × (x − mean)`), one-hot dijumlahkan kembali ke fitur asal, dikonversi USD; hasil aproksimasi, tidak menjumlah persis, bukan sebab-akibat.

**Kalimat aman:** “Saya memilih model dari CV skenario 10 fitur, lalu menguji sekali di test. Saya juga melaporkan bahwa benchmark semua fitur lebih baik; itu konsekuensi dari pilihan 10 fitur yang mudah diisi.”

---

### 5.5 Role 5 — MLOps & Full-Stack Developer

**Yang dikerjakan**

- API FastAPI: lifespan load artefak, `/health`, `/model-info`, `/predict`, CORS, error 422/503/500.
- Schema Pydantic yang dibangun dari `src/config.py`.
- Frontend Next.js: simulator, form, hasil, grafik, disclaimer, health polling.
- CI, Docker alternatif, konfigurasi Vercel dua project, `.env.example`.
- `scripts/check_notebooks.py`, `.mailmap` (PR #40 masih open).

**File/artefak**

`api/main.py`; `api/schemas.py`; `frontend/app/*`; `frontend/components/*`; `frontend/lib/*`; `.github/workflows/ci.yml`; `Dockerfile`; `vercel.json`; `frontend/vercel.json`; `pyproject.toml`; `DEPLOY.md`; `README.md`.

**Fungsi bagi sistem**

Mengubah artefak offline menjadi layanan yang bisa dipakai pengguna, menjaga kontrak API, menampilkan hasil yang bisa dipahami, dan menyediakan jalur deploy/CI.

**Bergantung pada**

- Role 3: `features.json` dan config.
- Role 4: artefak + meta.
- Role 2: tes API/skema dan `FactorChart`.
- Role 1: disclaimer dan narasi produk.

**5 hal yang wajib bisa dijelaskan**

1. **API stateless + lifespan:** model/meta dimuat sekali saat startup; `MODEL_PATH`/`META_PATH` dari env; jika gagal, server tetap hidup dan `/predict` 503; `detect_method()` melaporkan metode dari model yang benar-benar dimuat; meta mencatat versi library dan startup hanya memberi warning jika versi runtime berbeda.
2. **Validasi kontrak:** `PredictRequest` dibangun dari `FEATURES`; kategori `Literal`, numerik `strict=True` + `ge/le`, `extra="forbid"`; response memvalidasi `0 ≤ low ≤ price ≤ high` dan `top_factors ≤ 5`.
3. **Frontend:** form 10 fitur dari `features.json`, validasi klien, debounce 600 ms, `AbortController`, health polling 3 detik × 20, banner cold start, `HudBar`, `AnalyticsModal`, `FactorChart`, disclaimer permanen.
4. **CI dan kualitas:** CI menjalankan `check_notebooks.py`, `pytest`, tes artefak v1 jika ada, serta frontend typecheck/lint/build; hasil lokal `pytest -q` = 217 passed; `check_notebooks.py` = 3 notebook lolos.
5. **Deployment:** dua project Vercel (backend root `./`, frontend root `frontend/`); `shap` dikeluarkan dari `pyproject.toml` Vercel karena batas 225 MB; cold start dan klaim live yang belum diverifikasi harus disebut jujur.

**Kalimat aman:** “Saya menyambungkan artefak ke API dan UI. Saya juga menjaga agar input invalid ditolak 422, model belum siap 503, dan error internal tidak membocorkan stack trace. Deployment aktual dua project Vercel, bukan Hugging Face.”

---

### 5.6 Rantai ketergantungan antar-Role

```text
Role 2: data + EDA + NA mapping + outlier + ranking
    │
    ├──► Role 1: pilih 10 fitur + rekomendasi bisnis
    │        │
    │        ▼
    ├──► Role 3: config + pipeline + features.json
    │        │
    │        ▼
    └──► Role 4: CV + model + meta + explainer
             │
             ▼
          Role 5: API + frontend + CI + deploy
```

- Role 1 tidak bisa memilih fitur tanpa ranking Role 2.
- Role 3 tidak bisa menulis pipeline tanpa keputusan fitur Role 1 dan NA mapping Role 2.
- Role 4 tidak bisa melatih tanpa pipeline Role 3 dan outlier Role 2.
- Role 5 tidak bisa menyajikan tanpa artefak Role 4 dan config Role 3.
- Role 2 juga memakai `src/config.py`/`api/schemas.py` untuk tes sinkronisasi, jadi ada ketergantungan dua arah yang wajar.

### 5.7 Catatan kepemilikan yang harus jujur

- `src/data.py` ditambahkan `kaniaa-kr` (Role 5) lewat PR #33, bukan Role 3; PR menyebut Role 3 dan disetujui.
- `scripts/reproduce_results.py` ditambahkan lewat PR #34 (`kaniaa-kr`) untuk memverifikasi ulang hasil Role 4; tidak tercantum di peta `AGENTS.md`.
- `PRD.md` diperbarui `kaniaa-kr` (Role 1 & 5) lewat PR #35.
- `FactorChart` dibuat Role 2, diperbaiki Role 5 lewat PR #20.
- `.mailmap` dibuat di PR #40 dan **belum merged** saat audit; tanpa `.mailmap`, identitas commit terpecah.
- Alasan historis pemilihan 10 fitur, Vercel, dan tidak dikerjakannya Supabase **tidak terdokumentasi**; `docs/LOG_KEPUTUSAN.md` adalah rekonstruksi.

**Kalimat aman jika ditanya “siapa mengerjakan apa?”:** “Pemilik resmi ada di `AGENTS.md`; bukti commit/PR ada di `docs/AUDIT_FAKTA.md`. Ada beberapa perbaikan lintas role yang kami catat terbuka, bukan kami klaim sebagai satu orang.”

---

## 6. Konsep ML yang harus dipahami semua

Bagian ini ditulis sederhana, dengan contoh dari proyek ini. Jika penguji bertanya “jelaskan konsep ini”, jawab dulu intinya, lalu sebut contohnya.

### 6.1 Transformasi `log1p` dan RMSLE

**Inti.** Harga rumah punya ekor panjang ke kanan: sedikit rumah sangat mahal membuat distribusi miring. `log1p(x) = log(1+x)` memperkecil jarak angka besar dan membuat distribusi lebih simetris. Model dilatih pada `log1p(SalePrice)`, lalu hasilnya dikembalikan dengan `expm1`.

**Di proyek ini.** Skewness `SalePrice` turun dari **1,743** menjadi **0,125** setelah `log1p` (notebook 01 sel #6). RMSLE adalah RMSE pada skala log; jadi RMSLE 0,15 berarti error model diukur pada skala log yang sudah dikembalikan. Ini bukan “akurasi 85%”, dan bukan persentase harga yang sederhana.

**Jangan salah bilang:** “RMSLE 0,15 berarti harga selalu salah 15%.” Bukan. RMSLE adalah metrik log; error per rumah bisa berbeda, dan MAE/RMSE USD memberi gambaran lain.

### 6.2 Data leakage

**Inti.** Leakage terjadi kalau informasi dari data uji masuk ke proses training. Contoh: menghitung median imputasi dari seluruh data (termasuk test), memilih fitur setelah melihat test, atau menyetel interval dari test.

**Di proyek ini.**

- Split dilakukan **di awal**: 1.168 train / 292 test (notebook 01 sel #4; notebook 02 sel #3).
- Imputer/encoder/scaler hanya di-`fit` pada train di dalam pipeline.
- Outlier hanya dibuang dari train; test tetap 292 (notebook 03 sel #4).
- Ranking fitur hanya dari train.
- Model dipilih dari CV Skenario 2; test dievaluasi **sekali**.
- Interval memakai residual OOF data latih, bukan residual in-sample dan bukan test.

**Jangan salah bilang:** “Kami sudah split jadi tidak mungkin leakage.” Split saja tidak cukup; semua `fit` transformasi dan keputusan harus tetap di train.

### 6.3 Cross-validation (CV)

**Inti.** Data latih dibagi menjadi beberapa lipatan. Model dilatih pada sebagian lipatan dan diuji pada lipatan sisanya, bergiliran. Hasilnya rata-rata performa yang lebih stabil daripada satu split kecil.

**Di proyek ini.** `KFold(n_splits=5, shuffle=True, random_state=42)`; `GridSearchCV` memakai `scoring="neg_root_mean_squared_error"` (notebook 03 sel #6). Empat model × dua skenario diuji. CV Skenario 2:

| Model | RMSLE CV |
| :--- | ---: |
| Ridge | **0,134129** |
| Lasso | 0,134279 |
| OLS | 0,134313 |
| Random Forest | 0,141980 |

**Jangan salah bilang:** “CV 0,134 berarti test pasti 0,134.” Tidak. Test set berbeda dan hanya dipakai sekali; hasil test Ridge adalah 0,149996.

### 6.4 One-hot vs ordinal encoding

**Inti.**

- **One-hot** membuat satu kolom biner per kategori. Cocok untuk kategori **tanpa urutan**.
- **Ordinal** memberi angka berurutan. Cocok untuk kategori **bertingkat** seperti kualitas.

**Di proyek ini.**

- `Neighborhood` (25 kategori, tanpa urutan) → `OneHotEncoder(handle_unknown="ignore")`.
- `KitchenQual` (`Fa < TA < Gd < Ex`) → `OrdinalEncoder` dengan urutan `["Po", "Fa", "TA", "Gd", "Ex"]`.
- Di skenario `full`, kualitas memakai `None < Po < Fa < TA < Gd < Ex`.

**Mengapa tidak one-hot untuk kualitas?** Karena urutan “Fa lebih baik dari Po” akan hilang; model harus mempelajari urutan dari data, padahal urutan itu sudah diketahui. **Mengapa tidak ordinal untuk `Neighborhood`?** Karena tidak ada urutan alami antara `CollgCr` dan `NridgHt`; memberi angka 1–25 akan menciptakan hubungan palsu.

### 6.5 Regularisasi (Ridge/Lasso) vs Random Forest

**Inti.**

- **OLS** meminimalkan error tanpa penalti; koefisien bisa besar dan tidak stabil.
- **Ridge** menambahkan penalti L2: koefisien mengecil, tetapi tidak nol. Membantu kolinearitas.
- **Lasso** menambahkan penalti L1: sebagian koefisien bisa menjadi nol, jadi bisa memilih fitur.
- **Random Forest** menggabungkan banyak pohon keputusan; bisa menangkap interaksi non-linear, tetapi lebih kompleks, lebih sulit dijelaskan, dan butuh data cukup.

**Di proyek ini.**

- Skenario 2: Ridge 0,134129; Lasso 0,134279; OLS 0,134313; Random Forest 0,141980. Ridge menang tipis.
- Skenario 1: Lasso 0,109043; Ridge 0,109151; OLS 0,129179; Random Forest 0,131527. Lasso menang tipis.
- Ridge dipilih karena berada dalam 1% skor terbaik dan lebih sederhana daripada Random Forest. Ini bukan klaim “Ridge selalu lebih baik”.

**Jangan salah bilang:** “Random Forest lebih buruk, jadi tidak berguna.” Yang benar: pada data dan fitur ini, Random Forest kalah tipis dari model linear; bisa berbeda di dataset lain.

### 6.6 Overfitting

**Inti.** Overfitting terjadi kalau model terlalu menghafal data latih sehingga bagus di train tetapi buruk di data baru. Tanda: error train jauh lebih kecil dari error CV/test; model terlalu kompleks; fitur terlalu banyak untuk data kecil.

**Di proyek ini.**

- Data latih hanya 1.166 baris setelah outlier.
- Random Forest dibatasi `n_estimators=100`, `max_depth` maksimal 12, `min_samples_leaf` 1/3/5.
- Model dipilih dari CV, bukan train.
- Interval memakai residual OOF agar tidak terlalu optimistis; residual in-sample akan membuat interval terlalu sempit.

**Jangan salah bilang:** “CV 0,134 dan test 0,15 berarti overfit berat.” Belum tentu; selisih ~0,016 bisa berasal dari variasi test set dan optimisme pemilihan hyperparameter. Yang bisa dikatakan: “Ada gap, dan kami tidak menyembunyikannya.”

### 6.7 Interval prediksi out-of-fold (OOF)

**Inti.** Untuk tahu seberapa meleset model, kita perlu prediksi pada data yang tidak dipakai melatih model tersebut. `cross_val_predict` menghasilkan prediksi OOF: setiap baris latih diprediksi oleh model yang tidak melihat baris itu. Residual OOF `y − ŷ` lalu diambil persentil ke-5 dan ke-95.

**Di proyek ini.** `q_low = -0,20929642722291097`, `q_high = 0,19238363046831042` (skala log). Saat inference:

```text
low  = expm1(pred_log + q_low)
high = expm1(pred_log + q_high)
```

Cakupan test = **87,67%**, target ≥ 80%, nominal 90%. Interval ini **global**: satu margin untuk semua rumah, bukan interval yang menyesuaikan ketidakpastian per rumah.

**Jangan salah bilang:** “Interval 90% berarti 90% pasti benar.” Yang benar: “Pada test set, 87,67% harga aktual masuk interval; nominal desainnya 90%, dan ini bukan jaminan per rumah.”

### 6.8 SHAP dan `linear_coef`

**Inti.** SHAP menjelaskan prediksi dengan membagi kontribusi tiap fitur. Untuk model pohon, `shap.TreeExplainer` menghitung kontribusi per fitur. Untuk model linear, kontribusi dapat dihitung dari `coef × (x − rata-rata background)`, yang secara praktis mirip dekomposisi linear.

**Di proyek ini.**

- Model v1 Ridge → `linear_coef`.
- `src/explainer.py` mengalikan koefisien dengan selisih nilai input terhadap rata-rata background, menjumlahkan kolom one-hot kembali ke fitur asal, lalu mengonversi ke USD:
  `impact_usd = round(expm1(base + contrib) − expm1(base))`.
- Ambil 5 faktor dengan `|impact_usd|` terbesar.
- Stub Random Forest → `shap_tree`; `shap` diimpor lambat dan tidak ada di `pyproject.toml` Vercel.

**Jangan salah bilang:** “OverallQual menaikkan harga 24.000 USD, jadi kalau kualitas naik satu poin harga pasti naik 24.000.” Yang benar: “Kontribusi model untuk input ini sekitar 24.000 USD relatif terhadap background; ini aproksimasi, bukan sebab-akibat, dan tidak menjumlah persis ke selisih harga.”

### 6.9 Mengapa hanya 10 fitur

**Inti.** Fitur lebih banyak biasanya menaikkan akurasi, tetapi juga menaikkan biaya input, risiko missing, dan kompleksitas. Untuk produk yang dipakai agen, form harus bisa diisi cepat.

**Di proyek ini.**

- 10 fitur dipilih dengan lima kriteria PRD: importance, mudah diisi, tidak redundan, bukan transaksi, ada lokasi.
- Hasilnya: 10 fitur + `TotalSF`/`HouseAge` → 35 kolom setelah encoding.
- Konsekuensi: RMSLE 0,15 vs benchmark 0,1259; model 10 fitur lebih lemah, tetapi inputnya jauh lebih sedikit.
- Alasan historis pemilihan **tidak terdokumentasi**; `docs/LOG_KEPUTUSAN.md` D-01 adalah pembenaran retrospektif.

**Jangan salah bilang:** “10 fitur adalah fitur terbaik secara absolut.” Yang benar: “10 fitur adalah kompromi produk; secara akurasi, benchmark semua fitur lebih baik.”

### 6.10 Ringkasan konsep dalam satu tabel

| Konsep | Pertanyaan penguji | Jawaban singkat proyek ini |
| :--- | :--- | :--- |
| `log1p` | Kenapa target di-log? | Harga miring (skew 1,743 → 0,125); error relatif lebih stabil. |
| RMSLE | Apa arti 0,15? | RMSE pada skala log; bukan persentase sederhana. |
| Leakage | Di mana dicegah? | Split awal, imputer fit train, outlier train, ranking train, test sekali. |
| CV | Berapa lipatan? | 5-fold, `random_state=42`, `GridSearchCV`. |
| One-hot | Untuk fitur apa? | `Neighborhood` (25 kategori tanpa urutan). |
| Ordinal | Untuk fitur apa? | `KitchenQual` dan kualitas lain (`Po < Fa < TA < Gd < Ex`). |
| Ridge | Kenapa dipilih? | CV S2 0,134129, dalam 1% terbaik, lebih sederhana dari RF. |
| Overfitting | Apa buktinya? | CV 0,1341 vs test 0,15; gap dilaporkan, bukan disembunyikan. |
| OOF | Kenapa bukan in-sample? | In-sample terlalu optimistis; OOF jujur. |
| SHAP/linear | Metode produksi? | Ridge → `linear_coef`; stub RF → `shap_tree`. |
| 10 fitur | Kenapa tidak semua? | Kompromi usability; akurasi benchmark lebih tinggi. |

---

## 7. Keputusan desain dan trade-off beserta alasannya

### 7.1 Tabel keputusan

| Keputusan | Yang dipilih | Alasan yang dapat dibuktikan | Trade-off |
| :--- | :--- | :--- | :--- |
| Arsitektur | Offline training + API stateless + frontend terpisah | PRD Bagian 2; artefak `joblib` + meta; API tidak menyimpan state | Perlu dua deployment, dua set env, dan sinkronisasi versi |
| Fitur | 10 fitur UI + `TotalSF`/`HouseAge` | Mudah diisi, tidak transaksi, ada lokasi; `src/config.py` | Akurasi lebih rendah dari benchmark (0,15 vs 0,1259) |
| Model | Ridge | CV S2 terbaik di antara model linear; aturan 1% + complexity | Tidak menangkap interaksi non-linear seperti RF |
| Target | `log1p(SalePrice)` | Distribusi miring; skew turun drastis | Interpretasi metrik dan interval harus di skala log |
| Interval | Kuantil residual OOF 5–95 | Menghindari residual in-sample; cakupan 87,67% | Global, tidak kondisional per rumah |
| Explainer | `linear_coef` untuk Ridge | Model linear; `shap` berat untuk Vercel | Aproksimasi linear, bukan causal |
| Deploy | Dua project Vercel | `vercel.json`, `frontend/vercel.json`, `DEPLOY.md` | Batas 225 MB, cold start, `shap` tidak di produksi |
| Supabase | Tidak dikerjakan | PRD Bagian 12 butir 4; tidak ada kode | Tidak ada log prediksi/monitoring |
| Review PR | 0 approval wajib, CI `test` hijau | `AGENTS.md` v1.3; ruleset aktual | Review manusia tidak ditegakkan sistem |

### 7.2 Trade-off yang paling sering ditanya

**“Kenapa tidak memakai semua fitur saja?”**
Karena form produk harus bisa diisi agen dengan cepat, dan banyak fitur Ames tidak tersedia saat survei awal (mis. detail basement, kualitas cerobong). Benchmark semua fitur tetap dihitung sebagai batas atas, bukan model produksi. Hasilnya jujur: 0,1259 vs 0,15.

**“Kenapa Ridge, bukan Random Forest?”**
Karena pada CV Skenario 2, Ridge 0,134129; RF 0,141980. Ridge juga lebih sederhana, artefaknya kecil (6.614 byte), dan penjelasannya memakai koefisien tanpa SHAP. Ini keputusan berbasis CV, bukan test.

**“Kenapa tidak memakai model non-linear yang lebih canggih?”**
Bisa jadi pengembangan lanjutan, tetapi data latih hanya 1.166 baris. Model kompleks berisiko overfit dan sulit dijelaskan. RF sudah dicoba dan kalah pada CV; model lain (gradient boosting, dll.) tidak diuji di repo ini, jadi tidak boleh diklaim.

**“Kenapa `HouseAge` memakai 2010, bukan tahun sekarang?”**
Karena data berhenti di 2010. Kalau memakai tahun sekarang, `HouseAge` akan bergeser dan tidak konsisten dengan training. `REF_YEAR = 2010` ada di `src/config.py`.

**“Kenapa split acak, bukan split waktu?”**
Karena mengikuti protokol praktikum/PRD (`random_state=42`, `test_size=0.2`). Konsekuensinya, model belum diuji untuk prediksi tahun berikutnya. Ini keterbatasan yang harus disebut, bukan disembunyikan.

**“Kenapa `shap` tidak ada di produksi?”**
Karena `pyproject.toml` Vercel mengeluarkan `shap` (dan `numba`/`llvmlite`) agar tidak melewati batas fungsi 225 MB. Model produksi Ridge tidak membutuhkannya; `requirements.txt` tetap memuat `shap` untuk Colab/CI. Jika model diganti ke pohon, batas ini harus diuji ulang.

**“Kenapa stub masih ada?”**
Stub dipakai untuk pengembangan paralel dan tes API sebelum model asli siap. Default API sekarang menunjuk model v1, bukan stub. Meta stub masih menulis `placeholder`, tetapi runtime melaporkan metode yang benar-benar dipakai (`shap_tree` untuk stub). Jangan menampilkan stub sebagai model produksi.

**“Kenapa tidak ada Supabase?”**
PRD menempatkannya sebagai bonus opsional; repo tidak memuat kode/integrasi. Alasan historis tidak terdokumentasi. Konsekuensinya tidak ada log prediksi, dan itu keterbatasan.

**“Kenapa dua project Vercel?”**
Repo membuktikan konfigurasi dua project (backend root `./`, frontend root `frontend/`), tetapi alasan historis memilih Vercel dibanding HF Spaces/Render **tidak terdokumentasi** (`PRD.md` Bagian 12 butir 1; `docs/LOG_KEPUTUSAN.md` D-03). Yang bisa dijelaskan: pemisahan root membuat backend hanya membawa `api/`, `src/`, `models/`, dan frontend hanya `app/`, `components/`, `public/`.

---

## 8. Hasil dan cara menafsirkannya secara jujur

### 8.1 Hasil cross-validation (RMSLE)

| Skenario | Model | RMSLE CV | Hyperparameter terbaik |
| :---: | :--- | ---: | :--- |
| 1 (full) | OLS | 0,129179 | — |
| 1 (full) | Ridge | 0,109151 | `alpha = 31,622776601683793` |
| 1 (full) | Lasso | **0,109043** | `alpha = 0,0007196856730011522` |
| 1 (full) | Random Forest | 0,131527 | `max_depth=12`, `max_features=0.5`, `min_samples_leaf=1` |
| 2 (ui10) | OLS | 0,134313 | — |
| 2 (ui10) | Ridge | **0,134129** | `alpha = 3,1622776601683795` |
| 2 (ui10) | Lasso | 0,134279 | `alpha = 0,0001` |
| 2 (ui10) | Random Forest | 0,141980 | `max_depth=12`, `max_features=0.5`, `min_samples_leaf=1` |

Bukti: `notebooks/03_modeling.ipynb` sel #6 (output), `models/model_meta_v1.json` `selected_models`.

**Cara membaca:** semakin kecil RMSLE, semakin baik. Ridge unggul tipis di Skenario 2; Lasso unggul tipis di Skenario 1. Perbedaan Ridge vs Lasso vs OLS di Skenario 2 sangat kecil (0,134129 vs 0,134279 vs 0,134313), jadi jangan mengklaim Ridge “jauh lebih baik”. Yang benar: “Ridge terbaik tipis dan paling sederhana.”

### 8.2 Hasil test set (evaluasi akhir, bukan seleksi)

| Metrik | Skenario 2 (10 fitur, Ridge) | Skenario 1 (full, Lasso benchmark) |
| :--- | ---: | ---: |
| RMSLE | **0,15** (0,149996) | **0,1259** |
| MAE (USD) | 18.063 (18.063,39) | 14.088 |
| RMSE (USD) | 29.256 (29.255,77) | 22.123 |
| R² (USD) | 0,8884 (0,888414) | 0,9362 |
| RMSLE CV | 0,134129 | 0,109043 |

Bukti: `models/model_meta_v1.json`; `notebooks/03_modeling.ipynb` sel #11 dan #19. Selisih RMSLE test 10 fitur vs benchmark = **0,0241**.

### 8.3 Cara membaca metrik

- **RMSLE 0,15:** error pada skala `log1p`. Bukan “akurasi 85%”. Gunakan sebagai perbandingan antar-model, bukan janji per rumah.
- **MAE 18.063 USD:** rata-rata selisih absolut antara harga aktual dan prediksi pada test. Median harga latih 165.000 USD, jadi MAE sekitar **10,95%** dari median latih; masih di bawah ambang PRD 12% (12% = 19.800 USD).
- **RMSE 29.256 USD:** seperti MAE, tetapi memberi penalti lebih besar pada error besar. RMSE > MAE menunjukkan ada beberapa error besar.
- **R² 0,8884:** proporsi variasi harga test yang dapat dijelaskan model pada skala USD. Artinya sekitar 88,84% variasi test dijelaskan; ini bukan “88,84% prediksi selalu benar”.
- **Gap CV vs test:** 0,15 − 0,134129 ≈ 0,0159. Ini wajar karena test adalah satu split dan hyperparameter dipilih dari CV; bukan bukti overfitting berat, tetapi tetap perlu disebut.

### 8.4 Perbandingan model dan skenario secara jujur

1. **Model 10 fitur kalah dari benchmark.** RMSLE 0,15 vs 0,1259; MAE 18.063 vs 14.088; RMSE 29.256 vs 22.123; R² 0,8884 vs 0,9362. Ini konsekuensi memilih 10 fitur yang mudah diisi.
2. **Ridge tidak dominan.** Di Skenario 2, Ridge hanya unggul 0,00015 dari Lasso dan 0,00018 dari OLS. Perbedaan ini kecil; yang membuat Ridge dipilih adalah aturan 1% + complexity, bukan superioritas besar.
3. **Random Forest kalah di kedua skenario.** S2 0,141980 vs Ridge 0,134129 (selisih 0,007851); S1 0,131527 vs Lasso 0,109043. Bisa jadi karena data kecil dan hyperparameter terbatas; jangan menyimpulkan RF selalu buruk.
4. **Skenario 1 bukan pembanding setara.** Skenario 1 memakai semua fitur; Skenario 2 hanya 10. Skenario 1 adalah batas atas, bukan model produksi.
5. **Test hanya sekali.** Test tidak dipakai untuk memilih model atau menyetel interval. Ini praktik yang benar, tetapi berarti angka test adalah satu sampel, bukan estimasi berulang.

### 8.5 Rentang prediksi

| Item | Nilai |
| :--- | ---: |
| Metode | `oof_log_residual_quantile` |
| Nominal coverage | 0,9 |
| `q_low` | -0,20929642722291097 |
| `q_high` | 0,19238363046831042 |
| Cakupan test | 0,8767123287671232 (87,67%) |

**Cara membaca:** interval dibuat dari residual OOF data latih, bukan residual in-sample. Cakupan test 87,67% berarti 87,67% harga aktual test masuk `[low, high]`. Ini memenuhi target ≥ 80%, tetapi bukan jaminan untuk setiap rumah. Karena margin-nya global, rumah sangat mahal/murah bisa punya interval yang kurang tepat.

### 8.6 Contoh output untuk narasi bisnis

Lima skenario di `docs/REKOMENDASI_BISNIS.md` adalah **ilustrasi yang dirancang**, bukan rumah nyata. Harga dihitung dengan model v1.

| Skenario | Harga (USD) | Rentang (USD) | Faktor teratas |
| :--- | ---: | :---: | :--- |
| kecil-tua | 76.183 | 61.796–92.345 | `TotalSF` −26.275 (turun) |
| standar | 177.930 | 144.329–215.675 | `HouseAge` +13.283 (naik) |
| keluarga | 249.384 | 202.289–302.287 | `TotalSF` +16.607 (naik) |
| premium | 455.410 | 369.408–552.019 | `TotalSF` +40.668 (naik) |
| lokasi-berbeda | 171.930 | 139.462–208.403 | `HouseAge` +13.283; `Neighborhood` −8.204 |

**Cara membaca:** “standar” dan “lokasi-berbeda” memakai input identik kecuali `Neighborhood` (`CollgCr` → `IDOTRR`); selisih prediksi 6.000 USD. Ini ilustrasi pengaruh lokasi pada model, bukan bukti kausal bahwa pindah lingkungan menaikkan/menurunkan harga persis sebesar itu.

### 8.7 Yang tidak boleh diklaim

- “Model ini bisa menilai rumah di kota lain.” **Tidak**; data hanya Ames.
- “Model ini mencerminkan harga 2026.” **Tidak**; data 2006–2010.
- “`impact_usd` adalah sebab-akibat.” **Tidak**; ini aproksimasi kontribusi model.
- “Renovasi dapur akan menaikkan harga persis sebesar impact.” **Tidak**; model tidak dilatih untuk efek intervensi.
- “Ridge selalu lebih baik dari Random Forest.” **Tidak**; hanya pada CV/data ini.
- “Live app sudah terbukti stabil.” **Belum diverifikasi ulang**; hanya klaim README/PR #23.
- “Coverage 87,67% berarti setiap rumah pasti masuk.” **Tidak**; itu rata-rata test.

### 8.8 Status hasil: final vs belum

| Hasil | Status |
| :--- | :--- |
| Model Ridge v1 + metrik test | **Final** (artefak + meta) |
| CV 4 model × 2 skenario | **Final** (notebook output) |
| Interval OOF + coverage | **Final** (meta) |
| Benchmark semua fitur (angka) | **Final di meta**, tetapi artefak pipeline benchmark **TIDAK DITEMUKAN** |
| Analisis per segmen/rumah | **TIDAK DITEMUKAN** |
| Laporan coverage formal | **TIDAK DITEMUKAN** |
| Uji statistik signifikansi Ridge vs Lasso | **TIDAK DITEMUKAN** |

---

## 9. Keterbatasan, risiko, dan pengembangan lanjutan

### 9.1 Keterbatasan data

1. **Hanya Ames, Iowa.** Tidak berlaku untuk kota lain; `Neighborhood` hanya 25 kategori Ames.
2. **Hanya 2006–2010.** Tidak mencerminkan inflasi, suku bunga, atau kondisi pasar sekarang.
3. **Hanya 1.460 transaksi.** Data kecil; split test 292 baris; hasil bisa sensitif.
4. **Split acak, bukan temporal.** Belum diuji untuk prediksi periode berikutnya.
5. **Hanya 10 fitur produksi.** Banyak faktor fisik dan lokasi tidak masuk.
6. **Tidak ada data makroekonomi, sekolah, kejahatan, akses transportasi.**
7. **Kategori terbatas.** Kategori baru ditolak API, bukan diprediksi.
8. **Nilai ekstrem dibatasi min/max.** Kombinasi ekstrem di dalam batas tetap tidak dijamin.

### 9.2 Keterbatasan model dan evaluasi

1. **Ridge linear pada log target.** Tidak menangkap interaksi non-linear yang kompleks.
2. **Model 10 fitur lebih lemah dari benchmark** (0,15 vs 0,1259); ini trade-off, bukan bug.
3. **Interval global.** Satu margin untuk semua rumah; tidak kondisional pada karakteristik.
4. **`top_factors` aproksimasi.** Bukan causal inference; `TotalSF` dan `GrLivArea` bisa tumpang tindih.
5. **Satu test split.** Tidak ada repeated CV/test atau interval kepercayaan untuk metrik.
6. **Tidak ada evaluasi per segmen** (harga rendah/menengah/tinggi, neighborhood tertentu).
7. **Tidak ada uji signifikansi** antara Ridge/Lasso/OLS.
8. **Tidak ada artefak benchmark** untuk mereproduksi angka 0,1259 dari pipeline tersimpan.

### 9.3 Keterbatasan sistem dan operasional

1. **Tidak ada autentikasi/rate limiting/API key.** API publik bisa disalahgunakan.
2. **Tidak ada logging prediksi atau database.** Supabase tidak dikerjakan.
3. **Tidak ada monitoring/alerting produksi.**
4. **Cold start Vercel** bisa lambat; UI menampilkan status, tetapi tidak ada benchmark.
5. **Batas fungsi Vercel 225 MB**; `shap` dikeluarkan dari produksi.
6. **Docker bukan jalur produksi** dan tidak diverifikasi ulang.
7. **Tidak ada tes UI otomatis** (hanya typecheck/lint/build).
8. **Klaim live belum diverifikasi ulang**; bukti log/screenshot/timestamp tidak ada.
9. **Versi library bisa bergeser**; startup hanya warning, tidak menggagalkan.

### 9.4 Risiko dan mitigasi

| Risiko | Dampak | Mitigasi yang ada | Mitigasi yang belum ada |
| :--- | :--- | :--- | :--- |
| Pengguna menganggap ini appraisal resmi | Keputusan harga salah | Disclaimer API/UI/dokumen | Edukasi pengguna, syarat pemakaian |
| Distribution shift (pasar berubah) | Prediksi meleset | Disclaimer periode data | Monitoring drift, retraining berkala |
| Data ekstrem di luar cakupan | Error besar | Min/max UI, validasi API | Deteksi out-of-distribution |
| Penyalahgunaan API publik | Beban/biaya | Tidak ada | Rate limit, auth, kuota |
| Dependency drift | Model gagal dimuat | Versi dikunci, warning startup | CI matrix, model registry |
| Cold start saat demo | Demo gagal | Health polling, banner | Rekaman demo, local fallback |
| `top_factors` disalahartikan sebagai causal | Kesimpulan bisnis salah | Label aproksimasi, disclaimer | Panduan interpretasi, uji causal |
| Review PR lemah (0 approval) | Kualitas menurun | CI `test` + frontend | Review wajib, CODEOWNERS |

### 9.5 Pengembangan lanjutan (prioritas)

**P0 — sebelum dipakai lebih serius**

1. Validasi temporal: latih sampai tahun tertentu, uji tahun berikutnya.
2. Kalibrasi interval per segmen atau conformal prediction.
3. Evaluasi per segmen harga/neighborhood dan error terbesar.
4. Tambah logging prediksi anonim + monitoring drift (bila boleh).
5. Rate limit/auth minimal untuk API publik.

**P1 — kualitas model**

6. Bandingkan gradient boosting/regularized non-linear dengan data cukup.
7. Tambah fitur yang tersedia saat survei (kondisi atap, renovasi, garasi detail).
8. Repeated CV / nested CV untuk estimasi performa lebih stabil.
9. Analisis signifikansi dan interval kepercayaan metrik.
10. Ekspor pipeline benchmark agar angka 0,1259 reproducible.

**P2 — produk/operasi**

11. Tes UI otomatis (Playwright/Vitest) dan tes E2E ke staging.
12. Coverage report dan quality gate.
13. Model registry/versioning dan rollback.
14. Docker build/run terverifikasi.
15. Dokumentasi model card dan data card.
16. Supabase `prediction_logs` bila bonus ingin dikerjakan, dengan RLS dan tanpa PII.

---

## 10. Glosarium istilah

| Istilah | Arti sederhana | Konteks proyek |
| :--- | :--- | :--- |
| **AVM** | Automated Valuation Model; model otomatis penaksir harga properti | Nama proyek |
| **Ames Housing** | Dataset publik harga rumah Ames, Iowa | `data/raw/train.csv` |
| **`SalePrice`** | Harga jual rumah (target) | `src/config.py` |
| **`log1p`** | `log(1+x)`; mengecilkan skew | Target training |
| **`expm1`** | Kebalikan `log1p`; mengembalikan ke USD | Prediksi/interval |
| **RMSLE** | Root Mean Squared Logarithmic Error; RMSE pada skala log | Metrik utama |
| **MAE** | Mean Absolute Error; rata-rata selisih absolut USD | Metrik USD |
| **RMSE** | Root Mean Squared Error; penalti error besar | Metrik USD |
| **R²** | Proporsi variasi target yang dijelaskan model | Metrik USD test |
| **Data leakage** | Informasi test masuk ke training | Dicegah dengan split awal |
| **Train/test split** | Pembagian data latih dan uji | 1.168/292 |
| **Cross-validation (CV)** | Validasi silang beberapa lipatan | 5-fold |
| **KFold** | Skema lipatan CV | `KFold(5, shuffle=True, random_state=42)` |
| **Hyperparameter** | Pengaturan model yang dipilih sebelum training | `alpha`, `max_depth` |
| **GridSearchCV** | Pencarian kombinasi hyperparameter dengan CV | Tuning 4 model |
| **OLS** | Ordinary Least Squares; regresi linear tanpa penalti | Baseline |
| **Ridge** | Regresi linear dengan penalti L2 | Model final |
| **Lasso** | Regresi linear dengan penalti L1 | Benchmark S1 |
| **Random Forest** | Kumpulan pohon keputusan | Baseline non-linear |
| **Regularisasi** | Penalti agar koefisien tidak terlalu besar | Ridge/Lasso |
| **Overfitting** | Menghafal train, buruk di data baru | Dibatasi CV/depth |
| **One-hot encoding** | Satu kolom biner per kategori | `Neighborhood` |
| **Ordinal encoding** | Angka berurutan untuk kategori bertingkat | `KitchenQual` |
| **Imputasi** | Mengisi nilai hilang | Median/modus/`"None"` |
| **Pipeline** | Rangkaian preprocessing + model | `models/model_pipeline_v1.joblib` |
| **Transformer** | Komponen yang mengubah data | `HouseFeatureEngineer` |
| **Feature engineering** | Membuat fitur turunan | `TotalSF`, `HouseAge` |
| **OOF** | Out-of-fold; prediksi oleh model yang tidak melihat baris itu | Residual interval |
| **Kuantil** | Nilai batas persentil | 5% dan 95% |
| **Coverage** | Proporsi aktual yang masuk interval | 87,67% |
| **SHAP** | Metode menjelaskan kontribusi fitur | `shap_tree` untuk tree |
| **`linear_coef`** | Kontribusi dari koefisien linear | Metode model Ridge |
| **Ablation** | Ganti fitur dengan median/modus, lihat selisih prediksi | Metode cadangan |
| **`top_factors`** | Lima faktor paling berpengaruh | Response API/UI |
| **Aproksimasi** | Perkiraan, bukan hasil eksak | `impact_usd` |
| **API** | Antarmuka program | FastAPI |
| **Stateless** | Server tidak menyimpan state antar-request | Desain API |
| **`/health`** | Cek status server/model | 200, `model_loaded` |
| **`/model-info`** | Metadata model | Metrik, interval, metode |
| **`/predict`** | Endpoint prediksi | POST 10 fitur |
| **Pydantic** | Library validasi data | `api/schemas.py` |
| **`Literal`** | Tipe yang hanya menerima nilai tertentu | Kategori |
| **422** | Unprocessable Entity; input tidak valid | Validasi |
| **503** | Service Unavailable; model belum siap | Startup gagal |
| **500** | Internal Server Error | Error tak terduga |
| **CORS** | Aturan origin browser | `ALLOWED_ORIGINS` |
| **Cold start** | Request pertama setelah server idle | Banner UI |
| **Stub** | Model palsu untuk pengembangan | `model_pipeline_stub.joblib` |
| **Artefak** | File hasil training | `.joblib`, `.json` |
| **`joblib`** | Format serialisasi scikit-learn | `compress=3` |
| **Benchmark** | Pembanding batas atas | Skenario 1 full |
| **Inference** | Proses memprediksi data baru | `/predict` |
| **Latency** | Waktu respons | Target < 2 detik |
| **Disclaimer** | Peringatan akademik | Ames 2006–2010 |

---

## 11. Lembar contekan 1 halaman

### 11.1 Angka yang wajib dihafal

| Angka | Nilai |
| :--- | ---: |
| Data mentah | 1.460 × 81 |
| Split train/test | 1.168 / 292 |
| Train setelah outlier | 1.166 |
| Outlier | 2 (`Id` 524, 1299) |
| `ui10` output | 35 kolom |
| `full` output | 261 kolom |
| Fitur UI | 10 |
| Model final | Ridge, `alpha = 3,1622776601683795` |
| CV S2 Ridge | 0,134129 |
| Test RMSLE | 0,15 |
| Test MAE | 18.063 USD |
| Test RMSE | 29.256 USD |
| Test R² | 0,8884 |
| Benchmark RMSLE | 0,1259 |
| Benchmark MAE | 14.088 USD |
| Benchmark R² | 0,9362 |
| `q_low` | -0,20929642722291097 |
| `q_high` | 0,19238363046831042 |
| Coverage test | 87,67% |
| Ukuran model v1 | 6.614 byte |
| Tes | 217 passed |
| Notebook check | 3 lolos |

### 11.2 10 fitur (urutan `FEATURE_NAMES`)

`OverallQual`, `GrLivArea`, `TotalBsmtSF`, `YearBuilt`, `Neighborhood`, `GarageCars`, `FullBath`, `LotArea`, `Fireplaces`, `KitchenQual`.

### 11.3 Kalimat inti per topik

- **Proyek:** “AVM akademik untuk Ames 2006–2010, 10 fitur, output harga + rentang + faktor.”
- **Model:** “Ridge pada `log1p(SalePrice)`, dipilih dari CV Skenario 2.”
- **Data:** “1.460 baris; split 1.168/292; outlier hanya dari train.”
- **Leakage:** “Split awal; imputer fit train; test sekali.”
- **Hasil:** “RMSLE 0,15; MAE 18.063; R² 0,8884; benchmark 0,1259.”
- **Interval:** “OOF 5–95; coverage 87,67%.”
- **Faktor:** “`linear_coef`; aproksimasi; bukan causal.”
- **Sistem:** “FastAPI stateless + Next.js; dua project Vercel.”
- **Kejujuran:** “Slide/laporan/live proof belum ada; stub bukan produksi.”

### 11.4 Jika ditanya “apa kelemahan terbesar?”

Jawab: “Data hanya Ames 2006–2010 dan model produksi hanya 10 fitur. Akurasinya lebih rendah dari benchmark semua fitur (0,15 vs 0,1259), dan intervalnya global. Model ini alat bantu awal, bukan appraisal.”

### 11.5 Jika ditanya “apa yang paling Anda banggakan?”

Jawab: “Pipeline anti-leakage dan kejujuran evaluasinya: split di awal, imputer hanya fit train, model dipilih dari CV, test dipakai sekali, dan benchmark yang lebih baik tetap dilaporkan.”

### 11.6 Jika ditanya “apa yang belum selesai?”

Jawab: “Slide, laporan akhir, bukti live terbaru, benchmark pipeline artefak, tes UI otomatis, logging/monitoring, dan Supabase. Kami tidak mengklaim itu sudah ada.”

---

## 12. Saran skrip demo 3 menit, rencana cadangan, dan pembagian bicara

### 12.1 Persiapan sebelum demo

**Checklist teknis (lakukan 10 menit sebelum):**

- [ ] Backend lokal: `uvicorn api.main:app --port 8000` dari root repo.
- [ ] `GET /health` → `200`, `model_loaded: true`, `model_version: "v1"`.
- [ ] `GET /model-info` → `algorithm: "Ridge"`, `explanation_method: "linear_coef"`.
- [ ] `POST /predict` dengan payload default → `200`, `low ≤ price ≤ high`, `top_factors` ≤ 5.
- [ ] Frontend lokal: `cd frontend && npm run dev`; `NEXT_PUBLIC_API_URL=http://localhost:8000`.
- [ ] Banner disclaimer terlihat.
- [ ] Tidak ada error CORS di console.
- [ ] Siapkan tab cadangan: `docs/REKOMENDASI_BISNIS.md`, `models/model_meta_v1.json`, notebook 03 output.

**Jika memakai Vercel live:** cek `/health` dan `/model-info` tepat sebelum tampil. Jika cold start, tunggu banner; jangan reload berulang. Jika tetap gagal, pindah ke fallback.

### 12.2 Skrip demo 3 menit (5 pembicara)

| Waktu | Pembicara | Aksi | Kalimat kunci |
| :--- | :--- | :--- | :--- |
| 0:00–0:20 | Role 1 | Buka halaman, tunjukkan disclaimer | “Ini prototipe AVM akademik untuk Ames 2006–2010; bukan appraisal dan bukan harga pasar sekarang.” |
| 0:20–0:40 | Role 2 | Tunjuk form 10 fitur | “Kami memakai 10 fitur yang mudah diisi. Data dibagi lebih dulu, dan analisis hanya memakai data latih.” |
| 0:40–1:00 | Role 3 | Ubah `GrLivArea`/`OverallQual` | “Pipeline membuat `TotalSF` dan `HouseAge`, lalu encoding; semua transformasi belajar dari train.” |
| 1:00–1:30 | Role 5 | Tunjukkan harga, rentang, buka Analisis | “API mengembalikan harga, rentang dari residual OOF, dan lima faktor; hijau menaikkan, merah menurunkan.” |
| 1:30–2:00 | Role 4 | Tunjuk metrik di modal | “Model Ridge: RMSLE test 0,15, MAE 18.063 USD, R² 0,8884; benchmark semua fitur 0,1259, jadi kami lebih lemah dan itu kami laporkan.” |
| 2:00–2:30 | Role 5 | Tunjukkan arsitektur/CI singkat | “API stateless FastAPI, frontend Next.js, dua project Vercel; CI 217 tes dan cek notebook.” |
| 2:30–3:00 | Role 1 | Tutup dengan batasan | “Keterbatasan: data Ames 2006–2010, 10 fitur, interval global. Pengembangan: validasi temporal, monitoring, kalibrasi interval.” |

**Skenario demo yang disarankan:** gunakan preset **Keluarga Suburb** lalu **Vila Mewah** untuk menunjukkan perubahan harga dan faktor. Harga yang dihitung ulang dari model v1 saat panduan ini disusun:

| Preset | Harga (USD) | Rentang (USD) |
| :--- | ---: | :---: |
| Rumah Pemula (`starter`) | 110.801 | 89.876–134.306 |
| Keluarga Suburb (`suburban`) | 227.434 | 184.484–275.681 |
| Vila Mewah (`luxury`) | 420.290 | 340.920–509.449 |

**Catatan:** angka preset di atas berasal dari eksekusi model v1 di repo, bukan dari UI live. Jika UI menampilkan angka berbeda, cek `MODEL_PATH`, versi model, dan input yang benar; jangan memaksa angka.

**Jika ingin menunjukkan pengaruh lokasi:** gunakan skenario “standar” vs “lokasi-berbeda” dari `docs/REKOMENDASI_BISNIS.md` (177.930 vs 171.930, selisih 6.000 USD). Jelaskan bahwa ini ilustrasi model, bukan bukti kausal.

### 12.3 Pembagian bicara alternatif

**Jika 3 pembicara:**

| Pembicara | Bagian | Durasi |
| :--- | :--- | ---: |
| Role 1 | Pembuka, masalah, bisnis, penutup | 0:00–0:40 dan 2:30–3:00 |
| Role 3/4 | Data, pipeline, model, metrik | 0:40–1:50 |
| Role 5 | Demo UI, arsitektur, CI/deploy | 1:50–2:30 |

**Jika 2 pembicara:**

| Pembicara | Bagian | Durasi |
| :--- | :--- | ---: |
| Role 1 | Pembuka, masalah, batasan, penutup | 0:00–0:40 dan 2:30–3:00 |
| Role 4/5 | Data, model, demo, arsitektur | 0:40–2:30 |

**Aturan transisi:** setiap pembicara menutup dengan satu kalimat yang menyambung ke pembicara berikutnya, mis. “Setelah data dan fitur, Role 4 akan menjelaskan modelnya.”

### 12.4 Rencana cadangan (fallback)

| Masalah | Fallback | Yang dikatakan |
| :--- | :--- | :--- |
| API live cold start | Tunggu banner; jangan reload; jika > 60 detik, pindah ke lokal | “Vercel sedang cold start; saya jalankan versi lokal.” |
| API live mati/CORS | Jalankan `uvicorn` lokal + frontend lokal | “Saya tunjukkan versi lokal yang memakai artefak yang sama.” |
| Frontend tidak bisa dibuka | Tunjukkan `POST /predict` lewat `/docs` atau `curl` | “Ini response API yang sama dengan yang dipakai UI.” |
| Model gagal dimuat (503) | Cek `MODEL_PATH`/`META_PATH`; restart API; jika tetap gagal, gunakan tabel bisnis | “Model belum termuat; saya jelaskan hasil dari meta dan dokumen.” |
| Tidak ada internet | Gunakan notebook output + `models/model_meta_v1.json` + tabel | “Saya tunjukkan output notebook dan meta sebagai bukti.” |
| Waktu habis | Lewati arsitektur detail; fokus demo + hasil + batasan | “Saya percepat ke hasil dan keterbatasan.” |
| Pertanyaan tidak bisa dijawab | Jangan mengarang; sebut file yang akan dicek | “Itu belum saya verifikasi; saya cek di repo setelah sesi ini.” |

**Prinsip fallback:** tampilkan **bukti yang sama** lewat jalur berbeda. Jangan mengganti angka atau mengaku sudah mengukur sesuatu yang tidak diukur.

### 12.5 Tiga kalimat penutup yang aman

1. “Model ini membantu estimasi awal, bukan menggantikan appraisal.”
2. “Kami memilih 10 fitur untuk usability, dan kami melaporkan bahwa benchmark semua fitur lebih akurat.”
3. “Yang belum selesai adalah slide, laporan akhir, bukti live terbaru, dan monitoring; kami tidak mengklaim itu sudah ada.”

---

## Lampiran — Rujukan file utama

| Kebutuhan | File |
| :--- | :--- |
| Aturan proyek | `PRD.md`, `AGENTS.md` |
| Audit fakta & mismatch | `docs/AUDIT_FAKTA.md` |
| Log keputusan | `docs/LOG_KEPUTUSAN.md` |
| Rekomendasi bisnis | `docs/REKOMENDASI_BISNIS.md` |
| Data mentah | `data/raw/train.csv` |
| EDA | `notebooks/01_eda.ipynb` |
| Preprocessing | `notebooks/02_preprocessing.ipynb`, `src/preprocessing.py` |
| Modeling | `notebooks/03_modeling.ipynb` |
| Metrik & interval | `src/evaluation.py` |
| Explainer | `src/explainer.py` |
| Artefak | `models/model_pipeline_v1.joblib`, `models/model_meta_v1.json` |
| API | `api/main.py`, `api/schemas.py` |
| Frontend | `frontend/app/page.tsx`, `frontend/components/sims/SimsApp.tsx`, `frontend/lib/api.ts` |
| Tes | `tests/` |
| CI | `.github/workflows/ci.yml` |
| Deploy | `DEPLOY.md`, `vercel.json`, `frontend/vercel.json` |

---

**Penutup.** Jika hanya satu hal yang diingat dari panduan ini: proyek ini adalah **prototipe AVM Ames 2006–2010 dengan 10 fitur dan model Ridge**, yang hasilnya **0,15 RMSLE** dan **87,67% coverage**, dengan benchmark semua fitur yang **lebih baik (0,1259)** dan keterbatasan yang **dilaporkan terbuka**. Semua klaim lain harus dicek ke repo.

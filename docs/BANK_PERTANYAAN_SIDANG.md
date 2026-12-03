# BANK PERTANYAAN SIDANG — Real Estate AVM (Kelompok 4)

> **Dokumen pendamping:** `docs/PROJECT_GUIDE.md`. Guide menjelaskan materi; bank ini melatih cara menjawab.
>
> **Dasar bukti:** isi repo pada branch `role5/mailmap-identitas` (`51f2d83`), dengan `main`/`origin/main` di `e2694f5`, diperiksa ulang 3 Desember 2026. Rujukan utama: `docs/AUDIT_FAKTA.md`, `docs/PROJECT_GUIDE.md`, notebook **beserta output sel**, `models/model_meta_v1.json`, `src/`, `api/`, `tests/`, dan riwayat git/PR.
>
> **Model yang dipresentasikan:** **Ridge v1 asli** (`models/model_meta_v1.json`). Stub (`models/model_meta_stub.json`) **bukan** model produksi; metriknya 0 dan `explanation_method` di metanya masih `"placeholder"`, sedangkan runtime melaporkan `shap_tree` untuk stub.

## Aturan menjawab (wajib)

1. **Sebut angka + sumber.** Contoh: “RMSLE test 0,149996 dari `notebooks/03_modeling.ipynb` sel #11; meta membulatkannya menjadi 0,15.”
2. **Bedakan model asli dan stub.** Jangan pernah menyebut angka stub (misalnya prediksi sintetis) sebagai hasil model produksi.
3. **Jangan mengarang.** Jika fakta tidak ada di repo, katakan **`TIDAK DITEMUKAN`**. Jika angka memang belum diukur dan akan diisi kemudian, tulis **`ISI SETELAH MODEL FINAL`**.
4. **Akui keterbatasan lebih dulu.** Penguji lebih menghargai jawaban yang menyebut batas data, batas klaim, dan hal yang belum selesai daripada klaim sempurna.
5. **Jawab 3–5 kalimat, lalu berhenti.** Setelah itu baru tunjukkan bukti file/notebook jika diminta.

## Notasi dan konvensi

| Notasi | Arti |
|---|---|
| `path:baris` | Lokasi bukti di file |
| `sel #N` | Sel notebook dengan penomoran **0-based** (sel pertama = `sel #0`), sama seperti `docs/PROJECT_GUIDE.md` |
| ✅ | Terverifikasi dari repo |
| ⚠️ | Ada ketidaksesuaian atau nuansa yang harus dijelaskan |
| ❓ | `TIDAK DITEMUKAN` di repo |
| 🧪 | Belum diukur atau belum final; kadang ditulis `ISI SETELAH MODEL FINAL` |
| “Meta” | `models/model_meta_v1.json` |
| “Notebook 01/02/03” | `notebooks/01_eda.ipynb`, `02_preprocessing.ipynb`, `03_modeling.ipynb` |

> **Catatan angka:** meta menyimpan angka bulat 4 desimal, sedangkan output notebook menampilkan 6 desimal. Karena itu “0,15” dan “0,149996” adalah angka yang sama pada tingkat presisi berbeda; sebut keduanya dengan konteksnya.

## Peta 54 pertanyaan

| Kelompok | Jumlah | Fokus | Nomor |
|---|---:|---|---|
| A. Umum | 8 | Pitch, masalah, data, model, hasil, batasan | Q1–Q8 |
| B. Role 1 | 6 | Bisnis, pemilihan fitur, kriteria sukses, etika, manajemen, nilai `top_factors` | Q9–Q14 |
| C. Role 2 | 6 | `log1p`, outlier, NA, korelasi vs importance, split, temuan EDA | Q15–Q20 |
| D. Role 3 | 6 | Encoding, leakage, Pipeline, fitur turunan, `handle_unknown`, scaling, serialisasi | Q21–Q26 |
| E. Role 4 | 8 | Model, CV, tuning, metrik, skenario, interval, SHAP | Q27–Q34 |
| F. Role 5 | 6 | Arsitektur, stateless, Pydantic, CORS, cold start, CI/skalabilitas | Q35–Q40 |
| G. Lintas-Role | 6 | Request, input invalid, generalisasi, reprodusibilitas, AI tools | Q41–Q46 |
| H. Pertanyaan Jebakan | 8 | Klaim berlebihan, deep learning, interval, SHAP, leakage, fairness, kontribusi, perbaikan | Q47–Q54 |
| **Total** | **54** | | |

## Angka yang paling sering ditanya

| Angka | Nilai | Bukti |
|---|---:|---|
| Data mentah | **1.460 × 81** | Notebook 01 sel #2; Notebook 02 sel #1; Notebook 03 sel #4 |
| Split latih/uji | **1.168 / 292** | Notebook 01 sel #4; Notebook 02 sel #3 |
| Train setelah outlier | **1.166 / 292** | Notebook 03 sel #4 |
| Fitur UI | **10** | `src/config.py:11-127` |
| Output `ui10` / `full` | **35 / 261 kolom** | Notebook 02 sel #5 dan #7 |
| CV terbaik Skenario 2 | **0,134129** (Ridge) | Notebook 03 sel #6; meta `selected_models` |
| RMSLE test 10 fitur | **0,149996** (meta: 0,15) | Notebook 03 sel #11; meta |
| MAE test | **US$18.063,39** (meta: 18.063) | Notebook 03 sel #11; meta |
| RMSE test | **US$29.255,77** (meta: 29.256) | Notebook 03 sel #11; meta |
| R² test (USD) | **0,888414** (meta: 0,8884) | Notebook 03 sel #11; meta |
| CV terbaik Skenario 1 | **0,109043** (Lasso) | Notebook 03 sel #6; meta |
| Benchmark RMSLE | **0,1259** | Meta `benchmark_full_features` |
| Benchmark MAE / RMSE / R² | **14.088 / 22.123 / 0,9362** | Meta |
| `q_low` / `q_high` | **−0,209296… / 0,192383…** | Meta `interval`; Notebook 03 sel #14 |
| Cakupan test | **87,67%** | Meta `interval.test_coverage` |
| Ukuran model v1 | **6.614 byte (≈6,5 KB)** | `models/model_pipeline_v1.joblib`; Notebook 03 sel #18 |
| Tes lokal | **217 passed** | `pytest -q`; `docs/AUDIT_FAKTA.md` |
| Cek notebook | **3 notebook lolos** | `python scripts/check_notebooks.py` |

---

## A. Umum (8 pertanyaan)

> **Fokus penguji:** apakah semua anggota paham gambaran besar tanpa membaca slide.

### Q1. “Jelaskan proyek ini dalam satu menit.”

**Maksud penguji:** Menguji kemampuan merangkum tujuan, metode, dan hasil tanpa bertele-tele.

**Jawaban ideal:** Proyek ini adalah prototipe **Automated Valuation Model (AVM)** berbasis web untuk menaksir harga rumah di **Ames, Iowa**, memakai data penjualan **2006–2010**. Pengguna mengisi **10 karakteristik rumah**, lalu sistem menampilkan estimasi harga USD, rentang prediksi, dan lima faktor paling berpengaruh. Model produksinya **Ridge** di dalam pipeline scikit-learn, dilayani **FastAPI** dan ditampilkan **Next.js**. Pada test 292 baris, RMSLE **0,149996**, MAE **US$18.063**, R² **0,8884**, dan cakupan rentang **87,67%**; ini prototipe akademik, bukan harga pasar saat ini.

**Bukti di repo:** `PRD.md:6-16`; `src/config.py:11-127`; `models/model_meta_v1.json`; `api/main.py:49-56`; `frontend/app/page.tsx`.

**Kesalahan jawaban umum:** Menyebut Random Forest sebagai model produksi, menyebut angka stub, atau mengklaim model memberi harga pasar terkini.

**Pertanyaan lanjutan:** “Apa yang membuat proyek ini bukan sekadar notebook analisis?”

---

### Q2. “Masalah bisnis apa yang sebenarnya diselesaikan?”

**Maksud penguji:** Memastikan proyek berangkat dari masalah, bukan sekadar mengejar metrik.

**Jawaban ideal:** Menentukan harga rumah secara manual lambat, subjektif, dan tidak konsisten antar-penilai. Agen dan investor butuh **taksiran awal yang cepat, objektif, dan punya rentang ketidakpastian**, bukan satu angka. Sistem ini menjawab kebutuhan itu dengan 10 input yang mudah diisi dan output harga, rentang, serta faktor dominan. Ini **bukan appraisal resmi** dan tidak menggantikan penilai bersertifikat.

**Bukti di repo:** `PRD.md:8`; `docs/PROJECT_GUIDE.md` §2.1–§2.2; `docs/REKOMENDASI_BISNIS.md`.

**Kesalahan jawaban umum:** Mengatakan sistem “menentukan harga pasti” atau “menggantikan appraiser”.

**Pertanyaan lanjutan:** “Siapa pengguna utama, dan apa yang mereka tidak dapatkan dari sistem ini?”

---

### Q3. “Mengapa memakai data Ames? Apa batasannya?”

**Maksud penguji:** Menguji pemahaman cakupan data dan konsekuensi generalisasi.

**Jawaban ideal:** Dataset yang disepakati di PRD adalah **Ames Housing**: **1.460 rumah × 81 kolom**, penjualan **2006–2010** di Ames, Iowa. Batasannya: satu kota, periode historis, dan hanya 1.460 baris, sehingga model tidak boleh diklaim berlaku untuk kota lain atau harga sekarang. Konsekuensinya, semua klaim performa harus dikaitkan ke test set **292 baris** dan disclaimer wajib tampil. Untuk kota lain, model harus dilatih ulang dengan data lokal dan kategori `Neighborhood` yang sesuai.

**Bukti di repo:** `PRD.md:9,43`; Notebook 01 sel #2; `frontend/lib/disclaimer.ts:5-6`; `models/model_meta_v1.json`.

**Kesalahan jawaban umum:** “Model bisa dipakai untuk Jakarta/Banjarmasin”; “data ini data harga terbaru”.

**Pertanyaan lanjutan:** “Apa saja yang harus disiapkan agar model berlaku di kota lain?”

---

### Q4. “Mengapa memakai ML, bukan rumus harga per meter persegi?”

**Maksud penguji:** Menguji alasan metodologis, bukan sekadar “karena tugas ML”.

**Jawaban ideal:** Harga rumah tidak mengikuti satu rumus linier: lokasi, kualitas, usia, dan luas saling berinteraksi, dan sebagian fitur kategorikal. ML belajar bobot dan interaksi dari data, lalu bisa diukur dengan **cross-validation** dan test set. Pendekatan ini juga menghasilkan ketidakpastian lewat rentang residual. Tetapi model hanya menangkap **asosiasi historis**, bukan kausalitas, dan model final Ridge memang tetap model linear pada target log.

**Bukti di repo:** `PRD.md:42-53`; `docs/PROJECT_GUIDE.md` §2.3–§2.4; Notebook 03 sel #6.

**Kesalahan jawaban umum:** “ML selalu lebih baik dari rumus”; “model memahami hubungan sebab-akibat”.

**Pertanyaan lanjutan:** “Kalau modelnya tetap linear, apa bedanya dengan rumus manual?”

---

### Q5. “Mengapa output berupa rentang, bukan satu angka?”

**Maksud penguji:** Menguji pemahaman ketidakpastian dan kejujuran prediksi.

**Jawaban ideal:** Satu angka memberi kesan presisi yang tidak dimiliki model. Karena itu output selalu **harga + rentang rendah–tinggi + faktor dominan**. Rentang dihitung dari **kuantil residual out-of-fold** data latih, bukan tebakan ±10%, lalu cakupan empirisnya dilaporkan di test. Ini membuat ketidakpastian eksplisit dan bisa diaudit.

**Bukti di repo:** `PRD.md:54-58`; `src/evaluation.py:67-101`; `models/model_meta_v1.json` bagian `interval`.

**Kesalahan jawaban umum:** “Rentang dijamin selalu benar”; “rentang hanya ±10% dari prediksi”.

**Pertanyaan lanjutan:** “Bagaimana Anda mengukur bahwa rentang itu masuk akal?”

---

### Q6. “Model final apa yang dipakai, dan mengapa bukan Random Forest?”

**Maksud penguji:** Menguji pemilihan model berbasis bukti, bukan preferensi.

**Jawaban ideal:** Model produksi adalah **Ridge Regression**, bukan Random Forest. Pada CV Skenario 2, Ridge menghasilkan RMSLE **0,134129**, sedikit lebih baik dari Lasso **0,134279** dan OLS **0,134313**, sedangkan Random Forest **0,141980**. PRD memang mengizinkan model yang lebih sederhana bila setara atau lebih baik, dan Ridge juga lebih mudah dijelaskan serta artefaknya hanya sekitar **6,5 KB**. Ini bukan klaim “Ridge selalu lebih baik”; pada data dan fitur ini Ridge menang tipis.

**Bukti di repo:** Notebook 03 sel #6 dan #8; `PRD.md:47`; `models/model_meta_v1.json`.

**Kesalahan jawaban umum:** “Random Forest adalah model utama karena PRD menyebutnya”; “stub Random Forest adalah model produksi”.

**Pertanyaan lanjutan:** “Apa konsekuensi memilih model linier untuk data seperti ini?”

---

### Q7. “Seberapa baik performanya? Apakah itu bagus?”

**Maksud penguji:** Menguji interpretasi metrik secara jujur.

**Jawaban ideal:** Pada test set 292 baris, model produksi mencapai RMSLE **0,149996**, MAE **US$18.063,39**, RMSE **US$29.255,77**, R² **0,888414**, dan cakupan interval **87,67%**. MAE itu sekitar **10,95%** dari median harga latih **US$165.000**, masih di bawah ambang PRD 12%. R² 0,8884 berarti proporsi variansi yang dijelaskan, **bukan akurasi klasifikasi 88,8%**. Angka ini hanya berlaku untuk split dan data Ames yang dipakai.

**Bukti di repo:** `models/model_meta_v1.json`; Notebook 03 sel #11; Notebook 01 sel #6; `docs/PROJECT_GUIDE.md` §8.2.

**Kesalahan jawaban umum:** “Akurasi 88,8%”; “RMSLE 0,15 berarti setiap prediksi salah 15%”.

**Pertanyaan lanjutan:** “Kalau dibandingkan benchmark fitur penuh, seberapa besar selisihnya?”

---

### Q8. “Apa keterbatasan terbesar dan apa yang belum selesai?”

**Maksud penguji:** Menguji kejujuran dan kesadaran risiko.

**Jawaban ideal:** Keterbatasan terbesar adalah cakupan data: hanya **Ames 2006–2010** dan hanya **1.460 baris**, dengan test **292 baris**. Model produksi juga hanya memakai 10 fitur, sehingga lebih lemah dari benchmark semua fitur (**0,15 vs 0,1259**). Di sisi rekayasa, pipeline benchmark **tidak diekspor**, belum ada laporan coverage, belum ada tes UI otomatis, dan belum ada monitoring/rate limit. Slide, laporan akhir, serta bukti live terbaru **`TIDAK DITEMUKAN`**; `Dockerfile` sudah valid tetapi build/run-nya belum diverifikasi.

**Bukti di repo:** `docs/AUDIT_FAKTA.md` §8.2 dan §9; `docs/PROJECT_GUIDE.md` §9; `Dockerfile:1-16`.

**Kesalahan jawaban umum:** “Semua sudah selesai dan siap produksi”; “deploy sudah sesuai PRD (HF Spaces/Render)”; “Dockerfile rusak” padahal sudah diperbaiki.

**Pertanyaan lanjutan:** “Mana yang paling mendesak diperbaiki sebelum sidang?”

---

## B. Role 1 — Project Lead & Business Strategist (6 pertanyaan)

> **Tema yang dicakup:** alasan masalah bisnis, cara memilih 10 fitur, kriteria sukses, etika/disclaimer, manajemen proyek, nilai bisnis `top_factors`.

### Q9. “Sebagai Role 1, mengapa proyek ini layak dikerjakan?”

**Maksud penguji:** Menguji kejelasan konteks produk dan nilai bisnis, bukan hanya kelayakan teknis.

**Jawaban ideal:** Proyek ini layak karena agen dan investor sering butuh **estimasi awal yang cepat** sebelum survei atau negosiasi. Appraisal manual mahal, subjektif, dan tidak selalu tersedia dalam hitungan menit. Nilai yang ditawarkan bukan appraisal resmi, melainkan **taksiran awal + rentang + faktor dominan** yang bisa dipakai untuk menyaring properti. Karena itu disclaimer dan batas data menjadi bagian dari produk, bukan tempelan.

**Bukti di repo:** `PRD.md:8`; `docs/PROJECT_GUIDE.md` §2.1–§2.2; `docs/REKOMENDASI_BISNIS.md`.

**Kesalahan jawaban umum:** Menyebut “semua orang” sebagai pengguna; menjanjikan keputusan harga final.

**Pertanyaan lanjutan:** “Apa kebutuhan pengguna yang sengaja tidak dipenuhi sistem ini?”

---

### Q10. “Bagaimana 10 fitur final dipilih?”

**Maksud penguji:** Menguji proses keputusan, bukan hafalan daftar fitur.

**Jawaban ideal:** Role 1 memakai lima kriteria PRD: **importance tinggi dari data latih, realistis diisi pengguna, tidak redundan, bukan fitur transaksi/bocor target, dan minimal satu fitur lokasi**. Kandidatnya **79 baris × 16 kolom** di `reports/feature_candidates.csv`, lalu 10 fitur dikunci di `src/config.py`. Fitur terpilih menempati peringkat importance **1, 2, 3, 4, 7, 9, 11, 12, 15, dan 17**; enam fitur berperingkat lebih tinggi ditolak karena tercatat redundan, misalnya `GarageArea` dengan `GarageCars`. Alasan historis mengapa tepat 10 fitur ini dipilih, bukan kandidat lain, **`TIDAK DITEMUKAN`**; `docs/LOG_KEPUTUSAN.md` D-01 adalah rekonstruksi retrospektif, bukan catatan rapat.

**Bukti di repo:** `PRD.md:28-33`; `reports/feature_candidates.csv`; `src/config.py:11-127`; `docs/LOG_KEPUTUSAN.md` D-01; `docs/AUDIT_FAKTA.md` §3.4.

**Kesalahan jawaban umum:** “Kami memilih 10 fitur paling penting” tanpa menyebut kriteria kegunaan; mengklaim ada memo keputusan padahal tidak ada.

**Pertanyaan lanjutan:** “Mengapa `ExterQual` yang peringkat 5 tidak masuk 10 fitur?”

---

### Q11. “Apa kriteria sukses proyek, dan mana yang tercapai?”

**Maksud penguji:** Menguji evaluasi terhadap kontrak, bukan hanya metrik model.

**Jawaban ideal:** Target PRD: RMSLE **0,15–0,18**, MAE **≤12% median harga latih**, cakupan rentang **≥80%**, API **<2 detik di luar cold start**, dan E2E Vercel. Capaian: RMSLE **0,149996** di batas bawah target, MAE **10,95%** dari median latih, cakupan **87,67%**, dan CI hijau. Latensi produksi belum diukur (**`ISI SETELAH MODEL FINAL`**), jadi klaim <2 detik hanya berlaku untuk tes lokal di `tests/test_api.py`. E2E ada implementasinya, tetapi screenshot/rekaman live **`TIDAK DITEMUKAN`**.

**Bukti di repo:** `PRD.md:158-166`; `models/model_meta_v1.json`; `tests/test_api.py:137-143`; `docs/AUDIT_FAKTA.md` §5.5 dan §6.5.

**Kesalahan jawaban umum:** “Semua kriteria lulus 100%”; mengklaim latensi produksi sudah diuji.

**Pertanyaan lanjutan:** “Jika RMSLE 0,149996 dianggap tepat di batas, apakah itu benar-benar lulus?”

---

### Q12. “Bagaimana etika dan disclaimer diterapkan?”

**Maksud penguji:** Menguji kesadaran risiko penyalahgunaan.

**Jawaban ideal:** Disclaimer baku: **“Estimasi akademik berbasis data pasar Ames, Iowa (2006–2010). Tidak mencerminkan harga pasar saat ini.”** Teks ini tampil di response API, UI, dan wajib ada di laporan/slide. Etikanya: jangan menyebut hasil sebagai **appraisal resmi**, jangan menyembunyikan batas data, dan jangan memakai angka stub sebagai hasil. Bonus Supabase yang mencatat input anonim **tidak diimplementasikan**, jadi tidak ada klaim logging produksi.

**Bukti di repo:** `PRD.md:9-10`; `api/main.py:53-56`; `frontend/lib/disclaimer.ts:5-6`; `docs/AUDIT_FAKTA.md` §9 butir 6.

**Kesalahan jawaban umum:** “Disclaimer hanya formalitas”; “data pengguna sudah dicatat di database”.

**Pertanyaan lanjutan:** “Apa risiko jika seseorang memakai output ini untuk mengajukan KPR?”

---

### Q13. “Bagaimana manajemen proyek dan pembagian kerjanya?”

**Maksud penguji:** Menguji pemahaman proses tim dan tata kelola.

**Jawaban ideal:** Proyek dijalankan **6 minggu** mengikuti Step 1–5, dengan pembagian **Role 1–5** dan alur branch → PR → status check `test` → squash merge. `AGENTS.md` v1.3 memang menetapkan **0 approval wajib**, jadi tidak ada pelanggaran pada aturan itu; yang lemah adalah review manusia tidak ditegakkan sistem. Ada penyimpangan kepemilikan yang harus diakui: `src/data.py` ditambahkan Role 5 lewat **PR #33**, dan `FactorChart` Role 2 diperbaiki Role 5 lewat **PR #20**. `.mailmap` di **PR #40** menyatukan identitas commit, tetapi belum merged ke `main` saat audit.

**Bukti di repo:** `AGENTS.md` Bagian 1 dan 5; `docs/AUDIT_FAKTA.md` §2 dan §8.1 (D8, D10, D11).

**Kesalahan jawaban umum:** “Semua PR direview minimal satu orang” (padahal aturannya 0 approval); “tidak ada yang mengedit file role lain”.

**Pertanyaan lanjutan:** “Apa dampak tata kelola yang lemah terhadap kualitas model?”

---

### Q14. “Apa nilai bisnis dari `top_factors`?”

**Maksud penguji:** Menguji apakah fitur penjelasan punya kegunaan nyata, bukan hiasan.

**Jawaban ideal:** `top_factors` membantu agen menjelaskan **mengapa** taksiran naik/turun, membandingkan properti, dan memprioritaskan renovasi. Contoh default `standar`: `HouseAge` **+13.283**, `KitchenQual` **−4.982**, `Neighborhood` **−2.735**. Nilainya **aproksimasi per fitur dalam USD**, bukan dekomposisi eksak, dan bukan causal effect. UI menyebutnya **“perkiraan pengaruh”** agar tidak disalahartikan.

**Bukti di repo:** `src/explainer.py:71-78,152-163`; `frontend/components/FactorChart.tsx`; `docs/REKOMENDASI_BISNIS.md` Tabel 2; `docs/AUDIT_FAKTA.md` §4.6.

**Kesalahan jawaban umum:** “Faktor-faktor itu menjumlah persis menjadi harga”; “faktor menunjukkan penyebab kausal”.

**Pertanyaan lanjutan:** “Kalau pengguna ingin renovasi dapur, apakah `KitchenQual` bisa dijadikan dasar?”

---

## C. Role 2 — Data Analyst: EDA & QA (6 pertanyaan)

> **Tema yang dicakup:** alasan `log1p`, outlier, NA bermakna vs missing murni, korelasi vs importance, mengapa split di awal, temuan utama EDA.

### Q15. “Mengapa target dan sebagian fitur ditransformasi `log1p`?”

**Maksud penguji:** Menguji alasan statistik, bukan sekadar “biar bagus”.

**Jawaban ideal:** `log1p` dipakai karena `SalePrice` sangat miring: **skew 1,743 turun menjadi 0,125** setelah transformasi. Model linier lebih stabil pada skala log, dan error relatif rumah murah vs mahal lebih sebanding. Target dilatih sebagai `np.log1p(SalePrice)` dan dikembalikan dengan `np.expm1()`. Untuk fitur miring seperti `GrLivArea`, `TotalBsmtSF`, `TotalSF`, dan `LotArea`, `log1p` hanya aktif pada model linear (`for_linear=True`).

**Bukti di repo:** Notebook 01 sel #6; `src/evaluation.py:42-56`; `src/preprocessing.py:50-56,105-117`; `PRD.md:43`.

**Kesalahan jawaban umum:** “Semua fitur di-log tanpa kecuali”; “`log1p` dipakai agar R² naik”.

**Pertanyaan lanjutan:** “Mengapa Random Forest tidak memakai `log1p` pada fiturnya?”

---

### Q16. “Bagaimana outlier ditangani, dan mengapa hanya di data latih?”

**Maksud penguji:** Menguji aturan outlier dan anti-leakage.

**Jawaban ideal:** Aturan EDA: **`GrLivArea > 4000` dan `SalePrice < 300000`**. Hasilnya dua rumah ditandai: **Id 524** (4.676 sq ft, US$184.750) dan **Id 1299** (5.642 sq ft, US$160.000); keduanya `SaleCondition=Partial`. **Id 1183** (4.476 sq ft, US$745.000) **tidak dibuang** karena harganya wajar tinggi. Pembuangan hanya dari data latih, dan korelasi `GrLivArea`–`SalePrice` naik dari **0,6957 ke 0,7285** setelah outlier ditandai.

**Bukti di repo:** Notebook 01 sel #15 dan #17; Notebook 03 sel #4; `reports/outliers_flagged.csv`.

**Kesalahan jawaban umum:** “Semua outlier dibuang dari seluruh data”; “Id 1183 juga dibuang karena luasnya besar”.

**Pertanyaan lanjutan:** “Apa risiko jika outlier dibuang dari test set juga?”

---

### Q17. “Apa beda `NA` bermakna dan missing murni? Mengapa penting?”

**Maksud penguji:** Menguji pemahaman data domain Ames.

**Jawaban ideal:** Di Ames ada **15 kolom `NA` bermakna** “fasilitas tidak ada”, **4 kolom missing murni**, dan **0 campuran**. Contoh bermakna: `PoolQC`, `FireplaceQu`, `GarageType`, `BsmtQual`; contoh missing murni: `LotFrontage`, `MasVnrType`, `MasVnrArea`, `Electrical`. Yang bermakna diisi kategori **`'None'`** atau 0, sedangkan missing murni diimputasi median/modus di dalam pipeline. Jebakan besar: `pd.read_csv()` default mengubah teks sah `'None'` pada `MasVnrType` menjadi NaN—**864 nilai hilang di data latih**; setelah pembacaan benar, tersisa **677 kategori `'None'` sah** dan **6 missing murni**.

**Bukti di repo:** Notebook 01 sel #2, #10, #29; `src/data.py`; `src/preprocessing.py:17-33`; `reports/na_mapping.csv`; `docs/AUDIT_FAKTA.md` §3.2.

**Kesalahan jawaban umum:** “Semua NA diimputasi median”; “`'None'` sama dengan NaN”; “864 adalah jumlah missing murni `MasVnrType`”.

**Pertanyaan lanjutan:** “Apa dampaknya jika `'None'` berubah menjadi NaN pada model `full`?”

---

### Q18. “Apa beda korelasi dan feature importance? Mengapa tidak cukup salah satu?”

**Maksud penguji:** Menguji kedalaman EDA dan pemahaman multikolinearitas.

**Jawaban ideal:** Korelasi mengukur **asosiasi satu fitur dengan target**, sedangkan importance mengukur **seberapa besar model memakai fitur itu**. Contohnya `Neighborhood`: asosiasinya tinggi **0,7444**, tetapi impurity importance hanya **0,0055** karena 25 kolom one-hot membagi kontribusinya. `OverallQual` tetap peringkat 1 dengan asosiasi **0,8010** dan impurity **0,2282**. Karena itu EDA memakai tiga sinyal—**asosiasi, impurity, dan permutation**—bukan hanya korelasi.

**Bukti di repo:** Notebook 01 sel #20 dan #21; `reports/feature_candidates.csv`; `docs/AUDIT_FAKTA.md` §3.4.

**Kesalahan jawaban umum:** “Fitur dengan korelasi tertinggi otomatis paling penting”; “importance Random Forest selalu bisa dipercaya untuk kategorikal”.

**Pertanyaan lanjutan:** “Mengapa importance `Neighborhood` rendah padahal secara bisnis lokasi sangat penting?”

---

### Q19. “Mengapa split data dilakukan di awal, sebelum EDA?”

**Maksud penguji:** Menguji pencegahan data leakage.

**Jawaban ideal:** Split dilakukan di awal agar **tidak ada informasi test** yang bocor ke EDA, pemilihan fitur, atau penentuan outlier. Setelah split **1.168/292**, Notebook 01 menghapus `X_test`/`y_test` dan hanya memakai data latih. Outlier juga hanya dibuang dari train, dan kedua skenario memakai split yang sama. Test kemudian dievaluasi **sekali** setelah model dipilih dari CV, bukan dipakai untuk memilih fitur atau model.

**Bukti di repo:** Notebook 01 sel #4; Notebook 02 sel #3; Notebook 03 sel #4 dan #11; `PRD.md:49-52`; `AGENTS.md` Bagian 2.5.

**Kesalahan jawaban umum:** “EDA dulu semua data, baru split”; “test dipakai untuk memilih fitur”.

**Pertanyaan lanjutan:** “Kalau EDA hanya data latih, bagaimana Anda tahu data test tidak aneh?”

---

### Q20. “Apa temuan utama EDA?”

**Maksud penguji:** Menguji ringkasan insight, bukan daftar grafik.

**Jawaban ideal:** Temuan utama: data **1.460 × 81**; `SalePrice` miring (**skew 1,743**); **15 `NA` bermakna** dan **4 missing murni**; **dua outlier ekstrem**; serta fitur teratas `OverallQual`, `GrLivArea`, `YearBuilt`, `GarageCars`. EDA juga menandai **fitur transaksi** yang harus dikecualikan dan pasangan **redundan** seperti `GarageCars` vs `GarageArea`. Hasilnya diekspor ke `reports/feature_candidates.csv` (**79 × 16**) dan gambar 300 DPI. Temuan ini menjadi dasar Role 1 memilih 10 fitur.

**Bukti di repo:** Notebook 01 sel #2, #6, #10, #15, #20, #24, #29; `reports/feature_candidates.csv`; `reports/figures/`.

**Kesalahan jawaban umum:** “EDA hanya membuat grafik”; “semua fitur penting”.

**Pertanyaan lanjutan:** “Temuan mana yang paling mengubah keputusan modeling?”

---

## D. Role 3 — Data Engineer: Preprocessing & Feature Engineering (6 pertanyaan)

> **Tema yang dicakup:** one-hot vs ordinal, data leakage, Pipeline, `TotalSF`/`HouseAge`, alasan `YearBuilt` dibuang, `handle_unknown`, scaling hanya untuk model linear, serialisasi `joblib` dan transformer kustom.

### Q21. “Kapan memakai one-hot dan kapan ordinal encoding?”

**Maksud penguji:** Menguji pemahaman jenis data kategorikal.

**Jawaban ideal:** **One-hot** dipakai untuk kategori **nominal** seperti `Neighborhood` (25 kategori → 25 kolom 0/1) karena tidak ada urutan. **Ordinal** dipakai untuk kualitas berurutan seperti `KitchenQual` (`Po < Fa < TA < Gd < Ex`) agar urutannya terbaca model. Output `ui10` menjadi **35 kolom**: 9 numerik + 1 ordinal + 25 one-hot. Pada `full`, kualitas ordinal memakai urutan dengan `'None'` di level terendah; label encoding biasa untuk `Neighborhood` akan menciptakan urutan palsu.

**Bukti di repo:** `src/preprocessing.py:141-189,215-218`; Notebook 02 sel #5 dan #7; `docs/PROJECT_GUIDE.md` §6.4.

**Kesalahan jawaban umum:** “Semua kategorikal memakai one-hot”; “ordinal sama dengan label encoding biasa”.

**Pertanyaan lanjutan:** “Mengapa `MSSubClass` diperlakukan sebagai kategorikal, bukan angka?”

---

### Q22. “Bagaimana pipeline mencegah data leakage?”

**Maksud penguji:** Menguji pemahaman `fit` vs `transform`.

**Jawaban ideal:** Semua imputer, encoder, dan scaler berada **di dalam `Pipeline`**, dan hanya di-`fit` pada data latih atau lipatan latih saat CV. Split dilakukan sebelum EDA, outlier hanya dari train, dan test tidak dipakai untuk memilih model. `AmesColumnSelector` memilih kolom **berdasarkan nama**, bukan urutan, sehingga tidak ada pergeseran kolom. Pada kode interval saat ini, persentil **5–95 ditetapkan sejak awal** dan cakupan test hanya dilaporkan sekali, bukan dipakai untuk menyetel interval.

**Bukti di repo:** `src/preprocessing.py:122-302`; `PRD.md:49-53`; `AGENTS.md` Bagian 2.5; Notebook 03 sel #14; `docs/AUDIT_FAKTA.md` §4.5.

**Kesalahan jawaban umum:** “Imputer di-fit di seluruh data agar statistiknya lebih stabil”; “test boleh dipakai untuk tuning selama tidak untuk training”.

**Pertanyaan lanjutan:** “Apa bedanya `fit_transform` pada train dan `transform` pada test?”

---

### Q23. “Mengapa membuat `TotalSF` dan `HouseAge`, lalu membuang `YearBuilt`?”

**Maksud penguji:** Menguji feature engineering dan kolinearitas.

**Jawaban ideal:** `TotalSF = GrLivArea + TotalBsmtSF` menggabungkan luas hunian dan basement; `HouseAge = 2010 − YearBuilt` memakai **`REF_YEAR` tetap** dari config. Setelah `HouseAge` dibuat, `YearBuilt` **dibuang** karena `HouseAge` adalah turunan linear sempurna—mempertahankan keduanya menyebabkan **kolinearitas** dan atribusi ganda. `REF_YEAR=2010` dipilih agar konsisten dengan periode data, bukan `datetime.now()`. Konsekuensinya, rumah setelah 2010 tidak cocok untuk model ini.

**Bukti di repo:** `src/features.py:11-42`; `src/config.py:4`; Notebook 03 sel #4; `PRD.md:48`.

**Kesalahan jawaban umum:** “`YearBuilt` dibuang karena tidak penting”; “`HouseAge` memakai tahun sekarang”.

**Pertanyaan lanjutan:** “Apa yang terjadi pada koefisien jika `YearBuilt` dan `HouseAge` dipakai bersama?”

---

### Q24. “Mengapa scaling dan `log1p` fitur hanya aktif untuk model linear?”

**Maksud penguji:** Menguji alasan `for_linear` dan pemahaman kebutuhan tiap algoritma.

**Jawaban ideal:** **`StandardScaler` dan `log1p` pada fitur miring hanya aktif jika `for_linear=True`**; OLS/Ridge/Lasso memakainya, Random Forest tidak. Pohon keputusan tidak membutuhkan skala seragam karena splits bekerja pada urutan nilai, sehingga scaling hanya menambah kompleksitas tanpa manfaat konseptual. `log1p` pada fitur membantu model linear menangani distribusi miring, tetapi tidak wajib untuk pohon. Pemisahan `for_linear` juga menjaga pipeline `ui10` tetap **35 kolom** di kedua mode.

**Bukti di repo:** `src/preprocessing.py:50-56,105-117`; Notebook 02 sel #5; Notebook 03 sel #6; `tests/test_preprocessing.py`.

**Kesalahan jawaban umum:** “Kategori baru selalu error”; “semua model perlu scaling”; “Random Forest juga harus memakai `log1p`”.

**Pertanyaan lanjutan:** “Mengapa `unknown_value=-1` dipilih, bukan 0?”

---

### Q25. “Bagaimana menangani kategori tak dikenal dan urutan kolom yang berbeda?”

**Maksud penguji:** Menguji ketahanan pipeline saat inference.

**Jawaban ideal:** Kategori tak dikenal tidak membuat pipeline error: ordinal memakai **`handle_unknown='use_encoded_value'`** dengan `unknown_value=-1`, dan one-hot memakai **`handle_unknown='ignore'`** sehingga menghasilkan vektor nol. Namun API tetap menolak kategori di luar daftar lewat **`Literal[...]`**, jadi jalur normal adalah **422**, bukan prediksi dengan kategori asing. Urutan kolom tidak menjadi masalah karena `AmesColumnSelector` memilih **berdasarkan nama**. Ini mencegah training–inference mismatch.

**Bukti di repo:** `src/preprocessing.py:169-184`; `src/preprocessing.py:59-91`; `api/schemas.py:17-43`; `tests/test_preprocessing.py`; `tests/test_api.py`.

**Kesalahan jawaban umum:** “Kategori baru selalu error”; “urutan kolom harus sama persis”; “API mengoreksi kategori asing otomatis”.

**Pertanyaan lanjutan:** “Mengapa `unknown_value=-1` dipilih, bukan 0?”

---

### Q26. “Bagaimana menjamin transformer bisa diserialisasi `joblib`?”

**Maksud penguji:** Menguji pemahaman error serialization yang sering muncul.

**Jawaban ideal:** Serialisasi aman karena **tidak ada `lambda` atau kelas kustom di notebook**; semua transformer ada di `src/features.py` dan `src/preprocessing.py`. `HouseFeatureEngineer` mewarisi **`BaseEstimator, TransformerMixin`** dan punya `get_feature_names_out()`. `log1p` memakai fungsi bernama **`_clip_non_negative_log1p`**, bukan `lambda`, sehingga bisa di-pickle. Ada tes **round-trip `joblib`** dan tes memuat artefak di **proses bersih** (`tests/test_preprocessing.py`, `tests/test_artifact.py`), serta `scripts/check_notebooks.py` di CI.

**Bukti di repo:** `src/features.py:11-42`; `src/preprocessing.py:54-56`; `tests/test_preprocessing.py`; `tests/test_artifact.py`; `scripts/check_notebooks.py`; `AGENTS.md` Bagian 2.1.

**Kesalahan jawaban umum:** “`lambda` aman karena hanya fungsi kecil”; “kelas di notebook bisa dipickle asal nama filenya sama”.

**Pertanyaan lanjutan:** “Apa error yang muncul jika `joblib.load` tidak menemukan kelas kustom?”

---

## E. Role 4 — ML Modeler & Evaluator (8 pertanyaan)

> **Tema yang dicakup:** OLS vs Ridge/Lasso vs Random Forest, cross-validation, tuning, RMSLE, MAE, R², overfitting, Skenario 1 vs 2, interval out-of-fold dan cakupannya, SHAP dan keterbatasannya.

### Q27. “Apa beda OLS, Ridge, Lasso, dan Random Forest?”

**Maksud penguji:** Menguji dasar algoritma dan alasan pemilihan.

**Jawaban ideal:** **OLS** meminimalkan error kuadrat tanpa penalti; **Ridge** menambah penalti **L2** yang mengecilkan koefisien; **Lasso** memakai penalti **L1** yang bisa menolkan koefisien. **Random Forest** adalah kumpulan pohon yang menangkap interaksi non-linier, tetapi lebih sulit dijelaskan dan lebih besar. Di proyek ini, Ridge menang di CV Skenario 2 (**0,134129**), diikuti Lasso (**0,134279**), OLS (**0,134313**), dan RF (**0,141980**). Di Skenario 1, Lasso justru menang tipis (**0,109043** vs Ridge **0,109151**).

**Bukti di repo:** Notebook 03 sel #6 dan #8; `docs/PROJECT_GUIDE.md` §6.5; `models/model_meta_v1.json`.

**Kesalahan jawaban umum:** “Ridge dan Lasso sama saja”; “Random Forest selalu lebih akurat”.

**Pertanyaan lanjutan:** “Kapan Lasso lebih berguna daripada Ridge?”

---

### Q28. “Bagaimana cross-validation dan pemilihan model dilakukan?”

**Maksud penguji:** Menguji protokol evaluasi dan pencegahan test leakage.

**Jawaban ideal:** CV memakai **`KFold(n_splits=5, shuffle=True, random_state=42)`** pada data latih, dengan scoring **`neg_root_mean_squared_error`** pada target log—setara RMSLE. **`GridSearchCV`** mencari hyperparameter di dalam lipatan latih, dan model final dipilih dari **CV Skenario 2**, bukan test. Kandidat dalam **1%** skor terbaik dipilih yang **paling sederhana** (`complexity=1` untuk model linear, `2` untuk Random Forest); hasilnya Ridge. Test set baru dievaluasi **sekali** setelah model dipilih.

**Bukti di repo:** Notebook 03 sel #6, #8, dan #11; `PRD.md:52`; `AGENTS.md` Bagian 2.5.

**Kesalahan jawaban umum:** “Model dipilih dari skor test”; “CV dilakukan di seluruh data”.

**Pertanyaan lanjutan:** “Mengapa memilih yang paling sederhana dalam 1% terbaik, bukan yang skornya paling rendah?”

---

### Q29. “Bagaimana tuning dan pengendalian overfitting?”

**Maksud penguji:** Menguji praktik tuning dan kesadaran overfitting.

**Jawaban ideal:** Tuning Ridge memakai **`alpha`** pada `np.logspace(-2, 3, 11)`, Lasso pada `np.logspace(-4, -1, 8)`, dan Random Forest pada **`max_depth` 8/10/12**, **`min_samples_leaf` 1/3/5**, serta **`max_features` 0.5/1.0**. Overfitting dikendalikan lewat **CV**, **regularisasi Ridge/Lasso**, dan **batas kompleksitas RF** (`n_estimators=100`, `max_depth≤12`). RF tetap kalah di CV Skenario 2, jadi tidak dipilih. Gap CV **0,134129** vs test **0,149996** sekitar **0,0159**; ini wajar untuk satu test split, tetapi tetap dilaporkan, bukan disembunyikan.

**Bukti di repo:** Notebook 03 sel #6, #8, #11; `AGENTS.md` Bagian 2.7; `docs/PROJECT_GUIDE.md` §6.6.

**Kesalahan jawaban umum:** “Tuning dilakukan di test agar hasilnya optimal”; “Random Forest tidak bisa overfit”; “gap 0,016 membuktikan overfit berat”.

**Pertanyaan lanjutan:** “Apa tanda overfitting yang Anda cari di kurva CV?”

---

### Q30. “Apa itu RMSLE, dan bagaimana menafsirkan 0,149996?”

**Maksud penguji:** Menguji interpretasi metrik utama.

**Jawaban ideal:** **RMSLE** adalah *Root Mean Squared Logarithmic Error*, yaitu **RMSE pada skala log**. Karena target sudah `log1p`, nilainya dihitung langsung dari residual skala log. RMSLE test model produksi **0,149996**; angka ini menunjukkan **error relatif pada skala log**, bukan “setiap prediksi salah 15%”. RMSLE juga memberi penalti lebih seimbang antara rumah murah dan mahal dibanding RMSE USD.

**Bukti di repo:** `src/evaluation.py:42-44`; Notebook 03 sel #11; `models/model_meta_v1.json`.

**Kesalahan jawaban umum:** “RMSLE 0,15 = akurasi 85%”; “RMSLE sama dengan MAPE”.

**Pertanyaan lanjutan:** “Mengapa tidak memakai RMSE USD saja sebagai metrik utama?”

---

### Q31. “Apa beda MAE, RMSE, dan R²? Bagaimana menafsirkan angkanya?”

**Maksud penguji:** Menguji literasi metrik.

**Jawaban ideal:** **MAE** adalah rata-rata selisih absolut dalam USD: **18.063,39**. **RMSE** juga dalam USD tetapi memberi penalti lebih besar pada error ekstrem: **29.255,77**. **R²** mengukur proporsi variansi yang dijelaskan: **0,888414** di skala USD. R² **bukan akurasi klasifikasi**, dan semua angka ini berasal dari test **292 baris**, bukan seluruh data.

**Bukti di repo:** `src/evaluation.py:47-56`; `models/model_meta_v1.json`; Notebook 03 sel #11; `docs/AUDIT_FAKTA.md` §4.4.

**Kesalahan jawaban umum:** “R² 0,8884 = akurasi 88,84%”; “MAE dan RMSE selalu sama”.

**Pertanyaan lanjutan:** “Mengapa RMSE lebih besar dari MAE, dan apa artinya?”

---

### Q32. “Apa beda Skenario 1 dan Skenario 2? Mengapa keduanya perlu?”

**Maksud penguji:** Menguji pemahaman benchmark vs model produksi.

**Jawaban ideal:** **Skenario 1** memakai semua fitur dataset sebagai **upper-bound benchmark**; **Skenario 2** hanya **10 fitur UI** plus `TotalSF`/`HouseAge` sebagai **model produksi**. Benchmark full (Lasso) mencapai RMSLE test **0,1259**, sedangkan produksi (Ridge) **0,149996**, selisih **0,0241**. Benchmark lebih akurat, tetapi bukan produk karena pengguna tidak bisa mengisi 79 fitur. Pipeline benchmark **tidak diekspor**, jadi angkanya ada di meta dan dapat dibangun ulang lewat `scripts/reproduce_results.py`, tetapi tidak bisa dimuat langsung sebagai artefak.

**Bukti di repo:** Notebook 03 sel #11 dan #19; `PRD.md:44-46`; `models/model_meta_v1.json`; `scripts/reproduce_results.py`; `docs/AUDIT_FAKTA.md` §8.1 (D17).

**Kesalahan jawaban umum:** “Benchmark adalah model yang dipakai pengguna”; “selisihnya tidak penting”.

**Pertanyaan lanjutan:** “Kalau benchmark tidak diekspor, apakah angkanya boleh dikutip?”

---

### Q33. “Bagaimana interval prediksi dihitung, dan apakah cakupannya memenuhi target?”

**Maksud penguji:** Menguji pemahaman ketidakpastian dan kejujuran evaluasi.

**Jawaban ideal:** Interval dihitung dari **residual out-of-fold** data latih via `cross_val_predict`, lalu diambil **persentil 5 dan 95**. Nilainya **`q_low=-0,209296…`** dan **`q_high=0,192383…`**, dengan nominal coverage **90%**. Saat inference: **`low=expm1(pred+q_low)`** dan **`high=expm1(pred+q_high)`**, dijamin `0 ≤ low ≤ pred ≤ high`. Cakupan test **87,67%**, di atas target **80%**; pada kode saat ini persentil ditetapkan sejak awal dan cakupan test hanya dilaporkan, tidak dipakai untuk menyetel ulang interval.

**Bukti di repo:** `src/evaluation.py:67-101`; Notebook 03 sel #14; `models/model_meta_v1.json`; `docs/AUDIT_FAKTA.md` §4.5.

**Kesalahan jawaban umum:** “Interval memakai residual in-sample”; “cakupan 90% berarti dijamin 90%”; “interval disetel dari test” (padahal kode saat ini tidak).

**Pertanyaan lanjutan:** “Mengapa residual out-of-fold lebih jujur daripada residual in-sample?”

---

### Q34. “Apa itu SHAP, dan apa keterbatasannya di proyek ini?”

**Maksud penguji:** Menguji pemahaman explainability dan batas klaimnya.

**Jawaban ideal:** Untuk Random Forest, explainer memakai **`shap.TreeExplainer`**; untuk Ridge/Lasso, kontribusi **koefisien × selisih dari rata-rata background**. Model produksi Ridge memakai **`linear_coef`**, bukan SHAP. Kontribusi dihitung di ruang transformasi, lalu kolom **one-hot dijumlahkan kembali** ke fitur asal dan dikonversi ke USD. Hasilnya **aproksimasi per fitur**, tidak menjumlah persis ke selisih harga, dan **bukan causal effect**.

**Bukti di repo:** `src/explainer.py:7-9,42-78,93-119,152-163`; Notebook 03 sel #16; `models/model_meta_v1.json`; `docs/AUDIT_FAKTA.md` §4.6.

**Kesalahan jawaban umum:** “SHAP membuktikan sebab-akibat”; “kontribusi semua fitur pasti berjumlah sama dengan selisih harga”.

**Pertanyaan lanjutan:** “Mengapa model linier tidak memakai `TreeExplainer`?”

---

## F. Role 5 — MLOps & Full-Stack Developer (6 pertanyaan)

> **Tema yang dicakup:** arsitektur decoupled, API stateless, validasi Pydantic, CORS, cold start, CI, keamanan, batas platform, mengapa tidak memakai database, skalabilitas.

### Q35. “Mengapa arsitekturnya dipisah (decoupled)?”

**Maksud penguji:** Menguji alasan desain sistem, bukan hanya daftar teknologi.

**Jawaban ideal:** Arsitektur dipisah: **training offline** menghasilkan artefak `joblib` + meta JSON, sedangkan **inference online** memuat artefak itu sekali saat startup. Pemisahan ini membuat API ringan dan stabil, serta memungkinkan training di notebook/Colab tanpa membebani server. Frontend Next.js memanggil API lewat HTTP dan tidak tahu detail model. Deployment aktual memakai **dua project Vercel**, bukan Hugging Face Spaces/Render seperti rencana awal PRD—ini penyimpangan yang dicatat.

**Bukti di repo:** `PRD.md:12-16`; `api/main.py:91-130`; `DEPLOY.md`; `vercel.json`; `frontend/vercel.json`; `docs/AUDIT_FAKTA.md` §8.1 (D1).

**Kesalahan jawaban umum:** “API melatih model setiap request”; “deploy sudah sesuai PRD (HF/Render)”.

**Pertanyaan lanjutan:** “Apa risiko jika training dan inference memakai versi library berbeda?”

---

### Q36. “Apa arti API stateless, dan bagaimana model dimuat?”

**Maksud penguji:** Menguji pemahaman lifecycle dan skalabilitas.

**Jawaban ideal:** API **stateless**: setiap request membawa 10 fitur sendiri dan server tidak menyimpan sesi pengguna. Model dan metadata dimuat **sekali di `lifespan`**, dari **`MODEL_PATH`/`META_PATH`**. Jika load gagal, server tetap hidup, `/health` melaporkan `model_loaded=false`, dan `/predict` membalas **503**. Karena stateless, API mudah diskalakan horizontal, tetapi setiap instance tetap memuat model sendiri.

**Bukti di repo:** `api/main.py:91-130,194-203`; `api/schemas.py:81-84`; `.env.example`; `tests/test_api.py`.

**Kesalahan jawaban umum:** “Model dimuat ulang setiap request”; “server menyimpan riwayat prediksi pengguna”.

**Pertanyaan lanjutan:** “Mengapa `/health` tetap 200 saat model gagal dimuat?”

---

### Q37. “Bagaimana validasi input di API?”

**Maksud penguji:** Menguji konsistensi schema dan penolakan input salah.

**Jawaban ideal:** **`PredictRequest` dibangun otomatis** dari `FEATURES` di `src/config.py`, sehingga daftar fitur tidak ditulis ulang di schema. Kategorikal memakai **`Literal`** (nilai luar daftar → 422), numerik memakai **`strict=True` + `ge/le`** (menolak string, pecahan untuk `int`, dan di luar rentang), serta **`extra='forbid'`** menolak field tambahan. Response juga punya validator invarian **`0 ≤ low ≤ predicted_price ≤ high`** dan `top_factors` maksimal 5. Contoh: `OverallQual=11` menghasilkan **422**.

**Bukti di repo:** `api/schemas.py:17-78`; `src/config.py:11-127`; `tests/test_api.py`; `tests/test_schema_sync.py`.

**Kesalahan jawaban umum:** “Validasi hanya di frontend”; “field tambahan diabaikan saja”.

**Pertanyaan lanjutan:** “Mengapa `strict=True` penting untuk field integer?”

---

### Q38. “Bagaimana CORS dan keamanan dikonfigurasi?”

**Maksud penguji:** Menguji kesadaran keamanan dasar.

**Jawaban ideal:** CORS mengizinkan origin dari **`ALLOWED_ORIGINS`** dan preview Vercel lewat **`ALLOWED_ORIGIN_REGEX`**, dengan metode **GET/POST/OPTIONS** dan header **`Content-Type`**. Tidak ada **`allow_origins=['*']`**; ini sesuai PRD. Rahasia tidak boleh masuk repo: **`.env` di-`.gitignore`**, dan `.env.example` hanya berisi nama variabel atau nilai contoh. Error **500** dibuat generik tanpa stack trace agar tidak membocorkan detail internal. Namun belum ada autentikasi, rate limit, atau API key—ini keterbatasan yang harus disebut.

**Bukti di repo:** `api/main.py:133-146,251-252`; `PRD.md:106`; `.gitignore`; `.env.example`; `tests/test_api.py`; `docs/AUDIT_FAKTA.md` §9 butir 13.

**Kesalahan jawaban umum:** “CORS dibuka `*` agar mudah”; “stack trace aman ditampilkan ke pengguna”; “API sudah aman karena ada CORS”.

**Pertanyaan lanjutan:** “Apa risiko jika `ALLOWED_ORIGINS` lupa diperbarui setelah deploy frontend?”

---

### Q39. “Bagaimana cold start ditangani? Apa batas platformnya?”

**Maksud penguji:** Menguji pemahaman operasional deployment.

**Jawaban ideal:** Cold start Vercel bisa lebih lama pada request pertama; UI memanggil **`/health` setiap 3 detik maksimal 20 kali** (±60 detik) dan menahan prediksi sampai siap. `pyproject.toml` menghindari `shap`/`numba`/`llvmlite` untuk menjaga batas ukuran fungsi Vercel **225 MB**. **Tidak ada database** karena jalur inti stateless; bonus Supabase hanya spesifikasi dan tidak diimplementasikan. `Dockerfile` sekarang valid (`python:3.13-slim`), tetapi bukan jalur produksi dan build/run-nya belum diverifikasi dalam audit.

**Bukti di repo:** `frontend/components/server-status-provider.tsx`; `pyproject.toml`; `Dockerfile:1-16`; `docs/AUDIT_FAKTA.md` §6.1 dan §8.1 (D7); `PRD.md:184-188`.

**Kesalahan jawaban umum:** “Cold start tidak pernah terjadi”; “Dockerfile masih rusak” (sudah diperbaiki); “Supabase sudah dipakai”.

**Pertanyaan lanjutan:** “Mengapa memilih Vercel meski PRD menyebut HF Spaces/Render?”

---

### Q40. “Bagaimana CI dan skalabilitasnya?”

**Maksud penguji:** Menguji praktik MLOps dan batas solusi.

**Jawaban ideal:** CI punya **dua job**: `test` (cek notebook, pytest, tes artefak v1 bila tersedia) dan `frontend` (typecheck, lint, build). Hasil lokal: **217 passed** dan **3 notebook lolos**. Skalabilitas bertumpu pada **API stateless** dan artefak kecil **6,5 KB**, sehingga instance bisa ditambah tanpa state bersama. Batasnya: **cold start**, kuota platform, dan belum ada tes UI otomatis, load test, monitoring, atau laporan coverage—angka produksi untuk itu **`ISI SETELAH MODEL FINAL`**.

**Bukti di repo:** `.github/workflows/ci.yml:1-61`; `api/main.py:91-130`; `models/model_pipeline_v1.joblib` ukuran 6.614 byte; `docs/AUDIT_FAKTA.md` §6.3–§6.4.

**Kesalahan jawaban umum:** “CI hanya menjalankan pytest”; “API sudah diuji pada beban produksi”.

**Pertanyaan lanjutan:** “Apa yang terjadi pada skalabilitas jika model berubah menjadi Random Forest 100 MB?”

---

## G. Lintas-Role (6 pertanyaan)

> **Tema yang dicakup:** perjalanan satu request, input di luar rentang, apakah model berlaku di kota lain, generalisasi, reprodusibilitas, penggunaan AI tools.

### Q41. “Jelaskan perjalanan satu request dari form sampai harga muncul.”

**Maksud penguji:** Menguji pemahaman sistem end-to-end.

**Jawaban ideal:** Browser membuka halaman → **`/health` polling** dan **`/model-info`** → pengguna mengisi 10 fitur → **debounce 600 ms + abort** → **`POST /predict`**. FastAPI memvalidasi dengan Pydantic → memanggil pipeline (**feature engineer + preprocessing + Ridge**) → **`expm1`** → **`apply_interval`** → **`explain()`**. Response berisi harga, rentang, maksimal 5 faktor, metode, versi, dan disclaimer; UI merender HUD, `FactorChart`, dan banner disclaimer. Di jalur normal, frontend tidak menghitung harga sendiri dan model tidak dimuat ulang per request.

**Bukti di repo:** `frontend/app/page.tsx`; `frontend/components/sims/SimsApp.tsx`; `frontend/lib/use-prediction.ts`; `api/main.py:219-252`; `src/features.py:11-42`; `src/evaluation.py:82-101`; `src/explainer.py`.

**Kesalahan jawaban umum:** “Frontend menghitung harga sendiri”; “satu request langsung memuat model dari disk”.

**Pertanyaan lanjutan:** “Di langkah mana kesalahan input paling mungkin lolos?”

---

### Q42. “Apa yang terjadi jika input di luar rentang atau salah tipe?”

**Maksud penguji:** Menguji konsistensi validasi klien–server.

**Jawaban ideal:** Di UI, validasi klien menandai field di luar rentang dan **tidak mengirim request**. Jika lolos ke API, Pydantic membalas **422**: `OverallQual=11`, kategori tak dikenal, tipe salah, field kurang/lebih. Jika model belum termuat, `/predict` membalas **503**, dan error tak terduga menjadi **500 generik**. **Tidak ada fallback yang mengarang harga** saat input invalid; validasi Pydantic bahkan berjalan sebelum pengecekan model.

**Bukti di repo:** `frontend/lib/validation.ts`; `api/schemas.py:26-43`; `api/main.py:149-154,251-252`; `tests/test_api.py`.

**Kesalahan jawaban umum:** “Server mengoreksi input otomatis”; “input invalid tetap menghasilkan prediksi dengan nilai default”.

**Pertanyaan lanjutan:** “Mengapa 422 lebih tepat daripada 400 di sini?”

---

### Q43. “Apakah model berlaku untuk kota lain?”

**Maksud penguji:** Menguji kesadaran generalisasi geografis.

**Jawaban ideal:** **Tidak.** Model hanya dilatih pada data **Ames, Iowa 2006–2010**, dan PRD melarang klaim untuk kota lain atau pasar saat ini. Perbedaan harga per wilayah, inflasi, suku bunga, dan karakteristik lokal tidak dipelajari model. Untuk kota lain, perlu data lokal, **retraining**, recalibration interval, dan evaluasi ulang. Disclaimer menyatakan batas ini secara eksplisit.

**Bukti di repo:** `PRD.md:9`; `models/model_meta_v1.json`; `frontend/lib/disclaimer.ts:5-6`; `src/config.py` (25 kategori `Neighborhood` Ames).

**Kesalahan jawaban umum:** “Model bisa langsung dipakai karena fiturnya umum”; “cukup ganti mata uang”.

**Pertanyaan lanjutan:** “Apa yang harus diubah pada pipeline jika datanya dari Indonesia?”

---

### Q44. “Seberapa jauh model bisa digeneralisasi?”

**Maksud penguji:** Menguji kejujuran tentang validitas eksternal.

**Jawaban ideal:** Generalisasi terbatas: **satu split 80/20**, test **292 baris**, dan CV 5-fold tanpa banyak pengulangan seed. Angka bisa berubah bila split diulang, dan performa pada properti di luar distribusi latih belum diuji. Split juga acak, bukan temporal, sehingga belum menguji “prediksi tahun berikutnya”. Untuk memperkuat, bisa dipakai **repeated CV**, test eksternal, kalibrasi interval tanpa test, dan monitoring drift; **tidak ada klaim** bahwa model tahan distribution shift.

**Bukti di repo:** Notebook 01 sel #4; Notebook 03 sel #6 dan #11; `docs/PROJECT_GUIDE.md` §9.1–§9.2.

**Kesalahan jawaban umum:** “Karena CV bagus, model pasti bagus di data baru”; “satu test set cukup untuk semua klaim”.

**Pertanyaan lanjutan:** “Bagaimana Anda menguji generalisasi tanpa data kota lain?”

---

### Q45. “Apakah hasilnya reproducible?”

**Maksud penguji:** Menguji praktik reproducibility.

**Jawaban ideal:** Reprodusibilitas dijaga lewat **`random_state=42`**, **`test_size=0.2`**, versi library yang dicatat di meta, dan CI yang menjalankan pytest + cek notebook. Artefak diuji **round-trip** dan dimuat di **proses bersih** oleh `tests/test_artifact.py`. Notebook 02/03 memakai `load_ames_raw()` yang membaca `"None"` dengan benar, dan `full` menghasilkan **261 kolom**. Namun benchmark Skenario 1 **tidak diekspor** sebagai artefak; angkanya dapat dibangun ulang lewat `scripts/reproduce_results.py`, tetapi skrip itu tidak dijalankan di CI.

**Bukti di repo:** `src/config.py:4-7`; `src/data.py`; `models/model_meta_v1.json` `library_versions`; `.github/workflows/ci.yml`; `tests/test_artifact.py`; `scripts/reproduce_results.py`; `docs/AUDIT_FAKTA.md` §8.1 (D17).

**Kesalahan jawaban umum:** “Semua angka bisa dijalankan ulang dari repo tanpa syarat”; “versi library tidak penting”; “notebook masih memakai pembacaan CSV default” (sudah diperbaiki).

**Pertanyaan lanjutan:** “Apa langkah pertama untuk membuat benchmark bisa direproduksi?”

---

### Q46. “Bagaimana penggunaan AI tools dalam proyek ini?”

**Maksud penguji:** Menguji transparansi dan tanggung jawab.

**Jawaban ideal:** AI tools **diperbolehkan**, tetapi aturan `AGENTS.md` tetap berlaku: tanpa `lambda`/kelas kustom di notebook, tanpa leakage, tanpa hardcode path, tanpa rahasia. Penulis PR bertanggung jawab menjalankan **pytest** dan **Restart & Run All** serta bisa menjelaskan kodenya. Template PR meminta **alat AI yang dipakai**, tetapi beberapa PR memiliki body kosong/template sehingga catatannya **`TIDAK DITEMUKAN`**. Jadi kami tidak mengklaim semua penggunaan AI terdokumentasi.

**Bukti di repo:** `AGENTS.md` Bagian 4; `.github/pull_request_template.md`; `docs/AUDIT_FAKTA.md` §9.

**Kesalahan jawaban umum:** “Kami tidak memakai AI”; “AI yang menulis, jadi kami tidak perlu menjelaskan”.

**Pertanyaan lanjutan:** “Bagaimana Anda memverifikasi kode yang dihasilkan AI?”

---

## H. Pertanyaan Jebakan (8 pertanyaan)

> **Fokus penguji:** menguji kejujuran saat jawaban benar terasa “merugikan”.

### Q47. “R² 0,8884 tinggi—berarti model Anda hampir selalu benar, kan?”

**Maksud penguji:** Menjebak agar mengklaim akurasi berlebihan.

**Jawaban ideal:** **Tidak.** R² 0,8884 hanya berarti model menjelaskan sekitar **88,8% variansi** pada test **292 baris**, bukan bahwa 88,8% prediksi pasti benar. R² bisa tinggi meski ada error besar di segmen tertentu, dan satu split bisa kebetulan menguntungkan. Bukti tambahan justru menunjukkan **MAE US$18.063** dan **RMSE US$29.256**, yang lebih konkret untuk menilai error. Karena itu kami tidak menyebutnya “akurasi 88,8%”.

**Bukti di repo:** `models/model_meta_v1.json`; Notebook 03 sel #11; `docs/PROJECT_GUIDE.md` §8.2–§8.3.

**Kesalahan jawaban umum:** “Ya, akurasinya 88,8%”; “R² tinggi berarti tidak ada error besar”.

**Pertanyaan lanjutan:** “Kalau begitu, metrik mana yang paling jujur untuk pengguna?”

---

### Q48. “Mengapa tidak memakai deep learning saja?”

**Maksud penguji:** Menguji alasan pemilihan metode dan kesadaran batas data.

**Jawaban ideal:** Data ini **tabular**, hanya **1.460 baris** dan 81 kolom, dengan hubungan yang sebagian besar bisa ditangkap model linier setelah log target. Deep learning biasanya butuh data lebih besar, tuning lebih mahal, dan interpretabilitasnya lebih sulit untuk kebutuhan penjelasan faktor. CV juga menunjukkan **Ridge mengalahkan Random Forest**, jadi tidak ada dasar empiris untuk mengklaim deep learning lebih baik di sini. **Deep learning belum diuji di repo ini**, sehingga klaim keunggulannya tidak bisa dibuat.

**Bukti di repo:** Notebook 03 sel #6 dan #8; `PRD.md:47`; `docs/PROJECT_GUIDE.md` §6.5 dan §7.2.

**Kesalahan jawaban umum:** “Deep learning pasti lebih akurat”; “Kami tidak punya GPU, itu satu-satunya alasan”.

**Pertanyaan lanjutan:** “Kalau data bertambah 100 kali, apakah pilihan model bisa berubah?”

---

### Q49. “Target cakupan 80%, tetapi nominal interval Anda 90%. Bukankah itu tidak konsisten?”

**Maksud penguji:** Menguji pemahaman perbedaan target empiris dan nominal.

**Jawaban ideal:** Target PRD adalah **cakupan empiris minimal 80%**, bukan nominal 80%. Kami memakai **persentil 5–95** yang nominalnya **90%** sebagai margin desain, lalu mengukur cakupan test; hasilnya **87,67%**. Nominal 80% belum diukur, dan secara umum rentang yang lebih sempit berisiko menurunkan cakupan. Pada kode saat ini persentil ditetapkan sejak awal dan cakupan test hanya dilaporkan, sehingga tidak ada penyetelan interval dari test.

**Bukti di repo:** `PRD.md:163`; Notebook 03 sel #14; `models/model_meta_v1.json` bagian `interval`; `docs/AUDIT_FAKTA.md` §4.5.

**Kesalahan jawaban umum:** “Nominal harus sama dengan target”; “cakupan 90% berarti dijamin 90% di masa depan”; “interval disetel dari test” (padahal kode saat ini tidak).

**Pertanyaan lanjutan:** “Bagaimana memperbaiki interval agar lebih tepat per rumah tanpa mengintip test?”

---

### Q50. “SHAP tidak menjumlah persis ke selisih harga. Berarti penjelasan Anda salah, ya?”

**Maksud penguji:** Menjebak agar membela diri atau mengakui kesalahan yang tidak tepat.

**Jawaban ideal:** **Tidak salah**, karena `impact_usd` memang didefinisikan sebagai **aproksimasi per fitur**, bukan dekomposisi eksak. Penyebabnya: konversi **`expm1(base+contrib)−expm1(base)`** tidak linier, dan kolom **one-hot digabung kembali** ke fitur asal sehingga kontribusinya tidak lagi additif sempurna. Tujuannya membantu pengguna melihat fitur mana yang mendorong naik/turun, bukan menghitung ulang harga. UI menyebut **“perkiraan pengaruh”**, dan model produksi Ridge memakai **`linear_coef`**, bukan SHAP.

**Bukti di repo:** `src/explainer.py:71-78`; `frontend/components/FactorChart.tsx`; `PRD.md:59-64`; `docs/AUDIT_FAKTA.md` §4.6.

**Kesalahan jawaban umum:** “Harusnya menjumlah persis, jadi ada bug”; “SHAP adalah causal inference”.

**Pertanyaan lanjutan:** “Metode apa yang bisa memberi dekomposisi eksak, dan apa biayanya?”

---

### Q51. “Apakah ada data leakage dalam proyek ini?”

**Maksud penguji:** Menguji kejujuran tentang pelanggaran protokol.

**Jawaban ideal:** Pada kode saat ini, leakage utama sudah dicegah: split di awal, EDA hanya data latih, outlier hanya train, preprocessing di dalam pipeline, dan model dipilih dari CV bukan test. Interval memakai residual **out-of-fold** data latih dengan persentil 5–95 yang ditetapkan sejak awal; cakupan test hanya dilaporkan sekali. Satu catatan historis: `docs/LOG_KEPUTUSAN.md` D-05 menyebut bahwa menurut audit versi lama notebook pernah menyetel interval dari cakupan test, tetapi kode yang terbaca sekarang (sel #14) sudah menyatakan persentil ditetapkan dari awal. Bug pembacaan CSV yang mengubah `'None'` menjadi NaN adalah masalah **kualitas data**, bukan leakage, dan sudah diperbaiki lewat `src/data.py`.

**Bukti di repo:** `PRD.md:49-53`; Notebook 01 sel #4; Notebook 03 sel #4 dan #14; `src/data.py`; `docs/AUDIT_FAKTA.md` §3.2 dan §4.5; `docs/LOG_KEPUTUSAN.md` D-05.

**Kesalahan jawaban umum:** “Tidak ada leakage sama sekali” tanpa nuansa historis; “kebocoran interval masih terjadi” padahal kode saat ini tidak; “bug CSV adalah leakage”.

**Pertanyaan lanjutan:** “Apa dampak test peeking pada klaim cakupan 87,67% jika versi lama dipakai?”

---

### Q52. “Apakah model ini adil untuk semua lingkungan (`Neighborhood`)?”

**Maksud penguji:** Menguji kesadaran bias dan keterbatasan evaluasi.

**Jawaban ideal:** **Belum ada audit keadilan per lingkungan**; metrik yang ada agregat di seluruh test. `Neighborhood` di-one-hot, tetapi model bisa lebih akurat untuk lingkungan yang banyak di data latih dan kurang akurat untuk yang jarang. Ini risiko **bias distribusi** yang harus diuji dengan error per kelompok, bukan diasumsikan adil. Angka error per `Neighborhood` belum ada: **`ISI SETELAH MODEL FINAL`**.

**Bukti di repo:** `src/preprocessing.py:141-189`; Notebook 01 sel #20; `reports/feature_candidates.csv`; `docs/AUDIT_FAKTA.md` §8.2.

**Kesalahan jawaban umum:** “Karena memakai `Neighborhood`, model otomatis adil”; “tidak ada bias karena tidak memakai ras”.

**Pertanyaan lanjutan:** “Metrik apa yang akan Anda hitung untuk menguji keadilan?”

---

### Q53. “Apa kontribusi nyata setiap anggota? Jangan hanya bilang ‘semua bekerja’.”

**Maksud penguji:** Menguji kejujuran atribusi dan pemahaman artefak.

**Jawaban ideal:** Kontribusi paling jelas terlihat dari **artefak**: Role 2 untuk data/EDA/tes, Role 3 untuk config/pipeline, Role 4 untuk modeling/artefak, Role 5 untuk API/UI/CI, dan Role 1 untuk kontrak bisnis. Audit mencatat `git shortlog` dengan `.mailmap`: `kaniaa-kr` 56 commit, `Shalwa Nafiisa` 8, `aull251` 8, dan `Veer` 5. Audit juga mencatat penyimpangan lintas role, misalnya `src/data.py` ditambahkan Role 5 lewat PR #33 dan `FactorChart` Role 2 diperbaiki Role 5 lewat PR #20. Kami menilai kontribusi dari **file, commit, dan PR**, bukan dari klaim lisan; header Notebook 01 menulis “Role 2 · Awa”, tetapi nama itu tidak muncul di `git shortlog` sehingga tidak dipakai sebagai klaim.

**Bukti di repo:** `AGENTS.md` Bagian 1; `docs/AUDIT_FAKTA.md` §1.2 dan §2; `.mailmap` (PR #40, belum merged).

**Kesalahan jawaban umum:** “Semua kontribusinya sama besar” tanpa bukti; menyebut nama tanpa merujuk artefak.

**Pertanyaan lanjutan:** “Siapa yang paling bertanggung jawab atas bug pembacaan CSV?”

---

### Q54. “Apa yang akan Anda ubah jika punya waktu lagi?”

**Maksud penguji:** Menguji prioritas dan kesadaran teknis.

**Jawaban ideal:** Prioritas pertama: **ekspor pipeline benchmark** agar angka **0,1259** bisa dimuat dan direproduksi langsung, lalu jalankan **validasi temporal** dan **repeated CV**. Kedua: kalibrasi interval per segmen atau **conformal prediction**, serta analisis error per segmen harga dan `Neighborhood` untuk menjawab fairness. Ketiga: tambah **logging prediksi anonim + monitoring drift**, **rate limit/auth** minimal, dan tes UI otomatis. Setelah itu baru pertimbangkan fitur tambahan, model non-linear yang lebih kaya, dan pembaruan dokumentasi model card/data card.

**Bukti di repo:** `docs/PROJECT_GUIDE.md` §9.5; `docs/AUDIT_FAKTA.md` §9; `scripts/reproduce_results.py`.

**Kesalahan jawaban umum:** “Menambah deep learning” tanpa alasan; “tidak ada yang perlu diubah”.

**Pertanyaan lanjutan:** “Dari daftar itu, mana yang bisa diselesaikan dalam satu hari?”

---

## Lampiran A — Rujukan cepat

| Kebutuhan | File |
|---|---|
| Kontrak produk, target, API | `PRD.md` |
| Aturan teknis & kepemilikan | `AGENTS.md` |
| Audit lengkap + bukti | `docs/AUDIT_FAKTA.md` |
| Panduan presentasi | `docs/PROJECT_GUIDE.md` |
| Log keputusan | `docs/LOG_KEPUTUSAN.md` |
| Rekomendasi bisnis | `docs/REKOMENDASI_BISNIS.md` |
| Metrik & interval model asli | `models/model_meta_v1.json` |
| Bukti stub | `models/model_meta_stub.json` |
| CV, test, interval, explainer | Notebook 03 sel #6, #8, #11, #14, #16, #18, #19 |
| EDA, NA, outlier, ranking | Notebook 01 sel #2, #4, #6, #10, #15, #20, #24, #29 |
| Shape pipeline | Notebook 02 sel #5 dan #7 |
| Pipeline & encoding | `src/preprocessing.py`; `src/features.py` |
| Metrik & interval | `src/evaluation.py` |
| Explainer | `src/explainer.py` |
| API & schema | `api/main.py`; `api/schemas.py` |
| UI & hooks | `frontend/components/sims/*`; `frontend/lib/*` |
| Deployment aktual | `DEPLOY.md`; `vercel.json`; `frontend/vercel.json` |
| CI | `.github/workflows/ci.yml` |

## Lampiran B — Kalimat penutup universal

> “Itu tidak ada atau belum terverifikasi di repo; saya tidak akan menebak. Yang bisa saya tunjukkan adalah [path/angka yang benar], dan ini keterbatasannya.”

**Tiga kalimat yang aman dipakai saat terdesak:**

1. “Model ini membantu estimasi awal, bukan menggantikan appraisal.”
2. “Kami memilih 10 fitur untuk usability, dan kami melaporkan bahwa benchmark semua fitur lebih akurat.”
3. “Yang belum selesai adalah slide, laporan akhir, bukti live terbaru, dan monitoring; kami tidak mengklaim itu sudah ada.”

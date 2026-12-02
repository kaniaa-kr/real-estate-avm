# Rekomendasi Bisnis — AVM Ames v1

**Pemilik:** Role 1 (Project Lead & Business Strategist)
**Tanggal:** 2026-12-03
**Model:** `models/model_pipeline_v1.joblib` (Ridge, `model_version = v1`)
**Metadata:** `models/model_meta_v1.json`
**Metode penjelasan:** `linear_coef` (dikonfirmasi dengan `src.explainer.detect_method`)
**Environment:** Python 3.13.13 (`.venv`)

> Dokumen ini menghitung lima skenario yang **dirancang untuk ilustrasi**, bukan rumah nyata. Seluruh harga, rentang, dan faktor berasal dari eksekusi model v1 di repo ini. Skrip perhitungan sementara diletakkan di luar repo dan tidak di-commit.

## Metode singkat

Untuk setiap skenario:

1. Bentuk `DataFrame` satu baris dengan tepat 10 kolom `FEATURE_NAMES` dari `src/config.py`.
2. `pred_log = model.predict(row)`; interval dihitung dengan `src.evaluation.apply_interval(pred_log, q_low, q_high)` memakai `q_low`/`q_high` dari `model_meta_v1.json`.
3. Harga dan batas interval dibulatkan seperti API (`int(round(...))`, lalu di-clamp agar `0 ≤ low ≤ price ≤ high`).
4. `src.explainer.explain(model, row, top_n=5)`; tabel menampilkan **3 faktor teratas** (sudah terurut menurun menurut `|impact_usd|`).

Nilai interval dari meta: `q_low = -0.20929642722291097`, `q_high = 0.19238363046831042`, `nominal_coverage = 0.9`. Cakupan test yang tercatat: `0.8767123287671232` (87,67%).

## Tabel 1 — Input lima skenario

| Fitur | kecil-tua | standar | keluarga | premium | lokasi-berbeda |
| :--- | ---: | ---: | ---: | ---: | ---: |
| `OverallQual` | 4 | 6 | 7 | 9 | 6 |
| `GrLivArea` (sq ft) | 800 | 1500 | 2200 | 3500 | 1500 |
| `TotalBsmtSF` (sq ft) | 500 | 1000 | 1200 | 1800 | 1000 |
| `YearBuilt` | 1950 | 2000 | 2005 | 2008 | 2000 |
| `Neighborhood` | OldTown | CollgCr | NAmes | NridgHt | **IDOTRR** |
| `GarageCars` | 0 | 2 | 2 | 3 | 2 |
| `FullBath` | 1 | 2 | 2 | 3 | 2 |
| `LotArea` (sq ft) | 6000 | 9500 | 11000 | 15000 | 9500 |
| `Fireplaces` | 0 | 1 | 1 | 2 | 1 |
| `KitchenQual` | Fa | TA | Gd | Ex | TA |

Catatan: **lokasi-berbeda** memakai input yang sama persis dengan **standar**; satu-satunya perbedaan adalah `Neighborhood` (`CollgCr` → `IDOTRR`). Ini untuk mengisolasi pengaruh lokasi pada model.

## Tabel 2 — Harga, rentang, dan 3 faktor teratas

Format angka memakai titik sebagai pemisah ribuan (contoh: 76.183 = 76183). Arah "naik/turun" adalah tanda `impact_usd` dari `explain()`.

| Baris | Skenario | Harga (USD) | Rentang (USD) | Faktor #1 | Faktor #2 | Faktor #3 |
| :---: | :--- | ---: | :---: | :--- | :--- | :--- |
| 1 | kecil-tua | 76.183 | 61.796 – 92.345 | `TotalSF` −26.275 (turun) | `OverallQual` −22.390 (turun) | `KitchenQual` −16.119 (turun) |
| 2 | standar | 177.930 | 144.329 – 215.675 | `HouseAge` +13.283 (naik) | `KitchenQual` −4.982 (turun) | `Neighborhood` −2.735 (turun) |
| 3 | keluarga | 249.384 | 202.289 – 302.287 | `TotalSF` +16.607 (naik) | `HouseAge` +15.768 (naik) | `GrLivArea` +13.452 (naik) |
| 4 | premium | 455.410 | 369.408 – 552.019 | `TotalSF` +40.668 (naik) | `OverallQual` +37.489 (naik) | `GrLivArea` +28.811 (naik) |
| 5 | lokasi-berbeda | 171.930 | 139.462 – 208.403 | `HouseAge` +13.283 (naik) | `Neighborhood` −8.204 (turun) | `KitchenQual` −4.982 (turun) |

## Rekomendasi untuk agen dan investor

### R1 — Prioritaskan perbaikan kualitas dan luas pada rumah kecil-tua

- **Rujukan:** Tabel 2 baris 1; Tabel 1 kolom `kecil-tua`.
- Rumah kecil-tua (OverallQual 4, GrLivArea 800, YearBuilt 1950, KitchenQual Fa) diprediksi **USD 76.183** dengan tiga faktor negatif teratas: `TotalSF` −26.275, `OverallQual` −22.390, dan `KitchenQual` −16.119.
- **Saran:** sebelum menetapkan harga jual, agen perlu memeriksa kondisi material, dapur, dan potensi penambahan luas. Ini adalah area yang paling menekan estimasi model, sehingga perbaikan di sana relevan untuk negosiasi. Model **tidak** membuktikan bahwa renovasi akan menaikkan harga sebesar angka tersebut (lihat Batasan).

### R2 — Bandingkan comparable per lingkungan, bukan rata-rata kota

- **Rujukan:** Tabel 2 baris 2 dan baris 5; Tabel 1 kolom `Neighborhood`.
- Dua rumah dengan input identik diprediksi berbeda: **standar di CollgCr = USD 177.930**, **lokasi-berbeda di IDOTRR = USD 171.930**. Selisih prediksi = 177.930 − 171.930 = **USD 6.000**. `Neighborhood` muncul sebagai faktor turun −2.735 di CollgCr dan −8.204 di IDOTRR.
- **Saran:** agen dan investor sebaiknya memakai pembanding (comps) dari lingkungan yang sama, bukan harga rata-rata Ames. Untuk rumah identik, perbedaan lingkungan tetap menghasilkan estimasi yang berbeda.

### R3 — Untuk segmen keluarga, tonjolkan luas total dan usia bangunan

- **Rujukan:** Tabel 2 baris 3; Tabel 1 kolom `keluarga`.
- Rumah keluarga (GrLivArea 2200, TotalBsmtSF 1200, YearBuilt 2005, OverallQual 7) diprediksi **USD 249.384**, dengan faktor naik teratas: `TotalSF` +16.607, `HouseAge` +15.768, dan `GrLivArea` +13.452.
- **Saran:** materi pemasaran dan narasi valuasi untuk segmen keluarga sebaiknya menonjolkan total luas bangunan, luas hunian, dan usia bangunan yang lebih muda. Ketiganya adalah faktor positif terbesar pada skenario ini. Arah positif berarti relatif terhadap rata-rata background data latih, bukan jaminan harga pasar.

### R4 — Segmen premium: verifikasi kualitas dan luas, jangan hanya lokasi

- **Rujukan:** Tabel 2 baris 4 (dibandingkan baris 3); Tabel 1 kolom `premium`.
- Rumah premium (OverallQual 9, GrLivArea 3500, KitchenQual Ex, Neighborhood NridgHt) diprediksi **USD 455.410**, dengan faktor naik teratas `TotalSF` +40.668, `OverallQual` +37.489, dan `GrLivArea` +28.811. Selisih harga terhadap baris keluarga = 455.410 − 249.384 = **USD 206.026**.
- **Saran:** untuk akuisisi premium, investor perlu memverifikasi bahwa kualitas material dan luas bangunan benar-benar sesuai spesifikasi, karena keduanya adalah pendorong terbesar pada skenario ini. Jangan mengandalkan lokasi saja tanpa memeriksa kualitas dan luas.

### R5 — Gunakan rentang prediksi sebagai batas negosiasi, bukan satu angka

- **Rujukan:** kolom "Rentang (USD)" Tabel 2, terutama baris 2 dan baris 4.
- Rentang standar adalah **144.329 – 215.675** (lebar 215.675 − 144.329 = 71.346), sedangkan rentang premium **369.408 – 552.019** (lebar 552.019 − 369.408 = 182.611).
- **Saran:** agen dapat memakai batas bawah sebagai titik awal negosiasi pembeli dan batas atas sebagai plafon tawaran, sambil tetap melakukan inspeksi. Model menghasilkan rentang, bukan harga tunggal yang pasti.

### R6 — Jangan mengekstrapolasi ke kualitas ekstrem di luar skenario yang diuji

- **Rujukan:** Tabel 1 kolom `OverallQual` pada baris 1 (nilai 4) dan baris 4 (nilai 9).
- Skenario yang dihitung memakai `OverallQual` 4 sampai 9. Model tidak diuji di sini untuk kualitas paling ekstrem (mis. 1 atau 10) atau kombinasi di luar data latih.
- **Saran:** untuk properti dengan kualitas sangat rendah/sangat tinggi, agen dan investor harus memvalidasi dengan penilaian lapangan dan comparable, bukan langsung memakai angka model. Lihat Batasan.

## Batasan

1. **Data Ames 2006–2010.** Model dilatih pada data pasar Ames, Iowa, periode tersebut. Hasil tidak mencerminkan kondisi pasar saat ini dan tidak berlaku untuk kota lain.
2. **Pengaruh adalah aproksimasi linear, bukan sebab akibat.** `impact_usd` dihitung dari `coef × (x − rata-rata background)`, lalu dikonversi ke USD. Angka ini adalah perkiraan per fitur, **tidak menjumlah persis** ke selisih harga total, dan **bukan** bukti bahwa mengubah satu fitur akan mengubah harga sebesar itu. Arah "naik/turun" juga relatif terhadap rata-rata background data latih, bukan penilaian absolut "baik/buruk".
3. **Fitur turunan dapat tumpang tindih.** `TotalSF = GrLivArea + TotalBsmtSF` dan `HouseAge = 2010 − YearBuilt` (lihat `src/features.py`). Karena itu `TotalSF` dan `GrLivArea` dapat muncul bersamaan (mis. baris 1, 3, dan 4), dan kontribusinya tidak boleh dijumlahkan sebagai pengaruh independen.
4. **Kualitas tertinggi/terendah di luar data latih tidak boleh diekstrapolasi.** Jangan memakai model untuk nilai di luar rentang data latih atau kombinasi ekstrem yang tidak terwakili; lakukan validasi lapangan.
5. **Estimasi memiliki error.** Pada test set 10 fitur, metadata mencatat RMSLE `0.15`, MAE `18063` USD, RMSE `29256` USD, dan R² `0.8884`. Interval nominal 90% memiliki cakupan test `0.8767123287671232`.
6. **Skenario adalah rancangan ilustratif.** Input pada Tabel 1 tidak berasal dari rumah nyata dan tidak dimaksudkan sebagai appraisal individual.

## Cara mereproduksi

Dari root repo, dengan `.venv` Python 3.13.13:

```python
import json
import joblib
import pandas as pd
from src.config import FEATURE_NAMES
from src.evaluation import apply_interval
from src.explainer import detect_method, explain

model = joblib.load("models/model_pipeline_v1.joblib")
meta = json.load(open("models/model_meta_v1.json"))
row = pd.DataFrame([payload], columns=FEATURE_NAMES)  # payload = satu baris Tabel 1
pred_log = float(model.predict(row)[0])
low, pred, high = apply_interval(pred_log, meta["interval"]["q_low"], meta["interval"]["q_high"])
price = int(round(float(pred)))
factors = explain(model, row, top_n=5)
print(detect_method(model), price, factors[:3])
```

## Referensi

- `models/model_pipeline_v1.joblib`, `models/model_meta_v1.json`
- `src/config.py`, `src/features.py`, `src/evaluation.py`, `src/explainer.py`
- `PRD.md` Bagian 4 (faktor penentu, rentang prediksi, aproksimasi)
- `docs/AUDIT_FAKTA.md` §4.7 (metode `linear_coef`) dan D18

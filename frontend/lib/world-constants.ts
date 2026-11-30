/**
 * Konstanta "dunia" denah untuk world viewport penuh layar.
 *
 * Ukuran petak dan dua warna hijau di bawah ini disalin langsung dari
 * `<pattern id="grassPattern">` di `components/sims/WorldScene.tsx`
 * (32×32, `#589C34`, petak `#5FA63A` opasitas 0.75) supaya pola catur rumput
 * tetap sama persis — bukan warna karangan baru.
 */

/** Ukuran satu petak catur rumput, dalam satuan dunia SVG. */
export const GRASS_TILE = 32;

/** Warna dasar rumput (petak "gelap"). */
export const GRASS_BASE = "#589C34";

/** Warna petak selang-seling (petak "terang"). */
export const GRASS_ALT = "#5FA63A";

/** Opasitas petak selang-seling, sama seperti pattern asli. */
export const GRASS_ALT_OPACITY = 0.75;

/**
 * Setengah lebar/tinggi bidang rumput yang digambar, dalam satuan dunia.
 * Jauh melewati batas pandang terjauh sehingga tepi peta tidak pernah terlihat.
 */
export const WORLD_PAINT_EXTENT = 12000;

/**
 * Batas geser pandang dari titik fokus rumah, dalam satuan dunia.
 * Menjaga pengguna tidak "terbang" ke area kosong di luar lingkungan.
 */
export const WORLD_PAN_EXTENT = 2200;

/** Lebar ruang desain denah asli (viewBox lama `0 0 1200 820`). */
export const DESIGN_WIDTH = 1200;

/** Tinggi ruang desain denah asli. */
export const DESIGN_HEIGHT = 820;

/** Titik fokus kamera awal: pusat rumah utama beserta halamannya. */
export const WORLD_FOCUS = { x: 611, y: 400 } as const;

/** Batas zoom paling jauh (denah mengecil, dunia lebih luas terlihat). */
export const MIN_ZOOM = 0.75;

/** Batas zoom paling dekat. */
export const MAX_ZOOM = 2.6;

/** Faktor zoom untuk tombol + / −. */
export const ZOOM_BUTTON_FACTOR = 1.25;

/**
 * Sensitivitas roda mouse terhadap zoom.
 * Dipakai sebagai eksponen: `exp(-deltaY * sensitivitas)`, sehingga zoom terasa
 * kontinu (bukan melompat per klik) dan hasilnya sama untuk trackpad maupun mouse.
 */
export const ZOOM_WHEEL_SENSITIVITY = 0.0015;

/** Konstanta waktu (ms) easing eksponensial kamera; makin kecil makin gesit. */
export const CAMERA_EASE_MS = 90;

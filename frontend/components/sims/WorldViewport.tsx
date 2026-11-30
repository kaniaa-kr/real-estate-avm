"use client";

import { WorldScene } from "@/components/sims/WorldScene";
import type { FeatureValues } from "@/lib/validation";

export interface WorldViewportProps {
  /** Nilai 10 fitur; seluruh gambar denah mengikuti angka ini. */
  values: FeatureValues;
  /** Batas atas area yang terlihat (bawah HUD), piksel dari atas layar. */
  focusTopPx?: number;
  /** Batas bawah area yang terlihat (atas dock), piksel dari atas layar. */
  focusBottomPx?: number;
}

/**
 * Lapisan dunia (denah rumah) selebar layar penuh.
 *
 * Ditempatkan paling bawah (`z-0`) sehingga pola catur rumput menutupi seluruh
 * layar — termasuk area di belakang HUD dan dock. Lapisan ini sengaja tidak
 * punya warna latar sama sekali: tidak boleh ada blok hijau rata yang muncul
 * ketika SVG tidak menutupi suatu area.
 */
export function WorldViewport({ values, focusTopPx, focusBottomPx }: WorldViewportProps) {
  return (
    <div className="sims-world-viewport">
      <WorldScene
        values={values}
        focusTopPx={focusTopPx}
        focusBottomPx={focusBottomPx}
      />
    </div>
  );
}

export default WorldViewport;

"use client";

import React, { forwardRef, useImperativeHandle } from "react";

import { WorldScene } from "@/components/sims/WorldScene";
import { usePanZoom } from "@/lib/use-pan-zoom";
import type { FeatureValues } from "@/lib/validation";

export interface WorldViewportHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  getScale: () => number;
}

export interface WorldViewportProps {
  /** Nilai 10 fitur; seluruh gambar denah mengikuti angka ini. */
  values: FeatureValues;
  /** Batas atas area yang terlihat (bawah HUD), piksel dari atas layar. */
  focusTopPx?: number;
  /** Batas bawah area yang terlihat (atas dock), piksel dari atas layar. */
  focusBottomPx?: number;
  /** Dipanggil saat persentase zoom berubah. */
  onZoomChange?: (percent: number) => void;
}

/**
 * Lapisan dunia (denah rumah) selebar layar penuh.
 *
 * Dunia hanya ditransformasi lewat satu `translate3d(...) scale(...)` pada
 * pembungkusnya. `WorldScene` dibungkus `React.memo` supaya tidak ikut
 * ter-render ulang setiap kali kamera bergerak.
 */
const MemoWorldScene = React.memo(WorldScene);
MemoWorldScene.displayName = "WorldSceneMemo";

export const WorldViewport = forwardRef<
  WorldViewportHandle,
  WorldViewportProps
>(function WorldViewport(
  { values, focusTopPx, focusBottomPx, onZoomChange },
  ref,
) {
  const { viewportRef, worldRef, handlers, zoomIn, zoomOut, fit, getScale } =
    usePanZoom({ focusTopPx, focusBottomPx, onZoomChange });

  useImperativeHandle(
    ref,
    () => ({ zoomIn, zoomOut, fit, getScale }),
    [fit, getScale, zoomIn, zoomOut],
  );

  return (
    <div
      ref={viewportRef}
      className="sims-world-viewport"
      role="region"
      aria-label="Denah rumah interaktif. Geser dengan mouse atau satu jari, zoom dengan roda, cubit dua jari, tombol plus dan minus, atau tombol panah setelah area ini difokuskan."
      aria-keyshortcuts="+ - 0 ArrowUp ArrowDown ArrowLeft ArrowRight"
      tabIndex={0}
      {...handlers}
    >
      {/* Transformasi kamera ditulis imperatif ke elemen ini. */}
      <div ref={worldRef} className="sims-world-layer">
        <MemoWorldScene values={values} className="pointer-events-none" />
      </div>
    </div>
  );
});

WorldViewport.displayName = "WorldViewport";

export default WorldViewport;

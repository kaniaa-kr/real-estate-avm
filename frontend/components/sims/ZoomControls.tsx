"use client";

import React from "react";

export interface ZoomControlsProps {
  /** Persentase zoom saat ini, mis. 75 untuk 75%. */
  zoomPercent: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  className?: string;
}

/**
 * Pil vertikal zoom di kiri bawah, tepat di atas dock.
 * Semua kontrol adalah <button> sungguhan dengan aria-label dan fokus terlihat.
 */
export function ZoomControls({
  zoomPercent,
  onZoomIn,
  onZoomOut,
  onFit,
  className = "",
}: ZoomControlsProps) {
  return (
    <div
      role="group"
      aria-label="Kontrol zoom denah"
      className={`sims-zoom-pill ${className}`}
    >
      <button
        type="button"
        onClick={onZoomIn}
        aria-label="Perbesar denah"
        title="Perbesar denah (tombol +)"
        className="sims-zoom-pill-btn"
      >
        <span aria-hidden="true">+</span>
      </button>

      <span
        aria-label={`Zoom saat ini ${zoomPercent} persen`}
        className="sims-zoom-pill-value"
      >
        {zoomPercent}%
      </span>

      <button
        type="button"
        onClick={onZoomOut}
        aria-label="Perkecil denah"
        title="Perkecil denah (tombol -)"
        className="sims-zoom-pill-btn"
      >
        <span aria-hidden="true">−</span>
      </button>

      <button
        type="button"
        onClick={onFit}
        aria-label="Sesuaikan denah ke tengah area terlihat"
        title="Fit ke layar (tombol 0)"
        className="sims-zoom-pill-btn sims-zoom-pill-fit"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path
            d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

export default ZoomControls;

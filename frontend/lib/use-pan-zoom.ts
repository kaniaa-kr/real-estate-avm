"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import { DESIGN_HEIGHT, DESIGN_WIDTH } from "@/lib/world-constants";

/** Rentang zoom yang diminta Session B: 40% sampai 250%. */
const DEFAULT_MIN_SCALE = 0.4;
const DEFAULT_MAX_SCALE = 2.5;

/** Faktor satu klik tombol + / −. */
const BUTTON_FACTOR = 1.25;

/** Sensitivitas roda mouse, dipakai sebagai eksponen supaya mulus. */
const WHEEL_SENSITIVITY = 0.0015;

/** Konstanta easing animasi kamera (ms). */
const EASE_MS = 90;

/** Jarak geser satu tekan tombol panah (piksel layar). */
const KEY_PAN_STEP = 72;

/** Sisa ruang agar titik fokus rumah tidak bisa keluar layar sepenuhnya. */
const EDGE_MARGIN = 24;

interface Camera {
  /** Skala CSS, 0.4 – 2.5. */
  scale: number;
  /** Geser kamera dalam piksel layar, relatif terhadap pusat viewport. */
  x: number;
  y: number;
}

export interface UsePanZoomOptions {
  minScale?: number;
  maxScale?: number;
  /** Batas atas area yang terlihat (bawah HUD), piksel dari atas layar. */
  focusTopPx?: number;
  /** Batas bawah area yang terlihat (atas dock), piksel dari atas layar. */
  focusBottomPx?: number;
  /** Dipanggil saat persentase zoom berubah (untuk label di ZoomControls). */
  onZoomChange?: (percent: number) => void;
}

export interface UsePanZoomResult {
  viewportRef: RefObject<HTMLDivElement | null>;
  worldRef: RefObject<HTMLDivElement | null>;
  handlers: {
    onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
    onDoubleClick: () => void;
    onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  };
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  getScale: () => number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Pan & zoom berbasis satu transformasi CSS (`translate3d` + `scale`) pada
 * pembungkus dunia. Kamera disimpan di ref dan ditulis langsung ke style lewat
 * requestAnimationFrame, sehingga menggeser/mem-zoom tidak memicu render ulang
 * React pada `WorldScene`.
 */
export function usePanZoom(
  options: UsePanZoomOptions = {},
): UsePanZoomResult {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);

  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const cameraRef = useRef<Camera>({ scale: 1, x: 0, y: 0 });
  const targetRef = useRef<Camera>({ scale: 1, x: 0, y: 0 });
  const frameRef = useRef<number | null>(null);
  const lastTsRef = useRef(0);
  const notifiedRef = useRef(-1);
  const userAdjustedRef = useRef(false);

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    cam: Camera;
  } | null>(null);
  const panRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    cam: Camera;
  } | null>(null);

  const notify = useCallback(() => {
    const percent = Math.round(cameraRef.current.scale * 100);
    if (percent !== notifiedRef.current) {
      notifiedRef.current = percent;
      optionsRef.current.onZoomChange?.(percent);
    }
  }, []);

  const apply = useCallback(() => {
    const world = worldRef.current;
    if (!world) return;
    const cam = cameraRef.current;
    world.style.transform = `translate3d(${cam.x.toFixed(2)}px, ${cam.y.toFixed(
      2,
    )}px, 0) scale(${cam.scale.toFixed(4)})`;
    notify();
  }, [notify]);

  const clampCamera = useCallback((camera: Camera): Camera => {
    const minScale = optionsRef.current.minScale ?? DEFAULT_MIN_SCALE;
    const maxScale = optionsRef.current.maxScale ?? DEFAULT_MAX_SCALE;
    const scale = clamp(camera.scale, minScale, maxScale);
    const viewport = viewportRef.current;
    if (!viewport) return { ...camera, scale };

    const width = viewport.clientWidth || 1;
    const height = viewport.clientHeight || 1;
    const maxX = Math.max(0, width / 2 - EDGE_MARGIN);
    const maxY = Math.max(0, height / 2 - EDGE_MARGIN);
    return {
      scale,
      x: clamp(camera.x, -maxX, maxX),
      y: clamp(camera.y, -maxY, maxY),
    };
  }, []);

  const startAnimation = useCallback(() => {
    if (frameRef.current !== null) return;
    lastTsRef.current = 0;

    const step = (timestamp: number) => {
      const previous = lastTsRef.current || timestamp;
      const delta = clamp(timestamp - previous, 1, 64);
      lastTsRef.current = timestamp;

      const current = cameraRef.current;
      const target = targetRef.current;
      const ease = 1 - Math.exp(-delta / EASE_MS);
      current.scale += (target.scale - current.scale) * ease;
      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;

      const settled =
        Math.abs(target.scale - current.scale) < 0.0008 &&
        Math.abs(target.x - current.x) < 0.15 &&
        Math.abs(target.y - current.y) < 0.15;

      if (settled) {
        current.scale = target.scale;
        current.x = target.x;
        current.y = target.y;
      }

      apply();

      if (settled) {
        frameRef.current = null;
        return;
      }
      frameRef.current = requestAnimationFrame(step);
    };

    frameRef.current = requestAnimationFrame(step);
  }, [apply]);

  /** Terapkan kamera seketika (dipakai saat drag/pinch). */
  const setCamera = useCallback(
    (camera: Camera) => {
      const next = clampCamera(camera);
      targetRef.current = next;
      cameraRef.current = { ...next };
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      apply();
    },
    [apply, clampCamera],
  );

  const moveTo = useCallback(
    (camera: Camera, animate: boolean) => {
      const next = clampCamera(camera);
      targetRef.current = next;
      if (!animate || prefersReducedMotion()) {
        cameraRef.current = { ...next };
        if (frameRef.current !== null) {
          cancelAnimationFrame(frameRef.current);
          frameRef.current = null;
        }
        apply();
        return;
      }
      startAnimation();
    },
    [apply, clampCamera, startAnimation],
  );

  /** Sesuaikan zoom & posisi supaya rumah berada di tengah area terlihat. */
  const fitView = useCallback(
    (animate = true) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const width = viewport.clientWidth || window.innerWidth;
      const height = viewport.clientHeight || window.innerHeight;
      const top = clamp(optionsRef.current.focusTopPx ?? 0, 0, height);
      const bottom = clamp(
        optionsRef.current.focusBottomPx ?? height,
        Math.min(top + 80, height),
        height,
      );
      const bandHeight = Math.max(80, bottom - top);
      const bandCenter = (top + bottom) / 2;

      // Samakan dengan `baseScaleFor` di WorldScene agar skala CSS konsisten.
      const base = Math.max(
        0.05,
        Math.min(width / (DESIGN_WIDTH * 0.95), height / (DESIGN_HEIGHT * 0.72)),
      );
      const byHeight = (bandHeight * 1.25) / (DESIGN_HEIGHT * base);
      const byWidth = (width * 1.75) / (DESIGN_WIDTH * base);
      const scale = clamp(
        Math.min(byHeight, byWidth),
        optionsRef.current.minScale ?? DEFAULT_MIN_SCALE,
        optionsRef.current.maxScale ?? DEFAULT_MAX_SCALE,
      );

      userAdjustedRef.current = false;
      moveTo({ scale, x: 0, y: bandCenter - height / 2 }, animate);
    },
    [moveTo],
  );

  const zoomBy = useCallback(
    (factor: number) => {
      const target = targetRef.current;
      const minScale = optionsRef.current.minScale ?? DEFAULT_MIN_SCALE;
      const maxScale = optionsRef.current.maxScale ?? DEFAULT_MAX_SCALE;
      const scale = clamp(target.scale * factor, minScale, maxScale);
      if (Math.abs(scale - target.scale) < 1e-4) return;
      userAdjustedRef.current = true;
      // Rumah berada di pusat lapisan, jadi geseran tetap = rumah tidak bergerak.
      moveTo({ scale, x: target.x, y: target.y }, true);
    },
    [moveTo],
  );

  const zoomIn = useCallback(() => zoomBy(BUTTON_FACTOR), [zoomBy]);
  const zoomOut = useCallback(() => zoomBy(1 / BUTTON_FACTOR), [zoomBy]);

  const handleWheel = useCallback(
    (event: WheelEvent) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      event.preventDefault();

      const target = targetRef.current;
      const minScale = optionsRef.current.minScale ?? DEFAULT_MIN_SCALE;
      const maxScale = optionsRef.current.maxScale ?? DEFAULT_MAX_SCALE;
      const factor = Math.exp(-event.deltaY * WHEEL_SENSITIVITY);
      const scale = clamp(target.scale * factor, minScale, maxScale);
      if (Math.abs(scale - target.scale) < 1e-4) return;

      const rect = viewport.getBoundingClientRect();
      const anchorX = event.clientX - rect.left;
      const anchorY = event.clientY - rect.top;
      const k = scale / target.scale;
      userAdjustedRef.current = true;
      moveTo(
        {
          scale,
          x: target.x * k + (anchorX - rect.width / 2) * (1 - k),
          y: target.y * k + (anchorY - rect.height / 2) * (1 - k),
        },
        true,
      );
    },
    [moveTo],
  );

  // Listener wheel native (non-passive) supaya preventDefault bekerja.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const listener = (event: WheelEvent) => handleWheel(event);
    viewport.addEventListener("wheel", listener, { passive: false });
    return () => viewport.removeEventListener("wheel", listener);
  }, [handleWheel]);

  // Fit awal + fit ulang ketika ukuran jendela berubah.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    apply();
    fitView(false);

    const refit = () => fitView(false);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(refit) : null;
    observer?.observe(viewport);
    window.addEventListener("resize", refit);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", refit);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
  }, [apply, fitView]);

  // Saat HUD/dock selesai diukur (atau tingginya berubah), pusatkan lagi —
  // kecuali pengguna sudah mem-zoom/menggeser sendiri.
  useEffect(() => {
    if (userAdjustedRef.current) return;
    fitView(false);
  }, [fitView, options.focusTopPx, options.focusBottomPx]);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.currentTarget.focus({ preventScroll: true });
      event.currentTarget.setPointerCapture(event.pointerId);
      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (pointersRef.current.size === 2) {
        const [a, b] = Array.from(pointersRef.current.values());
        const rect = event.currentTarget.getBoundingClientRect();
        pinchRef.current = {
          dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
          midX: (a.x + b.x) / 2 - rect.left,
          midY: (a.y + b.y) / 2 - rect.top,
          cam: { ...targetRef.current },
        };
        panRef.current = null;
      } else if (pointersRef.current.size === 1) {
        panRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          cam: { ...targetRef.current },
        };
        userAdjustedRef.current = true;
      }
    },
    [],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const pointer = pointersRef.current.get(event.pointerId);
      if (!pointer) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;

      if (pointersRef.current.size === 2 && pinchRef.current) {
        const [a, b] = Array.from(pointersRef.current.values());
        const rect = event.currentTarget.getBoundingClientRect();
        const distance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        const pinch = pinchRef.current;
        const minScale = optionsRef.current.minScale ?? DEFAULT_MIN_SCALE;
        const maxScale = optionsRef.current.maxScale ?? DEFAULT_MAX_SCALE;
        const scale = clamp(
          pinch.cam.scale * (distance / pinch.dist),
          minScale,
          maxScale,
        );
        const k = scale / pinch.cam.scale;
        const midX = (a.x + b.x) / 2 - rect.left;
        const midY = (a.y + b.y) / 2 - rect.top;
        setCamera({
          scale,
          x:
            pinch.cam.x * k +
            (pinch.midX - rect.width / 2) * (1 - k) +
            (midX - pinch.midX),
          y:
            pinch.cam.y * k +
            (pinch.midY - rect.height / 2) * (1 - k) +
            (midY - pinch.midY),
        });
        return;
      }

      const pan = panRef.current;
      if (pan && pan.pointerId === event.pointerId) {
        setCamera({
          scale: pan.cam.scale,
          x: pan.cam.x + (event.clientX - pan.startX),
          y: pan.cam.y + (event.clientY - pan.startY),
        });
      }
    },
    [setCamera],
  );

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(event.pointerId);
      if (pointersRef.current.size < 2) pinchRef.current = null;

      if (pointersRef.current.size === 0) {
        panRef.current = null;
      } else if (pointersRef.current.size === 1) {
        const [pointerId, point] = Array.from(pointersRef.current.entries())[0];
        panRef.current = {
          pointerId,
          startX: point.x,
          startY: point.y,
          cam: { ...targetRef.current },
        };
      }

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [],
  );

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const key = event.key;
      if (key === "+" || key === "=") {
        event.preventDefault();
        zoomBy(BUTTON_FACTOR);
        return;
      }
      if (key === "-" || key === "_") {
        event.preventDefault();
        zoomBy(1 / BUTTON_FACTOR);
        return;
      }
      if (key === "0") {
        event.preventDefault();
        fitView();
        return;
      }

      const camera = targetRef.current;
      let next: Camera | null = null;
      if (key === "ArrowLeft") {
        next = { ...camera, x: camera.x + KEY_PAN_STEP };
      } else if (key === "ArrowRight") {
        next = { ...camera, x: camera.x - KEY_PAN_STEP };
      } else if (key === "ArrowUp") {
        next = { ...camera, y: camera.y + KEY_PAN_STEP };
      } else if (key === "ArrowDown") {
        next = { ...camera, y: camera.y - KEY_PAN_STEP };
      }

      if (next) {
        event.preventDefault();
        userAdjustedRef.current = true;
        moveTo(next, true);
      }
    },
    [fitView, moveTo, zoomBy],
  );

  const onDoubleClick = useCallback(() => fitView(), [fitView]);

  return {
    viewportRef,
    worldRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onDoubleClick,
      onKeyDown,
    },
    zoomIn,
    zoomOut,
    fit: useCallback(() => fitView(), [fitView]),
    getScale: useCallback(() => cameraRef.current.scale, []),
  };
}

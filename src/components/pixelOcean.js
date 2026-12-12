import React, { useEffect, useRef } from "react";

// Size of one pixel-art "pixel" in CSS pixels.
const PIXEL = 9;
// Retro stepped animation rate.
const FPS = 10;

// 4x4 Bayer matrix for ordered dithering between color bands.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16
);

// Deterministic 0..1 hash for stars / sparkles (stable across frames).
function hash(x, y, s) {
  let h = x * 374761393 + y * 668265263 + s * 2246822519;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return (h >>> 0) / 4294967295;
}

function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// Pick a gradient color with dithered band transitions.
function band(colors, t, x, y) {
  const scaled = Math.min(0.9999, Math.max(0, t)) * (colors.length - 1);
  const i = Math.floor(scaled);
  const frac = scaled - i;
  const d = BAYER[(y % 4) * 4 + (x % 4)];
  return frac < d ? colors[i] : colors[Math.min(colors.length - 1, i + 1)];
}

const DAY = {
  sky: [
    [232, 243, 247],
    [207, 231, 240],
    [174, 207, 224],
  ],
  sun: [246, 217, 139],
  sunGlow: [249, 231, 184],
  sea: [
    [159, 211, 222],
    [95, 168, 191],
    [47, 125, 155],
    [28, 90, 117],
  ],
  foam: [234, 246, 248],
  waveLight: [190, 228, 235],
};

const NIGHT = {
  sky: [
    [10, 18, 38],
    [16, 32, 64],
    [28, 58, 96],
  ],
  sun: [235, 240, 248],
  sunGlow: [120, 160, 210],
  sea: [
    [36, 84, 120],
    [22, 58, 88],
    [12, 36, 60],
    [7, 22, 40],
  ],
  foam: [150, 200, 225],
  waveLight: [70, 130, 170],
};

function paint(ctx, w, h, t, lightTheme) {
  const P = lightTheme ? DAY : NIGHT;
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const horizon = Math.floor(h * 0.55);

  // Sun / moon placement (pixel cells).
  const orbX = Math.floor(w * 0.74);
  const orbY = Math.floor(h * 0.2);
  const orbR = Math.max(3, Math.floor(Math.min(w, h) * 0.045));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let c;
      if (y < horizon) {
        // Sky gradient with dithered bands.
        c = band(P.sky, y / horizon, x, y);
        // Orb glow + disc.
        const dx = x - orbX;
        const dy = y - orbY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= orbR) {
          c = P.sun;
        } else if (dist <= orbR + 3) {
          const g =
            BAYER[(y % 4) * 4 + (x % 4)] > (dist - orbR) / 3.5
              ? P.sunGlow
              : c;
          c = g;
        }
        // Night stars with twinkle.
        if (!lightTheme && y < horizon - 1) {
          const s = hash(x, y, 7);
          if (s > 0.985) {
            const tw = 0.5 + 0.5 * Math.sin(t * 2 + s * 40);
            c = lerp(c, [255, 255, 255], 0.4 + 0.6 * tw);
          }
        }
      } else {
        // Sea gradient with dithered bands.
        const depth = (y - horizon) / Math.max(1, h - horizon);
        c = band(P.sea, depth, x, y);
        // Rolling wave highlight rows (layered sines, quantized).
        const w1 = Math.sin(x * 0.32 + t * 1.6) * 1.6;
        const w2 = Math.sin(x * 0.11 - t * 0.9 + 2.0) * 2.4;
        const row = Math.round(y + w1 + w2);
        if (((row % 7) + 7) % 7 === 0) {
          c = lerp(c, P.waveLight, 0.55);
        } else if (((row % 7) + 7) % 7 === 1) {
          c = lerp(c, P.waveLight, 0.2);
        }
        // Moonlight reflection column at night.
        if (!lightTheme) {
          const halfWidth = 1 + Math.floor(depth * 6);
          if (Math.abs(x - orbX) <= halfWidth) {
            const shimmer = hash(x, y, Math.floor(t * 3));
            if (shimmer > 0.45 - depth * 0.25) {
              c = lerp(c, P.foam, 0.5);
            }
          }
        }
        // Sparse foam sparkles riding the waves.
        const sp = hash(x, y, Math.floor(t * 2));
        if (sp > 0.993) {
          c = lerp(c, P.foam, 0.7);
        }
      }
      const i = (y * w + x) * 4;
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

const PixelOcean = (props) => {
  const canvasRef = useRef(null);
  const themeRef = useRef(props.lightTheme);
  themeRef.current = props.lightTheme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = Math.max(90, Math.ceil(window.innerWidth / PIXEL));
      canvas.height = Math.max(60, Math.ceil(window.innerHeight / PIXEL));
    };
    resize();
    window.addEventListener("resize", resize);

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let last = 0;
    let running = true;

    const frame = (now) => {
      if (!running) return;
      if (reducedMotion) {
        paint(ctx, canvas.width, canvas.height, 0, themeRef.current);
        return;
      }
      if (now - last > 1000 / FPS) {
        last = now;
        paint(ctx, canvas.width, canvas.height, now / 1000, themeRef.current);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else {
        running = true;
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Repaint immediately on theme toggle (covers reduced-motion case).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && canvas.width > 0) {
      paint(
        canvas.getContext("2d"),
        canvas.width,
        canvas.height,
        0,
        props.lightTheme
      );
    }
  }, [props.lightTheme]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: "none",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
};

export default PixelOcean;

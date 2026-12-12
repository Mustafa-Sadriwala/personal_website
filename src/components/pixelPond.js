import React, { useEffect, useRef } from "react";

// Size of one pixel-art "pixel" in CSS pixels.
const PIXEL = 9;
// Retro stepped animation rate.
const FPS = 10;

// 4x4 Bayer matrix for ordered dithering between color bands.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16
);

// Deterministic 0..1 hash for sparkles (stable across frames).
function hash(x, y, s) {
  let h = x * 374761393 + y * 668265263 + s * 2246822519;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

// Seeded RNG so the pond layout is stable across frames and reloads.
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function shade(color, f) {
  return [color[0] * f, color[1] * f, color[2] * f];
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
  water: [
    [198, 226, 212],
    [150, 200, 186],
    [96, 168, 168],
    [58, 132, 148],
  ],
  ripple: [225, 242, 235],
  pad: [74, 150, 100],
  padRim: [44, 108, 70],
  padLight: [116, 188, 132],
  flower: [240, 170, 195],
  flowerCenter: [245, 220, 120],
  weed: [48, 120, 110],
  reed: [88, 140, 88],
  cattail: [112, 82, 56],
  moon: [246, 222, 140],
  vignette: [30, 80, 90],
};

const NIGHT = {
  water: [
    [22, 52, 68],
    [15, 62, 80],
    [10, 44, 60],
    [6, 28, 42],
  ],
  ripple: [60, 120, 140],
  pad: [26, 54, 40],
  padRim: [16, 36, 27],
  padLight: [44, 84, 62],
  flower: [120, 80, 100],
  flowerCenter: [160, 150, 100],
  weed: [16, 44, 42],
  reed: [30, 52, 34],
  cattail: [52, 40, 28],
  moon: [235, 240, 248],
  vignette: [2, 10, 16],
};

// Randomly generate the pond layout for a canvas of w x h cells.
function makeScene(w, h) {
  const rand = mulberry32(20260704);
  const scene = { pads: [], weeds: [], fishes: [], reeds: [], fireflies: [] };

  const padCount = 6;
  for (let i = 0; i < padCount; i++) {
    const rx = 3 + Math.floor(rand() * 5);
    scene.pads.push({
      x: w * 0.06 + rand() * w * 0.88,
      y: h * 0.08 + rand() * h * 0.84,
      rx,
      ry: Math.max(2, Math.round(rx * 0.55)),
      notch: rand() * Math.PI * 2,
      tint: 0.88 + rand() * 0.24,
      phase: rand() * Math.PI * 2,
      flower: i < 2,
    });
  }

  for (let i = 0; i < 10; i++) {
    scene.weeds.push({
      x: rand() * w,
      height: h * (0.15 + rand() * 0.3),
      amp: 1 + rand() * 2,
      phase: rand() * Math.PI * 2,
      speed: 0.8 + rand() * 1.2,
      depth: rand(),
    });
  }

  const fishTypes = ["koi", "koi", "gold", "gold", "shadow", "shadow", "koi"];
  for (let i = 0; i < 7; i++) {
    const dir = rand() > 0.5 ? 1 : -1;
    scene.fishes.push({
      x0: rand() * w,
      y: h * (0.3 + rand() * 0.62),
      dir,
      speed: (w / 22) * (0.7 + rand() * 0.9),
      size: 2 + Math.floor(rand() * 3),
      type: fishTypes[i],
      phase: rand() * Math.PI * 2,
      seed: i * 131 + 7,
    });
  }

  [0.045, 0.955].forEach((fx) => {
    for (let i = 0; i < 4; i++) {
      scene.reeds.push({
        x: Math.round(w * fx + (rand() - 0.5) * w * 0.03),
        height: Math.round(h * (0.1 + rand() * 0.16)),
        cattail: i < 2,
        phase: rand() * Math.PI * 2,
      });
    }
  });

  for (let i = 0; i < 10; i++) {
    scene.fireflies.push({
      x: rand() * w,
      y: rand() * h * 0.55,
      phase: rand() * Math.PI * 2,
      speed: 1 + rand() * 2,
    });
  }
  return scene;
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function paint(ctx, w, h, t, lightTheme, scene) {
  const P = lightTheme ? DAY : NIGHT;
  const img = ctx.createImageData(w, h);
  const d = img.data;

  // --- Water base ---
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let c = band(P.water, y / h, x, y);
      // Gentle drifting ripple rows.
      const wv = Math.sin(x * 0.25 + t * 1.1) * 1.5 + Math.sin(x * 0.07 - t * 0.6) * 2;
      const row = Math.round(y + wv);
      if (((row % 9) + 9) % 9 === 0) c = lerp(c, P.ripple, lightTheme ? 0.35 : 0.3);
      // Sparse surface glints.
      if (hash(x, y, Math.floor(t * 2)) > 0.994) c = lerp(c, P.ripple, 0.7);
      const i = (y * w + x) * 4;
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    }
  }

  const setPx = (x, y, c) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    d[i] = c[0];
    d[i + 1] = c[1];
    d[i + 2] = c[2];
  };
  const getPx = (x, y) => {
    const i = (y * w + x) * 4;
    return [d[i], d[i + 1], d[i + 2]];
  };

  // --- Night moon + glow (day pond is lit bright, no orb needed) ---
  if (!lightTheme) {
    const mx = Math.floor(w * 0.76);
    const my = Math.floor(h * 0.16);
    const mr = Math.max(3, Math.floor(Math.min(w, h) * 0.04));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dist = Math.sqrt((x - mx) * (x - mx) + (y - my) * (y - my));
        if (dist <= mr) setPx(x, y, P.moon);
        else if (dist <= mr + 3 && BAYER[(y % 4) * 4 + (x % 4)] > (dist - mr) / 3.5) {
          setPx(x, y, lerp(getPx(x, y), P.moon, 0.5));
        }
      }
    }
    // Moonlight shimmer column.
    for (let y = my + mr + 2; y < h; y++) {
      const depth = y / h;
      const half = 1 + Math.floor(depth * 5);
      for (let x = mx - half; x <= mx + half; x++) {
        if (hash(x, y, Math.floor(t * 3)) > 0.5 - depth * 0.3) {
          setPx(x, y, lerp(getPx(x, y), P.moon, 0.35));
        }
      }
    }
    // Stars on the far water.
    for (let y = 0; y < Math.floor(h * 0.4); y++) {
      for (let x = 0; x < w; x++) {
        const s = hash(x, y, 21);
        if (s > 0.988) {
          const tw = 0.5 + 0.5 * Math.sin(t * 2 + s * 40);
          setPx(x, y, lerp(getPx(x, y), [255, 255, 255], 0.3 + 0.6 * tw));
        }
      }
    }
  }

  // --- Underwater weed strands (behind fish) ---
  scene.weeds.forEach((wd) => {
    const baseY = h - 1;
    for (let k = 0; k < wd.height; k++) {
      const y = Math.round(baseY - k);
      const sway = Math.round(Math.sin(k * 0.45 + t * wd.speed + wd.phase) * wd.amp);
      const x = Math.round(wd.x + sway);
      if (x < 0 || x >= w || y < 0) continue;
      const tip = k / wd.height;
      let c = shade(P.weed, 0.75 + tip * 0.5);
      c = lerp(getPx(x, y), c, 0.85);
      setPx(x, y, c);
    }
  });

  // --- Fish / koi ---
  scene.fishes.forEach((f) => {
    const margin = f.size + 4;
    const span = w + margin * 2;
    let cx = (f.x0 + f.dir * t * f.speed + margin) % span;
    if (cx < 0) cx += span;
    cx = Math.round(cx - margin);
    const cy = Math.round(f.y + Math.sin(t * 1.4 + f.phase));
    const rx = f.size;
    const ry = Math.max(1, Math.round(f.size * 0.45));
    for (let y = cy - ry - 2; y <= cy + ry + 2; y++) {
      for (let x = cx - rx - 3; x <= cx + rx + 1; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        // dx>0 toward the head (accounts for swim direction).
        const dx = (x - cx) * f.dir;
        const dy = y - cy;
        const inBody = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry) <= 1;
        // Wagging tail triangle behind the body.
        const wag = Math.round(Math.sin(t * 7 + f.phase) * 1.5);
        const tailX = -dx - rx;
        const inTail =
          !inBody && tailX >= 0 && tailX <= 3 && Math.abs(dy - wag * (tailX / 3)) <= (3 - tailX) * 0.8 + 0.4;
        if (!inBody && !inTail) continue;
        let c;
        if (f.type === "koi") {
          c = hash(Math.round(dx * 3 + f.seed), Math.round(dy * 3), f.seed) > 0.5
            ? [238, 240, 234]
            : [235, 128, 58];
          if (inTail) c = [238, 240, 234];
        } else if (f.type === "gold") {
          c = dy >= 0 ? [245, 175, 105] : [232, 128, 62];
          if (inTail) c = [232, 128, 62];
        } else {
          c = lightTheme ? [52, 92, 98] : [10, 26, 34];
        }
        // Eye dot on the head.
        if (inBody && dx === rx - 1 && dy === 0 && rx >= 2) c = [20, 20, 20];
        // Dim bright fish at night so they sit in the dark water.
        if (!lightTheme && f.type !== "shadow") c = shade(c, 0.55);
        // Underwater tint.
        c = lerp(getPx(x, y), c, 0.8);
        setPx(x, y, c);
      }
    }
  });

  // --- Lily pads (floating on top) ---
  scene.pads.forEach((p) => {
    const bob = Math.round(Math.sin(t * 0.7 + p.phase));
    const py = Math.round(p.y + bob);
    const px = Math.round(p.x);
    for (let y = py - p.ry - 1; y <= py + p.ry + 1; y++) {
      for (let x = px - p.rx - 1; x <= px + p.rx + 1; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const nx = (x - px) / p.rx;
        const ny = (y - py) / p.ry;
        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist > 1) continue;
        // Pac-man notch wedge.
        const ang = Math.atan2(ny, nx);
        if (dist > 0.15 && Math.abs(angleDiff(ang, p.notch)) < 0.32) continue;
        let c;
        if (dist > 0.78) c = shade(P.padRim, p.tint);
        else if (hash(x, y, 3) > 0.96) c = shade(P.padLight, p.tint);
        else c = shade(P.pad, p.tint);
        setPx(x, y, c);
      }
    }
    // Flower on select pads.
    if (p.flower) {
      const fx = px + Math.round(p.rx * 0.3);
      const fy = py - Math.round(p.ry * 0.4);
      setPx(fx, fy, P.flowerCenter);
      setPx(fx + 1, fy, P.flower);
      setPx(fx - 1, fy, P.flower);
      setPx(fx, fy + 1, P.flower);
      setPx(fx, fy - 1, P.flower);
    }
  });

  // --- Reed clusters at the edges (foreground) ---
  scene.reeds.forEach((r) => {
    const baseY = h - 1;
    for (let k = 0; k < r.height; k++) {
      const y = baseY - k;
      if (y < 0) break;
      const sway = Math.round(Math.sin(t * 1.2 + r.phase) * (k / r.height) * 2);
      const x = r.x + sway;
      const isTip = r.cattail && k >= r.height - 5;
      if (isTip && k < r.height - 1) {
        setPx(x, y, shade(P.cattail, 1));
        setPx(x + 1, y, shade(P.cattail, 0.8));
      } else if (!(r.cattail && k >= r.height - 5)) {
        setPx(x, y, shade(P.reed, 0.8 + (k / r.height) * 0.4));
      }
    }
  });

  // --- Night fireflies ---
  if (!lightTheme) {
    scene.fireflies.forEach((fl) => {
      const x = Math.round(fl.x + Math.sin(t * 0.9 + fl.phase) * 3);
      const y = Math.round(fl.y + Math.cos(t * 0.7 + fl.phase) * 2);
      if (Math.sin(t * fl.speed + fl.phase * 3) > 0.45) {
        setPx(x, y, [225, 242, 160]);
        if (hash(x, y, 5) > 0.5) setPx(x + 1, y, [150, 180, 100]);
      }
    });
  }

  // --- Soft vignette for depth ---
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x / w - 0.5) * 2;
      const ny = (y / h - 0.5) * 2;
      const v = Math.min(1, nx * nx * 0.5 + ny * ny * 0.5);
      if (v > 0.55) {
        const i = (y * w + x) * 4;
        const c = lerp([d[i], d[i + 1], d[i + 2]], P.vignette, (v - 0.55) * 0.5);
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
      }
    }
  }

  ctx.putImageData(img, 0, 0);
}

const PixelPond = (props) => {
  const canvasRef = useRef(null);
  const themeRef = useRef(props.lightTheme);
  themeRef.current = props.lightTheme;
  const sceneRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = Math.max(90, Math.ceil(window.innerWidth / PIXEL));
      canvas.height = Math.max(60, Math.ceil(window.innerHeight / PIXEL));
      sceneRef.current = makeScene(canvas.width, canvas.height);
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
        paint(ctx, canvas.width, canvas.height, 3, themeRef.current, sceneRef.current);
        return;
      }
      if (now - last > 1000 / FPS) {
        last = now;
        paint(ctx, canvas.width, canvas.height, now / 1000, themeRef.current, sceneRef.current);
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
    if (canvas && canvas.width > 0 && sceneRef.current) {
      paint(canvas.getContext("2d"), canvas.width, canvas.height, 3, props.lightTheme, sceneRef.current);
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

export default PixelPond;

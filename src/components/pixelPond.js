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
  // Pond bed (seen through the water).
  bed: [
    [132, 178, 158],
    [102, 160, 148],
    [74, 138, 136],
    [52, 116, 124],
  ],
  // Semi-translucent surface film.
  film: [178, 218, 232],
  filmAlpha: 0.4,
  ripple: [235, 248, 250],
  pad: [74, 150, 100],
  padRim: [44, 108, 70],
  padLight: [116, 188, 132],
  flower: [240, 170, 195],
  flowerCenter: [245, 220, 120],
  weed: [36, 104, 90],
  reed: [88, 140, 88],
  cattail: [112, 82, 56],
  vignette: [40, 100, 110],
};

const NIGHT = {
  bed: [
    [18, 46, 60],
    [13, 54, 70],
    [9, 38, 54],
    [6, 26, 40],
  ],
  film: [26, 74, 100],
  filmAlpha: 0.4,
  ripple: [70, 130, 150],
  pad: [26, 54, 40],
  padRim: [16, 36, 27],
  padLight: [44, 84, 62],
  flower: [120, 80, 100],
  flowerCenter: [160, 150, 100],
  weed: [16, 46, 44],
  reed: [30, 52, 34],
  cattail: [52, 40, 28],
  vignette: [2, 10, 16],
};

// Randomly generate the pond world. All positions are in world cells;
// the camera shows a viewport-sized window that travels as you scroll.
function makeScene(w, worldH) {
  const rand = mulberry32(20260704);
  const scene = { pads: [], weeds: [], fishes: [], reeds: [], fireflies: [] };
  const spread = (i, n, jitter) => ((i + 0.1 + jitter * 0.8) / n) * worldH;

  const padCount = Math.min(40, Math.max(6, Math.round(worldH / 26)));
  for (let i = 0; i < padCount; i++) {
    const rx = 3 + Math.floor(rand() * 5);
    scene.pads.push({
      x: w * 0.06 + rand() * w * 0.88,
      y: spread(i, padCount, rand()),
      rx,
      ry: Math.max(2, Math.round(rx * 0.6)),
      notch: rand() * Math.PI * 2,
      tint: 0.88 + rand() * 0.24,
      phase: rand() * Math.PI * 2,
      flower: rand() > 0.6,
    });
  }

  const weedCount = Math.min(60, Math.max(8, Math.round(worldH / 14)));
  for (let i = 0; i < weedCount; i++) {
    scene.weeds.push({
      x: rand() * w,
      rootY: spread(i, weedCount, rand()),
      height: 6 + rand() * 14,
      amp: 1 + rand() * 2,
      phase: rand() * Math.PI * 2,
      speed: 0.8 + rand() * 1.2,
    });
  }

  const fishTypes = ["koi", "koi", "gold", "gold", "shadow", "shadow", "koi"];
  const fishCount = Math.min(28, Math.max(6, Math.round(worldH / 16)));
  for (let i = 0; i < fishCount; i++) {
    scene.fishes.push({
      x0: rand() * w,
      y: spread(i, fishCount, rand()),
      dir: rand() > 0.5 ? 1 : -1,
      speed: (w / 22) * (0.7 + rand() * 0.9),
      size: 2 + Math.floor(rand() * 3),
      type: fishTypes[i % fishTypes.length],
      phase: rand() * Math.PI * 2,
      seed: i * 131 + 7,
    });
  }

  // Reed clusters near alternating banks as you travel down the pond.
  const clusterCount = Math.max(2, Math.round(worldH / 80));
  for (let c = 0; c < clusterCount; c++) {
    const edge = c % 2 === 0 ? 0.045 : 0.955;
    const cy = spread(c, clusterCount, rand());
    const stalks = 3 + Math.floor(rand() * 3);
    for (let i = 0; i < stalks; i++) {
      scene.reeds.push({
        x: Math.round(w * edge + (rand() - 0.5) * w * 0.05),
        baseY: Math.round(cy + (rand() - 0.5) * 24),
        height: Math.round(8 + rand() * 12),
        cattail: i < 2,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  const flyCount = Math.min(30, Math.max(6, Math.round(worldH / 22)));
  for (let i = 0; i < flyCount; i++) {
    scene.fireflies.push({
      x: rand() * w,
      y: spread(i, flyCount, rand()),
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

function paint(ctx, vw, vh, camY, worldH, t, lightTheme, scene) {
  const P = lightTheme ? DAY : NIGHT;
  const img = ctx.createImageData(vw, vh);
  const d = img.data;
  const wyOf = (sy) => Math.min(worldH - 1, Math.max(0, Math.floor(camY + sy)));

  // --- Layer 1: pond bed (below the surface) ---
  for (let sy = 0; sy < vh; sy++) {
    const wy = wyOf(sy);
    for (let x = 0; x < vw; x++) {
      let c = band(P.bed, wy / worldH, x, wy);
      // Sandy / rocky bed patches.
      const patch = hash(x >> 1, wy >> 1, 9);
      if (patch > 0.78) c = shade(c, 0.9);
      else if (patch < 0.12) c = shade(c, 1.08);
      const i = (sy * vw + x) * 4;
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    }
  }

  // Viewport-space pixel helpers (sx, syStr) over world coords (x, wy).
  const setW = (x, wy, c) => {
    const sy = Math.round(wy - camY);
    if (x < 0 || sy < 0 || x >= vw || sy >= vh) return;
    const i = (sy * vw + x) * 4;
    d[i] = c[0];
    d[i + 1] = c[1];
    d[i + 2] = c[2];
  };
  const getW = (x, wy) => {
    const sy = Math.round(wy - camY);
    const i = (sy * vw + x) * 4;
    return [d[i], d[i + 1], d[i + 2]];
  };
  const visible = (wy, margin) => wy > camY - margin && wy < camY + vh + margin;

  // --- Layer 2: underwater weeds ---
  scene.weeds.forEach((wd) => {
    if (!visible(wd.rootY, wd.height + 4)) return;
    for (let k = 0; k < wd.height; k++) {
      const wy = wd.rootY - k;
      const sway = Math.round(Math.sin(k * 0.45 + t * wd.speed + wd.phase) * wd.amp);
      const x = Math.round(wd.x + sway);
      if (x < 0 || x >= vw) continue;
      const tip = k / wd.height;
      const c = shade(P.weed, 0.75 + tip * 0.5);
      setW(x, wy, c);
      // A leaf nub every few cells.
      if (k % 4 === 2) setW(x + (sway >= 0 ? 1 : -1), wy, shade(c, 0.9));
    }
  });

  // --- Layer 3: fish / koi (underwater) ---
  scene.fishes.forEach((f) => {
    if (!visible(f.y, f.size + 5)) return;
    const margin = f.size + 4;
    const span = vw + margin * 2;
    let cx = (f.x0 + f.dir * t * f.speed + margin) % span;
    if (cx < 0) cx += span;
    cx = Math.round(cx - margin);
    const cy = Math.round(f.y + Math.sin(t * 1.4 + f.phase));
    const rx = f.size;
    const ry = Math.max(1, Math.round(f.size * 0.45));
    for (let y = cy - ry - 2; y <= cy + ry + 2; y++) {
      for (let x = cx - rx - 3; x <= cx + rx + 1; x++) {
        if (x < 0 || x >= vw) continue;
        const dx = (x - cx) * f.dir;
        const dy = y - cy;
        const inBody = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry) <= 1;
        const wag = Math.round(Math.sin(t * 7 + f.phase) * 1.5);
        const tailX = -dx - rx;
        const inTail =
          !inBody && tailX >= 0 && tailX <= 3 && Math.abs(dy - wag * (tailX / 3)) <= (3 - tailX) * 0.8 + 0.4;
        if (!inBody && !inTail) continue;
        let c;
        if (f.type === "koi") {
          c = hash(Math.round(dx * 3 + f.seed), Math.round(dy * 3), f.seed) > 0.62
            ? [240, 242, 236]
            : [226, 110, 44];
          if (inTail) c = [226, 110, 44];
        } else if (f.type === "gold") {
          c = dy >= 0 ? [242, 164, 92] : [224, 116, 50];
          if (inTail) c = [224, 116, 50];
        } else {
          c = lightTheme ? [36, 74, 82] : [10, 26, 34];
        }
        if (inBody && dx === rx - 1 && dy === 0 && rx >= 2) c = [20, 20, 20];
        if (!lightTheme && f.type !== "shadow") c = shade(c, 0.55);
        setW(x, y, c);
      }
    }
  });

  // --- Layer 4: translucent surface film over everything below ---
  for (let sy = 0; sy < vh; sy++) {
    for (let x = 0; x < vw; x++) {
      const i = (sy * vw + x) * 4;
      const c = lerp([d[i], d[i + 1], d[i + 2]], P.film, P.filmAlpha);
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
    }
  }

  // --- Layer 5: drifting surface ripples (stick to the world) ---
  for (let sy = 0; sy < vh; sy++) {
    const wy = wyOf(sy);
    for (let x = 0; x < vw; x++) {
      const wv = Math.sin(x * 0.25 + t * 1.1) * 1.5 + Math.sin(x * 0.07 - t * 0.6 + wy * 0.05) * 2;
      const row = Math.round(wy + wv);
      if (((row % 9) + 9) % 9 === 0) {
        const i = (sy * vw + x) * 4;
        const c = lerp([d[i], d[i + 1], d[i + 2]], P.ripple, lightTheme ? 0.4 : 0.35);
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
      }
      if (hash(x, wy, Math.floor(t * 2)) > 0.994) {
        const i = (sy * vw + x) * 4;
        const c = lerp([d[i], d[i + 1], d[i + 2]], P.ripple, 0.7);
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
      }
    }
  }

  // --- Layer 6: night moonlight shimmer drifting on the surface ---
  if (!lightTheme) {
    const shimmerX = vw * 0.6 + Math.sin(t * 0.15) * vw * 0.08;
    for (let sy = 0; sy < vh; sy++) {
      const wy = wyOf(sy);
      for (let x = 0; x < vw; x++) {
        const nx = (x - shimmerX) / (vw * 0.1);
        const ny = (sy - vh * 0.35) / (vh * 0.3);
        if (nx * nx + ny * ny < 1 && hash(x, wy, Math.floor(t * 3)) > 0.45) {
          const i = (sy * vw + x) * 4;
          const c = lerp([d[i], d[i + 1], d[i + 2]], [150, 190, 220], 0.4);
          d[i] = c[0];
          d[i + 1] = c[1];
          d[i + 2] = c[2];
        }
      }
    }
  }

  // --- Layer 7: lily pads (floating on the surface) ---
  scene.pads.forEach((p) => {
    if (!visible(p.y, p.ry + 3)) return;
    const bob = Math.round(Math.sin(t * 0.7 + p.phase));
    const py = Math.round(p.y + bob);
    const px = Math.round(p.x);
    for (let y = py - p.ry - 1; y <= py + p.ry + 1; y++) {
      for (let x = px - p.rx - 1; x <= px + p.rx + 1; x++) {
        if (x < 0 || x >= vw) continue;
        const nx = (x - px) / p.rx;
        const ny = (y - py) / p.ry;
        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist > 1) continue;
        const ang = Math.atan2(ny, nx);
        if (dist > 0.15 && Math.abs(angleDiff(ang, p.notch)) < 0.32) continue;
        let c;
        if (dist > 0.78) c = shade(P.padRim, p.tint);
        else if (hash(x, y, 3) > 0.96) c = shade(P.padLight, p.tint);
        else c = shade(P.pad, p.tint);
        setW(x, y, c);
      }
    }
    if (p.flower) {
      const fx = px + Math.round(p.rx * 0.3);
      const fy = py - Math.round(p.ry * 0.4);
      setW(fx, fy, P.flowerCenter);
      setW(fx + 1, fy, P.flower);
      setW(fx - 1, fy, P.flower);
      setW(fx, fy + 1, P.flower);
      setW(fx, fy - 1, P.flower);
    }
  });

  // --- Layer 8: reeds at the banks (foreground) ---
  scene.reeds.forEach((r) => {
    if (!visible(r.baseY, r.height + 3)) return;
    for (let k = 0; k < r.height; k++) {
      const wy = r.baseY - k;
      const sway = Math.round(Math.sin(t * 1.2 + r.phase) * (k / r.height) * 2);
      const x = r.x + sway;
      if (x < 0 || x >= vw - 1) continue;
      const isTip = r.cattail && k >= r.height - 5;
      if (isTip && k < r.height - 1) {
        setW(x, wy, shade(P.cattail, 1));
        setW(x + 1, wy, shade(P.cattail, 0.8));
      } else if (!isTip) {
        setW(x, wy, shade(P.reed, 0.8 + (k / r.height) * 0.4));
      }
    }
  });

  // --- Layer 9: night fireflies above the water ---
  if (!lightTheme) {
    scene.fireflies.forEach((fl) => {
      const wy = fl.y + Math.cos(t * 0.7 + fl.phase) * 2;
      if (!visible(wy, 2)) return;
      const x = Math.round(fl.x + Math.sin(t * 0.9 + fl.phase) * 3);
      if (Math.sin(t * fl.speed + fl.phase * 3) > 0.45) {
        setW(x, Math.round(wy), [225, 242, 160]);
        if (hash(x, Math.round(wy), 5) > 0.5) setW(x + 1, Math.round(wy), [150, 180, 100]);
      }
    });
  }

  // --- Soft vignette for depth ---
  for (let sy = 0; sy < vh; sy++) {
    for (let x = 0; x < vw; x++) {
      const nx = (x / vw - 0.5) * 2;
      const ny = (sy / vh - 0.5) * 2;
      const v = Math.min(1, nx * nx * 0.5 + ny * ny * 0.5);
      if (v > 0.55) {
        const i = (sy * vw + x) * 4;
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
  const worldRef = useRef({ vw: 0, vh: 0, worldH: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const measure = () => {
      const vw = Math.max(90, Math.ceil(window.innerWidth / PIXEL));
      const vh = Math.max(60, Math.ceil(window.innerHeight / PIXEL));
      const worldH = Math.min(
        1500,
        Math.max(vh + 1, Math.ceil(document.body.scrollHeight / PIXEL))
      );
      // Regenerate the world only when its dimensions change.
      const prev = worldRef.current;
      if (vw !== canvas.width || vh !== canvas.height) {
        canvas.width = vw;
        canvas.height = vh;
      }
      if (vw !== prev.vw || worldH !== prev.worldH) {
        sceneRef.current = makeScene(vw, worldH);
      }
      worldRef.current = { vw, vh, worldH };
    };
    measure();
    window.addEventListener("resize", measure);

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let last = 0;
    let running = true;

    const draw = (now) => {
      const { vw, vh, worldH } = worldRef.current;
      const camY = window.scrollY / PIXEL;
      paint(ctx, vw, vh, camY, worldH, now / 1000, themeRef.current, sceneRef.current);
    };

    const frame = (now) => {
      if (!running) return;
      if (reducedMotion) return; // scroll handler paints still frames.
      if (now - last > 1000 / FPS) {
        last = now;
        // Re-measure cheaply in case content height changed.
        measure();
        draw(now);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Re-measure + repaint while scrolling (also drives reduced-motion).
    let scrollTick = false;
    const onScroll = () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        scrollTick = false;
        measure();
        if (reducedMotion || !running) {
          const { vw, vh, worldH } = worldRef.current;
          paint(ctx, vw, vh, window.scrollY / PIXEL, worldH, 3, themeRef.current, sceneRef.current);
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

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
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Repaint immediately on theme toggle (covers reduced-motion case).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && canvas.width > 0 && sceneRef.current) {
      const { vw, vh, worldH } = worldRef.current;
      paint(ctxSafe(canvas), vw, vh, window.scrollY / PIXEL, worldH, 3, props.lightTheme, sceneRef.current);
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

function ctxSafe(canvas) {
  return canvas.getContext("2d");
}

export default PixelPond;

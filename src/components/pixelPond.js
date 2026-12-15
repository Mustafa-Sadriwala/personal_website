import React, { useEffect, useRef } from "react";

// Size of one pixel-art "pixel" in CSS pixels.
const PIXEL = 9;
const FPS = 30;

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

function css(c, a) {
  const c0 = Math.max(0, Math.min(255, Math.round(c[0])));
  const c1 = Math.max(0, Math.min(255, Math.round(c[1])));
  const c2 = Math.max(0, Math.min(255, Math.round(c[2])));
  return a === undefined ? `rgb(${c0},${c1},${c2})` : `rgba(${c0},${c1},${c2},${a})`;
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
  // Pale pebble bed (seen through the water).
  bed: [
    [208, 230, 223],
    [190, 221, 215],
    [172, 211, 207],
    [152, 199, 197],
  ],
  // Semi-translucent bright aqua surface film.
  film: [140, 215, 228],
  filmAlpha: 0.38,
  ripple: [242, 252, 252],
  pad: [58, 165, 84],
  padRim: [32, 118, 56],
  padLight: [112, 212, 122],
  flower: [250, 250, 246],
  flowerBlush: [244, 198, 210],
  flowerCenter: [245, 214, 108],
  weed: [36, 120, 100],
  reed: [88, 140, 88],
  cattail: [112, 82, 56],
  vignette: [40, 110, 120],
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
  flower: [210, 210, 200],
  flowerBlush: [150, 110, 120],
  flowerCenter: [170, 160, 110],
  weed: [16, 46, 44],
  reed: [30, 52, 34],
  cattail: [52, 40, 28],
  vignette: [2, 10, 16],
};

// Koi template traced from a reference sprite (head at top, 16x29).
// "." is transparent; W white, R orange-red patches, o/w fin shading.
const KOI_SPRITE = [
  "....WWW.........",
  "...WWRWW........",
  "...WRRRWW.......",
  "...WRRRWWW......",
  "...RRRRWWW......",
  "...RRRRWWW......",
  "...WRRRWWRo.....",
  "..oWRRRWRRoo....",
  ".ooWWRRRRWwoo...",
  "oowWWWRRRW.wo...",
  "ow.WWWWRWW..w...",
  "w...WWWWW.......",
  "....WWWRW.......",
  "....WWRRW.......",
  ".....WRRWo......",
  "....oWWRWoo.....",
  "...ooWWWWo......",
  "....ooRWW.......",
  "......RWW.......",
  ".......WWW......",
  ".......RWW......",
  "........WRW.....",
  ".........WRW....",
  "..........WWW...",
  "...........WWW..",
  "...........WWWW.",
  "...........WWWWW",
  "...........WW.W.",
  "............W...",
];

const KOI_PAL = {
  W: [224, 214, 210],
  R: [227, 67, 20],
  o: [161, 136, 127],
  w: [145, 122, 114],
};

// Same template geometry, different patterns — every fish shares the
// template's size and quality.
const FISH_PALS = {
  koi: KOI_PAL,
  gold: {
    W: [243, 178, 98],
    R: [226, 118, 52],
    o: [205, 150, 88],
    w: [178, 128, 72],
  },
  platinum: {
    W: [246, 245, 239],
    R: [238, 232, 222],
    o: [222, 216, 206],
    w: [200, 194, 184],
  },
  shadow: {
    W: [52, 90, 98],
    R: [42, 78, 88],
    o: [38, 72, 82],
    w: [34, 66, 76],
  },
};

// Rotate the head-up template so it can face any cardinal direction.
// Each sprite becomes a pixel list: s = distance behind head (length
// axis), b = sideways offset from the spine.
function rotateSprite(grid, facing) {
  const H = grid.length;
  const W = grid[0].length;
  const at = (r, c) => (grid[r] && grid[r][c]) || ".";
  const pixels = [];
  const push = (s, b, ch) => {
    if (ch !== ".") pixels.push({ s, b, ch });
  };
  if (facing === "E") {
    for (let c = 0; c < W; c++) {
      for (let r = 0; r < H; r++) push(r, c - (W - 1) / 2, at(r, c));
    }
  } else if (facing === "W") {
    for (let c = 0; c < W; c++) {
      for (let r = 0; r < H; r++) push(r, (W - 1) / 2 - c, at(r, c));
    }
  } else if (facing === "N") {
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) push(r, c - (W - 1) / 2, at(r, c));
    }
  } else {
    // S: template flipped head-down.
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) push(H - 1 - r, (W - 1) / 2 - c, at(r, c));
    }
  }
  return { pixels, len: H };
}

const SWIM_SPRITES = {
  E: rotateSprite(KOI_SPRITE, "E"),
  W: rotateSprite(KOI_SPRITE, "W"),
  N: rotateSprite(KOI_SPRITE, "N"),
  S: rotateSprite(KOI_SPRITE, "S"),
};

// Randomly generate the pond world. All positions are in world cells;
// the camera shows a viewport-sized window that travels as you scroll.
function makeScene(w, worldH) {
  const rand = mulberry32(20260704);
  const scene = { pads: [], weeds: [], fishes: [], reeds: [], fireflies: [], blooms: [] };
  const spread = (i, n, jitter) => ((i + 0.1 + jitter * 0.8) / n) * worldH;

  const padCount = Math.min(40, Math.max(6, Math.round(worldH / 26)));
  for (let i = 0; i < padCount; i++) {
    const rx = 4 + Math.floor(rand() * 6);
    scene.pads.push({
      x: w * 0.06 + rand() * w * 0.88,
      y: spread(i, padCount, rand()),
      rx,
      ry: Math.max(3, Math.round(rx * 0.75)),
      notch: rand() * Math.PI * 2,
      tint: 0.88 + rand() * 0.24,
      phase: rand() * Math.PI * 2,
      flower: rand() > 0.55,
    });
  }

  // Free-floating lotus blooms.
  for (let i = 0; i < Math.round(padCount / 3); i++) {
    scene.blooms.push({
      x: w * 0.1 + rand() * w * 0.8,
      y: rand() * worldH,
      phase: rand() * Math.PI * 2,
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

  const fishTypes = ["koi", "gold", "koi", "platinum", "shadow", "koi", "gold"];
  const fishCount = Math.min(20, Math.max(5, Math.round(worldH / 22)));
  for (let i = 0; i < fishCount; i++) {
    // Faster fish beat their tails faster, like real cruisers.
    const pace = 0.8 + rand() * 0.5;
    scene.fishes.push({
      x0: rand() * w,
      y: spread(i, fishCount, rand()),
      dir: rand() > 0.5 ? 1 : -1,
      speed: (w / 26) * pace,
      freq: 2 * Math.PI * (0.35 + 0.5 * pace),
      type: fishTypes[i % fishTypes.length],
      phase: rand() * Math.PI * 2,
      bobAmp: 1 + rand() * 2,
      bobFreq: 0.5 + rand() * 0.5,
      bobPhase: rand() * Math.PI * 2,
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

// Static layer: pond bed + pebbles + baked surface film. Rendered once
// per resize / theme change, then blitted every frame (fast scroll).
function renderStatic(world, w, worldH, lightTheme) {
  const P = lightTheme ? DAY : NIGHT;
  const ctx = world.getContext("2d");
  const img = ctx.createImageData(w, worldH);
  const d = img.data;
  for (let wy = 0; wy < worldH; wy++) {
    for (let x = 0; x < w; x++) {
      let c = band(P.bed, wy / worldH, x, wy);
      if (lightTheme) {
        // Cobbled pebble stones in 3x3 blocks.
        const bx = Math.floor(x / 3);
        const by = Math.floor(wy / 3);
        const st = hash(bx, by, 14);
        if (st > 0.22) {
          c = shade(c, 0.94 + hash(bx, by, 15) * 0.12);
          const lx = x - bx * 3;
          const ly = wy - by * 3;
          if (lx === 0 || ly === 0) c = shade(c, 1.07);
          else if (lx === 2 || ly === 2) c = shade(c, 0.9);
        } else {
          c = shade(c, 0.8);
        }
      } else {
        const patch = hash(x >> 1, wy >> 1, 9);
        if (patch > 0.78) c = shade(c, 0.9);
        else if (patch < 0.12) c = shade(c, 1.08);
      }
      // Bake the translucent film over the bed.
      c = lerp(c, P.film, P.filmAlpha);
      const i = (wy * w + x) * 4;
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Dynamic layer: everything alive, drawn into a world-size canvas each
// frame at integer world coords, then blitted with the static layer so
// it all glides together while scrolling.
function renderDynamic(dyn, w, worldH, camY, vh, t, lightTheme, scene) {
  const P = lightTheme ? DAY : NIGHT;
  const ctx = dyn.getContext("2d");
  ctx.clearRect(0, 0, w, worldH);
  // Underwater colors are pre-mixed with the film (same result as the
  // old translucent overlay pass, but free every frame).
  const sub = (c) => css(lerp(c, P.film, P.filmAlpha));
  const top = Math.max(0, Math.floor(camY) - 12);
  const bottom = Math.min(worldH, Math.ceil(camY + vh) + 12);
  const visible = (wy, margin) => wy > top - margin && wy < bottom + margin;

  // --- Underwater weeds ---
  scene.weeds.forEach((wd) => {
    if (!visible(wd.rootY, wd.height + 4)) return;
    for (let k = 0; k < wd.height; k++) {
      const wy = Math.round(wd.rootY - k);
      const sway = Math.round(Math.sin(k * 0.45 + t * wd.speed + wd.phase) * wd.amp);
      const x = Math.round(wd.x + sway);
      if (x < 0 || x >= w || wy < 0 || wy >= worldH) continue;
      const tip = k / wd.height;
      ctx.fillStyle = sub(shade(P.weed, 0.75 + tip * 0.5));
      ctx.fillRect(x, wy, 1, 1);
      if (k % 4 === 2) {
        ctx.fillStyle = sub(shade(P.weed, 0.65 + tip * 0.4));
        ctx.fillRect(x + (sway >= 0 ? 1 : -1), wy, 1, 1);
      }
    }
  });

  // --- Fish: steady travel bank to bank. The body flows with a
  // subcarangiform wave: bending travels head to tail, growing toward
  // the tail while the head stays nearly steady.
  scene.fishes.forEach((f) => {
    const spr = f.dir === 1 ? SWIM_SPRITES.E : SWIM_SPRITES.W;
    const L = spr.len;
    // Wrap margin clears the whole body, so fish exit fully before
    // re-entering on the far bank — no visible popping.
    const margin = L + 8;
    const span = w + margin * 2;
    let cx = (f.x0 + f.dir * t * f.speed + margin) % span;
    if (cx < 0) cx += span;
    cx -= margin;
    const cy = f.y + Math.sin(t * f.bobFreq + f.bobPhase) * f.bobAmp;
    if (!visible(cy, L / 2 + 6)) return;
    if (cx < -margin || cx > w + margin) return;
    const pal = FISH_PALS[f.type];
    const shadowStyle = sub(lightTheme ? [105, 140, 130] : [4, 14, 22]);
    const beat = t * f.freq + f.phase;
    const headX = cx + f.dir * (L / 2);
    // Full tail sweep: the tip swings ~45 degrees each way while the
    // front half stays nearly rigid; amplitude breathes gently.
    const sweep = 7.0 * (0.85 + 0.15 * Math.sin(t * 0.5 + f.phase));
    // Two passes: every shadow lands on the bed first, then bodies paint
    // over — a single interleaved pass lets shadows cover the fish.
    for (let pass = 0; pass < 2; pass++) {
      if (pass === 0) ctx.fillStyle = shadowStyle;
      for (let i = 0; i < spr.pixels.length; i++) {
        const p = spr.pixels[i];
        const sFrac = p.s / L;
        const wave =
          sweep * Math.pow(sFrac, 2.5) * Math.sin(beat - 2.4 * sFrac) +
          0.35 * Math.sin(beat - 0.6) * (1 - sFrac);
        const x = Math.round(headX - f.dir * p.s);
        const y = Math.round(cy + wave + p.b);
        if (x < 0 || x >= w - 1 || y < 0 || y >= worldH - 2) continue;
        if (pass === 0) {
          ctx.fillRect(x + 1, y + 2, 1, 1);
        } else {
          let c = pal[p.ch];
          if (!lightTheme) c = shade(c, 0.5);
          ctx.fillStyle = sub(c);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  });

  const dot = (x, wy, c) => {
    if (x < 0 || wy < 0 || x >= w || wy >= worldH) return;
    ctx.fillStyle = css(c);
    ctx.fillRect(x, Math.round(wy), 1, 1);
  };

  const bloom = (fx, fy) => {
    // White lotus: diamond of petals, blush tips, golden heart.
    dot(fx, fy - 2, P.flower);
    dot(fx - 1, fy - 1, P.flower);
    dot(fx, fy - 1, P.flower);
    dot(fx + 1, fy - 1, P.flower);
    dot(fx - 2, fy, P.flowerBlush);
    dot(fx - 1, fy, P.flower);
    dot(fx, fy, P.flowerCenter);
    dot(fx + 1, fy, P.flower);
    dot(fx + 2, fy, P.flowerBlush);
    dot(fx - 1, fy + 1, P.flower);
    dot(fx, fy + 1, P.flowerCenter);
    dot(fx + 1, fy + 1, P.flower);
    dot(fx, fy + 2, P.flowerBlush);
  };

  // --- Lily pads (floating on the surface) ---
  scene.pads.forEach((p) => {
    if (!visible(p.y, p.ry + 3)) return;
    const bob = Math.round(Math.sin(t * 0.7 + p.phase));
    const py = Math.round(p.y + bob);
    const px = Math.round(p.x);
    for (let y = py - p.ry - 1; y <= py + p.ry + 1; y++) {
      for (let x = px - p.rx - 1; x <= px + p.rx + 1; x++) {
        if (x < 0 || x >= w || y < 0 || y >= worldH) continue;
        const nx = (x - px) / p.rx;
        const ny = (y - py) / p.ry;
        const dist = Math.sqrt(nx * nx + ny * ny);
        if (dist > 1) continue;
        const ang = Math.atan2(ny, nx);
        if (dist > 0.15 && Math.abs(angleDiff(ang, p.notch)) < 0.25) continue;
        let c;
        if (dist > 0.8) c = shade(P.padRim, p.tint);
        else if (hash(x, y, 3) > 0.94) c = shade(P.padLight, p.tint);
        else c = shade(P.pad, p.tint);
        // Stem scar at the center.
        if (dist < 0.12) c = shade(P.padRim, p.tint * 0.9);
        ctx.fillStyle = css(c);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    if (p.flower) bloom(px + Math.round(p.rx * 0.35), py - Math.round(p.ry * 0.3));
  });

  // --- Free-floating blooms ---
  scene.blooms.forEach((b) => {
    const wy = b.y + Math.sin(t * 0.7 + b.phase);
    if (!visible(wy, 3)) return;
    bloom(Math.round(b.x), Math.round(wy));
  });

  // --- Reeds at the banks (foreground) ---
  scene.reeds.forEach((r) => {
    if (!visible(r.baseY, r.height + 3)) return;
    for (let k = 0; k < r.height; k++) {
      const wy = r.baseY - k;
      if (wy < 0 || wy >= worldH) continue;
      const sway = Math.round(Math.sin(t * 1.2 + r.phase) * (k / r.height) * 2);
      const x = r.x + sway;
      if (x < 0 || x >= w - 1) continue;
      const isTip = r.cattail && k >= r.height - 5;
      if (isTip && k < r.height - 1) {
        ctx.fillStyle = css(shade(P.cattail, 1));
        ctx.fillRect(x, wy, 1, 1);
        ctx.fillStyle = css(shade(P.cattail, 0.8));
        ctx.fillRect(x + 1, wy, 1, 1);
      } else if (!isTip) {
        ctx.fillStyle = css(shade(P.reed, 0.8 + (k / r.height) * 0.4));
        ctx.fillRect(x, wy, 1, 1);
      }
    }
  });

  // --- Night fireflies above the water ---
  if (!lightTheme) {
    scene.fireflies.forEach((fl) => {
      const wy = fl.y + Math.cos(t * 0.7 + fl.phase) * 2;
      if (!visible(wy, 2)) return;
      const x = Math.round(fl.x + Math.sin(t * 0.9 + fl.phase) * 3);
      if (Math.sin(t * fl.speed + fl.phase * 3) > 0.45) {
        dot(x, Math.round(wy), [225, 242, 160]);
        if (hash(x, Math.round(wy), 5) > 0.5) dot(x + 1, Math.round(wy), [150, 180, 100]);
      }
    });
  }
}

// Viewport-space surface light: ripples, caustics, glints, moonlight,
// vignette. Single cheap pass over visible cells only.
function renderLight(ctx, vw, vh, camY, t, lightTheme, vig) {
  const P = lightTheme ? DAY : NIGHT;
  const img = ctx.getImageData(0, 0, vw, vh);
  const d = img.data;
  const shimmerX = vw * 0.6 + Math.sin(t * 0.15) * vw * 0.08;
  for (let sy = 0; sy < vh; sy++) {
    const wy = camY + sy;
    const wyi = Math.floor(wy);
    for (let x = 0; x < vw; x++) {
      const i = (sy * vw + x) * 4;
      let r = d[i];
      let g = d[i + 1];
      let b = d[i + 2];
      // Drifting ripple rows (stick to the world).
      const wv = Math.sin(x * 0.25 + t * 1.1) * 1.5 + Math.sin(x * 0.07 - t * 0.6 + wy * 0.05) * 2;
      const row = Math.round(wy + wv);
      if (((row % 9) + 9) % 9 === 0) {
        const k = lightTheme ? 0.4 : 0.35;
        r += (P.ripple[0] - r) * k;
        g += (P.ripple[1] - g) * k;
        b += (P.ripple[2] - b) * k;
      }
      // Sunlight caustic web dancing on the surface.
      if (lightTheme) {
        const v = Math.sin(x * 0.55 + t * 1.4 + Math.sin(wy * 0.5 - t * 0.9) * 1.3);
        if (v > 0.94) {
          r += (255 - r) * 0.55;
          g += (255 - g) * 0.55;
          b += (252 - b) * 0.55;
        }
      }
      // Sparse glints.
      if (hash(x, wyi, Math.floor(t * 2)) > 0.994) {
        r += (P.ripple[0] - r) * 0.7;
        g += (P.ripple[1] - g) * 0.7;
        b += (P.ripple[2] - b) * 0.7;
      }
      // Night moonlight shimmer patch.
      if (!lightTheme) {
        const nx = (x - shimmerX) / (vw * 0.1);
        const ny = (sy - vh * 0.35) / (vh * 0.3);
        if (nx * nx + ny * ny < 1 && hash(x, wyi, Math.floor(t * 3)) > 0.45) {
          r += (150 - r) * 0.4;
          g += (190 - g) * 0.4;
          b += (220 - b) * 0.4;
        }
      }
      // Vignette.
      const v = vig[sy * vw + x];
      if (v > 0) {
        r += (P.vignette[0] - r) * v;
        g += (P.vignette[1] - g) * v;
        b += (P.vignette[2] - b) * v;
      }
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
  }
  ctx.putImageData(img, 0, 0);
}

const PixelPond = (props) => {
  const canvasRef = useRef(null);
  const themeRef = useRef(props.lightTheme);
  themeRef.current = props.lightTheme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    let vw = 0;
    let vh = 0;
    let worldH = 0;
    let scene = null;
    let vig = null;
    let lastTheme = null;
    const bed = document.createElement("canvas");
    const dyn = document.createElement("canvas");

    const measure = () => {
      const w = Math.max(90, Math.ceil(window.innerWidth / PIXEL));
      const h = Math.max(60, Math.ceil(window.innerHeight / PIXEL));
      const wh = Math.min(1500, Math.max(h + 1, Math.ceil(document.body.scrollHeight / PIXEL)));
      if (w === vw && h === vh && wh === worldH) return;
      vw = w;
      vh = h;
      worldH = wh;
      canvas.width = vw;
      canvas.height = vh;
      bed.width = vw;
      bed.height = worldH;
      dyn.width = vw;
      dyn.height = worldH;
      scene = makeScene(vw, worldH);
      // Precompute vignette factors for the light pass.
      vig = new Float32Array(vw * vh);
      for (let sy = 0; sy < vh; sy++) {
        for (let x = 0; x < vw; x++) {
          const nx = (x / vw - 0.5) * 2;
          const ny = (sy / vh - 0.5) * 2;
          const v = Math.min(1, nx * nx * 0.5 + ny * ny * 0.5);
          vig[sy * vw + x] = v > 0.55 ? (v - 0.55) * 0.5 : 0;
        }
      }
      lastTheme = null; // force static re-render
    };
    measure();
    window.addEventListener("resize", measure);

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let last = 0;
    let running = true;
    let lastScrollT = 0;
    let measureTick = 0;

    const draw = (now) => {
      const theme = themeRef.current;
      if (theme !== lastTheme) {
        renderStatic(bed, vw, worldH, theme);
        lastTheme = theme;
      }
      const rawCam = window.scrollY / PIXEL;
      // Glide smoothly while scrolling, snap to crisp cells at rest.
      const scrolling = !reducedMotion && now - lastScrollT < 160;
      const camY = scrolling ? rawCam : Math.round(rawCam);
      const maxCam = Math.max(0, worldH - vh);
      const cam = Math.min(maxCam, Math.max(0, camY));
      renderDynamic(dyn, vw, worldH, cam, vh, now / 1000, theme, scene);
      ctx.imageSmoothingEnabled = scrolling;
      ctx.drawImage(bed, 0, cam, vw, vh, 0, 0, vw, vh);
      ctx.drawImage(dyn, 0, cam, vw, vh, 0, 0, vw, vh);
      ctx.imageSmoothingEnabled = false;
      renderLight(ctx, vw, vh, cam, now / 1000, theme, vig);
    };

    const frame = (now) => {
      if (!running) return;
      if (!reducedMotion && now - last > 1000 / FPS) {
        last = now;
        if (++measureTick % 90 === 0) measure();
        draw(now);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onScroll = () => {
      lastScrollT = performance.now();
      if (reducedMotion) {
        measure();
        const theme = themeRef.current;
        if (theme !== lastTheme) {
          renderStatic(bed, vw, worldH, theme);
          lastTheme = theme;
        }
        const cam = Math.min(Math.max(0, worldH - vh), Math.max(0, window.scrollY / PIXEL));
        renderDynamic(dyn, vw, worldH, cam, vh, 3, theme, scene);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(bed, 0, cam, vw, vh, 0, 0, vw, vh);
        ctx.drawImage(dyn, 0, cam, vw, vh, 0, 0, vw, vh);
        ctx.imageSmoothingEnabled = false;
        renderLight(ctx, vw, vh, cam, 3, theme, vig);
      }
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

    // First paint.
    draw(performance.now());

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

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

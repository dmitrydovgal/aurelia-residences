/*
 * Procedural cloud textures. Periodic fractal value noise -> soft white/peach alpha, drawn once on a small canvas.
 * Each texture tiles horizontally, so a layer can drift forever with a pure CSS translate (no per-frame JS, no assets).
 */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const fade = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function periodicNoise(w, h, gx, gy, rand) {
  const g = new Float32Array(gx * gy);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = (y / h) * gy, y0 = Math.floor(fy), ty = fade(fy - y0);
    const r0 = (y0 % gy) * gx, r1 = ((y0 + 1) % gy) * gx;
    for (let x = 0; x < w; x++) {
      const fx = (x / w) * gx, x0 = Math.floor(fx), tx = fade(fx - x0);
      const c0 = x0 % gx, c1 = (x0 + 1) % gx;
      out[y * w + x] = lerp(lerp(g[r0 + c0], g[r0 + c1], tx), lerp(g[r1 + c0], g[r1 + c1], tx), ty);
    }
  }
  return out;
}

/** @returns data-URL of a horizontally tileable cloud strip */
export function cloudTexture({ seed = 1, w = 1280, h = 320, scale = 2, aspect = 3.6, cover = 0.5, gain = 2.4, tint = [255, 246, 238], mid = [236, 212, 208], shade = [140, 118, 142] }) {
  const rand = rng(seed);
  const field = new Float32Array(w * h);
  let amp = 1, total = 0;
  for (let o = 0; o < 4; o++) {
    const gy = Math.max(2, Math.round(scale * 2 ** o)); // cells are ~round once the strip is stretched over the viewport
    const n = periodicNoise(w, h, Math.round(gy * aspect), gy, rand);
    for (let i = 0; i < field.length; i++) field[i] += n[i] * amp;
    total += amp; amp *= 0.5;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const at = (x, y) => field[Math.min(h - 1, Math.max(0, y)) * w + ((x + w) % w)] / total;
  for (let y = 0; y < h; y++) {
    const edge = Math.sin((y / h) * Math.PI); // soft top/bottom so strips blend into the sky
    for (let x = 0; x < w; x++) {
      const v = at(x, y);
      const a = fade(clamp01((v - (1 - cover) * 0.78) / 0.16)) * Math.pow(edge, 0.7);
      // lighting: the density is a height-field lit from the upper left -> bright puffy tops, mauve shaded undersides
      const hx = at(x + 12, y) - at(x - 12, y), hy = at(x, y + 12) - at(x, y - 12);
      let lam = 0.5 + gain * (0.5 * hx + 0.7 * hy) * 1.6 + (v - 0.5) * 0.9 - (y / h - 0.5) * 0.35;
      lam = clamp01(lam);
      const i = (y * w + x) * 4;
      const t = lam < 0.5 ? lam * 2 : (lam - 0.5) * 2, lo = lam < 0.5 ? shade : mid, hi = lam < 0.5 ? mid : tint;
      img.data[i] = lerp(lo[0], hi[0], t); img.data[i + 1] = lerp(lo[1], hi[1], t); img.data[i + 2] = lerp(lo[2], hi[2], t);
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

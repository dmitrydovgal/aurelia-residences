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
export function cloudTexture({ seed = 1, w = 768, h = 256, scale = 3, cover = 0.5, tint = [255, 240, 232], shade = [196, 168, 170] }) {
  const rand = rng(seed);
  const field = new Float32Array(w * h);
  let amp = 1, total = 0;
  for (let o = 0; o < 5; o++) {
    const n = periodicNoise(w, h, scale * 2 ** o, Math.max(2, Math.round(scale * 0.5 * 2 ** o)), rand);
    for (let i = 0; i < field.length; i++) field[i] += n[i] * amp;
    total += amp; amp *= 0.52;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const edge = Math.sin((y / h) * Math.PI); // soft top/bottom so strips blend into the sky
    for (let x = 0; x < w; x++) {
      const v = field[y * w + x] / total;
      const a = fade(clamp01((v - (1 - cover) * 0.78) / 0.2)) * edge;
      const k = clamp01((v - 0.35) / 0.4);
      const i = (y * w + x) * 4;
      img.data[i] = lerp(shade[0], tint[0], k); img.data[i + 1] = lerp(shade[1], tint[1], k); img.data[i + 2] = lerp(shade[2], tint[2], k);
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

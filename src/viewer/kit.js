import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* ---------- materials (one shared set per model build) ---------- */
export function createMaterials() {
  const std = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  return {
    plinth: std('#2c2621', 0.7),
    wall: std('#ece6da', 0.92),
    cap: std('#b99d74', 0.34, 0.85),
    metal: std('#b59a72', 0.34, 0.85),
    darkMetal: std('#4a4036', 0.4, 0.7),
    wood: std('#8c7156', 0.55),
    walnut: std('#5a4636', 0.5),
    deck: std('#a58b6c', 0.7),
    stone: std('#e4ddcf', 0.55),
    tile: std('#d8d1c3', 0.5),
    fabric: std('#cfc5b3', 0.95),
    fabric2: std('#b9ab94', 0.95),
    linen: std('#f0ebe1', 0.95),
    rug: std('#d9d1c3', 1),
    white: std('#f3efe7', 0.35),
    leaf: std('#6f8566', 0.9),
    leaf2: std('#82917c', 0.9),
    water: std('#86b0ae', 0.08, 0.1, { transparent: true, opacity: 0.86 }),
    mirror: std('#cfc8ba', 0.06, 1),
    lamp: new THREE.MeshStandardMaterial({ color: '#ffe6bd', emissive: '#ffcf8a', emissiveIntensity: 0.9, roughness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({
      color: '#dbe6e2', roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.2, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide,
    }),
  };
}

/* ---------- primitives: every box has its pivot at the bottom centre so it can "grow" from the floor ---------- */
const flat = (cache) => {
  const m = new Map();
  return (w, h, d) => {
    const k = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
    if (!m.has(k)) { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); m.set(k, g); }
    return m.get(k);
  };
};
const boxGeo = flat();

export function box(w, h, d, mat, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(boxGeo(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.receive !== false;
  return mesh;
}
export function soft(w, h, d, mat, x = 0, y = 0, z = 0, r = 0.05) {
  const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  g.translate(0, h / 2, 0);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function cyl(r, h, mat, x = 0, y = 0, z = 0, seg = 28) {
  const g = new THREE.CylinderGeometry(r, r, h, seg);
  g.translate(0, h / 2, 0);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function ball(r, mat, x = 0, y = 0, z = 0, sy = 1) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat);
  m.position.set(x, y, z);
  m.scale.y = sy;
  m.castShadow = true;
  return m;
}
const G = (...kids) => { const g = new THREE.Group(); kids.forEach((k) => k && g.add(k)); return g; };

/* ---------- furniture library. Local origin = floor level, front faces +z. ---------- */
export const furniture = {
  sofa(M, { len = 2.4, depth = 0.95 } = {}) {
    const g = G(soft(len, 0.36, depth, M.fabric, 0, 0.08, 0, 0.06));
    const n = Math.max(2, Math.round(len / 0.85));
    const cw = (len - 0.36) / n;
    for (let i = 0; i < n; i++) g.add(soft(cw - 0.02, 0.15, depth - 0.3, M.fabric2, -len / 2 + 0.18 + cw * (i + 0.5), 0.44, 0.12, 0.05));
    g.add(soft(len, 0.52, 0.24, M.fabric, 0, 0.3, -depth / 2 + 0.12, 0.08));
    g.add(soft(0.18, 0.28, depth, M.fabric, -len / 2 + 0.09, 0.44, 0, 0.06), soft(0.18, 0.28, depth, M.fabric, len / 2 - 0.09, 0.44, 0, 0.06));
    [-1, 1].forEach((s) => { const p = soft(0.42, 0.34, 0.12, M.fabric2, s * (len / 2 - 0.5), 0.56, -depth / 2 + 0.34, 0.05); p.rotation.x = -0.2; g.add(p); });
    return g;
  },
  armchair(M) {
    const g = G(soft(0.85, 0.3, 0.8, M.fabric2, 0, 0.1, 0, 0.07));
    g.add(soft(0.62, 0.14, 0.56, M.fabric, 0, 0.4, 0.07, 0.05), soft(0.85, 0.46, 0.2, M.fabric2, 0, 0.3, -0.3, 0.08));
    g.add(soft(0.14, 0.26, 0.74, M.fabric2, -0.36, 0.4, 0, 0.05), soft(0.14, 0.26, 0.74, M.fabric2, 0.36, 0.4, 0, 0.05));
    return g;
  },
  bed(M, { w = 1.8, l = 2.1 } = {}) {
    const g = G(box(w + 0.1, 0.22, l, M.walnut, 0, 0.04, 0), soft(w, 0.24, l - 0.06, M.linen, 0, 0.26, 0.02, 0.06));
    g.add(soft(w + 0.24, 0.98, 0.1, M.fabric2, 0, 0.1, -l / 2 - 0.02, 0.04));
    const pw = (w - 0.2) / 2;
    [-1, 1].forEach((s) => g.add(soft(pw, 0.12, 0.38, M.white, s * (pw / 2 + 0.04), 0.5, -l / 2 + 0.34, 0.05)));
    g.add(soft(w + 0.02, 0.06, l * 0.34, M.fabric2, 0, 0.5, l * 0.3, 0.03));
    return g;
  },
  nightstand(M) {
    const g = G(box(0.42, 0.42, 0.4, M.walnut, 0, 0.1, 0), cyl(0.012, 0.22, M.metal, 0, 0.52, 0), cyl(0.09, 0.14, M.lamp, 0, 0.66, 0, 16));
    return g;
  },
  wardrobe(M, { len = 1.8, h = 2.2 } = {}) {
    return G(box(len, h, 0.6, M.walnut, 0, 0, 0), box(0.012, h * 0.82, 0.02, M.metal, 0, h * 0.09, 0.31), box(len * 0.98, 0.02, 0.02, M.metal, 0, h * 0.5, 0.31));
  },
  bench(M) { return G(soft(1.3, 0.18, 0.42, M.fabric2, 0, 0.3, 0, 0.05), box(1.2, 0.3, 0.3, M.darkMetal, 0, 0, 0)); },
  kitchen(M, { len = 3 } = {}) {
    const g = G(box(len, 0.86, 0.62, M.walnut, 0, 0, 0), box(len + 0.02, 0.04, 0.66, M.stone, 0, 0.86, 0.01), box(len, 0.012, 0.012, M.metal, 0, 0.78, 0.315));
    g.add(box(0.5, 0.012, 0.36, M.darkMetal, len * 0.2, 0.9, 0.0), box(0.4, 0.02, 0.32, M.mirror, -len * 0.18, 0.9, 0.0));
    g.add(box(0.72, 2.05, 0.66, M.darkMetal, len / 2 + 0.37, 0, 0.02));
    g.add(box(len, 0.62, 0.34, M.walnut, 0, 1.45, -0.14));
    return g;
  },
  island(M, { len = 2.2 } = {}) {
    return G(box(len, 0.88, 0.86, M.walnut, 0, 0, 0), box(len + 0.08, 0.05, 1.0, M.stone, 0, 0.88, 0.04), box(len, 0.012, 0.012, M.metal, 0, 0.8, 0.435));
  },
  stool(M) { return G(cyl(0.17, 0.04, M.fabric2, 0, 0.66, 0, 24), cyl(0.014, 0.66, M.metal, 0, 0, 0, 8), cyl(0.13, 0.015, M.metal, 0, 0, 0, 20)); },
  chair(M) {
    const g = G(soft(0.44, 0.05, 0.44, M.fabric2, 0, 0.44, 0, 0.02), soft(0.44, 0.46, 0.05, M.fabric2, 0, 0.5, -0.2, 0.02));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(box(0.022, 0.44, 0.022, M.metal, a * 0.19, 0, b * 0.19)));
    return g;
  },
  table(M, { w = 1.8, d = 0.9 } = {}) {
    return G(box(w, 0.05, d, M.stone, 0, 0.72, 0), box(0.1, 0.72, d * 0.7, M.walnut, -w * 0.32, 0, 0), box(0.1, 0.72, d * 0.7, M.walnut, w * 0.32, 0, 0));
  },
  diningSet(M, { w = 1.8, d = 0.9, perSide = 2, ends = true } = {}) {
    const g = G(furniture.table(M, { w, d }));
    for (let i = 0; i < perSide; i++) {
      const x = -w / 2 + (w / perSide) * (i + 0.5);
      const a = furniture.chair(M); a.position.set(x, 0, d / 2 + 0.28); a.rotation.y = Math.PI; g.add(a);
      const b = furniture.chair(M); b.position.set(x, 0, -d / 2 - 0.28); g.add(b);
    }
    if (ends) { const e1 = furniture.chair(M); e1.position.set(-w / 2 - 0.28, 0, 0); e1.rotation.y = Math.PI / 2; g.add(e1); const e2 = furniture.chair(M); e2.position.set(w / 2 + 0.28, 0, 0); e2.rotation.y = -Math.PI / 2; g.add(e2); }
    return g;
  },
  coffee(M, { r = 0.5 } = {}) {
    return G(cyl(r, 0.04, M.stone, 0, 0.36, 0, 36), cyl(r * 0.9, 0.34, M.darkMetal, 0, 0.02, 0, 36), ball(0.07, M.leaf, 0.1, 0.46, 0.05), cyl(0.05, 0.06, M.metal, 0.1, 0.4, 0.05, 14));
  },
  rug(M, { w = 3, d = 2 } = {}) { return G(soft(w, 0.016, d, M.rug, 0, 0, 0, 0.007)); },
  plant(M, { h = 1.2 } = {}) {
    const g = G(cyl(0.17, 0.34, M.darkMetal, 0, 0, 0, 20));
    g.add(ball(0.3 * h / 1.2, M.leaf, 0, 0.55 * h / 1.2 + 0.2, 0, 1.15), ball(0.22 * h / 1.2, M.leaf2, 0.14, 0.92 * h / 1.2 + 0.2, 0.05, 1), ball(0.2 * h / 1.2, M.leaf, -0.12, 0.8 * h / 1.2 + 0.25, -0.06, 1));
    return g;
  },
  tub(M, { len = 1.7, w = 0.8 } = {}) {
    return G(soft(len, 0.56, w, M.white, 0, 0, 0, 0.18), soft(len - 0.16, 0.02, w - 0.16, M.tile, 0, 0.55, 0, 0.01), box(0.03, 0.34, 0.03, M.metal, -len / 2 + 0.2, 0.55, 0));
  },
  vanity(M, { w = 1 } = {}) {
    const g = G(box(w, 0.78, 0.5, M.walnut, 0, 0, 0), box(w + 0.02, 0.04, 0.54, M.stone, 0, 0.78, 0.01), cyl(0.17, 0.03, M.white, 0, 0.8, 0.02, 24));
    g.add(box(w * 0.9, 0.9, 0.02, M.mirror, 0, 1.1, -0.24, { cast: false }), box(0.02, 0.2, 0.02, M.metal, 0, 0.86, -0.15));
    return g;
  },
  wc(M) { return G(soft(0.38, 0.4, 0.62, M.white, 0, 0, 0.05, 0.1), box(0.38, 0.72, 0.2, M.white, 0, 0, -0.3)); },
  lounger(M) {
    const g = G(box(0.7, 0.2, 1.9, M.walnut, 0, 0.0, 0), soft(0.64, 0.1, 1.2, M.linen, 0, 0.2, 0.28, 0.04));
    const back = soft(0.64, 0.1, 0.7, M.linen, 0, 0.26, -0.58, 0.04); back.rotation.x = 0.55; back.position.y = 0.3; g.add(back);
    return g;
  },
  planter(M, { len = 2 } = {}) {
    const g = G(box(len, 0.5, 0.42, M.stone, 0, 0, 0));
    const n = Math.round(len / 0.5);
    for (let i = 0; i < n; i++) g.add(ball(0.22, i % 2 ? M.leaf : M.leaf2, -len / 2 + 0.25 + i * (len - 0.5) / Math.max(1, n - 1), 0.62, 0, 1.2));
    return g;
  },
  pool(M, { w = 4, d = 1.8 } = {}) {
    const g = G(box(w, 0.42, d, M.stone, 0, 0, 0));
    g.add(box(w - 0.3, 0.012, d - 0.3, M.water, 0, 0.405, 0, { cast: false }));
    return g;
  },
};
export const FURNITURE_FNS = furniture;
export { THREE };

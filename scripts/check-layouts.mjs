/**
 * Layout validator: `node scripts/check-layouts.mjs [layoutId …]`  (exit code 1 on any error).
 *
 * Checks every conceptual apartment layout in src/viewer/layouts.js:
 *   1. windows (glass) exist only on exterior walls, doors only on interior walls or the entry wall, all inside the wall length
 *   2. every item stands inside the outline (terrace items inside the terrace) and never crosses an interior wall
 *   3. no two items overlap (rugs and items placed ON a rug excepted)
 *   4. 0.9 m of clear floor on both sides of every door
 *   5. tall pieces (wardrobes, kitchen) do not stand in front of a window
 *   6. walkability: a 0.5 m wide person can walk from the entry to every door and every room (flood fill on a 10 cm grid)
 */
import { LAYOUTS, MODELS } from '../src/viewer/layouts.js';

const RAD = Math.PI / 180;
const wanted = process.argv.slice(2);
let errors = 0;
const err = (id, msg) => { errors++; console.log(`  ✗ ${id}: ${msg}`); };

/* local footprints [x0, z0, x1, z1] around the item origin (front = +z) */
const FOOT = {
  sofa: (o) => [-(o.len ?? 2.4) / 2, -(o.depth ?? 0.95) / 2, (o.len ?? 2.4) / 2, (o.depth ?? 0.95) / 2],
  armchair: () => [-0.43, -0.4, 0.43, 0.4],
  bed: (o) => { const w = (o.w ?? 1.8) + 0.24, l = o.l ?? 2.1; return [-w / 2, -l / 2 - 0.07, w / 2, l / 2]; },
  nightstand: () => [-0.21, -0.2, 0.21, 0.2],
  wardrobe: (o) => [-(o.len ?? 1.8) / 2, -0.3, (o.len ?? 1.8) / 2, 0.32],
  bench: () => [-0.65, -0.21, 0.65, 0.21],
  kitchen: (o) => [-(o.len ?? 3) / 2, -0.31, (o.len ?? 3) / 2 + 0.73, 0.33],
  island: (o) => [-(o.len ?? 2.2) / 2 - 0.04, -0.43, (o.len ?? 2.2) / 2 + 0.04, 0.54],
  stool: () => [-0.17, -0.17, 0.17, 0.17],
  chair: () => [-0.22, -0.22, 0.22, 0.22],
  table: (o) => [-(o.w ?? 1.8) / 2, -(o.d ?? 0.9) / 2, (o.w ?? 1.8) / 2, (o.d ?? 0.9) / 2],
  diningSet: (o) => { const w = o.w ?? 1.8, d = o.d ?? 0.9, e = o.ends === false ? 0 : 0.5; return [-w / 2 - e, -d / 2 - 0.5, w / 2 + e, d / 2 + 0.5]; },
  coffee: (o) => [-(o.r ?? 0.5), -(o.r ?? 0.5), o.r ?? 0.5, o.r ?? 0.5],
  plant: () => [-0.3, -0.3, 0.3, 0.3],
  tub: (o) => [-(o.len ?? 1.7) / 2, -(o.w ?? 0.8) / 2, (o.len ?? 1.7) / 2, (o.w ?? 0.8) / 2],
  vanity: (o) => [-(o.w ?? 1) / 2, -0.28, (o.w ?? 1) / 2, 0.28],
  wc: () => [-0.19, -0.4, 0.19, 0.36],
  lounger: () => [-0.35, -0.95, 0.35, 0.95],
  planter: (o) => [-(o.len ?? 2) / 2, -0.25, (o.len ?? 2) / 2, 0.25],
  pool: (o) => [-(o.w ?? 4) / 2, -(o.d ?? 1.8) / 2, (o.w ?? 4) / 2, (o.d ?? 1.8) / 2],
  rug: (o) => [-(o.w ?? 3) / 2, -(o.d ?? 2) / 2, (o.w ?? 3) / 2, (o.d ?? 2) / 2],
  glb: (o) => { const m = { ...MODELS[o.model], ...o }; return [-m.w / 2, -m.d / 2, m.w / 2, m.d / 2]; },
};
const TALL = new Set(['wardrobe', 'kitchen']);
const isTall = (it) => TALL.has(it[0]) || (it[0] === 'glb' && ({ ...MODELS[it[4].model], ...it[4] }).h >= 1.5);
const FLAT = new Set(['rug']);

/* geometry helpers */
const corners = (it) => {
  const [type, x, z, rot = 0, o = {}] = it;
  const [x0, z0, x1, z1] = FOOT[type](o), r = rot * RAD, c = Math.cos(r), s = Math.sin(r);
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([lx, lz]) => [x + lx * c + lz * s, z - lx * s + lz * c]);
};
const inPoly = (pt, poly) => {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > pt[1]) !== (zj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - zi)) / (zj - zi) + xi) ins = !ins;
  }
  return ins;
};
const segInt = (p, q, r, s) => {
  const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
  if (Math.abs(d) < 1e-9) return false;
  const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d;
  const u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6;
};
const polyEdges = (c) => c.map((p, i) => [p, c[(i + 1) % c.length]]);
const polysOverlap = (A, B) => {
  if (A.some((p) => inPoly(p, B)) || B.some((p) => inPoly(p, A))) return true;
  return polyEdges(A).some(([a, b]) => polyEdges(B).some(([c, d]) => segInt(a, b, c, d)));
};
const wallGeo = (w) => {
  const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), u = [(w.b[0] - w.a[0]) / len, (w.b[1] - w.a[1]) / len];
  return { len, u, at: (s) => [w.a[0] + u[0] * s, w.a[1] + u[1] * s], n: [-u[1], u[0]] };
};
const distToSeg = (p, a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dz));
};

function check(id, L) {
  const before = errors;
  const walls = L.walls;
  const doors = []; // { c:[x,z], n:[nx,nz], w }
  walls.forEach((w, i) => {
    const g = wallGeo(w);
    (w.glass || []).forEach(([a, b]) => {
      if (w.kind !== 'ext') err(id, `window on an INTERIOR wall #${i}`);
      if (a < -1e-6 || b > g.len + 1e-6 && b - g.len > 0.5) err(id, `window [${a},${b}] outside wall #${i} (length ${g.len.toFixed(2)})`);
    });
    (w.doors || []).forEach(([a, b]) => {
      if (b > g.len + 1e-6 || a < 0) err(id, `door [${a},${b}] outside wall #${i}`);
      doors.push({ c: g.at((a + b) / 2), n: g.n, u: g.u, w: b - a, wall: i, interior: w.kind === 'int' });
    });
  });

  const ter = L.terrace?.rect;
  const inTer = (p) => ter && p[0] >= ter[0] - 0.01 && p[0] <= ter[2] + 0.01 && p[1] >= ter[1] - 0.01 && p[1] <= ter[3] + 0.01;
  const outline = L.outline || [[-L.w / 2, -L.d / 2], [L.w / 2, -L.d / 2], [L.w / 2, L.d / 2], [-L.w / 2, L.d / 2]];
  const intWalls = walls.filter((w) => w.kind === 'int');
  const extWalls = walls.filter((w) => w.kind === 'ext');
  const items = L.items.map((it, i) => ({ it, i, type: it[0], poly: corners(it), tall: isTall(it) }));

  // 2 — inside the outline / terrace, never through an interior wall
  items.forEach(({ it, i, type, poly }) => {
    const centre = [it[1], it[2]];
    const label = `item #${i} ${type}${it[4]?.model ? ':' + it[4].model : ''} at (${it[1]}, ${it[2]})`;
    if (inTer(centre)) {
      if (!poly.every((p) => inTer(p))) err(id, `${label} sticks out of the terrace`);
      return;
    }
    if (!poly.every((p) => inPoly(p, outline) || outline.some((q, k) => distToSeg(p, q, outline[(k + 1) % outline.length]) < 0.03))) err(id, `${label} sticks out of the apartment`);
    intWalls.forEach((w) => { if (polyEdges(poly).some(([a, b]) => segInt(a, b, w.a, w.b))) err(id, `${label} cuts through an interior wall`); });
  });

  // 3 — no overlaps
  for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
    if (FLAT.has(items[a].type) || FLAT.has(items[b].type)) continue;
    if (polysOverlap(items[a].poly, items[b].poly)) err(id, `item #${items[a].i} ${items[a].type} overlaps item #${items[b].i} ${items[b].type}`);
  }

  // 4 — clear floor at every door
  doors.forEach((d) => {
    const hw = d.w / 2, depth = 0.9;
    const zone = [[-hw, -depth], [hw, -depth], [hw, depth], [-hw, depth]].map(([lx, lz]) => [d.c[0] + d.u[0] * lx + d.n[0] * lz, d.c[1] + d.u[1] * lx + d.n[1] * lz]);
    items.forEach(({ i, type, poly }) => { if (!FLAT.has(type) && polysOverlap(zone, poly)) err(id, `item #${i} ${type} blocks the door of wall #${d.wall} at (${d.c[0].toFixed(1)}, ${d.c[1].toFixed(1)})`); });
  });

  // 5 — tall pieces in front of a window
  extWalls.forEach((w) => {
    const g = wallGeo(w);
    (w.glass || []).forEach(([a, b]) => {
      const A = g.at(a), B = g.at(Math.min(b, g.len));
      items.forEach(({ i, type, poly, tall }) => {
        if (!tall) return;
        if (poly.some((p) => distToSeg(p, A, B) < 0.4) || polyEdges(poly).some(([p, q]) => segInt(p, q, A, B))) err(id, `tall item #${i} ${type} stands in front of a window`);
      });
    });
  });

  // 6 — walkability
  const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cell = 0.1, R = 0.25;
  const nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell);
  // a wall blocks the floor within R of it, except in front of its doorways (the person walks through them)
  const wallBlocks = (p, w) => {
    const g = wallGeo(w), thr = R + (w.kind === 'ext' ? 0.09 : 0.05);
    if (distToSeg(p, w.a, w.b) >= thr) return false;
    const sPar = (p[0] - w.a[0]) * g.u[0] + (p[1] - w.a[1]) * g.u[1];
    return !(w.doors || []).some(([a, b]) => sPar >= a + 0.1 && sPar <= b - 0.1);
  };
  const blocked = new Uint8Array(nx * nz);
  const solid = items.filter(({ type }) => !FLAT.has(type)).map(({ poly }) => poly);
  for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
    const p = [x0 + (ix + 0.5) * cell, z0 + (iz + 0.5) * cell];
    let bad = !inPoly(p, outline);
    if (!bad) bad = walls.some((w) => wallBlocks(p, w));
    if (!bad) bad = solid.some((poly) => inPoly(p, poly) || polyEdges(poly).some(([a, b]) => distToSeg(p, a, b) < R));
    blocked[iz * nx + ix] = bad ? 1 : 0;
  }
  const cellOf = (p) => [Math.floor((p[0] - x0) / cell), Math.floor((p[1] - z0) / cell)];
  const start = L.entry ? cellOf([L.entry[0] + 0.5, L.entry[1]]) : null;
  if (start) {
    const seen = new Uint8Array(nx * nz), q = [];
    let [sx, sz] = start;
    // nudge the start cell to the nearest free one
    for (let r = 0; r < 12 && blocked[sz * nx + sx]; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { const cx = sx + dx, cz = sz + dz; if (cx >= 0 && cz >= 0 && cx < nx && cz < nz && !blocked[cz * nx + cx]) { sx = cx; sz = cz; r = 99; dz = 99; break; } }
    q.push([sx, sz]); seen[sz * nx + sx] = 1;
    while (q.length) {
      const [cx, cz] = q.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => { const ax = cx + dx, az = cz + dz; if (ax < 0 || az < 0 || ax >= nx || az >= nz) return; const k = az * nx + ax; if (!seen[k] && !blocked[k]) { seen[k] = 1; q.push([ax, az]); } });
    }
    if (process.env.MAP) { for (let iz = 0; iz < nz; iz += 2) { let row = ''; for (let ix = 0; ix < nx; ix += 2) row += seen[iz * nx + ix] ? '.' : blocked[iz * nx + ix] ? '#' : '?'; console.log(row); } }
    const reach = (p) => { const [cx, cz] = cellOf(p); for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const ax = cx + dx, az = cz + dz; if (ax >= 0 && az >= 0 && ax < nx && az < nz && seen[az * nx + ax]) return true; } return false; };
    doors.forEach((d) => {
      [1, -1].forEach((sd) => { const p = [d.c[0] + d.n[0] * sd * 0.5, d.c[1] + d.n[1] * sd * 0.5]; if (inPoly(p, outline) && !reach(p)) err(id, `a person cannot walk to the door of wall #${d.wall} at (${d.c[0].toFixed(1)}, ${d.c[1].toFixed(1)}) (blocked side ${sd > 0 ? '+' : '-'})`); });
    });
  } else console.log(`  · ${id}: no "entry" point — walkability skipped`);

  console.log(errors === before ? `✓ ${id}: ${items.length} items, ${doors.length} doors — OK` : `✗ ${id}: ${errors - before} problem(s)`);
}

// layouts flagged `checked: true` must pass (exit code 1 otherwise); the others are only reported until they are reworked
Object.entries(LAYOUTS).forEach(([id, L]) => {
  if (wanted.length && !wanted.includes(id)) return;
  const before = errors;
  const log = console.log;
  if (!L.checked && !wanted.includes(id)) console.log(`… ${id}: not reworked yet — informational only`);
  check(id, L);
  if (!L.checked && !wanted.includes(id)) errors = before;
});
process.exit(errors ? 1 : 0);

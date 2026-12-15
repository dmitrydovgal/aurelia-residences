import * as THREE from 'three';
import { createMaterials, box as boxRaw, furniture } from './kit.js';
const box = boxRaw;
import { LAYOUTS, MODELS, WALL_HEIGHT as H } from './layouts.js';

const DEG = Math.PI / 180;
const grp = () => new THREE.Group();

/**
 * Procedural conceptual apartment. Returns the stage lists the assembly animation sequences:
 *   slab → walls → glass (+frames) → terrace → furniture
 */
export function buildProcedural(layoutId) {
  const L = LAYOUTS[layoutId];
  if (!L) throw new Error(`Unknown layout "${layoutId}"`);
  const M = createMaterials();
  const root = new THREE.Group();
  const stages = { slab: [], walls: [], glass: [], frames: [], terrace: [], furniture: [] };
  const add = (stage, obj) => { root.add(obj); stages[stage].push(obj); return obj; };

  /* ---- slab + floors ---- */
  const ter = L.terrace;
  const slabPiece = (x0, z0, x1, z1) => {
    const g = grp();
    const w = x1 - x0 + 0.28, d = z1 - z0 + 0.28, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    g.add(box(w, 0.3, d, M.plinth, cx, -0.34, cz), box(w + 0.02, 0.03, d + 0.02, M.cap, cx, -0.07, cz));
    return g;
  };
  // a polygon (any outline: L-shapes, diagonal corners…) extruded up from y0 by `h`; its footprint grows by `grow` metres
  const polyPiece = (pts, y0, h, mat, grow = 0, opts = {}) => {
    const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cz = pts.reduce((a, q) => a + q[1], 0) / pts.length;
    const shape = new THREE.Shape(pts.map(([x, z]) => {
      const dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1;
      return new THREE.Vector2(x + (dx / l) * grow, -(z + (dz / l) * grow));
    }));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); // the shape lies in x/-z; extrusion goes up
    geo.translate(0, y0, 0);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = opts.cast !== false; m.receiveShadow = true;
    return m;
  };
  const slab = grp();
  if (L.outline) {
    slab.add(polyPiece(L.outline, -0.34, 0.3, M.plinth, 0.14), polyPiece(L.outline, -0.07, 0.03, M.cap, 0.15));
  } else slab.add(slabPiece(-L.w / 2, -L.d / 2, L.w / 2, L.d / 2));
  const tz0 = ter ? ter.rect[1] : 0;
  if (ter) slab.add(slabPiece(ter.rect[0], tz0 - 0.14, ter.rect[2], ter.rect[3]));
  L.floors.forEach((f) => {
    if (f.poly) { slab.add(polyPiece(f.poly, -0.04, 0.04, M[f.mat], 0, { cast: false })); return; }
    const [x0, z0, x1, z1] = f.rect;
    slab.add(box(x1 - x0, f.raise ? 0.05 : 0.04, z1 - z0, M[f.mat], (x0 + x1) / 2, -0.04, (z0 + z1) / 2, { cast: false }));
  });
  if (ter) {
    const [x0, , x1, z1] = ter.rect;
    slab.add(box(x1 - x0, 0.04, z1 - tz0, M.deck, (x0 + x1) / 2, -0.04, (tz0 + z1) / 2, { cast: false }));
  }
  add('slab', slab);

  /* ---- walls / glazing ---- */
  L.walls.forEach((wall) => {
    const [ax, az] = wall.a, [bx, bz] = wall.b;
    const len = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / len, uz = (bz - az) / len;
    const ang = -Math.atan2(uz, ux); // walls may run at any angle: every piece is built along +x and turned about its centre
    const t = wall.kind === 'ext' ? 0.18 : 0.1;
    const ex = wall.ex ?? (wall.kind === 'int' ? 0.05 : 0);
    const dims = (l, h, th) => [l, h, th];
    const at = (s) => [ax + ux * s, az + uz * s];
    const box = (...a) => { const m = boxRaw(...a); m.rotation.y = ang; return m; };

    const cuts = [...(wall.doors || []).map((r) => ({ r, k: 'door' })), ...(wall.glass || []).map((r) => ({ r, k: 'glass' }))].sort((p, q) => p.r[0] - q.r[0]);
    const pieces = [];
    let cur = 0;
    cuts.forEach((c) => { if (c.r[0] > cur + 1e-3) pieces.push({ r: [cur, c.r[0]], k: 'solid' }); pieces.push({ r: c.r, k: c.k }); cur = c.r[1]; });
    if (cur < len - 1e-3) pieces.push({ r: [cur, len], k: 'solid' });

    pieces.forEach(({ r, k }) => {
      const s0 = r[0] - (r[0] <= 1e-3 ? ex : 0);
      const s1 = r[1] + (r[1] >= len - 1e-3 ? ex : 0);
      const L2 = s1 - s0;
      const [cx, cz] = at((s0 + s1) / 2);

      if (k === 'solid') {
        const g = grp();
        g.add(box(...dims(L2, H, t), M.wall, cx, 0, cz), box(...dims(L2 + 0.004, 0.035, t + 0.03), M.cap, cx, H, cz));
        add('walls', g);
      } else if (k === 'door') {
        const g = grp();
        g.add(box(...dims(L2, H - 2.15, t), M.wall, cx, 2.15, cz), box(...dims(L2, 0.035, t + 0.03), M.cap, cx, H, cz));
        const jamb = (s) => { const [jx, jz] = at(s); return box(...dims(0.05, 2.15, t + 0.02), M.cap, jx, 0, jz); };
        g.add(jamb(s0 + 0.025), jamb(s1 - 0.025));
        add('walls', g);
      } else {
        const n = Math.max(1, Math.round(L2 / 1.6));
        const pw = L2 / n;
        for (let i = 0; i < n; i++) {
          const [px, pz] = at(s0 + pw * (i + 0.5));
          add('glass', box(...dims(pw - 0.05, H - 0.12, 0.03), M.glass, px, 0.06, pz, { cast: false, receive: false }));
        }
        for (let i = 0; i <= n; i++) {
          const [px, pz] = at(Math.min(Math.max(s0 + pw * i, s0 + 0.03), s1 - 0.03));
          add('frames', box(...dims(0.06, H, 0.09), M.metal, px, 0, pz));
        }
        add('frames', box(...dims(L2, 0.06, 0.1), M.metal, cx, H - 0.06, cz));
        add('frames', box(...dims(L2, 0.08, 0.1), M.metal, cx, 0, cz));
      }
    });
  });

  /* ---- terrace: glass balustrade + pergola ---- */
  if (ter) {
    const [x0, z0, x1, z1] = ter.rect;
    const bal = (ax, az, bx, bz) => {
      const horiz = az === bz; const len = Math.hypot(bx - ax, bz - az);
      const cx = (ax + bx) / 2, cz = (az + bz) / 2;
      const d = (l, h, th) => (horiz ? [l, h, th] : [th, h, l]);
      const g = grp();
      g.add(box(...d(len, 1.0, 0.025), M.glass, cx, 0.04, cz, { cast: false, receive: false }), box(...d(len, 0.04, 0.07), M.metal, cx, 1.04, cz));
      [[ax, az], [bx, bz]].forEach(([px, pz]) => g.add(box(0.06, 1.08, 0.06, M.metal, px, 0, pz)));
      add('terrace', g);
    };
    bal(x0, z1, x1, z1); bal(x0, tz0, x0, z1); bal(x1, tz0, x1, z1);

    if (ter.pergola) {
      const [px0, pz0, px1, pz1] = ter.pergola, ph = 2.5;
      const g = grp();
      [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]].forEach(([x, z]) => g.add(box(0.1, ph, 0.1, M.metal, x, 0, z)));
      g.add(box(px1 - px0, 0.1, 0.08, M.metal, (px0 + px1) / 2, ph, pz0), box(px1 - px0, 0.1, 0.08, M.metal, (px0 + px1) / 2, ph, pz1));
      for (let x = px0 + 0.2; x < px1; x += 0.4) g.add(box(0.05, 0.08, pz1 - pz0, M.walnut, x, ph + 0.02, (pz0 + pz1) / 2));
      add('terrace', g);
    }
  }

  /* ---- furniture ---- */
  const glbItems = [];
  L.items.forEach(([type, x, z, rot = 0, opts]) => {
    if (type === 'glb') { glbItems.push([x, z, rot, opts]); return; } // photo-real models arrive asynchronously (below)
    const g = furniture[type](M, opts);
    g.position.set(x, 0, z);
    g.rotation.y = rot * DEG;
    g.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); }); // per-item materials → individual fade-in
    add('furniture', g);
  });

  /** loads the GLB furniture of this layout and adds it to the furniture stage (call before the assembly animation) */
  const loadModels = async () => {
    if (!glbItems.length) return;
    const [{ loadFurnitureModel }] = await Promise.all([import('./models.js')]);
    const loaded = await Promise.all(glbItems.map(async ([x, z, rot, opts]) => {
      try { return [await loadFurnitureModel({ ...MODELS[opts.model], ...opts }), x, z, rot]; } catch (e) { console.warn('model failed', opts.model, e); return null; }
    }));
    loaded.forEach((r) => {
      if (!r) return;
      const [g, x, z, rot] = r;
      g.position.set(x, 0, z);
      g.rotation.y = rot * DEG;
      add('furniture', g);
    });
  };

  return { root, stages, glassMaterial: M.glass, disposable: root, loadModels };
}

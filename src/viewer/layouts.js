/**
 * CONCEPTUAL apartment layouts (illustrative geometry only — NOT architectural plans).
 *
 * These drive the procedural generator in buildApartment.js and exist so the explorer can ship before real
 * GLB/GLTF assets are available. Replace an apartment's `model` entry in data/apartments.js with
 * { kind: 'glb', url } to swap one out; nothing else in the UI depends on this file.
 *
 * Units: metres, y-up, origin at the centre of the floor slab, +z points toward the default camera.
 * Walls: a→b segment; `glass` / `doors` are [from,to] distances measured along the wall from `a`.
 * Items: [type, x, z, rotationDegrees, options]. Rotation turns the item's front (+z) toward +x.
 */
const W = (a, b, kind, o = {}) => ({ a, b, kind, ...o });

export const WALL_HEIGHT = 2.6; // visual cut-away height of the model — not a stated ceiling height

/* STUDIO — compact, one chamfered glass corner. */
const studio = {
  checked: true,
  w: 7.2, d: 5.4,
  outline: [[-3.6, -2.7], [3.6, -2.7], [3.6, 1.5], [2.4, 2.7], [-3.6, 2.7]],
  entry: [-3.6, -1.45],
  walls: [
    W([-3.6, -2.7], [3.6, -2.7], 'ext', { ex: 0.09 }),
    W([3.6, -2.7], [3.6, 1.5], 'ext', { glass: [[2.4, 4.2]] }),
    W([3.6, 1.5], [2.4, 2.7], 'ext', { glass: [[0, 1.697]] }),
    W([2.4, 2.7], [-3.6, 2.7], 'ext', { glass: [[0, 6.0]], ex: 0.09 }),
    W([-3.6, 2.7], [-3.6, -2.7], 'ext', { doors: [[3.7, 4.6]] }),
    W([1.0, -2.7], [1.0, -0.4], 'int'),
    W([1.0, -0.4], [3.6, -0.4], 'int', { doors: [[0.3, 1.2]] }),
  ],
  floors: [
    { poly: [[-3.6, -2.7], [3.6, -2.7], [3.6, 1.5], [2.4, 2.7], [-3.6, 2.7]], mat: 'wood' },
    { rect: [1.0, -2.7, 3.6, -0.4], mat: 'tile', raise: true },
  ],
  items: [
    ['rug', 0.9, 1.4, 0, { w: 3.0, d: 2.0 }],
    ['glb', -2.2, -2.37, 0, { model: 'kitchen', w: 2.8, d: 0.66, h: 2.2 }],
    ['glb', -2.47, 1.0, 90, { model: 'bed' }],
    ['glb', -3.3, -0.2, 90, { model: 'night' }],
    ['glb', -3.3, 2.2, 90, { model: 'night' }],
    ['glb', 0.9, 2.2, 180, { model: 'sofa' }],
    ['coffee', 0.9, 1.3, 0, { r: 0.4 }],
    ['glb', 2.8, 1.2, -90, { model: 'chair' }],
    ['glb', 2.4, -2.15, 0, { model: 'tub' }],
    ['vanity', 1.3, -1.9, 90, { w: 0.7 }],
    ['wc', 3.2, -1.0, -90],
  ],
};

/* SUITE — an L-shaped plan: open living / dining nook, master bedroom, bath, second bedroom. */
const suite = {
  checked: true,
  w: 11.6, d: 7.6,
  outline: [[-5.8, -1.0], [-2.0, -1.0], [-2.0, -3.8], [5.8, -3.8], [5.8, 3.8], [-5.8, 3.8]],
  terrace: { rect: [-5.8, 3.8, 2.0, 5.6] },
  entry: [-5.8, 1.0],
  walls: [
    W([-5.8, 3.8], [-5.8, -1.0], 'ext', { glass: [[0, 1.8]], doors: [[2.4, 3.3]] }),
    W([-5.8, -1.0], [-2.0, -1.0], 'ext'),
    W([-2.0, -1.0], [-2.0, -3.8], 'ext', { glass: [[0.7, 2.5]] }),
    W([-2.0, -3.8], [5.8, -3.8], 'ext', { glass: [[0.4, 3.6], [4.4, 7.6]], ex: 0.09 }),
    W([5.8, 3.8], [5.8, -3.8], 'ext', { glass: [[0, 2.6], [5.6, 7.4]] }),
    W([5.8, 3.8], [-5.8, 3.8], 'ext', { glass: [[0, 11.6]], ex: 0.09 }),
    W([2.0, -3.8], [2.0, 3.8], 'int', { doors: [[0.4, 1.3], [2.9, 3.8], [5.2, 6.6]] }),
    W([2.0, -1.2], [5.8, -1.2], 'int'),
    W([2.0, 0.9], [5.8, 0.9], 'int'),
  ],
  floors: [
    { poly: [[-5.8, -1.0], [-2.0, -1.0], [-2.0, -3.8], [5.8, -3.8], [5.8, 3.8], [-5.8, 3.8]], mat: 'wood' },
    { rect: [2.0, -1.2, 5.8, 0.9], mat: 'tile', raise: true },
  ],
  items: [
    ['rug', -2.6, 2.0, 0, { w: 4.0, d: 2.6 }],
    ['glb', -3.95, -0.67, 0, { model: 'kitchen', w: 3.4, d: 0.66, h: 2.2 }],
    ['glb', -0.4, -2.4, 0, { model: 'dining' }],
    ['glb', -2.6, 2.7, 180, { model: 'sofa' }],
    ['coffee', -2.6, 1.7, 0, { r: 0.5 }],
    ['glb', -0.7, 1.9, -90, { model: 'chair' }],
    ['glb', 4.5, 2.45, -90, { model: 'bed' }],
    ['glb', 5.5, 1.25, -90, { model: 'night' }],
    ['glb', 3.9, 1.22, 0, { model: 'wardrobe', w: 1.4, d: 0.6, h: 2.2 }],
    ['glb', 4.8, -0.55, 0, { model: 'tub' }],
    ['vanity', 3.4, -0.92, 0, { w: 0.9 }],
    ['wc', 5.5, 0.5, 180],
    ['glb', 4.4, -2.65, 0, { model: 'bed' }],
    ['glb', 3.2, -3.55, 0, { model: 'night' }],
    ['glb', 2.9, -1.55, 180, { model: 'wardrobe', w: 1.2, d: 0.6, h: 2.2 }],
    ['lounger', -4.6, 4.3, 90], ['lounger', -4.6, 5.1, 90],
    ['table', -1.0, 4.6, 0, { w: 0.8, d: 0.8 }],
  ],
};

/**
 * Photo-real furniture (GLB, generated and compressed offline). `w` is the width the model is scaled to, `d` / `h`
 * are the resulting depth / height in metres (used by the layout validator). Front faces +z like the procedural kit.
 */
export const MODELS = {
  sofa: { url: 'models/sofa.glb', w: 2.0, d: 0.93, h: 0.89 },
  bed: { url: 'models/bed.glb', w: 1.75, d: 2.25, h: 1.23 },
  dining: { url: 'models/dining.glb', w: 2.4, d: 1.86, h: 0.82 },
  chair: { url: 'models/chair.glb', w: 0.95, d: 0.84, h: 0.94 },
  kitchen: { url: 'models/kitchen.glb', w: 3.8, d: 0.66, h: 2.2, fit: 'box' },
  wardrobe: { url: 'models/wardrobe.glb', w: 1.5, d: 0.6, h: 2.2, fit: 'box' },
  tub: { url: 'models/tub.glb', w: 1.6, d: 1.0, h: 1.08 },
  night: { url: 'models/night.glb', w: 0.55, d: 0.45, h: 0.89 },
};

/*
 * PENTHOUSE — an L-shaped plan with a 45° glazed corner.
 *
 *   living wing (open kitchen / dining / lounge)   x -7.8…4.1, z 0.5…4.7
 *   corridor + powder room                          x  2.8…4.1, z -4.7…0.5   (opens into the living room)
 *   master bedroom (diagonal bay), en-suite         x  4.1…7.8
 *   second bedroom                                  x  4.1…7.8, z -4.7…-1.4
 *
 * Every window is on an exterior wall; every door has 0.9 m clear in front of it (checked by scripts/check-layouts.mjs).
 */
const penthouse = {
  checked: true, // must pass scripts/check-layouts.mjs
  w: 15.6, d: 9.4,
  outline: [[-7.8, 0.5], [2.8, 0.5], [2.8, -4.7], [7.8, -4.7], [7.8, 3.1], [6.2, 4.7], [-7.8, 4.7]],
  terrace: { rect: [-7.8, 4.7, 6.2, 7.5], pergola: [1.0, 5.0, 5.8, 7.3] },
  entry: [-7.8, 1.6],
  walls: [
    W([-7.8, 4.7], [-7.8, 0.5], 'ext', { glass: [[0, 1.9]], doors: [[2.9, 3.8]] }),
    W([-7.8, 0.5], [2.8, 0.5], 'ext', { ex: 0.09 }),
    W([2.8, 0.5], [2.8, -4.7], 'ext', { glass: [[0.3, 3.1]] }),
    W([2.8, -4.7], [7.8, -4.7], 'ext', { glass: [[1.6, 4.9]], ex: 0.09 }),
    W([7.8, -4.7], [7.8, 3.1], 'ext', { glass: [[0.4, 3.0], [3.7, 4.9], [5.4, 7.7]] }),
    W([7.8, 3.1], [6.2, 4.7], 'ext', { glass: [[0, 2.262]] }),
    W([6.2, 4.7], [-7.8, 4.7], 'ext', { glass: [[0, 14]], ex: 0.09 }),
    W([4.1, 0.5], [4.1, -4.7], 'int', { doors: [[2.6, 3.5]] }),
    W([4.1, -1.4], [7.8, -1.4], 'int'),
    W([4.1, 0.5], [7.8, 0.5], 'int', { doors: [[0.2, 1.0]] }),
    W([4.1, 0.5], [4.1, 4.7], 'int', { doors: [[3.0, 3.9]] }),
    W([2.8, -3.0], [4.1, -3.0], 'int', { doors: [[0.2, 1.1]] }),
  ],
  floors: [
    { poly: [[-7.8, 0.5], [2.8, 0.5], [2.8, -4.7], [7.8, -4.7], [7.8, 3.1], [6.2, 4.7], [-7.8, 4.7]], mat: 'wood' },
    { rect: [4.1, -1.4, 7.8, 0.5], mat: 'tile', raise: true },
    { rect: [2.8, -4.7, 4.1, -3.0], mat: 'tile', raise: true },
  ],
  items: [
    ['rug', 1.4, 2.4, 0, { w: 3.0, d: 2.2 }],
    ['glb', -4.6, 0.83, 0, { model: 'kitchen', w: 4.0, d: 0.66, h: 2.2 }],
    ['glb', -4.5, 2.7, 0, { model: 'dining' }],
    ['glb', -0.2, 1.0, 0, { model: 'sofa' }],
    ['coffee', -0.2, 2.35, 0, { r: 0.5 }],
    ['glb', 1.6, 2.4, -90, { model: 'chair' }],
    ['glb', 6.3, 1.95, 0, { model: 'bed' }],
    ['glb', 7.45, 1.15, -90, { model: 'night' }],
    ['glb', 4.45, 2.7, 90, { model: 'wardrobe', w: 1.4, d: 0.6, h: 2.2 }],
    ['glb', 6.85, -0.35, 0, { model: 'tub' }],
    ['vanity', 4.8, -1.1, 0, { w: 1.0 }], ['wc', 5.6, -0.95, 0],
    ['bed', 6.0, -3.6, 0, { w: 1.5, l: 2.0 }],
    ['glb', 4.8, -4.4, 0, { model: 'night' }],
    ['glb', 6.6, -1.7, 180, { model: 'wardrobe', w: 1.4, d: 0.6, h: 2.2 }],
    ['vanity', 3.08, -4.3, 90, { w: 0.75 }], ['wc', 3.6, -4.3, 0],
    ['pool', -1.0, 5.95, 0, { w: 4.4, d: 1.8 }],
    ['lounger', -6.4, 5.7, 0], ['lounger', -5.3, 5.7, 0],

    ['diningSet', 3.4, 6.1, 0, { w: 1.8, d: 0.9, perSide: 2, ends: false }],
  ],
};

export const LAYOUTS = { studio, suite, penthouse };

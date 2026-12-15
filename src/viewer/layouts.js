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

const studio = {
  w: 7.2, d: 5.4,
  walls: [
    W([-3.6, -2.7], [3.6, -2.7], 'ext', { ex: 0.09 }),
    W([-3.6, 2.7], [-3.6, -2.7], 'ext', { doors: [[1.5, 2.4]] }),
    W([3.6, 2.7], [3.6, -2.7], 'ext', { glass: [[0, 5.4]] }),
    W([-3.6, 2.7], [3.6, 2.7], 'ext', { glass: [[0, 7.2]], ex: 0.09 }),
    W([1.4, -2.7], [1.4, -0.6], 'int'),
    W([1.4, -0.6], [3.6, -0.6], 'int', { doors: [[0.3, 1.2]] }),
  ],
  floors: [
    { rect: [-3.6, -2.7, 3.6, 2.7], mat: 'wood' },
    { rect: [1.4, -2.7, 3.6, -0.6], mat: 'tile', raise: true },
  ],
  items: [
    ['rug', 1.0, 1.5, 0, { w: 3.0, d: 2.0 }],
    ['kitchen', -2.0, -2.38, 0, { len: 2.8 }],
    ['bed', -2.45, 1.1, 90, { w: 1.6, l: 2.1 }],
    ['nightstand', -3.35, 0.0, 90],
    ['nightstand', -3.35, 2.2, 90],
    ['diningSet', -0.5, -1.2, 0, { w: 1.0, d: 0.8, perSide: 1, ends: false }],
    ['sofa', 1.0, 0.75, 0, { len: 2.3 }],
    ['coffee', 1.0, 1.7, 0, { r: 0.4 }],
    ['armchair', 2.95, 1.7, -90],
    ['plant', 3.2, 2.3, 0, { h: 1.3 }],
    ['plant', -3.3, -0.9, 0, { h: 1.0 }],
    ['tub', 2.55, -2.2, 0, { len: 1.6, w: 0.75 }],
    ['vanity', 3.35, -1.4, -90, { w: 0.9 }],
    ['wc', 1.85, -1.2, 90],
  ],
};

const juniorSuite = {
  w: 9.6, d: 6.4,
  walls: [
    W([-4.8, -3.2], [4.8, -3.2], 'ext', { ex: 0.09 }),
    W([-4.8, 3.2], [-4.8, -3.2], 'ext', { doors: [[2.6, 3.6]] }),
    W([4.8, 3.2], [4.8, -3.2], 'ext', { glass: [[0, 4.2]] }),
    W([-4.8, 3.2], [4.8, 3.2], 'ext', { glass: [[0, 9.6]], ex: 0.09 }),
    W([1.6, 3.2], [1.6, -3.2], 'int', { doors: [[1.0, 2.6]] }),
    W([2.4, -1.0], [2.4, -3.2], 'int', { doors: [[0.2, 1.0]] }),
    W([2.4, -1.0], [4.8, -1.0], 'int'),
  ],
  floors: [
    { rect: [-4.8, -3.2, 4.8, 3.2], mat: 'wood' },
    { rect: [2.4, -3.2, 4.8, -1.0], mat: 'tile', raise: true },
  ],
  items: [
    ['rug', -2.6, 2.1, 0, { w: 3.4, d: 2.2 }],
    ['kitchen', -3.0, -2.85, 0, { len: 3.2 }],
    ['island', -3.0, -1.2, 0, { len: 2.2 }],
    ['stool', -3.6, -0.3], ['stool', -2.4, -0.3],
    ['diningSet', -0.1, -1.7, 0, { w: 1.7, d: 0.9, perSide: 2, ends: false }],
    ['sofa', -2.6, 1.35, 0, { len: 2.6 }],
    ['coffee', -2.6, 2.25, 0, { r: 0.42 }],
    ['armchair', -0.5, 2.1, -90],
    ['plant', -4.4, 2.7, 0, { h: 1.4 }],
    ['bed', 3.6, 0.15, 0, { w: 1.8, l: 2.1 }],
    ['nightstand', 2.45, -0.75, 0], ['nightstand', 4.6, -0.75, 0],
    ['bench', 3.6, 1.55, 0],
    ['plant', 4.4, 2.8, 0, { h: 1.1 }],
    ['wardrobe', 1.9, -2.7, 90, { len: 1.0 }],
    ['tub', 3.95, -2.8, 0, { len: 1.6, w: 0.75 }],
    ['vanity', 4.55, -1.7, -90, { w: 0.9 }],
    ['wc', 2.8, -2.6, 90],
  ],
};

const suite = {
  w: 11.6, d: 7.6,
  terrace: { rect: [-5.8, 3.8, 2.0, 5.6] },
  walls: [
    W([-5.8, -3.8], [5.8, -3.8], 'ext', { ex: 0.09 }),
    W([-5.8, 3.8], [-5.8, -3.8], 'ext', { doors: [[3.3, 4.3]] }),
    W([5.8, 3.8], [5.8, -3.8], 'ext', { glass: [[0, 3.4]] }),
    W([-5.8, 3.8], [5.8, 3.8], 'ext', { glass: [[0, 11.6]], ex: 0.09 }),
    W([2.0, -3.8], [2.0, 3.8], 'int', { doors: [[0.4, 1.3], [2.9, 3.8], [5.2, 6.6]] }),
    W([2.0, -1.2], [5.8, -1.2], 'int'),
    W([2.0, 0.4], [5.8, 0.4], 'int'),
  ],
  floors: [
    { rect: [-5.8, -3.8, 5.8, 3.8], mat: 'wood' },
    { rect: [2.0, -1.2, 5.8, 0.4], mat: 'tile', raise: true },
  ],
  items: [
    ['rug', -2.9, 1.9, 0, { w: 4.0, d: 2.6 }],
    ['kitchen', -3.6, -3.45, 0, { len: 4.0 }],
    ['island', -3.5, -1.7, 0, { len: 2.6 }],
    ['stool', -4.2, -0.8], ['stool', -3.5, -0.8], ['stool', -2.8, -0.8],
    ['diningSet', 0.1, -1.4, 0, { w: 2.0, d: 0.95, perSide: 3, ends: false }],
    ['sofa', -3.0, 0.95, 0, { len: 3.0 }],
    ['coffee', -3.0, 2.05, 0, { r: 0.5 }],
    ['armchair', -0.9, 2.2, -90], ['armchair', -5.0, 2.2, 90],
    ['plant', -5.4, -0.1, 0, { h: 1.5 }],
    ['plant', 1.5, 3.3, 0, { h: 1.3 }],
    ['bed', 3.9, 1.5, 0, { w: 1.8, l: 2.1 }],
    ['nightstand', 2.65, 0.65, 0], ['nightstand', 5.15, 0.65, 0],
    ['bench', 3.9, 2.9, 0],
    ['plant', 5.4, 3.35, 0, { h: 1.2 }],
    ['bed', 4.2, -2.7, 0, { w: 1.4, l: 2.0 }],
    ['nightstand', 3.2, -3.55, 0],
    ['wardrobe', 5.5, -2.0, -90, { len: 1.5 }],
    ['tub', 4.6, -0.7, 0, { len: 1.6, w: 0.7 }],
    ['vanity', 3.4, 0.0, 180, { w: 0.9 }],
    ['wc', 5.4, 0.0, -90],
    ['lounger', -4.7, 4.75, 0], ['lounger', -3.7, 4.75, 0],
    ['planter', -5.2, 5.4, 0, { len: 1.2 }], ['planter', 0.8, 5.4, 0, { len: 2.0 }],
    ['table', -1.0, 4.6, 0, { w: 0.8, d: 0.8 }],
  ],
};

const penthouse = {
  w: 15.6, d: 9.4,
  terrace: { rect: [-7.8, 4.7, 7.8, 7.5], pergola: [3.2, 5.0, 7.6, 7.3] },
  walls: [
    W([-7.8, -4.7], [7.8, -4.7], 'ext', { ex: 0.09 }),
    W([-7.8, 4.7], [-7.8, -4.7], 'ext', { doors: [[4.0, 5.2]] }),
    W([7.8, 4.7], [7.8, -4.7], 'ext', { glass: [[0, 2.1]] }),
    W([-7.8, 4.7], [7.8, 4.7], 'ext', { glass: [[0, 15.6]], ex: 0.09 }),
    W([1.8, -4.7], [1.8, 4.7], 'int', { doors: [[3.9, 5.1]] }),
    W([1.8, 0.4], [7.8, 0.4], 'int', { doors: [[2.9, 3.7]] }),
    W([1.8, -0.8], [7.8, -0.8], 'int', { doors: [[0.4, 1.3], [3.6, 4.5]] }),
    W([4.8, -0.8], [4.8, -4.7], 'int'),
    W([1.8, -3.0], [3.3, -3.0], 'int', { doors: [[0.2, 1.0]] }),
    W([3.3, -3.0], [3.3, -4.7], 'int'),
    W([6.3, -3.0], [7.8, -3.0], 'int', { doors: [[0.5, 1.3]] }),
    W([6.3, -3.0], [6.3, -4.7], 'int'),
    W([5.6, 0.4], [5.6, 2.6], 'int', { doors: [[0.6, 1.5]] }),
    W([5.6, 2.6], [7.8, 2.6], 'int'),
  ],
  floors: [
    { rect: [-7.8, -4.7, 7.8, 4.7], mat: 'wood' },
    { rect: [1.8, -4.7, 3.3, -3.0], mat: 'tile', raise: true },
    { rect: [6.3, -4.7, 7.8, -3.0], mat: 'tile', raise: true },
    { rect: [5.6, 0.4, 7.8, 2.6], mat: 'tile', raise: true },
  ],
  items: [
    ['rug', -4.6, 1.9, 0, { w: 5.6, d: 3.2 }],
    ['kitchen', -5.3, -4.4, 0, { len: 4.6 }],
    ['island', -4.6, -2.6, 0, { len: 3.2 }],
    ['stool', -5.5, -1.7], ['stool', -4.8, -1.7], ['stool', -4.1, -1.7], ['stool', -3.4, -1.7],
    ['diningSet', -0.3, -2.6, 90, { w: 2.9, d: 1.0, perSide: 3, ends: true }],
    ['sofa', -4.6, 0.9, 0, { len: 4.4 }],
    ['coffee', -4.6, 2.2, 0, { r: 0.55 }],
    ['armchair', -2.2, 2.3, -90], ['armchair', -7.0, 2.3, 90],
    ['plant', -7.3, -1.0, 0, { h: 1.6 }], ['plant', 1.3, 4.2, 0, { h: 1.5 }],
    ['bed', 3.4, 1.55, 0, { w: 2.0, l: 2.2 }],
    ['nightstand', 2.2, 0.7, 0], ['nightstand', 4.6, 0.7, 0],
    ['bench', 3.4, 3.1, 0],
    ['armchair', 6.6, 3.9, 180],
    ['bed', 4.05, -3.65, 0, { w: 1.4, l: 2.0 }],
    ['bed', 5.55, -3.65, 0, { w: 1.4, l: 2.0 }],
    ['wardrobe', 2.6, -1.4, 0, { len: 1.3, h: 2.2 }],
    ['wardrobe', 7.5, -1.7, -90, { len: 1.4 }],
    ['vanity', 2.55, -4.3, 0, { w: 0.9 }], ['wc', 3.0, -3.5, -90],
    ['vanity', 7.05, -4.3, 0, { w: 0.9 }], ['wc', 6.6, -3.5, 90],
    ['tub', 7.0, 0.95, 0, { len: 1.7, w: 0.8 }],
    ['vanity', 6.7, 2.35, 180, { w: 1.0 }], ['wc', 7.45, 1.8, -90],
    ['pool', 0.0, 6.0, 0, { w: 4.6, d: 1.8 }],
    ['lounger', -6.4, 5.7, 0], ['lounger', -5.3, 5.7, 0], ['lounger', -4.2, 5.7, 0],
    ['planter', -3.0, 7.1, 0, { len: 2.4 }], ['planter', -6.8, 7.1, 0, { len: 2.0 }],
    ['diningSet', 5.4, 6.1, 0, { w: 1.8, d: 0.9, perSide: 2, ends: false }],
  ],
};

export const LAYOUTS = { studio, juniorSuite, suite, penthouse };

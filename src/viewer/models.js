import * as THREE from 'three';

/**
 * Photo-real furniture (GLB). Loaded once per file, then cloned per placement. The model is scaled to the width in
 * layouts.js `MODELS`, stood on the floor and centred on its footprint, so a placement is just a position + rotation.
 */
const cache = new Map();
const base = (import.meta.env?.BASE_URL || '/');

async function loadScene(url) {
  if (!cache.has(url)) {
    cache.set(url, (async () => {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync(base + url);
      return gltf.scene;
    })());
  }
  return cache.get(url);
}

export async function loadFurnitureModel(spec) {
  const src = await loadScene(spec.url);
  const inst = src.clone(true);
  inst.traverse((o) => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); // per-item materials → individual fade-in
    o.castShadow = o.receiveShadow = true;
  });
  const b = new THREE.Box3().setFromObject(inst);
  const size = b.getSize(new THREE.Vector3());
  const k = spec.w / size.x;
  // `fit: 'box'` stretches the model to exactly w × h × d (kitchens / wardrobes whose generated proportions are off); otherwise uniform
  if (spec.fit === 'box') inst.scale.set(k, spec.h / size.y, spec.d / size.z); else inst.scale.setScalar(k);
  const b2 = new THREE.Box3().setFromObject(inst);
  const c = b2.getCenter(new THREE.Vector3());
  inst.position.set(-c.x, -b2.min.y, -c.z);
  const g = new THREE.Group();
  g.add(inst);
  return g;
}

import * as THREE from 'three';

/**
 * GLB/GLTF path — for when real apartment models are supplied.
 * Set `model: { kind: 'glb', url: '/models/suite.glb' }` in data/apartments.js.
 *
 * Optional node-name convention lets the assembly animation sequence the real model:
 *   stage_slab*, stage_walls*, stage_glass*, stage_furniture*
 * Any mesh without a stage prefix is treated as furniture-level detail.
 * Loader code is split out and only fetched when a GLB is actually requested.
 */
export async function loadGlbModel(url) {
  const [{ GLTFLoader }] = await Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js')]);
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = new THREE.Group();
  root.add(gltf.scene);
  const stages = { slab: [], walls: [], glass: [], frames: [], terrace: [], furniture: [] };
  gltf.scene.children.forEach((node) => {
    const n = node.name.toLowerCase();
    const key = n.startsWith('stage_slab') ? 'slab' : n.startsWith('stage_walls') ? 'walls' : n.startsWith('stage_glass') ? 'glass' : 'furniture';
    stages[key].push(node);
    node.traverse((o) => { if (o.isMesh) { o.castShadow = key !== 'glass'; o.receiveShadow = true; } });
  });
  return { root, stages, glassMaterial: null, disposable: root };
}

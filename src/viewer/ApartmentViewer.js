import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { buildProcedural } from './buildApartment.js';

const DEG = Math.PI / 180;
const AZIMUTH = 36 * DEG;    // slightly elevated three-quarter presentation angle
const ELEVATION = 37 * DEG;

/**
 * Framework-free Three.js viewer. React only owns the container + overlays.
 *  - renders on demand (idle = no GPU work), capped pixel ratio, one directional shadow map
 *  - one model alive at a time; everything is disposed when it is replaced
 */
export class ApartmentViewer {
  constructor(container, { reducedMotion = false } = {}) {
    this.container = container;
    this.reduced = reducedMotion;
    this.listeners = new Set();
    this.dirty = true;
    this.model = null;
    this.tl = null;
    this.compact = false;
    this.bottomInset = 0;
    this.sideInset = 0.54;
    this.disposed = false;
    this.defaultDistance = 20;
    this.dir = new THREE.Vector3(Math.sin(AZIMUTH) * Math.cos(ELEVATION), Math.sin(ELEVATION), Math.cos(AZIMUTH) * Math.cos(ELEVATION));
    this.target = new THREE.Vector3();
    this.corners = [];

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'viewer__canvas';
    container.appendChild(renderer.domElement);
    this.renderer = renderer;
    this.shadowSize = coarse ? 1024 : 2048;

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.42;

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
    this.controls = new OrbitControls(this.camera, renderer.domElement);
    Object.assign(this.controls, {
      enableDamping: true, dampingFactor: 0.07, enablePan: false, rotateSpeed: 0.7, zoomSpeed: 0.8,
      minPolarAngle: 0.18 * Math.PI, maxPolarAngle: 0.47 * Math.PI, enabled: false,
    });
    this.controls.addEventListener('change', () => { this.dirty = true; });
    this.controls.addEventListener('start', () => { this.userMoved = true; });

    /* lighting: warm key with soft shadow, cool low fill, subtle hemisphere */
    this.scene.add(new THREE.HemisphereLight(0xfff0dc, 0x2a2118, 0.55));
    const key = new THREE.DirectionalLight(0xffe3bd, 2.6);
    key.castShadow = true;
    key.shadow.mapSize.set(this.shadowSize, this.shadowSize);
    key.shadow.bias = -0.0003; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
    this.key = key;
    this.scene.add(key, key.target);
    const fill = new THREE.DirectionalLight(0xbcc9ff, 0.35);
    fill.position.set(-10, 6, -8);
    this.scene.add(fill);

    this.holder = new THREE.Group();
    this.scene.add(this.holder);

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShadowMaterial({ opacity: 0.42 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.345;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.012, 128), new THREE.MeshBasicMaterial({ color: 0xc9ae86, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = -0.343;
    this.scene.add(this.ring);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    const loop = () => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);
      const moved = this.controls.update();
      if (this.dirty || moved) { this.dirty = false; this.renderer.render(this.scene, this.camera); }
      this.listeners.forEach((fn) => fn());
    };
    this.raf = requestAnimationFrame(loop);
  }

  onFrame(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  /** layout hints from the UI: compact (mobile) composition & space reserved at the bottom (px). */
  setLayout({ compact, bottomInset = 0 }) {
    const changed = compact !== this.compact || bottomInset !== this.bottomInset;
    this.compact = compact; this.bottomInset = bottomInset;
    if (changed) { this.applyViewOffset(); if (this.model) { this.fit(); this.dirty = true; } }
  }

  applyViewOffset() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    if (this.bottomInset) this.camera.setViewOffset(w, h, 0, this.bottomInset / 2, w, h);
    else this.camera.clearViewOffset();
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.applyViewOffset();
    this.camera.updateProjectionMatrix();
    if (this.model) {
      const old = this.defaultDistance;
      this.fit();
      if (!this.userMoved && this.controls.enabled) this.snapCamera(); // keep the composition while idle
      else if (old) this.camera.position.sub(this.controls.target).multiplyScalar(this.defaultDistance / old).add(this.controls.target);
    }
    this.dirty = true;
  }

  /* ---------- model lifecycle ---------- */
  async show(apartment) {
    this.clear();
    const spec = apartment.model;
    let built;
    if (spec.kind === 'glb') {
      const { loadGlbModel } = await import('./glb.js');
      built = await loadGlbModel(spec.url);
    } else {
      built = buildProcedural(spec.layout);
      await built.loadModels?.();
    }
    if (this.disposed) return;
    this.model = built;
    this.holder.add(built.root);
    built.root.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(built.root);
    const c = box.getCenter(new THREE.Vector3());
    built.root.position.set(-c.x, 0, -c.z); // centre the footprint on the origin
    box.translate(new THREE.Vector3(-c.x, 0, -c.z));
    this.box = box;
    this.corners = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => new THREE.Vector3(x ? box.max.x : box.min.x, y ? box.max.y : box.min.y, z ? box.max.z : box.min.z))));
    this.offset = new THREE.Vector3(-c.x, 0, -c.z);
    this.radius = box.getBoundingSphere(new THREE.Sphere()).radius;
    this.target.set(0, 0.5, 0);

    // light + shadow framing
    const r = this.radius * 1.15;
    Object.assign(this.key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 6 });
    this.key.shadow.camera.updateProjectionMatrix();
    this.key.position.copy(new THREE.Vector3(0.55, 1.0, 0.7).normalize().multiplyScalar(r * 2.6));
    this.key.target.position.set(0, 0, 0);
    this.ring.scale.setScalar(this.radius * 1.08);

    this.fit();
    this.userMoved = false;
    this.snapCamera();
    return this.assemble();
  }

  clear() {
    this.tl?.kill(); this.tl = null;
    if (!this.model) return;
    this.holder.remove(this.model.root);
    this.model.disposable.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { Object.values(m).forEach((v) => v && v.isTexture && v.dispose()); m.dispose(); });
    });
    this.model = null; this.holder.rotation.y = 0;
    this.controls.enabled = false;
    this.dirty = true;
  }

  /* ---------- camera ---------- */
  /** smallest distance along the presentation direction that keeps the whole model inside the framing box */
  fit() {
    const cam = this.camera;
    const fx = this.compact ? 0.8 : this.sideInset;
    const fy = this.compact ? 0.62 : 0.66;
    const saveP = cam.position.clone(), saveQ = cam.quaternion.clone();
    const v = new THREE.Vector3();
    const test = (d) => {
      cam.position.copy(this.target).addScaledVector(this.dir, d);
      cam.lookAt(this.target);
      cam.updateMatrixWorld(true);
      cam.updateProjectionMatrix();
      const inv = cam.matrixWorldInverse;
      let mx = 0, my = 0;
      this.corners.forEach((p) => {
        v.copy(p).applyMatrix4(inv).applyMatrix4(cam.projectionMatrix);
        mx = Math.max(mx, Math.abs(v.x)); my = Math.max(my, Math.abs(v.y));
      });
      return mx <= fx && my <= fy;
    };
    cam.clearViewOffset();
    cam.updateProjectionMatrix();
    let lo = this.radius * 0.5, hi = this.radius * 8;
    for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (test(mid)) hi = mid; else lo = mid; }
    this.defaultDistance = hi;
    cam.position.copy(saveP); cam.quaternion.copy(saveQ);
    this.applyViewOffset();
    cam.updateProjectionMatrix();
    this.controls.minDistance = hi * 0.42;
    this.controls.maxDistance = hi * 1.55;
  }

  snapCamera(k = 1) {
    this.camera.position.copy(this.target).addScaledVector(this.dir, this.defaultDistance * k);
    this.controls.target.copy(this.target);
    this.camera.lookAt(this.target);
    this.controls.update();
    this.dirty = true;
  }

  resetCamera() {
    if (!this.model) return;
    const dest = new THREE.Vector3().copy(this.target).addScaledVector(this.dir, this.defaultDistance);
    if (this.reduced) { this.snapCamera(); return; }
    this.controls.enabled = false;
    const from = { t: 0, p: this.camera.position.clone(), c: this.controls.target.clone() };
    gsap.to(from, {
      t: 1, duration: 1.1, ease: 'power3.inOut',
      onUpdate: () => {
        this.camera.position.lerpVectors(from.p, dest, from.t);
        this.controls.target.lerpVectors(from.c, this.target, from.t);
        this.camera.lookAt(this.controls.target);
        this.dirty = true;
      },
      onComplete: () => { this.controls.enabled = true; this.userMoved = false; },
    });
  }

  /* ---------- assembly: slab → walls → glazing → terrace → furniture, ~2.8 s ---------- */
  assemble() {
    const { stages, glassMaterial } = this.model;
    const all = Object.values(stages).flat();
    const finish = () => { this.controls.enabled = true; this.dirty = true; };

    if (this.reduced) {
      this.ring.material.opacity = 0.2;
      finish();
      return Promise.resolve();
    }

    const glassAlpha = glassMaterial ? glassMaterial.opacity : 1;
    all.forEach((o) => { o.visible = false; });
    gsap.set(stages.slab, { y: -0.25 });
    if (glassMaterial) glassMaterial.opacity = 0;
    const fadeMats = [];
    stages.furniture.forEach((g) => g.traverse((o) => {
      if (o.isMesh) { const m = o.material; m.userData.o = m.opacity; m.userData.t = m.transparent; m.transparent = true; m.opacity = 0; fadeMats.push(m); }
    }));
    const furnY = stages.furniture.map((g) => g.position.y);
    stages.furniture.forEach((g) => { g.position.y += 0.55; g.scale.setScalar(0.96); });
    stages.walls.concat(stages.glass, stages.frames, stages.terrace).forEach((g) => g.scale.y = 0.001);
    stages.slab.forEach((g) => g.scale.set(0.55, 0.001, 0.55));
    this.holder.rotation.y = -0.5;
    this.ring.material.opacity = 0;
    const kCam = { k: 1.16 };
    this.snapCamera(kCam.k);
    this.controls.enabled = false;

    const show = (arr) => () => arr.forEach((o) => { o.visible = true; });
    const tl = gsap.timeline({ onUpdate: () => { this.dirty = true; } });
    this.tl = tl;
    const O = this.tl;

    tl.to(this.holder.rotation, { y: 0, duration: 2.9, ease: 'power2.inOut' }, 0)
      .to(kCam, { k: 1, duration: 2.9, ease: 'power2.inOut', onUpdate: () => { if (!this.controls.enabled) { this.camera.position.copy(this.target).addScaledVector(this.dir, this.defaultDistance * kCam.k); this.camera.lookAt(this.target); } } }, 0)
      .to(this.ring.material, { opacity: 0.22, duration: 1.2, ease: 'power1.out' }, 0.2);

    // 1 — floor slab
    tl.add(show(stages.slab), 0.25)
      .to(stages.slab.map((g) => g.scale), { x: 1, z: 1, duration: 0.95, ease: 'power3.inOut' }, 0.25)
      .to(stages.slab.map((g) => g.scale), { y: 1, duration: 0.7, ease: 'power3.out' }, 0.45)
      .to(stages.slab.map((g) => g.position), { y: 0, duration: 0.8, ease: 'power3.out' }, 0.4);

    // 2 — exterior walls and partitions
    tl.add(show(stages.walls), 0.95)
      .to(stages.walls.map((g) => g.scale), { y: 1, duration: 0.7, ease: 'power3.out', stagger: { amount: 0.5, from: 'start' } }, 0.95);

    // 3 — glazing
    tl.add(show(stages.frames.concat(stages.glass)), 1.5)
      .to(stages.frames.map((g) => g.scale), { y: 1, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.35 } }, 1.5)
      .to(stages.glass.map((g) => g.scale), { y: 1, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.35 } }, 1.6);
    if (glassMaterial) tl.to(glassMaterial, { opacity: glassAlpha, duration: 0.8, ease: 'power1.inOut' }, 1.7);

    // 4 — terrace elements
    tl.add(show(stages.terrace), 1.85)
      .to(stages.terrace.map((g) => g.scale), { y: 1, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.25 } }, 1.85);

    // 5 — furniture and major interior elements
    const fp = stages.furniture;
    tl.add(show(fp), 2.0)
      .to(fp.map((g) => g.position), { y: (i) => furnY[i], duration: 0.7, ease: 'power3.out', stagger: { amount: 0.75 } }, 2.0)
      .to(fp.map((g) => g.scale), { x: 1, y: 1, z: 1, duration: 0.7, ease: 'power3.out', stagger: { amount: 0.75 } }, 2.0);
    fp.forEach((g, i) => {
      const mats = []; g.traverse((o) => { if (o.isMesh) mats.push(o.material); });
      tl.to(mats, { opacity: (j) => mats[j].userData.o ?? 1, duration: 0.55, ease: 'power1.out' }, 2.0 + (0.75 * i) / Math.max(1, fp.length - 1));
    });

    return new Promise((resolve) => {
      tl.eventCallback('onComplete', () => {
        fadeMats.forEach((m) => { m.transparent = m.userData.t ?? false; m.opacity = m.userData.o ?? 1; });
        this.snapCamera(1);
        finish();
        resolve();
      });
    });
  }

  /** reverse the assembly (back navigation) */
  disassemble() {
    return new Promise((resolve) => {
      this.controls.enabled = false;
      if (!this.tl || this.reduced) { resolve(); return; }
      this.tl.eventCallback('onComplete', null);
      this.tl.eventCallback('onReverseComplete', resolve);
      this.tl.timeScale(1.7).reverse();
    });
  }

  /* ---------- projection helpers for the callout layer ---------- */
  project(anchor) {
    const v = new THREE.Vector3(anchor[0], anchor[1], anchor[2]).add(this.offset || new THREE.Vector3());
    this.holder.localToWorld(v);
    const camDist = this.camera.position.distanceTo(v);
    v.project(this.camera);
    const w = this.container.clientWidth, h = this.container.clientHeight;
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible: v.z < 1, depth: camDist };
  }

  screenBounds() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const v = new THREE.Vector3();
    this.corners.forEach((p) => {
      v.copy(p).applyMatrix4(this.holder.matrixWorld).project(this.camera);
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    });
    return { minX, maxX, minY, maxY, w, h };
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    gsap.killTweensOf(this.camera.position);
    this.clear();
    this.controls.dispose();
    this.ground.geometry.dispose(); this.ground.material.dispose();
    this.ring.geometry.dispose(); this.ring.material.dispose();
    this.envTex.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.listeners.clear();
  }
}

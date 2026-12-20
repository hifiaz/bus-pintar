// ============================================================
// Dunia 3D Bus Pintar (Three.js)
// - Bus & seluruh aset 3D dibuat dengan Sculta (sculta/*.sculta -> public/models/*.glb)
// - Bus diam di z = 0, dunia (jalan, pohon, rumah, halte) yang "bergerak" ke arah kamera
// ============================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const LANES = [-2.6, 0, 2.6];
export const DOCK_X = -2.95;
export const STOP_X = -5.9;
export const STAR_Y = 3.25;
export const MAX_STARS = 96;

const MODEL_NAMES = ['bus', 'tree', 'bush', 'house', 'house_b', 'house_c', 'busstop', 'star', 'cloud', 'building_a', 'building_b'];
const SCENERY_FAR = 150;
const SCENERY_SPAN = 600;

// ---------- bentuk jalan (tikungan) ----------
// Posisi tengah jalan (offset x) sebagai fungsi jarak tempuh p (meter).
// Dua gelombang sinus -> jalan berkelok S, tidak pernah lurus terus.
export function roadCurve(p) {
  return 6.0 * Math.sin(p / 29) + 2.3 * Math.sin(p / 13);
}
export function roadSlope(p) {
  return (6.0 / 29) * Math.cos(p / 29) + (2.3 / 13) * Math.cos(p / 13);
}
const roadYaw = (p) => -Math.atan(roadSlope(p));

const RIB_Z0 = 32;     // ujung jalan di belakang kamera
const RIB_Z1 = -232;   // ujung jauh (tertutup kabut)
const RIB_SEGS = 104;

const mod = (a, n) => ((a % n) + n) % n;
const hash = (i, s = 0) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a, b, t) => a + (b - a) * t;

export const BUS_PRESETS = [
  { id: 'kuning', name: 'Si Ceria', body: '#ffb61a', roof: '#faf3e3', accent: '#ffffff', unlock: 0, color: '#ffb61a' },
  { id: 'merah', name: 'Si Matahari', body: '#f0563c', roof: '#fff1d6', accent: '#ffe27a', unlock: 15, color: '#f0563c' },
  { id: 'biru', name: 'Si Pelangi', body: '#2f80ed', roof: '#eaf6ff', accent: '#ffe066', unlock: 40, color: '#2f80ed' },
];

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xd8f1ff, 70, 215);
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 420);

    this.traveled = 0;
    this.camPos = new THREE.Vector3(-6.4, 2.9, 7.6);
    this.camLook = new THREE.Vector3(1.2, 1.5, 0);
    this.camFov = 48;
    this.roll = 0;
    this.pitch = 0;
    this.clock = 0;
    this.camMode = 'menu';
    this.stars = [];
    this._m = new THREE.Matrix4();
    this._m2 = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._v = new THREE.Vector3();
    this._s = new THREE.Vector3();

    this._buildStatic();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  async load(onProgress) {
    const loader = new GLTFLoader();
    const base = import.meta.env.BASE_URL + 'models/';
    let done = 0;
    const entries = await Promise.all(
      MODEL_NAMES.map(async (name) => {
        const gltf = await loader.loadAsync(base + name + '.glb');
        done++;
        if (onProgress) onProgress(done / MODEL_NAMES.length);
        return [name, gltf];
      })
    );
    this.glts = Object.fromEntries(entries);
    this._buildDynamic();
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // ---------- langit, cahaya, jalan (statis) ----------
  _buildStatic() {
    const scene = this.scene;

    // Langit gradasi
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color('#3f96f5') },
        mid: { value: new THREE.Color('#8ed3ff') },
        bottom: { value: new THREE.Color('#dff5ff') },
      },
      vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vPos;
        void main(){
          float h = normalize(vPos).y;
          vec3 col = mix(bottom, mid, smoothstep(-0.02, 0.20, h));
          col = mix(col, top, smoothstep(0.20, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 12), skyMat);
    sky.renderOrder = -10;
    scene.add(sky);

    // Cahaya
    const hemi = new THREE.HemisphereLight(0xffffff, 0x9ed27f, 1.55);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff2d8, 2.5);
    sun.position.set(11, 24, 13);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -14; sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -10;
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 70;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);
    scene.add(sun.target);
    this.sun = sun;

    // Rumput (dasar luas; jalan berkelok di atasnya)
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x74cf52, roughness: 0.95 });
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, -0.04, -80);
    grass.receiveShadow = true;
    scene.add(grass);

    // ----- Jalan berkelok: pita (ribbon) yang dibentuk ulang tiap frame -----
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x4d5666, roughness: 0.92, side: THREE.DoubleSide });
    const walkMat = new THREE.MeshStandardMaterial({ color: 0xf5e2c2, roughness: 0.9, side: THREE.DoubleSide });
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: THREE.DoubleSide });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xd9c3a0, roughness: 0.9, side: THREE.DoubleSide });
    this.ribbons = [];
    this._addRibbon(-4.4, 4.4, 0.0, roadMat, true);       // aspal
    this._addRibbon(-6.05, -4.4, 0.14, walkMat, true);    // trotoar kiri
    this._addRibbon(4.4, 6.05, 0.14, walkMat, true);      // trotoar kanan
    this._addRibbon(-4.4, -4.3, 0.145, curbMat, false);   // tepi trotoar kiri
    this._addRibbon(4.3, 4.4, 0.145, curbMat, false);     // tepi trotoar kanan
    this._addRibbon(-4.12, -3.98, 0.018, lineMat, false); // garis tepi kiri
    this._addRibbon(3.98, 4.12, 0.018, lineMat, false);   // garis tepi kanan

    // Garis putus-putus tengah lajur (instanced, bergerak)
    this.dashCount = 46;
    this.dashSpacing = 4.4;
    this.dashSpan = 23 * this.dashSpacing;
    const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 1.8);
    this.dashes = new THREE.InstancedMesh(dashGeo, lineMat, this.dashCount * 2);
    this.dashes.frustumCulled = false;
    scene.add(this.dashes);
    this._updateRibbons(0);
  }

  _addRibbon(a, b, y, mat, receive) {
    const pos = new Float32Array((RIB_SEGS + 1) * 2 * 3);
    const idx = [];
    for (let i = 0; i < RIB_SEGS; i++) {
      const v = i * 2;
      idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
    const attr = new THREE.BufferAttribute(pos, 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', attr);
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.receiveShadow = !!receive;
    mesh.matrixAutoUpdate = false;
    this.scene.add(mesh);
    this.ribbons.push({ pos, a, b, y, attr });
  }

  _updateRibbons(traveled) {
    for (const rb of this.ribbons) {
      for (let i = 0; i <= RIB_SEGS; i++) {
        const z = RIB_Z0 + ((RIB_Z1 - RIB_Z0) * i) / RIB_SEGS;
        const c = roadCurve(traveled - z);
        const o = i * 6;
        rb.pos[o] = c + rb.a; rb.pos[o + 1] = rb.y; rb.pos[o + 2] = z;
        rb.pos[o + 3] = c + rb.b; rb.pos[o + 4] = rb.y; rb.pos[o + 5] = z;
      }
      rb.attr.needsUpdate = true;
    }
  }

  // ---------- aset Sculta: bus, halte, bintang, dan pemandangan ----------
  _buildDynamic() {
    const scene = this.scene;

    // ----- Bus -----
    const bus = this.glts.bus.scene;
    bus.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = false;
        o.frustumCulled = false;
      }
    });
    this.busMats = {};
    bus.traverse((o) => {
      if (o.isMesh && o.material && !this.busMats[o.material.name]) this.busMats[o.material.name] = o.material;
    });
    this.busGroup = new THREE.Group();
    this.busGroup.add(bus);
    scene.add(this.busGroup);

    // Bayangan lembut di bawah bus
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const g = cv.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    grd.addColorStop(0, 'rgba(0,0,0,0.5)');
    grd.addColorStop(0.55, 'rgba(0,0,0,0.26)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const blobTex = new THREE.CanvasTexture(cv);
    this.blob = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 5.6),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.55 })
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.blob.position.y = 0.015;
    scene.add(this.blob);

    // ----- Halte (satu objek, dipindah sesuai halte berikutnya) -----
    this.stopObj = this.glts.busstop.scene;
    this.stopObj.traverse((o) => {
      if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; }
    });
    this.stopObj.position.set(STOP_X, 0.14, -500);
    scene.add(this.stopObj);

    // ----- Bintang koleksi (instanced) -----
    let starGeo = null, starMat = null;
    this.glts.star.scene.traverse((o) => {
      if (o.isMesh && !starGeo) { starGeo = o.geometry.clone(); starMat = o.material.clone(); }
    });
    // Di GLB Sculta, bintang awalnya rebah di bidang XZ -> dirikan menghadap kamera
    starGeo.rotateX(Math.PI / 2);
    starGeo.scale(1.0, 1.0, 1.0);
    starMat.roughness = 0.28;
    starMat.emissiveIntensity = 0.75;
    this.starMat = starMat;
    this.starMesh = new THREE.InstancedMesh(starGeo, starMat, MAX_STARS);
    this.starMesh.frustumCulled = false;
    this.starMesh.count = 0;
    scene.add(this.starMesh);

    // ----- Pemandangan berulang (instanced) -----
    this.classes = [];
    const addClass = (model, count, placeFn, opts = {}) => {
      this.classes.push(this._makeClass(model, count, placeFn, opts));
    };

    // Pohon kiri
    addClass('tree', 22, (i) => ({
      p: (i / 22) * SCENERY_SPAN + hash(i, 1) * 16,
      x: -(9.6 + hash(i, 2) * 7.0),
      rotY: hash(i, 3) * Math.PI * 2,
      s: 0.9 + hash(i, 4) * 0.5,
    }));
    // Pohon kanan
    addClass('tree', 24, (i) => ({
      p: (i / 24) * SCENERY_SPAN + hash(i, 11) * 14,
      x: 7.8 + hash(i, 12) * 8.5,
      rotY: hash(i, 13) * Math.PI * 2,
      s: 0.9 + hash(i, 14) * 0.55,
    }));
    // Semak kiri
    addClass('bush', 26, (i) => ({
      p: (i / 26) * SCENERY_SPAN + hash(i, 21) * 9,
      x: -(7.3 + hash(i, 22) * 0.7),
      rotY: hash(i, 23) * Math.PI * 2,
      s: 0.8 + hash(i, 24) * 0.5,
    }));
    // Semak kanan
    addClass('bush', 30, (i) => ({
      p: (i / 30) * SCENERY_SPAN + hash(i, 31) * 8,
      x: 6.75 + hash(i, 32) * 0.75,
      rotY: hash(i, 33) * Math.PI * 2,
      s: 0.8 + hash(i, 34) * 0.5,
    }));
    // Rumah kiri & kanan: 3 varian warna bergantian tiap 66 m, menghadap jalan
    const housePlace = (offset, side) => (i) => ({
      p: i * 198 + offset + hash(i, 41 + side * 10) * 12,
      x: side * (15.4 + hash(i, 42 + side * 10) * 3.2),
      rotY: side * Math.PI / 2 + (hash(i, 43 + side * 10) - 0.5) * 0.25,
      s: 1.0 + hash(i, 44 + side * 10) * 0.16,
    });
    for (const side of [-1, 1]) {
      addClass('house', 3, housePlace(18 + (side > 0 ? 33 : 0), side));
      addClass('house_b', 3, housePlace(84 + (side > 0 ? 33 : 0), side));
      addClass('house_c', 3, housePlace(150 + (side > 0 ? 33 : 0), side));
    }

    // Gedung apartemen jauh (kiri & kanan)
    addClass('building_a', 5, (i) => ({
      p: i * 120 + 10 + hash(i, 51) * 22, x: -(30 + hash(i, 52) * 10),
      rotY: (hash(i, 53) - 0.5) * 0.5, s: 0.85 + hash(i, 54) * 0.45,
    }));
    addClass('building_b', 5, (i) => ({
      p: i * 120 + 72 + hash(i, 55) * 22, x: -(33 + hash(i, 56) * 12),
      rotY: (hash(i, 57) - 0.5) * 0.5, s: 0.9 + hash(i, 58) * 0.5,
    }));
    addClass('building_a', 5, (i) => ({
      p: i * 120 + 40 + hash(i, 61) * 22, x: 30 + hash(i, 62) * 10,
      rotY: (hash(i, 63) - 0.5) * 0.5, s: 0.85 + hash(i, 64) * 0.45,
    }));
    addClass('building_b', 5, (i) => ({
      p: i * 120 + 100 + hash(i, 65) * 22, x: 33 + hash(i, 66) * 12,
      rotY: (hash(i, 67) - 0.5) * 0.5, s: 0.9 + hash(i, 68) * 0.5,
    }));

    // Awan (instanced, diam di langit dengan goyangan lembut)
    this.clouds = this._makeClass('cloud', 9, (i) => ({
      x: -78 + i * 19 + (hash(i, 71) - 0.5) * 12,
      y: 27 + hash(i, 72) * 14,
      z: -120 - hash(i, 73) * 60,
      rotY: (hash(i, 74) - 0.5) * 0.6,
      s: 7.5 + hash(i, 75) * 5.5,
    }), { castShadow: false, static: true });
    this.clouds.parts.forEach(({ inst }) => scene.add(inst));
    this._updateClouds(0);
  }

  _makeClass(model, count, placeFn, opts = {}) {
    const gltf = this.glts[model];
    gltf.scene.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(gltf.scene.matrixWorld).invert();
    const parts = [];
    gltf.scene.traverse((o) => {
      if (o.isMesh) {
        const local = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
        const inst = new THREE.InstancedMesh(o.geometry, o.material, count);
        inst.frustumCulled = false;
        inst.castShadow = !!opts.castShadow;
        inst.receiveShadow = false;
        if (!opts.static) this.scene.add(inst);
        parts.push({ inst, local });
      }
    });
    const items = [];
    for (let i = 0; i < count; i++) items.push(placeFn(i));
    return { model, parts, items, static: !!opts.static };
  }

  _updateClouds(time) {
    const { parts, items } = this.clouds;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const dx = Math.sin(time * 0.07 + i * 1.7) * 2.5;
      this._e.set(0, it.rotY, 0);
      this._q.setFromEuler(this._e);
      this._v.set(it.x + dx, it.y + Math.sin(time * 0.13 + i) * 0.3, it.z);
      this._s.set(it.s, it.s * 0.9, it.s);
      this._m.compose(this._v, this._q, this._s);
      for (const part of parts) {
        this._m2.multiplyMatrices(this._m, part.local);
        part.inst.setMatrixAt(i, this._m2);
      }
    }
    for (const part of parts) part.inst.instanceMatrix.needsUpdate = true;
  }

  setBusColor(preset) {
    if (!this.busMats) return;
    if (this.busMats.bus_body) this.busMats.bus_body.color.set(preset.body);
    if (this.busMats.bus_roof) this.busMats.bus_roof.color.set(preset.roof);
    if (this.busMats.accent) this.busMats.accent.color.set(preset.accent);
  }

  setStars(stars) {
    this.stars = stars || [];
    this.starMesh.count = Math.min(this.stars.length, MAX_STARS);
  }

  setCameraMode(mode) {
    this.camMode = mode;
  }

  // ---------- update tiap frame ----------
  update(dt, time, s) {
    this.clock = time;
    this.traveled = s.traveled;
    const traveled = s.traveled;

    // Jalan berkelok: bentuk ulang pita aspal, trotoar, garis
    this._updateRibbons(traveled);

    // Bus (busX dihitung relatif terhadap tengah jalan; dunia mengikuti kurva)
    const curveX = roadCurve(traveled);
    const busX = curveX + s.busX;
    const steer = THREE.MathUtils.clamp(s.steer || 0, -1, 1);
    const sp = THREE.MathUtils.clamp(s.speedRatio || 0, 0, 1);
    const rollTarget = THREE.MathUtils.clamp(steer * (0.045 + 0.04 * sp), -0.09, 0.09);
    this.roll = lerp(this.roll, rollTarget, 1 - Math.exp(-7 * dt));
    const pitchTarget = THREE.MathUtils.clamp(s.accel * -0.012, -0.045, 0.035);
    this.pitch = lerp(this.pitch, pitchTarget, 1 - Math.exp(-5 * dt));
    const yaw = roadYaw(traveled) + steer * 0.09 * sp;
    this.busGroup.position.set(busX, 0, 0);
    this.busGroup.rotation.set(this.pitch, yaw, this.roll);
    this.blob.position.x = busX;
    this.blob.rotation.z = -yaw;

    // Halte terdekat
    if (this.stopObj) {
      if (typeof s.stopP === 'number') {
        const z = traveled - s.stopP;
        this.stopObj.position.set(roadCurve(s.stopP) + STOP_X, 0.14, z);
        this.stopObj.rotation.y = roadYaw(s.stopP);
        this.stopObj.visible = z > -170 && z < 22;
      } else {
        this.stopObj.visible = false;
      }
    }

    // Garis jalan putus-putus (mengikuti kurva & arah jalan)
    for (let i = 0; i < 23; i++) {
      const z = -150 + mod(traveled - i * this.dashSpacing, this.dashSpan) + 0.0;
      const p = traveled - z;
      const c = roadCurve(p);
      const yw = roadYaw(p);
      this._e.set(0, yw, 0);
      this._q.setFromEuler(this._e);
      this._s.set(1, 1, 1);
      this._v.set(c - 1.3, 0.012, z);
      this._m.compose(this._v, this._q, this._s);
      this.dashes.setMatrixAt(i, this._m);
      this._v.set(c + 1.3, 0.012, z);
      this._m.compose(this._v, this._q, this._s);
      this.dashes.setMatrixAt(23 + i, this._m);
    }
    this.dashes.instanceMatrix.needsUpdate = true;

    // Pemandangan berulang (ikut bergeser mengikuti lekukan jalan)
    for (const cls of this.classes) {
      const items = cls.items;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const z = -SCENERY_FAR + mod(traveled - it.p, SCENERY_SPAN);
        const p = traveled - z;
        this._e.set(0, it.rotY + roadYaw(p), 0);
        this._q.setFromEuler(this._e);
        this._v.set(roadCurve(p) + it.x, 0, z);
        this._s.set(it.s, it.s, it.s);
        this._m.compose(this._v, this._q, this._s);
        for (const part of cls.parts) {
          this._m2.multiplyMatrices(this._m, part.local);
          part.inst.setMatrixAt(i, this._m2);
        }
      }
      for (const part of cls.parts) part.inst.instanceMatrix.needsUpdate = true;
    }

    this._updateClouds(time);

    // Bintang
    if (this.starMesh.count > 0) {
      for (let i = 0; i < this.starMesh.count; i++) {
        const st = this.stars[i];
        if (st.collected) {
          st.popT += dt;
          const k = 1 - st.popT / 0.38;
          if (k <= 0) {
            this._m.makeScale(0, 0, 0);
          } else {
            const z = traveled - st.p;
            this._v.set(roadCurve(st.p) + LANES[st.lane], STAR_Y + st.popT * 3.2, z);
            this._q.setFromEuler(this._e.set(0, time * 6 + st.phase, 0));
            this._s.set(k * 1.25, k * 1.25, k * 1.25);
            this._m.compose(this._v, this._q, this._s);
          }
        } else {
          const z = traveled - st.p;
          if (z < -165 || z > 24) {
            this._m.makeScale(0, 0, 0);
          } else {
            const bob = Math.sin(time * 3.2 + st.phase) * 0.13;
            this._v.set(roadCurve(st.p) + LANES[st.lane], STAR_Y + bob, z);
            this._q.setFromEuler(this._e.set(0, time * 1.9 + st.phase, 0));
            this._s.set(0.95, 0.95, 0.95);
            this._m.compose(this._v, this._q, this._s);
          }
        }
        this.starMesh.setMatrixAt(i, this._m);
      }
      this.starMesh.instanceMatrix.needsUpdate = true;
    }

    // Kamera
    this._updateCamera(dt, time, s);

    this.renderer.render(this.scene, this.camera);
  }

  _updateCamera(dt, time, s) {
    let px, py, pz, lx, ly, lz, fov, kp = 3.4, kl = 4.6, kf = 3.2;
    const cx = roadCurve(s.traveled);      // offset kurva di posisi bus
    const bx = cx + s.busX;                 // posisi dunia bus
    if (this.camMode === 'drive') {
      const sp = THREE.MathUtils.clamp(s.speedRatio || 0, 0, 1);
      // kamera mengikuti arah jalan (menikung) di belakang bus
      const slope = roadSlope(s.traveled);
      const inv = 1 / Math.hypot(slope, 1);
      const tx = slope * inv;               // arah maju satuan (x)
      const tz = -inv;                      // arah maju satuan (z)
      const behind = 10.4 - sp * 0.5;
      const ahead = 9.0;
      px = bx - tx * behind;
      py = 5.85 + sp * 0.35;
      pz = -tz * behind;
      lx = bx + tx * ahead;
      ly = 1.55;
      lz = tz * ahead;
      fov = 54 + sp * 5;
      kp = 5.0; kl = 6.0;
    } else if (this.camMode === 'quiz') {
      px = cx + 3.7 + Math.sin(time * 0.35) * 0.3;
      py = 3.6;
      pz = 8.8;
      lx = cx - 4.8;
      ly = 3.15;
      lz = -0.4;
      fov = 48;
      kp = 2.6; kl = 3.4;
    } else if (this.camMode === 'finish') {
      px = cx - 6.3 + Math.sin(time * 0.32) * 0.7;
      py = 2.9 + Math.sin(time * 0.4) * 0.18;
      pz = 7.6;
      lx = cx + 1.15;
      ly = 1.55;
      lz = 0.0;
      fov = 48;
    } else {
      // menu (traveled = 0 -> cx = 0)
      px = -6.4 + Math.sin(time * 0.3) * 0.85;
      py = 2.9 + Math.sin(time * 0.42) * 0.2;
      pz = 7.6;
      lx = 1.2;
      ly = 1.5;
      lz = 0.0;
      fov = 48;
    }
    const ap = 1 - Math.exp(-kp * dt);
    const al = 1 - Math.exp(-kl * dt);
    const af = 1 - Math.exp(-kf * dt);
    this.camPos.x = lerp(this.camPos.x, px, ap);
    this.camPos.y = lerp(this.camPos.y, py, ap);
    this.camPos.z = lerp(this.camPos.z, pz, ap);
    this.camLook.x = lerp(this.camLook.x, lx, al);
    this.camLook.y = lerp(this.camLook.y, ly, al);
    this.camLook.z = lerp(this.camLook.z, lz, al);
    this.camFov = lerp(this.camFov, fov, af);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    if (Math.abs(this.camera.fov - this.camFov) > 0.01) {
      this.camera.fov = this.camFov;
      this.camera.updateProjectionMatrix();
    }
  }
}

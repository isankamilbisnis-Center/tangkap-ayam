// Karakter orang 3D: model Kenney "Mini Characters" (CC0, www.kenney.nl) + animasi + topi/aksesoris/nomor dada.
// Semua karakter berbagi 1 tekstur & 1 material, jadi 50–100 pelari tetap ringan.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LOOK, MODELS, modelId, shirtColor } from './look.js';
import { merge } from './character3d.js';

export const HEIGHT = 1.9;            // tinggi karakter di dunia game (1 langkah = 1 unit)
const loader = new GLTFLoader();
const kits = new Map();               // id model -> Promise<kit>
let SHARED_MAT = null;
const ACC_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const SHADOW_MAT = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false });
const SHADOW_GEO = new THREE.CircleGeometry(0.45, 16).rotateX(-Math.PI / 2);

const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const darker = (hex, k = 0.75) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

function loadGLB(url) { return new Promise((res, rej) => loader.load(url, res, undefined, rej)); }

// muat satu model (sekali saja), ukur kepala & badan untuk menempelkan topi dan aksesoris
export function loadKit(id) {
  if (!MODELS.includes(id)) id = MODELS[0];
  if (kits.has(id)) return kits.get(id);
  const p = loadGLB(`/models/${id}.glb`).then(g => {
    const scene = g.scene;
    let headMesh = null, bodyMesh = null;
    scene.traverse(o => {
      if (o.isSkinnedMesh || o.isMesh) {
        if (!SHARED_MAT) {
          const map = o.material.map; if (map) { map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter; }
          SHARED_MAT = new THREE.MeshLambertMaterial({ map });
        }
        o.material = SHARED_MAT;
        if (/head/.test(o.name)) headMesh = o; else bodyMesh = o;
      }
    });
    scene.updateMatrixWorld(true);
    const full = new THREE.Box3().setFromObject(scene);
    const scale = HEIGHT / (full.max.y - full.min.y);
    const headBox = new THREE.Box3().setFromObject(headMesh || scene);
    const bodyBox = new THREE.Box3().setFromObject(bodyMesh || scene);
    const clips = new Map(g.animations.map(a => [a.name, a]));
    return { id, scene, scale, minY: full.min.y, headBox, bodyBox, clips };
  });
  kits.set(id, p);
  return p;
}
// versi diam (tanpa tulang) satu model, untuk digambar ratusan kali sekaligus (InstancedMesh)
export function staticGeo(kit) {
  if (kit.staticGeo) return kit.staticGeo;
  const parts = [];
  kit.scene.updateMatrixWorld(true);
  kit.scene.traverse(o => {
    if (!o.isMesh) return;
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) if (o.geometry.attributes[k]) g.setAttribute(k, o.geometry.attributes[k].clone());
    if (o.geometry.index) g.setIndex(o.geometry.index.clone());
    g.applyMatrix4(o.matrixWorld);
    parts.push(g);
  });
  const merged = mergeGeometries(parts, false);
  parts.forEach(g => g.dispose());
  merged.scale(kit.scale, kit.scale, kit.scale);
  merged.translate(0, -kit.minY * kit.scale, 0);
  return (kit.staticGeo = merged);
}
export const sharedMaterial = () => SHARED_MAT;
export const preloadLooks = looks => Promise.all([...new Set(looks.map(modelId))].map(loadKit));

// ---------------- topi & aksesoris (dalam satuan model asli, menghadap +Z) ----------------
function hatGeo(name, w, color) {
  const c = color, d = darker(color);
  if (name === 'Topi') return merge([
    [new THREE.SphereGeometry(w * 1.02, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(0, -w * 0.15, 0, 0, 0, 0, 1, 0.7, 1), c],
    [new THREE.BoxGeometry(w * 1.4, w * 0.08, w * 0.9), M(0, -w * 0.1, w * 1.05), d],
    [new THREE.IcosahedronGeometry(w * 0.12, 0), M(0, w * 0.55, 0), d]
  ]);
  if (name === 'Kupluk') return merge([
    [new THREE.SphereGeometry(w * 1.05, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(0, -w * 0.2, 0, 0, 0, 0, 1, 0.85, 1), d],
    [new THREE.CylinderGeometry(w * 1.08, w * 1.08, w * 0.28, 10), M(0, -w * 0.15, 0), '#f4f1e8'],
    [new THREE.IcosahedronGeometry(w * 0.28, 0), M(0, w * 0.75, 0), '#f4f1e8']
  ]);
  if (name === 'Caping') return merge([
    [new THREE.ConeGeometry(w * 2.1, w * 0.9, 10), M(0, w * 0.3, 0), '#d9b86c'],
    [new THREE.CylinderGeometry(w * 0.85, w * 0.9, w * 0.15, 10), M(0, -w * 0.08, 0), '#b8954a']
  ]);
  if (name === 'Koboi') return merge([
    [new THREE.CylinderGeometry(w * 1.75, w * 1.75, w * 0.1, 12), M(0, -w * 0.05, 0), '#8b5a2b'],
    [new THREE.CylinderGeometry(w * 0.8, w * 0.95, w * 0.8, 8), M(0, w * 0.4, 0), '#8b5a2b'],
    [new THREE.CylinderGeometry(w * 0.97, w * 0.97, w * 0.18, 8), M(0, w * 0.1, 0), '#3b2414']
  ]);
  if (name === 'Mahkota') {
    const parts = [[new THREE.CylinderGeometry(w * 0.75, w * 0.7, w * 0.4, 6), M(0, w * 0.15, 0), '#ffcc33']];
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; parts.push([new THREE.ConeGeometry(w * 0.18, w * 0.45, 4), M(Math.cos(a) * w * 0.66, w * 0.55, Math.sin(a) * w * 0.66), '#ffcc33']); }
    parts.push([new THREE.IcosahedronGeometry(w * 0.13, 0), M(0, w * 0.18, w * 0.72), '#e63946']);
    return merge(parts);
  }
  return null;
}
function glassesGeo(dark, w, frontZ) {
  const frame = dark ? '#111' : '#4a3426', lens = dark ? '#1b1b25' : '#cfe8ff';
  const parts = [];
  for (const x of [-w * 0.42, w * 0.42]) {
    parts.push([new THREE.BoxGeometry(w * 0.62, w * 0.46, w * 0.06), M(x, 0, frontZ + w * 0.04), frame]);
    parts.push([new THREE.BoxGeometry(w * 0.48, w * 0.34, w * 0.07), M(x, 0, frontZ + w * 0.06), lens]);
  }
  parts.push([new THREE.BoxGeometry(w * 0.3, w * 0.07, w * 0.06), M(0, w * 0.1, frontZ + w * 0.04), frame]);
  return merge(parts);
}
function scarfGeo(color, r) {
  return merge([
    [new THREE.TorusGeometry(r, r * 0.32, 5, 12), M(0, 0, 0, Math.PI / 2), color],
    [new THREE.BoxGeometry(r * 0.45, r * 1.3, r * 0.2), M(r * 0.45, -r * 0.6, r * 0.9, 0.15, 0, 0.2), color]
  ]);
}
// nomor dada: kain warna tim dengan angka
const BIB_GEO = new THREE.PlaneGeometry(1, 0.8);
function bibMaterial(color, num) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 52;
  const x = c.getContext('2d');
  x.fillStyle = color; x.beginPath(); x.roundRect(2, 2, 60, 48, 8); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(9, 9, 46, 34, 6); x.fill();
  x.fillStyle = '#1b1b1b'; x.font = '900 28px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(num), 32, 28);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: t, transparent: true });
}

// ---------------- karakter ----------------
export class Person {
  constructor(kit, look, num = 1) {
    this.kit = kit;
    this.root = new THREE.Group();
    this.shadow = new THREE.Mesh(SHADOW_GEO, SHADOW_MAT); this.shadow.position.y = 0.02; this.shadow.renderOrder = 1;
    this.root.add(this.shadow);
    this.rig = new THREE.Group();          // dipakai untuk lompat/miring; tempat ayam ditempel
    this.root.add(this.rig);
    const model = this.model = SkeletonUtils.clone(kit.scene);
    model.scale.setScalar(kit.scale);
    model.position.y = -kit.minY * kit.scale;
    this.rig.add(model);
    this.meshes = [];
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; this.meshes.push(o); } });
    this.bones = {};
    model.traverse(o => { if (o.isBone) this.bones[o.name] = o; });
    this.mixer = new THREE.AnimationMixer(model);
    this.actions = new Map();
    this.cur = null;
    this.extras = [];
    this.setLook(look, num);
    this.play('idle');
  }
  setLook(look, num = this.num) {
    this.look = look; this.num = num;
    for (const e of this.extras) { e.parent?.remove(e); if (e.geometry !== BIB_GEO) e.geometry.dispose(); if (e.material !== ACC_MAT) { e.material.map?.dispose(); e.material.dispose(); } }
    this.extras = [];
    const kit = this.kit, color = shirtColor(look);
    // pose awal (bind) untuk menghitung posisi tempel
    this.mixer.stopAllAction(); this.cur = null;
    this.model.updateMatrixWorld(true);
    const invModel = new THREE.Matrix4().copy(this.model.matrixWorld).invert();
    const inModel = b => new THREE.Matrix4().multiplyMatrices(invModel, b.matrixWorld);
    const head = this.bones.head, torso = this.bones.torso;
    const hb = kit.headBox, bb = kit.bodyBox;
    const hw = (hb.max.x - hb.min.x) / 2, hcx = (hb.max.x + hb.min.x) / 2, hcz = (hb.max.z + hb.min.z) / 2;
    const add = (geo, bone, matrix, mat = ACC_MAT) => {
      const m = new THREE.Mesh(geo, mat);
      // matrix dalam ruang model asli -> ruang tulang
      const boneM = inModel(bone);
      const local = boneM.invert().multiply(matrix);
      local.decompose(m.position, m.quaternion, m.scale);
      bone.add(m); this.extras.push(m);
      return m;
    };
    const hatName = LOOK.hat.list[look.hat];
    const hg = head && hatGeo(hatName, hw, color);
    if (hg) add(hg, head, M(hcx, hb.max.y, hcz));
    const acc = LOOK.acc.list[look.acc];
    if (head && (acc === 'Kacamata' || acc === 'Kacamata hitam')) add(glassesGeo(acc === 'Kacamata hitam', hw * 0.55, 0), head, M(hcx, hb.min.y + (hb.max.y - hb.min.y) * 0.5, hb.max.z));
    if (torso && acc === 'Syal') add(scarfGeo(color, hw * 0.55), torso, M(hcx, hb.min.y + hw * 0.05, hcz));
    if (torso) {
      const bw = (bb.max.x - bb.min.x) * 0.26;
      const chestY = hb.min.y - (hb.min.y - bb.min.y) * 0.28;
      add(BIB_GEO, torso, M(hcx, chestY, bb.max.z * 0.62 + 0.01, 0, 0, 0, bw, bw, 1), bibMaterial(color, num));
    }
    if (this.lowDetail) for (const e of this.extras) e.visible = false;
    if (this.curName) { const n = this.curName; this.curName = null; this.play(n); }
  }
  action(name) {
    if (!this.actions.has(name)) {
      const clip = this.kit.clips.get(name); if (!clip) return null;
      this.actions.set(name, this.mixer.clipAction(clip));
    }
    return this.actions.get(name);
  }
  // putar animasi; once = sekali lalu berhenti di frame akhir
  play(name, { fade = 0.18, once = false, speed = 1 } = {}) {
    const a = this.action(name); if (!a) return 0;
    if (this.curName === name && !once) { a.timeScale = speed; return a.getClip().duration; }
    a.reset(); a.timeScale = speed;
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    a.clampWhenFinished = once;
    if (this.cur && this.cur !== a) a.crossFadeFrom(this.cur, fade, false);
    a.play();
    this.cur = a; this.curName = name;
    return a.getClip().duration / speed;
  }
  // detail rendah: sembunyikan nomor dada & aksesoris (dipakai saat puluhan pemain tampil kecil)
  setDetail(full) { this.lowDetail = !full; for (const e of this.extras) e.visible = full; }
  setShadows(real) {
    this.shadow.visible = !real;
    for (const m of this.meshes) m.castShadow = real;
  }
  update(dt) { this.mixer.update(dt); }
  dispose() {
    for (const e of this.extras) { if (e.geometry !== BIB_GEO) e.geometry.dispose(); if (e.material !== ACC_MAT) { e.material.map?.dispose(); e.material.dispose(); } }
    this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.model);
  }
}

// ---------------- pelari: gerak per langkah + reaksi ----------------
const SPEED = { 1: 1.5, 2: 2.8, 3: 4.4, 4: 6.5 };   // langkah per detik: jalan / jogging / lari / lari bonus
export class PersonRunner {
  constructor(kit, look, num) {
    this.ch = new Person(kit, look, num);
    this.disp = 0; this.target = 0; this.speed = 1.5; this.amp = 0.5;
    this.act = null; this.actT = 0; this.dist = 0; this.holding = false; this.onStep = null;
    this.facing = 0; this.wantFacing = 0;
  }
  get root() { return this.ch.root; }
  moveTo(target, steps) {
    if (target <= this.disp) { this.target = target; return; }
    this.target = target;
    const s = Math.max(1, Math.min(4, steps || 1));
    this.speed = SPEED[s]; this.amp = s >= 3 ? 1 : s === 2 ? 0.75 : 0.5;
    if (this.act === 'stumble' || this.act === 'scratch') this.act = null;
  }
  snap(pos) { this.disp = this.target = pos; }
  play(act) { this.act = act; this.actT = 0; this.started = false; }
  update(dt) {
    const ch = this.ch;
    const moving = this.disp < this.target - 1e-3 && !this.holding;
    let lean = 0, jump = 0;
    if (this.act && !this.started) {
      this.started = true;
      if (this.act === 'stumble') this.actLen = ch.play('fall', { speed: 1.3 }) ;
      if (this.act === 'scratch') this.actLen = ch.play('emote-no', { once: true });
      if (this.act === 'dive') this.actLen = ch.play('pick-up', { once: true, speed: 1.4 });
      if (this.act === 'hold') { ch.play('holding-both'); this.holding = true; }
    }
    if (this.act) {
      this.actT += dt;
      const a = this.actT;
      if (this.act === 'stumble') {
        // kesandung: badan terjungkal ke depan lalu bangun lagi
        const f = a < 0.22 ? a / 0.22 : a < 0.7 ? 1 : Math.max(0, 1 - (a - 0.7) / 0.5);
        lean = 0.75 * f; jump = Math.sin(Math.min(1, a / 0.25) * Math.PI) * 0.12;
        if (a > 1.2) this.act = null;
      } else if (this.act === 'scratch') {
        if (a > Math.max(1.2, this.actLen || 1.5)) this.act = null;
      } else if (this.act === 'dive') {
        jump = Math.sin(Math.min(1, a / 0.45) * Math.PI) * 0.5;
        if (a > 0.55) { this.act = 'hold'; this.started = false; this.actT = 0; }
      } else if (this.act === 'hold') {
        const h = (a % 0.8) / 0.8;
        jump = h < 0.45 ? Math.sin(h / 0.45 * Math.PI) * 0.32 : 0;
      }
    }
    if (moving) {
      const d = Math.min(this.target - this.disp, this.speed * dt);
      this.disp += d; this.dist += d;
      if (!this.act || this.act === 'stumble') {
        if (this.amp >= 0.75) ch.play('sprint', { speed: this.speed / 3.4 });
        else ch.play('walk', { speed: this.speed / 1.35 });
      }
      if (this.dist > 0.55) { this.dist = 0; if (this.onStep) this.onStep(this.amp); }
      lean += this.amp * 0.12;
    } else if (!this.act && !this.holding) ch.play('idle');
    this.facing += (this.wantFacing - this.facing) * Math.min(1, dt * 6);
    ch.rig.rotation.set(lean, this.facing, 0, 'YXZ');
    ch.rig.position.y = jump;
    ch.shadow.scale.setScalar(1 - Math.min(0.5, jump * 0.6));
    ch.update(dt);
  }
}

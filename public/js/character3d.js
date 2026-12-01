// Model 3D low-poly ayam (desain orisinal) + alat bantu menggabung geometri. Karakter orang ada di people3d.js.
// Tiap karakter cuma 6 mesh (badan, kepala, 2 lengan, 2 kaki) dengan warna per-vertex supaya 100 karakter tetap ringan.
import * as THREE from 'three';

export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

// gabungkan beberapa geometri (masing-masing dengan matriks & warna) jadi satu
export function merge(parts) {
  const pos = [], nor = [], col = [];
  const c = new THREE.Color();
  for (const [geo, matrix, color] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(matrix);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    c.set(color);
    for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(n[k]); }
    for (let k = 0; k < p.length / 3; k++) col.push(c.r, c.g, c.b);
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

// gabungkan geometri yang sudah punya warna per-vertex (warna dipertahankan)
export function mergeColored(list) {
  const pos = [], nor = [], col = [];
  for (const [geo, matrix] of list) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(matrix);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); col.push(...g.attributes.color.array);
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const ico = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const cyl = (rt, rb, h, s = 8) => new THREE.CylinderGeometry(rt, rb, h, s);
const cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s);
const cap = (r, theta = Math.PI * 0.5, ws = 10, hs = 5) => new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, theta);
const darker = (hex, k = 0.75) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

const PANTS = '#34405e', SHOE = '#3b2a20', EYE = '#1d1d22';

function blobShadow(r) {
  const g = new THREE.CircleGeometry(r, 16); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, SHADOW_MAT); m.position.y = 0.02; m.renderOrder = 1;
  return m;
}
const SHADOW_MAT = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false });

// karakter lengkap dengan rig sederhana
// ---------------- ayam ----------------
let CHICK = null;
function chickenKit() {
  if (CHICK) return CHICK;
  const W = '#fbfaf3', W2 = '#e9e6da', RED = '#e2332b', ORG = '#f4a236';
  CHICK = {
    head: merge([
      [ico(0.16, 1), M(0, 0, 0), W],
      [cone(0.055, 0.15, 4), M(-0.19, -0.02, 0, 0, 0, Math.PI / 2), ORG],
      [box(0.08, 0.1, 0.035), M(0.0, 0.17, 0), RED],
      [box(0.07, 0.08, 0.035), M(-0.07, 0.15, 0), RED],
      [box(0.07, 0.08, 0.035), M(0.07, 0.15, 0), RED],
      [ico(0.04, 0), M(-0.14, -0.1, 0), RED],
      [box(0.035, 0.045, 0.03), M(-0.11, 0.04, 0.12), EYE],
      [box(0.035, 0.045, 0.03), M(-0.11, 0.04, -0.12), EYE]
    ]),
    wing: merge([[ico(0.2, 0), M(0.06, -0.1, 0, 0, 0, 0, 1.2, 0.75, 0.32), W2]]),
    legs: merge([
      [cyl(0.025, 0.025, 0.22, 4), M(0, 0.12, 0.09), ORG], [cyl(0.025, 0.025, 0.22, 4), M(0, 0.12, -0.09), ORG],
      [box(0.14, 0.025, 0.08), M(-0.04, 0.012, 0.09), ORG], [box(0.14, 0.025, 0.08), M(-0.04, 0.012, -0.09), ORG]
    ])
  };
  return CHICK;
}
// ayam utuh tanpa syal (1 geometri) + syal putih (diwarnai per ayam), untuk InstancedMesh
let CHICK_STATIC = null;
export function chickenStaticGeos() {
  if (CHICK_STATIC) return CHICK_STATIC;
  const k = chickenKit(), W = '#fbfaf3';
  const body = merge([
    [ico(0.32, 1), M(0, 0.44, 0, 0, 0, 0, 1.12, 0.88, 0.84), W],
    [cone(0.15, 0.32, 5), M(0.34, 0.64, 0, 0, 0, 0.6), W],
    [cone(0.12, 0.26, 5), M(0.3, 0.66, 0.06, 0.3, 0, 0.9), '#f1eee4']
  ]);
  CHICK_STATIC = {
    body: mergeColored([[body, M()], [k.legs, M()], [k.head, M(-0.3, 0.74, 0)], [k.wing, M(0, 0.5, 0.27)], [k.wing, M(0, 0.5, -0.27)]]),
    scarf: merge([[new THREE.TorusGeometry(0.15, 0.05, 5, 10), M(-0.22, 0.6, 0, 0, Math.PI / 2, 0.5), '#fff'], [box(0.05, 0.16, 0.1), M(-0.27, 0.48, 0.08, 0, 0, 0.3), '#fff']])
  };
  body.dispose();
  return CHICK_STATIC;
}
function chickenBody(scarf) {
  const W = '#fbfaf3';
  return merge([
    [ico(0.32, 1), M(0, 0.44, 0, 0, 0, 0, 1.12, 0.88, 0.84), W],
    [cone(0.15, 0.32, 5), M(0.34, 0.64, 0, 0, 0, 0.6), W],
    [cone(0.12, 0.26, 5), M(0.3, 0.66, 0.06, 0.3, 0, 0.9), '#f1eee4'],
    [new THREE.TorusGeometry(0.15, 0.05, 5, 10), M(-0.22, 0.6, 0, 0, Math.PI / 2, 0.5), scarf],
    [box(0.05, 0.16, 0.1), M(-0.27, 0.48, 0.08, 0, 0, 0.3), scarf]
  ]);
}

// ayam menghadap -X (ke arah karakter yang datang)
export class Chicken {
  constructor(scarfColor) {
    const k = chickenKit();
    this.root = new THREE.Group();
    this.root.add(this.shadow = blobShadow(0.36));
    this.rig = new THREE.Group(); this.root.add(this.rig);
    this.body = new THREE.Mesh(chickenBody(scarfColor), MAT);
    this.legs = new THREE.Mesh(k.legs, MAT);
    this.head = new THREE.Group(); this.head.position.set(-0.3, 0.74, 0);
    this.head.add(new THREE.Mesh(k.head, MAT));
    this.wingL = new THREE.Group(); this.wingL.position.set(0, 0.5, 0.27);
    this.wingR = new THREE.Group(); this.wingR.position.set(0, 0.5, -0.27);
    this.wingL.add(new THREE.Mesh(k.wing, MAT)); this.wingR.add(new THREE.Mesh(k.wing, MAT));
    this.rig.add(this.body, this.legs, this.head, this.wingL, this.wingR);
    this.seed = Math.random() * 100;
    this.nextPeck = Math.random() * 3;
    this.peckT = -1;
    this.mode = 'idle'; // idle | nervous | held
  }
  setScarf(color) { this.body.geometry.dispose(); this.body.geometry = chickenBody(color); }
  dispose() { this.body.geometry.dispose(); }
  update(dt, t) {
    const s = this.seed;
    let flap = 0, bob = 0, peck = 0, jitter = 0;
    if (this.mode === 'held') {
      flap = 0.6 + Math.sin(t * 28 + s) * 0.6;
      bob = 0;
      this.legs.rotation.z = Math.sin(t * 20) * 0.3;
    } else {
      this.legs.rotation.z = 0;
      this.nextPeck -= dt;
      if (this.nextPeck <= 0 && this.peckT < 0) { this.peckT = 0; this.nextPeck = 1.5 + Math.random() * 3.5; }
      if (this.peckT >= 0) { this.peckT += dt; peck = Math.sin(Math.min(1, this.peckT / 0.45) * Math.PI) * 1.0; if (this.peckT > 0.45) this.peckT = -1; }
      bob = Math.abs(Math.sin(t * 3 + s)) * 0.02;
      if (this.mode === 'nervous') { jitter = Math.sin(t * 40 + s) * 0.05; flap = Math.max(0, Math.sin(t * 16 + s)) * 0.7; peck = 0; this.head.rotation.y = Math.sin(t * 9 + s) * 0.6; }
      else { flap = Math.max(0, Math.sin(t * 0.9 + s * 3) - 0.94) * 12; this.head.rotation.y = Math.sin(t * 0.7 + s) * 0.4; }
    }
    this.rig.position.y = bob;
    this.rig.position.z = jitter;
    this.head.rotation.z = peck;
    this.wingL.rotation.x = -flap; this.wingR.rotation.x = flap;
  }
}


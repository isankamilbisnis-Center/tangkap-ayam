// Model 3D low-poly: karakter orang (chibi, bisa dikreasikan) dan ayam. Desain orisinal.
// Tiap karakter cuma 6 mesh (badan, kepala, 2 lengan, 2 kaki) dengan warna per-vertex supaya 100 karakter tetap ringan.
import * as THREE from 'three';
import { LOOK } from './look.js';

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

// ---------------- karakter ----------------
let LEG_GEO = null;
function legGeo() {
  if (LEG_GEO) return LEG_GEO;
  LEG_GEO = merge([
    [box(0.21, 0.42, 0.21), M(0, -0.21, 0), PANTS],
    [box(0.19, 0.22, 0.19), M(0, -0.5, 0), PANTS],
    [box(0.32, 0.13, 0.22), M(0.05, -0.665, 0), SHOE]
  ]);
  return LEG_GEO;
}

function torsoGeo(look) {
  const shirt = LOOK.shirt.list[look.shirt], skin = LOOK.skin.list[look.skin];
  const parts = [
    [cyl(0.27, 0.3, 0.6, 8), M(0, 1.03, 0, 0, Math.PI / 8, 0, 0.72, 1, 1), shirt],
    [cyl(0.29, 0.29, 0.1, 8), M(0, 0.71, 0, 0, Math.PI / 8, 0, 0.72, 1, 1), PANTS],
    [cyl(0.1, 0.11, 0.1, 6), M(0, 1.36, 0), skin]
  ];
  const acc = LOOK.acc.list[look.acc];
  if (acc === 'Syal') {
    const sc = look.shirt === 2 ? '#ef476f' : '#ffd166';
    parts.push([new THREE.TorusGeometry(0.2, 0.075, 5, 10), M(0, 1.32, 0, Math.PI / 2, 0, 0, 1, 1, 1), sc]);
    parts.push([box(0.06, 0.32, 0.12), M(0.2, 1.14, 0.1, 0, 0, 0.15), sc]);
  } else if (acc === 'Ransel') {
    parts.push([box(0.24, 0.44, 0.44), M(-0.3, 1.05, 0), '#7a4b2a']);
    parts.push([box(0.1, 0.2, 0.36), M(-0.43, 0.97, 0), '#5c381f']);
    parts.push([box(0.4, 0.05, 0.06), M(0, 1.28, 0.15), '#5c381f']);
    parts.push([box(0.4, 0.05, 0.06), M(0, 1.28, -0.15), '#5c381f']);
  } else if (acc === 'Dasi kupu') {
    parts.push([cone(0.07, 0.14, 4), M(0.21, 1.27, 0.07, Math.PI / 2, 0, 0), '#d62828']);
    parts.push([cone(0.07, 0.14, 4), M(0.21, 1.27, -0.07, -Math.PI / 2, 0, 0), '#d62828']);
    parts.push([box(0.05, 0.06, 0.06), M(0.22, 1.27, 0), '#a4161a']);
  }
  return merge(parts);
}

function armGeo(look) {
  const shirt = LOOK.shirt.list[look.shirt], skin = LOOK.skin.list[look.skin];
  return merge([
    [box(0.17, 0.3, 0.17), M(0, -0.12, 0), shirt],
    [box(0.13, 0.26, 0.13), M(0, -0.38, 0), skin],
    [ico(0.085, 0), M(0, -0.56, 0), skin]
  ]);
}

// kepala: pusat kepala di y=0.36 dari leher, wajah menghadap +X
function headGeo(look) {
  const skin = LOOK.skin.list[look.skin], hc = LOOK.hairColor.list[look.hairColor], shirt = LOOK.shirt.list[look.shirt];
  const Y = 0.36;
  const parts = [
    [ico(0.36, 1), M(0, Y, 0, 0, 0, 0, 1, 0.95, 1), skin],
    [box(0.05, 0.1, 0.07), M(0.33, Y + 0.04, 0.12), EYE],
    [box(0.05, 0.1, 0.07), M(0.33, Y + 0.04, -0.12), EYE],
    [box(0.03, 0.025, 0.1), M(0.345, Y - 0.1, 0), '#8c2f2f'],
    [ico(0.05, 0), M(0.37, Y - 0.02, 0), darker(skin, 0.92)],
    [box(0.02, 0.05, 0.08), M(0.31, Y - 0.06, 0.2), '#f28b82'],
    [box(0.02, 0.05, 0.08), M(0.31, Y - 0.06, -0.2), '#f28b82'],
    [ico(0.07, 0), M(0, Y, 0.35), skin],   // telinga
    [ico(0.07, 0), M(0, Y, -0.35), skin]
  ];
  const hair = LOOK.hair.list[look.hair];
  const hairCap = (tilt = 0.55, r = 0.39) => parts.push([cap(r, Math.PI * 0.56), M(-0.02, Y + 0.02, 0, 0, 0, tilt), hc]);
  if (hair === 'Pendek') hairCap();
  else if (hair === 'Jabrik') {
    hairCap(0.5, 0.385);
    const spikes = [[0.1, 0.0], [0.0, 0.22], [0.0, -0.22], [-0.12, 0.1], [-0.12, -0.1], [-0.25, 0], [0.12, 0.17], [0.12, -0.17]];
    for (const [x, z] of spikes) parts.push([cone(0.1, 0.28, 4), M(x, Y + 0.36, z, z * 1.2, 0, -x * 1.4 + 0.25), hc]);
  } else if (hair === 'Panjang') {
    hairCap(0.45);
    parts.push([box(0.14, 0.62, 0.62), M(-0.26, Y - 0.12, 0), hc]);
    parts.push([box(0.32, 0.5, 0.08), M(-0.08, Y - 0.08, 0.33), hc]);
    parts.push([box(0.32, 0.5, 0.08), M(-0.08, Y - 0.08, -0.33), hc]);
  } else if (hair === 'Kuncir') {
    hairCap(0.55);
    parts.push([ico(0.16, 0), M(-0.38, Y + 0.18, 0), hc]);
    parts.push([cone(0.12, 0.34, 5), M(-0.46, Y - 0.06, 0, 0, 0, -0.5), hc]);
    parts.push([box(0.06, 0.08, 0.12), M(-0.33, Y + 0.22, 0), '#ff5d8f']);
  } else if (hair === 'Keriting') {
    const dirs = [[0, 1, 0], [-0.5, 0.8, 0.4], [-0.5, 0.8, -0.4], [0.3, 0.9, 0.35], [0.3, 0.9, -0.35], [-0.8, 0.4, 0], [-0.7, 0.3, 0.5], [-0.7, 0.3, -0.5], [-0.1, 0.6, 0.65], [-0.1, 0.6, -0.65], [0.45, 0.85, 0]];
    for (const d of dirs) { const v = new THREE.Vector3(...d).normalize().multiplyScalar(0.36); parts.push([ico(0.17, 0), M(v.x - 0.02, Y + v.y, v.z), hc]); }
  }
  const hat = LOOK.hat.list[look.hat];
  if (hat === 'Topi') {
    parts.push([cap(0.4, Math.PI * 0.5), M(-0.02, Y + 0.1, 0, 0, 0, 0.12), shirt]);
    parts.push([box(0.36, 0.04, 0.5), M(0.34, Y + 0.16, 0, 0, 0, -0.1), darker(shirt)]);
    parts.push([ico(0.05, 0), M(-0.02, Y + 0.5, 0), darker(shirt)]);
  } else if (hat === 'Kupluk') {
    parts.push([cap(0.41, Math.PI * 0.5), M(-0.02, Y + 0.08, 0, 0, 0, 0.18), darker(shirt, 0.85)]);
    parts.push([cyl(0.415, 0.415, 0.1, 10), M(-0.02, Y + 0.1, 0, 0, 0, 0.18), '#f4f1e8']);
    parts.push([ico(0.11, 0), M(-0.1, Y + 0.52, 0), '#f4f1e8']);
  } else if (hat === 'Caping') {
    parts.push([cone(0.74, 0.34, 10), M(0, Y + 0.46, 0), '#d9b86c']);
    parts.push([cyl(0.3, 0.32, 0.06, 10), M(0, Y + 0.3, 0), '#b8954a']);
  } else if (hat === 'Koboi') {
    parts.push([cyl(0.62, 0.62, 0.04, 12), M(0, Y + 0.28, 0), '#8b5a2b']);
    parts.push([cyl(0.27, 0.33, 0.3, 8), M(0, Y + 0.44, 0), '#8b5a2b']);
    parts.push([cyl(0.335, 0.335, 0.07, 8), M(0, Y + 0.33, 0), '#3b2414']);
  } else if (hat === 'Mahkota') {
    parts.push([cyl(0.25, 0.23, 0.15, 6), M(0, Y + 0.4, 0), '#ffcc33']);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      parts.push([cone(0.065, 0.16, 4), M(Math.cos(a) * 0.22, Y + 0.54, Math.sin(a) * 0.22), '#ffcc33']);
    }
    parts.push([ico(0.045, 0), M(0.24, Y + 0.41, 0), '#e63946']);
  }
  const acc = LOOK.acc.list[look.acc];
  if (acc === 'Kacamata' || acc === 'Kacamata hitam') {
    const frame = acc === 'Kacamata' ? '#4a3426' : '#111', lens = acc === 'Kacamata' ? '#cfe8ff' : '#1b1b25';
    for (const z of [0.13, -0.13]) {
      parts.push([box(0.03, 0.15, 0.17), M(0.355, Y + 0.04, z), frame]);
      parts.push([box(0.03, 0.11, 0.13), M(0.37, Y + 0.04, z), lens]);
      parts.push([box(0.26, 0.025, 0.025), M(0.22, Y + 0.08, z * 2.45), frame]);
    }
    parts.push([box(0.03, 0.025, 0.1), M(0.36, Y + 0.07, 0), frame]);
  }
  return merge(parts);
}

function blobShadow(r) {
  const g = new THREE.CircleGeometry(r, 16); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, SHADOW_MAT); m.position.y = 0.02; m.renderOrder = 1;
  return m;
}
const SHADOW_MAT = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22, depthWrite: false });

// karakter lengkap dengan rig sederhana
export class Character {
  constructor(look) {
    this.root = new THREE.Group();
    this.root.add(this.shadow = blobShadow(0.42));
    const rig = this.rig = new THREE.Group();
    this.root.add(rig);
    this.legL = new THREE.Group(); this.legL.position.set(0, 0.72, 0.13);
    this.legR = new THREE.Group(); this.legR.position.set(0, 0.72, -0.13);
    this.legL.add(new THREE.Mesh(legGeo(), MAT)); this.legR.add(new THREE.Mesh(legGeo(), MAT));
    this.armL = new THREE.Group(); this.armL.position.set(0, 1.3, 0.34);
    this.armR = new THREE.Group(); this.armR.position.set(0, 1.3, -0.34);
    this.head = new THREE.Group(); this.head.position.set(0, 1.36, 0);
    this.torso = new THREE.Mesh(undefined, MAT);
    this.armMeshL = new THREE.Mesh(undefined, MAT); this.armMeshR = new THREE.Mesh(undefined, MAT);
    this.headMesh = new THREE.Mesh(undefined, MAT);
    this.armL.add(this.armMeshL); this.armR.add(this.armMeshR); this.head.add(this.headMesh);
    rig.add(this.legL, this.legR, this.torso, this.armL, this.armR, this.head);
    this.seed = Math.random() * 100;
    this.setLook(look);
    this.pose = { lean: 0, bob: 0, legL: 0, legR: 0, armL: 0, armR: 0, armLx: 0, armRx: 0, headY: 0, headZ: 0, headX: 0, jump: 0 };
  }
  // mode sederhana: seluruh badan jadi 1 mesh (dipakai saat 40+ pemain tampil sekaligus supaya ringan)
  setSimple(on) {
    if (on && !this.statue) {
      this.statue = new THREE.Mesh(mergeColored([
        [this.torso.geometry, M()], [this.headMesh.geometry, M(0, 1.36, 0)],
        [this.armMeshL.geometry, M(0, 1.3, 0.34, 0.08)], [this.armMeshR.geometry, M(0, 1.3, -0.34, -0.08)],
        [legGeo(), M(0, 0.72, 0.13)], [legGeo(), M(0, 0.72, -0.13)]
      ]), MAT);
      this.rig.add(this.statue);
    }
    this.simple = on;
    if (this.statue) this.statue.visible = on;
    for (const o of [this.torso, this.armL, this.armR, this.head, this.legL, this.legR]) o.visible = !on;
  }
  setLook(look) {
    this.look = look;
    if (this.statue) { this.rig.remove(this.statue); this.statue.geometry.dispose(); this.statue = null; if (this.simple) setTimeout(() => this.setSimple(true)); }
    for (const m of [this.torso, this.armMeshL, this.armMeshR, this.headMesh]) if (m.geometry) m.geometry.dispose();
    this.torso.geometry = torsoGeo(look);
    const a = armGeo(look);
    this.armMeshL.geometry = a; this.armMeshR.geometry = a;
    this.headMesh.geometry = headGeo(look);
  }
  dispose() {
    this.torso.geometry.dispose(); this.armMeshL.geometry.dispose(); this.headMesh.geometry.dispose();
    if (this.statue) this.statue.geometry.dispose();
  }
  // terapkan pose (semua sudut dalam radian)
  apply() {
    const p = this.pose;
    this.rig.position.y = p.bob + p.jump;
    this.rig.rotation.z = p.lean;
    this.legL.rotation.z = p.legL; this.legR.rotation.z = p.legR;
    this.armL.rotation.z = p.armL; this.armR.rotation.z = p.armR;
    this.armL.rotation.x = -p.armLx; this.armR.rotation.x = p.armRx;
    this.head.rotation.set(p.headX, p.headY, p.headZ);
    this.shadow.scale.setScalar(1 - Math.min(0.5, p.jump * 0.5));
  }
}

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

// ---------------- animator karakter ----------------
const SPEED = { 1: 1.5, 2: 2.8, 3: 4.6 }; // langkah per detik untuk jalan / jogging / lari
export class Runner {
  constructor(look) {
    this.ch = new Character(look);
    this.disp = 0; this.target = 0; this.speed = 1.5; this.amp = 0.5;
    this.phase = 0; this.act = null; this.actT = 0; this.t = Math.random() * 10;
    this.holding = false;
    this.onStep = null;
  }
  get root() { return this.ch.root; }
  moveTo(target, steps) {
    if (target <= this.disp) { this.target = target; return; }
    this.target = target;
    this.speed = SPEED[Math.max(1, Math.min(3, steps || 1))];
    this.amp = steps >= 3 ? 1 : steps === 2 ? 0.75 : 0.5;
    if (this.act === 'stumble' || this.act === 'scratch') this.act = null;
  }
  snap(pos) { this.disp = this.target = pos; }
  play(act) { this.act = act; this.actT = 0; }
  update(dt) {
    this.t += dt;
    const p = this.ch.pose, t = this.t, s = this.ch.seed;
    Object.assign(p, { lean: 0, bob: 0, legL: 0, legR: 0, armL: 0, armR: 0, armLx: 0.08, armRx: 0.08, headY: 0, headZ: 0, headX: 0, jump: 0 });
    const moving = this.disp < this.target - 1e-3;
    if (moving) {
      const d = Math.min(this.target - this.disp, this.speed * dt);
      this.disp += d;
      const before = Math.floor(this.phase / Math.PI);
      this.phase += d * Math.PI;
      if (Math.floor(this.phase / Math.PI) !== before && this.onStep) this.onStep(this.amp);
      const sw = Math.sin(this.phase) * (0.45 + this.amp * 0.5);
      p.legL = sw; p.legR = -sw;
      p.armL = -sw * (0.7 + this.amp * 0.4); p.armR = sw * (0.7 + this.amp * 0.4);
      p.bob = Math.abs(Math.sin(this.phase)) * 0.07 * (0.5 + this.amp);
      p.lean = -0.08 - this.amp * 0.14;
      if (this.amp >= 1) { p.armL -= 0.2; p.armR -= 0.2; }
    } else {
      this.phase = 0;
      // diam: napas pelan + menoleh kanan kiri
      p.bob = Math.sin(t * 2.2 + s) * 0.012;
      p.headY = Math.sin(t * 0.5 + s) * 0.35 * (Math.sin(t * 0.23 + s * 2) > 0.3 ? 1 : 0.2);
      p.armL = Math.sin(t * 2.2 + s) * 0.04; p.armR = -p.armL;
    }
    if (this.act) {
      this.actT += dt;
      const a = this.actT;
      if (this.act === 'stumble') {
        // kesandung: jatuh ke depan, lalu bangun lagi
        const f = a < 0.25 ? a / 0.25 : a < 0.75 ? 1 : Math.max(0, 1 - (a - 0.75) / 0.65);
        p.lean = -1.15 * f; p.jump = Math.sin(Math.min(1, a / 0.3) * Math.PI) * 0.15;
        p.armL = p.armR = 2.4 * f; p.legL = 0.5 * f; p.legR = -0.7 * f;
        p.headX = Math.sin(a * 20) * 0.15 * f;
        if (a > 1.4) this.act = null;
      } else if (this.act === 'scratch') {
        // garuk kepala
        const f = a < 0.25 ? a / 0.25 : a < 1.7 ? 1 : Math.max(0, 1 - (a - 1.7) / 0.3);
        p.armRx = 0.08 + 2.55 * f; p.armR = 0.35 * f + Math.sin(a * 22) * 0.12 * f;
        p.headX = -0.2 * f; p.headZ = 0.08 * f;
        if (a > 2) this.act = null;
      } else if (this.act === 'dive') {
        // lompat menangkap ayam
        const f = Math.min(1, a / 0.55);
        p.jump = Math.sin(f * Math.PI) * 0.6; p.lean = -0.5 * Math.sin(f * Math.PI);
        p.armL = p.armR = 2.2; p.legL = -0.6; p.legR = 0.4;
        if (a > 0.6) { this.act = 'hold'; this.actT = 0; this.holding = true; }
      } else if (this.act === 'hold') {
        // angkat ayam di atas kepala sambil lompat-lompat
        p.armL = p.armR = Math.PI - 0.15; p.armLx = p.armRx = 0.25;
        const h = (a % 0.9) / 0.9;
        p.jump = h < 0.45 ? Math.sin(h / 0.45 * Math.PI) * 0.35 : 0;
        p.legL = p.legR = p.jump * 0.6;
        p.headX = Math.sin(a * 3) * 0.1;
      }
    }
    this.ch.apply();
  }
}

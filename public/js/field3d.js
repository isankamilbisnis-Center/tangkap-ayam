// Tampilan 3D layar host: lapangan peternakan, jalur per peserta, ayam di ujung, panggung juara.
import * as THREE from 'three';
import { MAT, merge, Runner, Chicken, chickenStaticGeos } from './character3d.js';
import { shirtColor } from './look.js';

const FRONT_LANES = 12;
const PODIUM = new THREE.Vector3(-90, 0, 0);
const MEDAL = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

const Mx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function labelSprite(text, color) {
  const fs = 34, pad = 14;
  const m = document.createElement('canvas').getContext('2d');
  m.font = `800 ${fs}px system-ui, sans-serif`;
  const w = Math.ceil(m.measureText(text).width) + pad * 2 + 22, h = 52;
  const tex = canvasTex(w, h, x => {
    x.fillStyle = 'rgba(20,24,40,.82)'; x.beginPath(); x.roundRect(0, 0, w, h, 14); x.fill();
    x.fillStyle = color; x.beginPath(); x.arc(pad + 6, h / 2, 9, 0, 7); x.fill();
    x.font = `800 ${fs}px system-ui, sans-serif`; x.fillStyle = '#fff'; x.textBaseline = 'middle';
    x.fillText(text, pad + 22, h / 2 + 2);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false, transparent: true }));
  s.userData.aspect = w / h; s.renderOrder = 10;
  return s;
}
const EMO = new Map();
function emojiMat(emoji, color) {
  const k = emoji + (color || '');
  if (EMO.has(k)) return EMO.get(k);
  const tex = canvasTex(128, 128, x => {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (color) { x.font = '900 84px system-ui, sans-serif'; x.lineWidth = 12; x.strokeStyle = '#123'; x.strokeText(emoji, 64, 68); x.fillStyle = color; x.fillText(emoji, 64, 68); }
    else { x.font = '90px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.fillText(emoji, 64, 72); }
  });
  const m = new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false, transparent: true });
  EMO.set(k, m);
  return m;
}
function textSprite3D(text, size, bg = '#7a4b2a') {
  const tex = canvasTex(128, 128, x => {
    x.fillStyle = bg; x.beginPath(); x.roundRect(8, 8, 112, 112, 18); x.fill();
    x.fillStyle = '#fff'; x.font = '900 64px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 64, 70);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(size, size, 1);
  return s;
}

// ---------------- dekorasi ----------------
function treeGeo(kind) {
  const trunk = '#7a5230';
  if (kind === 0) return merge([
    [new THREE.CylinderGeometry(0.22, 0.3, 1.6, 6), Mx(0, 0.8, 0), trunk],
    [new THREE.IcosahedronGeometry(1.3, 0), Mx(0, 2.4, 0), '#4f9d3a'],
    [new THREE.IcosahedronGeometry(0.95, 0), Mx(0.5, 3.1, 0.2), '#5db343']
  ]);
  if (kind === 1) return merge([
    [new THREE.CylinderGeometry(0.2, 0.26, 1.2, 6), Mx(0, 0.6, 0), trunk],
    [new THREE.ConeGeometry(1.2, 2.2, 7), Mx(0, 2.1, 0), '#2f7d3a'],
    [new THREE.ConeGeometry(0.9, 1.7, 7), Mx(0, 3.2, 0), '#3a8f43']
  ]);
  return merge([[new THREE.IcosahedronGeometry(0.7, 0), Mx(0, 0.45, 0, 0, 0, 0, 1.3, 0.8, 1), '#5fae47'], [new THREE.IcosahedronGeometry(0.5, 0), Mx(0.6, 0.35, 0.2), '#6cbd52']]);
}
function barnGeo() {
  const R = '#c0392b', W = '#f4efe6', D = '#7b241c';
  const roof = new THREE.Shape(); roof.moveTo(-4.2, 0); roof.lineTo(0, 3); roof.lineTo(4.2, 0); roof.lineTo(-4.2, 0);
  const roofG = new THREE.ExtrudeGeometry(roof, { depth: 9, bevelEnabled: false }); roofG.translate(0, 0, -4.5);
  return merge([
    [new THREE.BoxGeometry(7.6, 4.4, 8.6), Mx(0, 2.2, 0), R],
    [roofG, Mx(0, 4.4, 0, 0, 0, 0, 1, 1, 1), '#5b3a29'],
    [new THREE.BoxGeometry(0.12, 3, 3.4), Mx(-3.84, 1.5, 0), D],
    [new THREE.BoxGeometry(0.16, 0.25, 3.6), Mx(-3.88, 3.0, 0), W],
    [new THREE.BoxGeometry(0.16, 3.1, 0.22), Mx(-3.88, 1.5, 1.7), W],
    [new THREE.BoxGeometry(0.16, 3.1, 0.22), Mx(-3.88, 1.5, -1.7), W],
    [new THREE.BoxGeometry(0.16, 0.22, 4.6), Mx(-3.9, 1.5, 0, 0.72, 0, 0), W],
    [new THREE.BoxGeometry(0.16, 0.22, 4.6), Mx(-3.9, 1.5, 0, -0.72, 0, 0), W],
    [new THREE.BoxGeometry(0.14, 1, 1), Mx(-3.84, 5.1, 0), '#2b1d14'],
    [new THREE.BoxGeometry(0.18, 0.12, 1.2), Mx(-3.88, 5.6, 0), W]
  ]);
}
function fenceGeo(len, axis) {
  const parts = [], n = Math.max(2, Math.round(len / 2.2)), C = '#b07a45', C2 = '#9a6838';
  for (let i = 0; i <= n; i++) {
    const t = -len / 2 + len * i / n;
    parts.push([new THREE.BoxGeometry(0.16, 1.1, 0.16), axis === 'x' ? Mx(t, 0.55, 0) : Mx(0, 0.55, t), C2]);
  }
  for (const y of [0.45, 0.85]) parts.push([axis === 'x' ? new THREE.BoxGeometry(len, 0.12, 0.08) : new THREE.BoxGeometry(0.08, 0.12, len), Mx(0, y, 0), C]);
  return merge(parts);
}
function hayGeo() {
  return merge([[new THREE.CylinderGeometry(0.7, 0.7, 1.1, 10), Mx(0, 0.7, 0, Math.PI / 2), '#e8c35a'], [new THREE.CylinderGeometry(0.72, 0.72, 0.12, 10), Mx(0, 0.7, 0, Math.PI / 2), '#c9a03e']]);
}
let rnd = 1;
const rand = () => { rnd = (rnd * 16807) % 2147483647; return (rnd - 1) / 2147483646; };

export class Field3D {
  constructor(el) {
    this.el = el;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    el.appendChild(r.domElement);
    const sc = this.scene = new THREE.Scene();
    sc.background = new THREE.Color('#a9dcff');
    sc.fog = new THREE.Fog('#a9dcff', 140, 420);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.3, 1200);
    this.camPos = new THREE.Vector3(30, 60, 90); this.camLook = new THREE.Vector3(15, 0, 0);
    this.camera.position.copy(this.camPos);
    sc.add(new THREE.HemisphereLight('#ffffff', '#6a9c4c', 1.5));
    const sun = new THREE.DirectionalLight('#fff3d6', 1.6); sun.position.set(-30, 60, 40); sc.add(sun);

    // tanah rumput
    const g = new THREE.PlaneGeometry(900, 900, 60, 60); g.rotateX(-Math.PI / 2);
    const col = [], c = new THREE.Color();
    for (let i = 0; i < g.attributes.position.count; i++) { c.set('#8fd16a').offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.06); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(g, MAT));
    this.clouds = new THREE.Group(); sc.add(this.clouds);
    const cloudGeo = merge([[new THREE.IcosahedronGeometry(3, 0), Mx(0, 0, 0), '#fff'], [new THREE.IcosahedronGeometry(2.4, 0), Mx(3, -0.5, 0.5), '#fff'], [new THREE.IcosahedronGeometry(2.2, 0), Mx(-3, -0.6, -0.4), '#f4f8ff']]);
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(cloudGeo, MAT); m.position.set(-150 + rand() * 300, 40 + rand() * 25, -160 + rand() * 120); m.scale.setScalar(1 + rand()); this.clouds.add(m); }
    this.treeGeos = [treeGeo(0), treeGeo(1), treeGeo(2)];
    this.decor = null; this.field = null;
    this.buildPodium();
    this.fx = new FX(sc);

    this.players = new Map();
    this.dist = 30; this.mode = 'all'; this.slots = []; this.order = [];
    this.active = false; this.focus = null; this.view = 'field';
    this.onCamLabel = () => {};
    this.last = performance.now(); this.elapsed = 0;
    window.addEventListener('resize', () => this.resize());
    this.resize();
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    loop();
  }

  resize() {
    const w = this.el.clientWidth || window.innerWidth, h = this.el.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.viewOff) this.applyOffset();
  }

  // ---------- pemain ----------
  setup(players, dist) {
    for (const d of this.players.values()) this.removePlayer(d);
    this.players.clear();
    this.dist = dist;
    this.view = 'field'; this.focus = null; this.podiumList = null;
    this.podium.visible = false; this.fx.clearConfetti();
    players.forEach((p, i) => this.addPlayer(p, i));
    this.order = players.map(p => p.id);
    // ayam versi instanced (2 draw call untuk semua ayam) dipakai saat banyak jalur tampil
    if (this.chickInst) { this.scene.remove(this.chickInst, this.scarfInst); this.chickInst.dispose(); this.scarfInst.dispose(); }
    const cg = chickenStaticGeos(), n = Math.max(1, players.length);
    this.chickInst = new THREE.InstancedMesh(cg.body, MAT, n);
    this.scarfInst = new THREE.InstancedMesh(cg.scarf, MAT, n);
    const col = new THREE.Color();
    for (const d of this.players.values()) { col.set(d.color); this.scarfInst.setColorAt(d.join, col); }
    this.chickInst.frustumCulled = this.scarfInst.frustumCulled = false;
    this.scene.add(this.chickInst, this.scarfInst);
    this.setMode('all', true);
  }
  addPlayer(p, i) {
    const runner = new Runner(p.look);
    const color = shirtColor(p.look);
    const chicken = new Chicken(color);
    const label = labelSprite(p.name, color);
    label.position.y = 2.2; label.center.set(0.5, 0); runner.ch.root.add(label);
    const icon = new THREE.Sprite(emojiMat('🤔')); icon.position.y = 2.2; icon.center.set(0.5, -0.95); icon.visible = false; icon.renderOrder = 11; runner.ch.root.add(icon);
    const cIcon = new THREE.Sprite(emojiMat('❗')); cIcon.position.y = 1.35; cIcon.visible = false; cIcon.renderOrder = 11; chicken.root.add(cIcon);
    const d = { id: p.id, name: p.name, look: p.look, color, runner, chicken, label, icon, cIcon, pos: 0, place: 0, ans: 0, on: 1, score: 0, slot: -1, join: i, iconUntil: 0, iconKey: '', caught: false, held: false };
    runner.onStep = amp => { if (amp >= 0.75 && runner.root.visible) this.fx.dust(runner.root.position.x - 0.2, runner.root.position.z, 0.5 + amp * 0.4); };
    this.scene.add(runner.root, chicken.root);
    this.players.set(p.id, d);
  }
  removePlayer(d) {
    this.scene.remove(d.runner.root); d.chicken.root.parent?.remove(d.chicken.root);
    d.runner.ch.dispose(); d.chicken.dispose(); d.label.material.map.dispose(); d.label.material.dispose();
  }
  setIcon(d, key, ms, color) {
    d.iconKey = key; d.iconUntil = ms ? performance.now() + ms : Infinity;
    if (key) { d.icon.material = emojiMat(key, color); d.icon.visible = true; } else d.icon.visible = false;
  }

  // ---------- jalur / mode kamera ----------
  setMode(mode, force) {
    const n = this.players.size;
    if (mode === 'front' && n <= FRONT_LANES) mode = 'all';
    if (mode === this.mode && !force && this.field) return;
    this.mode = mode;
    this.lanes = mode === 'all' ? Math.max(1, n) : FRONT_LANES;
    this.laneW = mode === 'all' ? (n > 60 ? 1.15 : n > 40 ? 1.35 : n > 20 ? 1.6 : 1.9) : 1.9;
    this.slots = new Array(this.lanes).fill(null);
    // banyak pemain sekaligus: karakter 1 mesh, ayam instanced, tanpa bayangan
    this.useInst = mode === 'all' && n > 16;
    const simple = this.simpleMode = mode === 'all' && n > 36;
    for (const d of this.players.values()) { d.runner.ch.setSimple(simple); d.runner.ch.shadow.visible = !this.useInst; }
    if (this.chickInst) this.chickInst.visible = this.scarfInst.visible = this.useInst;
    for (const d of this.players.values()) d.slot = -1;
    if (mode === 'all') { for (const d of this.players.values()) { d.slot = d.join; this.slots[d.join] = d.id; } }
    else this.assignFront(true);
    this.buildField();
    this.placeAll(true);
  }
  laneZ(slot) { return ((this.lanes - 1) / 2 - slot) * this.laneW; }
  assignFront(initial) {
    const top = this.order.slice(0, FRONT_LANES);
    const want = new Set(top);
    for (let i = 0; i < this.slots.length; i++) {
      const id = this.slots[i];
      if (id != null && !want.has(id)) {
        const d = this.players.get(id);
        if (d) { if (!initial && d.runner.root.visible) this.fx.dust(d.runner.root.position.x, d.runner.root.position.z, 1.4); d.slot = -1; }
        this.slots[i] = null;
      }
    }
    for (const id of top) {
      const d = this.players.get(id);
      if (!d || d.slot >= 0) continue;
      const free = this.slots.indexOf(null);
      if (free < 0) break;
      this.slots[free] = id; d.slot = free;
      d.runner.snap(d.pos);
      if (!initial) { const z = this.laneZ(free); this.fx.dust(d.pos, z, 1.4); }
    }
  }
  placeAll() {
    for (const d of this.players.values()) {
      const vis = d.slot >= 0 && this.view === 'field';
      d.runner.root.visible = vis || (this.view === 'podium' && d.podium);
      if (!d.held) d.chicken.root.visible = vis && !this.useInst;
      if (!vis) continue;
      if (!d.held) d.chicken.root.position.set(this.dist + 1.05, 0.13, this.laneZ(d.slot));
    }
  }

  buildField() {
    if (this.field) { this.scene.remove(this.field); this.field.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); }
    const F = this.field = new THREE.Group(); this.scene.add(F);
    const n = this.lanes, w = this.laneW, D = this.dist, W = n * w;
    const parts = [];
    for (let i = 0; i < n; i++) {
      const z = this.laneZ(i);
      parts.push([new THREE.BoxGeometry(D + 3.2, 0.04, w * 0.8), Mx(D / 2 + 0.2, 0.02, z), i % 2 ? '#cf9f68' : '#c6955c']);
      parts.push([new THREE.CylinderGeometry(0.5, 0.56, 0.14, 9), Mx(D + 1.05, 0.07, z), '#e3bd5c']);
      parts.push([new THREE.CylinderGeometry(0.36, 0.36, 0.15, 9), Mx(D + 1.05, 0.08, z), '#c79b3c']);
    }
    for (let k = 5; k < D; k += 5) parts.push([new THREE.BoxGeometry(0.1, 0.05, W), Mx(k, 0.03, 0), '#efe2c4']);
    parts.push([new THREE.BoxGeometry(0.28, 0.06, W + 0.4), Mx(-0.35, 0.03, 0), '#ffffff']);
    parts.push([new THREE.BoxGeometry(0.28, 0.06, W + 0.4), Mx(D - 0.15, 0.03, 0), '#e63946']);
    F.add(new THREE.Mesh(merge(parts), MAT));
    // papan angka langkah di sisi dekat kamera
    const nearZ = W / 2 + 0.9;
    for (let k = 5; k < D; k += 5) {
      const post = new THREE.Mesh(merge([[new THREE.BoxGeometry(0.12, 1, 0.12), Mx(0, 0.5, 0), '#8b5a2b']]), MAT); post.position.set(k, 0, nearZ); F.add(post);
      const s = textSprite3D(String(k), 0.8); s.position.set(k, 1.3, nearZ); F.add(s);
    }
    const startS = textSprite3D('MULAI', 1.4, '#2a9d8f'); startS.scale.set(2.6, 0.9, 1); startS.position.set(-0.4, 1.4, nearZ + 0.4); F.add(startS);
    // pagar, kandang, jerami, pohon
    const farZ = -W / 2 - 1.2;
    const f1 = new THREE.Mesh(fenceGeo(D + 10, 'x'), MAT); f1.position.set(D / 2 + 1, 0, farZ); F.add(f1);
    const f2 = new THREE.Mesh(fenceGeo(W + 2.4, 'z'), MAT); f2.position.set(D + 3.2, 0, 0); F.add(f2);
    const bs = Math.min(1.7, Math.max(1, W / 18));
    const barn = new THREE.Mesh(barnGeo(), MAT); barn.position.set(D + 9 + 3 * bs, 0, -W * 0.15); barn.scale.setScalar(bs); F.add(barn);
    const hay = hayGeo();
    for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(hay, MAT); h.position.set(D + 5 + rand() * 3, 0, -W / 2 + rand() * W); h.rotation.y = rand() * 3; F.add(h); }
    const trees = [[], [], []];
    const R = Math.max(W, D) * 0.5 + 30;
    for (let i = 0; i < 140; i++) {
      const x = D / 2 - R * 1.6 + rand() * R * 3.2, z = -R * 1.4 + rand() * R * 2;
      if (x > -8 && x < D + 6 + 7 * bs && z > -W / 2 - 4 && z < W / 2 + 6) continue;
      if (z > W / 2 + 6 && Math.abs(x - D / 2) < R * 0.7) continue; // jangan halangi kamera
      trees[i % 3].push(Mx(x, 0, z, 0, rand() * 6, 0, 0.8 + rand() * 0.8, 0.8 + rand() * 0.8, 0.8 + rand() * 0.8));
    }
    trees.forEach((list, k) => {
      const im = new THREE.InstancedMesh(this.treeGeos[k], MAT, Math.max(1, list.length));
      this.treeGeos[k].userData.keep = true;
      list.forEach((m, i) => im.setMatrixAt(i, m)); im.count = list.length; F.add(im);
    });
    this.fieldW = W;
  }

  buildPodium() {
    const P = this.podium = new THREE.Group(); P.position.copy(PODIUM); P.visible = false; this.scene.add(P);
    const heights = [1.6, 1.25, 1.0, 0.75, 0.55], xs = [0, -2.3, 2.3, -4.6, 4.6], cols = ['#ffd166', '#cfd8e3', '#e3a06b', '#9bc4e2', '#b9e39b'];
    this.podiumSpots = [];
    const parts = [[new THREE.CylinderGeometry(9, 9.5, 0.4, 16), Mx(0, 0.2, 0), '#f4efe6'], [new THREE.BoxGeometry(16, 6, 0.3), Mx(0, 3, -3.2), '#2a9d8f'], [new THREE.BoxGeometry(16.4, 0.4, 0.5), Mx(0, 6.1, -3.2), '#ffd166']];
    heights.forEach((h, i) => {
      parts.push([new THREE.BoxGeometry(2.1, h, 2), Mx(xs[i], 0.4 + h / 2, 0), cols[i]]);
      const s = textSprite3D(String(i + 1), 0.9, '#264653'); s.position.set(xs[i], 0.4 + h / 2, 1.02); P.add(s);
      this.podiumSpots.push(new THREE.Vector3(xs[i], 0.4 + h, 0).add(PODIUM));
    });
    P.add(new THREE.Mesh(merge(parts), MAT));
    const title = textSprite3D('🐔', 1.6, '#e76f51'); title.position.set(0, 7.4, -3.2); P.add(title);
  }

  // ---------- data dari server ----------
  update(m, questionOpen) {
    this.order = m.c.map(r => r[0]);
    for (const e of m.ev || []) {
      const d = this.players.get(e.id); if (!d) continue;
      if (e.k === 'ok' || e.k === 'catch') { d.nextSteps = e.s; this.setIcon(d, '+' + e.s, 1500, e.s >= 3 ? '#ffd166' : '#8ef0a0'); }
      if (e.k === 'catch') { d.place = e.pl; d.label.material.map.dispose(); d.label.material.dispose(); const nl = labelSprite(`${MEDAL[e.pl - 1] || '#' + e.pl} ${d.name}`, d.color); d.label.material = nl.material; d.label.userData.aspect = nl.userData.aspect; if (d.slot >= 0) this.focus = { id: d.id, until: performance.now() + 3600 }; }
      if (e.k === 'no') { d.runner.play('stumble'); this.setIcon(d, '💫', 1600); }
      if (e.k === 'to') { d.runner.play('scratch'); this.setIcon(d, '❓', 2000); }
    }
    for (const [id, pos, score, place, on, ans] of m.c) {
      const d = this.players.get(id); if (!d) continue;
      d.score = score; d.on = on; d.ans = ans;
      if (place && !d.place) d.place = place;
      if (pos !== d.pos) {
        if (pos > d.pos) d.runner.moveTo(pos, d.nextSteps || pos - d.pos); else d.runner.snap(pos);
        d.pos = pos; d.nextSteps = 0;
        if (d.slot < 0) d.runner.snap(pos);
      }
    }
    this.questionOpen = questionOpen;
    if (this.mode === 'front') { this.assignFront(false); this.placeAll(); }
  }

  updateChickInst(t) {
    const m = this.tmpM || (this.tmpM = new THREE.Matrix4()), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
    for (const d of this.players.values()) {
      const show = this.view === 'field' && d.slot >= 0 && !d.held;
      if (show) {
        const nervous = d.pos >= this.dist - 5;
        const bob = Math.abs(Math.sin(t * (nervous ? 14 : 3) + d.join)) * (nervous ? 0.06 : 0.02);
        q.setFromAxisAngle(v.set(0, 1, 0), Math.sin(t * (nervous ? 9 : 0.7) + d.join) * (nervous ? 0.35 : 0.2));
        m.compose(v.set(this.dist + 1.05, 0.13 + bob, this.laneZ(d.slot)), q, sc.set(1, 1, 1));
      } else m.makeScale(0, 0, 0);
      this.chickInst.setMatrixAt(d.join, m); this.scarfInst.setMatrixAt(d.join, m);
    }
    this.chickInst.instanceMatrix.needsUpdate = true; this.scarfInst.instanceMatrix.needsUpdate = true;
  }

  showPodium(results) {
    this.view = 'podium'; this.podium.visible = true; this.focus = null;
    for (const d of this.players.values()) d.podium = false;
    // 5 besar naik panggung; yang sudah menangkap ayam mengangkat ayamnya
    const top = results.slice(0, 5);
    this.snapCam = true;
    top.forEach((r, i) => {
      const d = this.players.get(r.id); if (!d) return;
      d.podium = true;
      const spot = this.podiumSpots[i];
      d.runner.root.position.copy(spot);
      d.runner.root.rotation.y = -Math.PI / 2;
      d.runner.ch.setSimple(false); d.runner.ch.shadow.visible = true;
      d.runner.snap(0);
      if (r.place) this.attachChicken(d);
      d.runner.play('hold');
      d.icon.visible = false;
    });
    this.placeAll();
    this.fx.confetti(PODIUM);
    this.onCamLabel('Panggung juara');
  }

  attachChicken(d) {
    if (d.held) return;
    d.held = true;
    const c = d.chicken;
    d.runner.ch.rig.add(c.root);
    c.root.position.set(0.05, 2.18, 0); c.root.rotation.set(0, Math.PI, 0); c.root.scale.setScalar(0.9);
    c.mode = 'held'; c.root.visible = true; c.shadow.visible = false; d.cIcon.visible = false;
  }

  // ---------- tiap frame ----------
  frame() {
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now; this.elapsed += dt;
    const t = this.elapsed;
    if (!this.active) return;
    this.clouds.children.forEach((c, i) => { c.position.x += dt * (0.6 + (i % 3) * 0.2); if (c.position.x > 170) c.position.x = -170; });
    const view = this.view;
    for (const d of this.players.values()) {
      if (d.iconKey && now > d.iconUntil) this.setIcon(d, '');
      if (view === 'field') {
        if (d.slot < 0) { d.runner.snap(d.pos); continue; }
        // ikon berpikir saat soal berjalan
        if (this.questionOpen && !this.simpleMode && !d.place && !d.ans && !d.iconKey) d.icon.visible = true, d.icon.material = emojiMat('🤔');
        else if (!d.iconKey) d.icon.visible = false;
        const z = this.laneZ(d.slot);
        d.runner.update(dt);
        d.runner.root.position.set(d.runner.disp, 0, z);
        d.runner.root.rotation.y = 0;
        if (d.place && !d.caught && d.runner.disp >= this.dist - 0.02) {
          d.caught = true; d.runner.play('dive');
          setTimeout(() => { this.attachChicken(d); this.fx.feathers(this.dist + 1, 0.8, z); }, 380);
        }
        if (!d.held) {
          d.chicken.mode = d.pos >= this.dist - 5 ? 'nervous' : 'idle';
          d.cIcon.visible = d.chicken.mode === 'nervous';
        }
        if (d.chicken.root.visible) d.chicken.update(dt, t);
      } else if (d.podium) { d.runner.update(dt); d.chicken.update(dt, t); }
      // ukuran label menyesuaikan jumlah jalur
      const lh = view === 'podium' ? 0.042 : this.mode === 'all' && this.lanes > 30 ? 0.018 : this.mode === 'all' && this.lanes > 15 ? 0.024 : 0.03;
      d.label.scale.set(lh * d.label.userData.aspect, lh, 1);
      d.label.position.y = d.held ? 3.05 : 2.2;
      d.icon.scale.set(lh * 1.15, lh * 1.15, 1); d.icon.position.y = d.label.position.y;
      d.cIcon.scale.set(lh * 1.4, lh * 1.4, 1);
    }
    if (this.useInst && this.chickInst) this.updateChickInst(t);
    this.fx.update(dt);
    this.updateCamera(dt, now, t);
    this.renderer.render(this.scene, this.camera);
  }

  applyOffset() {
    const w = this.renderer.domElement.width, h = this.renderer.domElement.height;
    if (this.viewOff) this.camera.setViewOffset(w, h, w * 0.13, -h * 0.07, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }
  // cari jarak kamera terdekat yang masih memuat seluruh lapangan (plus label nama)
  fitDistance(center, dir, x0, D, W) {
    const cam = this.camera.clone();
    const pts = [];
    for (const x of [x0, D + 2.2]) for (const z of [-W / 2, W / 2]) for (const y of [0, 2.8]) pts.push(new THREE.Vector3(x, y, z));
    let lo = 3, hi = 600;
    const v = new THREE.Vector3();
    for (let i = 0; i < 22; i++) {
      const d = (lo + hi) / 2;
      cam.position.copy(dir).multiplyScalar(d).add(center); cam.lookAt(center); cam.updateMatrixWorld();
      const ok = pts.every(p => { v.copy(p).project(cam); return v.x > -0.95 && v.x < 0.47 && v.y > -0.93 && v.y < 0.72 && v.z < 1; });
      if (ok) hi = d; else lo = d;
    }
    return hi;
  }

  updateCamera(dt, now, t) {
    // di lapangan, gambar digeser ke kiri-bawah supaya tidak tertutup papan peringkat & kotak soal
    const off = this.view === 'podium' ? 0 : 1;
    if (off !== this.viewOff) { this.viewOff = off; this.applyOffset(); this.fitKey = null; }
    const pos = new THREE.Vector3(), look = new THREE.Vector3();
    let label;
    const D = this.dist, W = this.lanes * this.laneW;
    if (this.view === 'podium') {
      pos.set(PODIUM.x + Math.sin(t * 0.25) * 2.5, 4.2, 13.5); look.set(PODIUM.x, 2.4, 0); label = 'Panggung juara';
    } else if (this.focus && now < this.focus.until && this.players.get(this.focus.id)?.slot >= 0) {
      const d = this.players.get(this.focus.id), z = this.laneZ(d.slot);
      pos.set(D - 4.5, 3.4, z + 7.5); look.set(D + 0.2, 1.2, z);
      label = `${d.name} menangkap ayam!`;
    } else {
      this.focus = null;
      // mode terdepan: kamera mengikuti rombongan (dari pemain paling belakang yang tampil sampai ayam)
      let x0 = -1.5;
      if (this.mode === 'front') {
        let mn = D;
        for (const id of this.slots) { const d = id != null && this.players.get(id); if (d) mn = Math.min(mn, d.runner.disp); }
        x0 = Math.max(-1.5, Math.min(D - 12, Math.floor((mn - 2) / 4) * 4));
      }
      const center = new THREE.Vector3((x0 + D + 2.2) / 2, 0, 0);
      const dir = this.mode === 'all' ? new THREE.Vector3(0.12, 0.62, 1).normalize() : new THREE.Vector3(0.12, 0.42, 1).normalize();
      const key = `${this.mode}|${this.lanes}|${this.laneW}|${D}|${x0}|${this.camera.aspect.toFixed(3)}`;
      if (key !== this.fitKey) { this.fitKey = key; this.fitD = this.fitDistance(center, dir, x0, D, W); }
      pos.copy(dir).multiplyScalar(this.fitD).add(center);
      pos.x += Math.sin(t * 0.15) * 1.2;
      look.copy(center);
      label = this.mode === 'all' ? `Semua peserta (${this.players.size})` : `${FRONT_LANES} terdepan`;
    }
    const k = this.snapCam ? 1 : 1 - Math.exp(-dt * 2.2);
    this.snapCam = false;
    this.camPos.lerp(pos, k); this.camLook.lerp(look, k);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
    if (label !== this.lastLabel) { this.lastLabel = label; this.onCamLabel(label); }
  }
}

// ---------------- efek: debu, bulu, konfeti ----------------
class FX {
  constructor(scene) {
    this.scene = scene;
    const tex = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(240,225,195,1)'); g.addColorStop(1, 'rgba(240,225,195,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    this.puffs = [];
    for (let i = 0; i < 80; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s);
      this.puffs.push({ s, life: 0, max: 1, v: new THREE.Vector3(), size: 1 });
    }
    this.pi = 0;
    const fg = new THREE.PlaneGeometry(0.16, 0.3);
    this.feathersArr = [];
    const fm = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(fg, fm); m.visible = false; scene.add(m); this.feathersArr.push({ m, life: 0, v: new THREE.Vector3(), r: new THREE.Vector3() }); }
    this.fi = 0;
    // konfeti
    const N = this.cN = 400;
    this.conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 0.12), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N);
    this.conf.visible = false; scene.add(this.conf);
    const cols = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#8338ec', '#ff006e', '#ffffff'];
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) { c.set(cols[i % cols.length]); this.conf.setColorAt(i, c); }
    this.cdata = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: 0, r: new THREE.Vector3(), s: Math.random() * 6 }));
    this.dummy = new THREE.Object3D();
  }
  dust(x, z, size = 1) {
    for (let k = 0; k < 3; k++) {
      const p = this.puffs[this.pi++ % this.puffs.length];
      p.s.visible = true; p.life = 0; p.max = 0.6 + Math.random() * 0.4; p.size = size * (0.6 + Math.random() * 0.5);
      p.s.position.set(x + (Math.random() - 0.5) * 0.5, 0.2, z + (Math.random() - 0.5) * 0.6);
      p.v.set(-0.6 - Math.random(), 0.5 + Math.random() * 0.6, (Math.random() - 0.5));
    }
  }
  feathers(x, y, z) {
    for (let k = 0; k < 14; k++) {
      const f = this.feathersArr[this.fi++ % this.feathersArr.length];
      f.m.visible = true; f.life = 0; f.m.position.set(x, y + 0.6, z);
      f.v.set((Math.random() - 0.5) * 3, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 3);
      f.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    }
  }
  confetti(center) {
    this.conf.visible = true; this.confCenter = center.clone();
    for (const d of this.cdata) { d.p.set(center.x + (Math.random() - 0.5) * 18, 6 + Math.random() * 12, center.z + (Math.random() - 0.5) * 8); d.v = 1 + Math.random() * 1.5; d.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); }
  }
  clearConfetti() { this.conf.visible = false; }
  update(dt) {
    for (const p of this.puffs) {
      if (!p.s.visible) continue;
      p.life += dt; const f = p.life / p.max;
      if (f >= 1) { p.s.visible = false; continue; }
      p.s.position.addScaledVector(p.v, dt);
      const sz = p.size * (0.5 + f); p.s.scale.set(sz, sz, 1); p.s.material.opacity = 0.75 * (1 - f);
    }
    for (const f of this.feathersArr) {
      if (!f.m.visible) continue;
      f.life += dt; if (f.life > 2.2) { f.m.visible = false; continue; }
      f.v.y -= 4 * dt; f.v.multiplyScalar(0.97); if (f.v.y < -0.8) f.v.y = -0.8;
      f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += f.r.x * dt; f.m.rotation.y += f.r.y * dt;
    }
    if (this.conf.visible) {
      const c = this.confCenter;
      this.cdata.forEach((d, i) => {
        d.p.y -= d.v * dt; d.s += dt;
        d.p.x += Math.sin(d.s * 2 + i) * dt * 0.6;
        if (d.p.y < 0.3) { d.p.y = 10 + Math.random() * 6; d.p.x = c.x + (Math.random() - 0.5) * 18; }
        this.dummy.position.copy(d.p); this.dummy.rotation.set(d.r.x + d.s * 3, d.r.y + d.s * 2, d.r.z);
        this.dummy.updateMatrix(); this.conf.setMatrixAt(i, this.dummy.matrix);
      });
      this.conf.instanceMatrix.needsUpdate = true;
    }
  }
}

// Tampilan 3D layar host: arena lari antar kampung, pelari menuju ayamnya, kamera siaran, panggung juara.
import * as THREE from 'three';
import { MAT, merge, mergeColored, Chicken, chickenStaticGeos } from './character3d.js';
import { PersonRunner, preloadLooks, loadKit, HEIGHT, staticGeo, sharedMaterial } from './people3d.js';
import { shirtColor, modelId } from './look.js';

const FRONT_LANES = 8;                       // jalur yang tampil di kamera depan
const PODIUM = new THREE.Vector3(-120, 0, 0);
const MEDAL = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

const Mx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function labelSprite(text, color) {
  const fs = 34, pad = 14;
  const m = document.createElement('canvas').getContext('2d');
  m.font = `800 ${fs}px system-ui, sans-serif`;
  const w = Math.ceil(m.measureText(text).width) + pad * 2 + 22, h = 52;
  const tex = canvasTex(w, h, x => {
    x.fillStyle = 'rgba(40,26,12,.85)'; x.beginPath(); x.roundRect(0, 0, w, h, 14); x.fill();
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
    if (color) { x.font = '900 84px system-ui, sans-serif'; x.lineWidth = 12; x.strokeStyle = '#3b2414'; x.strokeText(emoji, 64, 68); x.fillStyle = color; x.fillText(emoji, 64, 68); }
    else { x.font = '90px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.fillText(emoji, 64, 72); }
  });
  const m = new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false, transparent: true });
  EMO.set(k, m);
  return m;
}
// papan/spanduk bertulisan
function bannerMat(text, bg = '#c0392b', fg = '#fff', w = 512, h = 128) {
  const tex = canvasTex(w, h, x => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, w, h * 0.14); x.fillRect(0, h * 0.86, w, h * 0.14);
    const cs = h * 0.14; // pinggiran kotak-kotak
    for (let i = 0; i * cs < w; i++) { x.fillStyle = i % 2 ? '#111' : '#fff'; x.fillRect(i * cs, 0, cs, cs * 0.6); x.fillRect(i * cs, h - cs * 0.6, cs, cs * 0.6); }
    x.font = `900 ${Math.round(h * 0.5)}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = h * 0.08; x.strokeStyle = 'rgba(0,0,0,.35)'; x.strokeText(text, w / 2, h / 2 + 3);
    x.fillStyle = fg; x.fillText(text, w / 2, h / 2 + 3);
  });
  return new THREE.MeshLambertMaterial({ map: tex });
}
function signSprite(text, size, bg = '#7a4b2a') {
  const tex = canvasTex(128, 128, x => {
    x.fillStyle = bg; x.beginPath(); x.roundRect(8, 8, 112, 112, 18); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = '900 64px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 64, 70);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(size, size, 1);
  return s;
}

// ---------------- geometri dekorasi ----------------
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
  if (kind === 2) return merge([ // pohon kelapa
    [new THREE.CylinderGeometry(0.14, 0.22, 3.6, 6), Mx(0.3, 1.8, 0, 0, 0, -0.15), '#9c7a4a'],
    ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.ConeGeometry(0.35, 2.2, 4), Mx(0.55 + Math.cos(i) * 0.9, 3.4, Math.sin(i) * 0.9, Math.sin(i) * 1.1, 0, -Math.cos(i) * 1.1 + 0.2), '#4caf50'])
  ]);
  return merge([ // semak berbunga
    [new THREE.IcosahedronGeometry(0.7, 0), Mx(0, 0.45, 0, 0, 0, 0, 1.3, 0.8, 1), '#5fae47'],
    [new THREE.IcosahedronGeometry(0.5, 0), Mx(0.6, 0.35, 0.2), '#6cbd52'],
    [new THREE.IcosahedronGeometry(0.16, 0), Mx(0.1, 0.95, 0.3), '#ff6fa3'],
    [new THREE.IcosahedronGeometry(0.15, 0), Mx(-0.4, 0.8, -0.2), '#ffd166'],
    [new THREE.IcosahedronGeometry(0.15, 0), Mx(0.7, 0.75, -0.1), '#ffffff']
  ]);
}
function houseGeo(wall, roof) {
  const r = new THREE.Shape(); r.moveTo(-2.1, 0); r.lineTo(0, 1.6); r.lineTo(2.1, 0); r.lineTo(-2.1, 0);
  const rg = new THREE.ExtrudeGeometry(r, { depth: 3.6, bevelEnabled: false }); rg.translate(0, 0, -1.8);
  return merge([
    [new THREE.BoxGeometry(3.6, 2.4, 3.2), Mx(0, 1.2, 0), wall],
    [rg, Mx(0, 2.4, 0), roof],
    [new THREE.BoxGeometry(0.8, 1.4, 0.08), Mx(0.6, 0.7, 1.62), '#6b4226'],
    [new THREE.BoxGeometry(0.7, 0.6, 0.08), Mx(-0.9, 1.4, 1.62), '#bfe3ff'],
    [new THREE.BoxGeometry(0.5, 0.9, 0.5), Mx(-1, 3.3, 0.4), '#8d6e63']
  ]);
}
function barnGeo() {
  const R = '#c0392b', W = '#f4efe6', D = '#7b241c';
  const roof = new THREE.Shape(); roof.moveTo(-4.2, 0); roof.lineTo(0, 3); roof.lineTo(4.2, 0); roof.lineTo(-4.2, 0);
  const roofG = new THREE.ExtrudeGeometry(roof, { depth: 9, bevelEnabled: false }); roofG.translate(0, 0, -4.5);
  return merge([
    [new THREE.BoxGeometry(7.6, 4.4, 8.6), Mx(0, 2.2, 0), R],
    [roofG, Mx(0, 4.4, 0), '#5b3a29'],
    [new THREE.BoxGeometry(0.12, 3, 3.4), Mx(-3.84, 1.5, 0), D],
    [new THREE.BoxGeometry(0.16, 0.25, 3.6), Mx(-3.88, 3.0, 0), W],
    [new THREE.BoxGeometry(0.16, 3.1, 0.22), Mx(-3.88, 1.5, 1.7), W],
    [new THREE.BoxGeometry(0.16, 3.1, 0.22), Mx(-3.88, 1.5, -1.7), W],
    [new THREE.BoxGeometry(0.16, 0.22, 4.6), Mx(-3.9, 1.5, 0, 0.72, 0, 0), W],
    [new THREE.BoxGeometry(0.16, 0.22, 4.6), Mx(-3.9, 1.5, 0, -0.72, 0, 0), W]
  ]);
}
function hayGeo() {
  return merge([[new THREE.CylinderGeometry(0.7, 0.7, 1.1, 10), Mx(0, 0.7, 0, Math.PI / 2), '#e8c35a'], [new THREE.CylinderGeometry(0.72, 0.72, 0.12, 10), Mx(0, 0.7, 0, Math.PI / 2), '#c9a03e']]);
}
// penonton: badan putih (diwarnai per orang) + kepala kulit
function fanGeos() {
  return {
    body: merge([[new THREE.BoxGeometry(0.62, 0.75, 0.42), Mx(0, 0.62, 0), '#ffffff'], [new THREE.BoxGeometry(0.16, 0.6, 0.16), Mx(0.4, 1.05, 0, 0, 0, -0.35), '#ffffff'], [new THREE.BoxGeometry(0.16, 0.6, 0.16), Mx(-0.4, 1.05, 0, 0, 0, 0.35), '#ffffff'], [new THREE.BoxGeometry(0.5, 0.3, 0.36), Mx(0, 0.15, 0), '#34405e']]),
    head: merge([[new THREE.BoxGeometry(0.56, 0.52, 0.52), Mx(0, 1.28, 0), '#ffffff'], [new THREE.BoxGeometry(0.6, 0.18, 0.56), Mx(0, 1.55, 0), '#2b1d14']])
  };
}
let rnd = 7;
const rand = () => { rnd = (rnd * 16807) % 2147483647; return (rnd - 1) / 2147483646; };
const SKIN = ['#f6d2ad', '#e7b48a', '#c98b5c', '#8d5a3b'];
const FAN = ['#e63946', '#f77f00', '#fcbf49', '#2a9d8f', '#06d6a0', '#118ab2', '#3a86ff', '#8338ec', '#ff006e', '#8ac926', '#ffffff'];

export class Field3D {
  constructor(el) {
    this.el = el;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    el.appendChild(r.domElement);
    const sc = this.scene = new THREE.Scene();
    sc.fog = new THREE.Fog('#cfe9ff', 70, 260);
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.3, 900);
    this.camPos = new THREE.Vector3(-20, 30, 50); this.camLook = new THREE.Vector3(15, 0, 0);
    // langit bergradasi
    const skyG = new THREE.SphereGeometry(600, 24, 12);
    const sc0 = new THREE.Color('#5aa9f0'), sc1 = new THREE.Color('#d9efff'), cols = [];
    const pa = skyG.attributes.position;
    for (let i = 0; i < pa.count; i++) { const t = Math.max(0, pa.getY(i) / 600); const c = sc1.clone().lerp(sc0, Math.pow(t, 0.6)); cols.push(c.r, c.g, c.b); }
    skyG.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    sc.add(new THREE.Mesh(skyG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    sc.add(this.hemi = new THREE.HemisphereLight('#e8f4ff', '#7aa35a', 1.45));
    const sun = this.sun = new THREE.DirectionalLight('#fff0d2', 2.1);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const sca = sun.shadow.camera; sca.left = -26; sca.right = 26; sca.top = 26; sca.bottom = -26; sca.near = 1; sca.far = 120;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    sc.add(sun, sun.target);
    // tanah rumput
    const g = new THREE.PlaneGeometry(1200, 1200, 40, 40); g.rotateX(-Math.PI / 2);
    const col = [], c = new THREE.Color();
    for (let i = 0; i < g.attributes.position.count; i++) { c.set('#8fd16a').offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.06); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const ground = new THREE.Mesh(g, MAT); ground.receiveShadow = true; sc.add(ground);
    // bukit di kejauhan
    const hills = [];
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2, R = 230 + rand() * 60;
      hills.push([new THREE.IcosahedronGeometry(1, 1), Mx(Math.cos(a) * R + 20, -8, Math.sin(a) * R, 0, rand() * 3, 0, 40 + rand() * 40, 22 + rand() * 30, 40 + rand() * 30), i % 3 ? '#79b65a' : '#5f9e4c']);
    }
    sc.add(new THREE.Mesh(merge(hills), MAT));
    this.clouds = new THREE.Group(); sc.add(this.clouds);
    const cloudGeo = merge([[new THREE.IcosahedronGeometry(3, 0), Mx(0, 0, 0), '#fff'], [new THREE.IcosahedronGeometry(2.4, 0), Mx(3, -0.5, 0.5), '#fff'], [new THREE.IcosahedronGeometry(2.2, 0), Mx(-3, -0.6, -0.4), '#f4f8ff']]);
    const cmat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false });
    for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(cloudGeo, cmat); m.position.set(-180 + rand() * 360, 38 + rand() * 30, -200 + rand() * 400); m.scale.setScalar(1 + rand() * 1.5); this.clouds.add(m); }
    this.treeGeos = [0, 1, 2, 3].map(treeGeo);
    this.treeGeos.forEach(t => t.userData.keep = true);
    this.fans = fanGeos(); this.fans.body.userData.keep = this.fans.head.userData.keep = true;
    this.field = null;
    this.buildPodium();
    this.fx = new FX(sc);

    this.players = new Map();
    this.dist = 30; this.mode = 'all'; this.slots = []; this.order = [];
    this.active = false; this.focus = null; this.view = 'field'; this.cheer = 0;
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
    this.fitKey = null;
  }

  // ---------- pemain ----------
  async setup(players, dist) {
    await preloadLooks(players.map(p => p.look));
    for (const d of this.players.values()) this.removePlayer(d);
    this.players.clear();
    this.dist = dist;
    this.view = 'field'; this.focus = null;
    this.podium.visible = false; this.fx.clearConfetti();
    for (let i = 0; i < players.length; i++) await this.addPlayer(players[i], i);
    this.order = players.map(p => p.id);
    if (this.chickInst) { this.scene.remove(this.chickInst, this.scarfInst); this.chickInst.dispose(); this.scarfInst.dispose(); }
    const cg = chickenStaticGeos(), n = Math.max(1, players.length);
    this.chickInst = new THREE.InstancedMesh(cg.body, MAT, n);
    this.scarfInst = new THREE.InstancedMesh(cg.scarf, MAT, n);
    const col = new THREE.Color();
    for (const d of this.players.values()) { col.set(d.color); this.scarfInst.setColorAt(d.join, col); }
    this.chickInst.frustumCulled = this.scarfInst.frustumCulled = false;
    this.scene.add(this.chickInst, this.scarfInst);
    // orang versi instanced: satu draw call per jenis karakter (dipakai saat puluhan pemain tampil kecil)
    if (this.peopleInst) for (const im of this.peopleInst.values()) { this.scene.remove(im); im.dispose(); }
    this.peopleInst = new Map();
    const byKit = new Map();
    for (const d of this.players.values()) { const k = d.runner.ch.kit; byKit.set(k, (byKit.get(k) || 0) + 1); }
    for (const [k, cnt] of byKit) { const im = new THREE.InstancedMesh(staticGeo(k), sharedMaterial(), cnt); im.frustumCulled = false; im.visible = false; this.scene.add(im); this.peopleInst.set(k, im); }
    this.setMode('all', true);
  }
  async addPlayer(p, i) {
    const kit = await loadKit(modelId(p.look));
    const runner = new PersonRunner(kit, p.look, i + 1);
    const color = shirtColor(p.look);
    const chicken = new Chicken(color);
    const label = labelSprite(p.name, color);
    label.position.y = HEIGHT + 0.35; label.center.set(0.5, 0); runner.root.add(label);
    const icon = new THREE.Sprite(emojiMat('🤔')); icon.position.y = HEIGHT + 0.35; icon.center.set(0.5, -0.95); icon.visible = false; icon.renderOrder = 11; runner.root.add(icon);
    const cIcon = new THREE.Sprite(emojiMat('❗')); cIcon.position.y = 1.35; cIcon.visible = false; cIcon.renderOrder = 11; chicken.root.add(cIcon);
    chicken.root.scale.setScalar(1.15);
    chicken.root.traverse(o => { if (o.isMesh && o !== chicken.shadow) o.castShadow = true; });
    const d = { id: p.id, name: p.name, look: p.look, color, runner, chicken, label, icon, cIcon, pos: 0, place: 0, ans: 0, on: 1, score: 0, slot: -1, join: i, iconUntil: 0, iconKey: '', caught: false, held: false };
    runner.onStep = amp => { if (runner.root.visible) this.fx.dust(runner.root.position.x - 0.3, runner.root.position.z, 0.45 + amp * 0.55); };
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
    if (mode === this.mode && !force && this.field) return;
    this.mode = mode;
    this.lanes = mode === 'all' ? Math.max(1, n) : Math.min(FRONT_LANES, Math.max(1, n));
    this.laneW = mode === 'all' ? (n > 60 ? 1.2 : n > 40 ? 1.45 : n > 20 ? 1.7 : 2.1) : 2.1;
    this.charScale = Math.min(1, this.laneW / 2);
    this.slots = new Array(this.lanes).fill(null);
    // banyak jalur: ayam digambar sekaligus (instanced) & bayangan bulat saja
    this.useInst = mode === 'all' && n > 16;
    this.realShadows = !(mode === 'all' && n > 16) && !this.noShadows;
    this.sun.castShadow = this.realShadows;
    const full = !(mode === 'all' && n > 40);
    for (const d of this.players.values()) { d.runner.ch.setShadows(this.realShadows); d.runner.ch.setDetail(full); d.runner.root.scale.setScalar(this.charScale); }
    if (this.chickInst) this.chickInst.visible = this.scarfInst.visible = this.useInst;
    this.setPeopleInst(mode === 'all' && n > 30);
    for (const d of this.players.values()) d.slot = -1;
    if (mode === 'all') { for (const d of this.players.values()) { d.slot = d.join; this.slots[d.join] = d.id; } }
    else this.assignFront(true);
    this.buildField();
    this.placeAll();
    this.fitKey = null;
    if (this.viewOff) this.applyOffset();
  }
  setPeopleInst(on) {
    this.instPeople = on;
    for (const d of this.players.values()) d.runner.ch.model.visible = !on;
    if (this.peopleInst) for (const im of this.peopleInst.values()) im.visible = on;
  }
  updatePeopleInst() {
    const idx = new Map();
    const zero = this.tmpZ || (this.tmpZ = new THREE.Matrix4().makeScale(0, 0, 0));
    for (const d of this.players.values()) {
      const k = d.runner.ch.kit, im = this.peopleInst.get(k); if (!im) continue;
      const i = idx.get(k) || 0; idx.set(k, i + 1);
      if (d.slot < 0 || !d.runner.root.visible) { im.setMatrixAt(i, zero); continue; }
      d.runner.root.updateMatrixWorld(true);
      im.setMatrixAt(i, d.runner.ch.model.matrixWorld);
    }
    for (const im of this.peopleInst.values()) im.instanceMatrix.needsUpdate = true;
  }
  laneZ(slot) { return ((this.lanes - 1) / 2 - slot) * this.laneW; }
  assignFront(initial) {
    const top = this.order.slice(0, this.lanes);
    const want = new Set(top);
    for (let i = 0; i < this.slots.length; i++) {
      const id = this.slots[i];
      if (id != null && !want.has(id)) {
        const d = this.players.get(id);
        if (d) { if (!initial && d.runner.root.visible) this.fx.dust(d.runner.root.position.x, d.runner.root.position.z, 1.6); d.slot = -1; }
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
      if (!initial) this.fx.dust(d.pos, this.laneZ(free), 1.6);
    }
  }
  placeAll() {
    for (const d of this.players.values()) {
      const vis = d.slot >= 0 && this.view === 'field';
      d.runner.root.visible = vis || (this.view === 'podium' && d.podium);
      if (!d.held) d.chicken.root.visible = vis && !this.useInst;
      if (!vis) continue;
      if (!d.held) { d.chicken.root.position.set(this.dist + 1.2, 0.13, this.laneZ(d.slot)); d.chicken.root.scale.setScalar(1.15 * this.charScale); }
    }
  }

  buildField() {
    if (this.field) {
      this.scene.remove(this.field);
      this.field.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material && o.material !== MAT) { o.material.map?.dispose(); o.material.dispose?.(); } });
    }
    const F = this.field = new THREE.Group(); this.scene.add(F);
    rnd = 7;
    const n = this.lanes, w = this.laneW, D = this.dist, W = n * w, hw = W / 2;
    const x0 = -9, x1 = D + 9, L = x1 - x0, xm = (x0 + x1) / 2;
    // --- lintasan: tanah, garis jalur, kerb merah-putih, garis start & finish kotak-kotak ---
    const road = [[new THREE.BoxGeometry(L, 0.06, W + 0.6), Mx(xm, 0.03, 0), '#cf9a5f']];
    for (let i = 1; i < n; i++) {
      const z = hw - i * w;
      for (let x = 0.5; x < D - 0.5; x += 1.6) road.push([new THREE.BoxGeometry(0.8, 0.02, 0.07), Mx(x + 0.4, 0.07, z), '#fff6e0']);
    }
    for (let x = x0; x < x1; x += 1) for (const s of [-1, 1]) road.push([new THREE.BoxGeometry(1, 0.12, 0.5), Mx(x + 0.5, 0.06, s * (hw + 0.55)), Math.floor(x) % 2 ? '#e63946' : '#ffffff']);
    const cq = 0.35;
    for (const [xl, rows] of [[-0.4, 2], [D - 0.25, 2]]) {
      for (let r = 0; r < rows; r++) for (let k = 0; k * cq < W; k++) road.push([new THREE.BoxGeometry(cq, 0.02, cq), Mx(xl + r * cq, 0.07, -hw + cq / 2 + k * cq), (r + k) % 2 ? '#111111' : '#ffffff']);
    }
    // sarang jerami di ujung tiap jalur
    for (let i = 0; i < n; i++) {
      const z = this.laneZ(i);
      road.push([new THREE.CylinderGeometry(0.62, 0.7, 0.16, 9), Mx(D + 1.2, 0.08, z), '#e3bd5c']);
      road.push([new THREE.CylinderGeometry(0.45, 0.45, 0.17, 9), Mx(D + 1.2, 0.09, z), '#c79b3c']);
    }
    const roadMesh = new THREE.Mesh(merge(road), MAT); roadMesh.receiveShadow = true; F.add(roadMesh);
    // --- pagar kayu & tiang ---
    const fence = [], post = '#8d5a2b', rail = '#b07a45';
    for (const s of [-1, 1]) {
      const z = s * (hw + 1.5);
      for (let x = x0; x <= x1; x += 2) fence.push([new THREE.BoxGeometry(0.16, 1.1, 0.16), Mx(x, 0.55, z), post]);
      for (const y of [0.45, 0.88]) fence.push([new THREE.BoxGeometry(L, 0.12, 0.08), Mx(xm, y, z), rail]);
    }
    // --- gapura MULAI & TANGKAP! ---
    const arch = (x, color) => {
      fence.push([new THREE.BoxGeometry(0.5, 6.9, 0.5), Mx(x, 3.45, hw + 1.1), color]);
      fence.push([new THREE.BoxGeometry(0.5, 6.9, 0.5), Mx(x, 3.45, -hw - 1.1), color]);
      fence.push([new THREE.BoxGeometry(0.7, 0.4, 0.7), Mx(x, 7.0, hw + 1.1), '#3b2414']);
      fence.push([new THREE.BoxGeometry(0.7, 0.4, 0.7), Mx(x, 7.0, -hw - 1.1), '#3b2414']);
    };
    arch(-0.6, '#7a4b2a'); arch(D + 3, '#7a4b2a');
    // --- tiang umbul-umbul ---
    const flagXs = [];
    for (let x = 4; x < D - 1; x += 6) flagXs.push(x);
    for (const x of flagXs) for (const s of [-1, 1]) fence.push([new THREE.CylinderGeometry(0.07, 0.09, 7.4, 6), Mx(x, 3.7, s * (hw + 1.2)), '#eeeeee']);
    const fenceMesh = new THREE.Mesh(merge(fence), MAT); fenceMesh.receiveShadow = true; F.add(fenceMesh);
    const bw = W + 2.8;
    for (const [x, text, bg] of [[-0.6, 'MULAI', '#2a9d8f'], [D + 3, '🐔 TANGKAP! 🐔', '#e63946']]) {
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, bw), new THREE.MeshLambertMaterial({ color: '#3b2414' }));
      back.position.set(x + 0.18, 6.3, 0); F.add(back);
      if (x < 0) this.startArch = [back];
      const face = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.2, 1.3), bannerMat(text, bg, '#fff', 1024, 128));
      face.rotation.y = -Math.PI / 2; face.position.set(x, 6.3, 0); F.add(face);
      if (x < 0) this.startArch.push(face);
    }
    // --- bendera segitiga warna-warni melintang di atas lintasan ---
    const flagGeo = new THREE.BufferGeometry();
    flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.22, 0, 0, 0.22, 0, -0.5, 0], 3));
    flagGeo.computeVertexNormals();
    const flagMats = [];
    for (const x of flagXs) {
      const span = 2 * (hw + 1.2);
      for (let z = -span / 2 + 0.3; z < span / 2; z += 0.55) { const t = z / (span / 2); flagMats.push([x, 7.2 - (1 - t * t) * 0.8, z]); }
    }
    const flags = new THREE.InstancedMesh(flagGeo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), Math.max(1, flagMats.length));
    flagMats.forEach(([x, y, z], i) => { flags.setMatrixAt(i, Mx(x, y, z)); flags.setColorAt(i, new THREE.Color(FAN[i % 9])); });
    flags.count = flagMats.length; F.add(flags);
    // tali umbul-umbul
    const ropes = [];
    for (const x of flagXs) { const span = 2 * (hw + 1.2); for (let k = 0; k < 12; k++) { const z0 = -span / 2 + span * k / 12, z1 = z0 + span / 12, t0 = z0 / (span / 2), t1 = z1 / (span / 2), y0 = 7.2 - (1 - t0 * t0) * 0.8, y1 = 7.2 - (1 - t1 * t1) * 0.8; const len = Math.hypot(z1 - z0, y1 - y0); ropes.push([new THREE.BoxGeometry(0.03, 0.03, len), Mx(x, (y0 + y1) / 2, (z0 + z1) / 2, -Math.atan2(y1 - y0, z1 - z0)), '#555555']); } }
    if (ropes.length) F.add(new THREE.Mesh(merge(ropes), MAT));
    // --- papan jarak di kedua sisi ---
    for (let k = 5; k < D; k += 5) for (const s of [-1, 1]) { const sg = signSprite(String(k), 0.75); sg.position.set(k, 1.7, s * (hw + 1.5)); F.add(sg); }
    // --- spanduk penyemangat di pagar ---
    const ads = [['SEMANGAT!', '#3a86ff'], ['AYO LARI!', '#ff006e'], ['JAWAB CEPAT!', '#f77f00'], ['KEJAR AYAMNYA!', '#2a9d8f'], ['HAYUK!', '#8338ec']];
    let ai = 0;
    for (let x = 1; x < D - 2; x += 7) for (const s of [-1, 1]) {
      const [t, bg] = ads[ai++ % ads.length];
      const p = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), bannerMat(t, bg, '#fff', 512, 128));
      p.position.set(x + 2, 0.68, s * (hw + 1.45)); p.rotation.y = s > 0 ? Math.PI : 0; F.add(p);
    }
    // --- penonton bersorak di kedua sisi ---
    const fanPos = [];
    for (const s of [-1, 1]) for (let row = 0; row < 3; row++) for (let x = x0 + 1; x < x1 - 1; x += 1.05 + rand() * 0.35) {
      if (rand() < 0.18) continue;
      fanPos.push({ x: x + rand() * 0.3, z: s * (hw + 2.5 + row * 1.15 + rand() * 0.3), y: row * 0.35, s, ph: rand() * 6, sp: 5 + rand() * 4 });
    }
    // panggung bertingkat untuk penonton
    const stands = [];
    for (const s of [-1, 1]) for (let row = 0; row < 3; row++) stands.push([new THREE.BoxGeometry(L - 2, row * 0.35 + 0.05, 1.1), Mx(xm, (row * 0.35 + 0.05) / 2, s * (hw + 2.5 + row * 1.15)), row % 2 ? '#d6c3a5' : '#c9b08a']);
    const standMesh = new THREE.Mesh(merge(stands), MAT); standMesh.receiveShadow = true; F.add(standMesh);
    const fb = new THREE.InstancedMesh(this.fans.body, MAT, fanPos.length), fh = new THREE.InstancedMesh(this.fans.head, MAT, fanPos.length);
    fanPos.forEach((f, i) => { fb.setColorAt(i, new THREE.Color(FAN[i % FAN.length])); fh.setColorAt(i, new THREE.Color(SKIN[i % 4])); });
    F.add(fb, fh);
    this.fanData = { pos: fanPos, body: fb, head: fh };
    if ((this.quality || 0) >= 3) fb.count = fh.count = Math.floor(fanPos.length / 2);
    // --- kampung: rumah, pohon kelapa, pohon, semak, jerami, kandang ---
    const houses = [], wallC = ['#f4e1c1', '#ffd6a5', '#cdeac0', '#bde0fe', '#ffc8dd'], roofC = ['#c0392b', '#d35400', '#8e44ad', '#2c3e50', '#a0522d'];
    for (const s of [-1, 1]) for (let x = x0 + 2; x < x1; x += 7 + rand() * 4) {
      const z = s * (hw + 8 + rand() * 6);
      houses.push([houseGeo(wallC[Math.floor(rand() * 5)], roofC[Math.floor(rand() * 5)]), Mx(x, 0, z, 0, s > 0 ? Math.PI : 0, 0, 1 + rand() * 0.3, 1 + rand() * 0.3, 1)]);
    }
    const bs = Math.min(1.8, Math.max(1, W / 14));
    houses.push([barnGeo(), Mx(D + 12 + 4 * bs, 0, 0, 0, 0, 0, bs, bs, bs)]);
    const houseMesh = new THREE.Mesh(mergeColored(houses), MAT); houseMesh.receiveShadow = true;
    houses.forEach(([g]) => g.dispose());
    F.add(houseMesh);
    const tlists = [[], [], [], []];
    const R = Math.max(W, D) + 70;
    for (let i = 0; i < 260; i++) {
      const x = xm - R + rand() * R * 2, z = (rand() - 0.5) * R * 2;
      if (Math.abs(z) < hw + 7 && x > x0 - 3 && x < x1 + 14) continue;
      const k = Math.abs(z) < hw + 18 ? (rand() < 0.4 ? 2 : 3) : Math.floor(rand() * 3);
      tlists[k].push(Mx(x, 0, z, 0, rand() * 6, 0, 0.8 + rand() * 0.7, 0.8 + rand() * 0.7, 0.8 + rand() * 0.7));
    }
    for (let x = x0; x < x1; x += 2.6) for (const s of [-1, 1]) if (rand() < 0.7) tlists[3].push(Mx(x + rand(), 0, s * (hw + 6 + rand() * 1.5), 0, rand() * 6, 0, 0.8, 0.8, 0.8));
    tlists.forEach((list, k) => {
      const im = new THREE.InstancedMesh(this.treeGeos[k], MAT, Math.max(1, list.length));
      list.forEach((m, i) => im.setMatrixAt(i, m)); im.count = list.length; F.add(im);
    });
    const hay = hayGeo(), hp = [];
    for (let i = 0; i < 6; i++) hp.push([hay, Mx(D + 5 + rand() * 4, 0, (rand() - 0.5) * W, 0, rand() * 3, 0)]);
    const hayMesh = new THREE.Mesh(mergeColored(hp), MAT); F.add(hayMesh);
    hay.dispose();
    this.fieldW = W;
  }

  buildPodium() {
    const P = this.podium = new THREE.Group(); P.position.copy(PODIUM); P.visible = false; this.scene.add(P);
    const heights = [1.6, 1.25, 1.0, 0.75, 0.55], xs = [0, -2.5, 2.5, -5, 5], cols = ['#ffd166', '#cfd8e3', '#e3a06b', '#9bc4e2', '#b9e39b'];
    this.podiumSpots = [];
    const parts = [[new THREE.CylinderGeometry(10, 10.5, 0.4, 16), Mx(0, 0.2, 0), '#f4efe6'], [new THREE.BoxGeometry(17, 6.5, 0.3), Mx(0, 3.2, -3.2), '#2a9d8f'], [new THREE.BoxGeometry(17.4, 0.4, 0.5), Mx(0, 6.5, -3.2), '#ffd166']];
    heights.forEach((h, i) => {
      parts.push([new THREE.BoxGeometry(2.3, h, 2.1), Mx(xs[i], 0.4 + h / 2, 0), cols[i]]);
      const s = signSprite(String(i + 1), 0.9, '#264653'); s.position.set(xs[i], 0.4 + h / 2, 1.08); P.add(s);
      this.podiumSpots.push(new THREE.Vector3(xs[i], 0.4 + h, 0).add(PODIUM));
    });
    const pm = new THREE.Mesh(merge(parts), MAT); pm.receiveShadow = true; P.add(pm);
    const title = signSprite('🐔', 1.6, '#e76f51'); title.position.set(0, 7.6, -3); P.add(title);
  }

  // ---------- data dari server ----------
  update(m, questionOpen) {
    this.order = m.c.map(r => r[0]);
    for (const e of m.ev || []) {
      const d = this.players.get(e.id); if (!d) continue;
      if (e.k === 'ok' || e.k === 'catch') { d.nextSteps = e.s; this.setIcon(d, '+' + e.s, 1600, e.s >= 5 ? '#ff8c42' : e.s >= 3 ? '#ffd166' : '#8ef0a0'); }
      if (e.b) { this.cheer = Math.max(this.cheer, 1.5); if (d.slot >= 0) this.fx.dust(d.runner.disp + 0.5, this.laneZ(d.slot), 2.2); }
      if (e.k === 'catch') {
        this.setPlace(d, e.pl);
        if (d.slot >= 0) this.focus = { id: d.id, until: performance.now() + 4200 };
        this.cheer = 3;
      }
      if (e.k === 'no') { d.nextSteps = e.s; this.setIcon(d, '😅', 1600); }
      if (e.k === 'to') { d.runner.play('scratch'); this.setIcon(d, '❓', 2000); }
    }
    for (const [id, pos, score, place, on, ans] of m.c) {
      const d = this.players.get(id); if (!d) continue;
      d.score = score; d.on = on; d.ans = ans;
      if (place && !d.place) this.setPlace(d, place);
      if (pos !== d.pos) {
        if (pos > d.pos) d.runner.moveTo(Math.min(pos, this.dist - 0.6), d.nextSteps || pos - d.pos); else d.runner.snap(pos);
        d.pos = pos; d.nextSteps = 0;
        if (d.slot < 0) d.runner.snap(Math.min(pos, this.dist - 0.6));
      }
    }
    this.questionOpen = questionOpen;
    if (this.mode === 'front') { this.assignFront(false); this.placeAll(); }
  }

  setPlace(d, pl) {
    if (d.place === pl && d.medal) return;
    d.place = pl; d.medal = true;
    d.label.material.map.dispose(); d.label.material.dispose();
    const nl = labelSprite(`${MEDAL[pl - 1] || '#' + pl} ${d.name}`, d.color); d.label.material = nl.material; d.label.userData.aspect = nl.userData.aspect;
  }

  showPodium(results) {
    this.view = 'podium'; this.podium.visible = true; this.focus = null; this.snapCam = true;
    this.setPeopleInst(false);
    this.sun.castShadow = !this.noShadows;
    for (const d of this.players.values()) d.podium = false;
    results.slice(0, 5).forEach((r, i) => {
      const d = this.players.get(r.id); if (!d) return;
      d.podium = true;
      d.runner.root.position.copy(this.podiumSpots[i]);
      d.runner.root.rotation.y = 0; d.runner.root.scale.setScalar(1);
      d.runner.facing = d.runner.wantFacing = 0;
      d.runner.ch.setShadows(!this.noShadows); d.runner.ch.setDetail(true);
      d.runner.snap(0);
      if (r.place) { this.setPlace(d, r.place); this.attachChicken(d); d.runner.play('hold'); }
      else d.runner.ch.play('emote-yes');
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
    c.root.position.set(0, 0.42, 0.78); c.root.rotation.set(0, Math.PI / 2, 0); c.root.scale.setScalar(0.8);
    c.mode = 'held'; c.root.visible = true; c.shadow.visible = false; d.cIcon.visible = false;
  }

  // ---------- tiap frame ----------
  frame() {
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now; this.elapsed += dt;
    const t = this.elapsed;
    if (!this.active) return;
    this.autoQuality(dt, now);
    this.clouds.children.forEach((c, i) => { c.position.x += dt * (0.8 + (i % 3) * 0.3); if (c.position.x > 200) c.position.x = -200; });
    const view = this.view;
    for (const d of this.players.values()) {
      if (d.iconKey && now > d.iconUntil) this.setIcon(d, '');
      if (view === 'field') {
        if (d.slot < 0) { d.runner.snap(Math.min(d.pos, this.dist - 0.6)); continue; }
        if (this.questionOpen && !d.place && !d.ans && !d.iconKey && this.mode === 'front') d.icon.visible = true, d.icon.material = emojiMat('🤔');
        else if (!d.iconKey) d.icon.visible = false;
        const z = this.laneZ(d.slot);
        d.runner.update(dt);
        d.runner.root.position.set(d.runner.disp, 0, z);
        d.runner.root.rotation.y = Math.PI / 2;   // model menghadap +Z, lintasan ke +X
        // pelari yang terlalu dekat ke kamera depan disembunyikan supaya tidak menutupi layar
        d.runner.root.visible = !(this.mode === 'front' && d.runner.disp < this.camPos.x + 3.2);
        if (d.place && !d.caught && d.runner.disp >= this.dist - 0.62) {
          d.caught = true; d.runner.play('dive');
          setTimeout(() => { this.attachChicken(d); d.runner.wantFacing = Math.PI; this.fx.feathers(this.dist + 1, 0.8, z); }, 420);
        }
        if (!d.held) {
          d.chicken.mode = d.pos >= this.dist - 5 ? 'nervous' : 'idle';
          d.cIcon.visible = d.chicken.mode === 'nervous' && !this.useInst;
        }
        if (d.chicken.root.visible) d.chicken.update(dt, t);
      } else if (d.podium) { d.runner.update(dt); d.chicken.update(dt, t); }
      const lh = view === 'podium' ? 0.04 : this.mode === 'all' && this.lanes > 30 ? 0.017 : this.mode === 'all' && this.lanes > 15 ? 0.022 : 0.028;
      d.label.scale.set(lh * d.label.userData.aspect, lh, 1);
      d.label.position.y = HEIGHT + 0.35;
      d.icon.scale.set(lh * 1.15, lh * 1.15, 1); d.icon.position.y = d.label.position.y;
      d.cIcon.scale.set(lh * 1.4, lh * 1.4, 1);
    }
    if (this.useInst && this.chickInst) this.updateChickInst(t);
    if (this.instPeople && this.view === 'field') this.updatePeopleInst();
    this.updateFans(dt, t);
    this.fx.update(dt);
    this.updateCamera(dt, now, t);
    this.renderer.render(this.scene, this.camera);
  }

  // kualitas otomatis: kalau frame rata-rata lambat (>22 ms) selama 3 detik, turunkan kualitas bertahap
  autoQuality(dt, now) {
    if (document.hidden || dt <= 0 || dt >= 0.1) return;
    this.qAvg = this.qAvg == null ? dt : this.qAvg * 0.95 + dt * 0.05;
    if (!this.qSince) this.qSince = now;
    if (this.qAvg < 0.022) { this.qSince = now; return; }
    if (now - this.qSince < 3000 || (this.quality || 0) >= 3) return;
    this.quality = (this.quality || 0) + 1; this.qSince = now; this.qAvg = 0.016;
    if (this.quality === 1) { this.noShadows = true; this.sun.castShadow = false; for (const d of this.players.values()) d.runner.ch.setShadows(false); }
    if (this.quality === 2) { this.renderer.setPixelRatio(1); this.resize(); }
    if (this.quality === 3 && this.fanData) { this.fanData.body.count = this.fanData.head.count = Math.floor(this.fanData.pos.length / 2); }
    console.info('Kualitas grafis diturunkan ke level', this.quality);
  }

  updateFans(dt, t) {
    const f = this.fanData; if (!f || this.view !== 'field') return;
    this.cheer = Math.max(0, this.cheer - dt);
    const amp = 0.12 + Math.min(1, this.cheer) * 0.35;
    const m = this.tmpF || (this.tmpF = new THREE.Matrix4()), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    f.pos.forEach((p, i) => {
      const hop = Math.max(0, Math.sin(t * p.sp + p.ph)) * amp;
      q.setFromAxisAngle(up, (p.s > 0 ? Math.PI : 0) + Math.sin(t * 0.7 + p.ph) * 0.3);
      m.compose(v.set(p.x, p.y + hop, p.z), q, s);
      f.body.setMatrixAt(i, m); f.head.setMatrixAt(i, m);
    });
    f.body.instanceMatrix.needsUpdate = true; f.head.instanceMatrix.needsUpdate = true;
  }

  updateChickInst(t) {
    const m = this.tmpM || (this.tmpM = new THREE.Matrix4()), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
    for (const d of this.players.values()) {
      const show = this.view === 'field' && d.slot >= 0 && !d.held;
      if (show) {
        const nervous = d.pos >= this.dist - 5;
        const bob = Math.abs(Math.sin(t * (nervous ? 14 : 3) + d.join)) * (nervous ? 0.06 : 0.02);
        q.setFromAxisAngle(v.set(0, 1, 0), Math.sin(t * (nervous ? 9 : 0.7) + d.join) * (nervous ? 0.35 : 0.2));
        m.compose(v.set(this.dist + 1.2, 0.13 + bob, this.laneZ(d.slot)), q, sc.setScalar(1.15 * this.charScale));
      } else m.makeScale(0, 0, 0);
      this.chickInst.setMatrixAt(d.join, m); this.scarfInst.setMatrixAt(d.join, m);
    }
    this.chickInst.instanceMatrix.needsUpdate = true; this.scarfInst.instanceMatrix.needsUpdate = true;
  }

  // cari jarak kamera terdekat yang masih memuat seluruh lapangan
  fitDistance(center, dir, x0, D, W) {
    const cam = this.camera.clone();
    const pts = [];
    for (const x of [x0, D + 2.2]) for (const z of [-W / 2, W / 2]) for (const y of [0, 2.6]) pts.push(new THREE.Vector3(x, y, z));
    let lo = 3, hi = 700;
    const v = new THREE.Vector3();
    for (let i = 0; i < 22; i++) {
      const d = (lo + hi) / 2;
      cam.position.copy(dir).multiplyScalar(d).add(center); cam.lookAt(center); cam.updateMatrixWorld();
      const ok = pts.every(p => { v.copy(p).project(cam); return v.x > -0.92 && v.x < 0.5 && v.y > -0.92 && v.y < 0.62 && v.z < 1; });
      if (ok) hi = d; else lo = d;
    }
    return hi;
  }

  applyOffset() {
    const w = this.renderer.domElement.width, h = this.renderer.domElement.height;
    if (this.viewOff) this.camera.setViewOffset(w, h, w * 0.1, -h * (this.mode === 'front' ? 0.13 : 0.04), w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  updateCamera(dt, now, t) {
    const off = this.view === 'podium' ? 0 : 1;
    if (off !== this.viewOff) { this.viewOff = off; this.applyOffset(); this.fitKey = null; }
    const pos = new THREE.Vector3(), look = new THREE.Vector3();
    let label;
    const D = this.dist, W = this.lanes * this.laneW;
    let shadowAt = null;
    if (this.view === 'podium') {
      pos.set(PODIUM.x + Math.sin(t * 0.25) * 2.5, 4.4, 14.5); look.set(PODIUM.x, 2.5, 0); label = 'Panggung juara';
      shadowAt = PODIUM;
    } else if (this.focus && now < this.focus.until && this.players.get(this.focus.id)?.slot >= 0) {
      // sorotan: kamera di depan pelari yang menangkap ayam (dia berbalik menghadap kamera)
      const d = this.players.get(this.focus.id), z = this.laneZ(d.slot);
      pos.set(D - 7.5, 3.1, z + 3.4); look.set(D - 0.6, 1.3, z);
      label = `${d.name} menangkap ayam!`;
      shadowAt = new THREE.Vector3(D, 0, z);
    } else if (this.mode === 'front') {
      // kamera siaran: di belakang rombongan terdepan, menghadap ke ayam
      this.focus = null;
      let mn = D, mx = 0;
      for (const id of this.slots) { const d = id != null && this.players.get(id); if (d) { mn = Math.min(mn, d.runner.disp); mx = Math.max(mx, d.runner.disp); } }
      const anchor = Math.min(D - 7, Math.max(mn, mx - 9));
      const back = 8.5 + W * 0.18;
      pos.set(anchor - back, 3.4 + W * 0.12, Math.sin(t * 0.18) * W * 0.06);
      look.set(anchor + 12, 0.9, 0);
      label = `${this.lanes} terdepan`;
      shadowAt = new THREE.Vector3(anchor + 6, 0, 0);
    } else {
      this.focus = null;
      const center = new THREE.Vector3(D / 2 + 0.5, 0, 0);
      const dir = new THREE.Vector3(-0.35, 0.62, 1).normalize();
      const key = `${this.lanes}|${this.laneW}|${D}|${this.camera.aspect.toFixed(3)}`;
      if (key !== this.fitKey) { this.fitKey = key; this.fitD = this.fitDistance(center, dir, -1.5, D, W); }
      pos.copy(dir).multiplyScalar(this.fitD).add(center);
      pos.x += Math.sin(t * 0.15) * 1.2;
      look.copy(center);
      label = `Semua peserta (${this.players.size})`;
      shadowAt = center;
    }
    const k = this.snapCam ? 1 : 1 - Math.exp(-dt * 2.4);
    this.snapCam = false;
    this.camPos.lerp(pos, k); this.camLook.lerp(look, k);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
    // spanduk MULAI disembunyikan kalau kamera berada di belakangnya (supaya tidak menutupi pandangan)
    if (this.startArch) for (const o of this.startArch) o.visible = !(this.view === 'field' && this.mode === 'front' && this.camPos.x < 0.5);
    // matahari & area bayangan mengikuti kamera
    if (shadowAt) {
      const big = this.view === 'field' && this.mode === 'all';
      const ext = big ? Math.max(26, W * 0.6 + D * 0.5) : 24;
      const sca = this.sun.shadow.camera;
      if (sca.right !== ext) { sca.left = -ext; sca.right = ext; sca.top = ext; sca.bottom = -ext; sca.updateProjectionMatrix(); }
      this.sun.position.set(shadowAt.x - 18, 40, shadowAt.z + 22);
      this.sun.target.position.copy(shadowAt);
    }
    if (label !== this.lastLabel) { this.lastLabel = label; this.onCamLabel(label); }
  }
}

// ---------------- efek: debu, bulu, konfeti ----------------
class FX {
  constructor(scene) {
    this.scene = scene;
    const tex = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(236,214,175,1)'); g.addColorStop(1, 'rgba(236,214,175,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    this.puffs = [];
    for (let i = 0; i < 140; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s);
      this.puffs.push({ s, life: 0, max: 1, v: new THREE.Vector3(), size: 1 });
    }
    this.pi = 0;
    const fg = new THREE.PlaneGeometry(0.16, 0.3);
    this.feathersArr = [];
    const fm = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(fg, fm); m.visible = false; scene.add(m); this.feathersArr.push({ m, life: 0, v: new THREE.Vector3(), r: new THREE.Vector3() }); }
    this.fi = 0;
    const N = 400;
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
      p.s.visible = true; p.life = 0; p.max = 0.55 + Math.random() * 0.45; p.size = size * (0.7 + Math.random() * 0.6);
      p.s.position.set(x + (Math.random() - 0.5) * 0.5, 0.25, z + (Math.random() - 0.5) * 0.7);
      p.v.set(-0.8 - Math.random(), 0.5 + Math.random() * 0.6, (Math.random() - 0.5));
    }
  }
  feathers(x, y, z) {
    for (let k = 0; k < 16; k++) {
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
      const sz = p.size * (0.5 + f); p.s.scale.set(sz, sz, 1); p.s.material.opacity = 0.8 * (1 - f);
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

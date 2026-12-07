// Tampilan 3D kecil di HP peserta: hanya karakter dia sendiri + ayamnya di ujung jalur.
// Sengaja ringan: tanpa penonton, tanpa bayangan asli, tanpa pemain lain.
import * as THREE from 'three';
import { MAT, merge, Chicken } from './character3d.js';
import { loadKit, PersonRunner, HEIGHT } from './people3d.js';
import { shirtColor, modelId } from './look.js';

const Mx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));

function signSprite(text) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#7a4b2a'; x.beginPath(); x.roundRect(4, 4, 56, 56, 10); x.fill();
  x.fillStyle = '#fff'; x.font = '900 30px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 32, 35);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set(0.7, 0.7, 1);
  return s;
}

export class RunView {
  constructor() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    const sc = this.scene = new THREE.Scene();
    sc.background = new THREE.Color('#a9dcff');
    sc.fog = new THREE.Fog('#a9dcff', 30, 90);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    sc.add(new THREE.HemisphereLight('#ffffff', '#6a9c4c', 1.6));
    const sun = new THREE.DirectionalLight('#fff0d2', 1.6); sun.position.set(-6, 12, 8); sc.add(sun);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#8fd16a' }));
    sc.add(g);
    this.track = null; this.runner = null; this.chicken = null;
    this.last = performance.now(); this.t = 0; this.camX = null;
    window.addEventListener('resize', () => this.fit());
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    loop();
  }
  mount(el) { if (this.renderer.domElement.parentElement !== el) el.prepend(this.renderer.domElement); this.el = el; this.fit(); }
  fit() {
    if (!this.el) return;
    const w = this.el.clientWidth || 300, h = this.el.clientHeight || 180;
    this.renderer.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  buildTrack(dist) {
    if (this.track) { this.scene.remove(this.track); this.track.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== MAT) { o.material.map?.dispose(); o.material.dispose(); } }); }
    const T = this.track = new THREE.Group();
    const parts = [
      [new THREE.BoxGeometry(dist + 6, 0.05, 2.4), Mx(dist / 2, 0.025, 0), '#cf9a5f'],
      [new THREE.CylinderGeometry(0.62, 0.7, 0.16, 9), Mx(dist + 1.2, 0.08, 0), '#e3bd5c'],
      [new THREE.CylinderGeometry(0.45, 0.45, 0.17, 9), Mx(dist + 1.2, 0.09, 0), '#c79b3c']
    ];
    for (let x = -3; x < dist + 3; x += 1) for (const s of [-1, 1]) parts.push([new THREE.BoxGeometry(1, 0.1, 0.35), Mx(x + 0.5, 0.05, s * 1.38), Math.floor(x) % 2 ? '#e63946' : '#ffffff']);
    for (let k = 0; k * 0.3 < 2.4; k++) for (let r = 0; r < 2; r++) parts.push([new THREE.BoxGeometry(0.3, 0.02, 0.3), Mx(dist - 0.25 + r * 0.3, 0.06, -1.05 + k * 0.3), (r + k) % 2 ? '#111111' : '#ffffff']);
    for (let x = -3; x <= dist + 4; x += 2) for (const s of [-1, 1]) parts.push([new THREE.BoxGeometry(0.14, 0.9, 0.14), Mx(x, 0.45, s * 1.9), '#8d5a2b']);
    for (const s of [-1, 1]) parts.push([new THREE.BoxGeometry(dist + 7, 0.1, 0.07), Mx(dist / 2 + 0.5, 0.7, s * 1.9), '#b07a45']);
    // pohon & semak di kiri-kanan
    let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let x = -6; x < dist + 12; x += 2.6) for (const s of [-1, 1]) {
      const z = s * (3.2 + rnd() * 5);
      if (rnd() < 0.5) parts.push([new THREE.IcosahedronGeometry(0.6 + rnd() * 0.4, 0), Mx(x, 0.4, z), '#5fae47']);
      else { parts.push([new THREE.CylinderGeometry(0.15, 0.2, 1.3, 6), Mx(x, 0.65, z), '#7a5230']); parts.push([new THREE.IcosahedronGeometry(0.95, 0), Mx(x, 1.8, z), '#4f9d3a']); }
    }
    T.add(new THREE.Mesh(merge(parts), MAT));
    for (let k = 5; k < dist; k += 5) { const sg = signSprite(String(k)); sg.position.set(k, 1.25, 1.9); T.add(sg); }
    this.scene.add(T);
  }
  async setup(look, dist, pos) {
    this.dist = dist;
    const kit = await loadKit(modelId(look));
    this.buildTrack(dist);
    if (this.runner) { this.scene.remove(this.runner.root); this.runner.ch.dispose(); }
    if (this.chicken) { this.chicken.root.parent?.remove(this.chicken.root); this.chicken.dispose(); }
    this.runner = new PersonRunner(kit, look, 1);
    this.runner.ch.setDetail(true);
    this.runner.onStep = () => {};
    this.scene.add(this.runner.root);
    this.chicken = new Chicken(shirtColor(look));
    this.chicken.root.position.set(dist + 1.2, 0.13, 0); this.chicken.root.scale.setScalar(1.15);
    this.scene.add(this.chicken.root);
    this.held = false; this.caught = false;
    this.runner.snap(Math.min(pos, dist - 0.6));
    this.camX = null;
  }
  // langkah baru dari server
  moveTo(pos, steps) { if (this.runner) this.runner.moveTo(Math.min(pos, this.dist - 0.6), steps); }
  react(kind) {
    if (!this.runner) return;
    if (kind === 'timeout') this.runner.play('scratch');
    if (kind === 'catch') this.catchPending = true;
  }
  frame() {
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now; this.t += dt;
    if (!this.el || !this.el.offsetParent || !this.runner) return;
    const ru = this.runner;
    ru.update(dt);
    ru.root.position.set(ru.disp, 0, 0);
    ru.root.rotation.y = Math.PI / 2;
    if (this.catchPending && !this.caught && ru.disp >= this.dist - 0.62) {
      this.caught = true; ru.play('dive');
      setTimeout(() => {
        const c = this.chicken; ru.ch.rig.add(c.root);
        c.root.position.set(0, 0.42, 0.78); c.root.rotation.set(0, Math.PI / 2, 0); c.root.scale.setScalar(0.8);
        c.mode = 'held'; c.shadow.visible = false; ru.wantFacing = Math.PI;
      }, 420);
    }
    if (!this.caught) this.chicken.mode = ru.target >= this.dist - 5.6 ? 'nervous' : 'idle';
    this.chicken.update(dt, this.t);
    // kamera: di belakang-samping karakter, ayam kelihatan di kejauhan
    const want = this.caught ? this.dist - 3.5 : ru.disp - 3.4;
    this.camX = this.camX == null ? want : this.camX + (want - this.camX) * Math.min(1, dt * 3);
    if (this.caught) { this.camera.position.set(this.dist - 5.5, 2.4, 3.4); this.camera.lookAt(this.dist - 0.6, 1.2, 0); }
    else { this.camera.position.set(this.camX, 2.9, 4.4); this.camera.lookAt(this.camX + 8, 0.5, -0.4); }
    this.renderer.render(this.scene, this.camera);
  }
}
export { HEIGHT };

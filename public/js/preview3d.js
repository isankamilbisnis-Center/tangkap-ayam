// Pratinjau 3D karakter di HP (pembuat karakter & lobby). Ringan: 1 karakter + 1 ayam.
import * as THREE from 'three';
import { Chicken } from './character3d.js';
import { loadKit, Person } from './people3d.js';
import { shirtColor, modelId } from './look.js';

export class Preview3D {
  constructor() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#6a9c4c', 1.7));
    const sun = new THREE.DirectionalLight('#fff3d6', 1.6); sun.position.set(3, 6, 5); this.scene.add(sun);
    const g = new THREE.CircleGeometry(1.6, 24); g.rotateX(-Math.PI / 2);
    this.scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#c6955c' })));
    this.turn = new THREE.Group(); this.scene.add(this.turn);
    this.angle = 0.35; this.drag = null; this.person = null; this.chicken = null; this.reqId = 0;
    const el = r.domElement;
    el.addEventListener('pointerdown', e => { this.drag = e.clientX; this.lastMove = performance.now(); el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (this.drag != null) { this.angle += (e.clientX - this.drag) * 0.012; this.drag = e.clientX; this.lastMove = performance.now(); } });
    const up = () => { this.drag = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    this.last = performance.now(); this.elapsed = 0; this.lastMove = 0;
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    loop();
    window.addEventListener('resize', () => this.fit());
  }
  mount(el) {
    if (this.renderer.domElement.parentElement !== el) el.prepend(this.renderer.domElement);
    this.el = el; this.fit();
  }
  fit() {
    if (!this.el) return;
    const w = this.el.clientWidth || 300, h = this.el.clientHeight || 200;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    const d = h > w ? 8.4 : 6.6;
    this.camera.position.set(0, 1.7, d); this.camera.lookAt(0, 0.95, 0);
  }
  async setLook(look) {
    const id = ++this.reqId;
    const kit = await loadKit(modelId(look));
    if (id !== this.reqId) return;           // pilihan sudah berganti lagi
    if (!this.person || this.person.kit !== kit) {
      if (this.person) { this.turn.remove(this.person.root); this.person.dispose(); }
      this.person = new Person(kit, look, 7);
      this.person.root.position.x = -0.35;
      this.turn.add(this.person.root);
      this.person.play('idle');
    } else this.person.setLook(look, 7);
    if (!this.chicken) {
      this.chicken = new Chicken(shirtColor(look));
      this.chicken.root.position.set(0.85, 0, -0.5); this.chicken.root.rotation.y = Math.PI * 0.35; this.chicken.root.scale.setScalar(0.85);
      this.turn.add(this.chicken.root);
    } else this.chicken.setScarf(shirtColor(look));
    // gaya kecil tiap ganti tampilan
    this.person.play('emote-yes', { once: true });
    clearTimeout(this.idleT); this.idleT = setTimeout(() => this.person?.play('idle'), 1400);
  }
  frame() {
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now; this.elapsed += dt;
    if (!this.el || !this.el.offsetParent || !this.person) return;
    const t = this.elapsed;
    if (this.drag == null && now - this.lastMove > 2500) this.angle += (0.35 + Math.sin(t * 0.5) * 0.5 - this.angle) * Math.min(1, dt * 1.5);
    this.turn.rotation.y = this.angle;
    this.person.update(dt); this.chicken.update(dt, t);
    this.renderer.render(this.scene, this.camera);
  }
}

// Pratinjau 3D karakter di HP (pembuat karakter & lobby). Ringan: 1 karakter + 1 ayam.
import * as THREE from 'three';
import { Runner, Chicken } from './character3d.js';
import { shirtColor } from './look.js';

export class Preview3D {
  constructor() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#6a9c4c', 1.6));
    const sun = new THREE.DirectionalLight('#fff3d6', 1.5); sun.position.set(3, 6, 5); this.scene.add(sun);
    const g = new THREE.CircleGeometry(1.5, 24); g.rotateX(-Math.PI / 2);
    this.scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#c6955c' })));
    this.turn = new THREE.Group(); this.scene.add(this.turn);
    this.angle = -1.1; this.drag = null; this.runner = null; this.chicken = null;
    const el = r.domElement;
    el.addEventListener('pointerdown', e => { this.drag = e.clientX; this.lastMove = performance.now(); el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (this.drag != null) { this.angle += (e.clientX - this.drag) * 0.012; this.drag = e.clientX; this.lastMove = performance.now(); } });
    const up = () => { this.drag = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    this.last = performance.now(); this.elapsed = 0;
    this.lastMove = 0;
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
    const d = h > w ? 6.4 : 5.2;
    this.camera.position.set(0, 1.6, d); this.camera.lookAt(0, 1.05, 0);
  }
  setLook(look) {
    if (!this.runner) {
      this.runner = new Runner(look);
      this.turn.add(this.runner.root);
      this.chicken = new Chicken(shirtColor(look));
      this.chicken.root.position.set(0.25, 0, -0.95); this.chicken.root.rotation.y = Math.PI * 0.35; this.chicken.root.scale.setScalar(0.8);
      this.turn.add(this.chicken.root);
    } else { this.runner.ch.setLook(look); this.chicken.setScarf(shirtColor(look)); }
    this.runner.ch.root.position.x = -0.25;
  }
  frame() {
    if (!this.el || !this.el.offsetParent || !this.runner) return;
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.elapsed += dt;
    const t = this.elapsed;
    if (this.drag == null && performance.now() - this.lastMove > 2500) this.angle += (-1.1 + Math.sin(t * 0.5) * 0.6 - this.angle) * Math.min(1, dt * 1.5);
    this.turn.rotation.y = this.angle;
    this.runner.update(dt); this.chicken.update(dt, t);
    this.renderer.render(this.scene, this.camera);
  }
}

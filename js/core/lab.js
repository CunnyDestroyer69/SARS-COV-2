// The test cell: one reusable room. Each station swaps its own apparatus onto the platform.
import { T, M, C, group, box, cyl, ring, ball, rot, at, bake, dispose, canvasTex, screen, robot, Arm, pipe, glow, v3 } from './kit.js';

const LIGHT = {
  bright: { bg: 0xcfd7d8, env: 0.42, key: 2.3, hemi: 0.32, strip: 1.4 },
  dim: { bg: 0x353e43, env: 0.26, key: 0.95, hemi: 0.3, strip: 0.7 },
  dark: { bg: 0x0c1013, env: 0.09, key: 0.3, hemi: 0.12, strip: 0.28 }
};
function chamber(stripMat) {
  const g = group(), s = group();
  // floor, platform, hazard edge
  s.add(cyl(13.4, 13.4, 0.3, M.floor, 0, -0.42, 0, 64), cyl(5.9, 6.1, 0.26, M.deck, 0, -0.14, 0, 72), cyl(6.35, 6.35, 0.1, M.graphite, 0, -0.24, 0, 72));
  for (let i = 0; i < 36; i++) if (i % 2) { const b = box(0.52, 0.03, 0.2, M.yellow, 0, -0.005, 5.72, 0.004); s.add(at(group(b), 0, 0, 0, i / 36 * Math.PI * 2)); }
  // wall panels with service gaps
  const N = 22, R = 12.6;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, W = 2 * R * Math.tan(Math.PI / N) - 0.16, p = group();
    p.add(box(W, 2.5, 0.2, i % 5 === 2 ? M.graphite : M.white, 0, 1.02, R, 0.05), box(W, 2.9, 0.2, M.white, 0, 3.86, R, 0.05), box(W, 0.5, 0.34, M.graphite, 0, 5.72, R, 0.05));
    if (i % 5 === 2) for (let k = 0; k < 5; k++) p.add(box(W * 0.72, 0.12, 0.06, k % 2 ? M.steel : M.black, 0, 0.3 + k * 0.36, R - 0.12, 0.01));
    if (i % 4 === 1) p.add(box(W * 0.7, 1.2, 0.06, M.darkglass, 0, 3.9, R - 0.12, 0.03));
    s.add(at(p, 0, 0, 0, a));
  }
  const strips = group(); strips.add(ring(R - 0.05, 0.05, stripMat, 0, 2.34, 0, 96), ring(R - 0.05, 0.05, stripMat, 0, 5.4, 0, 96)); strips.children.forEach(r => { r.rotation.x = Math.PI / 2; r.castShadow = false; });
  // overhead cable tray and light ring
  const tray = ring(8.2, 0.16, M.steel, 0, 8.2, 0, 64); tray.rotation.x = Math.PI / 2; s.add(tray);
  for (let i = 0; i < 3; i++) { const a = 1.1 + i * 2.1; s.add(pipe([[Math.cos(a) * 8.2, 8.2, Math.sin(a) * 8.2], [Math.cos(a) * 10, 7.4, Math.sin(a) * 10], [Math.cos(a) * 12.3, 5.8, Math.sin(a) * 12.3]], 0.1, i % 2 ? M.orange : M.graphite, 20)); }
  // server racks and gas bottles
  const rack = (x, z, ry) => at(group(box(1.1, 2.7, 0.9, M.graphite, 0, 1.1, 0, 0.05), ...[0, 1, 2, 3, 4, 5].map(k => box(0.94, 0.3, 0.04, k % 2 ? M.steel : M.black, 0, 0.2 + k * 0.4, 0.46, 0.01))), x, 0, z, ry);
  s.add(rack(-9.6, -5.6, 1.05), rack(-9, -6.7, 0.95), rack(9.9, -5, -1.1));
  for (const [x, z, m] of [[10.4, -3.4, M.orange], [10.7, -2.7, M.blue], [10.4, -2, M.yellow]]) s.add(cyl(0.24, 0.24, 1.7, m, x, 0.6, z, 18), ball(0.24, m, x, 1.45, z, 16), cyl(0.07, 0.07, 0.3, M.steel, x, 1.75, z, 10));
  s.add(box(5.7, 3.3, 0.24, M.graphite, 0, 0, 0, 0.08).translateX(-6.9).translateY(4).translateZ(-8.8).rotateY(0.6));
  g.add(bake(s), strips); return g;
}

export class LabView {
  constructor(engine) {
    this.e = engine; this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(38, 1.6, 0.1, 80);
    this.stripMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4fbff, emissiveIntensity: 1.5 });
    this.chamber = chamber(this.stripMat); this.scene.add(this.chamber);
    this.key = new T.DirectionalLight(0xfff6ea, 2); this.key.position.set(5, 11, 8); this.key.castShadow = true;
    const sh = this.key.shadow; sh.mapSize.set(1536, 1536); Object.assign(sh.camera, { left: -8, right: 8, top: 9, bottom: -6, near: 1, far: 30 }); sh.bias = -0.0006; sh.normalBias = 0.03; sh.radius = 5;
    this.hemi = new T.HemisphereLight(0xffffff, 0x9aa5a8, 0.5); this.scene.add(this.key, this.hemi);
    this.wall = canvasTex(640, 384, () => {}); const d = screen(5.2, 2.85, this.wall, -6.82, 4, -8.62); d.rotation.y = 0.6; this.scene.add(d);
    this.arm = { p: new Arm(M.orange), m: new Arm(M.blue) };
    for (const a of Object.values(this.arm)) { at(a.g, 6.9, -0.27, -3.6); this.scene.add(a.g); }
    this.newt = { p: robot(M.orange), m: robot(M.blue) }; for (const n of Object.values(this.newt)) { at(n, -6.9, -0.27, -1.4, 0.9); this.scene.add(n); }
    this.ctl = new T.OrbitControls(this.camera, engine.canvas); Object.assign(this.ctl, { enableDamping: true, dampingFactor: 0.08, maxPolarAngle: 1.55, minPolarAngle: 0.15, enabled: false, zoomSpeed: 0.7, rotateSpeed: 0.7, panSpeed: 0.6 });
    engine.canvas.style.touchAction = 'none';
    this.speed = 1; this.playing = true; this.tick = 0;
  }
  mount(def, st) {
    this.clear(); this.def = def; this.st = st; this.p = {}; this.root = group(); this.scene.add(this.root);
    for (const c of def.ctl) if (c.k && c.t !== 'btn') this.p[c.k] = c.v;
    for (const s of ['p', 'm']) { this.arm[s].g.visible = s === st.subj && !def.noArm; this.newt[s].visible = s === st.subj; }
    this.key.shadow.autoUpdate = true;
    const l = LIGHT[def.light || 'bright']; this.scene.background = new T.Color(l.bg); this.scene.environmentIntensity = l.env; this.key.intensity = l.key; this.hemi.intensity = l.hemi; this.stripMat.emissiveIntensity = l.strip;
    this.time = 0; this.speed = 1; this.playing = true;
    const L = { root: this.root, p: this.p, subj: st.subj, paint: st.subj === 'm' ? M.blue : M.orange, add: (...o) => { this.root.add(...o); return o[0]; }, set: (k, v) => { this.p[k] = v; this.onParam?.(k, v); }, say: t => this.onSay?.(t), arm: this.arm[st.subj], calm: this.e.calm.matches };
    this.sim = def.build(L); this.sim.step(0, this.p, 0); this.frame(); this.newt[st.subj].wave();
  }
  frame() {
    const { cam = [0, 4, 13.5], look = [0, 2.1, 0] } = this.def, asp = this.camera.aspect, k = Math.max(1, (1.5 / asp) ** 0.7), t = v3(...look), c = v3(...cam).sub(t).multiplyScalar(k);
    this.camera.position.copy(t).add(c); this.ctl.target.copy(t); this.ctl.minDistance = 2.5; this.ctl.maxDistance = c.length() * 1.5; this.ctl.update();
  }
  resize(w, h) { const old = this.camera.aspect; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); if (this.def && Math.abs(old - w / h) > 0.15) this.frame(); }
  enter() { this.ctl.enabled = true; }
  leave() { this.ctl.enabled = false; }
  clear() { if (this.root) { this.sim?.dispose?.(); this.scene.remove(this.root); dispose(this.root); this.root = this.sim = this.def = null; } }
  change(k, v) { this.p[k] = v; this.sim.change?.(k, this.p); }
  press(k) { this.sim.on?.[k]?.(this.p); }
  update(dt, t) {
    if (this.sim) {
      const d = this.playing ? dt * this.speed : 0; this.time += d; this.sim.step(d, this.p, this.time);
      const s = this.st.subj; this.newt[s].tick(dt, t, 0, 0.25 + Math.sin(t * 0.4) * 0.25);
      const a = this.arm[s]; if (!this.def.noArm && !this.sim.arm) { const w = this.e.calm.matches ? 0 : 1; a.reach(v3(-1.6 + Math.sin(t * 0.5) * 0.7 * w, 2.6 + Math.sin(t * 0.8) * 0.35 * w, 1.4 + Math.cos(t * 0.43) * 0.8 * w), dt); }
    }
    this.ctl.update();
    // On tall phone screens the camera sits outside the room, so clip the near wall away.
    const near = Math.max(0.1, Math.hypot(this.camera.position.x, this.camera.position.z) - 11.6);
    if (Math.abs(near - this.camera.near) > 0.02) { this.camera.near = near; this.camera.updateProjectionMatrix(); }
  }
}

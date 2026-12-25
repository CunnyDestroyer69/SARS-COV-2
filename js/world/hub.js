// The ring: ten bays around an overhead beamline, and Newt, the robot you drive between stations.
import { T, M, C, group, box, cyl, ball, ring, rot, at, mesh, bake, canvasTex, robot, glow, clear, Swarm, v3, clamp, lerp, ease, pipe, paint } from '../core/kit.js';
import { SECTORS, STATIONS, inSector } from '../core/index.js';
import { mastery } from '../core/store.js';
import { PROPS } from './props.js';
import { PIECES } from './pieces.js';

const TAU = Math.PI * 2, STEP = TAU / 10, RC = 26, RP = 32.4, WALL = 38.5, F = '"Chakra Petch", "Segoe UI", sans-serif', FB = '"IBM Plex Sans", "Segoe UI", sans-serif';
const PYL = Array.from({ length: 10 }, (_, i) => i * STEP + STEP * (i % 2 ? 0.75 : 0.25));   // beam pylons, clear of every sight line
const b = (w, h, d, m, x, y, z) => box(w, h, d, m, x, y, z, 0);
const polar = (r, a, y = 0) => v3(Math.sin(a) * r, y, Math.cos(a) * r);
const wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
export const EXTRA = [{ id: 'exam', code: 'Exam', title: 'Exam center' }, { id: 'vault', code: 'Vault', title: 'Formula vault' }, { id: 'cards', code: 'Cards', title: 'Flashcards' }];

/* quads that share one atlas texture and one draw call */
class Atlas {
  constructor(cols, rows, cw, ch, mat) { Object.assign(this, { cols, rows, cw, ch }); this.tex = canvasTex(cols * cw, rows * ch, () => {}); this.g = this.tex.image.getContext('2d'); this.geos = []; this.mat = mat(this.tex); }
  quad(i, w, h, matrix) { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv, x = i % this.cols, y = Math.floor(i / this.cols); for (let k = 0; k < 4; k++) u.setXY(k, (x + u.getX(k)) / this.cols, 1 - (y + 1 - u.getY(k)) / this.rows); this.geos.push(g.applyMatrix4(matrix)); }
  cell(i, fn) { const { g, cw, ch } = this; g.save(); g.translate(i % this.cols * cw, Math.floor(i / this.cols) * ch); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); g.clearRect(0, 0, cw, ch); fn(g, cw, ch); g.restore(); this.tex.needsUpdate = true; }
  mesh() { const m = new T.Mesh(T.mergeGeometries(this.geos, false), this.mat); this.geos.forEach(g => g.dispose()); return m; }
}
const lines = (g, text, max) => { const out = []; let cur = ''; for (const w of text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return out; };

export class HubView {
  constructor(engine) {
    this.e = engine; this.scene = new T.Scene(); this.scene.background = new T.Color(0xcdd5d7); this.scene.fog = new T.Fog(0xcdd5d7, 60, 150); this.scene.environmentIntensity = 0.42;
    this.camera = new T.PerspectiveCamera(46, 1.6, 0.3, 420);
    const sun = this.sun = new T.DirectionalLight(0xfff4e6, 2.3); sun.position.set(22, 46, -26); sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072); Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 5, far: 110 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true;
    this.scene.add(sun, new T.HemisphereLight(0xffffff, 0x9aa5a8, 0.62));
    this.stations = []; this.pieces = []; this.build(); this.spawn();
    this.mode = 'orbit'; this.orbit = 0; this.yaw = 0; this.yawOff = 0; this.pitch = 0.42; this.dist = 8.2; this.idle = 0; this.keys = new Set(); this.stick = null; this.path = []; this.near = null; this.fly = 1;
    this.cam = v3(); this.tgt = v3(); this.ray = new T.Raycaster(); this.input();
  }
  build() {
    const S = this.scene, all = [...STATIONS.filter(s => s.sec !== 'X'), STATIONS.find(s => s.id === 'x1'), ...EXTRA];
    this.scr = new Atlas(7, 7, 292, 250, map => new T.MeshBasicMaterial({ map, toneMapped: false })); this.paintA = new Atlas(5, 2, 400, 512, map => new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); this.ban = new Atlas(2, 5, 1024, 200, map => new T.MeshStandardMaterial({ map, roughness: 0.6 }));
    // floor: epoxy, lane markings and a raised plaza
    const flat = (r0, r1, m, y, a0 = 0, a1 = TAU) => { const q = mesh(new T.RingGeometry(r0, r1, 96, 1, a0, a1), m, 0, y, 0, false); q.rotation.x = -Math.PI / 2; q.receiveShadow = true; return q; };
    const st = group(flat(0, 60, M.floor, 0), cyl(8.4, 8.6, 0.16, M.deck, 0, 0.03, 0, 72), flat(8.6, 8.85, M.yellow, 0.012), flat(15.1, 15.3, M.white, 0.012), flat(18, 18.2, M.white, 0.012), flat(8.85, 15.1, paint(0xb7c0c2, 0.32, 0.1), 0.006));
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, d = b(0.12, 0.01, 1.1, M.white, 0, 0.012, 0); st.add(at(group(d), Math.sin(a) * 16.65, 0, Math.cos(a) * 16.65, a + Math.PI / 2)); }
    S.add(bake(st));
    // bays
    SECTORS.forEach((sec, i) => {
      const a = (i + 0.5) * STEP, P = sec.subj === 'p' ? M.orange : M.blue, sg = group(), list = inSector(sec.k), n = list.length, m4 = (r, ang, y, rx = 0, ry = 0) => { const o = new T.Object3D(); o.position.copy(polar(r, ang, y)); o.rotation.set(rx, ang + ry, 0, 'YXZ'); o.updateMatrix(); return o.matrix; };
      // partition on the high-angle edge
      const e = (i + 1) * STEP, wall = group(b(0.3, 1.7, 17, M.white, 0, 0.85, 28.4), b(0.34, 0.24, 17, P, 0, 1.55, 28.4), b(0.4, 0.2, 17.1, M.graphite, 0, 0.1, 28.4), b(0.6, 3.6, 0.6, M.graphite, 0, 1.8, 19.8), b(0.66, 0.5, 0.66, i % 5 === 4 ? M.yellow : P, 0, 3.1, 19.8)); for (let k = 0; k < 4; k++) wall.add(b(0.36, 1.2, 0.08, M.shell, 0, 0.85, 22.6 + k * 4)); sg.add(at(wall, 0, 0, 0, e));
      // outer wall: three tall panels with service detail
      for (let k = -1; k <= 1; k++) { const w = 2 * WALL * Math.tan(STEP / 6), pa = a + k * STEP / 3, p = group(b(w - 0.2, 6.4, 0.4, k ? M.white : M.shell, 0, 3.2, WALL), b(w, 0.5, 0.7, M.graphite, 0, 0.25, WALL - 0.05), b(w - 0.1, 0.55, 0.8, P, 0, 6.75, WALL)); if (k) for (let q = 0; q < 6; q++) p.add(b(w * 0.62, 0.16, 0.1, q % 2 ? M.steel : M.graphite, 0, 1 + q * 0.42, WALL - 0.24)); p.add(b(0.24, 7.2, 0.7, M.graphite, w / 2, 3.6, WALL)); sg.add(at(p, 0, 0, 0, pa)); }
      sg.add(at(group(pipe([[-5.4, 6.2, 37.6], [-5.4, 4.4, 37.7], [-5.8, 0.4, 37.6]], 0.13, M.steel, 14), pipe([[5.2, 6.2, 37.6], [5.2, 3, 37.7], [5.6, 0.4, 37.6]], 0.13, P, 14), box(1.3, 2.3, 0.9, M.graphite, -7.2, 1.15, 35.8), box(1.1, 0.9, 0.9, P, 7.3, 0.45, 35.6), box(0.9, 0.6, 0.8, M.yellow, 7.2, 1.2, 35.6), b(0.9, 0.1, 0.06, M.steel, -7.2, 1.7, 35.33), b(0.9, 0.1, 0.06, M.steel, -7.2, 1.3, 35.33)), 0, 0, 0, a));
      sg.add(at(group(b(11, 2.3, 0.16, M.graphite, 0, 5, WALL - 0.95), b(0.2, 0.2, 1, M.steel, -4, 5, WALL - 0.5), b(0.2, 0.2, 1, M.steel, 4, 5, WALL - 0.5)), 0, 0, 0, a)); this.ban.quad(i, 10.7, 2.09, m4(WALL - 1.05, a, 5, 0, Math.PI)); this.ban.cell(i, (g, W, H) => { g.fillStyle = '#f1f2ee'; g.fillRect(0, 0, W, H); g.fillStyle = sec.subj === 'p' ? '#f04e23' : '#1f55e0'; g.fillRect(0, 0, 176, H); g.fillStyle = '#fff'; g.font = `700 150px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sec.k, 88, H / 2 + 10); g.fillStyle = '#14181b'; g.textAlign = 'left'; let fs = 74; do g.font = `600 ${fs -= 2}px ${F}`; while (g.measureText(sec.name).width > W - 230); g.fillText(sec.name, 208, H / 2 + 4); });
      this.paintA.quad(i, 3.4, 4.35, m4(20.9, a, 0.016, -Math.PI / 2, Math.PI)); this.paintA.cell(i, (g, W, H) => { g.fillStyle = 'rgba(247,248,245,.94)'; g.font = `700 480px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sec.k, W / 2, H / 2 + 34); });
      // consoles
      const gap = n > 4 ? 6.7 : n > 3 ? 7.6 : 9; list.forEach((s, j) => this.console(s, a + ((n - 1) / 2 - j) * gap / 57.3, RC, sg, all.indexOf(s)));
      const baked = bake(sg); S.add(baked);
      const pc = PIECES[sec.k](), hold = at(pc.g, ...polar(RP, a).toArray(), a); hold.scale.setScalar(0.92); pc.g.traverse(o => { if (o.isMesh) o.castShadow = !o.material.transparent; }); pc.tick(0, 0); S.add(hold); this.pieces.push({ ...pc, a });
    });
    // plaza consoles
    const pg = group(); [['x1', 0], ['exam', Math.PI / 2], ['vault', Math.PI], ['cards', -Math.PI / 2]].forEach(([id, a]) => this.console(all.find(s => s.id === id), a, 4.9, pg, all.findIndex(s => s.id === id), true)); S.add(bake(pg));
    // overhead beamline
    const RB = 14, HB = 5.6, bl = group(rot(ring(RB, 0.1, M.steel, 0, HB - 0.75, 0, 100), Math.PI / 2)), NM = 40, body = new Swarm(new T.BoxGeometry(1.05, 0.9, 1.5), M.white, NM, { color: '#ffffff' }), band = new Swarm(new T.BoxGeometry(1.1, 0.34, 1.52), M.white, NM, { color: '#ffffff' }), q = new T.Quaternion(), Y = v3(0, 1, 0);
    for (let i = 0; i < NM; i++) { const a = (i + 0.5) / NM * TAU, p = polar(RB, a, HB); q.setFromAxisAngle(Y, a + Math.PI / 2); body.put(i, p.x, p.y, p.z, 1, q); band.put(i, p.x, p.y, p.z, 1, q); const col = a < Math.PI ? C.orange : C.blue; body.m.setColorAt(i, new T.Color(i % 4 === 1 ? 0xf1f2ee : col)); band.m.setColorAt(i, new T.Color(i % 4 === 1 ? C.yellow : 0xf1f2ee)); }
    for (const a of PYL) { const l = group(b(0.34, HB - 0.5, 0.34, M.graphite, 0, (HB - 0.5) / 2, RB), b(1, 0.16, 1, M.graphite, 0, 0.08, RB), b(1.5, 0.2, 0.5, M.yellow, 0, HB - 0.6, RB)); bl.add(at(l, 0, 0, 0, a)); }
    const tube = rot(ring(RB, 0.24, M.glass, 0, HB, 0, 120), Math.PI / 2); S.add(bake(bl), body.m, band.m, tube);
    this.beam = new Swarm(new T.SphereGeometry(0.17, 10, 8), new T.MeshBasicMaterial({ toneMapped: false }), 90, { color: '#ffffff', shadow: false }); this.beam.m.castShadow = false; S.add(this.beam.m); this.bp = Array.from({ length: 90 }, (_, i) => ({ a: Math.random() * TAU, d: i % 2 ? 1 : -1, v: 0.8 + Math.random() * 0.5 })); this.bp.forEach((o, i) => this.beam.tint(i, i % 2 ? '#ff7a4d' : '#59a0ff'));
    // suspended detector over the plaza
    const det = this.det = group(); det.position.y = 9.6; det.add(rot(cyl(2.4, 2.4, 0.5, M.graphite, 0, 0, 0, 44), 0)); this.gim = [2.9, 2.3, 1.7].map((r, i) => { const o = ring(r, 0.13, [M.orange, M.white, M.blue][i], 0, -2.2, 0, 64); det.add(o); return o; }); this.core = ball(0.95, new T.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc21a, emissiveIntensity: 0.5 }), 0, -2.2, 0, 24); det.add(this.core); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; det.add(pipe([[Math.cos(a) * 2, 0.2, Math.sin(a) * 2], [Math.cos(a) * 7, 1.2, Math.sin(a) * 7], [Math.cos(a) * 14, -3.4, Math.sin(a) * 14]], 0.09, i % 2 ? M.orange : M.graphite, 20)); } S.add(det);
    S.add(this.scr.mesh(), this.paintA.mesh(), this.ban.mesh());
    // marker that lands on the nearest station
    this.mark = group(rot(ring(1.15, 0.05, glow(C.yellow, 1.2), 0, 0.05, 0, 48), Math.PI / 2), rot(ring(0.8, 0.03, glow(C.yellow, 1.2), 0, 0.05, 0, 48), Math.PI / 2)); this.mark.visible = false; S.add(this.mark);
    this.refresh();
  }
  console(s, a, r, into, idx, plaza) {
    const P = plaza ? M.yellow : s.subj === 'm' ? M.blue : M.orange, y0 = plaza ? 0.11 : 0, g = group(), prop = PROPS[s.id]();
    g.add(b(1.75, 0.14, 1.1, M.graphite, 0, 0.07, 0), box(1.6, 0.86, 0.72, M.white, 0, 0.56, 0.06, 0.07), b(1.62, 0.16, 0.74, P, 0, 0.3, 0.06), b(1.2, 0.05, 0.05, M.graphite, 0, 0.72, 0.44), b(0.12, 0.05, 0.06, M.yellow, 0.62, 0.86, 0.43), b(0.12, 0.05, 0.06, P, 0.44, 0.86, 0.43), rot(box(1.62, 1.38, 0.1, M.graphite, 0, 1.68, -0.08, 0.05), -0.2), b(0.3, 0.6, 0.2, M.steel, 0, 1.1, -0.18), cyl(0.5, 0.56, 0.1, M.graphite, 0, 2.42, -0.24, 20), cyl(0.46, 0.46, 0.05, P, 0, 2.49, -0.24, 20), cyl(0.07, 0.07, 0.3, M.steel, 0, 2.26, -0.24, 10));
    into.add(at(at(group(g, at(prop, 0, 2.52, -0.24)), 0, 0, 0), ...polar(r, a, y0).toArray(), a + (plaza ? 0 : Math.PI)));
    const o = new T.Object3D(), sc = new T.Object3D(); o.position.copy(polar(r, a, y0)); o.rotation.y = a + (plaza ? 0 : Math.PI); sc.position.set(0, 1.68, -0.022); sc.rotation.x = -0.2; sc.translateZ(0.002); o.add(sc); o.updateMatrixWorld(true); this.scr.quad(idx, 1.48, 1.267, sc.matrixWorld);
    this.stations.push({ s, idx, a, r, plaza, pos: polar(r, a), stand: polar(plaza ? r + 2.3 : r - 2.5, a + (plaza ? -0.14 : 0.046)), hit: new T.Box3().setFromCenterAndSize(polar(r, a, 1.7), v3(2.1, 3.6, 2.1)) });
  }
  refresh() {
    let sum = 0, n = 0;
    for (const o of this.stations) {
      const s = o.s, m = STATIONS.includes(s) ? mastery(s.id) : null; if (m !== null) { sum += m; n++; } const key = m === null ? -1 : Math.round(m * 100); if (o.key === key) continue; o.key = key;
      this.scr.cell(o.idx, (g, W, H) => {
        const col = o.plaza ? '#ffc21a' : s.subj === 'm' ? '#6fa0ff' : '#ff7a52'; g.fillStyle = '#12181b'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.fillRect(0, 0, W, 9);
        g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = `700 ${s.code.length > 4 ? 50 : 66}px ${F}`; g.fillText(s.code, 18, 76); g.fillStyle = '#eef2f2'; g.font = `600 25px ${FB}`; lines(g, s.title, W - 34).slice(0, 3).forEach((l, i) => g.fillText(l, 18, 116 + i * 30));
        if (m !== null) { g.fillStyle = '#2d373c'; g.fillRect(18, H - 34, W - 36, 14); g.fillStyle = m >= 0.8 ? '#3fcf8e' : col; g.fillRect(18, H - 34, (W - 36) * m, 14); }
      });
    }
    this.total = n ? sum / n : 0;
  }
  spawn() {
    this.bot = robot(M.orange); this.bot.scale.setScalar(1.06); this.pos = polar(11.2, 0); this.head = Math.PI; this.vel = 0; this.bot.position.copy(this.pos); this.scene.add(this.bot);
    const tex = canvasTex(128, 128, (g, W) => { const k = g.createRadialGradient(64, 64, 6, 64, 64, 62); k.addColorStop(0, 'rgba(15,20,24,.55)'); k.addColorStop(1, 'rgba(15,20,24,0)'); g.fillStyle = k; g.fillRect(0, 0, W, W); });
    const sh = this.shadow = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); sh.rotation.x = -Math.PI / 2; this.scene.add(sh);
  }
  /* ---------- input ---------- */
  input() {
    const el = this.e.canvas, pts = new Map(); let moved = 0, pinch = 0;
    const live = () => this.e.view === this && !this.e.paused;
    el.addEventListener('pointerdown', e => { if (!live()) return; pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; try { el.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } if (pts.size === 2) { const [a, c] = [...pts.values()]; pinch = Math.hypot(a[0] - c[0], a[1] - c[1]); } });
    el.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p || !live()) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { const [a, c] = [...pts.values()], d = Math.hypot(a[0] - c[0], a[1] - c[1]); this.zoom(pinch / Math.max(20, d)); pinch = d; moved = 99; return; }
      if (moved < 7) return; if (this.mode === 'orbit') this.orbit -= dx * 0.004; else { this.yawOff -= dx * 0.005; this.pitch = clamp(this.pitch + dy * 0.004, 0.12, 1.15); this.idle = 0; }
    });
    const up = e => { const had = pts.delete(e.pointerId); if (had && moved < 7 && e.type === 'pointerup' && live()) this.tap(e.clientX, e.clientY); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { if (!live()) return; e.preventDefault(); this.zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });
    const K = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
    addEventListener('keydown', e => { if (!live() || this.mode !== 'drive' || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; if (K[e.code]) { e.preventDefault(); this.keys.add(K[e.code]); this.path = []; } else if ((e.code === 'Enter' || e.code === 'KeyE') && this.near && !document.activeElement?.matches('button,a')) { e.preventDefault(); this.onEnter?.(this.near.s.id); } });
    addEventListener('keyup', e => this.keys.delete(K[e.code])); addEventListener('blur', () => this.keys.clear());
  }
  zoom(k) { this.dist = clamp(this.dist * k, 4.6, 15); }
  tap(cx, cy) {
    const r = this.e.canvas.getBoundingClientRect(); this.ray.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), this.camera);
    let best = null, bd = 1e9; const h = v3(); for (const o of this.stations) if (this.ray.ray.intersectBox(o.hit, h)) { const d = h.distanceTo(this.camera.position); if (d < bd) { bd = d; best = o; } }
    if (best) { if (this.mode === 'orbit') this.drive(); if (this.near === best && this.pos.distanceTo(best.stand) < 1.4) this.onEnter?.(best.s.id); else this.travel(best); return; }
    if (this.mode === 'orbit') return; if (this.ray.ray.intersectPlane(new T.Plane(v3(0, 1, 0), 0), h) && h.length() < 37) this.go(h);
  }
  travel(o) { this.go(o.stand.clone(), o); }
  sector(k) { const i = SECTORS.findIndex(s => s.k === k); this.drive(); this.go(polar(20.5, (i + 0.5) * STEP)); }
  /* Route by the ring corridor so the robot never has to cross a wall. */
  go(p, face = null) {
    const A = v => Math.atan2(v.x, v.z), r0 = Math.hypot(this.pos.x, this.pos.z), r1 = Math.hypot(p.x, p.z), a0 = A(this.pos), a1 = A(p), sec = a => Math.floor(((a % TAU) + TAU) % TAU / STEP), w = [];
    const inner = r0 < 9 && r1 < 9, same = r0 > 17 && r1 > 17 && sec(a0) === sec(a1);
    if (!same && !(inner && Math.abs(wrap(a1 - a0)) < 0.6)) { const rr = inner ? 8.2 : r1 < 9 ? 10 : 16.6, d = wrap(a1 - a0), n = Math.ceil(Math.abs(d) / 0.22); w.push(polar(rr, a0)); for (let i = 1; i <= n; i++) w.push(polar(rr, a0 + d * i / n)); if (Math.abs(r0 - rr) < 1.5 && w.length > 1) w.shift(); }
    w.push(p.clone().setY(0)); this.path = w; this.face = face; this.stuck = 0;
  }
  drive() { if (this.mode === 'drive') return; this.mode = 'drive'; this.fly = 0; this.from = { p: this.camera.position.clone(), t: this.look.clone() }; this.onMode?.('drive'); this.bot.wave(); }
  overview() { if (this.mode === 'orbit') return; this.mode = 'orbit'; this.path = []; this.fly = 0; this.from = { p: this.camera.position.clone(), t: this.look.clone() }; const a = Math.atan2(this.camera.position.x, this.camera.position.z); this.orbit = a; this.onMode?.('orbit'); }
  place(id) { const o = this.stations.find(q => q.s.id === id); if (!o) return; this.pos.copy(o.stand); this.path = []; this.head = Math.atan2(o.pos.x - o.stand.x, o.pos.z - o.stand.z); this.yawOff = 0; this.yaw = this.head; this.fly = 1; this.mode = 'drive'; this.vel = 0; }
  resize(w, h) { this.vw = w; this.vh = h; this.camera.aspect = w / h; this.camera.fov = w / h < 1 ? 58 : 46; this.camera.updateProjectionMatrix(); }
  look = v3();
  /* ---------- per-frame ---------- */
  update(dt, t) {
    const calm = this.e.calm.matches, near = Math.hypot(this.pos.x, this.pos.z); this.move(dt);
    // bay exhibits: only the ones in sight
    const pa = Math.atan2(this.pos.x, this.pos.z); for (const p of this.pieces) if (this.mode === 'orbit' || Math.abs(wrap(p.a - pa)) < 0.75) p.tick(calm ? dt * 0.25 : dt, calm ? t * 0.25 : t);
    const m = this.total, n = Math.round(12 + m * 78), sp = (calm ? 0.1 : 0.35) + m * 0.9; this.bp.forEach((o, i) => { if (i >= n) { this.beam.hide(i); return; } o.a += o.d * o.v * sp * dt; const p = [Math.sin(o.a) * 14, 5.6, Math.cos(o.a) * 14]; this.beam.put(i, ...p); }); this.beam.done();
    if (!calm) this.gim.forEach((g, i) => { g.rotation.set(t * (0.3 + i * 0.13), t * (0.22 - i * 0.2), 0); }); this.core.material.emissiveIntensity = 0.45 + m * 1.6 + Math.sin(t * 2) * 0.08;
    // camera
    const want = this.tgt, wl = v3(); let rate = 7;
    if (this.mode === 'orbit') { if (!calm) this.orbit += dt * 0.045; const as = this.camera.aspect, tall = as < 1, D = tall ? Math.max(76, 40 / (Math.tan(this.camera.fov * Math.PI / 360) * as)) : 71.6 * Math.max(1, (1.75 / as) ** 0.8), e = tall ? 0.95 : 0.63; want.set(Math.sin(this.orbit) * D * Math.cos(e), D * Math.sin(e), Math.cos(this.orbit) * D * Math.cos(e)); wl.set(0, 1.5, 0); }
    else {
      const o = this.near, out = near < 9.3 && !(o && !o.plaza) ? this.yaw : Math.atan2(this.pos.x, this.pos.z); let aim = near > 9.3 ? out + (near > 19 ? 0.95 * (wrap(out - (Math.floor(((out % TAU) + TAU) % TAU / STEP) + 0.5) * STEP)) : 0) : this.yaw; if (o && o.plaza && this.vel < 0.4) aim = o.a + Math.PI;
      this.yaw += wrap(aim - this.yaw) * (1 - Math.exp(-2.6 * dt)); this.idle += dt; if (this.vel > 0.6 && this.idle > 1.2) this.yawOff = wrap(this.yawOff) * Math.exp(-1.6 * dt);
      const y = this.yaw + this.yawOff, d = this.dist * (this.camera.aspect < 1 ? 1.15 : 1) * (o && o.plaza ? 0.72 : 1), c = Math.cos(this.pitch); want.set(this.pos.x - Math.sin(y) * d * c, 1.5 + Math.sin(this.pitch) * d, this.pos.z - Math.cos(y) * d * c); wl.set(this.pos.x + Math.sin(y) * 2.2, 1.75, this.pos.z + Math.cos(y) * 2.2);
    }
    if (this.fly < 1) { this.fly = Math.min(1, this.fly + dt / (calm ? 0.01 : 1.9)); const k = this.fly * this.fly * (3 - 2 * this.fly); this.camera.position.lerpVectors(this.from.p, want, k); this.look.lerpVectors(this.from.t, wl, k); this.snap = true; }
    else { const f = this.snap !== false || calm ? 1 : 1 - Math.exp(-rate * dt); this.camera.position.lerp(want, f); this.look.lerp(wl, f); this.snap = false; }
    this.camera.lookAt(this.look);
    // slide the picture clear of the title card (overview) or the touch controls (driving)
    const tall = this.camera.aspect < 1, orb = this.mode === 'orbit', sx = orb && !tall ? -0.11 : 0, sy = tall ? (orb ? 0.2 : 0.09) : 0, q = this.sh ? 1 - Math.exp(-3 * dt) : 1; this.sh ??= [sx, sy]; this.sh[0] += (sx - this.sh[0]) * q; this.sh[1] += (sy - this.sh[1]) * q;
    this.camera.setViewOffset(this.vw, this.vh, this.sh[0] * this.vw, this.sh[1] * this.vh, this.vw, this.vh);
    const far = this.camera.position.length(); this.scene.fog.near = Math.max(60, far * 0.95); this.scene.fog.far = this.scene.fog.near + 90 + Math.max(0, far - 71);
    this.onFrame?.();
  }
  move(dt) {
    const drive = this.mode === 'drive', y = this.yaw + this.yawOff, k = this.keys; let fx = 0, fz = 0, max = 7.2;
    if (drive) {
      let f = (k.has('f') ? 1 : 0) - (k.has('b') ? 1 : 0), s = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0); if (this.stick) { f = -this.stick[1]; s = this.stick[0]; this.path = []; }
      const L = Math.hypot(f, s); if (L > 0.12) { const q = Math.min(1, L); f = f / L * q; s = s / L * q; fx = Math.sin(y) * f - Math.cos(y) * s; fz = Math.cos(y) * f + Math.sin(y) * s; }
      else if (this.path.length) { const g = this.path[0], dx = g.x - this.pos.x, dz = g.z - this.pos.z, d = Math.hypot(dx, dz), last = this.path.length === 1; if (d < (last ? 0.12 : this.path.length === 2 ? 0.35 : 1.3)) this.path.shift(); else { const q = last ? Math.min(1, d / 1.6 + 0.12) : 1; fx = dx / d * q; fz = dz / d * q; max = 10.5; } }
    }
    const sp = Math.hypot(fx, fz) * max; this.vel = ease(this.vel, sp, sp > this.vel ? 5 : 9, dt);
    if (sp > 0.05) { const want = Math.atan2(fx, fz); this.head += wrap(want - this.head) * (1 - Math.exp(-9 * dt)); const l = Math.hypot(fx, fz); this.pos.x += fx / l * this.vel * dt; this.pos.z += fz / l * this.vel * dt; this.solid(); }
    else if (this.face && !this.path.length) { const o = this.face, want = Math.atan2(o.pos.x - this.pos.x, o.pos.z - this.pos.z); this.head += wrap(want - this.head) * (1 - Math.exp(-7 * dt)); }
    if (k.size || this.stick) this.face = null;
    const r = Math.hypot(this.pos.x, this.pos.z), up = r < 8.5 ? 0.11 : 0; this.bot.position.set(this.pos.x, ease(this.bot.position.y, up, 14, dt), this.pos.z); this.bot.rotation.y = this.head; this.shadow.position.set(this.pos.x, up + 0.02, this.pos.z); this.bot.tick(dt, this.e.t, this.vel * 0.4, 0);
    // nearest station
    let best = null, bd = 3.1; if (drive) for (const o of this.stations) { const d = this.pos.distanceTo(o.stand); if (d < bd) { bd = d; best = o; } }
    if (best !== this.near) { this.near = best; this.mark.visible = !!best; if (best) this.mark.position.copy(best.stand).setY(best.plaza ? 0.1 : 0); this.onNear?.(best?.s || null); } if (best) this.mark.children[0].scale.setScalar(1 + Math.sin(this.e.t * 4) * 0.05);
  }
  solid() {
    const p = this.pos; let r = Math.hypot(p.x, p.z); if (r > 37) { p.multiplyScalar(37 / r); r = 37; }
    const push = (cx, cz, rad) => { const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d < rad && d > 1e-4) { const nx = dx / d, nz = dz / d; p.x = cx + nx * rad - nz * 0.02; p.z = cz + nz * rad + nx * 0.02; } };
    for (const o of this.stations) push(o.pos.x, o.pos.z, 1.35); for (const q of this.pieces) push(Math.sin(q.a) * RP, Math.cos(q.a) * RP, 3.4);
    const a = ((Math.atan2(p.x, p.z) % TAU) + TAU) % TAU, e = Math.round(a / STEP) * STEP, off = Math.sin(a - e) * r;
    if (r > 19 && Math.abs(off) < 0.75) { const s = off >= 0 ? 1 : -1, need = 0.75 - Math.abs(off); p.x += Math.cos(e) * s * need; p.z -= Math.sin(e) * s * need; } else if (r > 13 && r < 15) for (const q of PYL) push(Math.sin(q) * 14, Math.cos(q) * 14, 0.75);
  }
  leave() { this.keys.clear(); this.stick = null; }
  /* 3D anchor points for the overview's DOM labels */
  anchors() { return this._an ??= SECTORS.map((s, i) => ({ k: s.k, p: polar(30, (i + 0.5) * STEP, 9.6) })); }
}

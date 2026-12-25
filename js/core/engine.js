// One renderer for the whole facility. Views (the ring, a lab) plug into it.
import { T } from './kit.js';

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    const pm = new T.PMREMGenerator(r), room = new T.RoomEnvironment(); this.env = pm.fromScene(room, 0.03).texture; pm.dispose(); room.dispose?.();
    this.max = Math.min(devicePixelRatio || 1, 2); this.dpr = Math.min(this.max, 1.5); this.acc = 0; this.frames = 0; this.t = 0; this.paused = false;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.last = performance.now();
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.resize(); });
  }
  resize() {
    const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.view?.resize(w, h);
  }
  show(view) { this.view = view; view.scene.environment = this.env; this.resize(); this.warm = 20; }
  loop(now) {
    requestAnimationFrame(this.loop);
    const real = (now - this.last) / 1000; this.last = now;
    if (this.paused || document.hidden || !this.view || this.lost || !this.w) return;
    const dt = Math.min(real, 0.05); this.t += dt;
    this.view.update(dt, this.t); this.r.render(this.view.scene, this.view.camera);
    if (this.warm > 0) { this.warm--; return; }   // ignore shader-compile frames
    // Trade resolution for smoothness once a second.
    this.acc += real; if (++this.frames >= 45) {
      const ms = this.acc / this.frames * 1000; this.acc = this.frames = 0; let d = this.dpr;
      if (ms > 26) d = Math.max(0.7, d * 0.85); else if (ms < 17.5 && d < this.max) d = Math.min(this.max, d * 1.08);
      if (Math.abs(d - this.dpr) > 0.03) { this.dpr = d; this.resize(); this.warm = 5; }
    }
  }
  project(v, cam = this.view.camera) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h, front: p.z < 1 }; }
}

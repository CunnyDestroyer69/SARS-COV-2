/* The on-screen piano: true multi-touch, glissando, and room for hints and marks. */
'use strict';
const isBlack = m => [1, 3, 6, 8, 10].includes(mod(m, 12));
class Piano {
  constructor(el, o = {}) {
    this.el = el; this.o = { lo: 48, hi: 84, sound: true, minKey: 38, ...o }; el.classList.add('piano'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Piano keyboard');
    this.down = new Map(); this.held = new Map(); this.view = 0; this.build();
    this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(el);
    const start = e => { if (e.target.closest('.shift')) return; e.preventDefault(); Sound.unlock(); try { el.setPointerCapture(e.pointerId); } catch { } this.move(e, true); };
    el.addEventListener('pointerdown', start); el.addEventListener('pointermove', e => { if (this.down.has(e.pointerId)) this.move(e); });
    const end = e => { const m = this.down.get(e.pointerId); if (m !== undefined) { this.down.delete(e.pointerId); this.up(m, e); } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('touchstart', e => { if (!e.target.closest('.shift')) e.preventDefault(); }, { passive: false });
  }
  setRange(lo, hi) { while (isBlack(lo)) lo--; while (isBlack(hi)) hi++; if (lo === this.o.lo && hi === this.o.hi) return; this.o.lo = lo; this.o.hi = hi; this.build(); }
  build() {
    let { lo, hi } = this.o; while (isBlack(lo)) lo--; while (isBlack(hi)) hi++; this.o.lo = lo; this.o.hi = hi;
    let w = 0, h = ''; this.pos = new Map();
    for (let m = lo; m <= hi; m++) if (!isBlack(m)) this.pos.set(m, w++); else this.pos.set(m, w);
    this.nw = w; const lab = m => this.o.labels || (this.o.cs !== false && mod(m, 12) === 0) ? LETTERS[SEMI.indexOf(mod(m, 12))].toUpperCase() + (mod(m, 12) === 0 ? Math.floor(m / 12) - 1 : '') : '';
    for (let m = lo; m <= hi; m++) h += isBlack(m) ? `<div class="k b" data-m="${m}" style="left:${(this.pos.get(m) - .29) / w * 100}%;width:${.58 / w * 100}%"></div>` : `<div class="k w" data-m="${m}" style="left:${this.pos.get(m) / w * 100}%;width:${1 / w * 100}%">${lab(m)}</div>`;
    this.el.innerHTML = `<div class="keys">${h}</div><button class="shift l" aria-label="Show lower keys">‹</button><button class="shift r" aria-label="Show higher keys">›</button>`;
    this.keys = this.el.firstChild; this.ks = new Map($$('.k', this.keys).map(k => [+k.dataset.m, k]));
    $('.l', this.el).onclick = () => this.pan(-5); $('.r', this.el).onclick = () => this.pan(5); this.layout(); if (this.marked) this.mark(this.marked);
  }
  layout() { const W = this.el.clientWidth; if (!W) return; const need = this.nw * this.o.minKey, wide = need > W * 1.01; this.keys.style.width = wide ? need + 'px' : ''; this.kw = wide ? this.o.minKey : W / this.nw; $$('.shift', this.el).forEach(b => { b.hidden = !wide; }); this.max = wide ? need - W : 0; this.pan(0); }
  pan(d) { this.view = clamp(this.view + d * this.kw, 0, this.max || 0); this.keys.style.transform = this.view ? `translateX(${-this.view}px)` : ''; }
  /** slide so these keys are in sight on narrow screens */
  focus(ms) { if (!this.max || !ms.length) return; const xs = ms.map(m => (this.pos.get(clamp(m, this.o.lo, this.o.hi)) || 0) * this.kw), a = Math.min(...xs), b = Math.max(...xs), W = this.el.clientWidth; if (a < this.view + 30 || b > this.view + W - this.kw - 30) { this.view = clamp((a + b) / 2 - W / 2, 0, this.max); this.pan(0); } }
  keyAt(e) {
    const r = this.keys.getBoundingClientRect(), x = (e.clientX - r.left) / this.kw, y = e.clientY - r.top; if (x < 0 || x >= this.nw) return null; const wi = Math.floor(x); let white = null;
    for (const [m, p] of this.pos) if (!isBlack(m) && p === wi) { white = m; break; }
    if (y < r.height * .62) for (const m of [white - 1, white + 1]) if (isBlack(m) && this.pos.has(m) && Math.abs(x - this.pos.get(m)) < .31) return m;
    return white;
  }
  move(e, first) { const m = this.keyAt(e), was = this.down.get(e.pointerId); if (m === null || m === was) return; if (was !== undefined) this.up(was, e); this.down.set(e.pointerId, m); this.press(m, e, first); }
  press(m, e) { this.cls(m, 'down', true); const vel = e && e.pressure && e.pointerType === 'pen' ? .4 + e.pressure * .5 : .74; if (this.o.sound && !this.quiet) { Sound.noteOff(this.held.get(m)); this.held.set(m, Sound.noteOn(m, { vel })); } Input.emit({ on: true, midi: m, vel, t: Sound.at(e), src: 'keys' }); if (this.o.onKey) this.o.onKey(m); }
  up(m, e) { if ([...this.down.values()].includes(m)) return; this.cls(m, 'down', false); Sound.noteOff(this.held.get(m)); this.held.delete(m); Input.emit({ on: false, midi: m, t: Sound.at(e), src: 'keys' }); }
  cls(m, c, on) { const k = this.ks.get(m); if (k) k.classList.toggle(c, on); }
  mark(ms, c = 'mark') { this.marked = ms; for (const k of this.ks.values()) k.classList.remove(c); for (const m of ms) this.cls(m, c, true); }
  flash(m, c, ms = 420) { this.cls(m, c, true); setTimeout(() => this.cls(m, c, false), ms); }
  destroy() { this.ro.disconnect(); }
}

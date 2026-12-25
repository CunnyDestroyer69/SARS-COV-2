// The experiment deck: controls, readouts, live graph and goals for whatever is mounted in the test cell.
import { h, key, toast } from './dom.js';
import { num } from '../core/kit.js';
import { Plot } from '../core/plot.js';
import { prog, save } from '../core/store.js';

export class Deck {
  constructor(view) { this.v = view; this.el = h('section.deck', { 'aria-label': 'Experiment' }); view.onParam = (k, v) => { this.sync[k]?.(v); this.vis(); }; }
  mount(def, st, onGoal) {
    const v = this.v; this.def = def; this.st = st; this.sync = {}; this.shows = []; this.onGoal = onGoal; const p = prog(st.id); p.gt = def.goals.length;
    const btns = [], ctl = def.ctl.map(c => {
      let el;
      if (c.t === 'range') {
        const dec = Math.max(0, (String(c.step).split('.')[1] || '').length), out = h('output'), set = x => { out.textContent = Number(x).toFixed(dec).replace('-', '−') + (c.u ? (c.u === '°' ? '' : ' ') + c.u : ''); r.style.setProperty('--f', (x - c.min) / (c.max - c.min)); r.setAttribute('aria-valuetext', out.textContent); };
        const r = h('input', { type: 'range', min: c.min, max: c.max, step: c.step, value: c.v, 'aria-label': c.l, oninput: () => { set(+r.value); v.change(c.k, +r.value); this.vis(); } }); set(c.v); this.sync[c.k] = x => { r.value = x; set(+x); }; el = h('label.fader', h('span', c.l, out), r);
      } else if (c.t === 'sel') {
        const bs = c.opts.map((o, i) => h('button', { type: 'button', 'aria-pressed': i === c.v, onclick: () => { mark(i); v.change(c.k, i); this.vis(); } }, o)), mark = i => bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); this.sync[c.k] = mark; el = h('div.switch', { role: 'group', 'aria-label': c.l }, h('span', c.l), h('div', bs));
      } else el = key(c.l, () => { v.press(c.k); this.vis(); }, btns.length ? 'sm' : 'go sm');
      if (c.show) this.shows.push([el, c.show]); if (c.t !== 'range' && c.t !== 'sel') { btns.push(el); return null; } return el;
    });
    this.rd = h('dl.reads'); this.cv = h('canvas.plot', { 'aria-label': 'Live graph', role: 'img' }); this.plot = new Plot(this.cv);
    this.goals = def.goals.map(([t], i) => h('li', { class: p.goals.includes(i) ? 'on' : '' }, h('i.led'), h('span', t))); v.playing = true; v.speed = 1; const play = key('Pause', () => { v.playing = !v.playing; play.textContent = v.playing ? 'Pause' : 'Play'; }, 'sm'), slow = key('Slow', () => { v.speed = v.speed === 1 ? 0.25 : 1; slow.setAttribute('aria-pressed', v.speed !== 1); }, 'sm', { 'aria-pressed': false, 'aria-label': 'Slow motion' });
    this.play = h('div.play', { role: 'group', 'aria-label': 'Playback' }, play, slow, key('Reset view', () => v.frame(), 'sm'));
    this.el.replaceChildren(h('div.dk-ctl', h('h3', 'Controls'), btns.length ? h('div.acts', btns) : null, ctl), h('div.dk-out', h('h3', 'Readings'), this.rd, this.cv), h('div.dk-goal', h('h3', 'Goals'), h('ul.goals', this.goals)));
    this.n = 0; this.vis();
  }
  vis() { const p = this.v.p; for (const [el, f] of this.shows) el.hidden = !f(p); }
  /* called every frame while a lab is open; refreshes about eight times a second */
  tick() {
    const v = this.v, s = v.sim; if (!s || this.def !== v.def || this.n++ % 7) return; const rows = s.read(v.p);
    if (this.rd.children.length !== rows.length) this.rd.replaceChildren(...rows.map(() => h('div', h('dt'), h('dd'))));
    rows.forEach(([l, x, u], i) => { const d = this.rd.children[i], a = l, b = (typeof x === 'number' ? num(x) : x) + (u ? ' ' + u : ''); if (d.firstChild.textContent !== a) d.firstChild.textContent = a; if (d.lastChild.textContent !== b) { d.lastChild.textContent = b; if (b.length > 11) d.classList.add('two'); } });
    this.plot.draw(s.plot(v.p)); if (this.cv.width) v.wall.redraw((g, W, H) => { g.fillStyle = '#14181b'; g.fillRect(0, 0, W, H); const k = Math.min(W / this.cv.width, H / this.cv.height), w = this.cv.width * k, q = this.cv.height * k; g.drawImage(this.cv, (W - w) / 2, (H - q) / 2, w, q); });
    if (v.time < 0.3) return; const p = prog(this.st.id);
    this.def.goals.forEach(([t, f], i) => { if (p.goals.includes(i)) return; let ok = false; try { ok = f(v.p, s); } catch { /* not ready yet */ } if (ok) { p.goals.push(i); save(); this.goals[i].classList.add('on'); toast('Goal reached: ' + t, 'good'); this.onGoal?.(p.goals.length === p.gt); } });
  }
}

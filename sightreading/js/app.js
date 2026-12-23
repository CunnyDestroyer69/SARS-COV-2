/* Boot, navigation, and the few things every page shares. */
'use strict';
const NAV = [['today', 'Today'], ['learn', 'Learn'], ['drills', 'Drills'], ['read', 'Read'], ['pieces', 'Pieces'], ['reference', 'Reference'], ['progress', 'Progress'], ['coach', 'Coach']];
const PAGES = { today: TodayView, learn: LearnView, drills: DrillsView, read: ReadView, pieces: PiecesView, reference: ReferenceView, progress: ProgressView, coach: CoachView };
const App = {
  view: null, route: '', piece: null, style: null,
  go(r) { if (location.hash === '#' + r) this.show(); else location.hash = r; },
  section() { const r = this.route; return PAGES[r] ? r : r.startsWith('lesson') ? 'learn' : r.startsWith('drill') ? 'drills' : r.startsWith('piece') ? 'pieces' : r.startsWith('plan') ? 'today' : r === 'read-now' ? 'read' : 'today'; },
  rail() { const cur = this.section(); $('#rail').innerHTML = NAV.map(([k, t]) => `<button data-k="${k}" ${k === cur ? 'aria-current="page"' : ''}>${icon(k)}<span>${t}</span></button>`).join('') + `<button class="push" data-set>${icon('settings')}<span>Settings</span></button>`; const c = $('#rail [aria-current]'); if (c && innerWidth < 900) c.scrollIntoView({ inline: 'center', block: 'nearest' }); },
  mount(f, fixed) { if (this.view) { this.view.destroy(); this.view = null; } Sound.stopAll(); const m = $('#main'); m.classList.toggle('fixed', !!fixed); m.innerHTML = ''; m.scrollTop = 0; const h = document.createElement('div'); if (fixed) h.style.height = '100%'; m.append(h); this.view = f(h); },
  show() {
    const r = this.route = decodeURIComponent(location.hash.slice(1)) || 'today'; this.rail(); $('#layer').classList.contains('on') && $('#layer [data-x]')?.click();
    if (PAGES[r]) return this.mount(h => new PAGES[r](h), r === 'coach'); let m;
    if ((m = /^lesson-(.+)$/.exec(r)) && LESSONS.some(l => l.id === m[1])) return this.mount(h => new LessonView(h, m[1]), true);
    if ((m = /^drill-(.+)$/.exec(r)) && DRILLS[m[1]]) return this.openDrill(m[1], {}, {});
    if ((m = /^piece-(.+)$/.exec(r)) && pieceById(m[1])) return this.openReader(pieceById(m[1]), { back: () => this.go('pieces') });
    if (r === 'read-now') { const p = this.piece || (this.piece = makeRead(this.style)); return this.openReader(p, { back: () => this.go('read'), next: () => { this.piece = makeRead(this.style); this.show(); }, nextLabel: 'New piece' }); }
    if ((m = /^plan-(\d+)$/.exec(r))) return this.plan(+m[1]); this.go('today');
  },
  plan(i) {
    const x = todayPlan().steps[i]; if (!x) return this.go('today'); const o = planOpts(i);
    if (x.k === 'drill') return this.openDrill(x.id, x.cfg, o); if (x.k === 'lesson') return this.mount(h => new LessonView(h, x.id, o), true); if (x.k === 'piece') return this.openReader(pieceById(x.id), o);
    const n = x.n || 1; let k = 0; const step = () => { k++; const p = k === 1 && !x.done ? todayPlan().piece : generatePiece({ level: level() }); this.openReader(p, k < n ? { back: o.back, next: step, nextLabel: `Piece ${k + 1} of ${n}` } : o); }; step();
  },
  openDrill(id, cfg = {}, o = {}) { this.mount(h => openDrill(h, id, cfg, { back: () => this.go('drills'), ...o }), true); },
  openReader(p, o = {}) { this.piece = p; this.mount(h => new Reader(h, p, { back: () => history.back(), ...o }), true); },
};
function start(kept) {
  Store.loadLocal(); applyVolume(); if (kept && kept.piece) App.piece = kept.piece; if (kept && kept.coach) Coach.log = kept.coach; if (kept && kept.refTab) App.refTab = kept.refTab;
  $('#rail').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('set' in b.dataset) settingsDialog(); else App.go(b.dataset.k); };
  addEventListener('hashchange', () => App.show()); App.show();
  Store.connect().then(ok => { if (!ok) return; applyVolume(); const calm = PAGES[App.route] && App.route !== 'coach' && !$('#layer').classList.contains('on'); if (calm) { const y = $('#main').scrollTop; App.show(); $('#main').scrollTop = y; } }); Coach.connect();
}
addEventListener('pointerdown', () => { Sound.unlock(); Store.touch(); }, { capture: true }); addEventListener('touchend', () => Sound.unlock(), { capture: true });
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || $('#layer').classList.contains('on')) return; if (App.view && App.view.key_) App.view.key_(e); });
const settle = () => { Store.flush(); }; addEventListener('pagehide', settle); document.addEventListener('visibilitychange', () => { if (document.hidden) { settle(); if (App.view && App.view.halt && App.view.run) App.view.halt(); } else if (Sound.ctx) Sound.unlock(); });
Input.on(e => { if (e.on) Store.touch(); });
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => { Store.flush(); return { piece: App.piece, coach: Coach.log, refTab: App.refTab }; });
/* text is measured to place tempo marks, so give the typefaces a moment to arrive */
const faces = document.fonts && document.fonts.load ? Promise.race([Promise.all(['600 20px "Libre Bodoni"', 'italic 500 13px "Libre Bodoni"', '500 16px "Hanken Grotesk"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1200))]).catch(() => { }) : Promise.resolve();
const boot = kept => faces.then(() => start(kept)); if (hot && hot.ready) hot.ready(boot); else boot();

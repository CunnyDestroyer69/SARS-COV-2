import { h, $, I, key, bar, toast, tabs } from './ui/dom.js';
import { STATIONS, SECTORS, byId, inSector, loadContent, loadLabs } from './core/index.js';
import { state, save, prog, mastery, onSave } from './core/store.js';
import { TABS, panel } from './ui/station.js';
import { directory, vault, cards, progress, dueCount, rank, overall, subjName } from './ui/sheets.js';
import { exam, stopClock } from './ui/exam.js';

const B = document.body, stage = $('#stage'), app = $('#app'), wide = matchMedia('(min-width:1000px)'), coarse = matchMedia('(pointer:coarse)');
const NAV = [['', 'Ring'], ['directory', 'Directory'], ['vault', 'Formulas'], ['cards', 'Flashcards'], ['exam', 'Exam center'], ['progress', 'Progress']];
const SHEETS = { directory: ['Station directory', directory], vault: ['Formula vault', vault], cards: ['Flashcards', cards], exam: ['Exam center', exam], progress: ['Your progress', progress] };
let E, hub, lab, deck, mode = '', cur = null, opener = null;

/* ---------- frame ---------- */
const links = NAV.map(([k, l]) => h('a', { href: '#' + k, 'data-k': k }, l, k === 'cards' ? h('span.badge', { hidden: true }) : null));
const menu = h('button.key.menu', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'nav', onclick: () => setMenu(!B.classList.contains('menu-on')) }, 'Menu'), setMenu = on => { B.classList.toggle('menu-on', on); menu.setAttribute('aria-expanded', on); };
app.append(h('header.top', h('a.logo', { href: '#', 'aria-label': 'Parallax, back to the ring' }, h('span.mark', { 'aria-hidden': 'true' }), 'Parallax'), menu, h('nav', { id: 'nav', 'aria-label': 'Main', onclick: () => setMenu(false) }, links)));
const badge = () => { const n = dueCount(), b = $('.badge'); b.hidden = !n; b.textContent = n; b.setAttribute('aria-label', `${n} cards due`); };
const hud = app.appendChild(h('div.hud')), work = app.appendChild(h('main.work', { id: 'work' })), sheetHost = app.appendChild(h('div.sheets'));

/* ---------- ring ---------- */
const say = h('p.say', { role: 'status' }); let sayT; const speak = t => { say.textContent = t; say.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('on'), 9000); };
const card = h('section.scard', { hidden: true, 'aria-live': 'polite' }), marks = $('#marks'), pins = SECTORS.map(s => h('button.pin.' + s.subj, { type: 'button', onclick: () => hub.sector(s.k) }, h('b', s.k), h('span', s.short), h('em'))); marks.append(...pins);
const joy = h('div.joy', { 'aria-hidden': 'true' }, h('i')); joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); const r = joy.getBoundingClientRect(), mv = q => { let x = (q.clientX - r.left - r.width / 2) / (r.width / 2), y = (q.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; hub.stick = [x, y]; joy.firstChild.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, up = () => { hub.stick = null; joy.firstChild.style.transform = ''; joy.removeEventListener('pointermove', mv); }; mv(e); joy.addEventListener('pointermove', mv); joy.addEventListener('pointerup', up, { once: true }); joy.addEventListener('pointercancel', up, { once: true }); });
function titleCard() {
  const last = byId[state.last];
  return h('section.title', h('h1', 'Parallax'), h('p', 'A research facility for IB Physics SL and Math AA SL. Drive Newt to a station, run the experiment, then learn it for the exam.'),
    h('div.row', key('Enter the facility', () => { hub.drive(); }, 'go big'), last ? h('a.key', { href: '#lab-' + last.id }, `Continue ${last.code} ${last.title}`) : h('a.key', { href: '#directory' }, 'Browse all stations')), h('p.stat-l', h('span', rank()), bar(overall()), h('span', Math.round(overall() * 100) + '% power')));
}
function near(s) {
  card.hidden = !s; if (!s) return; const real = byId[s.id], m = real ? mastery(s.id) : 0;
  card.className = 'scard ' + (real ? s.subj : 'x'); const lines = { exam: 'Timed papers, a mixed drill and exam guidance.', vault: 'Every formula, and which ones are not in the booklet.', cards: 'Quick review that spaces itself out.' };
  card.replaceChildren(h('div', h('b.code', s.code), h('h2', s.title), h('p', real ? s.line : lines[s.id]), real ? h('div.mini', bar(m), h('span', Math.round(m * 100) + '%')) : null), h('a.key.go', { href: real ? '#lab-' + s.id : '#' + s.id }, real ? 'Open station' : 'Open'));
}
function ringMode(m) {
  hud.replaceChildren(); B.classList.toggle('overview', m === 'orbit');
  if (m === 'orbit') { hud.append(titleCard()); pins.forEach((p, i) => { const l = inSector(SECTORS[i].k), v = l.reduce((a, s) => a + mastery(s.id), 0) / l.length; p.lastChild.textContent = Math.round(v * 100) + '%'; p.setAttribute('aria-label', `Sector ${SECTORS[i].k}, ${SECTORS[i].name}, ${Math.round(v * 100)} percent complete`); }); }
  else { hud.append(card, h('div.hudb', key('Overview', () => hub.overview(), '')), h('p.keys', coarse.matches ? 'Tap the floor or a station to drive there. Drag to look around.' : 'Drive with W A S D or the arrow keys, or click where to go. Drag to look around.')); if (coarse.matches) hud.append(joy); near(hub.near?.s || null); }
}
function frame() {
  if (mode === 'ring' && hub.mode === 'orbit') hub.anchors().forEach((a, i) => { const p = E.project(a.p), on = p.front && p.x > 40 && p.x < E.w - 40 && p.y > 64 && p.y < E.h - 30; pins[i].style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; pins[i].classList.toggle('off', !on); });
}

/* ---------- station ---------- */
async function openLab(id, tab) {
  const st = byId[id]; cur = id; state.last = id; save(); B.dataset.subj = st.subj; document.title = `${st.title} | Parallax`;
  if (mode !== 'lab') { mode = 'lab'; hub?.leave(); setMode('lab'); hud.replaceChildren(); }
  work.replaceChildren(h('p.loading', 'Loading station ' + st.code)); const [con, labs] = await Promise.all([loadContent(st.sec), E ? loadLabs(st.sec) : null]); if (cur !== id) return;
  const c = con[id], body = h('div.con-b', { role: 'tabpanel', tabIndex: -1 }), list = [...(E && !wide.matches ? [['lab', 'Lab']] : []), ...TABS], first = list.some(t => t[0] === tab) ? tab : list[0][0];
  const T = tabs(list, first, k => { body.replaceChildren(...(k === 'lab' ? [deck.el] : panel(k, st, c)).flat(9).filter(Boolean)); body.setAttribute('aria-labelledby', 'station-' + k); body.scrollTop = 0; tabNow = k; history.replaceState(null, '', `#lab-${id}${k === 'learn' || k === 'lab' ? '' : '-' + k}`); }, 'station');
  const seq = STATIONS.map(s => s.id), i = seq.indexOf(id), step = d => h('a.key.sm', { href: '#lab-' + seq[(i + d + seq.length) % seq.length], 'aria-label': `${d < 0 ? 'Previous' : 'Next'} station: ${byId[seq[(i + d + seq.length) % seq.length]].title}` }, d < 0 ? 'Previous' : 'Next');
  const con_ = h('section.console', { 'aria-label': 'Study console' }, h('div.con-h', h('div', h('span.code', subjName(st.subj) + ' ' + (id === 'x1' ? 'skills' : st.code)), h('h1', st.title)), h('div.con-n', step(-1), step(1))), T, body);
  if (E) {
    deck ??= new Deck_(lab); lab.mount(labs[id], st); deck.mount(labs[id], st, all => { lab.newt[st.subj].wave(); if (all) speak('All goals reached. Now try the practice questions.'); }); lab.onSay = speak; E.show(lab); lab.enter();
    work.replaceChildren(...(wide.matches ? [deck.el, con_] : [con_])); hud.replaceChildren(h('div.hudb.l', h('a.key', { href: '#', 'aria-label': 'Back to the ring' }, 'Back', h('span.xw', ' to the ring'))), deck.play, say); speak(labs[id].say);
  } else work.replaceChildren(con_);
  T.pick(first); if (opened) body.focus({ preventScroll: true }); opened = true;
}
let tabNow = 'learn', opened = false, Deck_;
wide.addEventListener('change', () => { if (mode === 'lab' && cur && !sheetOn) openLab(cur, tabNow === 'lab' ? 'learn' : tabNow); });

/* ---------- sheets ---------- */
let sheetOn = null;
async function openSheet(k) {
  const [title, fn] = SHEETS[k]; if (!sheetOn) opener = document.activeElement; sheetOn = k; B.classList.add('sheet-on'); if (E) E.paused = true; document.title = `${title} | Parallax`;
  const body = h('div.sheet-b', h('p.loading', 'Loading')), hd = h('h2', { tabIndex: -1 }, title), sh = h('section.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('div.sheet-h', hd, key('Close', closeSheet, 'sm')), body);
  sheetHost.replaceChildren(h('div.scrim', { onclick: closeSheet }), sh); hd.focus({ preventScroll: true }); const kids = await fn(() => openSheet(k)); if (sheetOn === k) body.replaceChildren(...kids.flat(9).filter(Boolean));
}
function closeSheet() { location.hash = mode === 'lab' && cur ? `#lab-${cur}` : E ? '#' : '#directory'; if (!E && mode !== 'lab') return; }
function dropSheet() { if (!sheetOn) return; sheetOn = null; stopClock(); sheetHost.replaceChildren(); B.classList.remove('sheet-on'); if (E) E.paused = false; if (stale && mode === 'ring') { stale = false; hub.refresh(); ringMode(hub.mode); } opener?.focus?.({ preventScroll: true }); }
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (B.classList.contains('menu-on')) setMenu(false); else if (sheetOn) closeSheet(); else if (mode === 'lab') location.hash = '#'; else if (hub?.mode === 'drive') hub.overview(); });

/* ---------- routes ---------- */
function setMode(m) { B.classList.remove('m-ring', 'm-lab'); B.classList.add('m-' + m); E?.resize(); }
function route() {
  const [, k, tab] = location.hash.slice(1).match(/^(lab-[a-z]\d|[a-z]*)-?([a-z]*)/) || [, '', '']; links.forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (SHEETS[k]) { if (!E && !mode) { mode = 'none'; setMode('lab'); } openSheet(k); return; }
  const same = sheetOn && mode === 'lab' && k === 'lab-' + cur; dropSheet(); if (same) { document.title = `${byId[cur].title} | Parallax`; return; }
  const id = k.startsWith('lab-') && k.slice(4); if (byId[id]) { openLab(id, tab); return; }
  if (!E) { location.replace('#directory'); return; }
  if (mode !== 'ring') { const back = cur; mode = 'ring'; document.title = 'Parallax lab'; lab?.leave(); work.replaceChildren(); delete B.dataset.subj; setMode('ring'); if (back) hub.place(back); hub.refresh(); E.show(hub); ringMode(hub.mode); cur = null; }
}
let stale = false; onSave(() => { badge(); if (mode !== 'ring') return; if (sheetOn) stale = true; else hub?.refresh(); });

/* ---------- start ---------- */
async function boot() {
  try {
    await Promise.all(['600 40px "Chakra Petch"', '700 40px "Chakra Petch"', '600 25px "IBM Plex Sans"'].map(f => document.fonts.load(f))).catch(() => {});
    const [{ Engine }, { HubView }, { LabView }, D] = await Promise.all([import('./core/engine.js'), import('./world/hub.js'), import('./core/lab.js'), import('./ui/deck.js')]);
    E = new Engine($('#gl')); Deck_ = D.Deck; hub = new HubView(E); lab = new LabView(E); Object.assign(hub, { onNear: near, onMode: ringMode, onFrame: frame, onEnter: id => { location.hash = byId[id] ? '#lab-' + id : '#' + id; } }); const up = lab.update.bind(lab); lab.update = (dt, t) => { up(dt, t); deck.tick(); };
  } catch (e) { console.warn('3D view unavailable:', e); E = null; B.classList.add('no3d'); toast('This browser could not start the 3D view, so only the study consoles are available.', 'bad'); }
  badge(); addEventListener('hashchange', route); route(); B.classList.remove('boot'); setTimeout(() => $('#boot')?.remove(), 700);
  if (E) window.parallax = { E, hub, lab };
}
boot();

// Full-screen panels: directory, formula vault, flashcards, progress.
import { h, R, I, key, bar, confirmKey, toast, shuffle } from './dom.js';
import { SECTORS, STATIONS, byId, allContent, inSector } from '../core/index.js';
import { state, mastery, dayNum, exportCode, importCode, reset, prog } from '../core/store.js';
import { inline, tex } from '../core/rich.js';
import { formulaRow, flip } from './station.js';
import guide from '../content/guide.js';

const pct = v => Math.round(v * 100) + '%';
export const RANKS = [[0, 'Intern'], [0.08, 'Lab technician'], [0.2, 'Research assistant'], [0.38, 'Researcher'], [0.58, 'Senior scientist'], [0.78, 'Principal investigator'], [0.95, 'Facility director']];
export const overall = subj => { const s = STATIONS.filter(x => !subj || (x.subj === subj && x.sec !== 'X')); return s.reduce((a, x) => a + mastery(x.id), 0) / s.length; };
export const rank = () => { const m = overall(); return RANKS.filter(r => m >= r[0]).at(-1)[1]; };
export const subjName = k => k === 'm' ? 'Math AA SL' : 'Physics SL';
const seg = (opts, cur, fn, label) => { const bs = opts.map(([k, l]) => h('button', { type: 'button', 'aria-pressed': k === cur, onclick: () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', opts[i][0] === k)); fn(k); } }, l)); return h('div.switch', { role: 'group', 'aria-label': label }, h('div', bs)); };

export function directory() {
  const col = subj => h('div.dir-col.' + subj, h('h3.dir-h', subjName(subj), h('span', pct(overall(subj)))), SECTORS.filter(s => s.subj === subj).sort((a, b) => a.k < b.k ? -1 : 1).map(sec => h('section.dir-s', h('h4', h('b', sec.k), sec.name), h('ul', inSector(sec.k).map(s => { const m = mastery(s.id); return h('li', h('a', { href: '#lab-' + s.id }, h('span.code', s.code), h('span.nm', s.title), h('span.pc', pct(m)), bar(m))); })))));
  const x = byId.x1, m = mastery('x1');
  return [h('p.lede', 'Every station covers one part of the syllabus with an experiment, notes, formulas, worked examples and practice.'), h('div.dir', col('p'), col('m')), h('section.dir-s.wide', h('h4', h('b', '+'), 'Skills for both courses'), h('ul', h('li', h('a', { href: '#lab-x1' }, h('span.code', 'Tools'), h('span.nm', 'Measurement, data, uncertainties and the IA'), h('span.pc', pct(m)), bar(m)))))];
}
export async function vault() {
  const all = await allContent(), rows = STATIONS.flatMap(s => (all[s.id].formulas || []).map(f => ({ s, f, t: (s.title + ' ' + s.code + ' ' + f[1] + ' ' + f[0]).toLowerCase() }))); let subj = '', mem = false, q = '';
  const list = h('div'), count = h('p.score', { 'aria-live': 'polite' });
  const draw = () => {
    const hit = rows.filter(r => (!subj || (r.s.subj === subj)) && (!mem || !r.f[2]) && q.split(/\s+/).every(w => r.t.includes(w))); count.textContent = `${hit.length} formulas`;
    const by = new Map(); hit.forEach(r => { if (!by.has(r.s)) by.set(r.s, []); by.get(r.s).push(r); });
    list.replaceChildren(...[...by].map(([s, rs]) => h('section.fxg.' + s.subj, h('h4', h('a', { href: '#lab-' + s.id }, h('b', s.code), s.title)), h('ul.fxs', rs.map(r => formulaRow(r.f))))));
    if (!hit.length) list.replaceChildren(h('p.lede', 'No formula matches. Try a shorter word such as “energy” or “sine”.'));
    if (subj !== 'm' && !mem && !q) list.append(h('section.fxg.p', h('h4', 'Physics constants (all in the data booklet)'), h('div.tw', h('table', h('thead', h('tr', h('th', 'Constant'), h('th', 'Symbol'), h('th', 'Value'))), h('tbody', guide.constants.map(([n, s, v]) => h('tr', h('th', { scope: 'row' }, n), h('td', { html: tex(s) }), h('td', { html: tex(v) }))))))));
  };
  const box = h('input.ans.wide', { type: 'search', placeholder: 'Search formulas', 'aria-label': 'Search formulas', oninput: () => { q = box.value.trim().toLowerCase(); draw(); } });
  draw(); return [h('div.filters', box, seg([['', 'Both'], ['p', 'Physics'], ['m', 'Math']], '', k => { subj = k; draw(); }, 'Subject'), h('label.check', h('input', { type: 'checkbox', onchange: e => { mem = e.target.checked; draw(); } }), 'Only what you must memorize')), count, list];
}
export const dueCount = () => { const d = dayNum(); return Object.values(state.cards).filter(c => c[1] <= d).length; };
export async function cards() {
  const all = await allContent(), body = h('div'); let subj = '';
  const start = kind => {
    const d = dayNum(), pool = STATIONS.filter(s => !subj || s.subj === subj).flatMap(s => all[s.id].cards.map((c, i) => ({ key: `${s.id}:${i}`, f: c[0], b: c[1], tag: `${s.code} ${s.title}`, s })));
    const set = kind === 'due' ? pool.filter(c => state.cards[c.key]?.[1] <= d) : pool.filter(c => !state.cards[c.key]), pick = shuffle(set).sort((a, b) => kind === 'due' ? 0 : (prog(b.s.id).read ? 1 : 0) - (prog(a.s.id).read ? 1 : 0)).slice(0, kind === 'due' ? 40 : 12);
    body.replaceChildren(pick.length ? flip(pick, 'Session complete. Cards you knew will come back later, and the gap grows each time.', () => body.append(h('div.row', key('Back to the card box', menu)))) : h('p.lede', 'Nothing here right now.'), h('div.row', pick.length ? key('Stop', menu) : key('Back', menu)));
  };
  const menu = () => {
    const d = dayNum(), keys = STATIONS.filter(s => !subj || s.subj === subj).flatMap(s => all[s.id].cards.map((_, i) => `${s.id}:${i}`)), due = keys.filter(k => state.cards[k]?.[1] <= d).length, fresh = keys.filter(k => !state.cards[k]).length, solid = keys.filter(k => state.cards[k]?.[0] >= 4).length;
    body.replaceChildren(h('div.trio', h('div.stat', h('b', due), 'due today'), h('div.stat', h('b', fresh), 'not started'), h('div.stat', h('b', solid), 'well known')), h('div.row', key(due ? `Review ${Math.min(due, 40)} due cards` : 'Nothing due', () => start('due'), due ? 'go' : '', { disabled: !due }), key('Learn 12 new cards', () => start('new'), due ? '' : 'go', { disabled: !fresh })));
  };
  menu(); return [h('p.lede', 'Known cards come back after 1, 3, 7, 16 and then 35 days. Ten minutes a day beats one long session.'), seg([['', 'Both'], ['p', 'Physics'], ['m', 'Math']], '', k => { subj = k; menu(); }, 'Subject'), body];
}
export function progress(refresh) {
  const m = overall(), weak = STATIONS.filter(s => prog(s.id).n > 2 || mastery(s.id) > 0.05).filter(s => mastery(s.id) < 0.8).sort((a, b) => (prog(a.id).ok / (prog(a.id).n || 1)) - (prog(b.id).ok / (prog(b.id).n || 1))).slice(0, 5), out = h('textarea.ans.wide', { rows: 3, 'aria-label': 'Progress code', placeholder: 'Paste a progress code here to load it' });
  return [h('div.rank', h('div', h('span', 'Current rank'), h('b', rank())), h('div', h('span', 'Facility power'), h('b', pct(m)), bar(m))), h('p.lede', 'Each station counts notes (10%), experiment goals (30%), quick checks (40%) and exam questions (20%).'),
    h('div.dir', ['p', 'm'].map(k => h('div.dir-col.' + k, h('h3.dir-h', subjName(k), h('span', pct(overall(k)))), h('ul.plain', SECTORS.filter(s => s.subj === k).sort((a, b) => a.k < b.k ? -1 : 1).map(s => { const l = inSector(s.k), v = l.reduce((a, x) => a + mastery(x.id), 0) / l.length; return h('li', h('span', `${s.k}  ${s.name}`), bar(v), h('span.pc', pct(v))); }))))),
    h('h3', 'Work on these next'), weak.length ? h('ul.links', weak.map(s => h('li', h('a', { href: `#lab-${s.id}/practice` }, `${s.code} ${s.title}`)))) : h('p', 'Finish a few quick checks and your weakest topics will be listed here.'),
    state.exams.length ? [h('h3', 'Exam results'), h('ul.plain', state.exams.slice(-8).reverse().map(e => h('li', h('span', `${e.name}, ${e.date}`), bar(e.got / e.of), h('span.pc', `${e.got}/${e.of}`))))] : null,
    h('h3', 'Move your progress'), h('p', 'Progress is saved in this browser only. To continue on another device, copy the code here and load it there.'), out,
    h('div.row', key('Create my code', () => { out.value = exportCode(); out.select(); navigator.clipboard?.writeText(out.value).then(() => toast('Code copied'), () => toast('Code is ready to copy')); }), key('Load a code', () => { try { importCode(out.value); toast('Progress loaded', 'good'); refresh(); } catch { toast('That code could not be read. Copy the whole code and try again.', 'bad'); } }), confirmKey('Erase all progress', 'Tap again to erase', () => { reset(); toast('Progress erased'); refresh(); }))];
}

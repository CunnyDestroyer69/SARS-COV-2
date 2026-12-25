// Exam center: timed papers built from the question bank, a mixed drill, and exam guidance.
import { h, R, I, key, bar, tabs, toast, shuffle, confirmKey } from './dom.js';
import { STATIONS, byId, SECTORS, allContent } from '../core/index.js';
import { state, save, prog, mastery } from '../core/store.js';
import { structured, stream, supply, logCheck, question } from './practice.js';
import guide from '../content/guide.js';

const PAPERS = [
  { k: 'p1', subj: 'p', name: 'Physics Paper 1', sub: 'Multiple choice (1A) and data questions (1B)', rule: 'Calculator and data booklet allowed', marks: 45, min: 90 },
  { k: 'p2', subj: 'p', name: 'Physics Paper 2', sub: 'Short-answer and extended response', rule: 'Calculator and data booklet allowed', marks: 55, min: 90 },
  { k: 'm1', subj: 'm', name: 'Math Paper 1', sub: 'Short and extended questions', rule: 'No calculator', marks: 80, min: 90 },
  { k: 'm2', subj: 'm', name: 'Math Paper 2', sub: 'Short and extended questions', rule: 'Graphing calculator required', marks: 80, min: 90 }
];
const SIZES = [['1', 'Full'], ['0.5', 'Half'], ['0.25', 'Short']];
const qm = q => q.parts.reduce((s, p) => s + p[1], 0), clock = s => { const a = Math.abs(Math.round(s)), m = Math.floor(a / 60); return (s < 0 ? '+' : '') + `${m}:${String(a % 60).padStart(2, '0')}`; };
let timer;
export const stopClock = () => clearInterval(timer);

/* Spread questions across sectors until the mark target is met. */
function build(paper, size, all) {
  const list = STATIONS.filter(s => paper.subj === 'm' ? s.subj === 'm' : s.subj === 'p'), qs = [], want = p => list.flatMap(s => all[s.id].exam.map((q, i) => ({ id: s.id, i, q, sec: s.sec })).filter(x => x.q.p === p));
  // Try random selections and keep the one whose marks land closest to the target.
  const once = (pool, target) => { const by = {}; shuffle(pool).forEach(x => (by[x.sec] ??= []).push(x)); const secs = shuffle(Object.keys(by)), got = []; let sum = 0; while (secs.some(s => by[s].length)) for (const s of secs) { const x = by[s].pop(); if (x && sum + qm(x.q) <= target + 1) { got.push(x); sum += qm(x.q); } } return [Math.abs(target - sum), got]; };
  const take = (pool, target) => { let best = [1e9, []]; for (let n = 0; n < 60 && best[0]; n++) { const o = once(pool, target); if (o[0] < best[0]) best = o; } return best[1].sort((a, b) => qm(a.q) - qm(b.q)).map(x => ({ t: 's', id: x.id, i: x.i })); };
  if (paper.k === 'p1') { const n = Math.round(25 * size), by = shuffle(list.filter(s => s.sec !== 'X')); for (let i = 0; qs.length < n; i++) { const s = by[i % by.length], used = qs.filter(q => q.id === s.id).map(q => q.i), left = all[s.id].mcq.map((_, j) => j).filter(j => !used.includes(j)); if (left.length) qs.push({ t: 'm', id: s.id, i: left[Math.floor(Math.random() * left.length)], o: shuffle([0, 1, 2, 3]) }); } qs.push(...take(want('1B'), 20 * size)); }
  else qs.push(...take(want(paper.k === 'p2' ? '2' : paper.k === 'm1' ? '1' : '2'), paper.marks * size));
  const marks = qs.reduce((s, x) => s + (x.t === 'm' ? 1 : qm(all[x.id].exam[x.i])), 0); return { k: paper.k, name: paper.name, rule: paper.rule, qs, marks, secs: Math.round(marks * paper.min / paper.marks) * 60, a: {}, g: {}, at: 0 };
}
export async function exam(refresh) {
  const all = await allContent(), body = h('div.exam'); stopClock();
  const home = () => {
    stopClock(); let size = '1'; const r = state.run;
    const pane = h('div'), go = p => { state.run = { ...build(p, +size, all), start: Date.now(), used: 0 }; save(); sit(); };
    const T = tabs([['papers', 'Practice papers'], ['drill', 'Mixed drill'], ['guide', 'Exam guide'], ['terms', 'Command terms']], 'papers', k => { pane.replaceChildren(...[views[k]()].flat(9).filter(Boolean)); }, 'Exam center');
    const views = {
      papers: () => [r ? h('div.resume', h('p', `You have an unfinished ${r.name}.`), h('div.row', key(r.done ? 'Finish marking' : 'Continue the paper', () => r.done ? mark() : sit(), 'go'), confirmKey('Discard it', 'Tap again to discard', () => { state.run = null; save(); home(); }))) : null,
        h('p.lede', 'Papers are put together from original exam-style questions, with the timing and mark balance of the real ones.'), h('div.switch', { role: 'group', 'aria-label': 'Length' }, h('div', SIZES.map(([k, l]) => h('button', { type: 'button', 'aria-pressed': k === size, onclick: e => { size = k; [...e.target.parentNode.children].forEach(b => b.setAttribute('aria-pressed', b === e.target)); grid.replaceChildren(...papers()); } }, l)))), grid],
      drill: () => { let subj = ''; const box = h('div'), run = () => { const ids = STATIONS.filter(s => !subj || (s.subj === subj)).map(s => s.id), sup = {}; let last; box.replaceChildren(stream(() => { let id, best = 9; for (let i = 0; i < 4; i++) { const c = ids[Math.floor(Math.random() * ids.length)], m = mastery(c) + (c === last ? 5 : 0); if (m < best) { best = m; id = c; } } last = id; return (sup[id] ??= supply(id, all[id]))(); }, (it, good) => logCheck(it.id, good), 'Questions come from every topic, more often from your weaker ones.')); }; run();
        const sw = h('div.switch', { role: 'group', 'aria-label': 'Subject' }, h('div', [['', 'Both'], ['p', 'Physics'], ['m', 'Math']].map(([k, l]) => h('button', { type: 'button', 'aria-pressed': k === '', onclick: e => { subj = k; [...e.target.parentNode.children].forEach(b => b.setAttribute('aria-pressed', b === e.target)); run(); } }, l)))); return [sw, box]; },
      guide: () => [h('p.lede', guide.note), ['p', 'm'].map(k => h('section', h('h3', k === 'p' ? 'Physics SL' : 'Math AA SL'), h('div.tw', h('table', h('thead', h('tr', h('th', 'Component'), h('th', 'Size'), h('th', 'What to expect'))), h('tbody', guide.papers[k].map(([a, b, c]) => h('tr', h('th', { scope: 'row' }, a), h('td', b), h('td', c)))))), h('ul.ticks', guide.tips[k].map(t => h('li', t))))), h('p', 'The internal assessment criteria are explained at the ', h('a', { href: '#lab-x1' }, 'Measurement and data station'), '.')],
      terms: () => [h('p.lede', 'The first word of a question tells you how much to write.'), h('dl.terms', guide.terms.map(([a, b]) => h('div', h('dt', a), h('dd', b))))]
    };
    const papers = () => PAPERS.map(p => h('article.paper.' + p.subj, h('h3', p.name), h('p', p.sub), h('p.rule', p.rule), h('p.score', `About ${Math.round(p.marks * size)} marks, ${Math.round(p.min * size)} minutes`), key('Start', () => r && !confirmReplace() ? null : go(p), 'go')));
    let armed = false; const confirmReplace = () => { if (armed) return true; armed = true; toast('Starting a new paper discards the unfinished one. Tap Start again to go ahead.'); return false; };
    const grid = h('div.papers', papers()); body.replaceChildren(T, pane); T.pick('papers');
  };
  const sit = () => {
    const r = state.run; let mk = Date.now(); const tm = h('span.clock', { role: 'timer' }), nav = h('div.qnav', { role: 'group', 'aria-label': 'Questions' }), box = h('div'), warn = {};
    const tick = () => { const now = Date.now(); r.used += Math.min(5000, now - mk) / 1000; mk = now; const left = r.secs - r.used; tm.textContent = clock(left); tm.classList.toggle('late', left < 300); if (left < 300 && !warn.a && left > 0) { warn.a = 1; toast('Five minutes left'); } if (left < 0 && !warn.b) { warn.b = 1; toast('Time is up. You can finish your sentence, but extra time is being counted.'); } if (Math.round(r.used) % 10 === 0) save(); };
    const done = j => { const a = r.a[j]; return r.qs[j].t === 'm' ? a !== undefined : a && Object.values(a).some(x => x?.trim()); };
    const paint = () => { nav.replaceChildren(...r.qs.map((x, j) => h('button', { type: 'button', 'aria-current': j === r.at ? 'true' : null, class: done(j) ? 'did' : '', 'aria-label': `Question ${j + 1}${done(j) ? ', answered' : ''}`, onclick: () => { r.at = j; show(); } }, j + 1))); };
    const show = () => {
      const j = r.at, x = r.qs[j], c = all[x.id]; paint(); save(); let el;
      if (x.t === 'm') { const [q, o] = c.mcq[x.i], bs = x.o.map((k, n) => h('button.opt', { type: 'button', 'aria-pressed': r.a[j] === n, onclick: () => { r.a[j] = n; bs.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); paint(); save(); } }, h('b', 'ABCD'[n]), I(o[k]))); el = h('div.q', R(q, 'stem'), h('div.opts', bs)); }
      else { const q = c.exam[x.i]; el = h('article.exq', h('div.exq-h', h('span'), h('span', `${qm(q)} marks`)), R(q.stem, 'stem'), h('ol.parts', { type: 'a' }, q.parts.map(([t, m], i) => h('li', h('div.part', R(t), h('span.mk', `[${m}]`)), h('textarea.ans.wide', { rows: Math.min(6, m + 1), 'aria-label': `Answer to part ${'abcdefgh'[i]}`, placeholder: 'Type here, or work on paper', value: r.a[j]?.[i] || '', oninput: e => { (r.a[j] ??= {})[i] = e.target.value; save(); }, onblur: () => { paint(); save(); } }))))); }
      box.replaceChildren(h('h3', `Question ${j + 1} of ${r.qs.length}`), el, h('div.row', key('Previous', () => { r.at--; show(); }, '', { disabled: j === 0 }), j < r.qs.length - 1 ? key('Next', () => { r.at++; show(); }, 'go') : confirmKey('Finish and mark', 'Tap again to finish', () => { r.done = 1; save(); mark(); }))); body.closest('.sheet-b')?.scrollTo(0, 0);
    };
    stopClock(); timer = setInterval(tick, 1000); tick();
    body.replaceChildren(h('div.examtop', h('div', h('strong', r.name), h('span', r.rule)), tm, confirmKey('Finish', 'Tap again to finish', () => { r.done = 1; save(); mark(); }), key('Save and leave', () => { save(); home(); })), nav, box); show();
  };
  const mark = () => {
    stopClock(); const r = state.run; r.qs.forEach((x, j) => { if (x.t === 'm') r.g[j] = r.a[j] !== undefined && x.o[r.a[j]] === 0 ? 1 : 0; }); const tot = h('b'), of = j => r.qs[j].t === 'm' ? 1 : qm(all[r.qs[j].id].exam[r.qs[j].i]); const calc = () => { const g = r.qs.reduce((s, _, j) => s + (r.g[j] || 0), 0); tot.textContent = `${g} / ${r.marks}`; return g; };
    const mc = r.qs.map((x, j) => ({ x, j })).filter(o => o.x.t === 'm'), st = r.qs.map((x, j) => ({ x, j })).filter(o => o.x.t === 's');
    const finish = key('Save my result', () => {
      const got = calc(), by = {}; r.qs.forEach((x, j) => { const s = by[x.id] ??= [0, 0]; s[0] += r.g[j] || 0; s[1] += of(j); if (x.t === 'm') logCheck(x.id, !!r.g[j]); else { const p = prog(x.id); p.et = all[x.id].exam.reduce((s, q) => s + qm(q), 0); p.ex[x.i] = Math.max(p.ex[x.i] || 0, r.g[j] || 0); } });
      state.exams.push({ name: r.name, date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), got, of: r.marks, mins: Math.round(r.used / 60) }); if (state.exams.length > 60) state.exams.shift(); state.run = null; save(); report(got, r, by);
    }, 'go');
    body.replaceChildren(h('div.examtop', h('div', h('strong', 'Marking: ' + r.name), h('span', 'Compare each answer with the markscheme and award marks.')), h('span.clock', tot)),
      ...(mc.length ? [h('h3', 'Multiple choice, marked for you'), h('div.mcs', mc.map(({ x, j }) => { const [q, o, w] = all[x.id].mcq[x.i], a = r.a[j]; return h('details.mcr' + (r.g[j] ? '.good' : '.bad'), h('summary', h('b', `${j + 1}`), h('span', r.g[j] ? 'Correct' : a === undefined ? 'No answer' : 'Incorrect'), h('span.nm', byId[x.id].title)), R(q, 'stem'), h('p', 'Answer: ', I(o[0])), a !== undefined && !r.g[j] ? h('p', 'You chose: ', I(o[x.o[a]])) : null, R(w)); }))] : []),
      ...(st.length ? [h('h3', 'Written questions')] : []), ...st.map(({ x, j }) => structured(all[x.id].exam[x.i], r.gp?.[j], (g, t, got) => { r.g[j] = g; (r.gp ??= {})[j] = [...got]; calc(); save(); }, { open: true, typed: r.a[j], label: `Question ${j + 1}, ${byId[x.id].title}` })), h('div.row', finish)); calc(); body.closest('.sheet-b')?.scrollTo(0, 0);
  };
  const report = (got, r, by) => { const rows = Object.entries(by).map(([id, [g, o]]) => ({ s: byId[id], g, o })).sort((a, b) => a.g / a.o - b.g / b.o); body.replaceChildren(h('div.rank', h('div', h('span', r.name), h('b', `${got} / ${r.marks}`)), h('div', h('span', 'Score'), h('b', Math.round(got / r.marks * 100) + '%'), bar(got / r.marks))), h('p.lede', `Time used: ${Math.round(r.used / 60)} of ${Math.round(r.secs / 60)} minutes. Grade boundaries change every session, so use this score to compare your own attempts.`), h('h3', 'By topic, weakest first'), h('ul.plain', rows.map(x => h('li', h('a', { href: `#lab-${x.s.id}` }, `${x.s.code} ${x.s.title}`), bar(x.g / x.o), h('span.pc', `${x.g}/${x.o}`)))), h('div.row', key('Back to the exam center', home, 'go'))); body.closest('.sheet-b')?.scrollTo(0, 0); };
  home(); return [body];
}

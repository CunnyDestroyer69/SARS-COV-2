// The study console beside each experiment: learn, formulas, worked examples, practice, exam questions, cards.
import { h, R, I, key, tabs, toast } from './dom.js';
import { tex } from '../core/rich.js';
import { prog, save, state, gradeCard } from '../core/store.js';
import { stream, supply, structured, logCheck } from './practice.js';

export const TABS = [['learn', 'Learn'], ['formulas', 'Formulas'], ['worked', 'Worked'], ['practice', 'Practice'], ['exam', 'Exam'], ['cards', 'Cards']];
export function formulaRow([f, d, inB], extra) { return h('li.fx' + (inB ? '' : '.mem'), h('div.fx-t', { html: tex(f, true) }), h('div.fx-d', h('span', d), extra, h('span.tag', inB ? 'In booklet' : 'Not in booklet'))); }
export function panel(k, st, c) {
  if (k === 'learn') {
    const p = prog(st.id), done = key(p.read ? 'Notes marked as read' : 'Mark notes as read', () => { p.read = 1; save(); done.textContent = 'Notes marked as read'; done.disabled = true; toast('Notes logged for ' + st.title, 'good'); }, 'go'); done.disabled = !!p.read;
    return [h('p.lede', st.line), ...c.notes.map(([t, b]) => h('section.note', h('h3', I(t)), R(b))), h('section.traps', h('h3', 'Mistakes that cost marks'), h('ul', c.traps.map(t => h('li', I(t))))), h('div.row', done)];
  }
  if (k === 'formulas') return [h('p.lede', st.subj === 'm' ? 'The formula booklet is allowed in both papers. Learn the ones marked “Not in booklet”.' : 'The data booklet is allowed in both papers. Learn the ones marked “Not in booklet”.'), h('ul.fxs', c.formulas.map(f => formulaRow(f)))];
  if (k === 'worked') return c.examples.map(([q, s], i) => { const li = s.map(x => h('li', { hidden: true }, R(x))); let n = 0; const b = key('Show the first step', () => { li[n++].hidden = false; if (n >= li.length) b.remove(); else b.textContent = 'Show the next step'; }, ''); return h('section.we', h('h3', `Example ${i + 1}`), R(q, 'stem'), h('ol.steps', li), h('div.row', b)); });
  if (k === 'practice') return [stream(supply(st.id, c), (it, good) => logCheck(st.id, good), 'New numbers every time. Eight correct answers complete this part of the station.')];
  if (k === 'exam') { const p = prog(st.id); p.et = c.exam.reduce((s, q) => s + q.parts.reduce((a, x) => a + x[1], 0), 0); return [h('p.lede', 'Write your answer on paper first, then open the markscheme and give yourself marks honestly.'), ...c.exam.map((q, i) => structured(q, p.exg?.[i], (g, t, got) => { p.ex[i] = g; (p.exg ??= {})[i] = [...got]; save(); }, { label: paperName(st, q.p) }))]; }
  return [flip(c.cards.map((x, i) => ({ key: `${st.id}:${i}`, f: x[0], b: x[1] })), 'You have been through every card at this station. They will come back in your flashcard queue.')];
}
export const paperName = (st, p) => st.subj === 'm' ? (p === '1' ? 'Paper 1 style, no calculator' : 'Paper 2 style, calculator') : p === '1B' ? 'Paper 1B style, data question' : 'Paper 2 style';
/* Leitner flashcards: correct answers come back after 1, 3, 7, 16, then 35 days */
export function flip(cards, end, onend) {
  const q = [...cards], total = q.length, box = h('div.flash'); let n = 0;
  const show = () => {
    if (!q.length) { box.replaceChildren(h('p.lede', end)); onend?.(); return; } const c = q[0], face = h('div.face', { 'aria-live': 'polite' }, h('div.side', I(c.f, 'p'))), row = h('div.row');
    const grade = good => { gradeCard(c.key, good); q.shift(); if (!good) q.push(c); else n++; show(); box.querySelector('button')?.focus({ preventScroll: true }); };
    const turn = () => { face.classList.add('turned'); face.replaceChildren(h('div.side.q2', I(c.f, 'p')), h('div.side.a2', I(c.b, 'p'))); row.replaceChildren(key('Again', () => grade(false)), key('Got it', () => grade(true), 'go')); row.lastChild.focus({ preventScroll: true }); };
    row.append(key('Turn over', turn, 'go')); face.onclick = () => { if (!face.classList.contains('turned')) turn(); };
    box.replaceChildren(...[c.tag ? h('p.score', c.tag) : null, h('p.score', `${n} of ${total} known`), face, row].filter(Boolean));
  };
  show(); return box;
}

// Question cards shared by station practice, the mixed drill and the exam room.
import { h, R, I, key, rnd, shuffle } from './dom.js';
import { sci } from '../core/rich.js';
import { parse, check } from './calc.js';
import { prog, save } from '../core/store.js';

export const mcqItem = (id, c, i) => ({ kind: 'mcq', id, i, q: c.mcq[i][0], opts: shuffle([0, 1, 2, 3]), raw: c.mcq[i][1], why: c.mcq[i][2] });
export const numItem = (id, c, i) => { const g = c.gen[i](rnd); return { kind: 'num', id, i, q: g.q, a: g.a, u: g.u, s: g.s, tol: g.tol }; };
/* Endless supply for one station: unseen multiple choice first, mixed with freshly generated numbers. */
export function supply(id, c) {
  let m = [], g = [], n = 0;
  return () => { if (!m.length) m = shuffle(c.mcq.map((_, i) => i)); if (!g.length) g = shuffle(c.gen.map((_, i) => i)); return n++ % 5 < 3 || !c.gen.length ? mcqItem(id, c, m.pop()) : numItem(id, c, g.pop()); };
}
export const shown = (a, tol) => tol === 0 ? String(+a.toFixed(6)).replace('-', '−') : `$${sci(a)}$`;

/* Draws one question. done(good) runs once, after the first answer. */
export function question(item, done, o = {}) {
  let locked = false; const out = h('div.verdict', { 'aria-live': 'polite' });
  const finish = (good, text) => { locked = true; out.className = 'verdict ' + (good ? 'good' : 'bad'); out.replaceChildren(h('strong', good ? 'Correct' : 'Not this time'), R(text)); done(good); };
  if (item.kind === 'mcq') {
    const btns = item.opts.map((k, j) => h('button.opt', { type: 'button', onclick: () => { if (locked) return; btns.forEach((b, q) => { b.setAttribute('aria-disabled', 'true'); if (item.opts[q] === 0) b.classList.add('right'); }); if (k) btns[j].classList.add('wrong'); finish(k === 0, item.why); } }, h('b', 'ABCD'[j]), I(item.raw[k])));
    return h('div.q', o.tag, R(item.q, 'stem'), h('div.opts', btns), out);
  }
  const inp = h('input.ans', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Your answer', placeholder: 'Your answer', enterKeyHint: 'done' }), hint = h('p.hint', 'Fractions, pi and 1.2e5 or 1.2x10^5 all work.');
  const go = () => { if (locked) return; const v = parse(inp.value); if (!Number.isFinite(v)) { hint.textContent = 'That is not a number I can read. Try 0.25, 3/4, 2pi or 1.2e5.'; inp.focus(); return; } const good = check(v, item.a, item.tol); inp.disabled = true; hint.remove(); finish(good, `${good ? '' : `Answer: **${shown(item.a, item.tol)}** ${item.u || ''}.\n\n`}${item.s}`); };
  return h('div.q', o.tag, R(item.q, 'stem'), h('form.ansrow', { onsubmit: e => { e.preventDefault(); go(); } }, inp, item.u ? I(item.u, 'span') : null, h('button.key.go', { type: 'submit' }, 'Check')), hint, out);
}
/* A stream of questions with a running score. */
export function stream(next, log, empty) {
  const card = h('div'), score = h('p.score'), run = { ok: 0, n: 0, streak: 0 }, paint = () => { score.textContent = run.n ? `${run.ok} of ${run.n} correct${run.streak > 2 ? `, ${run.streak} in a row` : ''}` : empty; };
  const show = first => { const it = next(), nx = key('Next question', () => { show(); card.querySelector('.opt,.ans')?.focus({ preventScroll: true }); card.scrollIntoView({ block: 'nearest' }); }, 'go'); nx.hidden = true; card.replaceChildren(question(it, good => { run.n++; run.ok += good; run.streak = good ? run.streak + 1 : 0; log(it, good, run); paint(); nx.hidden = false; }), h('div.row', nx)); };
  show(true); paint(); return h('div.stream', score, card);
}
/* Structured question with markscheme and self-marking. */
export function structured(q, saved, onscore, o = {}) {
  const got = q.parts.map((_, i) => saved?.[i] ?? null), total = q.parts.reduce((s, p) => s + p[1], 0), sum = h('span');
  const paint = () => { const g = got.reduce((s, x) => s + (x || 0), 0); sum.textContent = got.some(x => x !== null) ? `${g} of ${total} marks` : `${total} marks`; };
  const parts = q.parts.map(([t, m, a], i) => {
    const ms = h('div.ms', { hidden: !o.open }, h('strong', 'Markscheme'), R(a), h('div.award', { role: 'radiogroup', 'aria-label': 'Marks you earned' }, h('span', 'Marks earned'), ...Array.from({ length: m + 1 }, (_, k) => { const b = h('button.pip', { type: 'button', role: 'radio', 'aria-checked': got[i] === k, onclick: () => { got[i] = k; b.parentNode.querySelectorAll('.pip').forEach((x, j) => x.setAttribute('aria-checked', j === k)); paint(); onscore(got.reduce((s, x) => s + (x || 0), 0), total, got); } }, k); return b; })));
    const rv = o.open ? null : h('button.link', { type: 'button', 'aria-expanded': 'false', onclick: () => { ms.hidden = !ms.hidden; rv.setAttribute('aria-expanded', !ms.hidden); rv.textContent = ms.hidden ? 'Show markscheme' : 'Hide markscheme'; } }, 'Show markscheme');
    return h('li', h('div.part', R(t), h('span.mk', `[${m}]`)), o.typed?.[i] ? h('div.typed', h('strong', 'Your answer'), h('p', o.typed[i])) : null, rv, ms);
  });
  paint(); return h('article.exq', h('div.exq-h', h('span', o.label || ''), sum), q.stem ? R(q.stem, 'stem') : null, h('ol.parts', { type: 'a' }, parts));
}
export function logCheck(id, good) { const p = prog(id); p.n++; if (good) p.ok++; save(); }

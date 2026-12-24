// Lists every audio clip the game needs, as JSON.
global.W = {};
for (const f of ['base', 'tx', 'nz']) require('../data/' + f + '.js');
const out = new Map();
const add = (pack, a, v, t, k) => { const id = [a, v, t].join('|'); if (!out.has(id)) out.set(id, { pack, a, v, t, k }); };
for (const w of Object.values(W)) {
  const two = [w.deep, w.bright];
  for (const s of w.stops) {
    const acc = s.lightStop ? w.light : w.acc;
    if (s.intro) add(s.id, w.acc, w.cast[s.who].v, s.intro, 'i');
    for (const g of s.sets) for (const x of g.w) {
      for (const v of [...two, w.others[0]]) add(s.id, acc, v, x, 'w');
      if (w.std !== acc) for (const v of two) add(s.id, w.std, v, x, 'w');
    }
    for (const m of s.mix) for (const x of m) for (const v of two) add(s.id, acc, v, x, 'w');
    for (const x of s.lines) for (const v of two) { add(s.id, acc, v, x, 'l'); if (w.std !== acc) add(s.id, w.std, v, x, 'l'); }
  }
  for (const s of w.scenes || []) for (const t of s.turns) {
    const acc = s.light ? w.light : w.acc;
    add(s.id, acc, w.cast[s.who].v, t.n, 'l'); for (const v of two) add(s.id, acc, v, t.a[0], 'l');
  }
  for (const r of w.reads || []) for (const c of r.c) for (const v of two) add(r.id, r.light ? w.light : w.acc, v, c, 'l');
  (w.phrases || []).forEach((p, i) => { const pk = w.id + 'p' + (1 + (i >> 5)); add(pk, w.acc, w.deep, p[0], 'w'); add(pk, w.acc, w.bright, p[2], 'l'); });
}
console.log(JSON.stringify([...out.values()]));

// Checks every study module: schema, TeX, generators, and syllabus coverage. Run: node tests/content.mjs
import { STATIONS, SECTORS, loadContent } from '../js/core/index.js';
import { rich, inline, tex } from '../js/core/rich.js';
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
const rng = seed => { let s = seed; const f = () => (s = (s * 16807) % 2147483647) / 2147483647; return { int: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: a => a[Math.floor(f() * a.length)] }; };
const chk = (where, h, src) => { if (h.includes('texerr')) fail(where, 'bad TeX:', src.slice(0, 160)); const t = h.replace(/<annotation[\s\S]*?<\/annotation>/g, ''); if (/\*\*|\$/.test(t.replace(/<[^>]+>/g, ''))) fail(where, 'stray markup:', src.slice(0, 160)); if (/NaN|undefined(?!<)|Infinity/.test(src) && !/tan|makes/.test(src)) fail(where, 'bad value:', src.slice(0, 160)); };
const R = (w, s) => { if (typeof s !== 'string' || !s) return fail(w, 'missing text'); chk(w, rich(s), s); };
const I = (w, s) => { if (typeof s !== 'string' || !s) return fail(w, 'missing text'); chk(w, inline(s), s); };
const n = { mcq: 0, gen: 0, exam: 0, marks: 0, cards: 0, notes: 0, formulas: 0, examples: 0 };
for (const sec of [...SECTORS, { k: 'X' }]) {
  const all = await loadContent(sec.k);
  for (const st of STATIONS.filter(s => s.sec === sec.k)) {
    const c = all[st.id], id = st.id; if (!c) { fail(id, 'no content'); continue; }
    c.notes.forEach(([h, b], i) => { I(`${id} note ${i}`, h); R(`${id} note ${i}`, b); });
    c.traps.forEach(t => I(`${id} trap`, t));
    c.formulas.forEach(([f, d, k]) => { chk(`${id} formula`, tex(f, true), f); I(`${id} formula`, d); if (k !== 0 && k !== 1) fail(id, 'booklet flag', f); });
    c.examples.forEach(([q, s]) => { R(`${id} example`, q); s.forEach(x => R(`${id} example`, x)); });
    c.mcq.forEach(([q, o, w], i) => { R(`${id} mcq ${i}`, q); if (o.length !== 4 || new Set(o).size !== 4) fail(id, 'mcq options', i); o.forEach(x => I(`${id} mcq ${i}`, x)); R(`${id} mcq ${i}`, w); });
    c.gen.forEach((g, i) => { for (let s = 1; s < 400; s++) { let q; try { q = g(rng(s * 7919)); } catch (e) { fail(id, 'gen', i, e.message); break; } if (!Number.isFinite(q.a)) { fail(id, 'gen', i, 'not finite', q.q); break; } const b0 = bad; if (s < 60) { R(`${id} gen ${i}`, q.q); R(`${id} gen ${i}`, q.s); if (q.u) I(`${id} gen ${i}`, q.u); } if (/\+-|--|\+ ?\+|NaN|undefined/.test(q.q + q.s)) fail(id, 'gen', i, 'sign/format', q.q, q.s); if (bad > b0) break; } });
    (c.exam || []).forEach((e, i) => { if (!['1', '2', '1B'].includes(e.p)) fail(id, 'exam paper', e.p); R(`${id} exam ${i}`, e.stem); e.parts.forEach(([q, m, a]) => { R(`${id} exam ${i}`, q); if (!(m > 0)) fail(id, 'marks'); R(`${id} exam ${i}`, a); n.marks += m; const t = (a.match(/✓|\((?:M|A|R)\d\)/g) || []).reduce((s, x) => s + (x === '✓' ? 1 : +x[2]), 0); if (t < m) console.log('  note', id, `exam ${i}`, `markscheme shows ${t} of ${m}:`, a.slice(0, 90)); }); });
    c.cards.forEach(([f, b]) => { I(`${id} card`, f); I(`${id} card`, b); });
    for (const k in n) if (k !== 'marks') n[k] += (c[k] || []).length;
  }
}
const refs = STATIONS.map(s => String(s.refs)).join(' ');
for (const t of ['A.1','A.2','A.3','B.1','B.2','B.3','B.5','C.1','C.2','C.3','C.4','C.5','D.1','D.2','D.3','E.1','E.3','E.4','E.5']) if (!STATIONS.some(s => s.code === t || refs.includes(t))) fail('coverage', t);
const SL = [9, 11, 8, 12, 11].flatMap((c, i) => Array.from({ length: c }, (_, j) => `SL ${i + 1}.${j + 1}`));
for (const t of SL) if (!STATIONS.some(s => s.refs.includes(t))) fail('coverage', t);
console.log(n, bad ? `${bad} problems` : 'all good'); process.exit(bad ? 1 : 0);

// Optional helpers that ask Claude. The game works without them.
const Ai = (() => {
  let sample = null, dict = null, state = 'wait'; const subs = [];
  const boot = async () => { if (!window.claude || !claude.use) { state = 'off'; subs.forEach(f => f()); return; } try { sample = await claude.use('sample'); } catch (e) { } state = sample ? 'on' : 'off'; subs.forEach(f => f()); try { dict = await claude.use('dictation'); } catch (e) { } subs.forEach(f => f()); };
  const why = e => e && e.code === 'not_granted' ? 'Claude was not given permission here, so chat stays off.' : e && e.code === 'rate_limited' ? 'Claude is busy or your limit is reached. Try again in a few minutes.' : 'Claude did not answer. Try again.';
  const parse = t => { const a = t.indexOf('{'), b = t.lastIndexOf('}'); return JSON.parse(t.slice(a, b + 1)); };
  async function json(input, o = {}) { if (!sample) throw Error('off'); const r = await sample(input, { cache: false, ...o }); return parse(r.text); }
  return { boot, json, why, get on() { return !!sample; }, get state() { return state; }, get dict() { return dict; }, sub: f => subs.push(f) };
})();

// word -> respelling, for any text
const Speller = (() => {
  let D = null; const col = { tx: 0, txl: 1, nz: 2, nzl: 3 };
  const load = async () => D || (D = await fetch('data/dict.json').then(r => { if (!r.ok) throw Error('dict'); return r.json(); }));
  const one = (raw, acc) => { if (!D) return null; const w = raw.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''); let e = D[w], suf = ''; if (!e && /'s$/.test(w)) { e = D[w.slice(0, -2)]; suf = 'z'; } if (!e && /s$/.test(w)) { e = D[w.slice(0, -1)]; suf = 'z'; } if (!e) return null; const c = e.split('|'), i = col[acc], v = c[i] || c[i - 1] || c[i], chg = v.endsWith('*'); return { re: v.replace('*', '') + suf, chg, key: c[acc.startsWith('nz') ? 5 : 4] }; };
  function line(text, acc) { const el = h('p.line'); let n = 0; text.split(/\s+/).filter(Boolean).forEach(t => { const r = one(t, acc); if (r && r.chg) n++; el.append(h('span.w' + (r && r.chg ? '.chg.foc' : ''), h('small', r && r.chg ? r.re : '\u00a0'), h('b', t)), ' '); }); el.changed = n; return el; }
  return { load, one, line };
})();

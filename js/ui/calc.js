// Reads a typed answer: 1.2e5, 1.2x10^5, 3/4, 2pi/3, sqrt(3)/2, -0.5, 45%, 1,200
export function parse(src) {
  let s = String(src).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/[×·✕]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/,(?=\d{3}(\D|$))/g, '').replace(/(\d)\s*x\s*10/g, '$1*10').replace(/%$/, '').replace(/°$/, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^' + [...m].map(c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')).replace(/\s+/g, '');
  const eq = s.match(/^[a-z]=(.+)$/); if (eq) s = eq[1]; if (!s) return NaN; let i = 0;
  const eat = t => s.startsWith(t, i) && ((i += t.length), true);
  const sum = () => { let v = prod(); for (;;) { if (eat('+')) v += prod(); else if (eat('-')) v -= prod(); else return v; } };
  const prod = () => { let v = pow(); for (;;) { if (eat('*')) v *= pow(); else if (eat('/')) v /= pow(); else if (i < s.length && /[\d.(a-z]/.test(s[i])) v *= pow(); else return v; } };
  const pow = () => { if (eat('-')) return -pow(); if (eat('+')) return pow(); const b = atom(); return eat('^') ? b ** pow() : b; };
  const atom = () => {
    const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return +m[0]; }
    if (eat('(')) { const v = sum(); if (!eat(')')) throw 0; return v; }
    for (const [n, f] of [['sqrt', Math.sqrt], ['ln', Math.log], ['log', Math.log10]]) if (eat(n)) return f(atom());
    if (eat('pi')) return Math.PI; if (eat('e')) return Math.E; throw 0;
  };
  try { const v = sum(); return i === s.length ? v : NaN; } catch { return NaN; }
}
export function check(v, a, tol = 0.02) { return Number.isFinite(v) && (tol === 0 ? Math.abs(v - a) <= 1e-6 * Math.max(1, Math.abs(a)) : Math.abs(v - a) <= Math.max(Math.abs(a) * tol, 1e-12)); }

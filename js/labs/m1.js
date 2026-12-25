import { T, M, C, group, box, cyl, ball, ring, rot, at, rod, bake, arrow, Cable, Swarm, Graph, label, glow, clear, paint, v3, clamp, num, mesh, canvasTex, screen, meter, ease } from '../core/kit.js';
import { sl, sel, btn, modes } from './util.js';

const n1 = {
  noArm: true, cam: [0, 4.2, 13], look: [0, 2.5, 0], say: 'Arithmetic adds the same step. Geometric multiplies by the same factor.',
  ctl: [sel('ty', 'Sequence', ['Arithmetic', 'Geometric']), sl('u1', 'First term u₁', 1, 20, 1, 3), sl('d', 'Common difference d', -3, 8, 1, 4, '', p => p.ty === 0), sl('r', 'Common ratio r', -0.9, 2, 0.05, 1.3, '', p => p.ty === 1), sl('n', 'Number of terms n', 1, 14, 1, 8), btn('re', 'Rebuild')],
  build(L) {
    const N = 14, w = 0.62, X = i => -4.7 + i * 0.72, sw = new Swarm(new T.BoxGeometry(1, 1, 1), paint(0xffffff, 0.4, 0.05), N, { color: '#4b8dff' }), tags = Array.from({ length: N }, () => { const t = label('', { size: 0.27 }); L.add(t); return t; }), top = 5.7; L.add(sw.m, bake(group(box(11, 0.16, 2.2, M.graphite, 0, 0.08, 0, 0.05), box(0.24, top, 0.24, M.graphite, -5.5, top / 2, 0), box(0.24, top, 0.24, M.graphite, 5.9, top / 2, 0), box(11.7, 0.24, 0.3, M.white, 0.2, top, 0, 0.05), box(11.5, 0.05, 0.34, M.steel, 0.2, top - 0.14, 0, 0))));
    const car = group(box(0.7, 0.4, 0.7, L.paint, 0, top - 0.3, 0, 0.06)), hose = mesh(new T.CylinderGeometry(0.05, 0.05, 1, 10).translate(0, -0.5, 0), M.steel, 0, top - 0.4, 0), noz = box(0.6, 0.14, 0.6, M.graphite, 0, 0, 0, 0.03); car.add(hose, noz); L.add(car); const silo = mesh(new T.CylinderGeometry(0.42, 0.42, 1, 28).translate(0, 0.5, 0), glow(C.yellow, 0.45), 5.2, 0.2, 1.4); L.add(silo, mesh(new T.CylinderGeometry(0.48, 0.48, 4, 28, 1, true), M.glass, 5.2, 2.2, 1.4), cyl(0.56, 0.6, 0.2, M.graphite, 5.2, 0.1, 1.4)); const st = label('Sₙ', { size: 0.32 }).at(5.2, 4.6, 1.4); L.add(st);
    let b = 0; const u = (p, i) => p.ty ? p.u1 * p.r ** i : p.u1 + p.d * i, S = (p, n) => { let s = 0; for (let i = 0; i < n; i++) s += u(p, i); return s; };
    return {
      u, S, on: { re() { b = 0; } }, change() { b = Math.min(b, 0.01); }, step(dt, p) {
        b = Math.min(p.n, b + dt * 3.4); const mx = Math.max(...Array.from({ length: p.n }, (_, i) => Math.abs(u(p, i))), 1), neg = Array.from({ length: p.n }, (_, i) => u(p, i)).some(v => v < 0), h = (neg ? 2 : 4) / mx, y0 = neg ? 2.5 : 0.17; let px = X(0), py = y0;
        for (let i = 0; i < N; i++) { const f = clamp(b - i, 0, 1), v = u(p, i), t = tags[i]; if (i >= p.n || f <= 0) { sw.hide(i); t.visible = false; continue; } const H = Math.max(0.02, Math.abs(v) * h * f); sw.put(i, X(i), y0 + Math.sign(v || 1) * H / 2, 0, [w, H, w * 1.5]); sw.tint(i, v < 0 ? '#f04e23' : i % 2 ? '#3f7df0' : '#1f55e0'); t.visible = true; t.text(num(v)).at(X(i), y0 + (v < 0 ? -H - 0.25 : H + 0.25), 0.5); if (f < 1 || i === p.n - 1) { px = X(i); py = y0 + (v < 0 ? 0 : H) + 0.55; } } sw.done(); car.position.x = ease(car.position.x, px, 10, dt || 0.016); const ny = Math.min(top - 0.7, py); noz.position.y = ease(noz.position.y, ny, 10, dt || 0.016); hose.scale.y = top - 0.4 - noz.position.y;
        const s = S(p, Math.floor(b)), smax = Math.max(...Array.from({ length: p.n }, (_, i) => Math.abs(S(p, i + 1))), 1); silo.scale.y = Math.max(0.01, Math.abs(s) / smax * 3.9); st.text(`S = ${num(s, 4)}`);
      },
      read(p) { return [['Last term', u(p, p.n - 1), ''], [`Sum of ${p.n} terms`, S(p, p.n), ''], ['Sum to infinity', p.ty === 0 ? 'none: arithmetic' : Math.abs(p.r) < 1 ? num(p.u1 / (1 - p.r)) : 'none: |r| ≥ 1', '']]; },
      plot(p) { const P = Array.from({ length: 14 }, (_, i) => [i + 1, S(p, i + 1)]), ys = P.map(q => q[1]), inf = p.ty && Math.abs(p.r) < 1 ? p.u1 / (1 - p.r) : null, s = [{ n: 'partial sum', p: P, dots: 1 }]; if (inf !== null) { ys.push(inf); s.push({ n: 'sum to infinity', f: () => inf, dash: 1 }); } const lo = Math.min(0, ...ys), hi = Math.max(1, ...ys); return { x: [0, 15], y: [lo * 1.1, hi * 1.15], xl: 'number of terms', yl: 'partial sum', s, m: [[p.n, S(p, p.n)]] }; }
    };
  },
  goals: [['Build an arithmetic series whose first 10 terms sum to 100', (p, s) => p.ty === 0 && p.n === 10 && s.S(p, 10) === 100], ['Build a geometric series with a sum to infinity of 20', p => p.ty === 1 && Math.abs(p.r) < 1 && Math.abs(p.u1 / (1 - p.r) - 20) < 0.01], ['Make a geometric series that alternates in sign', p => p.ty === 1 && p.r < 0]]
};

const n2 = {
  noArm: true, cam: [0, 4.6, 13], look: [0, 2.3, 0], say: 'Each stack is one year. Blue is face value and yellow is buying power.',
  ctl: [sel('ty', 'Model', ['Compound interest', 'Depreciation']), sl('PV', 'Starting value', 1000, 10000, 500, 5000, '$'), sl('r', 'Annual rate', 1, 15, 0.5, 6, '%'), sel('k', 'Compounded', ['Yearly', 'Quarterly', 'Monthly'], 0, p => p.ty === 0), sl('n', 'Years', 1, 24, 1, 8), sl('inf', 'Inflation', 0, 8, 0.5, 2, '%')],
  build(L) {
    const Y = 25, mx = 34, N = Y * mx, g = new T.CylinderGeometry(0.17, 0.17, 0.11, 18), a = new Swarm(g, M.blue, N), b = new Swarm(g, M.gold, N); L.add(a.m, b.m, bake(group(box(11.2, 0.2, 2.6, M.graphite, 0, 0.1, 0, 0.05), box(11.2, 4.6, 0.14, M.shell, 0, 2.5, -1.2, 0.04)))); const t1 = label('', { size: 0.36 }), t0 = label('', { size: 0.3 }).at(-5, 4.7, 0); L.add(t1, t0, ...[0, 6, 12, 18, 24].map(y => label('yr ' + y, { size: 0.24 }).at(-5.1 + y * 0.425, 0.1, 1.45))); let key = '', sh = 0;
    const k = p => [1, 4, 12][p.k], FV = (p, n) => p.ty ? p.PV * (1 - p.r / 100) ** n : p.PV * (1 + p.r / 100 / k(p)) ** (k(p) * n), real = (p, n) => FV(p, n) / (1 + p.inf / 100) ** n;
    return {
      FV, real, step(dt, p) { sh = Math.min(p.n + 1, sh + dt * 16); const q = JSON.stringify(p) + Math.floor(sh); if (q === key) return; key = q; const top = Math.max(FV(p, p.n), p.PV), unit = top / 32; for (let y = 0; y < Y; y++) { const on = y <= p.n && y < sh, c1 = on ? Math.round(FV(p, y) / unit) : 0, c2 = on ? Math.round(real(p, y) / unit) : 0, x = -5.1 + y * 0.425; for (let i = 0; i < mx; i++) { const j = y * mx + i; i < c1 ? a.put(j, x, 0.27 + i * 0.125, -0.4) : a.hide(j); i < c2 ? b.put(j, x, 0.27 + i * 0.125, 0.55) : b.hide(j); } } a.done(); b.done(); t1.text('$' + num(FV(p, p.n), 5)).at(clamp(-5.1 + p.n * 0.425, -4, 4.4), FV(p, p.n) / unit * 0.125 + 0.75, 0); t0.text('start $' + p.PV); }, change(kk) { if (kk !== 'n') sh = 1; },
      read(p) { const f = FV(p, p.n); return [['Final value', '$' + f.toFixed(2), ''], [p.ty ? 'Value lost' : 'Interest earned', '$' + Math.abs(f - p.PV).toFixed(2), ''], ['Real value today', '$' + real(p, p.n).toFixed(2), ''], ['Multiplier per year', FV(p, 1) / p.PV, '']]; },
      plot(p) { const hi = Math.max(FV(p, 24), p.PV); return { x: [0, 24], y: [0, hi * 1.1], xl: 'years', yl: 'value / $', s: [{ n: 'face value', f: n => FV(p, n), c: '#4b8dff' }, { n: 'real value', f: n => real(p, n), c: '#c08a00' }], m: [[p.n, FV(p, p.n)]] }; }
    };
  },
  goals: [['Double your money at 6% compounded yearly (use the fewest whole years)', (p, s) => p.ty === 0 && p.r === 6 && p.k === 0 && p.n === 12], ['Depreciate to less than half the starting value', (p, s) => p.ty === 1 && s.FV(p, p.n) < p.PV / 2], ['Find a case where interest is earned but real value falls', (p, s) => p.ty === 0 && s.real(p, p.n) < p.PV && p.n > 1]]
};

const n3 = {
  cam: [0, 4, 13], look: [0, 3, 0], noArm: true, say: 'A log answers one question: what power do I need?',
  ctl: [sl('a', 'Base a', 0.2, 4, 0.05, 2), sl('p', 'Power p', -3, 3, 0.05, 1.5), sel('mir', 'Mirror y = x', ['Show', 'Hide'])],
  build(L) {
    const G = new Graph({ w: 7.6, h: 4.75, xr: [-4, 8.5], yr: [-3.4, 4.4125] }); L.add(G.g); const e = G.curve(glow(C.orange, 0.8), 300), l = G.curve(glow(C.blue, 1), 300, 0.05, 0.12), m = G.curve(glow(0x9fb6c2, 0.4), 40, 0.02), P = G.dot(glow(C.orange, 1), 0.13, '(p, aᵖ)'), Q = G.dot(glow(C.blue, 1.2), 0.13, '(aᵖ, p)'), g = G.gantry(M.blue), link = rod(v3(), v3(1, 0, 0), 0.015, glow(C.yellow, 0.8)); L.add(link); const mir = mesh(new T.PlaneGeometry(6.6, 1.6), clear(0x9fd4e8, 0.22, { side: T.DoubleSide }), 0, 0, 0); mir.rotation.set(Math.PI / 2, 0, 0); const mg = group(mir); mg.position.set(G.X(0.5), G.Y(0.5), 0.85); mg.rotation.z = Math.atan2(G.Y(1) - G.Y(0), G.X(1) - G.X(0)); L.add(mg); let key;
    return {
      step(dt, p) { if (key !== p.a) { key = p.a; e.plot(x => p.a ** x); l.plot(x => x > 0 ? Math.log(x) / Math.log(p.a) : NaN); m.plot(x => x); } const y = p.a ** p.p; P.to(p.p, y); Q.to(y, p.p); mg.visible = m.mesh.visible = p.mir === 0; link.visible = P.visible && Q.visible && Math.abs(y - p.p) > 0.05; if (link.visible) link.set(P.position, Q.position); g.to(p.p, y, dt || 1); },
      read(p) { const y = p.a ** p.p; return [[`${p.a.toFixed(2)} to the power ${p.p.toFixed(2)}`, y, ''], ['So log base a of that', p.p, ''], ['Gradient of aˣ at x = 0', Math.log(p.a), ''], ['Growth or decay', p.a > 1 ? 'growth' : p.a === 1 ? 'constant' : 'decay', '']]; },
      plot(p) { return { x: [-3, 3], y: [0, 12], xl: 'x', yl: 'aˣ', s: [{ f: x => p.a ** x }], m: [[p.p, Math.min(12, p.a ** p.p)]] }; }
    };
  },
  goals: [['Show that log₂ 8 = 3', p => p.a === 2 && p.p === 3], ['Make the curve show exponential decay', p => p.a < 1], ['Find the base whose gradient at x = 0 is 1 (that base is e)', p => Math.abs(p.a - 2.7) < 0.051]]
};

const n4 = {
  noArm: true, cam: [1, 4.8, 12.5], look: [0, 2.3, 0], say: 'Count the blocks of each kind: 1, 3, 3, 1. That is row 3 of Pascal’s triangle.',
  ctl: [sl('a', 'Length a', 0.5, 3, 0.25, 2), sl('b', 'Length b', 0.5, 3, 0.25, 1), sl('x', 'Pull apart', 0, 100, 1, 35, '%'), sl('n', 'Power n', 2, 8, 1, 5), sl('r', 'Term r', 0, 8, 1, 2)],
  build(L) {
    const mt = [M.blue, M.orange, M.yellow, M.white], bl = []; for (let i = 0; i < 8; i++) { const c = [i & 1, i >> 1 & 1, i >> 2 & 1], k = c[0] + c[1] + c[2], b = mesh(new T.BoxGeometry(1, 1, 1), mt[k]); b.c = c; b.k = k; bl.push(b); L.add(b); } L.add(cyl(2.7, 2.9, 0.2, M.graphite, -2.9, 0.1, 0, 48)); const names = ['a³', 'a²b', 'ab²', 'b³'], tg = names.map(n => { const t = label(n, { size: 0.36 }); L.add(t); return t; });
    const tx = canvasTex(1000, 860, () => {}), bd = group(screen(5, 4.3, tx, 0, 0, 0.1), box(5.3, 4.6, 0.18, M.graphite, 0, 0, 0, 0.06), box(0.4, 0.8, 0.3, M.graphite, 0, -2.6, 0)); at(bd, 3.3, 2.85, 0, -0.18); L.add(bd); let key; const nCr = (n, r) => { let c = 1; for (let i = 0; i < r; i++) c = c * (n - i) / (i + 1); return r > n ? 0 : Math.round(c); };
    return {
      nCr, step(dt, p, t) { const s = 2.5 / (p.a + p.b), g = p.x / 100 * 0.9, sp = Math.sin(t * 0.3) * 0.25; bl.forEach(b => { const d = b.c.map(q => (q ? p.b : p.a) * s), o = b.c.map((q, i) => q ? p.a * s + d[i] / 2 + g : d[i] / 2), h = (2.5 + g) / 2; b.scale.set(...d); const X = o[0] - h, Z = h - o[2]; b.position.set(-2.9 + X * Math.cos(sp) + Z * Math.sin(sp), 0.22 + o[1], -X * Math.sin(sp) + Z * Math.cos(sp)); b.rotation.y = sp; }); [0, 1, 3, 7].forEach((i, j) => { const b = bl[i]; tg[j].at(b.position.x, b.position.y + b.scale.y * (j === 3 ? 0.5 : 0.1) + (j === 3 ? 0.3 : 0), b.position.z + (j === 3 ? 0 : b.scale.z * 0.6 + 0.2)); });
        const r = Math.min(p.r, p.n), q = p.n + '|' + r; if (q !== key) { key = q; tx.redraw((c, W, H) => { c.fillStyle = '#0d1114'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let n = 0; n <= 8; n++) for (let k = 0; k <= n; k++) { const x = W / 2 + (k - n / 2) * 106, y = 60 + n * 92, on = n === p.n, hit = on && k === r; c.fillStyle = hit ? '#ffc21a' : on ? '#1f55e0' : '#232b30'; c.beginPath(); c.roundRect(x - 46, y - 36, 92, 72, 12); c.fill(); c.fillStyle = hit ? '#14181b' : '#eef3f5'; c.font = '600 38px "Chakra Petch",sans-serif'; c.fillText(nCr(n, k), x, y + 3); } }); } },
      read(p) { const r = Math.min(p.r, p.n), pw = (b, e) => e === 0 ? '' : e === 1 ? b : b + [...String(e)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''); return [['(a + b)³ by volume', (p.a + p.b) ** 3, ''], ['a³ + 3a²b + 3ab² + b³', p.a ** 3 + 3 * p.a ** 2 * p.b + 3 * p.a * p.b ** 2 + p.b ** 3, ''], [`Coefficient ${p.n}C${r}`, nCr(p.n, r), ''], ['That term', nCr(p.n, r) + pw('a', p.n - r) + pw('b', r), '']]; },
      plot(p) { return { x: [-0.7, 8.7], y: [0, nCr(p.n, p.n >> 1) * 1.15], xl: 'r', yl: 'coefficient', s: [{ bars: 1, w: 0.75, p: Array.from({ length: p.n + 1 }, (_, r) => [r, nCr(p.n, r), r === Math.min(p.r, p.n) ? '#c08a00' : '#4b8dff']) }] }; }
    };
  },
  goals: [['Pull the cube fully apart', p => p.x === 100], ['Find the coefficient of a⁴b² in (a + b)⁶', p => p.n === 6 && p.r === 2], ['Build a cube with a total volume of 64', p => Math.abs(p.a + p.b - 4) < 1e-9]]
};
export default { n1, n2, n3, n4 };

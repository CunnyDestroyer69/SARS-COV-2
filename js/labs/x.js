import { T, M, C, group, box, cyl, ball, rod, bake, label, glow, v3, num, rot, at, meter } from '../core/kit.js';
import { sl, sel, btn, gauss } from './util.js';
const TAU = Math.PI * 2, g0 = 9.8;
const fit = P => { const n = P.length, sx = P.reduce((a, p) => a + p[0], 0), sy = P.reduce((a, p) => a + p[1], 0), sxx = P.reduce((a, p) => a + p[0] ** 2, 0), sxy = P.reduce((a, p) => a + p[0] * p[1], 0), m = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { m, c: (sy - m * sx) / n }; };
const x1 = {
  cam: [0, 3.8, 12.5], look: [0, 2.5, 0], say: 'Timing one swing is sloppy. Time ten or twenty and divide.',
  ctl: [sl('l', 'Pendulum length', 0.2, 1.6, 0.05, 0.6, 'm'), sel('n', 'Swings timed', ['1', '5', '10', '20'], 0), btn('take', 'Take a reading'), btn('clr', 'Clear data')],
  build(L) {
    const s = 2.6, top = 5; L.add(bake(group(box(6, 0.2, 2, M.graphite, 0, 0.1, 0, 0.05), box(0.24, top, 0.4, M.graphite, -2.2, top / 2, 0, 0.04), box(3, 0.22, 0.4, M.white, -0.9, top + 0.1, 0, 0.05), box(0.3, 0.3, 0.4, L.paint, 0, top - 0.02, 0, 0.04)))); const bob = ball(0.26, M.steel), str = rod(v3(), v3(0, 1, 0), 0.016, M.black); L.add(bob, str); for (let i = 0; i <= 16; i++) L.add(box(i % 5 ? 0.12 : 0.24, 0.02, 0.05, M.yellow, -2, top - i * 0.1 * s, 0.22, 0)); const gate = group(box(0.14, 0.7, 0.14, M.black, -0.5, 0, 0), box(0.14, 0.7, 0.14, M.black, 0.5, 0, 0), box(1.2, 0.14, 0.2, M.black, 0, -0.38, 0)); L.add(gate); const mt = meter('Stopwatch', 2); at(mt, 3, 2.4, 0.4, -0.3); L.add(mt, box(0.14, 2, 0.14, M.steel, 3, 1, 0.3));
    let ph = 0, D = [], last = 0; const N = [1, 5, 10, 20], T0 = l => TAU * Math.sqrt(l / g0), best = () => D.length < 2 || new Set(D.map(d => d[0])).size < 2 ? null : (() => { const P = D.map(d => [d[0], d[1]]), f = fit(P), S = [...D].sort((a, b) => a[0] - b[0]), a = S[0], b = S.at(-1), hi = (b[1] + b[2] - a[1] + a[2]) / (b[0] - a[0]), lo = (b[1] - b[2] - a[1] - a[2]) / (b[0] - a[0]); return { ...f, hi, lo, g: TAU ** 2 / f.m, u: (hi - lo) / 2 / f.m * 100 }; })();
    return {
      best, get D() { return D; }, on: { take(p) { const n = N[p.n], t = n * T0(p.l) + gauss() * 0.09, T = t / n, dT = 0.2 / n; last = t; D.push([p.l, T * T, 2 * T * dT]); L.say(`${n} swing${n > 1 ? 's' : ''}: ${t.toFixed(2)} s ± 0.20 s, so T = ${T.toFixed(3)} ± ${dT.toFixed(3)} s.`); }, clr() { D = []; } },
      step(dt, p) { ph += TAU / T0(p.l) * dt; const th = 0.2 * Math.cos(ph), l = p.l * s; bob.position.set(Math.sin(th) * l, top - 0.15 - Math.cos(th) * l, 0); str.set(v3(0, top - 0.15, 0), bob.position); gate.position.set(0, top - 0.15 - l, 0); mt.show(last ? last.toFixed(2) + ' s' : 'ready'); },
      read() { const b = best(); return [['Readings', D.length, ''], ['Best-fit gradient', b ? b.m : NaN, 's² m⁻¹'], ['g = 4π²/gradient', b ? b.g : NaN, 'm s⁻²'], ['Uncertainty in g', b ? b.u : NaN, '%']]; },
      plot() { const b = best(), top2 = 7.5, s0 = [{ p: D, dots: 1, n: 'readings' }]; if (b) { const S = [...D].sort((a, c) => a[0] - c[0]), a = S[0], z = S.at(-1), line = (m, x0, y0) => [[0, y0 - m * x0], [1.7, y0 + m * (1.7 - x0)]]; s0.push({ n: 'best fit', p: [[0, b.c], [1.7, b.c + 1.7 * b.m]] }, { n: 'steepest', p: line(b.hi, a[0], a[1] - a[2]), dash: 1 }, { n: 'shallowest', p: line(b.lo, a[0], a[1] + a[2]), dash: 1 }); } return { x: [0, 1.7], y: [0, top2], xl: 'length / m', yl: 'T² / s²', s: s0 }; }
    };
  },
  goals: [['Take readings at five or more different lengths', (p, s) => new Set(s.D.map(d => d[0])).size >= 5], ['Get the uncertainty in g below 3%', (p, s) => { const b = s.best(); return b && b.u > 0 && b.u < 3; }], ['Measure g within 0.2 m s⁻² from at least five readings', (p, s) => { const b = s.best(); return b && s.D.length >= 5 && Math.abs(b.g - 9.8) < 0.2; }]]
};
export default { x1 };

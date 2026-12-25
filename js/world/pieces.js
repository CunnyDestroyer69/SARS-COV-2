// The large moving exhibit at the back of each bay. Each returns { g, tick(dt, t) } and stands on the floor at the origin.
import { T, M, C, group, box, cyl, ball, ring, rot, at, mesh, pipe, rod, bake, glow, clear, Swarm, v3, lerp } from '../core/kit.js';
const b = (w, h, d, m, x, y, z) => box(w, h, d, m, x, y, z, 0);
const base = (r, m = M.graphite) => cyl(r, r + 0.25, 0.4, m, 0, 0.2, 0, 40);
const live = m => { m.userData.live = 1; return m; };

export const PIECES = {
  A() { // cart on a vertical loop
    const pts = []; for (let i = 0; i <= 90; i++) { const u = i / 90; if (u < 0.25) pts.push([-6 + u * 24, 0.9 + (0.25 - u) ** 2 * 80, 0]); else if (u < 0.75) { const a = (u - 0.25) * 4 * Math.PI; pts.push([Math.sin(a) * 2.7, 3.6 - Math.cos(a) * 2.7, -0.7 + (u - 0.25) * 2.8]); } else pts.push([(u - 0.75) * 24, 0.9 + (u - 0.75) ** 2 * 60, 0.7]); }
    const cv = new T.CatmullRomCurve3(pts.map(p => v3(...p))), g = group(), st = group(mesh(new T.TubeGeometry(cv, 220, 0.11, 6), M.steel), mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => v3(p[0], p[1], p[2] + 0.4))), 220, 0.11, 6), M.steel));
    for (const x of [-5.6, -4.4, 4.4, 5.6]) st.add(b(0.16, 5, 0.16, M.graphite, x, x > 0 ? 1.1 : 1.3, x > 0 ? 0.9 : 0.2)); st.add(b(12.4, 0.2, 2.4, M.graphite, 0, 0.1, 0.2)); for (const y of [2, 5]) st.add(b(0.18, 7, 0.18, M.orange, -3.3, 3.5, 0.2), b(0.18, 7, 0.18, M.orange, 3.3, 3.5, 0.2)); st.add(b(6.8, 0.2, 0.2, M.orange, 0, 7, 0.2)); st.children.slice(2, 6).forEach(m => { m.scale.y = 0.55; });
    g.add(bake(st)); const cart = live(b(0.9, 0.45, 0.7, M.orange)); cart.add(b(0.5, 0.3, 0.5, M.white, 0, 0.3, 0)); g.add(cart); let u = 0; const p = v3(), q = v3();
    return { g, tick(dt) { cv.getPointAt(u, p); const v = Math.sqrt(Math.max(6, 2 * 9.8 * (7.6 - p.y))); u = (u + v * dt / 34) % 1; cv.getPointAt(u, p); cv.getTangentAt(u, q); const a = Math.atan2(q.y, q.x); cart.position.set(p.x - Math.sin(a) * 0.35, p.y + Math.cos(a) * 0.35, p.z + 0.2); cart.rotation.z = a; } };
  },
  B() { // giant gas cylinder with a working piston
    const g = group(bake(group(base(2.7), cyl(2.3, 2.3, 0.3, M.orange, 0, 0.55, 0, 40), cyl(2.3, 2.3, 0.35, M.graphite, 0, 7.6, 0, 40), ...[0, 1, 2, 3].map(i => cyl(0.1, 0.1, 7.2, M.steel, Math.cos(i * 1.571 + 0.78) * 2.25, 4, Math.sin(i * 1.571 + 0.78) * 2.25, 10))))), glass = mesh(new T.CylinderGeometry(2.05, 2.05, 6.7, 40, 1, true), M.glass, 0, 4, 0);
    const pis = live(cyl(2, 2, 0.4, M.orange, 0, 5, 0, 40)), rodm = live(cyl(0.22, 0.22, 4, M.steel, 0, 2.2, 0, 14)); pis.add(rodm); const N = 80, w = new Swarm(new T.SphereGeometry(0.15, 10, 8), M.yellow, N), P = Array.from({ length: N }, () => ({ p: v3((Math.random() - 0.5) * 2.4, 1 + Math.random() * 3, (Math.random() - 0.5) * 2.4), v: v3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize() })); g.add(glass, pis, w.m);
    return { g, tick(dt, t) { const y = 3.9 + Math.sin(t * 0.7) * 1.5, sp = 5 - (y - 3.9) * 1.1; pis.position.y = y; P.forEach((o, i) => { o.p.addScaledVector(o.v, sp * dt); const r = Math.hypot(o.p.x, o.p.z); if (r > 1.85) { const nx = o.p.x / r, nz = o.p.z / r, d = o.v.x * nx + o.v.z * nz; if (d > 0) { o.v.x -= 2 * d * nx; o.v.z -= 2 * d * nz; } o.p.x = nx * 1.84; o.p.z = nz * 1.84; } if (o.p.y > y - 0.36) { o.p.y = y - 0.37; o.v.y = -Math.abs(o.v.y); } if (o.p.y < 0.88) { o.p.y = 0.89; o.v.y = Math.abs(o.v.y); } w.put(i, o.p.x, o.p.y, o.p.z); }); w.done(); } };
  },
  C() { // pendulum wave: 15 pendulums whose lengths give 20..34 swings a minute
    const g = group(bake(group(b(12, 0.2, 2.6, M.graphite, 0, 0.1, 0), b(0.3, 8, 0.3, M.graphite, -5.8, 4, 0), b(0.3, 8, 0.3, M.graphite, 5.8, 4, 0), b(12, 0.35, 0.5, M.orange, 0, 8, 0)))), N = 15, r = [], s = new Swarm(new T.SphereGeometry(0.3, 18, 12), M.yellow, N), c = new Swarm(new T.CylinderGeometry(0.018, 0.018, 1, 5), M.steel, N), q = new T.Quaternion(), X = v3(1, 0, 0);
    for (let i = 0; i < N; i++) { const f = (20 + i) / 60; r.push({ f, l: 9.8 / (4 * Math.PI ** 2 * f * f) * 2.15 }); s.m.setColorAt(i, new T.Color(C.orange).lerp(new T.Color(C.yellow), i / N)); } g.add(s.m, c.m);
    return { g, tick(dt, t) { r.forEach((o, i) => { const a = 0.26 * Math.cos(2 * Math.PI * o.f * t), x = -5 + i * 10 / 14, y = 7.85 - Math.cos(a) * o.l, z = Math.sin(a) * o.l; s.put(i, x, y, z); q.setFromAxisAngle(X, -a); c.put(i, x, (7.85 + y) / 2, z / 2, [1, o.l, 1], q); }); s.done(); c.done(); } };
  },
  D() { // orrery with Kepler periods
    const g = group(bake(group(base(1.5), cyl(0.16, 0.3, 3, M.steel, 0, 1.9, 0, 16)))), sun = live(ball(0.95, glow(0xffb45a, 1.1), 0, 3.9, 0, 28)); g.add(sun); const R = [1.9, 2.8, 3.9, 5.3], m = [M.shell, M.orange, M.blue, M.gold], s = [0.22, 0.3, 0.36, 0.55], P = R.map((r, i) => { const o = live(ring(r, 0.03, M.steel, 0, 3.9, 0, 72)); o.rotation.x = Math.PI / 2; const p = live(ball(s[i], m[i], 0, 0, 0, 20)), a = live(rod(v3(0, 3.9, 0), v3(r, 3.9, 0), 0.04, M.graphite)); g.add(o, p, a); return { r, p, a, w: 1.5 / (r / 1.9) ** 1.5 }; }); const saturn = live(ring(0.9, 0.08, M.white, 0, 0, 0, 40)); saturn.rotation.x = 1.2; P[3].p.add(saturn);
    return { g, tick(dt, t) { P.forEach((o, i) => { const a = o.w * t + i * 2; o.p.position.set(Math.cos(a) * o.r, 3.9, Math.sin(a) * o.r); o.a.position.set(Math.cos(a) * o.r / 2, 3.9, Math.sin(a) * o.r / 2); o.a.rotation.set(0, -a, Math.PI / 2, 'YXZ'); }); } };
  },
  E() { // reactor vessel with a blue glow and an atom above it
    const rods = []; for (let i = 0; i < 19; i++) { const r = i === 0 ? 0 : i < 7 ? 0.8 : 1.55, a = i < 7 ? i * Math.PI / 3 : (i - 7) * Math.PI / 6; rods.push(cyl(0.16, 0.16, 2.6, i % 4 ? glow(0x59d98a, 0.45) : M.yellow, Math.cos(a) * r, i % 4 ? 1.8 : 2.4, Math.sin(a) * r, 10)); }
    const g = group(bake(group(base(2.8), ...rods, rot(ring(2.4, 0.16, M.orange, 0, 3.4, 0, 48), Math.PI / 2)))), w = mesh(new T.CylinderGeometry(2.35, 2.35, 3, 40), clear(0x2f8cff, 0.34, { emissive: 0x1c6cff, emissiveIntensity: 0.7 }), 0, 1.95, 0); g.add(w); const atom = group(ball(0.42, M.orange, 0.2, 0, 0, 16), ball(0.42, M.shell, -0.2, 0.15, 0.1, 16), ball(0.42, M.orange, 0, -0.2, -0.2, 16), ball(0.42, M.shell, 0.05, 0.2, -0.25, 16)); atom.position.y = 6.1; g.add(atom); const el = [0, 1, 2].map(i => { const o = group(ring(1.9, 0.03, M.steel, 0, 0, 0, 56), ball(0.16, M.blue)); o.rotation.set(1.2, i * 1.05, 0); atom.add(o); return o; });
    return { g, tick(dt, t) { atom.rotation.y = t * 0.3; el.forEach((o, i) => { const a = t * (1.8 + i * 0.3); o.children[1].position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0); }); w.material.emissiveIntensity = 0.7; } };
  },
  1() { // geometric tower: blocks scaled by the same ratio
    const g = group(base(2.4)), tw = group(); let y = 0.4; for (let i = 0; i < 11; i++) { const s = 2.6 * 0.8 ** i, m = b(s, s, s, [M.blue, M.white, M.yellow][i % 3], 0, y + s / 2, 0); m.k = i; y += s; tw.add(m); } g.add(tw);
    return { g, tick(dt, t) { tw.children.forEach(m => { m.rotation.y = Math.sin(t * 0.4) * 0.09 * m.k + t * 0.05; }); } };
  },
  2() { // pin surface that shows z = f(x, y)
    const N = 25, s = new Swarm(new T.BoxGeometry(0.2, 1, 0.2), M.white, N * N, { color: '#ffffff', shadow: false }), g = group(b(7.2, 0.5, 7.2, M.graphite, 0, 0.25, 0), b(7.6, 0.2, 7.6, M.blue, 0, 0.1, 0), s.m), lo = new T.Color(C.blue), mid = new T.Color(0xe9ecea), hi = new T.Color(C.yellow), c = new T.Color(); let f = 0;
    return { g, tick(dt, t) { if (f++ % 2) return; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i - 12) * 0.27, z = (j - 12) * 0.27, r = Math.hypot(x, z), h = 1.9 + 1.25 * Math.sin(r * 1.7 - t * 1.4) * Math.exp(-r * 0.16) + 0.5 * Math.cos(x * 1.1 + t * 0.5); s.put(i * N + j, x, 0.5 + h / 2, z, [1, h, 1]); s.m.setColorAt(i * N + j, (k => k < 1 ? c.copy(lo).lerp(mid, k) : c.copy(mid).lerp(hi, k - 1))(Math.min(2, Math.max(0, (h - 0.8) / 1.15)))); } s.done(); s.m.instanceColor.needsUpdate = true; } };
  },
  3() { // armillary: great circles and a polyhedron
    const g = group(bake(group(base(2), cyl(0.2, 0.4, 1.1, M.steel, 0, 0.9, 0, 16)))), a = group(), rr = [3, 2.55, 2.1].map((r, i) => { const o = group(rot(ring(r, 0.1, [M.blue, M.white, M.yellow][i], 0, 0, 0, 72), 0)); a.add(o); return o; }), ico = mesh(new T.IcosahedronGeometry(1.15, 0), new T.MeshStandardMaterial({ color: C.blue, roughness: 0.35, flatShading: true })); a.add(ico); a.position.y = 4.5; g.add(a);
    return { g, tick(dt, t) { rr[0].rotation.set(t * 0.3, t * 0.1, 0); rr[1].rotation.set(0.6, t * 0.42, t * 0.2); rr[2].rotation.set(t * -0.5, 0.4, t * 0.33); ico.rotation.set(t * 0.4, t * 0.5, 0); } };
  },
  4() { // bell curve of pistons: bars settle into a normal shape
    const N = 17, bars = Array.from({ length: N }, (_, i) => { const x = i - 8, m = live(cyl(0.27, 0.27, 1, Math.abs(x) < 3 ? M.blue : Math.abs(x) < 6 ? M.white : M.yellow, x * 0.66, 0.5, 0, 18)); m.z = 5.8 * Math.exp(-(x * x) / 18); return m; }), g = group(b(12.2, 0.4, 2.2, M.graphite, 0, 0.2, 0), ...bars);
    return { g, tick(dt, t) { bars.forEach((m, i) => { const h = m.z * (1 + 0.16 * Math.sin(t * 1.3 + i * 0.7)) + 0.25; m.scale.y = h; m.position.y = 0.4 + h / 2; }); } };
  },
  5() { // solid of revolution built from slices
    const N = 24, f = y => 0.75 + 0.95 * Math.sin(y * 0.85) ** 2 + 0.16 * y, H = 6.4, sl = Array.from({ length: N }, (_, i) => { const y = (i + 0.5) / N * H, r = f(y); return live(cyl(r, r, H / N * 0.86, i % 2 ? M.blue : M.white, 0, 0.5 + y, 0, 30)); }), g = group(base(2.4), ...sl);
    return { g, tick(dt, t) { const k = (Math.sin(t * 0.55) + 1) / 2; sl.forEach((m, i) => { m.position.y = 0.5 + (i + 0.5) / N * H * (1 + 0.22 * k); m.position.x = Math.sin(i * 0.5 + t) * 0.14 * k; }); } };
  }
};

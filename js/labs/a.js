import { T, M, C, group, box, cyl, ball, ring, cone, rot, at, rod, bake, arrow, Cable, Swarm, label, glow, clear, v3, clamp, num, mesh, canvasTex, decal } from '../core/kit.js';
import { sl, sel, btn, modes, rand } from './util.js';
const g0 = 9.8;

const a1 = {
  cam: [0.6, 4.2, 14.2], look: [0, 2.2, 0], say: 'Horizontal speed never changes in flight. Watch the blue arrow.',
  ctl: [sl('u', 'Launch speed', 5, 25, 0.5, 18, 'm s⁻¹'), sl('th', 'Launch angle', 0, 85, 1, 40, '°'), sl('h', 'Launch height', 0, 10, 1, 0, 'm'), sel('drag', 'Fluid resistance', ['Off', 'On']), btn('fire', 'Fire'), btn('move', 'Move target')],
  build(L) {
    const k = 0.17, x0 = -5.3, lift = group(), tower = box(0.9, 1, 0.9, M.graphite), gun = group(rot(cyl(0.2, 0.26, 1.2, L.paint, 0.45, 0, 0), 0, 0, -Math.PI / 2), rot(cyl(0.3, 0.3, 0.2, M.graphite, 1, 0, 0), 0, 0, -Math.PI / 2), ball(0.34, M.white));
    const cradle = group(box(0.2, 0.5, 0.18, M.steel, 0, -0.1, 0.36), box(0.2, 0.5, 0.18, M.steel, 0, -0.1, -0.36));
    lift.add(gun, cradle); L.add(tower, lift);
    const rail = group(box(11.4, 0.06, 1.3, M.shell, 0.2, 0.03, 0, 0.02)); for (let m = 0; m <= 60; m += 10) { rail.add(box(0.04, 0.03, 1.3, M.graphite, x0 + m * k, 0.07, 0, 0)); L.add(label(m + ' m', { size: 0.24 }).at(x0 + m * k, 0.12, 0.95)); } L.add(bake(rail));
    const tgt = group(rot(ring(0.42, 0.06, glow(C.yellow, 0.8)), Math.PI / 2), rot(ring(0.2, 0.05, glow(C.red, 0.8)), Math.PI / 2)); L.add(tgt);
    const b = ball(0.16, M.yellow), aV = arrow(C.orange, 0.05, 'v'), aX = arrow(C.blue, 0.045, 'v_x'), aY = arrow(C.teal, 0.045, 'v_y'); L.add(b, aV, aX, aY);
    const path = new Cable(320, 0.035, glow(C.orange, 0.8)), aim = new Cable(60, 0.012, glow(0x8fa0a8, 0.3)); L.add(path.mesh, aim.mesh);
    const ghosts = new Swarm(new T.SphereGeometry(0.09, 12, 8), glow(C.yellow, 0.4), 60); L.add(ghosts.m);
    let s, tr, vx, vy, hist, shots = [], tx = 38, hit = false, H = 0;
    const init = p => { s = { t: 0, x: 0, y: p.h, vx: p.u * Math.cos(p.th * Math.PI / 180), vy: p.u * Math.sin(p.th * Math.PI / 180), on: false, H: p.h }; H = p.h; tr = []; vx = []; vy = []; hist = 0; for (let i = 0; i < 60; i++) ghosts.hide(i); ghosts.done(); };
    const pose = p => {
      const y = p.h * k; tower.scale.y = Math.max(0.05, y + 0.2); tower.position.set(x0, (y + 0.2) / 2 - 0.05, 0); lift.position.set(x0, y + 0.42, 0); gun.rotation.z = p.th * Math.PI / 180;
      const u = p.u, t = p.th * Math.PI / 180; aim.set(Array.from({ length: 60 }, (_, i) => { const q = i * 0.075, Y = p.h + u * Math.sin(t) * q - g0 / 2 * q * q; return Y < 0 || i > 14 ? null : [x0 + u * Math.cos(t) * q * k, 0.25 + Y * k, 0]; }));
    };
    init(L.p); pose(L.p); tgt.position.set(x0 + tx * k, 0.1, 0);
    return {
      get hit() { return hit; }, get shots() { return shots; },
      on: { fire(p) { init(p); hit = false; s.on = true; s.p = { ...p }; }, move() { tx = Math.round(rand(15, 55)); hit = false; tgt.position.x = x0 + tx * k; } },
      change(key, p) { if (!s.on) init(p); pose(p); },
      step(dt, p) {
        if (s.on) for (let n = 0, h = dt / 4; n < 4 && s.on; n++) {
          const v = Math.hypot(s.vx, s.vy), c = s.p.drag ? 0.018 * v : 0; const ax = -c * s.vx, ay = -g0 - c * s.vy;
          s.x += s.vx * h + ax * h * h / 2; s.y += s.vy * h + ay * h * h / 2; s.vx += ax * h; s.vy += ay * h; s.t += h;
          if (s.y <= 0) { s.y = 0; s.on = false; s.R = s.x; hit = Math.abs(s.x - tx) < 2.5; shots.push({ ...s.p, R: s.x }); L.say(hit ? `Direct hit at ${num(s.x)} m.` : `Landed at ${num(s.x)} m. The target is at ${tx} m.`); }
        }
        if (s.on && dt) { tr.push([x0 + s.x * k, 0.25 + s.y * k, 0]); vx.push([s.t, s.vx]); vy.push([s.t, s.vy]); if (s.t > hist * 0.25 && hist < 60) { ghosts.put(hist++, x0 + s.x * k, 0.25 + s.y * k, 0); ghosts.done(); } if (tr.length > 318) tr.splice(0, 1); }
        path.mesh.visible = tr.length > 1; if (path.mesh.visible) path.set(tr);
        b.position.set(x0 + s.x * k, 0.25 + s.y * k, 0); const q = 0.075; aV.set(b.position, v3(s.vx * q, s.vy * q)); aX.set(b.position, v3(s.vx * q, 0)); aY.set(b.position, v3(0, s.vy * q));
      },
      read: () => [['Time', s.t, 's'], ['Range so far', s.x, 'm'], ['Height', s.y, 'm'], ['Speed', Math.hypot(s.vx, s.vy), 'm s⁻¹']],
      plot: () => ({ x: [0, Math.max(2, s.t)], y: [-26, 26], xl: 'time / s', yl: 'velocity / m s⁻¹', s: [{ n: 'horizontal', p: vx, c: '#4b8dff' }, { n: 'vertical', p: vy, c: '#1f9e8f' }] })
    };
  },
  goals: [['Land the ball in the target ring', (p, s) => s.hit], ['Fire at the angle that gives the greatest range from ground level', (p, s) => s.shots.some(q => q.h === 0 && !q.drag && q.th === 45)],
    ['Reach the same range with two different angles at one speed', (p, s) => s.shots.some((a, i) => s.shots.some((b, j) => j > i && !a.drag && !b.drag && a.h === 0 && b.h === 0 && a.u === b.u && Math.abs(a.th - b.th) > 8 && Math.abs(a.R - b.R) < 1))]]
};

const a2 = {
  cam: [0, 4, 13], look: [0, 1.9, 0], say: 'Pick a rig: ramp, collision track or spinning table.',
  ctl: [sel('mode', 'Rig', ['Ramp', 'Collision', 'Circular']),
    sl('th', 'Ramp angle', 0, 50, 1, 20, '°', p => p.mode === 0), sl('m', 'Block mass', 0.5, 5, 0.5, 2, 'kg', p => p.mode === 0), sl('mus', 'Static μ', 0.1, 0.9, 0.05, 0.5, '', p => p.mode === 0), sl('mud', 'Dynamic μ', 0.05, 0.8, 0.05, 0.3, '', p => p.mode === 0),
    sl('m1', 'Mass A', 0.5, 4, 0.5, 2, 'kg', p => p.mode === 1), sl('m2', 'Mass B', 0.5, 4, 0.5, 1, 'kg', p => p.mode === 1), sl('u1', 'Speed of A', 1, 6, 0.5, 4, 'm s⁻¹', p => p.mode === 1), sl('u2', 'Velocity of B', -4, 2, 0.5, 0, 'm s⁻¹', p => p.mode === 1), sel('e', 'Collision', ['Elastic', 'Partly inelastic', 'Stick together'], 0, p => p.mode === 1), btn('go', 'Launch', p => p.mode === 1),
    sl('r', 'Radius', 0.5, 2.5, 0.1, 1.5, 'm', p => p.mode === 2), sl('v', 'Speed', 1, 8, 0.2, 3, 'm s⁻¹', p => p.mode === 2), sl('mc', 'Mass', 0.5, 4, 0.5, 1, 'kg', p => p.mode === 2), btn('cut', 'Cut the string', p => p.mode === 2)],
  build(L) {
    const G = [group(), group(), group()], show = modes(G); L.add(...G);
    // ramp
    const piv = at(group(box(8, 0.16, 1.8, M.steel, 4, 0, 0, 0.04), box(8, 0.05, 1.4, M.wood, 4, 0.1, 0, 0.01)), -4, 0.35, 0), blk = box(1, 0.8, 1, L.paint, 0, 0.53, 0, 0.08); piv.add(blk);
    const jack = rod(v3(), v3(0, 1, 0), 0.12, M.graphite); G[0].add(piv, jack, box(8.6, 0.16, 2, M.graphite, 0, 0.08, 0, 0.04), rot(cyl(0.2, 0.2, 2, M.graphite, -4, 0.35, 0), Math.PI / 2));
    const fW = arrow(C.red, 0.055, 'weight'), fN = arrow(C.blue, 0.055, 'normal'), fF = arrow(C.teal, 0.055, 'friction'); G[0].add(fW, fN, fF); let rs = 7, rv = 0, slip = false;
    // collision
    G[1].add(bake(group(box(11, 0.24, 0.7, M.steel, 0, 0.9, 0, 0.06), box(0.3, 0.9, 0.9, M.graphite, -4.6, 0.42, 0), box(0.3, 0.9, 0.9, M.graphite, 4.6, 0.42, 0), box(0.16, 0.7, 0.8, M.yellow, -5.5, 1.2, 0), box(0.16, 0.7, 0.8, M.yellow, 5.5, 1.2, 0))));
    const cart = m => { const b = box(1, 0.5, 0.8, m, 0, 0.35, 0, 0.08), w = box(0.5, 0.25, 0.5, M.graphite, 0, 0.7, 0, 0.03), g = group(b, w, box(1.1, 0.12, 0.9, M.black, 0, 0.06, 0, 0.03)); g.load = w; g.position.y = 1.06; return g; };
    const A = cart(M.orange), B = cart(M.blue), pA = arrow(C.orange, 0.06, 'p'), pB = arrow(C.blue, 0.06, 'p'); G[1].add(A, B, pA, pB); let c, stuck = false, bounced = false;
    const reset = p => { c = { x1: -3.8, x2: 1.2, v1: 0, v2: 0, t: 0, run: false, done: false, h: [] }; A.load.scale.y = p.m1; B.load.scale.y = p.m2; A.load.position.y = 0.6 + p.m1 * 0.125; B.load.position.y = 0.6 + p.m2 * 0.125; };
    // circular
    G[2].add(cyl(3.4, 3.4, 0.12, M.white, 0, 0.5, 0, 64), cyl(0.5, 0.8, 0.5, M.graphite, 0, 0.22, 0), cyl(0.09, 0.09, 1.1, M.steel, 0, 1, 0)); const puck = cyl(0.26, 0.26, 0.24, L.paint, 0, 0.7, 0), str = rod(v3(), v3(1, 0, 0), 0.018, M.black), aF = arrow(C.red, 0.055, 'F'), aV = arrow(C.teal, 0.055, 'v'), tail = new Cable(140, 0.025, glow(C.yellow, 0.7), 6, v3(0, 1, 0)); G[2].add(puck, str, aF, aV, tail.mesh);
    let ph = 0, free = null, tr = [], cutOnce = false;
    reset(L.p); show(0);
    return {
      get slip() { return slip; }, get stuck() { return stuck; }, get cut() { return cutOnce; }, get bounced() { return bounced; },
      on: { go(p) { reset(p); c.run = true; c.v1 = p.u1; c.v2 = p.u2; c.p0 = p.m1 * p.u1 + p.m2 * p.u2; c.k0 = (p.m1 * p.u1 ** 2 + p.m2 * p.u2 ** 2) / 2; }, cut() { if (!free) { free = { x: puck.position.x, z: puck.position.z, vx: -Math.sin(ph), vz: Math.cos(ph) }; cutOnce = true; L.say('No force, so it leaves along the tangent at constant velocity.'); setTimeout(() => { free = null; tr = []; }, 2600); } } },
      change(k, p) { show(p.mode); if (['m1', 'm2', 'mode'].includes(k)) reset(p); },
      step(dt, p) {
        if (p.mode === 0) {
          const t = p.th * Math.PI / 180; piv.rotation.z = t; const top = v3(-4 + 6.5 * Math.cos(t), 0.3 + 6.5 * Math.sin(t), 0); jack.set(v3(2.8, 0.1, 0), top);
          const mud = Math.min(p.mud, p.mus); if (!slip && Math.tan(t) > p.mus) slip = true; if (slip && rv <= 0 && Math.tan(t) <= p.mus) slip = false;
          const a = slip ? g0 * (Math.sin(t) - mud * Math.cos(t)) : 0; rv = Math.max(0, rv + a * dt); if (rv === 0 && a <= 0) slip = false; rs -= rv * dt * 0.6; if (rs < 0.7) { rs = 7; rv = 0; } blk.position.x = rs;
          const W = p.m * g0, s = 0.045, c0 = v3(-4 + rs * Math.cos(t) - 0.53 * Math.sin(t), 0.35 + rs * Math.sin(t) + 0.53 * Math.cos(t), 0.62); fW.set(c0, v3(0, -W * s, 0)); fN.set(c0, v3(-Math.sin(t), Math.cos(t)).multiplyScalar(W * Math.cos(t) * s)); const F = slip ? mud * W * Math.cos(t) : W * Math.sin(t); fF.set(c0, v3(Math.cos(t), Math.sin(t)).multiplyScalar(F * s * 1.6));
        } else if (p.mode === 1) {
          if (c.run) { c.t += dt; c.x1 += c.v1 * dt * 0.7; c.x2 += c.v2 * dt * 0.7;
            if (!c.done && c.x2 - c.x1 < 1.08) { c.done = true; const e = [1, 0.5, 0][p.e], M1 = p.m1, M2 = p.m2, cm = (M1 * c.v1 + M2 * c.v2) / (M1 + M2), rel = c.v1 - c.v2; c.v1 = cm - e * M2 * rel / (M1 + M2); c.v2 = cm + e * M1 * rel / (M1 + M2); if (p.e === 2) stuck = true; if (c.v1 < -0.05) bounced = true; }
            c.h.push([c.t, p.m1 * c.v1, p.m2 * c.v2]); if (Math.abs(c.x1) > 4.9 || Math.abs(c.x2) > 4.9 || c.t > 9) c.run = false; }
          A.position.x = c.x1; B.position.x = c.x2; pA.set(v3(c.x1, 2.3, 0), v3(p.m1 * c.v1 * 0.14)); pB.set(v3(c.x2, 2.75, 0), v3(p.m2 * c.v2 * 0.14));
        } else {
          const R = p.r * 1.2; if (!free) { ph += p.v / p.r * dt; puck.position.set(R * Math.cos(ph), 0.7, R * Math.sin(ph)); } else { free.x += free.vx * p.v * dt * 1.2; free.z += free.vz * p.v * dt * 1.2; const d = Math.hypot(free.x, free.z); puck.position.set(free.x, d < 3.4 ? 0.7 : 0.14, free.z); if (d > 5.6) free.vx = free.vz = 0; }
          tr.push([puck.position.x, 0.6, puck.position.z]); if (tr.length > 138) tr.shift(); tail.set(tr); str.visible = !free; if (!free) str.set(v3(0, 0.8, 0), puck.position); const F = p.mc * p.v ** 2 / p.r;
          aF.visible = !free; if (!free) aF.set(puck.position, v3(-Math.cos(ph), 0, -Math.sin(ph)).multiplyScalar(clamp(F * 0.05, 0.3, R))); aV.set(puck.position, v3(free ? free.vx : -Math.sin(ph), 0, free ? free.vz : Math.cos(ph)).multiplyScalar(p.v * 0.25));
        }
      },
      read(p) {
        if (p.mode === 0) { const t = p.th * Math.PI / 180, W = p.m * g0, N = W * Math.cos(t); return [['Normal force', N, 'N'], ['Pull down slope', W * Math.sin(t), 'N'], ['Max static friction', p.mus * N, 'N'], ['Acceleration', slip ? g0 * (Math.sin(t) - Math.min(p.mud, p.mus) * Math.cos(t)) : 0, 'm s⁻²']]; }
        if (p.mode === 1) { const k = (p.m1 * c.v1 ** 2 + p.m2 * c.v2 ** 2) / 2; return [['Total momentum', p.m1 * c.v1 + p.m2 * c.v2, 'kg m s⁻¹'], ['Kinetic energy', k, 'J'], ['KE kept', c.k0 ? 100 * k / c.k0 : 100, '%'], ['Velocities', `${num(c.v1)}, ${num(c.v2)}`, 'm s⁻¹']]; }
        return [['Angular speed ω', p.v / p.r, 'rad s⁻¹'], ['Period', 2 * Math.PI * p.r / p.v, 's'], ['Centripetal a', p.v ** 2 / p.r, 'm s⁻²'], ['Force needed', p.mc * p.v ** 2 / p.r, 'N']];
      },
      plot(p) {
        if (p.mode === 0) { const W = p.m * g0, d = Math.PI / 180; return { x: [0, 50], y: [0, W * 0.9], xl: 'angle / °', yl: 'force / N', s: [{ n: 'pull down slope', f: x => W * Math.sin(x * d) }, { n: 'max static friction', f: x => p.mus * W * Math.cos(x * d) }], m: [[p.th, W * Math.sin(p.th * d)]] }; }
        if (p.mode === 1) return { x: [0, Math.max(3, c.t)], y: [-10, 26], xl: 'time / s', yl: 'momentum / kg m s⁻¹', s: [{ n: 'A', p: c.h.map(h => [h[0], h[1]]) }, { n: 'B', p: c.h.map(h => [h[0], h[2]]) }, { n: 'total', p: c.h.map(h => [h[0], h[1] + h[2]]), c: '#c08a00' }] };
        return { x: [0, 8], y: [0, p.mc * 64 / p.r], xl: 'speed / m s⁻¹', yl: 'force / N', s: [{ f: v => p.mc * v * v / p.r }], m: [[p.v, p.mc * p.v ** 2 / p.r]] };
      }
    };
  },
  goals: [['Ramp: find the angle where the block just slips (within 2° of it)', (p, s) => p.mode === 0 && s.slip && Math.abs(p.th - Math.atan(p.mus) * 57.2958) < 2], ['Collision: make A bounce backwards', (p, s) => s.bounced], ['Collision: lose kinetic energy but keep momentum', (p, s) => s.stuck], ['Circular: cut the string and watch the tangent path', (p, s) => s.cut]]
};

const a3 = {
  cam: [0, 4.4, 14], look: [0, 2.5, 0], say: 'The three tanks always add up to the same total.',
  ctl: [sl('H', 'Start height', 3, 10, 0.5, 8, 'm'), sl('h', 'Hill height', 1, 9, 0.5, 5, 'm'), sl('m', 'Cart mass', 0.5, 5, 0.5, 2, 'kg'), sl('f', 'Friction force', 0, 6, 0.5, 0, 'N'), sl('P', 'Winch power', 20, 200, 10, 80, 'W'), sl('eff', 'Winch efficiency', 20, 100, 5, 70, '%'), btn('go', 'Winch up and release')],
  build(L) {
    const k = 0.46, X0 = -5, X1 = 2.6; const Y = (x, p) => { const u = (x - X0) / (X1 - X0); const s = (a, b, t) => { t = clamp(t, 0, 1); return a + (b - a) * (1 - Math.cos(Math.PI * t)) / 2; }; return u < 0.4 ? s(p.H, 0.3, u / 0.4) : u < 0.64 ? s(0.3, p.h, (u - 0.4) / 0.24) : u < 0.86 ? s(p.h, 0.3, (u - 0.64) / 0.22) : 0.3 + ((u - 0.86) / 0.14) ** 2 * 11; };
    const rails = [-0.32, 0.32].map(() => new Cable(120, 0.045, M.steel)); rails.forEach(r => L.add(r.mesh)); const posts = new Swarm(new T.CylinderGeometry(0.05, 0.05, 1, 8), M.graphite, 34), ties = new Swarm(new T.BoxGeometry(0.1, 0.05, 0.8), M.graphite, 60); L.add(posts.m, ties.m);
    const cart = group(box(0.7, 0.3, 0.56, L.paint, 0, 0.26, 0, 0.08), box(0.34, 0.2, 0.4, M.graphite, 0, 0.46, 0, 0.04)); for (const x of [-0.22, 0.22]) for (const z of [-0.32, 0.32]) cart.add(rot(cyl(0.11, 0.11, 0.06, M.rubber, x, 0.1, z, 14), Math.PI / 2)); L.add(cart);
    const names = ['Kinetic', 'Potential', 'Thermal'], cols = [C.orange, C.blue, C.yellow], tanks = names.map((n, i) => { const x = 3.75 + i * 0.95, l = mesh(new T.CylinderGeometry(0.3, 0.3, 1, 24).translate(0, 0.5, 0), glow(cols[i], 0.45), x, 0.34, 1.2); L.add(l, mesh(new T.CylinderGeometry(0.36, 0.36, 4.4, 24, 1, true), M.glass, x, 2.5, 1.2), cyl(0.44, 0.48, 0.3, M.graphite, x, 0.15, 1.2), cyl(0.44, 0.44, 0.12, M.steel, x, 4.74, 1.2), label(n, { size: 0.26 }).at(x, 5.1, 1.2)); return l; });
    let st, Q, dir, x, mode, lt, cleared = false, stalled = false, hot = false, E, hist;
    const lay = p => { const n = 120, pts = z => Array.from({ length: n }, (_, i) => { const X = X0 + (X1 - X0) * i / (n - 1); return [X, 0.1 + Y(X, p) * k, z]; }); rails[0].set(pts(-0.32)); rails[1].set(pts(0.32)); for (let i = 0; i < 60; i++) { const X = X0 + (X1 - X0) * (i + 0.5) / 60, d = (Y(X + 0.01, p) - Y(X - 0.01, p)) * k / 0.02; ties.put(i, X, 0.06 + Y(X, p) * k, 0, 1, new T.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.atan(d))); } for (let i = 0; i < 34; i++) { const X = X0 + (X1 - X0) * (Math.floor(i / 2) + 0.5) / 17, h = Y(X, p) * k; posts.put(i, X, h / 2, i % 2 ? 0.32 : -0.32, [1, Math.max(0.01, h), 1]); } posts.done(); ties.done(); };
    const start = p => { mode = 'lift'; lt = 0; x = X0 + 0.01; Q = 0; dir = 1; E = p.m * g0 * p.H; hist = []; st = { ...p }; }; lay(L.p); start(L.p);
    return {
      get c() { return cleared; }, get s() { return stalled; }, get h() { return hot; },
      on: { go: start }, change(key, p) { if (key === 'H' || key === 'h') { lay(p); start(p); } if (key === 'm' || key === 'f') start(p); },
      step(dt, p, t) {
        let y, KE = 0; const need = E / (p.P * p.eff / 100);
        if (mode === 'lift') { lt += dt * 3; const u = clamp(lt / need, 0, 1); y = st.H * u; cart.position.set(X0 + 0.35 - 0.35 * u, 0.1 + y * k, 0); cart.rotation.z = 0; if (u >= 1) mode = 'run'; }
        else {
          for (let n = 0; n < 6; n++) { const h = dt / 6; y = Y(x, st); KE = E - st.m * g0 * y - Q; if (KE < 0) { KE = 0; if (Q >= E * 0.3) hot = true; const sl = Y(x + 0.02, st) - Y(x - 0.02, st); if (Math.abs(sl) * 25 * st.m * g0 * k < st.f * 1.2 && mode === 'run') { mode = 'stop'; break; } const nd = sl > 0 ? -1 : 1; if (nd !== dir && x > X0 + 0.4 * 7.6 && x < X0 + 0.64 * 7.6 && dir > 0) stalled = true; dir = nd; x += dir * 0.012; continue; } if (mode === 'stop') break; const v = Math.sqrt(2 * KE / st.m) + 0.02, sl = (Y(x + 0.01, st) - Y(x - 0.01, st)) * k / 0.02, dx = v * h * k / Math.hypot(1, sl) * 1.1; x += dir * dx; Q = Math.min(E, Q + st.f * Math.hypot(dx, dx * sl) / k); if (x > X0 + 0.7 * 7.6) cleared = true; if (x < X0 + 0.005) { x = X0 + 0.005; dir = 1; } }
          if (st.f && Q > E * 0.3) hot = true; const d = (Y(x + 0.01, st) - Y(x - 0.01, st)) * k / 0.02; cart.position.set(x, 0.12 + y * k, 0); cart.rotation.z = Math.atan(d);
          if (dt) { hist.push([hist.length * 0.03, KE, st.m * g0 * y, Q]); if (hist.length > 420) hist.shift(); }
        }
        this.v = [KE, st.m * g0 * y, Q]; tanks.forEach((l, i) => { l.scale.y = Math.max(0.002, this.v[i] / (5 * g0 * 10) * 4.3 * 5 / st.m); }); this.spd = Math.sqrt(2 * KE / st.m); this.need = need;
      },
      read() { return [['Kinetic', this.v[0], 'J'], ['Potential', this.v[1], 'J'], ['Thermal', this.v[2], 'J'], ['Speed', this.spd, 'm s⁻¹'], ['Winch time', this.need, 's']]; },
      plot: () => ({ x: [hist[0]?.[0] || 0, (hist[0]?.[0] || 0) + 12], y: [0, E * 1.08], xl: 'time', yl: 'energy / J', s: [{ n: 'kinetic', p: hist.map(h => [h[0], h[1]]) }, { n: 'potential', p: hist.map(h => [h[0], h[2]]) }, { n: 'thermal', p: hist.map(h => [h[0], h[3]]) }] })
    };
  },
  goals: [['Get the cart over the hill', (p, s) => s.c], ['Make the hill too high to clear', (p, s) => s.s], ['Turn at least 30% of the energy into thermal energy', (p, s) => s.h], ['Cut the winch time below 1.5 s', (p, s) => s.need < 1.5]]
};
export default { a1, a2, a3 };

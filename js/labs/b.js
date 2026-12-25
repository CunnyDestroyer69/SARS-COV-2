import { T, M, C, group, box, cyl, ball, ring, rot, at, rod, bake, arrow, Cable, Swarm, label, glow, clear, paint, v3, clamp, num, mesh, canvasTex, screen, meter, pipe, bench, ease, lerp } from '../core/kit.js';
import { sl, sel, btn, modes, rand, heat, css } from './util.js';
const kB = 1.38e-23, sig = 5.67e-8, R = 8.31;

const b1 = {
  cam: [0, 3.6, 12.5], look: [0, 2, 0], say: 'The temperature stops rising while the sample melts. Where does the energy go?',
  ctl: [sel('mode', 'Rig', ['Heating curve', 'Conduction', 'Black body']), sl('P', 'Heater power', 200, 3000, 100, 1200, 'W', p => p.mode === 0), sl('m', 'Mass of water', 0.1, 1, 0.1, 0.5, 'kg', p => p.mode === 0), btn('re', 'Refreeze', p => p.mode === 0),
    sel('mat', 'Rod', ['Copper', 'Steel', 'Glass'], 0, p => p.mode === 1), sl('dT', 'Temperature difference', 10, 200, 5, 80, 'K', p => p.mode === 1), sl('len', 'Length', 0.1, 1, 0.05, 0.5, 'm', p => p.mode === 1), sl('ar', 'Area', 1, 10, 0.5, 4, 'cm²', p => p.mode === 1),
    sl('T', 'Surface temperature', 1500, 12000, 100, 5800, 'K', p => p.mode === 2), sl('rad', 'Radius', 0.5, 2, 0.1, 1, 'R☉', p => p.mode === 2), sl('d', 'Detector distance', 2, 5, 0.1, 3, 'AU', p => p.mode === 2)],
  build(L) {
    const G = [group(), group(), group()], show = modes(G); L.add(...G);
    // heating chamber
    const n = 175, S = new Swarm(new T.SphereGeometry(0.15, 14, 10), paint(0xffffff, 0.35, 0.1), n, { color: '#7cc4ff' }); G[0].add(S.m, mesh(new T.CylinderGeometry(1.75, 1.75, 4.2, 40, 1, true), M.glass, 0, 2.7, 0), cyl(2, 2.2, 0.4, M.graphite, 0, 0.2, 0, 40), cyl(1.95, 1.95, 0.16, M.steel, 0, 4.86, 0, 40), cyl(0.12, 0.12, 0.6, M.steel, 0.9, 5.2, 0));
    const coilM = new T.MeshStandardMaterial({ color: 0x552211, emissive: 0xff4a12, emissiveIntensity: 1 }), coils = [0.4, 0.8, 1.2, 1.6].map(r => { const c = ring(r, 0.07, coilM, 0, 0.46, 0); c.rotation.x = Math.PI / 2; G[0].add(c); return c; }), therm = meter('Temperature', 1.7), eM = meter('Energy in', 1.7); at(therm, 3.4, 2.6, 0.6, -0.35); at(eM, 3.4, 1.4, 0.6, -0.35); G[0].add(therm, eM, box(0.14, 3, 0.14, M.steel, 3.4, 1.4, 0.35));
    const A = Array.from({ length: n }, (_, i) => { const a = i % 5, b = Math.floor(i / 5) % 5, c = Math.floor(i / 25), h = v3((a - 2) * 0.36, 0.72 + c * 0.35, (b - 2) * 0.36); return { h, p: h.clone(), v: v3(rand(-1, 1), rand(-1, 1), rand(-1, 1)) }; });
    let E = 0; const cs = 2100, cw = 4200, cv = 2000, Lf = 3.34e5, Lv = 2.26e6, T0 = -20;
    const stat = m => { let e = E / m; const a = cs * 20; if (e < a) return [T0 + e / cs, 0, 0]; e -= a; if (e < Lf) return [0, e / Lf, 0]; e -= Lf; if (e < cw * 100) return [e / cw, 1, 0]; e -= cw * 100; if (e < Lv) return [100, 1, e / Lv]; return [100 + (e - Lv) / cv, 1, 1]; };
    let seenMelt = 0, seenGas = false;
    // conduction
    const seg = 30, rodM = new Swarm(new T.CylinderGeometry(1, 1, 1, 24), paint(0xffffff, 0.35, 0.5), seg, { color: '#fff' }), hotB = box(1.3, 2, 1.8, paint(0xe04a2a, 0.5, 0, { emissive: 0xff3b10, emissiveIntensity: 0.5 }), 0, 1.6, 0), coldB = box(1.3, 2, 1.8, paint(0x7fb9ff, 0.4, 0.1), 0, 1.6, 0), pk = new Swarm(new T.SphereGeometry(0.07, 8, 6), glow(C.yellow, 1.4), 24); G[1].add(rodM.m, hotB, coldB, pk.m, box(10, 0.2, 2.2, M.graphite, 0, 0.1, 0)); const lh = label('Hot', { size: 0.34 }), lc = label('Cold', { size: 0.34 }); G[1].add(lh, lc);
    // black body
    const starM = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), star = new T.Mesh(new T.SphereGeometry(1, 48, 32), starM), halo = [1.12, 1.3, 1.55].map(s => { const h = new T.Mesh(new T.SphereGeometry(s, 32, 20), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false, blending: T.AdditiveBlending })); star.add(h); return h; }); star.position.set(-3, 2.6, 0); const pl = new T.PointLight(0xffffff, 60, 30); star.add(pl); const det = group(box(0.16, 1.5, 1.5, M.graphite), box(0.05, 1.3, 1.3, M.gold, -0.09, 0, 0, 0.01), box(0.12, 2, 0.12, M.steel, 0.1, -1.6, 0)); G[2].add(star, det, box(8, 0.08, 0.5, M.steel, 0.6, 0.04, 0)); const bM = meter('Brightness', 1.6); G[2].add(bM);
    show(0); const f = v3();
    const lamp = 2.9e-3; const planck = (nm, T) => { const l = nm * 1e-9; return 3.74e-16 / l ** 5 / (Math.exp(0.01439 / (l * T)) - 1); }; let col = [];
    return {
      get melt() { return seenMelt; }, get gas() { return seenGas; },
      on: { re() { E = 0; A.forEach(a => a.p.copy(a.h)); } }, change(k, p) { show(p.mode); if (k === 'm') E = 0; },
      step(dt, p, t) {
        if (p.mode === 0) {
          E = Math.min(E + p.P * dt * 26, p.m * (cs * 20 + Lf + cw * 100 + Lv + cv * 40)); const [Tc, melt, gas] = stat(p.m); this.s = [Tc, melt, gas]; if (melt > 0 && melt < 1) seenMelt = Math.max(seenMelt, melt); if (gas > 0.98) seenGas = true;
          coilM.emissiveIntensity = p.P / 900; const sp = 0.5 + Math.sqrt(Math.max(0.1, (Tc + 273) / 300)); let k = 0;
          A.forEach((a, i) => {
            const liq = (n - 1 - i) / n < melt && melt > 0, g = (n - 1 - i) / n < gas && gas > 0;
            if (g) { a.p.addScaledVector(a.v, dt * 2.6 * sp / Math.max(0.3, a.v.length())); const r = Math.hypot(a.p.x, a.p.z); if (r > 1.55) { f.set(a.p.x / r, 0, a.p.z / r); const d = a.v.dot(f); if (d > 0) a.v.addScaledVector(f, -2 * d); a.p.x = f.x * 1.55; a.p.z = f.z * 1.55; } if (a.p.y > 4.6) a.v.y = -Math.abs(a.v.y); if (a.p.y < 0.7) a.v.y = Math.abs(a.v.y); }
            else if (liq) { a.v.x += rand(-1, 1) * dt * 26; a.v.y += rand(-1, 1) * dt * 26; a.v.z += rand(-1, 1) * dt * 26; a.v.multiplyScalar(1 - 1.6 * dt); a.p.addScaledVector(a.v, dt * 0.9); const lvl = 0.66 + 0.16 * (Math.floor(i * 1.0) % 9) * (1 - gas * 0.75); a.p.y += (lvl - a.p.y) * dt * 3; const r = Math.hypot(a.p.x, a.p.z); if (r > 1.55) { a.p.x *= 1.55 / r; a.p.z *= 1.55 / r; } a.p.y = Math.max(0.66, a.p.y); }
            else { const w = 0.05 * sp; f.set(a.h.x + rand(-w, w), a.h.y + rand(-w, w), a.h.z + rand(-w, w)); a.p.lerp(f, Math.min(1, dt * 12)); }
            S.put(i, a.p.x, a.p.y, a.p.z); S.tint(i, g ? '#ff9a6b' : liq ? '#3b8dff' : '#cfeaff');
          }); S.done(); therm.show(num(Tc, 3) + ' °C'); eM.show(num(E / 1000, 3) + ' kJ');
        } else if (p.mode === 1) {
          const Lx = 2 + p.len * 5, r = 0.16 + Math.sqrt(p.ar) * 0.12; hotB.position.x = -Lx / 2 - 0.6; coldB.position.x = Lx / 2 + 0.6; lh.at(-Lx / 2 - 0.6, 3, 0); lc.at(Lx / 2 + 0.6, 3, 0); const q = new T.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.PI / 2);
          for (let i = 0; i < seg; i++) { const u = (i + 0.5) / seg, c = new T.Color().setRGB(lerp(1, 0.45, u), lerp(0.25, 0.7, u), lerp(0.1, 1, u)); rodM.put(i, (u - 0.5) * Lx, 1.6, 0, [r, Lx / seg, r], q); rodM.tint(i, c); } rodM.done();
          const K = [400, 50, 0.8][p.mat], v = 0.15 + Math.log10(1 + K * p.dT / p.len / 200) * 1.1; for (let i = 0; i < 24; i++) { const u = (t * v * 0.35 + i / 24) % 1, a = i * 2.4; pk.put(i, (u - 0.5) * Lx, 1.6 + Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); } pk.done(); this.q = K * p.ar * 1e-4 * p.dT / p.len; this.K = K;
        } else {
          const c = heat(p.T); starM.color.setRGB(...c, T.SRGBColorSpace); halo.forEach(h => h.material.color.copy(starM.color)); pl.color.copy(starM.color); pl.intensity = 8 + (p.T / 5800) ** 2 * 45 * p.rad; star.scale.setScalar(0.6 + p.rad * 0.55); star.rotation.y = t * 0.2; det.position.set(-3 + p.d * 1.4, 2.6, 0); at(bM, -3 + p.d * 1.4 + 0.9, 4, 0.3, -0.3);
          this.L = sig * 4 * Math.PI * (p.rad * 6.96e8) ** 2 * p.T ** 4; this.b = this.L / (4 * Math.PI * (p.d * 1.5e11) ** 2); this.pk = lamp / p.T * 1e9; bM.show(num(this.b) + ' W m⁻²');
        }
      },
      read(p) { if (p.mode === 0) { const [Tc, m, g] = this.s || [T0, 0, 0]; return [['Temperature', Tc, '°C'], ['State', g >= 1 ? 'gas' : g > 0 ? `boiling, ${g * 100 | 0}%` : m >= 1 ? 'liquid' : m > 0 ? `melting, ${m * 100 | 0}%` : 'solid', ''], ['Energy added', E / 1000, 'kJ']]; } if (p.mode === 1) return [['Rate of transfer', this.q, 'W'], ['Conductivity k', this.K, 'W m⁻¹ K⁻¹'], ['Temperature gradient', p.dT / p.len, 'K m⁻¹']]; return [['Peak wavelength', this.pk, 'nm'], ['Luminosity', this.L, 'W'], ['Power per m²', sig * p.T ** 4, 'W m⁻²'], ['Apparent brightness', this.b, 'W m⁻²']]; },
      plot(p) {
        if (p.mode === 0) { const a = p.m * cs * 20 / 1e3, b = a + p.m * Lf / 1e3, c = b + p.m * cw / 10, d = c + p.m * Lv / 1e3, e = d + p.m * cv * 40 / 1e3; return { x: [0, e], y: [-25, 145], xl: 'energy added / kJ', yl: 'temperature / °C', s: [{ p: [[0, -20], [a, 0], [b, 0], [c, 100], [d, 100], [e, 140]] }], m: [[E / 1000, this.s?.[0] ?? -20]] }; }
        if (p.mode === 1) return { x: [0, p.len], y: [0, 220], xl: 'distance from hot end / m', yl: 'temperature above cold end / K', s: [{ f: x => p.dT * (1 - x / p.len) }] };
        const top = planck(2.9e6 / p.T, p.T); return { x: [100, 2000], y: [0, 1.1], xl: 'wavelength / nm', yl: 'relative intensity', s: [{ f: x => planck(x, p.T) / top }], m: [[this.pk, 1]] };
      }
    };
  },
  goals: [['Heating: watch the temperature hold still during melting', (p, s) => s.melt > 0.5], ['Conduction: more than 50 W through a steel rod', (p, s) => p.mode === 1 && p.mat === 1 && s.q > 50], ['Black body: put the peak at 500 nm (±10 nm)', (p, s) => p.mode === 2 && Math.abs(s.pk - 500) < 10], ['Heating: boil the whole sample', (p, s) => s.gas]]
};

const b2 = {
  light: 'dark', cam: [0, 3.4, 13], look: [0, 2.7, 0], say: 'Yellow is sunlight. Red is infrared leaving the surface.',
  ctl: [sl('S', 'Solar constant', 600, 2000, 10, 1360, 'W m⁻²'), sl('a', 'Albedo', 0, 0.9, 0.01, 0.3), sl('e', 'Emissivity', 0.4, 1, 0.01, 0.8), btn('earth', 'Earth’s real values'), btn('bare', 'Remove the greenhouse gases')],
  build(L) {
    const tex = canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#1d5f9e'; g.fillRect(0, 0, W, H); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { let x = r() * W, y = 40 + r() * (H - 80); g.fillStyle = r() > 0.4 ? '#5c8f4e' : '#b89a62'; for (let j = 0; j < 16; j++) { g.beginPath(); g.ellipse(x, y, 8 + r() * 22, 5 + r() * 13, r() * 3, 0, 7); g.fill(); x += r() * 24 - 12; y += r() * 16 - 8; } } g.fillStyle = '#eef5f7'; g.fillRect(0, 0, W, 16); g.fillRect(0, H - 18, W, 18); });
    const pM = new T.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18 }), iceM = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 0.5 }), planet = mesh(new T.SphereGeometry(1.7, 64, 40), pM, 0.6, 2.7, 0), ice = mesh(new T.SphereGeometry(1.715, 48, 30), iceM, 0.6, 2.7, 0), airM = new T.MeshBasicMaterial({ color: 0xff8855, transparent: true, opacity: 0.1, side: T.BackSide, depthWrite: false }), air = new T.Mesh(new T.SphereGeometry(2.35, 48, 30), airM); air.position.copy(planet.position);
    const sun = new T.DirectionalLight(0xfff0d0, 3); sun.position.set(-8, 3, 3); L.add(planet, ice, air, sun, cyl(0.9, 1.3, 0.35, M.graphite, 0.6, 0.18, 0), cyl(0.06, 0.06, 0.8, M.steel, 0.6, 0.65, 0));
    const lamp = group(rot(cyl(0.9, 0.55, 0.9, M.graphite), 0, 0, -Math.PI / 2), rot(cyl(0.82, 0.82, 0.06, glow(0xffe08a, 3), 0.46, 0, 0), 0, 0, Math.PI / 2), box(0.2, 2.6, 0.2, M.steel, -0.1, -1.4, 0)); at(lamp, -5, 2.8, 0.4); L.add(lamp);
    const n = 190, sw = new Swarm(new T.CapsuleGeometry(0.035, 0.2, 3, 6), new T.MeshBasicMaterial({ toneMapped: false }), n, { color: '#ffd84d' }), ph = Array.from({ length: n }, () => ({ on: false })); L.add(sw.m); const mol = new Swarm(new T.SphereGeometry(0.06, 8, 6), glow(0xff8855, 0.8), 70); L.add(mol.m); const mp = Array.from({ length: 70 }, () => v3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(1.95, 2.3)));
    let Ts = 262, acc = 0, h = [], tt = 0; const c = planet.position, up = v3(0, 1, 0), q = new T.Quaternion(), d = v3(), cnt = { refl: 0, abs: 0, back: 0 };
    const eq = p => (p.S * (1 - p.a) / (4 * p.e * sig)) ** 0.25;
    return {
      get T() { return Ts; }, on: { earth() { L.set('S', 1360); L.set('a', 0.3); L.set('e', 0.61); }, bare() { L.set('e', 1); } },
      step(dt, p, t) {
        Ts = ease(Ts, eq(p), 0.7, dt); this.eq = eq(p); planet.rotation.y = t * 0.12; ice.rotation.y = planet.rotation.y; iceM.opacity = clamp((272 - Ts) / 25, 0, 0.92); airM.opacity = 0.03 + (1 - p.e) * 0.4; mol.m.visible = p.e < 0.995; mp.forEach((m, i) => i < (1 - p.e) * 115 ? mol.put(i, c.x + m.x, c.y + m.y, c.z + m.z, 1 + Math.sin(t * 9 + i) * 0.25) : mol.hide(i)); mol.done();
        acc += dt * p.S / 40; while (acc > 1) { acc--; const f = ph.find(o => !o.on); if (!f) break; const a = rand(0, 6.28), r = Math.sqrt(Math.random()) * 1.5; Object.assign(f, { on: true, ir: false, p: v3(-4.4, 2.75 + Math.cos(a) * r * 0.95, Math.sin(a) * r), v: v3(4.6, 0, 0), wait: 0 }); }
        ph.forEach((o, i) => {
          if (!o.on) { sw.hide(i); return; } if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) { o.ir = true; d.set(o.n.x + rand(-0.5, 0.5), o.n.y + rand(-0.5, 0.5), o.n.z + rand(-0.5, 0.5)).normalize(); o.v = d.clone().multiplyScalar(2.6); o.p = c.clone().addScaledVector(o.n, 1.74); o.passed = false; } sw.hide(i); return; }
          o.p.addScaledVector(o.v, dt); const r = o.p.distanceTo(c); d.subVectors(o.p, c).normalize();
          if (r < 1.72 && o.v.dot(d) < 0) { if (!o.ir && Math.random() < p.a) { o.v.reflect(d); o.p.copy(c).addScaledVector(d, 1.75); cnt.refl++; } else { o.wait = rand(0.3, 1.2); o.n = d.clone(); if (!o.ir) cnt.abs++; } }
          if (o.ir && !o.passed && r > 2.1 && o.v.dot(d) > 0) { o.passed = true; if (Math.random() < (1 - p.e) * 1.4) { o.v.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(2.6); cnt.back++; if (o.v.dot(d) > 0) o.passed = true; else o.passed = false; } }
          if (Math.abs(o.p.x) > 6.4 || o.p.y > 7 || o.p.y < -0.1 || Math.abs(o.p.z) > 5) { o.on = false; sw.hide(i); return; } q.setFromUnitVectors(up, d.copy(o.v).normalize()); sw.put(i, o.p.x, o.p.y, o.p.z, 1, q); sw.tint(i, o.ir ? '#ff4a2a' : '#ffd84d');
        }); sw.done(); tt += dt; if (dt && (!h.length || tt - h.at(-1)[0] > 0.12)) { h.push([tt, Ts]); if (h.length > 200) h.shift(); }
      },
      read: p => [['Mean surface temperature', Ts, 'K'], ['In Celsius', Ts - 273, '°C'], ['Absorbed (mean)', p.S * (1 - p.a) / 4, 'W m⁻²'], ['Emitted to space', p.e * sig * Ts ** 4, 'W m⁻²']],
      plot: () => ({ x: [h[0]?.[0] || 0, (h[0]?.[0] || 0) + 24], y: [200, 360], xl: 'time', yl: 'surface temperature / K', s: [{ p: h }, { p: [[0, 273], [1e5, 273]], dash: 1, c: '#66747b' }] })
    };
  },
  goals: [['Reach Earth’s real mean temperature, 288 K (±2 K), with albedo 0.30', (p, s) => p.a === 0.3 && Math.abs(s.T - 288) < 2 && Math.abs(p.S - 1360) < 30], ['Freeze the planet below 250 K', (p, s) => s.T < 250], ['Find Earth’s temperature with no greenhouse gases', (p, s) => p.e === 1 && p.a === 0.3 && p.S === 1360 && Math.abs(s.T - s.eq) < 1]]
};

const b3 = {
  cam: [0, 3.6, 12.5], look: [0, 2.4, 0], say: 'Pressure is just molecules hitting walls.',
  ctl: [sl('V', 'Volume', 8, 50, 0.5, 25, 'L'), sl('T', 'Temperature', 100, 900, 5, 300, 'K'), sl('n', 'Amount of gas', 0.2, 2, 0.1, 1, 'mol'), sel('g', 'Graph', ['P against V', 'P against T', 'P against 1/V'])],
  build(L) {
    const r = 1.6; L.add(cyl(2, 2.3, 0.5, M.graphite, 0, 0.25, 0, 40), mesh(new T.CylinderGeometry(r + 0.1, r + 0.1, 5, 48, 1, true), M.glass, 0, 3, 0), ring(r + 0.12, 0.08, M.steel, 0, 5.5, 0)); L.root.children.at(-1).rotation.x = Math.PI / 2;
    const piston = group(cyl(r, r, 0.3, L.paint, 0, 0.15, 0, 48), cyl(0.18, 0.18, 3, M.steel, 0, 1.7, 0), cyl(0.7, 0.7, 0.2, M.graphite, 0, 3.2, 0)), rods = [0, 1, 2].map(i => cyl(0.07, 0.07, 5.6, M.steel, Math.cos(i * 2.09 + 0.5) * 2, 2.9, Math.sin(i * 2.09 + 0.5) * 2)); L.add(piston, ...rods);
    const hot = new T.MeshStandardMaterial({ color: 0x331a10, emissive: 0xff4a12, emissiveIntensity: 0.4 }), plate = cyl(r, r, 0.1, hot, 0, 0.55, 0, 40); L.add(plate);
    const dial = group(rot(cyl(0.9, 0.9, 0.2, M.graphite), Math.PI / 2)), face = screen(1.6, 1.6, canvasTex(256, 256, (g, W) => { g.fillStyle = '#f7f7f3'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#14181b'; g.lineWidth = 4; g.font = '600 24px "Chakra Petch",sans-serif'; g.textAlign = 'center'; for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.75 + 1.5 * i / 10); g.beginPath(); g.moveTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.lineTo(128 + Math.cos(a) * (i % 2 ? 100 : 94), 128 + Math.sin(a) * (i % 2 ? 100 : 94)); g.stroke(); if (i % 2 === 0) g.fillText(i * 100, 128 + Math.cos(a) * 74, 136 + Math.sin(a) * 74); } g.fillText('kPa', 128, 210); }), 0, 0, 0.11), needle = group(box(0.05, 0.64, 0.03, M.red, 0, 0.26, 0, 0), rot(cyl(0.08, 0.08, 0.06, M.black), Math.PI / 2)); needle.position.z = 0.15; dial.add(face, needle); at(dial, 3.6, 2.8, 0.8, -0.3); L.add(dial, box(0.12, 2, 0.12, M.steel, 3.6, 1, 0.75), pipe([[1.7, 0.8, 0.3], [2.8, 0.7, 0.6], [3.6, 1.2, 0.7]], 0.06, M.copper));
    const N = 160, sw = new Swarm(new T.SphereGeometry(0.085, 12, 8), paint(0xffffff, 0.35, 0), N, { color: '#fff' }), a = Array.from({ length: N }, () => { const t = rand(0, 6.28), q = Math.sqrt(Math.random()) * 1.4; return { p: v3(Math.cos(t) * q, rand(0.8, 2), Math.sin(t) * q), v: v3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(0.5, 1.5)) }; }); L.add(sw.m); const f = v3(), col = new T.Color(); let top = 3, ang = 0, seen = {};
    const P = (p, V = p.V, Tk = p.T) => p.n * R * Tk / (V / 1000) / 1000;
    return {
      P, get seen() { return seen; }, change(k, p) { if (k === 'V' || k === 'n') seen.other = 1; if (k === 'T') seen.t = 1; if (!('v0' in seen)) seen.v0 = 1; },
      step(dt, p) {
        const goal = 0.7 + p.V / 50 * 4.4; top = ease(top, goal, 7, dt || 0.016); piston.position.y = top; const s = 1.9 * Math.sqrt(p.T / 300), n = Math.round(p.n / 2 * N); hot.emissiveIntensity = p.T / 350; col.setRGB(clamp(0.25 + p.T / 700, 0, 1), clamp(0.5 - Math.abs(p.T - 350) / 1400, 0.2, 0.6), clamp(1.15 - p.T / 600, 0.1, 1));
        a.forEach((o, i) => { if (i >= n) { sw.hide(i); return; } o.p.addScaledVector(o.v, dt * s); const q = Math.hypot(o.p.x, o.p.z); if (q > r - 0.1) { f.set(o.p.x / q, 0, o.p.z / q); const d = o.v.dot(f); if (d > 0) o.v.addScaledVector(f, -2 * d); o.p.x = f.x * (r - 0.1); o.p.z = f.z * (r - 0.1); } if (o.p.y > top - 0.09) { o.p.y = top - 0.09; o.v.y = -Math.abs(o.v.y); } if (o.p.y < 0.7) { o.p.y = 0.7; o.v.y = Math.abs(o.v.y); } sw.put(i, o.p.x, o.p.y, o.p.z); sw.tint(i, col); }); sw.done();
        ang = ease(ang, clamp(P(p) / 1000, 0, 1.04), 6, dt || 0.016); needle.rotation.z = Math.PI * (0.75 - 1.5 * ang);
      },
      read: p => [['Pressure', P(p), 'kPa'], ['PV/T', p.n * R, 'J K⁻¹'], ['Mean KE per molecule', 1.5 * kB * p.T, 'J'], ['Internal energy', 1.5 * p.n * R * p.T, 'J']],
      plot(p) { if (p.g === 0) return { x: [5, 50], y: [0, 1000], xl: 'volume / L', yl: 'pressure / kPa', s: [{ f: V => P(p, V) }], m: [[p.V, P(p)]] }; if (p.g === 1) return { x: [0, 900], y: [0, 1000], xl: 'temperature / K', yl: 'pressure / kPa', s: [{ f: t => P(p, p.V, t) }], m: [[p.T, P(p)]] }; return { x: [0, 0.13], y: [0, 1000], xl: '1/volume / L⁻¹', yl: 'pressure / kPa', s: [{ f: q => P(p, 1 / Math.max(q, 1e-6)) }], m: [[1 / p.V, P(p)]] }; }
    };
  },
  goals: [['Double the starting pressure at 300 K with 1 mol', (p, s) => p.T === 300 && p.n === 1 && Math.abs(s.P(p) - 2 * 99.72) < 5], ['Reach 200 kPa by heating only (V = 25 L, n = 1 mol)', (p, s) => p.V === 25 && p.n === 1 && Math.abs(s.P(p) - 200) < 3], ['Give each molecule a mean KE of 1.0×10⁻²⁰ J', p => Math.abs(1.5 * kB * p.T - 1e-20) < 1.2e-22]]
};

const b5 = {
  cam: [0, 5.6, 11.5], look: [0, 1.3, 0], say: 'Speed of the dots shows current. Bulb glow shows power.',
  ctl: [sel('top', 'Circuit', ['Series', 'Parallel']), sl('E', 'Cell emf', 1.5, 12, 0.5, 6, 'V'), sl('r', 'Internal resistance', 0, 5, 0.1, 1, 'Ω'), sl('R1', 'R₁', 1, 30, 1, 10, 'Ω'), sel('ty', 'R₂ type', ['Fixed', 'Thermistor', 'LDR']), sl('R2', 'R₂', 1, 30, 1, 20, 'Ω', p => p.ty === 0), sl('tc', 'Temperature', 0, 100, 1, 25, '°C', p => p.ty === 1), sl('lx', 'Light level', 1, 100, 1, 30, '%', p => p.ty === 2)],
  build(L) {
    L.add(box(10, 0.2, 6.4, M.graphite, 0, 0.7, 0, 0.08), box(9.6, 0.06, 6, M.shell, 0, 0.83, 0, 0.03), box(8.6, 0.6, 5, M.graphite, 0, 0.3, 0, 0.05)); const y = 1.02;
    const W = 3.9, paths = { s: [[-W, 2.2], [-W, -2.2], [W, -2.2], [W, 2.2], [-W, 2.2]], p1: [[-W, 2.2], [-W, -2.2], [W, -2.2], [W, 2.2], [-W, 2.2]], p2: [[-W, 2.2], [-W, 0], [W, 0], [W, 2.2], [-W, 2.2]] };
    const wire = (x1, z1, x2, z2) => rod(v3(x1, y, z1), v3(x2, y, z2), 0.06, M.copper), base = group(wire(-W, 2.2, -W, -2.2), wire(-W, -2.2, W, -2.2), wire(W, -2.2, W, 2.2), wire(-W, 2.2, W, 2.2)), mid = group(wire(-W, 0, W, 0)); for (const [x, z] of [[-W, 2.2], [-W, -2.2], [W, -2.2], [W, 2.2]]) base.add(ball(0.13, M.gold, x, y, z)); mid.add(ball(0.13, M.gold, -W, y, 0), ball(0.13, M.gold, W, y, 0)); L.add(base, mid);
    const cell = group(rot(cyl(0.42, 0.42, 1.7, L.paint), 0, 0, Math.PI / 2), rot(cyl(0.43, 0.43, 0.5, M.graphite, -0.62, 0, 0), 0, 0, Math.PI / 2), rot(cyl(0.16, 0.16, 0.2, M.steel, 0.94, 0, 0), 0, 0, Math.PI / 2), label('+', { size: 0.36 }).at(1.05, 0.6, 0), label('−', { size: 0.36 }).at(-1.05, 0.6, 0)); at(cell, 0, y + 0.1, 2.2); L.add(cell);
    const bulb = n => { const m = new T.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffb648, emissiveIntensity: 0, transparent: true, opacity: 0.85 }), li = new T.PointLight(0xffb648, 0, 5), t = label(n, { size: 0.32 }), g = group(cyl(0.3, 0.36, 0.3, M.graphite, 0, 0, 0), cyl(0.22, 0.22, 0.26, M.steel, 0, 0.26, 0), mesh(new T.SphereGeometry(0.42, 24, 18), m, 0, 0.72, 0), li, t); li.position.y = 0.8; t.at(0, 1.5, 0); g.m = m; g.li = li; g.t = t; return g; };
    const B1 = bulb('R₁'), B2 = bulb('R₂'); L.add(B1, B2); const mA = meter('Current', 1.5), mV = meter('Terminal p.d.', 1.5); at(mA, -2.4, 1.35, 3.4); at(mV, 2.4, 1.35, 3.4); mA.rotation.x = mV.rotation.x = -0.5; L.add(mA, mV);
    const n = 90, sw = new Swarm(new T.SphereGeometry(0.085, 10, 8), glow(C.cyan, 1.6), n); L.add(sw.m); const len = P => P.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0), pt = (P, d) => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * d / l, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * d / l]; d -= l; } return P[0]; }; let d1 = 0, d2 = 0;
    const solve = p => { const R2 = p.ty === 0 ? p.R2 : p.ty === 1 ? 30 * Math.exp(-p.tc / 35) + 1 : 30 * (1 - p.lx / 100) ** 2 + 1, Re = p.top ? p.R1 * R2 / (p.R1 + R2) : p.R1 + R2, I = p.E / (Re + p.r), V = I * Re, i1 = p.top ? V / p.R1 : I, i2 = p.top ? V / R2 : I; return { R2, Re, I, V, i1, i2, v1: i1 * p.R1, v2: i2 * R2, p1: i1 * i1 * p.R1, p2: i2 * i2 * R2 }; };
    return {
      solve, step(dt, p) {
        const s = this.s = solve(p); mid.visible = !!p.top; at(B1, p.top ? 0 : -1.7, y + 0.05, -2.2); at(B2, p.top ? 0 : 1.7, y + 0.05, p.top ? 0 : -2.2);
        for (const [b, w, v] of [[B1, s.p1, s.v1], [B2, s.p2, s.v2]]) { b.m.emissiveIntensity = clamp(w * 0.9, 0, 5); b.li.intensity = clamp(w * 3, 0, 25); } B1.t.text(`R₁  ${num(s.v1)} V`); B2.t.text(`R₂  ${num(s.v2)} V`); mA.show(num(s.I) + ' A'); mV.show(num(s.V) + ' V');
        d1 += dt * s.i1 * 3; d2 += dt * s.i2 * 3; const P1 = p.top ? paths.p1 : paths.s, l1 = len(P1), l2 = len(paths.p2), h = p.top ? 50 : 60; for (let i = 0; i < n; i++) { if (i < h) { const [x, z] = pt(P1, (i / h * l1 + d1) % l1); sw.put(i, x, y + 0.06, z); } else if (p.top) { const [x, z] = pt(paths.p2, ((i - h) / (n - h) * l2 + d2) % l2); sw.put(i, x, y + 0.06, z); } else sw.hide(i); } sw.done();
      },
      read(p) { const s = solve(p); return [['Total R of load', s.Re, 'Ω'], ['Current from cell', s.I, 'A'], ['Terminal p.d.', s.V, 'V'], ['R₂ now', s.R2, 'Ω'], ['Power in R₁, R₂', `${num(s.p1)}, ${num(s.p2)}`, 'W']]; },
      plot(p) { const s = solve(p), top = p.r ? p.E / p.r : 6; return { x: [0, Math.min(6, Math.max(2, s.I * 1.6))], y: [0, 13], xl: 'current from cell / A', yl: 'terminal p.d. / V', s: [{ n: 'cell', f: I => p.E - I * p.r }, { n: 'load', f: I => I * s.Re }], m: [[s.I, s.V]] }; }
    };
  },
  goals: [['Make the load’s total resistance smaller than either resistor', (p, s) => p.top === 1], ['In series, give R₂ three times the voltage of R₁ (±5%)', (p, s) => { const q = s.solve(p); return !p.top && Math.abs(q.v2 / q.v1 - 3) < 0.15; }], ['Lose at least a quarter of the emf inside the cell', (p, s) => s.solve(p).V < 0.75 * p.E], ['Use a sensor as R₂ and drop its resistance below 5 Ω', (p, s) => p.ty > 0 && s.solve(p).R2 < 5]]
};
export default { b1, b2, b3, b5 };

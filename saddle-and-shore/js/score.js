// Turns measured vowels, timing and pitch into scores and plain-language coaching.
(function (root) {
  const D = typeof module !== 'undefined' && module.exports ? require('./dsp.js') : root.DSP;
  // Vowel paths in Hz for an average low voice: [F1, F2] from start to end of the vowel.
  // N = neutral starting points, tx / nz = where the accent goes.
  const N = {
    us: {
      PRICE: [[690, 1260], [690, 1420], [470, 2050]], PEN: [[540, 1800], [560, 1750], [540, 1700]], DRESS: [[570, 1850], [660, 1830], [610, 1780]], KIT: [[420, 1950], [440, 1880], [450, 1820]],
      TRAP: [[690, 1730], [790, 1680], [740, 1600]], FACE: [[560, 1900], [450, 2150], [360, 2330]], GOAT: [[530, 1250], [490, 1080], [420, 920]], GOOSE: [[340, 1300], [340, 1150], [340, 1050]],
      THOUGHT: [[640, 1020], [650, 1000], [630, 1020]], MOUTH: [[740, 1380], [680, 1200], [540, 980]], CHOICE: [[500, 850], [480, 1300], [420, 1900]], FIRE: [[720, 1250], [580, 1650], [500, 1450]],
      FLEECE: [[300, 2250], [290, 2300], [300, 2250]], FLEECEL: [[310, 2200], [340, 1950], [440, 1200]], FACEL: [[470, 1950], [430, 1950], [480, 1200]], GOOSEL: [[340, 1000], [350, 850], [380, 780]],
      LOT: [[720, 1150], [730, 1130], [700, 1150]], STRUT: [[610, 1250], [630, 1230], [600, 1280]], NURSE: [[480, 1350], [470, 1350], [470, 1380]], START: [[700, 1130], [650, 1180], [560, 1350]], FOOT: [[440, 1150], [450, 1130], [450, 1150]]
    },
    gb: {
      KIT: [[400, 1950], [420, 1900], [430, 1850]], DRESS: [[550, 1750], [580, 1720], [560, 1680]], TRAP: [[720, 1550], [760, 1500], [720, 1480]], STRUT: [[640, 1220], [660, 1200], [620, 1230]], START: [[680, 1080], [670, 1060], [660, 1080]],
      NURSE: [[480, 1370], [480, 1370], [470, 1370]], NEAR: [[380, 2050], [420, 1900], [520, 1550]], FACE: [[500, 1850], [440, 2050], [370, 2200]], PRICE: [[730, 1200], [670, 1400], [470, 1950]], GOAT: [[510, 1400], [470, 1250], [390, 1050]],
      MOUTH: [[740, 1350], [660, 1200], [500, 1000]], GOOSE: [[330, 1350], [320, 1250], [320, 1200]], FLEECE: [[300, 2250], [290, 2300], [290, 2300]], THOUGHT: [[460, 780], [450, 760], [450, 780]], LOT: [[600, 950], [610, 930], [600, 950]],
      BATH: [[700, 1500], [720, 1450], [700, 1420]], CHOICE: [[470, 800], [450, 1200], [390, 1900]], FOOT: [[420, 1100], [430, 1080], [430, 1100]]
    }
  };
  const T = {
    tx: {
      PRICE: [[670, 1430], [690, 1360], [600, 1390]], PEN: [[440, 2000], [460, 1920], [510, 1750]], DRESS: [[660, 1830], [570, 2150], [530, 2000]], KIT: [[360, 2260], [430, 2250], [580, 1820]],
      TRAP: [[750, 1600], [660, 1820], [530, 1930]], FACE: [[690, 1760], [600, 2050], [390, 2280]], GOAT: [[610, 1580], [570, 1340], [430, 1000]], GOOSE: [[350, 2050], [360, 1850], [390, 1200]],
      THOUGHT: [[620, 1130], [620, 1020], [500, 850]], MOUTH: [[680, 1800], [720, 1600], [560, 1150]], CHOICE: [[620, 930], [600, 900], [520, 900]], FIRE: [[730, 1330], [720, 1350], [570, 1400]],
      FLEECEL: [[370, 2150], [420, 1950], [500, 1250]], FACEL: [[560, 1850], [600, 1700], [540, 1150]], GOOSEL: [[390, 1200], [430, 1050], [480, 930]], NURSE: [[500, 1350], [490, 1330], [490, 1350]], START: [[700, 1150], [660, 1180], [560, 1350]], STRUT: N.us.STRUT, FLEECE: N.us.FLEECE, LOT: N.us.LOT
    },
    nz: {
      KIT: [[470, 1560], [490, 1560], [480, 1580]], DRESS: [[400, 2020], [410, 2000], [430, 1930]], TRAP: [[570, 1800], [610, 1780], [580, 1720]], STRUT: [[690, 1430], [730, 1430], [680, 1420]], START: [[720, 1380], [760, 1370], [730, 1370]],
      NURSE: [[450, 1550], [460, 1550], [460, 1500]], NEAR: [[385, 2050], [420, 2000], [470, 1690]], FACE: [[640, 1680], [660, 1700], [450, 2100]], PRICE: [[660, 1120], [650, 1250], [480, 1900]], GOAT: [[620, 1520], [610, 1420], [440, 1150]],
      MOUTH: [[610, 1850], [650, 1650], [500, 1150]], GOOSE: [[340, 1900], [330, 1880], [330, 1800]], FLEECE: [[390, 2000], [330, 2150], [290, 2300]], THOUGHT: [[440, 860], [460, 880], [465, 960]], LOT: N.gb.LOT, BATH: [[720, 1380], [760, 1370], [730, 1370]]
    }
  };
  N.gb.NEAR = T.nz.NEAR; T.nz.SQUARE = T.nz.NEAR; N.gb.SQUARE = [[540, 1800], [560, 1780], [560, 1740]];
  T.txl = T.tx; T.nzl = T.nz; T.us = N.us; T.gb = N.gb;
  const EX = { PRICE: 'my', PEN: 'pen', DRESS: 'bed', KIT: 'sit', TRAP: 'bad', FACE: 'day', GOAT: 'go', GOOSE: 'two', THOUGHT: 'dog', MOUTH: 'out', CHOICE: 'oil', FIRE: 'fire', FLEECE: 'see', FLEECEL: 'feel', FACEL: 'sale', NURSE: 'bird', START: 'car', STRUT: 'cup', NEAR: 'here', SQUARE: 'hair', LOT: 'hot', BATH: 'dance' };
  const base = a => ({ tx: 'us', txl: 'us', us: 'us', nz: 'gb', nzl: 'gb', gb: 'gb' })[a];

  const lerp = (p, u) => { const k = u * (p.length - 1), i = Math.min(p.length - 2, Math.floor(k)), f = k - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; };
  // position of the vowel, plus how far it travels. Travel does not depend on the size of the speaker, so it counts more.
  const vec = p => {
    const v = [], q = [0, 1, 2, 3, 4].map(i => { const z = lerp(p, i / 4); return [D.bark(z[0]), .75 * D.bark(z[1])]; });
    for (const z of q) v.push(.8 * z[0], .8 * z[1]);
    for (const i of [0, 1]) v.push((i ? 1.7 : 1.1) * ((q[4][i] + q[3][i]) / 2 - (q[0][i] + q[1][i]) / 2));
    return v;
  };
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = a => Math.sqrt(dot(a, a) / 5);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // P: five measured [F1, F2] points. k: [k1, k2] speaker scale. acc: tx | nz | us
  function vowel(P, key, acc, k) {
    const tg = (T[acc] || {})[key]; if (!P || !tg) return null;
    const nt = N[base(acc)][key] || tg, p = P.map(q => [q[0] / k[0], q[1] / k[1]]);
    const vp = vec(p), vt = vec(tg), vn = vec(nt), ax = sub(vt, vn), L = dot(ax, ax), d = len(sub(vp, vt));
    let dial = null, s;
    const close = Math.exp(-Math.pow(Math.max(0, d - .45) / 1.55, 2));
    if (len(ax) > .35) { dial = dot(sub(vp, vn), ax) / L; const prog = clamp((dial + .05) / .85, 0, 1); s = .55 * prog + .45 * close; s = Math.min(s, dial < .25 ? .5 : dial < .5 ? .72 : 1); }
    else s = close;
    return { score: Math.round(100 * clamp(s, 0, 1)), dial, d, norm: p, target: tg, neutral: nt, tip: tip(p, tg, nt, key, acc, s) };
  }

  function tip(p, t, n, key, acc, s) {
    if (s > .86) return ['That one is there. Say it again without thinking about it.', 'Right on the mark. Now try it inside a sentence.', 'Lovely. Lock that shape in and move on.'][Math.floor(Math.random() * 3)];
    const mean = (a, i) => a.reduce((q, x) => q + x[i], 0) / a.length, P = p, Q = [0, .25, .5, .75, 1].map(u => lerp(t, u));
    const mv = a => Math.hypot(D.bark(a[a.length - 1][0]) - D.bark(a[0][0]), D.bark(a[a.length - 1][1]) - D.bark(a[0][1])), dm = mv(P) - mv(Q);
    const f1 = D.bark(mean(P, 0)) - D.bark(mean(Q, 0)), f2 = D.bark(mean(P, 1)) - D.bark(mean(Q, 1)), out = [[Math.abs(f1), f1 > 0 ? 'Your mouth is too open. Close the jaw a little.' : 'Drop your jaw more. The vowel needs more room.'],
      [Math.abs(f2) * .8, f2 > 0 ? 'Your tongue is too far forward. Pull it back, or round your lips a touch.' : 'Bring your tongue forward, as if a smile were hiding behind the sound.']];
    if (Math.abs(dm) > 1.1) out.push([Math.abs(dm) * .75, dm > 0 ? (key === 'PRICE' || key === 'FIRE' ? 'It still slides up at the end. Freeze your jaw open until the vowel is over.' : 'Too much movement. Hold the vowel steadier.') : 'It stays too still. Let the vowel travel from one place to the next.']);
    return out.sort((a, b) => b[0] - a[0])[0][1];
  }

  // three held vowels -> speaker scale
  const REF = { ee: [300, 2250], ah: [730, 1130], oo: [330, 900] };
  function calibrate(m) {
    const g = i => { let s = 0, w = 0; for (const q of Object.keys(REF)) if (m[q]) { const z = q === 'oo' && i ? .4 : 1; s += z * Math.log(m[q][i] / REF[q][i]); w += z; } return Math.exp(s / w); };
    return [clamp(g(0), .85, 1.45), clamp(g(1), .88, 1.35)];
  }
  const guessK = f0 => { const k = clamp(1 + (f0 - 130) / 70 * .15, 1, 1.17); return [k, k]; };

  // no calibration yet: judge the size of the voice from its pitch
  const size = (x, sr, k) => { if (k) return k; const f = D.analyze(x, sr, { noFormants: true }).f0.filter(Boolean).sort((a, b) => a - b), g = guessK(f[f.length >> 1] || 130); g.f0 = f[f.length >> 1] || 0; return g; };

  // sentence: ref clip meta + audio vs player audio
  function sentence(ref, meta, x, sr, acc, k) {
    k = size(x, sr, k); const A = D.analyze(x, sr, { k: (k[0] + k[1]) / 2 }), al = D.align(ref, 24000, x, sr); if (!al || !A.n) return null;
    const at = t => clamp(Math.round((al.map(t) - A.t0) / A.hop), 0, A.n - 1), vow = [];
    for (const [i, a, b, , key] of meta.s) {
      if (!key || b - a < .06) continue;
      let p = at(a), q = at(b); while (p < q && !A.f0[p]) p++; while (q > p && !A.f0[q]) q--;
      if (q - p < 4) continue;
      const r = vowel(D.path(A, p, q, 5), key, acc, k); if (r) vow.push({ w: i, key, ...r });
    }
    // rhythm: each word's share of the total time
    const W = meta.w.map(w => [w[2] - w[1], Math.max(.02, al.map(w[2]) - al.map(w[1]))]), R = W.reduce((s, w) => s + w[0], 0), U = W.reduce((s, w) => s + w[1], 0);
    let e = 0, ew = 0; W.forEach(w => { const z = Math.sqrt(w[0]); e += z * Math.min(1.2, Math.abs(Math.log((w[1] / U) / (w[0] / R)))); ew += z; });
    const rhythm = W.length > 1 ? Math.round(100 * clamp(1.12 - 1.35 * e / ew, 0, 1)) : null, tempo = U / R;
    // melody: semitones around own median, sampled on the reference timeline
    const n = meta.f.length, rf = meta.f.map(v => v || null), uf = rf.map((_, i) => { const t = (i + .5) / n * meta.d, j = at(t), c = [A.f0[j - 1], A.f0[j], A.f0[j + 1]].filter(Boolean); return c.length ? c.sort((a, b) => a - b)[c.length >> 1] : null; });
    const st = a => { const v = a.filter(Boolean).sort((p, q) => p - q), m = v[v.length >> 1] || 1; return a.map(q => q ? 12 * Math.log2(q / m) : null); };
    const rs = st(rf), us = st(uf); let sx = 0, sy = 0, sxy = 0, sxx = 0, syy = 0, c = 0;
    rs.forEach((a, i) => { const b = us[i]; if (a === null || b === null || Math.abs(b) > 14) return; c++; sx += a; sy += b; sxy += a * b; sxx += a * a; syy += b * b; });
    const cov = c * sxy - sx * sy, vr = c * sxx - sx * sx, vu = c * syy - sy * sy, cor = c > 5 ? cov / Math.sqrt(vr * vu + 1e-9) : 0, rg = c > 5 ? Math.sqrt((vu + 1e-9) / (vr + 1e-9)) : 0;
    const melody = Math.round(100 * clamp(.5 + .5 * cor - .22 * Math.max(0, Math.log(1 / clamp(rg, .2, 1))), 0, 1));
    return { vow, rhythm, tempo, melody, range: rg, ref: rs, usr: us, at: al.map, cost: al.cost, A, f0: k.f0 };
  }

  // one word: find the model's vowel in the player's recording, then measure it
  function word(ref, meta, x, sr, acc, k, keys) {
    k = size(x, sr, k); const A = D.analyze(x, sr, { k: (k[0] + k[1]) / 2 }); if (!A.n || !A.max) return null;
    const sg = meta.s.find(s => !keys || keys.includes(s[4])) || meta.s[0], al = sg && D.align(ref, 24000, x, sr);
    let a, b; const nu = D.nucleus(A, 9);
    if (al) {
      const at = t => clamp(Math.round((al.map(t) - A.t0) / A.hop), 0, A.n - 1); a = at(sg[1] + .015); b = at(sg[2] - .01);
      while (a < b && (!A.f0[a] || A.rms[a] < A.max * .2)) a++; while (b > a && (!A.f0[b] || A.rms[b] < A.max * .2)) b--;
    }
    if (!al || b - a < 6) { if (!nu) return null; [a, b] = nu; }
    const P = D.path(A, a, b, 5), r = sg && vowel(P, sg[4], acc, k);
    return { A, a, b, f0: k.f0, dur: (b - a) * A.hop, ref: sg ? sg[2] - sg[1] : 0, ...(r || { score: null, norm: P }) };
  }

  // does the end of the line rise? semitones between the last voiced stretch's start and end
  // Semitones the voice climbs at the very end: from the last valley up to the final beat (negative = it fell).
  function finalRise(A) {
    const v = [];
    A.f0.forEach((f, i) => { if (!f || A.rms[i] < A.max * .08 || A.per[i] < .72) return; const l = v.slice(-3).map(q => q[1]).sort((a, b) => a - b)[1]; if (l && (f / l < .66 || f / l > 1.6) && i - v[v.length - 1][0] < .12 / A.hop) return; v.push([i, f]); });
    if (v.length < 8) return 0;
    const L = v.filter(q => q[0] > v[v.length - 1][0] - .5 / A.hop).map(q => q[1]), m = a => a.slice().sort((x, y) => x - y)[a.length >> 1], z = Math.max(3, Math.min(Math.round(.05 / A.hop), L.length >> 2));
    const st = (a, b) => 12 * Math.log2(a / b), end = m(L.slice(-z)); let low = 1e9, top = 0;
    for (let i = 0; i + z <= L.length; i++) { const q = m(L.slice(i, i + z)); low = Math.min(low, q); top = Math.max(top, q); }
    const up = st(end, low), down = st(top, end); return down > up + 1 ? up - down : up;
  }

  const api = { N, T, EX, vowel, calibrate, guessK, word, sentence, finalRise, base, lerp, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Score = api;
})(typeof window !== 'undefined' ? window : globalThis);

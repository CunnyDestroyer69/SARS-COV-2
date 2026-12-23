/* Writes new sight-reading pieces. Every piece has a phrase plan, a chord progression with real
   cadences, a melody found by searching for the best line over those chords, and a matching left hand. */
'use strict';
const LEVELS = [
  { n: 1, name: 'Five notes', learn: 'One hand at a time, moving by step', keys: [[0, 0]], times: [[4, 4]], bars: 4, tex: 'single', cells: ['q', 'h'], leap: 1, tempo: [56, 66], lh: ['none'] },
  { n: 2, name: 'Steps and skips', learn: 'Thirds, G position, hands taking turns', keys: [[0, 0], [1, 0]], times: [[4, 4], [3, 4]], bars: 4, tex: 'alt', cells: ['q', 'q', 'h', 'rq'], leap: 2, tempo: [60, 72], lh: ['none'] },
  { n: 3, name: 'Hands together', learn: 'Long notes in the left hand', keys: [[0, 0], [1, 0], [-1, 0]], times: [[4, 4], [3, 4]], bars: 4, tex: 'both', cells: ['q', 'q', 'h', 'rq'], leap: 2, tempo: [60, 72], lh: ['drone', 'halves'], pos: 1 },
  { n: 4, name: 'Eighth notes', learn: 'Pairs of eighths, fifths in the left hand', keys: [[0, 0], [1, 0], [-1, 0], [0, 1]], times: [[4, 4], [3, 4], [2, 4]], bars: 8, tex: 'both', cells: ['q', 'ee', 'ee', 'h', 'rq'], leap: 3, tempo: [60, 76], lh: ['halves', 'fifths', 'broken'], range: [28, 36] },
  { n: 5, name: 'Dots and minor keys', learn: 'Dotted quarters, raised sevenths, two sharps or flats', keys: [[1, 0], [-1, 0], [2, 0], [-2, 0], [-1, 1], [1, 1], [0, 1]], times: [[4, 4], [3, 4]], bars: 8, tex: 'both', cells: ['q', 'ee', 'q.e', 'q.e', 'h'], leap: 4, tempo: [66, 84], lh: ['broken', 'triads', 'fifths'], range: [28, 37], dyn: 1, slur: 1 },
  { n: 6, name: 'Compound time', learn: '6/8, block triads and broken-chord bass', keys: [[0, 0], [1, 0], [-1, 0], [2, 0], [-2, 0], [2, 1], [-2, 1], [1, 1]], times: [[6, 8], [6, 8], [3, 4], [4, 4]], bars: 8, tex: 'both', cells: ['q', 'ee', 'q.e', 'h', 'C3', 'C21', 'C1', 'C21'], leap: 5, tempo: [54, 76], lh: ['triads', 'alberti', 'waltz', 'comp'], range: [28, 38], dyn: 1, slur: 1, chrom: .1 },
  { n: 7, name: 'Sixteenths', learn: 'Running notes over an Alberti bass', keys: [[3, 0], [-3, 0], [2, 0], [-2, 0], [2, 1], [-2, 1], [-3, 1]], times: [[4, 4], [2, 4], [3, 4], [6, 8]], bars: 8, tex: 'both', cells: ['q', 'ee', 's4', 'ess', 'sse', 'h', 'C3', 'C21', 'C1', 'Css'], leap: 5, tempo: [60, 80], lh: ['alberti', 'triads', 'waltz', 'comp', 'walk'], range: [28, 39], dyn: 1, slur: 1, chrom: .15, dbl: .12 },
  { n: 8, name: 'Syncopation', learn: 'Off-beats, ties and moving chords', keys: [[3, 0], [-3, 0], [1, 0], [-1, 0], [3, 1], [-3, 1], [-4, 1]], times: [[4, 4], [4, 4], [3, 4], [6, 8]], bars: 8, tex: 'both', cells: ['q', 'ee', 'syn', 'q.e', 're', 'ess', 's4', 'C3', 'C21', 'C12', 'Css'], leap: 6, tempo: [66, 88], lh: ['walk', 'triads', 'stride', 'waltz', 'comp', 'arp'], range: [27, 40], dyn: 1, slur: 1, chrom: .2, dbl: .2, sec: .4 },
  { n: 9, name: 'Triplets and dots', learn: 'Triplets, dotted eighths, wider leaps', keys: [[4, 0], [-4, 0], [3, 0], [-3, 0], [4, 1], [-4, 1], [-1, 1]], times: [[4, 4], [3, 4], [9, 8], [6, 8]], bars: 8, tex: 'both', cells: ['q', 'ee', 'tri', 'tri', 'e.s', 's4', 'h', 'C3', 'C21', 'Css', 'Cd'], leap: 7, tempo: [66, 92], lh: ['stride', 'arp', 'waltz', 'triads', 'comp', 'walk'], range: [26, 42], dyn: 1, slur: 1, chrom: .3, dbl: .25, sec: .5 },
  { n: 10, name: 'Inner voices', learn: 'Two lines in one hand, wide arpeggios', keys: [[4, 0], [-4, 0], [5, 0], [-5, 0], [4, 1], [-4, 1], [5, 1], [-5, 1]], times: [[4, 4], [3, 4], [12, 8], [9, 8]], bars: 8, tex: 'both', cells: ['q', 'ee', 'q.e', 'ess', 'h', 'tri', 'C3', 'C21', 'C1', 'Cd'], leap: 7, tempo: [60, 84], lh: ['arp', 'arp', 'walk', 'triads', 'comp'], range: [30, 42], dyn: 1, slur: 1, chrom: .3, dbl: .15, sec: .5, inner: .8 },
  { n: 11, name: 'Every key', learn: 'Sixteen bars, any key, a middle section that travels', keys: [[5, 0], [-5, 0], [6, 0], [-6, 0], [5, 1], [-5, 1], [6, 1], [-6, 1], [4, 0], [-4, 0], [2, 1], [-3, 1]], times: [[4, 4], [3, 4], [6, 8], [12, 8]], bars: 16, tex: 'both', cells: ['q', 'ee', 's4', 'ess', 'sse', 'q.e', 'tri', 'syn', 'e.s', 'C3', 'C21', 'Css', 'Cs6', 'Cd'], leap: 8, tempo: [69, 96], lh: ['arp', 'stride', 'alberti', 'waltz', 'walk', 'comp', 'triads'], range: [26, 43], dyn: 1, slur: 1, chrom: .35, dbl: .3, sec: .6, inner: .25 },
  { n: 12, name: 'Concert reader', learn: 'Uneven meters, both hands busy, melody in either hand', keys: [[6, 0], [-6, 0], [5, 0], [-5, 0], [7, 0], [6, 1], [-6, 1], [5, 1], [3, 1], [-2, 1], [1, 0]], times: [[5, 4], [7, 8], [4, 4], [3, 4], [9, 8]], bars: 16, tex: 'both', cells: ['ee', 's4', 's4', 'ess', 'sse', 'tri', 'syn', 'e.s', 'q', 'C3', 'Css', 'Cs6', 'C12', 'Cd'], leap: 9, tempo: [80, 112], lh: ['arp16', 'stride', 'arp', 'alberti', 'walk', 'comp', 'triads'], range: [25, 45], dyn: 1, slur: 1, chrom: .4, dbl: .35, sec: .6, inner: .2, lhTune: .35 },
];
/* rhythm cells: [base, dots, triplet, rest]. Names starting with C belong to compound time */
const N = (b, d = 0, t = 0, r = 0) => ({ b, d, t, r, len: durTicks(b, d, t) });
const CELLS = {
  q: [N(4)], h: [N(2)], ee: [N(8), N(8)], 'q.e': [N(4, 1), N(8)], s4: [N(16), N(16), N(16), N(16)], ess: [N(8), N(16), N(16)], sse: [N(16), N(16), N(8)], 'e.s': [N(8, 1), N(16)],
  tri: [N(8, 0, 1), N(8, 0, 1), N(8, 0, 1)], syn: [N(8), N(4), N(8)], rq: [N(4, 0, 0, 1)], re: [N(8, 0, 0, 1), N(8)], w: [N(1)], 'h.': [N(2, 1)],
  C1: [N(4, 1)], C3: [N(8), N(8), N(8)], C21: [N(4), N(8)], C12: [N(8), N(4)], Css: [N(8), N(16), N(16), N(8)], Cs6: [N(16), N(16), N(16), N(16), N(16), N(16)], Cd: [N(8, 1), N(16), N(8)], Cr: [N(8, 0, 0, 1), N(8), N(8)],
};
const cellLen = c => CELLS[c].reduce((a, n) => a + n.len, 0);

const PROG = {
  major: { open: [[1, 4, 1, 5], [1, 6, 2, 5], [1, 1, 4, 5], [1, 3, 4, 5], [1, 5, 6, 5], [1, 6, 4, 5]], close: [[1, 4, 5, 1], [4, 2, 5, 1], [6, 2, 5, 1], [4, 1, 5, 1], [2, 5, 5, 1], [1, 2, 5, 1]], mid: [[6, 3, 4, 5], [4, 1, 2, 5], [6, 2, 6, 5], [2, 6, 4, 5]] },
  minor: { open: [[1, 4, 1, 5], [1, 6, 4, 5], [1, 7, 6, 5], [1, 1, 4, 5], [1, 4, 6, 5]], close: [[1, 4, 5, 1], [6, 4, 5, 1], [4, 1, 5, 1], [6, 2, 5, 1], [4, 5, 5, 1]], mid: [[3, 7, 6, 5], [6, 3, 4, 5], [4, 7, 3, 5], [3, 7, 4, 5]] },
};
const MOODS = [
  { t: [40, 60], words: ['Adagio', 'Lento', 'Largo'], names: ['Evening Song', 'Slow Air', 'Lullaby'], legato: 1 },
  { t: [60, 76], words: ['Andante', 'Andante cantabile', 'Tenderly'], names: ['Song Without Words', 'Quiet Walk', 'Reverie', 'Prelude'], legato: 1 },
  { t: [76, 92], words: ['Moderato', 'Andantino', 'Simply'], names: ['Study', 'Album Leaf', 'Folk Song', 'Intermezzo'], legato: .6 },
  { t: [92, 200], words: ['Allegretto', 'Allegro', 'With spirit'], names: ['Scherzo', 'Little March', 'Capriccio', 'Étude'], legato: .3 },
];

function fillBar(ticks, compound, cells, { cadence = false, first = false, avoidRest = false } = {}) {
  const pool = cells.filter(c => (c[0] === 'C') === compound && !(avoidRest && /^r|Cr/.test(c)));
  if (cadence) {
    if (compound) { const out = []; let left = ticks; if (ticks > 1440 && Math.random() < .6) { out.push(N(4), N(8)); left -= 720; } out.push(...splitTicks(left).map(s => N(s.base, s.dots))); return out; }
    const out = []; let left = ticks;
    if (ticks >= 1440 && Math.random() < .65) { const c = pick(pool.filter(c => cellLen(c) === 480 && c[0] !== 'r').concat('q')); out.push(...CELLS[c]); left -= 480; }
    if (left === 1440 && Math.random() < .3) { out.push(N(2), N(4, 0, 0, 1)); return out; }
    out.push(...splitTicks(left).map(s => N(s.base, s.dots))); return out;
  }
  for (let tries = 0; tries < 60; tries++) {
    const out = []; let t = 0, ok = true;
    while (t < ticks) {
      const fit = pool.filter(c => { const L = cellLen(c); return t + L <= ticks && !(L === 960 && c !== 'h' && t % 960 && ticks !== 1440) && !(c === 'h' && ticks === 1920 && t === 480) && !(first && t === 0 && CELLS[c][0].r) && !(CELLS[c][0].r && out.some(n => n.r)); });
      if (!fit.length) { if (!compound && ticks - t >= 480) out.push(N(4)), t += 480; else if (ticks - t === 240) out.push(N(8)), t += 240; else { ok = false; break; } continue; }
      const c = pick(fit); out.push(...CELLS[c]); t += cellLen(c);
    }
    if (ok && out.some(n => !n.r)) return out;
  }
  return splitTicks(ticks).map(s => N(s.base, s.dots));
}
function barRhythm(time, cells, o) {
  if (time[1] === 8 && time[0] % 3 === 0) { const out = []; if (o && o.cadence) return fillBar(barTicks(time), true, cells, o); for (let i = 0; i < time[0] / 3; i++) out.push(...fillBar(720, true, cells, { ...o, first: o && o.first && i === 0 })); return out; }
  if (time[1] === 8) { const parts = time[0] === 7 ? [480, 480, 720] : [720, 480], out = []; for (const p of parts) out.push(...(o && o.cadence ? splitTicks(p).map(s => N(s.base, s.dots)) : p === 720 ? CELLS[pick(['C3', 'C21'])] : CELLS[pick(cells.filter(c => c[0] !== 'C' && cellLen(c) === 480 && c[0] !== 'r' && c !== 'tri'))])); return out; }
  return fillBar(barTicks(time), false, cells, o);
}

function mkChord(deg, key, minor, sec) {
  const tonic = tonicStep(key, minor), root = mod(tonic + deg - 1, 7), alt = {};
  if (minor && deg === 5) alt[mod(tonic + 6, 7)] = keyAlter(key, mod(tonic + 6, 7)) + 1;
  if (sec) { const third = mod(root + 2, 7), a = keyAlter(key, third), rs = SEMI[root] + keyAlter(key, root); alt[third] = a + (4 - mod(SEMI[third] + a - rs, 12)); const fifth = mod(root + 4, 7), b = keyAlter(key, fifth), need = 7 - mod(SEMI[fifth] + b - rs, 12); if (need) alt[fifth] = b + need; }
  const tones = [root, mod(root + 2, 7), mod(root + 4, 7)];
  return { deg, root, tones, sev: mod(root + 6, 7), alt, has: s => tones.includes(s) || ((deg === 5 || sec) && s === mod(root + 6, 7)) };
}

function melodyLine(slots, { lo, hi, leap, key, start, end, arch, tonic, soft }) {
  // Viterbi search over staff positions with a little randomness: smooth, singable, lands on its cadences
  const n = slots.length, span = hi - lo + 1, cost = [], back = [];
  const alterAt = (d, ch) => { const s = mod(d, 7); return s in ch.alt ? ch.alt[s] : keyAlter(key, s); };
  for (let i = 0; i < n; i++) {
    cost.push(new Float64Array(span).fill(1e9)); back.push(new Int16Array(span));
    const sl = slots[i];
    for (let a = 0; a < span; a++) {
      const d = lo + a, st = mod(d, 7), inCh = sl.ch.has(st);
      let own = Math.random() * 1.5 + Math.abs(d - (lo + (hi - lo) * arch(i / n))) * .22;
      if (!inCh) own += sl.strong ? 3.2 : .5;
      if (sl.strong && st === sl.ch.sev) own += .8;
      if (i === 0 && start !== undefined && d !== start) own += 6;
      if (sl.end === 'half' && !(inCh && st !== sl.ch.sev)) own += 9;
      if (sl.end === 'full') own += st === tonic ? 0 : 40;
      if (end !== undefined && i === n - 1 && d !== end) own += 30;
      if (i === 0) { cost[0][a] = own + (inCh ? 0 : 5); continue; }
      for (let b = 0; b < span; b++) {
        const p = lo + b, iv = Math.abs(d - p), pr = slots[i - 1], pIn = pr.ch.has(mod(p, 7));
        if (iv > leap) continue;
        let c = iv === 0 ? 1.1 + (sl.len <= 240 ? 1.4 : 0) : iv === 1 ? 0 : iv === 2 ? (leap > 1 ? .45 : 2) : .9 + (iv - 3) * .35 + (sl.len <= 120 ? 2.5 : 0);
        if (!inCh && iv > 1) c += 2.2; if (!pIn && iv > 1) c += 2.6;
        if (iv > 2 && i > 1) { const q = lo + back[i - 1][b]; if ((d - p) * (p - q) > 0 && Math.abs(p - q) > 1) c += 1.6; }
        const m0 = fromDia(p, alterAt(p, pr.ch)).midi, m1 = fromDia(d, alterAt(d, sl.ch)).midi, semi = Math.abs(m1 - m0);
        if (iv === 1 && semi > 2) c += 5; if (iv === 3 && semi === 6) c += 3; if (iv === 0 && semi) c += 1.5; if (iv === 1 && semi === 0) c += 5;
        const tot = cost[i - 1][b] + c + own; if (tot < cost[i][a]) { cost[i][a] = tot; back[i][a] = b; }
      }
    }
  }
  let a = cost[n - 1].indexOf(Math.min(...cost[n - 1])); const path = [];
  for (let i = n - 1; i >= 0; i--) { path.unshift(lo + a); a = back[i][a]; }
  return path.map((d, i) => fromDia(d, alterAt(d, slots[i].ch)));
}

function pitchIn(step, alter, near) { let best = null; for (let o = 0; o < 8; o++) { const p = mkPitch(step, alter, o); if (!best || Math.abs(p.midi - near) < Math.abs(best.midi - near)) best = p; } return best; }
const chordAlt = (ch, s, key) => s in ch.alt ? ch.alt[s] : keyAlter(key, s);
function voicing(ch, key, prev, lo = 46, hi = 60) {
  let best = null, bc = 1e9;
  for (let inv = 0; inv < 3; inv++) for (let o = 1; o < 5; o++) {
    const ds = []; let d = o * 7 + ch.tones[inv]; for (let i = 0; i < 3; i++) { while (mod(d, 7) !== ch.tones[(inv + i) % 3]) d++; ds.push(d); d++; }
    const ps = ds.map(x => fromDia(x, chordAlt(ch, mod(x, 7), key)));
    if (ps[0].midi < lo || ps[2].midi > hi) continue;
    const c = prev ? ps.reduce((s, p, i) => s + Math.abs(p.midi - prev[i].midi), 0) : Math.abs(ps[1].midi - 53) + inv * 2; if (c < bc) { bc = c; best = ps; }
  }
  return best || [0, 1, 2].map(i => pitchIn(ch.tones[i], chordAlt(ch, ch.tones[i], key), 50 + i * 4));
}

function leftHand(kind, chords, time, key, lv, minorKey) {
  const bar = barTicks(time), compound = time[1] === 8 && time[0] % 3 === 0; let prevV = null, prevR = null; const out = [];
  const E = (n, notes, x = {}) => ({ base: n.b, dots: n.d, tup: n.t, dur: n.len, rest: !notes, notes: notes ? [].concat(notes).map(p => ({ ...p })) : [], art: [], ...x });
  const hold = (ps, len = bar) => splitTicks(len).map((s, i, a) => { const e = E(N(s.base, s.dots), ps); if (i < a.length - 1) e.notes.forEach(p => { p.tieS = true; }); return e; });
  chords.forEach((ch, bi) => {
    const last = bi === chords.length - 1, al = s => chordAlt(ch, s, key);
    const root = lv <= 3 ? pitchIn(ch.root, al(ch.root), 52) : pitchIn(ch.root, al(ch.root), prevR ? (prevR.midi + 46) / 2 : 45); prevR = root;
    const above = (s, p) => { let d = dia(p) + 1; while (mod(d, 7) !== s) d++; return fromDia(d, al(s)); };
    const third = above(ch.tones[1], root), fifth = above(ch.tones[2], root), oct = fromDia(dia(root) + 7, root.alter), tenth = above(ch.tones[1], oct);
    const v = voicing(ch, key, prevV); prevV = v; const evs = [];
    const Q = N(4), H = N(2), Ei = N(8), S16 = N(16), DQ = N(4, 1), beats = bar / 480;
    if (last && kind !== 'drone') { evs.push(...hold(kind === 'triads' ? v : lv < 5 ? [root, fifth] : [root, oct])); out.push(evs); return; }
    switch (kind) {
      case 'halves': if (bar === 1920) evs.push(E(H, root), E(H, fifth.midi < 60 ? fifth : third)); else evs.push(...hold(root)); break;
      case 'fifths': if (bar === 1920 && bi % 2) evs.push(E(H, [root, fifth]), E(H, [root, fifth])); else evs.push(...hold([root, fifth])); break;
      case 'broken': if (compound) { for (let i = 0; i < bar / 720; i++) evs.push(E(Ei, root), E(Ei, third), E(Ei, fifth)); } else { const pat = { 4: [root, fifth, third, fifth], 3: [root, third, fifth], 2: [root, fifth], 5: [root, fifth, third, fifth, third] }[beats] || [root]; pat.forEach(p => evs.push(E(Q, p))); } break;
      case 'triads': if (compound) for (let i = 0; i < bar / 720; i++) evs.push(E(DQ, v)); else if (time[1] === 8) evs.push(E(Q, v), E(Q, v), E(DQ, v)); else if (bar === 1920) (bi % 2 && lv > 5 ? [0, 1, 1, 1] : [2, 2]).forEach(x => evs.push(x === 2 ? E(H, v) : x ? E(Q, v) : E(Q, null))); else if (bar === 1440) bi % 2 ? evs.push(E(Q, null), E(Q, v), E(Q, v)) : evs.push(...hold(v)); else evs.push(...hold(v)); break;
      case 'alberti': if (compound) for (let i = 0; i < bar / 720; i++) evs.push(E(Ei, v[0]), E(Ei, v[1]), E(Ei, v[2])); else if (time[1] === 8) [0, 2, 1, 2, 0, 1, 2].forEach(i => evs.push(E(Ei, v[i]))); else for (let i = 0; i < beats * 2; i++) evs.push(E(Ei, v[[0, 2, 1, 2][i % 4]])); break;
      case 'waltz': if (bar === 1440 && !compound) evs.push(E(Q, pitchIn(ch.root, al(ch.root), 41)), E(Q, v), E(Q, v)); else return out.push(leftHand(compound ? 'comp' : 'stride', [ch, ch], time, key, lv)[0]); break;
      case 'stride': if (time[1] === 8) return out.push(leftHand(compound ? 'comp' : 'triads', [ch, ch], time, key, lv)[0]); { const lowR = pitchIn(ch.root, al(ch.root), 41), low5 = pitchIn(ch.tones[2], al(ch.tones[2]), 40); for (let i = 0; i < beats; i++) evs.push(E(Q, i % 2 ? v : i % 4 === 2 && lowR.midi !== low5.midi ? low5 : lowR, lv > 8 && i % 2 ? { art: ['stac'] } : {})); } break;
      case 'comp': if (!compound) return out.push(leftHand('triads', [ch, ch], time, key, lv)[0]); for (let i = 0; i < bar / 720; i++) evs.push(E(Q, i % 2 ? pitchIn(ch.tones[2], al(ch.tones[2]), 42) : pitchIn(ch.root, al(ch.root), 42)), E(Ei, v)); break;
      case 'arp': { const seq = compound ? [root, fifth, oct, tenth, oct, fifth] : [root, fifth, oct, fifth, tenth, fifth, oct, fifth]; const cap = p => p.midi > 62 ? fromDia(dia(p) - 7, p.alter) : p; for (let i = 0; i < bar / 240; i++) evs.push(E(Ei, cap(seq[i % seq.length]))); } break;
      case 'arp16': { const sq = [v[0], v[2], v[1], v[2]]; if (time[1] === 8) for (let i = 0; i < bar / 240; i++) evs.push(E(Ei, [root, fifth, oct][i % 3])); else for (let i = 0; i < beats * 4; i++) evs.push(E(S16, sq[i % 4])); } break;
      case 'walk': if (time[1] === 8) return out.push(leftHand(compound ? 'arp' : 'triads', [ch, ch], time, key, lv)[0]); { const nx = chords[bi + 1] || ch, goal = pitchIn(nx.root, chordAlt(nx, nx.root, key), root.midi); let d = dia(root); const g = dia(goal); const steps = [root]; const path = [ch.tones[1], ch.tones[2], ch.tones[1]]; for (let i = 1; i < beats; i++) { if (i === beats - 1) d = g + (g >= dia(steps[i - 1]) ? -1 : 1); else { d = dia(steps[i - 1]) + 1; while (mod(d, 7) !== path[(i - 1) % 3]) d += (i % 2 ? 1 : -1); } if (d === dia(steps[i - 1])) d += d === g + 1 ? 2 : -2; const st = mod(d, 7); steps.push(fromDia(d, al(st))); } steps.forEach(p => evs.push(E(Q, p.midi > 60 ? fromDia(dia(p) - 7, p.alter) : p))); } break;
      default: evs.push(...hold(root));
    }
    out.push(evs);
  });
  return out;
}

function generatePiece(o = {}) {
  const lv = clamp(Math.round(o.level || 1), 1, 12), L = LEVELS[lv - 1];
  const [key, minorKey] = o.key !== undefined ? [o.key, o.minor ? 1 : 0] : pick(L.keys);
  const time = o.time || pick(L.times), bars = o.bars || L.bars, tex = o.texture || L.tex;
  const compound = time[1] === 8 && time[0] % 3 === 0, bt = pulse(time);
  let cells = L.cells; if (compound && !cells.some(c => c[0] === 'C')) cells = [...cells, 'C1', 'C3', 'C21'];
  if (o.busy) cells = cells.concat(cells.filter(c => CELLS[c].length > 2));
  let tempo = o.tempo || Math.round(rnd(L.tempo[0], L.tempo[1]) * (compound ? .86 : time[1] === 8 ? 1.9 : 1)); if (!o.tempo) tempo -= tempo % 2;
  const mood = MOODS.find(m => tempo < m.t[1]) || MOODS[2], P = PROG[minorKey ? 'minor' : 'major'], tonic = tonicStep(key, minorKey);
  // phrases
  const phrases = Math.max(1, Math.round(bars / 4)); let degs = [];
  const opening = pick(P.open), parallel = Math.random() < .65;
  for (let p = 0; p < phrases; p++) { if (p === phrases - 1) degs.push(...(phrases > 1 && parallel ? [opening[0], opening[1], 5, 1] : pick(P.close))); else if (p === 0) degs.push(...opening); else if (phrases === 4 && p === 1) degs.push(opening[0], opening[1], 5, 1); else degs.push(...pick(P.mid)); }
  if (lv <= 2) degs = degs.map((d, i) => i === degs.length - 1 ? 1 : i % 4 === 2 && phrases === 1 ? 5 : [1, 5, 4, 1][d % 4]);
  degs = degs.slice(0, bars);
  const chords = degs.map((d, i) => mkChord(d, key, minorKey, L.sec && degs[i + 1] === 5 && (d === 2 || (minorKey && d === 6 && 0)) && Math.random() < L.sec));
  // where the tune lives
  let lo, hi; const T0 = [28, 35].map(b => b + mod(tonic, 7));
  if (!L.range) { const useG = lv > 1 && Math.random() < .4 && !minorKey; const base = lv === 1 || !useG ? T0[0] : T0[0]; lo = base > 34 ? base - 7 : base; if (lo > 32) lo -= 7; if (lo < 27) lo += 7; hi = lo + 4; } else [lo, hi] = L.range;
  const lhLead = (tex === 'both' && lv >= 5 && Math.random() < (o.lhTune ?? L.lhTune ?? 0));
  // rhythm plan: bars that share a letter share a rhythm
  const rhythms = {}, plan = degs.map((_, i) => { const k = i % 4, end = i === bars - 1; return end ? 'Z' : k === 3 ? 'C' : k === 2 && lv > 3 ? 'B' : k === 1 && lv > 2 ? pick(['A', 'B']) : 'A'; });
  for (const l of 'ABCZ') rhythms[l] = barRhythm(time, l === 'C' && lv > 6 ? cells : cells, { cadence: l === 'Z' || (l === 'C' && lv < 9), first: true, avoidRest: l === 'Z' });
  if (lv > 6) rhythms.B2 = barRhythm(time, cells, { first: false });
  const slots = []; const ticks = barTicks(time);
  degs.forEach((d, i) => { let t = 0; const r = rhythms[plan[i] === 'B' && i > 4 && rhythms.B2 && Math.random() < .5 ? 'B2' : plan[i]]; r.forEach((n, j) => { slots.push({ bar: i, t, n, len: n.len, ch: chords[i], strong: t % bt.ticks < 2 && (t === 0 || bt.ticks === 720 || t % (bt.ticks * 2) < 2 || time[0] === 3), rest: !!n.r }); t += n.len; }); });
  const live = slots.filter(s => !s.rest);
  live.forEach((s, i) => { const nx = live[i + 1]; if (!nx) s.end = 'full'; else if (nx.bar !== s.bar && s.bar % 4 === 3) s.end = phrases === 4 && s.bar === 7 ? 'full' : 'half'; });
  const peak = .45 + Math.random() * .35, hgt = .45 + Math.random() * .4, dir = Math.random() < .7 ? 1 : -1;
  const arch = x => clamp(.42 + dir * hgt * (Math.exp(-(((x * phrases) % 1 - peak) ** 2) / .06) - .35), 0, 1);
  let line = melodyLine(live, { lo, hi, leap: L.leap, key, arch, tonic });
  // a parallel phrase repeats its opening two bars exactly, as real melodies do
  if (phrases > 1 && parallel) { const src = live.map((s, i) => [s, i]).filter(([s]) => s.bar < 2), at = (phrases - 1) * 4; const dst = live.map((s, i) => [s, i]).filter(([s]) => s.bar >= at && s.bar < at + 2); if (src.length === dst.length && src.every(([s], i) => s.t === dst[i][0].t && s.len === dst[i][0].len)) { const from = dst[dst.length - 1][1] + 1, tail = live.slice(from); const startD = src.map(([, i]) => line[i]); dst.forEach(([, i], j) => { line[i] = startD[j]; }); const lastD = dia(startD[startD.length - 1]); let best = null, bc = 99; for (let k = 0; k < 6; k++) { const alt = melodyLine(tail, { lo, hi, leap: L.leap, key, arch: x => arch(.5 + x / 2), tonic }); const c = Math.abs(dia(alt[0]) - lastD); if (c > 0 && c < bc || !best) { bc = c; best = alt; } } best.forEach((p, i) => { line[from + i] = p; }); } }
  // chromatic neighbours
  if (L.chrom) for (let i = 1; i < line.length - 1; i++) { const a = line[i - 1], b = line[i], c = line[i + 1]; if (live[i].strong || live[i].len > 480 || Math.random() > L.chrom * 1.6) continue; if (dia(a) === dia(c) && dia(b) === dia(a) - 1 && a.midi - b.midi === 2 && b.alter < 1) line[i] = mkPitch(b.step, b.alter + 1, b.oct); else if (dia(c) - dia(a) === 2 && dia(b) === dia(a) + 1 && c.midi - b.midi === 2 && b.midi - a.midi === 2 && 0) line[i] = b; }
  // build right-hand events
  const barsOut = degs.map(() => []); let li = 0; const inner = L.inner && Math.random() < L.inner && !o.simple, second = degs.map(() => null);
  for (const s of slots) {
    const e = { base: s.n.b, dots: s.n.d, tup: !!s.n.t, dur: s.len, rest: s.rest, notes: [], art: [], t: s.t };
    if (!s.rest) {
      const p = { ...line[li++] }; e.notes = [p];
      if (L.dbl && !inner && s.strong && s.len >= 480 && Math.random() < L.dbl * 1.6) { for (const g of shuffle([2, 5, 3])) { const d = dia(p) - g, st = mod(d, 7); if (s.ch.has(st) && d >= 28) { e.notes.unshift(fromDia(d, chordAlt(s.ch, st, key))); break; } } }
    }
    barsOut[s.bar].push(e);
  }
  if (inner && tex === 'both') degs.forEach((_, i) => { if (i === bars - 1 && 0) return; const low = Math.min(...barsOut[i].flatMap(e => e.notes.map(n => dia(n)))); const cand = []; for (let d = low - 1; d >= low - 6 && d >= 28; d--) if (chords[i].tones.includes(mod(d, 7))) cand.push(d); if (!cand.length) return; const p = fromDia(cand[0], chordAlt(chords[i], mod(cand[0], 7), key)); second[i] = splitTicks(ticks).map((s, k, a) => ({ base: s.base, dots: s.dots, dur: s.dur, notes: [{ ...p, tieS: k < a.length - 1 }], art: [] })); });
  // left hand
  let kind = o.lh || pick(L.lh); if (tex !== 'both') kind = 'none';
  let lhBars = kind === 'none' ? null : leftHand(kind, chords, time, key, lv, minorKey);
  let rhBars = barsOut;
  const down = (evs, oct) => evs.map(e => ({ ...e, notes: e.notes.map(p => ({ ...mkPitch(p.step, p.alter, p.oct - oct), tieS: p.tieS })) }));
  const silent = () => [{ base: 1, dots: 0, dur: ticks, rest: true, notes: [], art: [] }];
  const only = o.hands && o.hands !== 'both' ? o.hands : null;
  let staves = ['treble', 'bass'];
  if (tex === 'single' || only) { const left = only ? only === 'lh' : Math.random() < .45; if (left) { lhBars = rhBars.map(b => down(b, dia(b.find(e => !e.rest)?.notes[0] || { oct: 4, step: 0 }) > 33 ? 2 : 1)); const top = Math.max(...lhBars.flat().flatMap(e => e.notes.map(n => n.midi))); if (top > 64) lhBars = lhBars.map(b => down(b, 1)); rhBars = null; staves = ['bass']; } else { lhBars = null; staves = ['treble']; } }
  else if (tex === 'alt') { const first = Math.random() < .7 ? 0 : 1; const L2 = [], R2 = []; rhBars.forEach((b, i) => { const left = (Math.floor(i / 2) + first) % 2 === 1; L2.push(left ? down(b, 1) : silent()); R2.push(left ? silent() : b); }); rhBars = R2; lhBars = L2; }
  else if (lhLead) { const chordsR = degs.map((_, i) => { const v = voicing(chords[i], key, null, 60, 77); return splitTicks(ticks).map(s => ({ base: s.base, dots: s.dots, dur: s.dur, notes: v.map(p => ({ ...p })), art: [] })); }); lhBars = rhBars.map(b => down(b.map(e => ({ ...e, notes: e.notes.slice(-1) })), 2)); const top = Math.max(...lhBars.flat().flatMap(e => e.notes.map(n => n.midi))); if (top < 48) lhBars = lhBars.map(b => down(b, -1)); rhBars = chordsR; second.fill(null); }
  // expression
  const tune = lhLead || !rhBars ? lhBars : rhBars, legato = Math.random() < mood.legato;
  if (L.slur) tune.forEach((b, i) => { const ns = b.filter(e => !e.rest); if (ns.length < 2) return; if (legato) { ns[0].slurS = 1; ns[ns.length - 1].slurE = 1; } else for (const e of ns) if (e.base === 4 && !e.dots && Math.random() < .6) e.art.push('stac'); else if (e.base === 8 && !e.tup && ns.length > 3 && e.t % 480 === 240 && lv > 6) e.art.push('stac'); });
  if (lv >= 3) { const f = (rhBars || lhBars)[0].find(e => !e.rest) || (rhBars || lhBars)[0][0]; const d0 = pick(mood.legato > .5 ? ['p', 'mp', 'mf'] : ['mf', 'f', 'mf']); f.dyn = d0; if (L.dyn && bars >= 8) { const R = rhBars || lhBars, m = R[4] && R[4].find(e => !e.rest), h0 = R[2] && R[2].find(e => !e.rest), h1 = R[3] && R[3].filter(e => !e.rest).pop(); if (m) { m.dyn = d0 === 'p' || d0 === 'mp' ? 'mf' : 'p'; if (h0 && h1 && h0 !== h1) { h0.hairS = m.dyn === 'mf' ? '<' : '>'; h1.hairE = true; } } } }
  if (lv <= 4) { if (rhBars) { const e = rhBars.flat().find(e => !e.rest); if (e && !L.range) e.notes[0].fing = clamp(dia(e.notes[0]) - lo + 1, 1, 5); } if (lhBars && (tex === 'alt' || staves[0] === 'bass')) { const e = lhBars.flat().find(e => !e.rest), low = Math.min(...lhBars.flat().filter(e => !e.rest).map(e => dia(e.notes[0]))); if (e && !L.range) e.notes[0].fing = clamp(5 - (dia(e.notes[0]) - (tex === 'alt' ? lo - 7 : low)), 1, 5); } }
  const str = bs => bs && bs.map(evsToDsl).join(' | ');
  const piece = { id: 'g' + Date.now().toString(36) + rnd(100, 999), title: `${pick(mood.names)} in ${keyName(key, minorKey)}`, composer: `Level ${lv}, written just now`, level: lv, key, minor: !!minorKey, time, tempo, tempoText: pick(mood.words), staves, rh: str(rhBars), lh: str(lhBars), gen: true };
  if (rhBars && second.some(Boolean) && staves.length === 2) piece.rh2 = second.map(b => b ? evsToDsl(b) : 'r:w').join(' | ');
  return piece;
}

/** Rhythm-only lines for the tapping trainer */
const RHYTHM_LEVELS = [
  { name: 'Quarters and halves', cells: ['q', 'q', 'h'], times: [[4, 4]] }, { name: 'Quarter rests', cells: ['q', 'q', 'h', 'rq'], times: [[4, 4], [3, 4]] },
  { name: 'Eighth pairs', cells: ['q', 'ee', 'ee', 'rq', 'h'], times: [[4, 4], [3, 4], [2, 4]] }, { name: 'Dotted quarters', cells: ['q', 'ee', 'q.e', 'q.e', 'h'], times: [[4, 4], [3, 4]] },
  { name: '6/8 time', cells: ['C3', 'C21', 'C1', 'C21'], times: [[6, 8], [9, 8]] }, { name: 'Sixteenths', cells: ['q', 'ee', 's4', 'ess', 'sse'], times: [[4, 4], [2, 4], [3, 4]] },
  { name: 'Off-beats', cells: ['q', 're', 'syn', 'syn', 'ee', 'q.e'], times: [[4, 4]] }, { name: 'Triplets and dotted eighths', cells: ['tri', 'tri', 'e.s', 'q', 'ee'], times: [[4, 4], [3, 4]] },
  { name: 'Compound sixteenths', cells: ['Css', 'Cd', 'C3', 'C12', 'Cr', 'C21'], times: [[6, 8], [9, 8], [12, 8]] }, { name: 'Everything', cells: ['s4', 'ess', 'sse', 'syn', 're', 'tri', 'e.s', 'q.e'], times: [[4, 4], [3, 4], [5, 4]] },
];
function generateRhythm(level, { bars = 4, two = false, time } = {}) {
  const L = RHYTHM_LEVELS[clamp(level, 1, 10) - 1]; time = time || pick(L.times);
  const line = (cells, busy) => Array.from({ length: bars }, (_, i) => evsToDsl(barRhythm(time, cells, { first: i === 0, cadence: i === bars - 1 }).map(n => ({ base: n.b, dots: n.d, tup: !!n.t, rest: !!n.r, notes: n.r ? [] : [mkPitch(6, 0, 4)], art: [] }))).replace(/b4/g, 'x')).join(' | ');
  const calm = time[1] === 8 ? ['C1', 'C21'] : level > 5 ? ['q', 'ee', 'rq'] : ['q', 'h'];
  return { title: L.name, time, tempo: time[1] === 8 ? 58 : 60 + level * 2, staves: two ? ['rhythm', 'rhythm'] : ['rhythm'], rh: line(L.cells), lh: two ? line(calm) : undefined };
}

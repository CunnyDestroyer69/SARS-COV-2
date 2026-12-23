/* Music model: pitches, keys, the compact note language, scores and timelines.
   Note language, one string per hand, bars split by "|":
     c4:q  e4+g4:h  f#5:e.  bb3:s  r:q      pitch(+pitch):length, length carries on until changed
     w h q e s t = whole half quarter eighth sixteenth thirty-second, "." dotted, "3" triplet
     ~ tie   ( ) slur   ' staccato   > accent   _ tenuto   ^ fermata   /1 finger
     !p !mf !f dynamics   !< !> hairpin start   !. hairpin end   !cresc !dim !rit words            */
'use strict';
const TPQ = 480;
const LETTERS = 'cdefgab';
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const SHARP_ORDER = [3, 0, 4, 1, 5, 2, 6];
const FLAT_ORDER = [6, 2, 5, 1, 4, 0, 3];
const BASE_OF = { w: 1, h: 2, q: 4, e: 8, s: 16, t: 32 };
const LETTER_OF = { 1: 'w', 2: 'h', 4: 'q', 8: 'e', 16: 's', 32: 't' };
const MAJOR_BY_FIFTHS = { '-7': 'Cb', '-6': 'Gb', '-5': 'Db', '-4': 'Ab', '-3': 'Eb', '-2': 'Bb', '-1': 'F', 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#', 7: 'C#' };
const MINOR_BY_FIFTHS = { '-7': 'Ab', '-6': 'Eb', '-5': 'Bb', '-4': 'F', '-3': 'C', '-2': 'G', '-1': 'D', 0: 'A', 1: 'E', 2: 'B', 3: 'F#', 4: 'C#', 5: 'G#', 6: 'D#', 7: 'A#' };

const mod = (a, n) => ((a % n) + n) % n;
const pretty = s => String(s).replace(/##/g, '𝄪').replace(/#/g, '♯').replace(/([A-Ga-g])bb/g, '$1𝄫').replace(/([A-Ga-g])b/g, '$1♭');
const keyName = (fifths, minor) => pretty((minor ? MINOR_BY_FIFTHS : MAJOR_BY_FIFTHS)[fifths]) + (minor ? ' minor' : ' major');

function mkPitch(step, alter, oct) { return { step, alter, oct, midi: (oct + 1) * 12 + SEMI[step] + alter }; }
const dia = p => p.oct * 7 + p.step;
function fromDia(d, alter = 0) { return mkPitch(mod(d, 7), alter, Math.floor(d / 7)); }
function pitchName(p, oct) { return LETTERS[p.step].toUpperCase() + (p.alter > 0 ? '♯'.repeat(p.alter) : '♭'.repeat(-p.alter)) + (oct ? p.oct : ''); }
function pitchDsl(p) { return LETTERS[p.step] + (p.alter > 0 ? '#'.repeat(p.alter) : 'b'.repeat(-p.alter)) + p.oct; }
function parsePitch(s) {
  const m = /^([a-gA-G])(##|bb|#|b|n)?(-?\d)$/.exec(s);
  if (!m) return null;
  const a = { '##': 2, bb: -2, '#': 1, b: -1, n: 0 }[m[2]] || 0;
  return mkPitch(LETTERS.indexOf(m[1].toLowerCase()), a, +m[3]);
}
/** alteration that a key signature gives to a letter */
function keyAlter(fifths, step) {
  if (fifths > 0) return SHARP_ORDER.indexOf(step) < fifths ? 1 : 0;
  if (fifths < 0) return FLAT_ORDER.indexOf(step) < -fifths ? -1 : 0;
  return 0;
}
/** spell a midi number sensibly in a key */
function spell(midi, fifths = 0) {
  const pc = mod(midi, 12);
  let best = null;
  for (let step = 0; step < 7; step++) for (const alter of [0, 1, -1]) {
    if (mod(SEMI[step] + alter, 12) !== pc) continue;
    const inKey = keyAlter(fifths, step) === alter;
    let cost = inKey ? 0 : alter === 0 ? 1 : (alter > 0) === (fifths >= 0) ? 2 : 3;
    if (!inKey && fifths === 0 && (pc === 10 || pc === 3)) cost = alter < 0 ? 2 : 2.5;
    if (!best || cost < best.cost) best = { step, alter, cost };
  }
  const oct = Math.floor((midi - SEMI[best.step] - best.alter) / 12) - 1;
  return mkPitch(best.step, best.alter, oct);
}
const tonicStep = (fifths, minor) => LETTERS.indexOf((minor ? MINOR_BY_FIFTHS : MAJOR_BY_FIFTHS)[fifths][0].toLowerCase());

function durTicks(base, dots = 0, tup = false) {
  let d = (TPQ * 4) / base, t = d;
  for (let i = 0; i < dots; i++) { d /= 2; t += d; }
  return Math.round(tup ? t * 2 / 3 : t);
}
/** Break a tick length into plain note values, longest first */
function splitTicks(n) {
  const opts = [[1920, 1, 0], [1440, 2, 1], [960, 2, 0], [720, 4, 1], [480, 4, 0], [360, 8, 1], [240, 8, 0], [180, 16, 1], [120, 16, 0], [60, 32, 0]];
  const out = [];
  for (const [t, base, dots] of opts) while (n >= t - 1) { out.push({ dur: t, base, dots }); n -= t; if (n < 1) break; }
  return out;
}
const barTicks = time => Math.round(time[0] * TPQ * 4 / time[1]);

const NOTE_RE = /^(\(*)((?:[a-gA-G](?:##|bb|#|b|n)?\d)(?:\+[a-gA-G](?:##|bb|#|b|n)?\d)*|r|x)(?::([whqest])(\.{0,2})(3)?)?((?:\/\d|[~)>'_^])*)$/;

function parseVoice(str, staff, v, errors) {
  const bars = String(str).trim().replace(/^\|+|\|+$/g, '').split('|');
  let base = 4, dots = 0, tup = false;
  return bars.map((bar, bi) => {
    const evs = []; let t = 0, pend = {};
    for (const tok of bar.trim().split(/\s+/)) {
      if (!tok) continue;
      if (tok[0] === '!') {
        const k = tok.slice(1);
        if (k === '<' || k === '>') pend.hairS = k; else if (k === '.') pend.hairE = true;
        else if (/^(ppp|pp|p|mp|mf|f|ff|fff|sf|sfz|fp)$/.test(k)) pend.dyn = k;
        else pend.word = { cresc: 'cresc.', dim: 'dim.', rit: 'rit.', atempo: 'a tempo', dolce: 'dolce', legato: 'legato', leggiero: 'leggiero', espr: 'espressivo' }[k] || k.replace(/-/g, ' ').slice(0, 24);
        continue;
      }
      const m = NOTE_RE.exec(tok);
      if (!m) { errors.push(`bar ${bi + 1}: can't read "${tok.slice(0, 20)}"`); continue; }
      if (m[3]) { base = BASE_OF[m[3]]; dots = m[4].length; tup = !!m[5]; }
      const ev = { t, dur: durTicks(base, dots, tup), base, dots, tup, staff, v, notes: [], art: [], ...pend }; pend = {};
      if (m[2] === 'r') ev.rest = true;
      else if (m[2] === 'x') ev.notes = [{ ...mkPitch(6, 0, 4) }];
      else ev.notes = m[2].split('+').map(parsePitch).sort((a, b) => dia(a) - dia(b) || a.midi - b.midi);
      if (m[1]) ev.slurS = m[1].length;
      const suf = m[6] || '';
      for (const f of suf.matchAll(/\/(\d)/g)) { const n = ev.notes.find(n => !n.fing); if (n) n.fing = +f[1]; }
      for (const c of suf.replace(/\/\d/g, '')) {
        if (c === '~') ev.notes.forEach(n => { n.tieS = true; });
        if (c === ')') ev.slurE = (ev.slurE || 0) + 1;
        if (c === "'") ev.art.push('stac'); if (c === '>') ev.art.push('accent'); if (c === '_') ev.art.push('ten'); if (c === '^') ev.art.push('ferm');
      }
      evs.push(ev); t += ev.dur;
    }
    return { evs, len: t };
  });
}

/** Build a score from the note language. Extra text keys (title, composer…) are kept as they are. */
function buildScore(o) {
  if (o.raw) return unpackScore(o);
  const errors = [];
  const time = o.time || [4, 4], full = barTicks(time);
  const types = o.staves || (o.rh && o.lh ? ['treble', 'bass'] : o.lh ? ['bass'] : ['treble']);
  const src = [];
  if (types.length === 2) { src.push([o.rh, 0, 0], [o.rh2, 0, 1], [o.lh, 1, 0], [o.lh2, 1, 1]); }
  else { src.push([o.rh || o.lh, 0, 0], [o.rh2 || (!o.rh && o.lh2), 0, 1]); }
  const parsed = src.filter(s => s[0]).map(([s, st, v]) => ({ st, v, bars: parseVoice(s, st, v, errors) }));
  const n = Math.max(...parsed.map(p => p.bars.length));
  const measures = [];
  for (let i = 0; i < n; i++) {
    const content = Math.max(0, ...parsed.map(p => (p.bars[i] && !(p.bars[i].evs.length === 1 && p.bars[i].evs[0].rest && p.bars[i].evs[0].base === 1) ? p.bars[i].len : 0)));
    let len = full;
    if (o.pickup && (i === 0 || (i === n - 1 && content < full))) len = content || full;
    const voices = [];
    for (const p of parsed) {
      const b = p.bars[i] || { evs: [], len: 0 };
      if (p.v === 1 && !b.evs.some(e => !e.rest)) continue;
      if (b.evs.length === 1 && b.evs[0].rest && b.evs[0].base === 1) { b.evs[0].dur = b.len = len; b.evs[0].full = true; }
      if (Math.abs(b.len - len) > 2 && b.len) errors.push(`bar ${i + 1} ${p.st ? 'left' : 'right'} hand${p.v ? ' 2' : ''}: ${+(b.len / TPQ).toFixed(2)} beats, needs ${+(len / TPQ).toFixed(2)}`);
      let t = b.len;
      b.evs = b.evs.filter(e => e.t + e.dur <= len + 2);
      t = b.evs.reduce((a, e) => a + e.dur, 0);
      if (len - t > 2) {
        if (t === 0) b.evs.push({ t: 0, dur: len, base: 1, dots: 0, rest: true, full: true, notes: [], art: [], staff: p.st, v: p.v });
        else for (const s of splitTicks(len - t).reverse()) { b.evs.push({ t, ...s, rest: true, notes: [], art: [], staff: p.st, v: p.v }); t += s.dur; }
      }
      if (b.evs.length === 1 && b.evs[0].rest) { b.evs[0].full = true; b.evs[0].dur = len; b.evs[0].base = 1; b.evs[0].dots = 0; }
      voices.push({ staff: p.st, v: p.v, evs: b.evs });
    }
    const extra = {}; if (o.clefs && o.clefs[i]) extra.clefs = o.clefs[i];
    measures.push({ ...extra, len, off: i === 0 && len < full ? full - len : 0, voices });
  }
  const { rh, lh, rh2, lh2, staves, ...meta } = o;
  const score = { tempo: 80, ...meta, src: { rh, lh, rh2, lh2 }, time, key: o.key || 0, minor: !!o.minor, staves: types, measures, errors };
  linkTies(score);
  return score;
}

/** Imported scores are stored as compact arrays: [t, dur, base, dots, notes, flags, extras] */
function unpackScore(o) {
  const measures = o.raw.map(m => ({
    len: m.l, off: m.o || 0, ...(m.k !== undefined ? { key: m.k } : {}), ...(m.t ? { time: m.t } : {}), ...(m.c ? { clefs: m.c } : {}), repS: m.rs, repE: m.re, ending: m.en,
    voices: m.v.map(v => ({ staff: v.s, v: v.v, evs: v.e.map(([t, dur, base, dots, ns, fl = '', x = {}]) => {
      const e = { t, dur, base, dots, staff: v.s, v: v.v, art: [], notes: ns ? ns.split('+').map(q => { const p = parsePitch(q.replace(/[~/].*$/, '')); if (q.includes('~')) p.tieS = true; const f = /\/(\d)/.exec(q); if (f) p.fing = +f[1]; return p; }) : [] };
      if (!ns) e.rest = true; if (fl.includes('h')) e.hidden = true; if (fl.includes('F')) e.full = true;
      e.slurS = (fl.match(/\(/g) || []).length; e.slurE = (fl.match(/\)/g) || []).length; for (const [c, a] of [["'", 'stac'], ['>', 'accent'], ['_', 'ten'], ['^', 'ferm'], ['A', 'marc'], ['T', 'trill']]) if (fl.includes(c)) e.art.push(a);
      if (x.n) { e.tup = true; e.tn = x.n; e.tm = x.m; } if (x.d) e.dyn = x.d; if (x.w) e.word = x.w; if (x.h) e.hairS = x.h; if (x.x) e.hairE = true; return e;
    }) })),
  }));
  const { raw, ...meta } = o; return linkTies({ tempo: 80, ...meta, key: o.key || 0, minor: !!o.minor, time: o.time || [4, 4], staves: o.staves, measures, errors: [] });
}

/** Fill tie ends and give every measure an absolute start */
function linkTies(score) {
  let start = 0;
  const open = {};
  for (const m of score.measures) {
    m.start = start; start += m.len;
    const evs = m.voices.flatMap(v => v.evs).sort((a, b) => a.t - b.t);
    for (const e of evs) for (const n of e.notes) {
      const k = e.staff + ':' + n.midi, from = open[k];
      if (from && Math.abs(from.end - (m.start + e.t)) < 3) { n.tieE = true; from.note.tieTo = { n, e }; n.tieFrom = from.note; }
      delete open[k];
      if (n.tieS) open[k] = { note: n, end: m.start + e.t + e.dur };
    }
  }
  score.len = start;
  // ties that lead nowhere are dropped
  for (const m of score.measures) for (const v of m.voices) for (const e of v.evs) for (const n of e.notes) if (n.tieS && !n.tieTo) n.tieS = false;
  return score;
}

/** All onsets in playing order: [{tick, m, notes:[{n, e, midi, staff, dur}]}] */
function timeline(score, { hands = 'both', from = 0, to = score.measures.length - 1 } = {}) {
  const groups = new Map();
  for (let mi = from; mi <= Math.min(to, score.measures.length - 1); mi++) {
    const m = score.measures[mi];
    for (const v of m.voices) {
      if (score.staves.length === 2 && ((hands === 'rh' && v.staff) || (hands === 'lh' && !v.staff))) continue;
      for (const e of v.evs) for (const n of e.notes) {
        if (n.tieE && !(mi === from && n.tieFrom && e.t === 0)) continue;
        let dur = e.dur, x = n;
        while (x.tieTo) { dur += x.tieTo.e.dur; x = x.tieTo.n; }
        const tick = m.start + e.t;
        if (!groups.has(tick)) groups.set(tick, { tick, m: mi, t: e.t, notes: [] });
        const g = groups.get(tick);
        const same = g.notes.find(a => a.midi === n.midi);
        if (same) { same.dur = Math.max(same.dur, dur); (same.twins ||= []).push(n); } else g.notes.push({ n, e, midi: n.midi, staff: v.staff, dur, short: e.art.includes('stac'), loud: e.art.includes('accent') });
      }
    }
  }
  return [...groups.values()].sort((a, b) => a.tick - b.tick);
}
function scoreRange(score, hands = 'both') {
  let lo = 200, hi = 0;
  for (const g of timeline(score, { hands })) for (const n of g.notes) { lo = Math.min(lo, n.midi); hi = Math.max(hi, n.midi); }
  return lo > hi ? [60, 72] : [lo, hi];
}
/** Beats per bar as felt, and ticks per felt beat */
function pulse(time) {
  if (time[1] === 8 && time[0] === 3) return { n: 3, ticks: 240 };
  if (time[1] === 8 && time[0] % 3 === 0) return { n: time[0] / 3, ticks: 720 };
  if (time[1] === 8) return { n: time[0], ticks: 240 };
  if (time[1] === 2) return { n: time[0], ticks: 960 };
  if (time[1] === 16) return { n: time[0], ticks: 120 };
  return { n: time[0], ticks: 480 };
}
/** tempo is written in felt beats per minute */
const secPerTick = (score, tempo) => 60 / (tempo || score.tempo) / pulse(score.time).ticks;

const TEMPO_WORDS = [[45, 'Grave'], [58, 'Largo'], [68, 'Adagio'], [80, 'Andante'], [96, 'Moderato'], [112, 'Allegretto'], [140, 'Allegro'], [176, 'Vivace'], [400, 'Presto']];
const tempoWord = bpm => TEMPO_WORDS.find(t => bpm < t[0])[1];

/** Transpose by diatonic key: returns new note-language strings */
function transposeSource(o, toFifths) {
  const from = o.key || 0; if (from === toFifths) return o;
  const a = tonicStep(from, o.minor), b = tonicStep(toFifths, o.minor);
  const pa = mod(SEMI[a] + keyAlter(from, a), 12), pb = mod(SEMI[b] + keyAlter(toFifths, b), 12);
  let semis = mod(pb - pa, 12), steps = mod(b - a, 7);
  if (semis > 6) { semis -= 12; steps -= 7; }
  const f = s => s && s.replace(/(^|[\s(+|])([a-gA-G](?:##|bb|#|b|n)?\d)(?=[\s:+|~)>'_^\/]|$)/g, (_, pre, p) => {
    const x = parsePitch(p), d = dia(x) + steps, st = mod(d, 7), oct = Math.floor(d / 7);
    const midi = x.midi + semis, alter = midi - ((oct + 1) * 12 + SEMI[st]);
    return pre + (Math.abs(alter) <= 2 ? pitchDsl(mkPitch(st, alter, oct)) : pitchDsl(spell(midi, toFifths)));
  });
  return { ...o, key: toFifths, rh: f(o.rh), lh: f(o.lh), rh2: f(o.rh2), lh2: f(o.lh2) };
}

/** Write a score's hands back out as note language (used to store generated pieces) */
function evsToDsl(evs) {
  let last = '';
  return evs.map(e => {
    const d = LETTER_OF[e.base] + '.'.repeat(e.dots || 0) + (e.tup ? '3' : '');
    const p = e.rest ? 'r' : e.notes.map(pitchDsl).join('+');
    let s = (e.dyn ? '!' + e.dyn + ' ' : '') + (e.hairS ? '!' + e.hairS + ' ' : '') + (e.hairE ? '!. ' : '') + '('.repeat(e.slurS || 0) + p + (d !== last ? ':' + d : '');
    last = d;
    for (const n of e.notes) if (n.fing) s += '/' + n.fing;
    if (e.notes.some(n => n.tieS)) s += '~';
    s += (e.art || []).map(a => ({ stac: "'", accent: '>', ten: '_', ferm: '^' }[a])).join('') + ')'.repeat(e.slurE || 0);
    return s;
  }).join(' ');
}

/** Intervals and chords */
const INTERVAL_NAMES = ['Unison', '2nd', '3rd', '4th', '5th', '6th', '7th', 'Octave'];
const CHORDS = {
  maj: { name: 'major', steps: [0, 2, 4], semis: [0, 4, 7] }, min: { name: 'minor', steps: [0, 2, 4], semis: [0, 3, 7] },
  dim: { name: 'diminished', steps: [0, 2, 4], semis: [0, 3, 6] }, aug: { name: 'augmented', steps: [0, 2, 4], semis: [0, 4, 8] },
  dom7: { name: 'dominant 7th', steps: [0, 2, 4, 6], semis: [0, 4, 7, 10] }, maj7: { name: 'major 7th', steps: [0, 2, 4, 6], semis: [0, 4, 7, 11] },
  min7: { name: 'minor 7th', steps: [0, 2, 4, 6], semis: [0, 3, 7, 10] }, dim7: { name: 'diminished 7th', steps: [0, 2, 4, 6], semis: [0, 3, 6, 9] },
};
function chordPitches(root, type, inv = 0) {
  const c = CHORDS[type], out = c.steps.map((s, i) => {
    const d = dia(root) + s, st = mod(d, 7), oct = Math.floor(d / 7), midi = root.midi + c.semis[i];
    return mkPitch(st, midi - ((oct + 1) * 12 + SEMI[st]), oct);
  });
  for (let i = 0; i < inv; i++) { const p = out.shift(); out.push(mkPitch(p.step, p.alter, p.oct + 1)); }
  return out;
}

/* Small shared helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function weighted(items, w) { let s = items.reduce((a, x) => a + w(x), 0), r = Math.random() * s; for (const x of items) if ((r -= w(x)) <= 0) return x; return items[items.length - 1]; }
const median = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

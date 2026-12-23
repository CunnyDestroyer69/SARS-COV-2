/* Drills: short, fast, one skill at a time. Card drills share one engine; rhythm, look-hide-play and the note stream have their own. */
'use strict';
const P = parsePitch, D0 = s => dia(P(s));
const LAND = { t: ['c4', 'g4', 'c5', 'f5', 'c6'], b: ['c4', 'f3', 'c3', 'g2', 'c2'] };
/** the order notes are introduced: outward from the landmarks */
const LADDER = ['t:c4', 'b:f3', 't:g4', 'b:c4', 't:c5', 'b:c3', 't:d4', 't:f4', 'b:g3', 'b:e3', 't:a4', 't:b4', 'b:d3', 'b:b3', 't:e4', 'b:a3', 't:d5', 't:f5', 'b:g2', 'b:b2', 't:e5', 't:g5', 'b:a2', 'b:f2', 't:b3', 'b:d4', 't:a5', 'b:e2', 't:a3', 'b:e4', 't:c6', 'b:c2', 't:b5', 'b:d2', 't:g3', 'b:f4', 't:d6', 'b:b1', 't:e6', 'b:a1'].map(x => { const [c, p] = x.split(':'); return { c, p: P(p) }; });
const span = (c, a, b) => { const out = []; for (let d = D0(a); d <= D0(b); d++) out.push({ c, p: fromDia(d) }); return out; };
const NOTE_SETS = {
  smart: () => LADDER.slice(0, Store.s.unlocked), middle: () => [...span('t', 'c4', 'g4'), ...span('b', 'f3', 'c4')], landmarks: () => [...LAND.t.map(n => ({ c: 't', p: P(n) })), ...LAND.b.map(n => ({ c: 'b', p: P(n) }))],
  treble: () => span('t', 'c4', 'g5'), bass: () => span('b', 'f2', 'c4'), grand: () => [...span('t', 'c4', 'g5'), ...span('b', 'f2', 'c4')], ledger: () => [...span('t', 'f3', 'c4'), ...span('t', 'a5', 'e6'), ...span('b', 'c4', 'g4'), ...span('b', 'a1', 'e2')],
  accidentals: () => [...span('t', 'c4', 'g5'), ...span('b', 'f2', 'c4')].flatMap(x => { const out = []; for (const a of [1, -1]) out.push({ c: x.c, p: fromDia(dia(x.p), a) }); return out; }).filter(x => isBlack(x.p.midi)),
  weak: () => { const all = [...span('t', 'f3', 'e6'), ...span('b', 'a1', 'g4')].filter(x => Store.s.notes[x.c + x.p.midi]); all.sort((a, b) => Store.weakness(b.c + b.p.midi) - Store.weakness(a.c + a.p.midi)); return all.length >= 6 ? all.slice(0, 10) : NOTE_SETS.smart(); },
};
/** one note alone on its own staff */
const oneNote = (c, dsl, x = {}) => c === 'b' ? { lh: dsl, ...x } : { rh: dsl, ...x };
const CARD = { timeSig: false, tempo: false, barNumbers: false, openEnd: true, shrink: true };
const lettersOf = p => LETTERS[p.step].toUpperCase();
const ordinal = n => INTERVAL_NAMES[n - 1] || n + 'th';
const chordLabel = (root, type, inv = 0) => pitchName(root) + ' ' + CHORDS[type].name + (inv ? [', first inversion', ', second inversion', ', third inversion'][inv - 1] : '');

/** a short tune for listening and memory work: {rh|lh, time} in a five-finger or octave span */
function phrase(level, clef = 't', bars = 1) {
  const cells = [['q', 'q', 'h'], ['q', 'q', 'ee', 'h'], ['q', 'ee', 'ee', 'q.e'], ['ee', 'q.e', 'syn', 's4', 'ess']][clamp(level, 1, 4) - 1], key = level < 2 ? 0 : pick(level < 3 ? [0, 1, -1] : [0, 1, -1, 2, -2, 3, -3]);
  const root = tonicStep(key), base = clef === 't' ? 28 : 21, lo = base + mod(root, 7), reach = level < 3 ? 4 : 7; let pos = pick([0, 2, 4]), first = true; const out = [], ps = [];
  for (let b = 0; b < bars; b++) {
    let t = 0; const ns = []; while (t < 1920) { const fit = cells.filter(c => t + cellLen(c) <= 1920 && !(c === 'h' && t === 480) && !(c === 'syn' && t % 960)), c = pick(fit.length ? fit : ['q']); ns.push(...CELLS[c]); t += cellLen(c); }
    out.push(ns.map(n => { if (!first) { const m = weighted([-1, 1, 0, 2, -2, 3, -3, 4, -4], d => ({ 0: .5, 1: 4, 2: level > 1 ? 2 : 1.2, 3: level > 2 ? 1 : .2, 4: level > 2 ? .6 : 0 }[Math.abs(d)] * (pos + d < 0 || pos + d > reach ? 0 : 1))); pos += m; } first = false; const st = lo + pos, p = fromDia(st, keyAlter(key, mod(st, 7))); ps.push(p); return { p, n }; }));
  }
  return { clef, key, bars: out, score: () => phraseScore(clef, key, out), notes: ps };
}
const phraseScore = (clef, key, bars) => { const dsl = bars.map(b => b.map(({ p, n }) => `${pitchDsl(p)}:${LETTER_OF[n.b]}${'.'.repeat(n.d)}${n.t ? '3' : ''}`).join(' ')).join(' | '); return clef === 'b' ? { lh: dsl, key } : { rh: dsl, key }; };
/** a near miss of the same phrase, wrong in one readable way */
function twist(ph, how) {
  const bars = ph.bars.map(b => b.map(x => ({ ...x }))), flat = bars.flat(), n = flat.length, sh = (x, d) => { const dd = dia(x.p) + d; x.p = fromDia(dd, keyAlter(ph.key, mod(dd, 7))); };
  if (how === 'one') { const i = rnd(1, n - 1); sh(flat[i], pick([1, -1, 2, -2])); }
  else if (how === 'flip') { const a = dia(flat[0].p); for (const x of flat.slice(Math.max(1, n >> 1))) { const d = dia(x.p) - a; sh(x, d ? -2 * d : 2); } }
  else if (how === 'tail') { const d = pick([1, -1]); for (const x of flat.slice(-Math.max(1, Math.round(n / 3)))) sh(x, d); }
  else { for (const b of bars) { const i = b.findIndex((x, j) => b[j + 1] && b[j + 1].n.len !== x.n.len); if (i >= 0) { const t = b[i].n; b[i].n = b[i + 1].n; b[i + 1].n = t; break; } } if (JSON.stringify(bars) === JSON.stringify(ph.bars)) return twist(ph, 'one'); }
  return bars;
}

/* ---- the drill list ---- */
const SETS = [['smart', 'Adaptive'], ['middle', 'Around Middle C'], ['landmarks', 'Landmarks'], ['treble', 'Treble'], ['bass', 'Bass'], ['grand', 'Both'], ['ledger', 'Ledger lines'], ['accidentals', '♯ and ♭'], ['weak', 'My weak spots']];
const CLEFS = [['both', 'Both clefs'], ['t', 'Treble'], ['b', 'Bass']];
const clefPick = c => c === 'both' || !c ? pick(['t', 'b']) : c;
const DRILLS = {
  name: { title: 'Note flash cards', blurb: 'See a note, name it or play it. Slow notes come back more often.', skill: 'Notes', def: { set: 'smart' }, opts: [['set', SETS], ['ans', [['letters', 'Letters'], ['keys', 'Piano keys'], ['own', 'My piano']]]], pic: [{ rh: 'f5:w' }, {}],
    ask(d) {
      const pool = NOTE_SETS[d.cfg.set](), ans = d.cfg.ans || Store.s.set.answer, x = weighted(pool.filter(x => !d.recent.includes(x.c + x.p.midi)).concat(pool.length < 4 ? pool : []), x => Store.weakness(x.c + x.p.midi)) || pick(pool), k = x.c + x.p.midi; d.recent = [k, ...d.recent].slice(0, Math.min(3, pool.length - 1));
      const lo = Math.min(...pool.map(x => x.p.midi)), hi = Math.max(...pool.map(x => x.p.midi)), q = { id: k, key: k, score: oneNote(x.c, pitchDsl(x.p) + ':w'), hear: [x.p.midi], tell: pitchName(x.p, 1), noteOf: x.p.midi };
      if (ans === 'keys') return { ...q, q: 'Play this note', keys: [x.p.midi], range: [Math.min(lo - 1, 48), Math.max(hi + 1, 72)] };
      if (ans === 'own') return { ...q, q: 'Play this note on your piano', own: [x.p.midi] };
      if (x.p.alter) { const other = [x.p.alter > 0 ? fromDia(dia(x.p), -1) : fromDia(dia(x.p), 1), fromDia(dia(x.p)), fromDia(dia(x.p) + pick([1, -1]), x.p.alter)]; return { ...q, q: 'Name this note', choices: [pitchName(x.p), ...other.map(p => pitchName(p))] }; }
      return { ...q, q: 'Name this note', letters: lettersOf(x.p) };
    } },
  find: { title: 'Find the key', blurb: 'A letter name appears. Touch it on the keyboard without counting up from C.', skill: 'Keyboard', def: { kind: 'white' }, opts: [['kind', [['white', 'White keys'], ['black', 'Sharps and flats'], ['all', 'Everything']]]], pic: [{ rh: 'f#4:q bb4' }, {}],
    ask(d) { let p; do { const alter = d.cfg.kind === 'white' ? 0 : d.cfg.kind === 'black' ? pick([1, -1]) : pick([0, 0, 1, -1]); p = mkPitch(rnd(0, 6), alter, 4); } while (d.recent.includes(pitchName(p)) || (d.cfg.kind !== 'all' && p.alter && !isBlack(p.midi))); d.recent = [pitchName(p), ...d.recent].slice(0, 3); return { id: 'f' + pitchName(p), q: 'Tap this key, in any octave', bigText: pitchName(p), keys: [p.midi], anyOct: true, range: [48, 83], tell: pitchName(p) }; } },
  interval: { title: 'Intervals', blurb: 'Read the distance, not the names. The skill that makes reading fast.', skill: 'Shape', def: { max: 5, how: 'both', clef: 'both' }, opts: [['max', [[3, 'Steps and skips'], [5, 'Up to a 5th'], [8, 'Up to an octave']]], ['how', [['both', 'Mixed'], ['mel', 'One after another'], ['har', 'Stacked']]], ['clef', CLEFS]], pic: [{ rh: 'c4:h g4 | e4+c5:w' }, {}],
    ask(d) {
      const c = clefPick(d.cfg.clef), max = +d.cfg.max, base = c === 't' ? 28 : 16; let n, a; do { n = rnd(max === 3 ? 1 : 2, max); a = base + rnd(0, 13 - n); } while (d.last === n + ':' + a); d.last = n + ':' + a; const up = Math.random() < .5, lo = fromDia(a), hi = fromDia(a + n - 1), mel = max === 3 || d.cfg.how === 'mel' || (d.cfg.how === 'both' && Math.random() < .5);
      const [x, y] = up ? [lo, hi] : [hi, lo], score = oneNote(c, mel ? `${pitchDsl(x)}:h ${pitchDsl(y)}` : n === 1 ? pitchDsl(x) + ':w' : `${pitchDsl(lo)}+${pitchDsl(hi)}:w`), hear = mel ? [x.midi, y.midi] : [lo.midi, hi.midi];
      if (max === 3) { const names = ['Same note', 'Step up', 'Step down', 'Skip up', 'Skip down'], r = n === 1 ? 0 : (n - 2) * 2 + (up ? 1 : 2); return { id: 'i' + r, q: 'How does it move?', score, hear, gap: .32, choices: names, fixed: r, tell: names[r], cols: 5 }; }
      const names = INTERVAL_NAMES.slice(1, max); return { id: 'i' + n, q: 'Which interval?', score, hear, gap: mel ? .32 : 0, choices: names, fixed: n - 2, tell: ordinal(n), cols: names.length > 4 ? 0 : 4, why: n % 2 ? 'Odd intervals sit line to line or space to space.' : 'Even intervals go from a line to a space.' };
    } },
  chord: { title: 'Chords at a glance', blurb: 'Whole stacks read as one word instead of three letters.', skill: 'Harmony', def: { lv: 1, ans: 'name', clef: 'both' }, opts: [['lv', [[1, 'Root position'], [2, 'Inversions'], [3, 'Sevenths']]], ['ans', [['name', 'Name it'], ['keys', 'Play it'], ['sym', 'From the symbol']]], ['clef', CLEFS]], pic: [{ rh: 'c4+e4+g4:h a4+c5+f5' }, {}],
    ask(d) {
      const cfg = d.cfg, types = cfg.types || (+cfg.lv === 3 ? ['dom7', 'maj7', 'min7', 'dim7'] : +cfg.lv === 2 ? ['maj', 'min'] : ['maj', 'min', 'dim', 'aug']), maxInv = cfg.inv ?? (+cfg.lv === 2 ? 2 : 0), c = clefPick(cfg.clef), easy = [0, 1, 2, 3, 4, 5, 6].map(s => mkPitch(s, 0, c === 't' ? 4 : 3)).concat([mkPitch(6, -1, c === 't' ? 4 : 2), mkPitch(2, -1, c === 't' ? 4 : 3), mkPitch(3, 1, c === 't' ? 4 : 3), mkPitch(5, -1, c === 't' ? 4 : 2)]);
      let root, type, inv, ps; do { root = pick(easy); if (c === 'b' && root.step > 3 && root.oct === 3) root = mkPitch(root.step, root.alter, 2); type = pick(types); inv = rnd(0, maxInv); ps = chordPitches(root, type, inv); } while (ps.some(p => Math.abs(p.alter) > 1) || d.last === root.midi + type + inv); d.last = root.midi + type + inv;
      const label = chordLabel(root, type, inv), sym = pitchName(root) + { maj: '', min: 'm', dim: '°', aug: '+', dom7: '7', maj7: 'maj7', min7: 'm7', dim7: '°7' }[type], score = oneNote(c, ps.map(pitchDsl).join('+') + ':w'), base = { id: 'c' + type + inv, hear: ps.map(p => p.midi), tell: label, why: 'Notes from the bottom: ' + ps.map(p => pitchName(p)).join(', ') };
      const range = c === 't' ? [55, 84] : [38, 67]; if (cfg.ans === 'keys') return { ...base, q: 'Play this chord', score, keys: ps.map(p => p.midi), all: true, range }; if (cfg.ans === 'sym') return { ...base, q: 'Play this chord, any inversion', bigText: sym, keys: ps.map(p => p.midi), all: true, anyOct: true, range: [48, 83], reveal: score };
      const opts = new Set([label]); let guard = 0; while (opts.size < 4 && guard++ < 60) { const r = Math.random(), t2 = r < .5 ? pick(types) : type, i2 = r < .35 && maxInv ? rnd(0, maxInv) : inv, r2 = r > .4 ? fromDia(dia(root) + pick([-2, 2, 1, -1, 3])) : root; opts.add(chordLabel(r2, t2, i2)); } return { ...base, q: 'Which chord?', score, choices: [...opts] };
    } },
  keysig: { title: 'Key signatures', blurb: 'Know the key before the first note sounds.', skill: 'Keys', def: { max: 4, side: 0, minor: false }, opts: [['max', [[2, 'Up to 2'], [4, 'Up to 4'], [7, 'All']]], ['side', [[0, 'Both'], [1, 'Sharps'], [-1, 'Flats']]], ['minor', [[false, 'Major'], [true, 'Major and minor']]]], pic: [{ rh: 'r:w', key: 3 }, { hideRest: 1 }],
    ask(d) {
      const max = +d.cfg.max, side = +d.cfg.side, minorOn = String(d.cfg.minor) === 'true', all = []; for (let k = -max; k <= max; k++) if (!side || Math.sign(k) === side || k === 0) all.push(k); let k; do k = pick(all); while (k === d.last); d.last = k; const minor = minorOn && Math.random() < .5, others = shuffle(all.filter(x => x !== k)).sort((a, b) => Math.abs(a - k) - Math.abs(b - k) + (Math.random() - .5)).slice(0, 3); while (others.length < 3) { const x = rnd(-5, 5); if (x !== k && !others.includes(x)) others.push(x); }
      const why = k === 0 ? 'No sharps or flats.' : k > 0 ? 'Last sharp, up a half step, is the major key.' + (minor ? ' The minor key is a third below that.' : '') : (k === -1 ? 'One flat is F major.' : 'The second-to-last flat names the major key.') + (minor ? ' The minor key is a third below that.' : '');
      if (Math.random() < .3) return { id: 'k' + k + minor, q: `Which signature is ${keyName(k, minor)}?`, pics: [k, ...others].map(x => ({ score: { rh: 'r:w', key: x }, opts: { hideRest: 1 } })), tell: keyName(k, minor), why };
      return { id: 'k' + k + minor, q: minorOn ? `Which ${minor ? 'minor' : 'major'} key?` : 'Which key?', score: oneNote(pick(['t', 'b']), 'r:w', { key: k }), hideRest: true, choices: [k, ...others].map(x => keyName(x, minor)), tell: keyName(k, minor), why };
    } },
  rhythm: { title: 'Rhythm tapping', blurb: 'Tap the rhythm with one hand or two, and see how close each tap lands.', skill: 'Rhythm', kind: 'rhythm', pic: [{ rh: 'x:q x:e x x:q. x:e', staves: ['rhythm'] }, {}] },
  place: { title: 'Write the note', blurb: 'The reverse of reading: put the named note on the staff.', skill: 'Notes', def: { set: 'treble' }, opts: [['set', [['treble', 'Treble'], ['bass', 'Bass'], ['grand', 'Both'], ['ledger', 'Ledger lines']]]], pic: [{ rh: 'r:w' }, { hideRest: 1, ghost: 1 }],
    ask(d) { const pool = NOTE_SETS[d.cfg.set](); let x; do x = pick(pool); while (d.last === x.c + x.p.midi); d.last = x.c + x.p.midi; return { id: d.last, key: d.last, q: `Put ${pitchName(x.p, 1)} on the staff`, place: x, hear: [x.p.midi], tell: pitchName(x.p, 1), noteOf: x.p.midi }; } },
  stream: { title: 'Note stream', blurb: 'Notes drift toward the clef. Name each one before it gets there.', skill: 'Speed', kind: 'stream', pic: [{ rh: 'e4:q b4 g4 d5 | f4 c5 a4 e5' }, {}] },
  flash: { title: 'Look, hide, play', blurb: 'A bar appears, then disappears. Play it from memory.', skill: 'Reading ahead', kind: 'flash', pic: [{ rh: 'c4:q e4 g4 e4 | d4:h c4' }, { fade: 1 }] },
  match: { title: 'Hear it, find it', blurb: 'Listen to a phrase and pick the notation that matches.', skill: 'Ear', def: { lv: 1, clef: 't' }, opts: [['lv', [[1, 'Steps'], [2, 'Skips and eighths'], [3, 'Wider'], [4, 'Tricky rhythms']]], ['clef', CLEFS]], n: 8, pic: [{ rh: 'c4:e d4 e4 g4 e4:h' }, {}],
    ask(d) { const ph = phrase(+d.cfg.lv, clefPick(d.cfg.clef)), hows = shuffle(+d.cfg.lv > 1 ? ['one', 'flip', 'tail', 'rhythm'] : ['one', 'flip', 'tail']), seen = new Set([JSON.stringify(ph.score())]), pics = [ph.score()]; let g = 0; while (pics.length < 3 && g++ < 30) { const s = phraseScore(ph.clef, ph.key, twist(ph, hows[g % hows.length])), j = JSON.stringify(s); if (!seen.has(j) && !buildScore(s).errors.length) { seen.add(j); pics.push(s); } } return { id: 'm' + Date.now(), q: 'Which one did you hear?', dsl: ph.score(), tempo: 84, pics: pics.map(score => ({ score, opts: { timeSig: false, wide: 1 } })), wide: true, tell: 'this one' }; } },
  symbol: { title: 'Symbols and terms', blurb: 'Every mark on the page, and what it asks you to do.', skill: 'Language', def: { t: 'all' }, opts: [['t', [['all', 'Everything'], ['g', 'Signs only'], ['w', 'Italian words']]]], pic: [{ rh: '!p (c5:q^ b4_) a4> g4\'' }, {}],
    ask(d) {
      const all = GLOSSARY.flatMap(g => g.items.map(i => ({ g: g.t, i }))).filter(x => d.cfg.t === 'all' || (d.cfg.t === 'g') === !!x.i[1]), x = weighted(all.filter(x => !d.recent.includes(x.i[0])), x => Store.weakness('s:' + x.i[0])), [id, gn, name, mean_] = x.i; d.recent = [id, ...d.recent].slice(0, 6);
      const near = shuffle(all.filter(y => y.i[0] !== id && y.i[3] !== mean_)).sort((a, b) => (b.g === x.g) - (a.g === x.g)).slice(0, 3); const by = gn && Math.random() < .5;
      return { id: 's' + id, key: 's:' + id, q: by ? 'What is this called?' : 'What does this mean?', glyph: gn, bigText: gn ? '' : name, italic: !gn, choices: [by ? name : mean_, ...near.map(y => by ? y.i[2] : y.i[3])], tell: `${name}: ${mean_.toLowerCase()}`, cols: 2 };
    } },
};
/** the picture on a drill's tile, and small examples elsewhere */
function drillPic(el, d, sp = 9) {
  const [dsl, x] = d.pic, s = buildScore(dsl); const e = engrave(el, s, { ...CARD, sp, width: Math.min(el.clientWidth || 300, 300), shrink: 1.5 }); if (x.hideRest) $$('.rs', el).forEach(r => r.remove()); if (x.fade) e.notes.forEach(n => { if (n.m) n.el.style.opacity = .22; });
  if (x.ghost) e.over.innerHTML = `<g class="ghost">${gl('whole', e.stops[0].x, e.systems[0].staffY[0] + 25, 1)}</g><g style="color:var(--blue)">${gl('whole', e.stops[0].x + 40, e.systems[0].staffY[0] + 15, 1)}</g>`; return e;
}
const glyphSvg = (g, h = 46, pad = 6) => { const b = GLYPHS[g].b; return `<svg height="${h}" viewBox="${b[0] - pad} ${b[1] - pad} ${b[2] - b[0] + pad * 2} ${b[3] - b[1] + pad * 2}" style="max-width:100%" role="img" aria-label="symbol"><path fill="currentColor" d="${GLYPHS[g].d}"/></svg>`; };

/* ---- shared frame ---- */
class DrillBase {
  constructor(host, id, cfg = {}, o = {}) {
    this.host = host; this.id = id; this.def = DRILLS[id]; this.o = o; const saved = (Store.s.drills[id] || {}).cfg || {}; this.cfg = { ...this.def.def, ...(Object.keys(cfg).length ? { ans: saved.ans } : saved), ...cfg }; for (const k in this.cfg) if (this.cfg[k] === undefined) delete this.cfg[k];
    this.off = [Input.on(e => { if (e.on) Store.touch(); this.onInput && this.onInput(e); })]; this.frame_();
  }
  optsHtml() { return (this.def.opts || []).map(([k, items]) => { let v = this.cfg[k]; if (k === 'ans' && v === undefined && this.id === 'name') v = Store.s.set.answer; if (this.cfg.types && k === 'lv') v = ''; return seg(k, items, v); }).join(''); }
  frame_() {
    this.host.innerHTML = `<section class="drill"><div class="lbar"><button class="icon" data-back aria-label="Back">${icon('back')}</button><h1 style="font-size:23px;flex:1">${this.def.title}</h1><div class="hud"></div></div><div class="opts">${this.optsHtml()}</div><div class="sheet card"></div><div class="foot"></div></section>`;
    this.root = this.host.firstChild; this.card = $('.card', this.root); this.foot = $('.foot', this.root); this.hud = $('.hud', this.root); $('[data-back]', this.root).onclick = () => this.o.back();
    for (const [k, items] of this.def.opts || []) onSeg(this.root, k, async v => {
      const real = items.find(i => String(i[0]) === v)[0]; if (k === 'ans' && real === 'own') { const kind = Store.s.set.input; if (kind !== 'mic' && kind !== 'midi') { if (!await chooseInput(Input.midiPossible() && Input.midi ? 'midi' : 'mic')) { this.frame_(); this.start(); return; } } else if (kind === 'mic' && !Input.mic && !await chooseInput('mic')) return; }
      this.cfg[k] = real; if (k === 'lv') { delete this.cfg.types; delete this.cfg.inv; } if (k === 'ans' && this.id === 'name') Store.s.set.answer = real; this.remember(); this.start();
    });
  }
  remember() { (Store.s.drills[this.id] ||= {}).cfg = { ...this.cfg }; Store.save(); }
  finishRun(pct, figs, note, extra = '') {
    const d = Store.s.drills[this.id] ||= {}, best = d.best || 0; d.runs = (d.runs || 0) + 1; d.last = pct; d.best = Math.max(best, pct); d.at = Date.now(); Store.add('drill', { d: this.id, s: pct }); if (this.piano) { this.piano.destroy(); this.piano = null; } Input.expect([]);
    this.hud.innerHTML = ''; this.card.innerHTML = `<div class="done" style="grid-row:1/-1"><h2>${pct >= 95 ? 'Excellent' : pct >= 80 ? 'Good work' : pct >= 60 ? 'Coming along' : 'Worth another round'}</h2><div class="figs">${figs.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>${note ? `<p class="soft" style="max-width:56ch">${note}</p>` : ''}${extra}<div class="row" style="justify-content:center"><button class="btn alt" data-again>Go again</button>${this.o.next ? `<button class="btn blue" data-next>${this.o.nextLabel || 'Next'}</button>` : `<button class="btn blue" data-back2>All drills</button>`}</div></div>`; this.foot.innerHTML = '';
    $('[data-again]', this.card).onclick = () => this.start(); const n = $('[data-next]', this.card), b = $('[data-back2]', this.card); if (n) n.onclick = () => this.o.next(); if (b) b.onclick = () => this.o.back(); if (this.o.onDone) this.o.onDone(pct);
  }
  destroy() { this.dead = true; this.off.forEach(f => f()); if (this.piano) this.piano.destroy(); if (this.ro) this.ro.disconnect(); clearTimeout(this.tm); Input.expect([]); Input.deaf = 0; if (this.stop) this.stop(); }
}

/* ---- question cards ---- */
class CardDrill extends DrillBase {
  constructor(...a) { super(...a); this.start(); let w = 0; this.ro = new ResizeObserver(() => { const n = this.card.clientWidth; if (w && Math.abs(n - w) > 4 && this.q && !this.over) this.drawQ(); w = n; }); this.ro.observe(this.card); }
  start() { this.n = 0; this.right = 0; this.ms = []; this.recent = []; this.last = null; this.back = []; this.total = this.def.n || 20; this.over = false; this.missed = {}; this.streak_ = 0; clearTimeout(this.tm); this.card.innerHTML = '<div class="q"></div><div class="mus"></div><div class="fb" role="status"></div>'; this.next(); }
  next() {
    if (this.dead) return; if (this.n >= this.total) return this.end(); let q; const due = this.back.findIndex(b => b.at <= this.n);
    if (due >= 0) { q = { ...this.back[due].q, again: true }; this.back.splice(due, 1); if (q.choices) q.order = null; } else q = this.def.ask(this); this.n++; this.q = q; this.locked = false; this.miss = 0; this.held = new Set(); this.drawQ(); this.t0 = performance.now();
    if (q.dsl && Sound.ctx && Sound.ctx.state === 'running') this.tm = setTimeout(() => this.playQ(), this.n === 1 ? 250 : 120);
  }
  playQ() { if (!this.q || !this.q.dsl) return; const len = Sound.playDsl({ ...this.q.dsl, tempo: this.q.tempo }); Input.deafen(len + .3); this.t0 = performance.now(); }
  drawHud() { this.hud.innerHTML = `<div>${Math.min(this.n, this.total)}<span> of ${this.total}</span></div><div>${this.right}<span> right</span></div>${this.ms.length > 2 ? `<div>${(median(this.ms) / 1000).toFixed(1)}<span> s each</span></div>` : ''}`; }
  drawQ() {
    const q = this.q; this.drawHud(); $('.q', this.card).textContent = q.q; const m = $('.mus', this.card), fb = $('.fb', this.card); fb.textContent = ''; fb.className = 'fb'; m.innerHTML = ''; m.onpointerdown = m.onpointermove = m.onpointerup = null; m.className = 'mus'; m.style.cssText = '';
    const W = this.card.clientWidth - 40, H = this.card.clientHeight - 130, sp = clamp(Math.min(W / 26, H / 14), 8, 32);
    if (q.pics) this.drawPics(m, q, W); else if (q.place) this.drawPlace(m, q, W, Math.min(sp, H / 17)); else if (q.score) { this.eng = engraveDsl(m, q.score, { ...CARD, sp, width: Math.min(W, sp * 30) }); if (q.hideRest) $$('.rs', m).forEach(r => r.remove()); m.style.justifyItems = 'center'; }
    else if (q.glyph) m.innerHTML = glyphSvg(q.glyph, clamp(H * .5, 90, 190), 4); else m.innerHTML = `<div style="font:${q.italic ? 'italic ' : ''}600 clamp(56px,11vw,128px)/1.1 var(--serif);text-align:center">${esc(q.bigText)}</div>`;
    this.drawAnswers(q);
  }
  drawAnswers(q) {
    const f = this.foot; if (this.piano) { this.piano.destroy(); this.piano = null; } f.className = 'foot'; Input.expect([]);
    if (q.letters) { f.innerHTML = `<div class="answers"><div class="letters">${'CDEFGAB'.split('').map(l => `<button class="choice" data-l="${l}">${l}</button>`).join('')}</div></div>`; $('.letters', f).onpointerdown = e => { const b = e.target.closest('[data-l]'); if (b) { Sound.unlock(); this.answer(b.dataset.l === q.letters, b); } }; $('.letters', f).onclick = e => { const b = e.target.closest('[data-l]'); if (b && e.detail === 0) this.answer(b.dataset.l === q.letters, b); }; }
    else if (q.choices) { const n = q.choices.length, cols = q.cols || (n > 4 ? Math.min(n, this.card.clientWidth < 600 ? 4 : n) : 2); q.order = q.fixed !== undefined ? q.choices.map((c, i) => i) : q.order || shuffle(q.choices.map((c, i) => i)); f.innerHTML = `<div class="answers"><div class="choices" style="grid-template-columns:repeat(${this.card.clientWidth < 520 ? Math.min(cols, 3) : cols},minmax(0,1fr))">${q.order.map(i => `<button class="choice" data-i="${i}">${esc(q.choices[i])}</button>`).join('')}</div></div>`; const ok = q.fixed ?? 0; $$('.choice', f).forEach(b => { b.onclick = () => { Sound.unlock(); this.answer(+b.dataset.i === ok, b); }; }); }
    else if (q.keys) { f.innerHTML = '<div class="piano"></div>'; const [lo, hi] = q.range; f.firstChild.style.height = 'clamp(140px,24vh,230px)'; this.piano = new Piano(f.firstChild, { lo, hi, labels: Store.s.set.labels, cs: this.id !== 'find' }); if (Store.s.set.input === 'mic' && Input.mic) Input.expect(q.keys, true); }
    else if (q.own) { f.innerHTML = `<div class="answers"><p style="color:var(--on-soft);text-align:center;min-height:52px;padding-top:12px">${Store.s.set.input === 'midi' ? 'Play it on your MIDI keyboard' : 'Listening to your piano'}</p></div>`; Input.expect(q.own, true); }
    else if (q.pics) { f.innerHTML = q.dsl ? `<div class="answers" style="justify-items:center"><button class="btn" data-hear>${icon('play')}Hear it</button></div>` : '<div style="height:16px"></div>'; const h = $('[data-hear]', f); if (h) h.onclick = () => this.playQ(); }
    else f.innerHTML = `<div class="answers"><p style="color:var(--on-soft);text-align:center;min-height:40px">Touch the staff, slide to the right place, and let go.</p></div>`;
  }
  drawPics(m, q, W) {
    q.order ||= shuffle(q.pics.map((_, i) => i)); m.innerHTML = `<div class="mopts" style="${q.wide ? '' : 'grid-template-columns:1fr 1fr'}">${q.order.map(i => `<button class="mopt" data-i="${i}" aria-label="Option"></button>`).join('')}</div>`; m.style.alignItems = 'center';
    $$('.mopt', m).forEach(b => { const p = q.pics[+b.dataset.i], w = b.clientWidth - 32, H = this.card.clientHeight - 130, sp = q.wide ? clamp(Math.min(w / 40, (H / 3 - 34) / 9), 6.5, 17) : clamp(Math.min(w / 20, (H / 2 - 40) / 9), 6.5, 19); engraveDsl(b, p.score, { ...CARD, sp, width: q.wide ? Math.min(w, sp * 52) : Math.min(w, sp * 20), ...p.opts }); if (p.opts.hideRest) $$('.rs', b).forEach(r => r.remove()); b.onclick = () => { Sound.unlock(); this.answer(+b.dataset.i === 0, b); }; });
  }
  drawPlace(m, q, W, sp) {
    const s = q.place, e = this.eng = engraveDsl(m, oneNote(s.c, 'r:w'), { ...CARD, sp, width: Math.min(W, sp * 30), padBottom: 0 }); $$('.rs', m).forEach(r => r.remove());
    const svg = e.svg, top = e.systems[0].staffY[s.c === 'b' && e.systems[0].staffY[0] === undefined ? 1 : 0], x = e.stops[0].x + 30, bottom = s.c === 'b' ? D0('g2') : D0('e4'); this.pl = { e, top, x, bottom, pos: null }; svg.style.overflow = 'visible'; m.style.touchAction = 'none'; m.style.overflow = 'visible'; m.style.alignSelf = 'stretch';
    const at = ev => { const r = svg.getBoundingClientRect(), y = (ev.clientY - r.top) / e.k; return clamp(Math.round((top + 40 - y) / 5), -10, 18); };
    m.onpointerdown = ev => { if (this.locked) return; ev.preventDefault(); Sound.unlock(); m.setPointerCapture(ev.pointerId); this.pl.pos = at(ev); this.ghost(this.pl.pos); }; m.onpointermove = ev => { if (this.pl.pos === null || this.locked) return; const p = at(ev); if (p !== this.pl.pos) { this.pl.pos = p; this.ghost(p); } };
    m.onpointerup = () => { if (this.pl.pos === null || this.locked) return; const got = this.pl.pos; this.pl.pos = null; const want = dia(s.p) - bottom, ok = got === want; e.over.innerHTML = (ok ? '' : this.headAt(got, 'var(--felt)', 0, s.p.alter)) + this.headAt(want, 'var(--ok)', ok ? 0 : 34, s.p.alter); this.answer(ok, null, ok ? '' : `You put ${pitchName(fromDia(bottom + got), 1)}. `); };
  }
  headAt(pos, color, dx, alter) { const { top, x } = this.pl, y = top + 40 - pos * 5; let h = ''; for (let p = 10; p <= pos; p += 2) h += `<path class="lg" d="M${x + dx - 4} ${top + 40 - p * 5}h25"/>`; for (let p = -2; p >= pos; p -= 2) h += `<path class="lg" d="M${x + dx - 4} ${top + 40 - p * 5}h25"/>`; return `<g style="color:${color}">${h}${gl('whole', x + dx, y, 1)}</g>`; }
  ghost(pos) { this.pl.e.over.innerHTML = this.headAt(pos, 'var(--blue)', 0); }
  onInput(e) {
    const q = this.q; if (!e.on || !q || this.locked || this.over || this.dead) return; if (e.src === 'keys' && !q.keys) return;
    if (q.keys || q.own) {
      const want = q.keys || q.own, hit = q.anyOct ? want.some(m => mod(m - e.midi, 12) === 0) : want.includes(e.midi);
      if (hit && q.all) { this.held.add(q.anyOct ? mod(e.midi, 12) : e.midi); if (this.piano) this.piano.cls(e.midi, 'ok', true); if (this.held.size >= new Set(want.map(m => q.anyOct ? mod(m, 12) : m)).size) this.answer(true); return; }
      if (hit) { if (this.piano) this.piano.flash(e.midi, 'ok', 500); return this.answer(true); }
      if (e.src === 'mic' && (e.want || (!q.own && !Input.mic))) return; if (this.piano) this.piano.flash(e.midi, 'bad', 500);
      if (q.all) { this.miss++; this.say(`${pitchName(spell(e.midi, 0), 1)} is not in this chord.`, 'b'); if (this.miss >= 3) this.answer(false); return; }
      if (e.src === 'mic') { this.miss++; this.say(`Heard ${pitchName(spell(e.midi, 0), 1)}. Try once more.`, 'b'); if (this.miss >= 2) this.answer(false); return; }
      this.answer(false, null, `That was ${pitchName(spell(e.midi, 0), 1)}. `);
    }
  }
  say(t, c) { const fb = $('.fb', this.card); if (!fb) return; fb.className = 'fb ' + (c || ''); fb.textContent = t; }
  answer(ok, b, pre = '') {
    if (this.locked) return; this.locked = true; Store.touch(); const q = this.q, ms = performance.now() - this.t0; ok = ok && !(q.all && this.miss > 2); if (q.key && !q.again) Store.note(q.key, ok, ms); else if (q.key) Store.note(q.key, ok, 0);
    if (ok) { this.right++; this.ms.push(ms); this.streak_++; } else { this.missed[q.tell] = (this.missed[q.tell] || 0) + 1; this.streak_ = 0; if (!q.dsl) this.back.push({ at: this.n + 3, q }); }
    if (b) b.classList.add(ok ? 'right' : 'wrong'); if (!ok) { if (q.letters) $(`[data-l="${q.letters}"]`, this.foot).classList.add('right'); else if (q.choices) $(`[data-i="${q.fixed ?? 0}"]`, this.foot).classList.add('right'); else if (q.pics) $('[data-i="0"]', this.card).classList.add('right'); else if (this.piano) { const [lo, hi] = q.range; (q.anyOct ? Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(m => q.keys.some(k => mod(k - m, 12) === 0)) : q.keys).forEach(m => this.piano.cls(m, 'ok', true)); this.piano.focus(q.keys); } }
    if (this.eng && q.score && !q.hideRest) this.eng.notes.forEach(n => this.eng.mark(n.note, ok ? 'ok' : 'bad'));
    if (q.reveal && !ok) { const m = $('.mus', this.card); m.innerHTML = ''; engraveDsl(m, q.reveal, { ...CARD, sp: 13, width: 380 }); }
    if (q.hear && !(ok && (q.keys || q.own))) { Sound.play(q.hear, { gap: q.gap || 0, dur: .8 }); Input.deafen(q.hear.length * (q.gap || 0) + 1.1); }
    this.drawHud(); this.say(ok ? (this.streak_ && this.streak_ % 10 === 0 ? `${this.streak_} in a row` : 'Yes, ' + q.tell) : pre + 'It is ' + q.tell + '. ' + (q.why || ''), ok ? 'g' : 'b'); if (this.id === 'name' && this.cfg.set === 'smart') this.unlock();
    clearTimeout(this.tm); if (ok) this.tm = setTimeout(() => this.next(), q.dsl ? 1100 : ms < 1500 ? 420 : 620); else { const f = this.foot; const nx = document.createElement('div'); nx.className = 'answers'; nx.innerHTML = `<button class="btn" style="justify-self:center;min-width:200px">Next</button>`; if (this.piano || !q.choices && !q.letters) { f.append(nx); nx.style.paddingTop = '10px'; } else $('.answers', f).append(nx.firstChild); const go = f.querySelector('.btn:last-of-type'); go.onclick = () => { clearTimeout(this.tm); this.next(); }; go.focus({ preventScroll: true }); this.tm = setTimeout(() => this.next(), 6500); }
  }
  unlock() { const now = LADDER.slice(0, Store.s.unlocked), ready = now.every(x => { const n = Store.s.notes[x.c + x.p.midi]; return n && n.n >= 3 && n.ok > .8 && (!n.ms || n.ms < 3200); }); if (ready && Store.s.unlocked < LADDER.length) { const add = LADDER.slice(Store.s.unlocked, Store.s.unlocked + 2); Store.s.unlocked += add.length; Store.save(); toast('New notes added: ' + add.map(x => pitchName(x.p, 1) + (x.c === 't' ? ' in treble' : ' in bass')).join(' and ')); } }
  end() {
    this.over = true; const pct = Math.round(this.right / this.total * 100), miss = Object.entries(this.missed).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]), figs = [[pct + '%', 'right']]; if (this.ms.length && !this.def.n) figs.push([(median(this.ms) / 1000).toFixed(1) + ' s', 'typical answer']); if (this.id === 'name' && this.cfg.set === 'smart') figs.push([Store.s.unlocked, `of ${LADDER.length} notes unlocked`]);
    this.finishRun(pct, figs, miss.length && !this.def.n ? 'Look again at: ' + esc(miss.join(', ')) : pct === 100 && median(this.ms) > 2500 ? 'All correct. Next goal: answer without counting.' : '');
  }
  key_(e) { const q = this.q; if (!q || this.over) return; const k = e.key.toUpperCase(); if (this.locked) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clearTimeout(this.tm); this.next(); } return; } if (q.letters && /^[A-G]$/.test(k)) this.answer(k === q.letters, $(`[data-l="${k}"]`, this.foot)); else if (/^[1-8]$/.test(k)) { const b = $$('[data-i]', this.root)[+k - 1]; if (b) b.click(); } }
}

/* ---- rhythm ---- */
class RhythmDrill extends DrillBase {
  constructor(host, id, cfg, o) { super(host, id, cfg, o); this.cfg = { level: 1, two: false, ...this.cfg }; this.start(); let w = 0; this.ro = new ResizeObserver(() => { const n = this.card.clientWidth; if (w && Math.abs(n - w) > 4) { this.stop(); this.draw(); } w = n; }); this.ro.observe(this.card); }
  start(same) {
    this.stop(); this.marks = null; $('.opts', this.root).innerHTML = `<div class="step" style="background:rgb(255 255 255/.14);color:#fff"><button data-l="-1" aria-label="Easier">−</button><output style="min-width:190px">${this.cfg.level}. ${RHYTHM_LEVELS[this.cfg.level - 1].name}</output><button data-l="1" aria-label="Harder">+</button></div>${seg('two', [['false', 'One hand'], ['true', 'Two hands']], this.cfg.two)}<div class="step" style="background:rgb(255 255 255/.14);color:#fff"><button data-t="-4" aria-label="Slower">−</button><output data-tempo></output><button data-t="4" aria-label="Faster">+</button></div>`;
    $$('[data-l]', this.root).forEach(b => { b.onclick = () => { this.cfg.level = clamp(+this.cfg.level + +b.dataset.l, 1, 10); this.remember(); this.start(); }; }); $$('[data-t]', this.root).forEach(b => { b.onclick = () => { this.tempo = clamp(this.tempo + +b.dataset.t, 36, 160); this.stop(); this.showTempo(); this.draw(); }; }); onSeg(this.root, 'two', v => { this.cfg.two = v === 'true'; this.remember(); this.start(); });
    if (!same || !this.piece) { this.piece = generateRhythm(+this.cfg.level, { bars: 4, two: !!this.cfg.two }); this.tempo = this.piece.tempo; } this.score = buildScore(this.piece); this.showTempo(); this.draw(); this.pads();
  }
  showTempo() { $('[data-tempo]', this.root).textContent = `${pulse(this.score.time).ticks === 720 ? '♩.' : '♩'} = ${this.tempo}`; }
  draw() {
    this.card.innerHTML = `<div class="q" style="min-height:28px"></div><div class="mus"></div><div class="fb" role="status"></div>`; const m = $('.mus', this.card), W = this.card.clientWidth - 40; this.score.tempo = this.tempo;
    this.eng = engrave(m, this.score, { width: Math.min(W, 1080), sp: clamp(W / 66, 8, 13), bpm: this.tempo, tempo: false, barNumbers: false }); this.say('One bar of clicks, then tap. ' + (this.cfg.two ? 'Upper line: right pad. Lower line: left pad.' : ''));
  }
  say(t) { const q = $('.q', this.card); if (q) { q.style.font = '500 17px/1.4 var(--sans)'; q.textContent = t; } }
  pads() {
    this.foot.innerHTML = `<div class="row" style="padding:0 16px 12px"><button class="btn" data-go>${icon('play')}Start</button><button class="btn alt" data-hear>Hear it</button><button class="btn alt" data-new>New rhythm</button><span class="grow"></span><div class="beats" aria-hidden="true"></div></div><div class="pads">${this.cfg.two ? '<button class="pad" data-h="1">Left</button><button class="pad" data-h="0">Right</button>' : '<button class="pad" data-h="0">Tap</button>'}</div>`;
    $('[data-go]', this.foot).onclick = () => this.run ? (this.stop(), this.draw(), this.pads()) : this.go(); $('[data-new]', this.foot).onclick = () => this.start(); $('[data-hear]', this.foot).onclick = () => this.go(true); $('.beats', this.foot).innerHTML = '<i></i>'.repeat(pulse(this.score.time).n);
    $$('.pad', this.foot).forEach(p => { p.onpointerdown = e => { e.preventDefault(); Sound.unlock(); p.classList.add('hit'); this.tapAt(+p.dataset.h, Sound.at(e)); }; p.onpointerup = p.onpointercancel = p.onpointerleave = () => p.classList.remove('hit'); p.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); p.oncontextmenu = e => e.preventDefault(); });
  }
  go(listen) {
    Sound.unlock(); this.stop(); this.draw(); $('.timing', this.card)?.remove(); const notes = timeline(this.score).flatMap(g => this.score.measures[g.m].voices.flatMap(v => v.evs.filter(e => !e.rest && this.score.measures[g.m].start + e.t === g.tick && !e.notes[0].tieE).map(e => ({ tick: g.tick, h: v.staff, n: e.notes[0], m: g.m })))).filter((x, i, a) => a.findIndex(y => y.tick === x.tick && y.h === x.h) === i);
    const tr = new Transport(this.score, { tempo: this.tempo, countIn: 1, click: true, play: 'none' }); this.run = { tr, notes, listen, taps: [], lag: Store.s.set.offset / 1000 }; tr.onbeat = c => { $$('.beats i', this.foot).forEach((b, i) => b.classList.toggle('on', i === c.beat)); }; tr.onend = () => this.finish(); tr.start(); this.say(listen ? 'Listen and follow.' : 'Ready…'); if (listen) { const t = notes.slice(); const pump = () => { if (!this.run || !this.run.listen) return; while (t.length && tr.timeAt(t[0].tick) < Sound.now() + .12) { const x = t.shift(); Sound.noteOn(x.h ? 48 : 67, { when: tr.timeAt(x.tick), dur: .25, vel: .8 }); } if (t.length) setTimeout(pump, 25); }; pump(); }
    $('[data-go]', this.foot).innerHTML = icon('stop') + 'Stop'; const f = () => { if (!this.run || this.dead) return; const tk = tr.tick(), W = this.win(); if (!listen) for (const x of notes) if (!x.hit && !x.miss && x.tick * tr.k + W < tk * tr.k) { x.miss = true; this.eng.mark(x.n, 'bad'); } const a = this.eng.at(Math.max(0, tk)); if (a) this.eng.over.innerHTML = tk < 0 ? '' : `<rect class="pl" x="${(a.x - 1).toFixed(1)}" y="${a.sys.y - 6}" width="2.2" height="${a.sys.bottom - a.sys.y + 12}" rx="1"/>`; if (tk > -1 && tk < 100 && !listen) this.say('Tap'); requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  win() { return clamp(60 / this.tempo * .3, .11, .22); }
  tapAt(h, t) {
    Sound.tap(); const r = this.run; if (!r || r.listen) return; Store.touch(); const at = t - Sound.outLag() - r.lag - r.tr.base; let best = null; for (const x of r.notes) if (x.h === h && !x.hit && !x.miss) { const d = at - x.tick * r.tr.k; if (Math.abs(d) < this.win() && (!best || Math.abs(d) < Math.abs(best.d))) best = { x, d }; }
    if (best) { best.x.hit = true; best.x.d = best.d; this.eng.mark(best.x.n, Math.abs(best.d) < .055 ? 'ok' : 'late'); } else if (at > -.15) r.taps.push(at);
  }
  onInput(e) { if (e.on && e.src !== 'keys') this.tapAt(this.cfg.two && e.midi < 60 ? 1 : 0, e.t); }
  key_(e) { if (e.repeat) return; if (e.key === ' ' || e.key === 'j' || e.key === 'k') { e.preventDefault(); if (!this.run && e.key === ' ') return this.go(); this.tapAt(0, Sound.at(e)); } else if (e.key === 'f' || e.key === 'd') this.tapAt(this.cfg.two ? 1 : 0, Sound.at(e)); }
  stop() { if (this.run) { this.run.tr.stop(); this.run = null; } if (this.eng) this.eng.over.innerHTML = ''; }
  finish() {
    const r = this.run; if (!r) return; this.stop(); const go = $('[data-go]', this.foot); if (go) go.innerHTML = icon('play') + 'Start'; if (r.listen) { this.say('Your turn.'); return; } const hit = r.notes.filter(x => x.hit), ds = hit.map(x => x.d * 1000), extra = r.taps.length, pct = Math.round(clamp((hit.length - extra * .5) / r.notes.length, 0, 1) * 100), avg = median(ds), spread = ds.length ? median(ds.map(d => Math.abs(d - avg))) : 0, tight = Math.round(ds.filter(d => Math.abs(d) < 55).length / Math.max(1, r.notes.length) * 100);
    const d = Store.s.drills.rhythm ||= {}; d.runs = (d.runs || 0) + 1; d.best = Math.max(d.best || 0, Math.round((pct + tight) / 2)); d.last = pct; d.at = Date.now(); Store.add('drill', { d: 'rhythm', s: pct, l: +this.cfg.level }); this.runs_ = (this.runs_ || 0) + 1;
    const W = Math.min(this.card.clientWidth - 40, 900), X = v => W / 2 + clamp(v, -160, 160) / 160 * (W / 2 - 30); $('.fb', this.card).innerHTML = `<div class="figs" style="justify-content:center;margin-bottom:6px;color:var(--ink)"><div><b>${pct}%</b><span>of taps landed</span></div><div><b>${tight}%</b><span>tight on the beat</span></div></div><svg class="timing" width="${W}" height="66" viewBox="0 0 ${W} 66" role="img" aria-label="Each tap, early to late"><path d="M30 26H${W - 30}" stroke="var(--line)" stroke-width="2"/><rect x="${X(-55)}" y="14" width="${X(55) - X(-55)}" height="24" rx="4" fill="var(--ok)" opacity=".16"/><path d="M${W / 2} 10V42" stroke="var(--soft)"/>${ds.map(v => `<circle cx="${X(v).toFixed(1)}" cy="26" r="5" fill="var(--blue)" fill-opacity=".75" stroke="var(--paper)" stroke-width="1.5"/>`).join('')}<text x="30" y="60" font-size="14" fill="var(--soft)">early</text><text x="${W - 30}" y="60" font-size="14" fill="var(--soft)" text-anchor="end">late</text></svg>`;
    this.say(hit.length < 3 ? 'Most taps missed the notes. Hear it once, then try slower.' : Math.abs(avg) > 28 ? `You are ${Math.round(Math.abs(avg))} ms ${avg > 0 ? 'late' : 'early'} on average.` : pct > 90 && tight > 75 ? 'Right in the pocket.' : 'Centered on the beat. Keep the spread small.');
    const row = $('.row', this.foot); $$('[data-x]', row).forEach(b => b.remove()); const add = (t, f, c = 'alt') => { const b = document.createElement('button'); b.className = 'btn ' + c; b.dataset.x = 1; b.textContent = t; b.onclick = f; row.insertBefore(b, $('.grow', row)); };
    if (hit.length > 5 && Math.abs(avg) > 28 && spread < 32) add('Correct for this delay', e => { Store.s.set.offset = clamp(Math.round(Store.s.set.offset + avg), -150, 400); Store.save(); e.target.remove(); toast('Timing corrected. Later taps will be measured from there.'); });
    if (pct >= 92 && tight >= 60 && this.cfg.level < 10) add('Try level ' + (+this.cfg.level + 1), () => { this.cfg.level++; this.remember(); this.start(); }); if (this.o.next) add(this.o.nextLabel || 'Next', () => this.o.next()); if (this.o.onDone) this.o.onDone(pct);
  }
}

/* ---- look, hide, play ---- */
class FlashDrill extends DrillBase {
  constructor(host, id, cfg, o) { super(host, id, cfg, o); this.cfg = { level: 1, secs: 4, clef: 't', ...this.cfg }; $('.opts', this.root).innerHTML = seg('level', [[1, 'Quarters'], [2, 'Eighths'], [3, 'Wider'], [4, 'Two bars']], this.cfg.level) + seg('secs', [[6, '6 s'], [4, '4 s'], [2, '2 s'], [1, '1 s']], this.cfg.secs) + seg('clef', CLEFS, this.cfg.clef); for (const k of ['level', 'secs', 'clef']) onSeg(this.root, k, v => { this.cfg[k] = k === 'clef' ? v : +v; this.remember(); this.start(); }); this.start(); }
  start() { this.round = 0; this.sum = 0; this.next(); }
  next() {
    clearTimeout(this.tm); if (this.round >= 6) { const pct = Math.round(this.sum / 6); return this.finishRun(pct, [[pct + '%', 'remembered']], pct > 85 ? 'Now shorten the look. Taking in a bar at a glance is what lets your eyes run ahead.' : 'Look for the shape first: where it starts, which way it goes, where it lands.'); }
    this.round++; const L = +this.cfg.level; this.ph = phrase(Math.min(L, 3), clefPick(this.cfg.clef), L === 4 ? 2 : 1); this.want = this.ph.notes.map(p => p.midi); this.got = []; this.hud.innerHTML = `<div>${this.round}<span> of 6</span></div>`;
    this.card.innerHTML = '<div class="q">Look</div><div class="mus" style="position:relative"></div><div class="fb"></div>'; const m = $('.mus', this.card), W = this.card.clientWidth - 40, sp = clamp(W / (L === 4 ? 76 : 50), 9, 21); this.eng = engraveDsl(m, this.ph.score(), { ...CARD, timeSig: true, sp, width: Math.min(W, sp * (L === 4 ? 74 : 48)), shrink: 1.6 });
    if (!this.piano) { this.foot.innerHTML = '<div class="piano" style="height:clamp(140px,24vh,230px)"></div>'; } const lo = Math.min(...this.want), hi = Math.max(...this.want); if (!this.piano) this.piano = new Piano(this.foot.firstChild, { labels: Store.s.set.labels }); this.piano.setRange(this.ph.clef === 't' ? Math.min(57, lo - 2) : Math.min(43, lo - 2), this.ph.clef === 't' ? Math.max(77, hi + 2) : Math.max(64, hi + 2)); this.state = 'look';
    const fb = $('.fb', this.card), bar = document.createElement('div'); bar.className = 'meter'; bar.style.width = '240px'; bar.innerHTML = '<i style="width:100%"></i>'; fb.append(bar); const T = +this.cfg.secs * 1000 * (L === 4 ? 1.6 : 1), t0 = performance.now(); const f = () => { if (this.dead || this.state !== 'look') return; const p = 1 - (performance.now() - t0) / T; if (p <= 0) return this.hide(); bar.firstChild.style.width = p * 100 + '%'; requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  hide() { this.state = 'play'; this.eng.notes.forEach(n => { n.el.style.visibility = 'hidden'; }); this.veil = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); const s = this.eng.systems[0]; this.veil.setAttribute('x', s.xStart); this.veil.setAttribute('y', s.y - 40); this.veil.setAttribute('width', s.xEnd - s.xStart + 4); this.veil.setAttribute('height', s.bottom - s.y + 84); this.veil.setAttribute('fill', 'var(--wash)'); this.veil.setAttribute('rx', 6); this.eng.svg.append(this.veil); $('.q', this.card).textContent = 'Now play it'; this.say(`${this.want.length} notes`); Input.expect(this.want, true); }
  say(t, c = '') { const fb = $('.fb', this.card); fb.className = 'fb ' + c; fb.textContent = t; }
  onInput(e) { if (!e.on || this.state !== 'play' || (e.src === 'mic' && !e.want && !this.want.includes(e.midi))) return; this.got.push(e.midi); const i = this.got.length - 1; if (this.piano) this.piano.flash(e.midi, e.midi === this.want[i] ? 'ok' : 'bad', 260); this.say(`${this.got.length} of ${this.want.length}`); if (this.got.length >= this.want.length) this.tm = setTimeout(() => this.reveal(), 350); if (this.got.length >= this.want.length) this.state = 'done'; }
  reveal() { this.state = 'done'; Input.expect([]); this.veil.remove(); let ok = 0; this.eng.notes.forEach((n, i) => { n.el.style.visibility = ''; const good = this.got[i] === this.want[i]; if (good) ok++; this.eng.mark(n.note, good ? 'ok' : 'bad'); }); const pct = Math.round(ok / this.want.length * 100); this.sum += pct; $('.q', this.card).textContent = pct === 100 ? 'Every note' : `${ok} of ${this.want.length} right`; const fb = $('.fb', this.card); fb.className = 'fb'; fb.innerHTML = '<div class="row" style="justify-content:center"><button class="btn alt" data-h>Hear it</button><button class="btn blue" data-n>Next</button></div>'; $('[data-h]', fb).onclick = () => Sound.playDsl({ ...this.ph.score(), tempo: 92 }); $('[data-n]', fb).onclick = () => this.next(); if (pct === 100) this.tm = setTimeout(() => this.next(), 1600); }
  key_(e) { if (e.key === 'Enter' && this.state === 'done') this.next(); }
}

/* ---- note stream ---- */
class StreamDrill extends DrillBase {
  constructor(host, id, cfg, o) { super(host, id, cfg, o); this.cfg = { set: 'smart', ans: 'letters', ...this.cfg }; $('.opts', this.root).innerHTML = seg('set', SETS.filter(s => s[0] !== 'accidentals'), this.cfg.set) + seg('ans', [['letters', 'Letters'], ['keys', 'Piano keys']], this.cfg.ans); for (const k of ['set', 'ans']) onSeg(this.root, k, v => { this.cfg[k] = v; this.remember(); this.start(); }); this.start(); }
  start() {
    this.stop(); this.score = 0; this.lives = 3; this.live = []; this.hits = 0; this.seen = 0; this.missed = {}; this.run_ = 0; const best = (Store.s.drills.stream || {}).top || 0; this.card.innerHTML = `<div class="q">Name each note before it reaches the clefs</div><div class="mus"></div><div class="fb"><button class="btn blue" data-go>${icon('play')}Start</button>${best ? `<p class="soft sm" style="margin-top:8px">Best so far: ${best}</p>` : ''}</div>`;
    const m = $('.mus', this.card), W = this.card.clientWidth - 40, H = this.card.clientHeight - 170, sp = clamp(Math.min(H / 26, W / 40), 6.5, 19); this.eng = engrave(m, buildScore({ rh: 'r:w', lh: 'r:w' }), { ...CARD, shrink: false, sp, width: W, maxStretch: 1e3 }); $$('.rs', m).forEach(r => r.remove()); this.eng.svg.style.overflow = 'visible'; $('[data-go]', this.card).onclick = () => this.go(); this.answersUi(); this.showHud();
  }
  answersUi() {
    if (this.piano) { this.piano.destroy(); this.piano = null; } if (this.cfg.ans === 'keys') { const pool = NOTE_SETS[this.cfg.set](), lo = Math.min(48, ...pool.map(x => x.p.midi)), hi = Math.max(72, ...pool.map(x => x.p.midi)); this.foot.innerHTML = '<div class="piano" style="height:clamp(140px,24vh,230px)"></div>'; this.piano = new Piano(this.foot.firstChild, { lo, hi, labels: Store.s.set.labels }); return; }
    this.foot.innerHTML = `<div class="answers"><div class="letters">${'CDEFGAB'.split('').map(l => `<button class="choice" data-l="${l}">${l}</button>`).join('')}</div></div>`; $('.letters', this.foot).onpointerdown = e => { const b = e.target.closest('[data-l]'); if (b) this.try_(x => lettersOf(x.p) === b.dataset.l, b); };
  }
  showHud() { this.hud.innerHTML = `<div>${this.score}<span> points</span></div><div aria-label="${this.lives} lives left">${'●'.repeat(this.lives)}<span>${'●'.repeat(3 - this.lives).replace(/●/g, '○')}</span></div>`; }
  go() { Sound.unlock(); this.on = true; $('.fb', this.card).innerHTML = ''; $('.q', this.card).textContent = ' '; this.t = performance.now(); this.gap = 0; const f = now => { if (!this.on || this.dead) return; const dt = Math.min(.05, (now - this.t) / 1000); this.t = now; this.step(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  step(dt) {
    const s = this.eng.systems[0], x0 = s.xStart + 6, x1 = s.xEnd - 24, secs = Math.max(2.6, 8.5 - this.hits * .085), v = (x1 - x0) / secs; this.gap -= dt; if (!this.live.length) this.gap = Math.min(this.gap, .25); Store.touch();
    if (this.gap <= 0) { this.gap = Math.max(.75, secs / 3.4); const pool = NOTE_SETS[this.cfg.set](), prev = this.live[this.live.length - 1], x = weighted(pool.filter(p => !prev || p.p.midi !== prev.p.midi), p => Store.weakness(p.c + p.p.midi)), st = x.c === 't' ? 0 : 1, pos = dia(x.p) - (st ? D0('g2') : D0('e4')), y = s.staffY[st] + 40 - pos * 5; let h = ''; for (let p = 10; p <= pos; p += 2) h += `<path class="lg" d="M-4 ${s.staffY[st] + 40 - p * 5}h20"/>`; for (let p = -2; p >= pos; p -= 2) h += `<path class="lg" d="M-4 ${s.staffY[st] + 40 - p * 5}h20"/>`; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'n'); g.innerHTML = h + gl('black', 0, y, 1.06) + `<path class="st" d="${pos >= 4 ? `M.6 ${y + 1.7}V${y + 35}` : `M11.8 ${y - 1.7}V${y - 35}`}"/>`; this.eng.over.append(g); this.live.push({ ...x, x: x1, g, born: performance.now() }); }
    for (const n of this.live) { n.x -= v * dt; n.g.setAttribute('transform', `translate(${n.x.toFixed(1)} 0)`); } const first = this.live[0]; if (first) { first.g.style.color = 'var(--blue)'; if (first.x < x0) { this.live.shift(); this.lose(first, 'late'); } }
  }
  lose(n) { n.g.style.color = 'var(--felt)'; setTimeout(() => n.g.remove(), 500); this.seen++; this.lives--; this.run_ = 0; const k = n.c + n.p.midi; Store.note(k, false, 0); this.missed[pitchName(n.p, 1)] = 1; const q = $('.q', this.card); q.textContent = 'That was ' + pitchName(n.p, 1); this.showHud(); if (this.lives <= 0) this.end(); }
  try_(test, b) {
    if (!this.on || !this.live.length) return; const n = this.live[0]; if (test(n)) { this.live.shift(); n.g.remove(); this.seen++; this.hits++; this.run_++; const ms = performance.now() - n.born; Store.note(n.c + n.p.midi, true, ms); this.score += 10 + Math.min(10, this.run_) + (ms < 1500 ? 5 : 0); if (b) { b.classList.add('right'); setTimeout(() => b.classList.remove('right'), 160); } if (this.cfg.ans === 'letters') Sound.play([n.p.midi], { dur: .4 }); this.showHud(); }
    else { if (b) { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 220); } this.live.shift(); this.lose(n); }
  }
  onInput(e) { if (e.on && this.on && (e.src !== 'mic' || e.want)) this.try_(x => x.p.midi === e.midi); }
  key_(e) { const k = e.key.toUpperCase(); if (/^[A-G]$/.test(k)) this.try_(x => lettersOf(x.p) === k, $(`[data-l="${k}"]`, this.foot)); else if ((e.key === ' ' || e.key === 'Enter') && !this.on) { e.preventDefault(); const g = $('[data-go]', this.card); if (g) this.go(); } }
  stop() { this.on = false; if (this.eng) this.eng.over.innerHTML = ''; }
  end() { this.on = false; const d = Store.s.drills.stream ||= {}, old = d.top || 0; d.top = Math.max(old, this.score); const pct = Math.round(this.hits / Math.max(1, this.seen) * 100); this.finishRun(pct, [[this.score, this.score > old && old ? 'points, a new best' : 'points'], [this.hits, 'notes named']], Object.keys(this.missed).length ? 'Look again at: ' + Object.keys(this.missed).join(', ') : ''); }
}
const openDrill = (host, id, cfg, o) => new ({ rhythm: RhythmDrill, flash: FlashDrill, stream: StreamDrill }[DRILLS[id].kind] || CardDrill)(host, id, cfg, o);

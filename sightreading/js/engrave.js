/* Notation engraver: turns a score into SVG. Units: 10 = one staff space.
   Usage: const g = engrave(host, score, {width, sp}); g.notes, g.cols, g.systems, g.hit(x, y) */
'use strict';
const HEAD_W = 11.8, STEM = 1.2;
const CLEF_BOTTOM = { treble: 30, bass: 18, alto: 24, rhythm: 30 };
const SHARP_POS = [8, 5, 9, 6, 3, 7, 4], FLAT_POS = [4, 7, 3, 6, 2, 5, 1];
const gl = (n, x, y, s, cls) => `<path${cls ? ` class="${cls}"` : ''} transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${s && s !== 1 ? ` scale(${s})` : ''}" d="${GLYPHS[n].d}"/>`;
const gw = n => GLYPHS[n].w;
const ACC = { '-2': 'dflat', '-1': 'flat', 0: 'natural', 1: 'sharp', 2: 'dsharp' };
const DYN = { p: 'dp', f: 'df', m: 'dm', s: 'ds', z: 'dz' };
const idealW = ticks => 37 * Math.pow(1.4, Math.log2(Math.max(ticks, 50) / 480));

/** x-indexed record of what is already drawn on a staff, so later marks keep clear */
class Skyline {
  constructor() { this.b = []; }
  add(x0, x1, y0, y1) { this.b.push([x0, x1, y0, y1]); }
  top(x0, x1, d = 0) { let v = d; for (const b of this.b) if (b[1] > x0 && b[0] < x1 && b[2] < v) v = b[2]; return v; }
  bot(x0, x1, d = 40) { let v = d; for (const b of this.b) if (b[1] > x0 && b[0] < x1 && b[3] > v) v = b[3]; return v; }
}

function beamGroups(evs, time, off) {
  const compound = time[1] === 8 && time[0] % 3 === 0, irregular = { '5/8': [720, 480], '7/8': [480, 480, 720] }[time.join('/')];
  let beatOf;
  if (irregular) { const cuts = []; let a = 0; irregular.forEach(x => cuts.push(a += x)); beatOf = t => cuts.findIndex(c => t < c - 1); }
  else { const u = compound || (time[1] === 8) ? 720 : time[1] === 2 ? 960 : 480; beatOf = t => Math.floor((t + 1) / u); }
  const groups = []; let cur = null;
  for (const e of evs) {
    const ok = !e.rest && e.base >= 8, beat = beatOf(e.t + off);
    if (ok && cur && cur.beat === beat && cur.next === e.t) { cur.evs.push(e); cur.next = e.t + e.dur; }
    else if (ok) { cur = { beat, evs: [e], next: e.t + e.dur }; groups.push(cur); } else cur = null;
  }
  // plain eighths join across beats the way printed music does
  if (!compound && !irregular && time[1] === 4) {
    const span = time[0] === 4 ? 2 : time[0] <= 3 ? time[0] : 1;
    for (let i = 0; i + 1 < groups.length;) {
      const a = groups[i], b = groups[i + 1];
      const plain = g => g.evs.every(e => e.base === 8 && !e.tup && !e.dots) && g.evs.length % 2 === 0;
      if (Math.floor(a.beat / span) === Math.floor(b.beat / span) && a.next === b.evs[0].t && plain(a) && plain(b)) { a.evs.push(...b.evs); a.next = b.next; groups.splice(i + 1, 1); } else i++;
    }
  }
  return groups.filter(g => g.evs.length > 1);
}

function engrave(host, score, opts = {}) {
  const o = { sp: 10, width: host.clientWidth || 800, hands: 'both', names: false, fingers: true, barNumbers: true, tempo: true, clef: true, timeSig: true, shrink: false, maxStretch: 2.4, padX: 4, ...opts };
  const W = o.width / o.sp * 10;
  const allStaves = score.staves.map((t, i) => i);
  const show = allStaves.filter(i => score.staves.length < 2 || o.hands === 'both' || (o.hands === 'rh' ? i === 0 : i === 1));
  const brace = show.length > 1 && !score.staves.includes('rhythm') ? 9 : 0;
  const notes = [], cols = [], systems = [];
  const HW = o.names ? HEAD_W * 1.28 : HEAD_W, HS = o.names ? 1.28 : 1;

  /* 1. measure every bar */
  const M = [];
  let curKey = score.key || 0, curTime = score.time, clefs = score.staves.slice();
  score.measures.forEach((m, mi) => {
    const keyChange = m.key !== undefined && m.key !== curKey, timeChange = m.time && String(m.time) !== String(curTime);
    const prevKey = curKey; if (m.key !== undefined) curKey = m.key; if (m.time) curTime = m.time;
    const clefChange = []; if (m.clefs) for (const s in m.clefs) if (clefs[s] !== m.clefs[s]) { clefs = clefs.slice(); clefs[s] = m.clefs[s]; clefChange.push(+s); }
    const mm = { mi, m, key: curKey, time: curTime, clefs, keyChange, prevKey, timeChange, clefChange, cols: new Map(), vs: [] };
    for (const st of show) {
      const vs = m.voices.filter(v => v.staff === st), rhythm = clefs[st] === 'rhythm';
      const two = vs.filter(v => v.evs.some(e => !e.rest)).length > 1;
      const acc = {};
      const bottom = CLEF_BOTTOM[clefs[st]];
      const order = vs.flatMap(v => v.evs).filter(e => !e.rest).sort((a, b) => a.t - b.t || a.v - b.v);
      for (const v of vs) {
        const evs = v.evs.map(e => ({ e, st, v: v.v, two, t: e.t, dur: e.dur, rest: e.rest, base: e.base, ns: e.notes.map(n => ({ n, pos: rhythm ? 4 : dia(n) - bottom, dx: 0 })) }));
        for (const x of evs) x.e._x = x;
        for (const g of beamGroups(evs.map(x => Object.assign(x, { dots: x.e.dots, tup: x.e.tup })), curTime, m.off || 0)) for (const x of g.evs) x.beam = g;
        for (const x of evs) {
          if (x.rest || x.up !== undefined) continue;
          const grp = x.beam ? x.beam.evs : [x];
          let up;
          if (rhythm) up = true; else if (two) up = v.v === 0;
          else { const ps = grp.flatMap(y => y.ns.map(n => n.pos)); up = 4 - Math.min(...ps) > Math.max(...ps) - 4; }
          for (const y of grp) y.up = up;
        }
        mm.vs.push({ staff: st, v: v.v, evs });
      }
      // which accidentals must be printed
      for (const e of order) for (const nn of e._x.ns) {
        const n = nn.n, d = dia(n);
        if (rhythm) continue;
        const now = d in acc ? acc[d] : keyAlter(curKey, n.step);
        if (n.tieE && !n.showAcc) continue;
        if (n.alter !== now || n.showAcc) { nn.acc = ACC[n.alter]; acc[d] = n.alter; }
      }
    }
    // seconds, voice clashes, accidental columns, then the room each onset needs
    for (const vv of mm.vs) for (const x of vv.evs) { if (!mm.cols.has(x.t)) mm.cols.set(x.t, { t: x.t, left: 0, right: 0, xs: [] }); mm.cols.get(x.t).xs.push(x); }
    for (const c of mm.cols.values()) for (const st of show) {
      const xs = c.xs.filter(x => x.st === st && !x.rest); if (!xs.length) continue;
      for (const x of xs) {
        const s = x.up ? x.ns : x.ns.slice().reverse(); let prev = null;
        for (const n of s) { if (prev && Math.abs(n.pos - prev.pos) === 1 && !prev.dx) n.dx = (x.up ? 1 : -1) * (HW - STEM); prev = n; }
      }
      if (xs.length === 2) {
        const [a, b] = xs, gap = Math.min(...a.ns.map(n => n.pos)) - Math.max(...b.ns.map(n => n.pos));
        const share = gap === 0 && a.base >= 4 && b.base >= 4 && a.e.dots === b.e.dots;
        if (gap < 2 && !share) { for (const n of b.ns) n.dx += gap === 1 ? HW - STEM : HW + 1; }
      }
      const all = xs.flatMap(x => x.ns); const minDx = Math.min(...all.map(n => n.dx));
      const colsA = [];
      for (const n of all.filter(n => n.acc).sort((a, b) => b.pos - a.pos)) {
        let k = 0; while (colsA[k] && colsA[k].some(p => Math.abs(p - n.pos) < 6)) k++;
        (colsA[k] ||= []).push(n.pos); n.ax = minDx - 3.2 - gw(n.acc) - k * 11.5;
      }
      const left = Math.max(-minDx, ...all.filter(n => n.acc).map(n => -n.ax));
      let right = 0;
      for (const x of xs) {
        const r = Math.max(...x.ns.map(n => n.dx)) + (x.base === 1 ? 16.9 : HW); x.dotX = r + 4.5;
        right = Math.max(right, r + (x.e.dots ? 5 + x.e.dots * 5 : 0) + (x.base >= 8 && !x.beam && x.up ? 9 : 0));
      }
      c.left = Math.max(c.left, left); c.right = Math.max(c.right, right);
    }
    for (const c of mm.cols.values()) for (const x of c.xs) if (x.rest && !x.e.hidden) c.right = Math.max(c.right, 12);
    const cs = [...mm.cols.values()].sort((a, b) => a.t - b.t); mm.cs = cs;
    mm.pre = 0;
    if (clefChange.length) mm.pre += 24;
    if (keyChange) mm.pre += keySigW(curKey, prevKey) + 8;
    if (timeChange) mm.pre += 26;
    let nat = 0, min = 0;
    cs.forEach((c, i) => {
      const nx = cs[i + 1], d = (nx ? nx.t : m.len) - c.t;
      c.min = c.right + (nx ? nx.left + 4 : 9);
      c.ideal = Math.max(idealW(d), c.min);
      nat += c.ideal; min += c.min;
    });
    mm.head = 11 + (cs[0] ? cs[0].left : 0) + mm.pre + (m.repS ? 9 : 0);
    mm.nat = Math.max(nat + mm.head, 48); mm.min = min + mm.head;
    M.push(mm);
  });

  function keySigW(k, prev = 0) { const n = Math.abs(k); return n ? n * (k > 0 ? 10 : 8.6) + 2 : prev ? Math.abs(prev) * 7.5 + 2 : 0; }
  const hasClef = o.clef && !score.staves.includes('rhythm');
  const prefix = (mi, first) => {
    const mm = M[mi], key = mm.keyChange && !first ? mm.prevKey : mm.key;
    const k = hasClef ? keySigW(first ? mm.key : key) : 0;
    return { clef: hasClef ? 34 : 6, key: k, ts: first && o.timeSig ? 24 : 0, k: first ? mm.key : key, total: (hasClef ? 34 : 6) + (k ? k + 5 : 0) + (first && o.timeSig ? 24 : 0) };
  };

  /* 2. choose line breaks */
  const L = o.padX + brace, R = o.padX + 1, n = M.length;
  const best = [0], from = [0];
  for (let j = 1; j <= n; j++) {
    best[j] = Infinity;
    let w = 0, mn = 0;
    for (let i = j - 1; i >= 0; i--) {
      w += M[i].nat; mn += M[i].min;
      const room = W - L - R - prefix(i, i === 0).total;
      if (j - i > 1 && mn > room) break;
      if (o.perLine && j - i > o.perLine) break;
      const last = j === n, r = w / room;
      let cost = r > 1 ? (r - 1) * (r - 1) * 60 : last ? Math.max(0, .5 - r) * 1.2 : (1 - r) * (1 - r) * 9;
      const cnt = j - i; if (cnt % 2 && cnt !== n && !(M[i].m.off && cnt % 2)) cost += .35; else if (cnt % 4 && cnt !== n && cnt > 4) cost += .15;
      if (last && cnt === 1 && n > 2) cost += .8;
      cost += .1;
      if (best[i] + cost < best[j]) { best[j] = best[i] + cost; from[j] = i; }
    }
  }
  const breaks = []; for (let j = n; j > 0; j = from[j]) breaks.unshift([from[j], j]);

  /* 3. draw */
  let out = '', y = o.tempo && score.tempoText !== undefined || o.tempoMark ? 22 : 6, usedW = 0;
  const curves = [];     // ties and slurs waiting for their second end
  const slurOpen = {}, hairOpen = {};
  breaks.forEach(([a, b], si) => {
    const pf = prefix(a, si === 0), ms = M.slice(a, b);
    const room = W - L - R - pf.total, nat = ms.reduce((s, m) => s + m.nat, 0);
    let stretch = room / nat;
    const lastLine = b === n && si > 0;
    if (lastLine && stretch > 1.35) stretch = Math.min(stretch, 1.35);
    if (si === 0 && b === n) stretch = Math.min(stretch, o.maxStretch);
    if (o.shrink && si === 0 && b === n) stretch = Math.min(stretch, o.shrink === true ? 1 : o.shrink);
    const sky = {}, svg = {}; show.forEach(s => { sky[s] = new Skyline(); svg[s] = ''; });
    let x = L + pf.total;
    const sys = { i: si, from: a, to: b, bars: [], x0: L, staves: show };
    // positions: spread the leftover room over the gaps, never below the minimum
    for (const mm of ms) {
      mm.x = x;
      const headX = mm.head, freeNat = mm.nat - headX, target = Math.max(mm.nat * stretch - headX, 10);
      const sumIdeal = mm.cs.reduce((s, c) => s + c.ideal, 0) || 1, sumMin = mm.cs.reduce((s, c) => s + c.min, 0);
      let cx = x + headX;
      const k = target >= sumIdeal ? target / sumIdeal : null, q = k ? 0 : clamp((target - sumMin) / Math.max(1, sumIdeal - sumMin), -.6, 1);
      for (const c of mm.cs) { c.x = cx; cx += k ? c.ideal * k : c.min + (c.ideal - c.min) * q; }
      mm.w = mm.nat * stretch; x += mm.w; mm.end = x;
      if (!freeNat) mm.end = x;
      sys.bars.push({ i: mm.mi, x: mm.x, w: mm.w });
    }
    const xEnd = x; usedW = Math.max(usedW, xEnd + R);
    // contents
    for (const mm of ms) for (const vv of mm.vs) {
      const S = sky[vv.staff], xOf = t => mm.cols.get(t).x;
      for (const g of new Set(vv.evs.filter(e => e.beam).map(e => e.beam))) layoutBeam(g, xOf);
      for (const e of vv.evs) svg[vv.staff] += drawEvent(e, xOf(e.t), S, mm, si);
      for (const g of new Set(vv.evs.filter(e => e.beam).map(e => e.beam))) svg[vv.staff] += drawBeam(g, S);
      svg[vv.staff] += drawTuplets(vv, S);
    }
    for (const mm of ms) for (const vv of mm.vs) for (const e of vv.evs) svg[vv.staff] += drawMarks(e, e.cx, sky[vv.staff], vv.staff);
    // curves that end or pass through this system
    for (const c of curves) if (!c.done && c.b) { svg[c.staff] += drawCurve(c, si, sky[c.staff], L + pf.total, xEnd); }
    for (const k in slurOpen) for (const c of slurOpen[k]) { svg[c.staff] += arc(c.a.sys === si ? c.a.x : L + pf.total - 4, c.a.sys === si ? c.a.yTop(c.up) : c.up ? -8 : 48, xEnd - 2, c.up ? sky[c.staff].top(xEnd - 60, xEnd, -6) - 6 : sky[c.staff].bot(xEnd - 60, xEnd, 46) + 6, c.up, 10); }
    // dynamics under the upper staff (or the only staff)
    let dyn = '';
    const ds = show[0], dynBox = [];
    for (const mm of ms) for (const vv of mm.vs) for (const e of vv.evs) {
      if (e.e.dyn || e.e.word) dynBox.push(e);
    }
    let dynY = 0;
    const under = show.length > 1 ? ds : show[0];
    if (dynBox.length || ms.some(mm => mm.vs.some(v => v.evs.some(e => e.e.hairS || e.e.hairE)))) {
      const xs = dynBox.map(e => e.cx); dynY = 58;
      for (const e of dynBox) dynY = Math.max(dynY, sky[under].bot(e.cx - 14, e.cx + (e.e.word ? 60 : 30), 44) + (/f/.test(e.e.dyn || '') ? 21 : 16));
      let hx = hairOpen.h ? L + pf.total : null;
      for (const mm of ms) for (const vv of mm.vs) for (const e of vv.evs) { if (e.e.hairE && hx !== null) { dynY = Math.max(dynY, sky[under].bot(hx, e.cx, 44) + 13); hx = null; } if (e.e.hairS) hx = e.cx; }
      if (hx !== null) dynY = Math.max(dynY, sky[under].bot(hx, xEnd, 44) + 13);
      const seen = {};
      for (const mm of ms) for (const vv of mm.vs) for (const e of vv.evs) {
        if (e.e.hairE && hairOpen.h) { const h = hairOpen.h; if (h.sys === si || e.cx > L + pf.total + 30) dyn += hair(h.sys === si ? h.x : L + pf.total, e.cx - 6, dynY - 4, h.k); delete hairOpen.h; }
        if (e.e.dyn && !seen[e.cx]) { seen[e.cx] = 1; dyn += dynamic(e.e.dyn, e.cx - 4, dynY); }
        if (e.e.word) dyn += `<text class="wd" x="${(e.cx + (e.e.dyn ? 24 : -2)).toFixed(1)}" y="${dynY}">${esc(e.e.word)}</text>`;
        if (e.e.hairS) hairOpen.h = { k: e.e.hairS, x: e.cx + (seen[e.cx] ? 22 : 2), sys: si };
      }
      if (hairOpen.h) { const h = hairOpen.h; dyn += hair(h.sys === si ? h.x : L + pf.total, xEnd - 4, dynY - 4, h.k); }
      sky[under].add(L, xEnd, dynY - 12, dynY + 5);
    }
    // vertical positions
    const rhythm = score.staves[0] === 'rhythm';
    let sy = y + Math.max(rhythm ? 6 : 12, -sky[show[0]].top(-1e9, 1e9, 0) + 3 + (si && o.barNumbers ? 6 : 0));
    const staffY = {}; staffY[show[0]] = sy;
    if (show.length > 1) { const g = sky[show[0]].bot(-1e9, 1e9, 40) - 40, u = -sky[show[1]].top(-1e9, 1e9, 0); sy += 40 + Math.max(rhythm ? 26 : 58, g + u + 9); staffY[show[1]] = sy; }
    const topY = staffY[show[0]], botY = sy + 40;
    sys.y = topY; sys.bottom = botY; sys.staffY = staffY; sys.xEnd = xEnd; sys.xStart = L + pf.total;
    sys.top = y; const deep = Math.max(botY, sy + sky[show[show.length - 1]].bot(-1e9, 1e9, 40));
    // staff furniture
    let f = '';
    for (const st of show) {
      const yy = staffY[st], cl = M[a].clefs[st], cl0 = M[a].clefChange.includes(st) && a > 0 ? M[a - 1].clefs[st] : cl;
      if (cl === 'rhythm') f += `<path class="sl" d="M${L} ${yy + 20}H${xEnd}"/>`;
      else for (let i = 0; i < 5; i++) f += `<path class="sl" d="M${L} ${yy + i * 10}H${xEnd}"/>`;
      if (hasClef) { f += clefGlyph(cl0, L + 5, yy); f += keySig(pf.k, 0, cl0, L + pf.clef, yy); }
      if (pf.ts) f += timeSig(M[a].time, L + pf.clef + (pf.key ? pf.key + 5 : 0), yy, cl === 'rhythm');
      for (const mm of ms) {
        let px = mm.x + 6 + (mm.m.repS ? 9 : 0); if (mm === ms[0] && si === 0) continue;
        if (mm.clefChange.includes(st)) f += clefGlyph(mm.clefs[st], px - 1, yy, .75); if (mm.clefChange.length) px += 24;
        if (mm.keyChange) { f += keySig(mm.key, mm.prevKey, mm.clefs[st], px, yy); px += keySigW(mm.key, mm.prevKey) + 8; }
        if (mm.timeChange) f += timeSig(mm.time, px, yy);
      }
    }
    const by0 = rhythm ? topY + 8 : topY, by1 = rhythm ? staffY[show[show.length - 1]] + 32 : botY;
    if (show.length > 1 || si > 0 || breaks.length > 1) f += `<path class="bl" d="M${L} ${rhythm ? topY + 20 : topY}V${rhythm ? staffY[show[show.length - 1]] + 20 : botY}"/>`;
    if (brace) f += `<path class="gl" transform="translate(${L - 9} ${botY}) scale(2.3 ${((botY - topY) / 39.88).toFixed(3)})" d="${GLYPHS.brace.d}"/>`;
    for (const mm of ms) {
      const lastBar = mm.mi === n - 1, xe = mm.end;
      if (mm.m.repS) { f += `<path class="bk" d="M${mm.x + 2.5} ${by0}V${by1}"/><path class="bl" d="M${mm.x + 7} ${by0}V${by1}"/>`; for (const st of show) f += dot(mm.x + 11, staffY[st] + 15) + dot(mm.x + 11, staffY[st] + 25); }
      if (mm.m.repE) { f += `<path class="bk" d="M${xe - 2.5} ${by0}V${by1}"/><path class="bl" d="M${xe - 7} ${by0}V${by1}"/>`; for (const st of show) f += dot(xe - 11, staffY[st] + 15) + dot(xe - 11, staffY[st] + 25); }
      else if (lastBar && !o.openEnd) f += `<path class="bk" d="M${xe - 2.5} ${by0}V${by1}"/><path class="bl" d="M${xe - 8} ${by0}V${by1}"/>`;
      else if (mm.m.dbl) f += `<path class="bl" d="M${xe - 4} ${by0}V${by1}M${xe} ${by0}V${by1}"/>`;
      else f += `<path class="bl" d="M${xe} ${by0}V${by1}"/>`;
      if (mm.m.ending) f += `<path class="tp" d="M${mm.x + 2} ${topY - 12}V${topY - 22}H${xe - 4}"/><text class="en" x="${mm.x + 6}" y="${topY - 13}">${esc(mm.m.ending)}.</text>`;
    }
    if (si && o.barNumbers) f += `<text class="bn" x="${L}" y="${topY - 8}">${M[a].mi + (M[0].m.off ? 0 : 1)}</text>`;
    if (si === 0 && o.tempo && score.tempoText !== undefined) {
      const bt = pulse(score.time), tx = L + 2, ty = Math.min(topY - 14, topY + sky[show[0]].top(L, L + 150, -8) - 6);
      const word = score.tempoText ? `<tspan class="tw">${esc(score.tempoText)}</tspan>` : '';
      f += `<g class="tm" data-tempo><text x="${tx}" y="${ty}">${word}</text>` + `<g class="mm">${tempoMark(tx, ty, bt, o.bpm || score.tempo)}</g></g>`;
    }
    out += `<g class="sys" data-s="${si}">${f}`;
    for (const st of show) out += `<g transform="translate(0 ${staffY[st].toFixed(1)})">${svg[st]}${st === under ? dyn : ''}</g>`;
    out += '</g>';
    for (const nn of notes) if (nn.sys === si) nn.y += staffY[nn.staff];
    for (const mm of ms) for (const c of mm.cs) cols.push({ tick: mm.m.start + c.t, x: c.x + 5.9, sys: si, m: mm.mi, t: c.t });
    y = deep + (rhythm ? 16 : 30);
    systems.push(sys);
  });

  /* ---- drawing helpers ---- */
  function dot(x, yy) { return `<circle class="gl" cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="2.1"/>`; }
  function clefGlyph(c, x, yy, s = 1) { return c === 'treble' ? gl('gClef', x, yy + 30, s, 'gl') : c === 'bass' ? gl('fClef', x, yy + 10, s, 'gl') : c === 'alto' ? gl('cClef', x, yy + 20, s, 'gl') : ''; }
  function keySig(k, prev, clef, x, yy) {
    const shift = clef === 'bass' ? -2 : clef === 'alto' ? -1 : 0; let r = '';
    if (!k && prev) { const P = prev > 0 ? SHARP_POS : FLAT_POS; for (let i = 0; i < Math.abs(prev); i++) r += gl('natural', x + i * 7.5, yy + 40 - (P[i] + shift) * 5, 1, 'gl'); return r; }
    const P = k > 0 ? SHARP_POS : FLAT_POS;
    for (let i = 0; i < Math.abs(k); i++) r += gl(k > 0 ? 'sharp' : 'flat', x + i * (k > 0 ? 10 : 8.6), yy + 40 - (P[i] + shift) * 5, 1, 'gl ks');
    return r;
  }
  function timeSig(t, x, yy) {
    const row = (num, cy) => { const s = String(num).split(''), w = s.reduce((a, c) => a + gw('t' + c), 0); let cx = x + 9.4 - w / 2, r = ''; for (const c of s) { r += gl('t' + c, cx, cy, 1, 'gl'); cx += gw('t' + c); } return r; };
    return row(t[0], yy + 10) + row(t[1], yy + 30);
  }
  function tempoMark(x, yy, bt, bpm) {
    const g = bt.ticks === 960 ? 'm2' : bt.ticks === 240 ? 'm8' : 'm4';
    return gl(g, x, yy - 1.5, .62, 'gl') + (bt.ticks === 720 ? dot(x + 11, yy - 2) : '') + `<text x="${x + (bt.ticks === 720 ? 16 : 12)}" y="${yy}">= ${Math.round(bpm)}</text>`;
  }
  function dynamic(d, x, yy) { const whole = { pp: 'dpp', mp: 'dmp', mf: 'dmf', ff: 'dff' }[d]; if (whole) return gl(whole, x, yy, 1, 'gl'); let r = ''; for (const c of d) { r += gl(DYN[c], x, yy, 1, 'gl'); x += gw(DYN[c]) - 1; } return r; }
  function hair(x0, x1, yy, k) { if (x1 - x0 < 12) x1 = x0 + 12; return k === '<' ? `<path class="tp" d="M${x1} ${yy - 6}L${x0} ${yy}L${x1} ${yy + 6}"/>` : `<path class="tp" d="M${x0} ${yy - 6}L${x1} ${yy}L${x0} ${yy + 6}"/>`; }
  function yOf(pos) { return 40 - pos * 5; }

  function layoutBeam(g, xOf) {
    const up = g.evs[0].up, es = g.evs; let lv = 1;
    for (const e of es) { e.beams = Math.log2(e.base) - 2; lv = Math.max(lv, e.beams); e.sx = xOf(e.t) + (up ? HW - STEM / 2 : STEM / 2); const ps = e.ns.map(n => n.pos); e.tip = up ? yOf(Math.max(...ps)) : yOf(Math.min(...ps)); }
    const a = es[0], b = es[es.length - 1], dx = b.sx - a.sx || 1;
    let dy = b.tip - a.tip;
    const inner = es.slice(1, -1), ext = up ? Math.min(a.tip, b.tip) : Math.max(a.tip, b.tip);
    if (inner.some(e => up ? e.tip < ext : e.tip > ext) || (es.length > 3 && inner.every(e => Math.abs(e.tip - a.tip) < .1 && Math.abs(b.tip - a.tip) < .1))) dy = 0;
    dy = Math.sign(dy) * Math.min(Math.abs(dy) * .5, 10, dx * .16);
    const k = dy / dx, need = 28 + (lv - 1) * 6;
    let y0 = up ? Infinity : -Infinity;
    for (const e of es) { let v = up ? e.tip - need : e.tip + need; v = up ? Math.min(v, 22) : Math.max(v, 18); const c = v - k * (e.sx - a.sx); y0 = up ? Math.min(y0, c) : Math.max(y0, c); }
    for (const e of es) e.stemEnd = y0 + k * (e.sx - a.sx);
    g.k = k; g.y0 = y0; g.x0 = a.sx; g.lv = lv; g.up = up;
  }
  function drawBeam(g, S) {
    const d = g.up ? 1 : -1, es = g.evs, yb = x => g.y0 + g.k * (x - g.x0); let r = '';
    const seg = (x0, x1, l) => { const o1 = d * l * 7.5, h = d * 5; r += `<path class="bm" d="M${x0.toFixed(1)} ${(yb(x0) + o1).toFixed(1)}L${x1.toFixed(1)} ${(yb(x1) + o1).toFixed(1)}V${(yb(x1) + o1 + h).toFixed(1)}L${x0.toFixed(1)} ${(yb(x0) + o1 + h).toFixed(1)}Z"/>`; };
    for (let l = 0; l < g.lv; l++) for (let i = 0; i < es.length;) {
      if (es[i].beams <= l) { i++; continue; }
      let j = i; while (j + 1 < es.length && es[j + 1].beams > l) j++;
      if (j > i) seg(es[i].sx - .6, es[j].sx + .6, l);
      else if (i === 0 || (i < es.length - 1 && es[i - 1].beams <= es[i + 1].beams && !es[i - 1].e.dots)) seg(es[i].sx - .6, es[i].sx + 10, l); else seg(es[i].sx - 10, es[i].sx + .6, l);
      i = j + 1;
    }
    const xa = es[0].sx, xb = es[es.length - 1].sx; S.add(xa - 2, xb + 2, Math.min(yb(xa), yb(xb)) - (g.up ? 0 : 5), Math.max(yb(xa), yb(xb)) + (g.up ? 5 : 0));
    return r;
  }
  function drawEvent(x, cx, S, mm, si) {
    x.cx = cx; x.sys = si; x.x = cx + HW / 2; let r = '';
    const e = x.e;
    if (x.rest) {
      if (e.hidden) return '';
      let off = x.two ? (x.v === 0 ? -20 : 20) : 0; const g = 'r' + (x.base <= 1 ? 1 : x.base);
      const mates = mm.vs.filter(q => q.staff === x.st && q.v !== x.v).flatMap(q => q.evs).filter(q => !q.rest);
      if (mates.length && !x.two) return '';
      if (x.two) { const near = mates.filter(q => q.t < x.t + x.dur && q.t + q.dur > x.t && Math.abs((mm.cols.get(q.t) || { x: cx }).x - cx) < 14).flatMap(q => q.ns.map(n => yOf(n.pos))); const b = GLYPHS[g].b; if (near.length) { if (x.v === 0) while (20 + off + b[3] > Math.min(...near) - 6) off -= 10; else while (20 + off + b[1] < Math.max(...near) + 6) off += 10; } }
      if (e.full) { cx = (mm.x + mm.head - mm.cs[0].left + mm.end) / 2 - 8; x.cx = cx; }
      const yy = (g === 'r1' ? 10 : 20) + off, b = GLYPHS[g].b;
      r = gl(g, cx, yy, 1, 'gl rs'); S.add(cx, cx + b[2], yy + b[1], yy + b[3]);
      for (let i = 0; i < e.dots; i++) r += dot(cx + b[2] + 5 + i * 5, 15 + off);
      return r;
    }
    const ps = x.ns.map(n => n.pos), hi = Math.max(...ps), lo = Math.min(...ps);
    const rhythm = mm.clefs[x.st] === 'rhythm';
    // ledger lines
    const lx0 = cx + Math.min(0, ...x.ns.map(n => n.dx)) - 4, lx1 = cx + Math.max(...x.ns.map(n => n.dx)) + (x.base === 1 ? 17 : HW) + 4;
    if (!rhythm) { for (let p = 10; p <= hi; p += 2) r += `<path class="lg" d="M${lx0.toFixed(1)} ${yOf(p)}H${lx1.toFixed(1)}"/>`; for (let p = -2; p >= lo; p -= 2) r += `<path class="lg" d="M${lx0.toFixed(1)} ${yOf(p)}H${lx1.toFixed(1)}"/>`; }
    // stem and flag
    if (x.base > 1) {
      const sx = cx + (x.up ? HW - STEM / 2 : STEM / 2), y0 = x.up ? yOf(lo) - 1.7 : yOf(hi) + 1.7;
      let y1 = x.stemEnd;
      if (!x.beam) { const len = 35 + (x.base >= 32 ? 8 : 0); y1 = x.up ? Math.min(yOf(hi) - len, 20) : Math.max(yOf(lo) + len, 20); if (rhythm) y1 = yOf(hi) - 33; }
      x.stemEnd = y1; x.stemX = sx;
      r += `<path class="st" d="M${sx.toFixed(1)} ${y0.toFixed(1)}V${y1.toFixed(1)}"/>`;
      S.add(sx - 1, sx + 1, Math.min(y0, y1), Math.max(y0, y1));
      if (x.base >= 8 && !x.beam) { const f = 'f' + x.base + (x.up ? 'u' : 'd'); r += gl(f, sx - .6, y1, 1, 'gl'); S.add(sx, sx + 11, Math.min(y1, y1 + GLYPHS[f].b[1]), Math.max(y1, y1 + GLYPHS[f].b[3])); }
    }
    const hg = x.base === 1 ? 'whole' : x.base === 2 ? 'half' : 'black';
    for (const nn of x.ns) {
      const hx = cx + nn.dx, hy = yOf(nn.pos), idx = notes.length;
      let h = '';
      if (nn.acc) { h += gl(nn.acc, cx + nn.ax, hy, 1, 'ac'); const b = GLYPHS[nn.acc].b; S.add(cx + nn.ax, cx + nn.ax + b[2], hy + b[1], hy + b[3]); }
      if (o.names && !rhythm && x.base <= 2) h += `<ellipse class="oh" cx="${(hx + (x.base === 1 ? 9 : HW / 2)).toFixed(1)}" cy="${hy.toFixed(1)}" rx="${x.base === 1 ? 9 : 7}" ry="5.8"/>`;
      else h += gl(hg, hx, hy, HS);
      if (o.names && !rhythm) h += `<text class="nm${x.base <= 2 ? ' op' : ''}" x="${(hx + (x.base === 1 ? 18 : HW) / 2).toFixed(1)}" y="${(hy + 3.4).toFixed(1)}">${LETTERS[nn.n.step].toUpperCase()}</text>`;
      const up = nn.pos % 2 === 0; for (let i = 0; i < e.dots; i++) h += `<circle cx="${(cx + x.dotX + i * 5).toFixed(1)}" cy="${hy + (up ? (x.two && x.v ? 5 : -5) : 0)}" r="2.1"/>`;
      r += `<g class="n" data-n="${idx}">${h}</g>`;
      S.add(hx, hx + HW, hy - 5, hy + 5);
      const rec = { i: idx, note: nn.n, ev: e, x: hx + HW / 2, y: hy, sys: si, staff: x.st, m: mm.mi, tick: mm.m.start + e.t, up: x.up, vx: x, pos: nn.pos };
      nn.n._g = rec; notes.push(rec);
      if (nn.n.tieFrom && nn.n.tieFrom._g) curves.push({ tie: 1, staff: x.st, up: tieUp(nn.n.tieFrom._g), a: { x: nn.n.tieFrom._g.x + 5, y: nn.n.tieFrom._g.y0, sys: nn.n.tieFrom._g.sys }, b: { x: hx + 1, y: hy, sys: si } });
      rec.y0 = hy;
    }
    // slurs
    const key = x.st + '-' + x.v;
    const end = { x: x.x, sys: si, yTop: u => u ? Math.min(yOf(hi) - 8, x.up && x.base > 1 ? x.stemEnd - 3 : 99) : Math.max(yOf(lo) + 8, !x.up && x.base > 1 ? x.stemEnd + 3 : -99) };
    for (let i = 0; i < (e.slurE || 0); i++) { const c = (slurOpen[key] || []).pop(); if (c) { c.b = end; curves.push(c); } }
    for (let i = 0; i < (e.slurS || 0); i++) (slurOpen[key] ||= []).push({ staff: x.st, up: x.two ? x.v === 0 : x.st === 0 && show.length > 1 ? true : !x.up, a: end });
    return r;
  }
  function tieUp(g) { const ns = g.vx.ns; if (ns.length > 1) { const i = ns.findIndex(n => n.n === g.note); return i >= ns.length / 2; } return !g.up; }
  function arc(x0, y0, x1, y1, up, h) {
    const d = up ? -1 : 1, w = x1 - x0, t = 2.2, a = Math.min(w * .28, 40);
    const f = v => v.toFixed(1), c = (hh) => `C${f(x0 + a)} ${f(y0 + d * hh)} ${f(x1 - a)} ${f(y1 + d * hh)}`;
    return `<path class="sr" d="M${f(x0)} ${f(y0)}${c(h + t)} ${f(x1)} ${f(y1)}C${f(x1 - a)} ${f(y1 + d * h)} ${f(x0 + a)} ${f(y0 + d * h)} ${f(x0)} ${f(y0)}Z"/>`;
  }
  function drawCurve(c, si, S, xs, xe) {
    if (c.a.sys > si) return '';
    const here = c.a.sys === si, ends = c.b.sys === si; if (!ends) return ''; c.done = true;
    let r = ''; const d = c.up ? -1 : 1;
    if (c.tie) {
      const y = c.b.y + d * 6;
      if (here) return arc(c.a.x + 1, y, c.b.x - 1, y, c.up, Math.min(7, 3 + (c.b.x - c.a.x) * .06));
      return arc(xs - 10, y, c.b.x - 1, y, c.up, 4);
    }
    const x0 = here ? c.a.x : xs - 6, x1 = c.b.x; let y1 = c.b.yTop(c.up), y0 = here ? c.a.yTop(c.up) : y1;
    const ex = c.up ? S.top(x0 + 6, x1 - 6, Math.min(y0, y1)) : S.bot(x0 + 6, x1 - 6, Math.max(y0, y1));
    const lift = c.up ? Math.min(y0, y1) - ex : ex - Math.max(y0, y1);
    let h = Math.max(7, Math.min(6 + (x1 - x0) * .06, 16), lift > 0 ? Math.min((lift + 5) * 1.33, 30) : 0);
    // walk along the curve: bow it further, then lift its ends, until it clears every note and beam
    const a = Math.min((x1 - x0) * .28, 40), gap = (t, hh) => { const u = 1 - t, bx = u * u * u * x0 + 3 * u * u * t * (x0 + a) + 3 * u * t * t * (x1 - a) + t * t * t * x1, by = u * u * u * y0 + 3 * u * u * t * (y0 + d * hh) + 3 * u * t * t * (y1 + d * hh) + t * t * t * y1; return c.up ? by - (S.top(bx - 5, bx + 5, 99) - 4) : S.bot(bx - 5, bx + 5, -99) + 4 - by; };
    for (let t = .2; t < .81; t += .05) { const v = gap(t, h); if (v > 0) h = Math.min(h + v / (3 * t * (1 - t)), Math.max(h, 34)); }
    let e0 = 0, e1 = 0; for (let t = .06; t < .95; t += .04) { const v = gap(t, h); if (v > 0) { if (t < .5) e0 = Math.max(e0, v * 1.15); else e1 = Math.max(e1, v * 1.15); } } y0 += d * Math.min(e0, 26); y1 += d * Math.min(e1, 26);
    r = arc(x0, y0, x1, y1, c.up, h);
    S.add(x0, x1, Math.min(y0, y1) - (c.up ? h * .8 : 0), Math.max(y0, y1) + (c.up ? 0 : h * .8));
    return r;
  }
  function drawTuplets(vv, S) {
    let r = '', grp = [], sum = 0;
    const flush = () => {
      if (grp.length > 1) {
        const a = grp[0], b = grp[grp.length - 1], first = grp.find(e => !e.rest) || a, up = first.up === undefined ? true : first.up;
        const xa = a.cx, xb = b.cx + HW, mid = (xa + xb) / 2, beamed = first.beam && first.beam.evs.length === grp.length && !grp.some(e => e.rest);
        const yy = up ? S.top(xa, xb, 2) - 5 : S.bot(xa, xb, 38) + 13;
        const num = grp[0].e.tn || 3; let w = 0; const ds = String(num).split(''); ds.forEach(c => { w += gw('tup' + c); });
        let cx = mid - w / 2; for (const c of ds) { r += gl('tup' + c, cx, yy, .82, 'gl'); cx += gw('tup' + c) * .82; }
        if (!beamed) { const by = up ? yy - 5 : yy - 5, h = up ? 5 : -5; r += `<path class="tp" d="M${xa.toFixed(1)} ${by + h}V${by}H${(mid - 8).toFixed(1)}M${(mid + 8).toFixed(1)} ${by}H${xb.toFixed(1)}V${by + h}"/>`; }
        S.add(xa, xb, yy - 11, yy + 1);
      } grp = []; sum = 0;
    };
    for (const e of vv.evs) {
      if (!e.e.tup) { flush(); continue; }
      grp.push(e); sum += e.dur; const unit = Math.min(...grp.map(g => g.dur)), full = e.e.tm ? unit * (e.e.tn || 3) : unit * 3;
      if (sum >= full - 3) flush();
    }
    flush(); return r;
  }
  function drawMarks(x, cx, S, st) {
    if (x.rest) return ''; let r = '';
    const e = x.e, mid = cx + HW / 2, ps = x.ns.map(n => n.pos), hi = yOf(Math.max(...ps)), lo = yOf(Math.min(...ps));
    for (const a of e.art) {
      if (a === 'ferm') { const yy = S.top(mid - 13, mid + 13, 0) - 5; r += gl('fermA', mid - gw('fermA') / 2, yy, 1, 'gl'); S.add(mid - 13, mid + 13, yy - 14, yy); continue; }
      if (a === 'trill') { const yy = S.top(mid - 13, mid + 13, 0) - 5; r += gl('trill', mid - gw('trill') / 2, yy, 1, 'gl'); S.add(mid - 13, mid + 13, yy - 15, yy); continue; }
      const above = x.two ? x.v === 0 : !x.up, gn = { stac: 'stacA', ten: 'tenA', accent: 'accentA', marc: 'marcA' }[a]; if (!gn) continue;
      const w = GLYPHS[gn].w, h = a === 'accent' ? 9.5 : a === 'marc' ? 10 : 3.4; let yy;
      if (a === 'accent' || a === 'marc') { yy = above ? S.top(mid - 7, mid + 7, 0) - 4 : S.bot(mid - 7, mid + 7, 40) + 4 + h; }
      else { yy = above ? Math.min(hi, S.top(mid - 5, mid + 5, hi)) - 8 : Math.max(lo, S.bot(mid - 5, mid + 5, lo)) + 8; if (yy > 0 && yy < 40 && Math.abs(yy / 10 - Math.round(yy / 10)) < .2) yy += above ? -5 : 5; if (above) yy += 1.5; else yy += 1.5; }
      r += gl(gn, mid - w / 2, yy, 1, 'gl'); S.add(mid - 6, mid + 6, yy - h, yy);
    }
    if (o.fingers) { const fs = x.ns.filter(n => n.n.fing); if (fs.length) { const above = st === 0 || show.length < 2; for (const n of above ? fs : fs.reverse()) { const yy = above ? S.top(mid - 5, mid + 5, 0) - 4 : S.bot(mid - 5, mid + 5, 40) + 13; r += `<text class="fg" x="${mid.toFixed(1)}" y="${yy.toFixed(1)}">${n.n.fing}</text>`; S.add(mid - 4, mid + 4, yy - 10, yy); } } }
    return r;
  }

  const H = y - 12 + (o.padBottom || 0), vw = o.shrink ? Math.min(W, usedW) : W;
  const pw = vw * o.sp / 10, ph = H * o.sp / 10;
  host.innerHTML = `<svg class="score${o.cls ? ' ' + o.cls : ''}" width="${pw.toFixed(0)}" height="${ph.toFixed(0)}" viewBox="0 0 ${vw.toFixed(1)} ${H.toFixed(1)}" role="img" aria-label="${esc(o.label || 'Sheet music')}"><g class="under"></g>${out}<g class="over"></g></svg>`;
  const svgEl = host.firstChild;
  svgEl.querySelectorAll('.n').forEach(el => { notes[+el.dataset.n].el = el; });
  const mmk = svgEl.querySelector('.mm'), tw = svgEl.querySelector('.tw'); if (mmk && tw) { let w = 0; try { w = tw.getComputedTextLength(); } catch { } mmk.setAttribute('transform', `translate(${(w || score.tempoText.length * 6.5) + 9} 0)`); }
  // one cursor stop per onset; when both hands start together they share it
  const byTick = new Map(); for (const c of cols) if (!byTick.has(c.tick)) byTick.set(c.tick, c);
  const stops = [...byTick.values()].sort((a, b) => a.tick - b.tick);
  const k = o.sp / 10;
  const api = {
    svg: svgEl, notes, stops, systems, score, k, W: vw, H, under: svgEl.querySelector('.under'), over: svgEl.querySelector('.over'), opts: o,
    /** smooth x position of a tick, for the moving playhead */
    at(tick) {
      let lo = 0, hi = stops.length - 1; if (hi < 0) return null;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (stops[m].tick <= tick) lo = m; else hi = m - 1; }
      const a = stops[lo], b = stops[lo + 1], mEnd = score.measures[a.m].start + score.measures[a.m].len;
      const sys = systems[a.sys], bar = sys.bars.find(q => q.i === a.m);
      const nt = b && b.sys === a.sys ? b.tick : mEnd, nx = b && b.sys === a.sys ? b.x : bar.x + bar.w;
      return { x: a.x + (nx - a.x) * clamp((tick - a.tick) / Math.max(1, nt - a.tick), 0, 1), sys, m: a.m, stop: a };
    },
    /** what lies under a point given in CSS pixels relative to the svg */
    hit(px, py) {
      const x = px / k, yy = py / k; let sys = systems.find(s => yy < s.bottom + 22) || systems[systems.length - 1];
      const bar = sys.bars.find(b => x < b.x + b.w) || sys.bars[sys.bars.length - 1]; let bestN = null, bd = 16;
      for (const nn of notes) if (nn.sys === sys.i) { const d = Math.hypot(nn.x - x, (nn.y - yy) * 1.2); if (d < bd) { bd = d; bestN = nn; } }
      return { sys, bar: bar.i, note: bestN, x, y: yy };
    },
    mark(note, cls) { const g = note && note._g; if (g && g.el) { g.el.classList.remove('ok', 'bad', 'late', 'now', 'dim'); if (cls) g.el.classList.add(cls); } },
    clearMarks() { notes.forEach(g => g.el.classList.remove('ok', 'bad', 'late', 'now', 'dim')); },
  };
  return api;
}
/** one-liner for small examples written in the note language */
const engraveDsl = (host, dsl, opts) => engrave(host, buildScore(dsl), { sp: 9, shrink: 1.3, barNumbers: false, tempo: false, ...opts });

/** a short piece on one line is drawn larger, so it fills the page */
function engraveFit(host, score, opts, max = 14) {
  let e = engrave(host, score, opts); if (e.systems.length !== 1) return e; const used = e.systems[0].xEnd * e.k, sp = Math.min(max, opts.sp * opts.width / used); if (sp < opts.sp * 1.03) return e;
  e = engrave(host, score, { ...opts, sp: sp * .985 }); return e.systems.length === 1 ? e : engrave(host, score, opts);
}

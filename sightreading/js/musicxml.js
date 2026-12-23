/* Opens sheet music saved as MusicXML (.musicxml, .xml, .mxl), the format MuseScore, Finale, Sibelius and Dorico export. */
'use strict';
async function unzipFirstScore(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), td = new TextDecoder(); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('This file is not a valid .mxl archive.');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const files = {};
  for (let i = 0; i < n; i++) { const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true); files[td.decode(u8.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) }; p += 46 + nl + xl + cl; }
  const read = async name => { const f = files[name], s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = u8.subarray(s, s + f.size); if (!f.m) return td.decode(raw); return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); };
  let name; if (files['META-INF/container.xml']) { const m = /full-path="([^"]+)"/.exec(await read('META-INF/container.xml')); if (m) name = m[1].replace(/&amp;/g, '&'); }
  name = files[name] ? name : Object.keys(files).find(f => /\.(musicxml|xml)$/i.test(f) && !f.startsWith('META-INF')); if (!name) throw new Error('No score was found inside this file.'); return read(name);
}
async function importScoreFile(file) {
  const buf = await file.arrayBuffer(), sig = new Uint8Array(buf, 0, Math.min(4, buf.byteLength)); let text;
  if (sig[0] === 0x50 && sig[1] === 0x4b) text = await unzipFirstScore(buf); else if (sig[0] === 0xff || sig[0] === 0xfe) text = new TextDecoder(sig[0] === 0xff ? 'utf-16le' : 'utf-16be').decode(buf); else text = new TextDecoder().decode(buf);
  if (/^\s*%PDF/.test(text)) throw new Error('That is a PDF. Export the score as MusicXML instead.');
  return parseMusicXml(text, file.name.replace(/\.[^.]+$/, ''));
}
function parseMusicXml(text, fallback) {
  const doc = new DOMParser().parseFromString(text, 'application/xml'); if (doc.querySelector('parsererror')) throw new Error('This file is not readable MusicXML.');
  if (doc.querySelector('score-timewise')) throw new Error('This file uses the rare "timewise" layout. Re-export it as normal MusicXML.');
  let parts = [...doc.querySelectorAll('score-partwise > part')]; if (!parts.length) throw new Error('No music was found in this file.');
  const q = (el, s) => { const x = el.querySelector(s); return x ? x.textContent.trim() : ''; }, kids = (el, n) => [...el.children].filter(c => c.tagName === n), warn = new Set();
  const grand = parts.find(p => [...p.querySelectorAll('attributes > staves')].some(s => +s.textContent >= 2)); let maps;
  if (grand) maps = [[grand, 0]]; else if (parts.length >= 2) { maps = [[parts[0], 0], [parts[1], 1]]; if (parts.length > 2) warn.add('Only the first two parts were kept.'); } else maps = [[parts[0], 0]];
  const two = !!grand || maps.length > 1, count = Math.max(...maps.map(([p]) => kids(p, 'measure').length)); if (count > 400) throw new Error('This score is longer than 400 bars. Export a shorter section.');
  const M = Array.from({ length: count }, () => ({ l: 0, v: [] })), clef0 = {}; let key0, time0, minor = false, tempo = 0, word = '';
  const TYPES = { whole: 1, half: 2, quarter: 4, eighth: 8, '16th': 16, '32nd': 32, '64th': 32, '128th': 32, breve: 1 };
  maps.forEach(([part, base], pi) => {
    let div = 1, time = [4, 4], key = 0; const clefNow = {};
    kids(part, 'measure').forEach((mx, mi) => {
      const m = M[mi]; let t = 0, max = 0, last = null; const vs = new Map(), k = x => Math.round(x * TPQ / div); let pend = {};
      for (const el of mx.children) {
        const tag = el.tagName;
        if (tag === 'attributes') {
          if (q(el, 'divisions')) div = +q(el, 'divisions') || 1; const f = q(el, 'key > fifths');
          if (f !== '') { const nk = clamp(+f, -7, 7); if (key0 === undefined) { key0 = nk; minor = q(el, 'key > mode') === 'minor'; } else if (nk !== key && !pi) m.k = nk; key = nk; }
          if (q(el, 'time > beats')) { const nt = [q(el, 'time > beats').split('+').reduce((a, b) => a + +b, 0), +q(el, 'time > beat-type')]; if (!time0) time0 = nt; else if (String(nt) !== String(time) && !pi) m.t = nt; time = nt; }
          for (const c of kids(el, 'clef')) { const st = base + (+(c.getAttribute('number') || 1) - 1), sg = q(c, 'sign'), cl = sg === 'F' ? 'bass' : sg === 'C' ? 'alto' : 'treble'; if (st > 1) continue; if (clef0[st] === undefined) clef0[st] = cl; else if (clefNow[st] !== cl) { const tgt = t > 0 ? M[mi + 1] : m; if (tgt) (tgt.c ||= {})[st] = cl; } clefNow[st] = cl; }
        } else if (tag === 'direction' || tag === 'sound') {
          const snd = tag === 'sound' ? el : el.querySelector('sound'); if (!tempo && snd && snd.getAttribute('tempo')) tempo = +snd.getAttribute('tempo'); if (!tempo && q(el, 'per-minute')) tempo = parseFloat(q(el, 'per-minute')) || 0;
          const d = el.querySelector('dynamics > *'); if (d && /^(p|pp|ppp|mp|mf|f|ff|fff|sf|sfz|fp)$/.test(d.tagName)) pend.d = d.tagName; const w = q(el, 'words'); if (w && w.length < 28) { if (!mi && !word && /^[A-Z]/.test(w)) word = w; else pend.w = w; } const wd = el.querySelector('wedge'); if (wd) { const ty = wd.getAttribute('type'); if (ty === 'crescendo') pend.h = '<'; else if (ty === 'diminuendo') pend.h = '>'; else pend.x = 1; }
        } else if (tag === 'backup') { t -= k(+q(el, 'duration')); last = null; } else if (tag === 'forward') { t += k(+q(el, 'duration')); max = Math.max(max, t); last = null; }
        else if (tag === 'barline') { const r = el.querySelector('repeat'); if (r) { if (r.getAttribute('direction') === 'forward') m.rs = 1; else m.re = 1; } const en = el.querySelector('ending'); if (en && en.getAttribute('type') === 'start') m.en = en.getAttribute('number'); }
        else if (tag === 'note') {
          if (kids(el, 'grace').length) { warn.add('Grace notes were left out.'); continue; }
          const dur = k(+q(el, 'duration')), chord = kids(el, 'chord').length > 0, rest = kids(el, 'rest')[0], st = Math.min(1, base + (+(q(el, 'staff') || 1) - 1)), vid = st + ':' + (q(el, 'voice') || '1'); let ns = '';
          if (!rest) { const pt = kids(el, 'pitch')[0]; if (!pt) { if (!chord) t += dur; continue; } const alt = clamp(Math.round(+q(pt, 'alter') || 0), -2, 2); ns = pitchDsl(mkPitch(LETTERS.indexOf(q(pt, 'step').toLowerCase()), alt, +q(pt, 'octave'))); if ([...el.querySelectorAll('tie')].some(x => x.getAttribute('type') === 'start')) ns += '~'; const f = q(el, 'fingering'); if (/^[1-5]$/.test(f)) ns += '/' + f; }
          if (chord && last && !rest) { last[4] += '+' + ns; continue; }
          let fl = ''; for (const s of el.querySelectorAll('notations > slur')) fl += s.getAttribute('type') === 'start' ? '(' : s.getAttribute('type') === 'stop' ? ')' : ''; const nt = el.querySelector('notations');
          if (nt) for (const [sel, c] of [['staccato', "'"], ['accent', '>'], ['tenuto', '_'], ['strong-accent', 'A'], ['fermata', '^'], ['trill-mark', 'T']]) if (nt.querySelector(sel)) fl += c;
          const ty = q(el, 'type'), whole = rest && (rest.getAttribute('measure') === 'yes' || !ty); if (whole) fl += 'F'; if (el.getAttribute('print-object') === 'no') fl += 'h'; const x = pend; pend = {}; const tm = kids(el, 'time-modification')[0]; if (tm) { x.n = +q(tm, 'actual-notes'); x.m = +q(tm, 'normal-notes'); }
          let bs = TYPES[ty], dots = kids(el, 'dot').length; if (!bs) { const g = splitTicks(dur)[0] || { base: 1, dots: 0 }; bs = whole ? 1 : g.base; dots = whole ? 0 : g.dots; }
          last = [t, dur, bs, dots, ns, fl, x]; if (!vs.has(vid)) vs.set(vid, []); vs.get(vid).push(last); t += dur; max = Math.max(max, t);
        }
      }
      m.l = Math.max(m.l, max); const nominal = barTicks(time); m.nom = nominal;
      const by = { 0: [], 1: [] }; for (const [id, evs] of [...vs].sort((a, b) => a[0] < b[0] ? -1 : 1)) by[id[0]].push(evs);
      for (const st of [0, 1]) { let L = by[st].filter(e => e.some(x => x[4])); if (!L.length && by[st].length) L = [by[st][0]]; if (L.length > 2) { warn.add('Some bars had more than two voices in a hand; the extra ones were left out.'); L = L.slice(0, 2); }
        if (L.length === 2) { const avg = e => mean(e.filter(x => x[4]).map(x => parsePitch(x[4].split('+')[0].replace(/[~/].*$/, '')).midi)); if (avg(L[0]) < avg(L[1]) - 3) L.reverse(); }
        L.forEach((evs, v) => { evs.sort((a, b) => a[0] - b[0]); const full = []; let c = 0; for (const e of evs) { if (e[0] > c + 2) full.push(...splitTicks(e[0] - c).map(s => { const r = [c, s.dur, s.base, s.dots, '', 'h']; c += s.dur; return r; })); if (e[0] < c - 2) continue; full.push(e); c = e[0] + e[1]; } m.v.push({ s: st, v, e: full }); }); }
    });
  });
  const staves = two ? [clef0[0] || 'treble', clef0[1] || 'bass'] : [clef0[0] || 'treble'];
  M.forEach((m, i) => { const nom = m.nom || 1920; if (!m.l) m.l = nom; if (i === 0 && m.l < nom - 2) m.o = nom - m.l; else if (m.l < nom - 2 && i < M.length - 1 && !m.re) m.l = nom; delete m.nom; for (let s = 0; s < staves.length; s++) if (!m.v.some(v => v.s === s)) m.v.push({ s, v: 0, e: [[0, m.l, 1, 0, '', 'F']] }); for (const v of m.v) for (const e of v.e) if (e[5] && e[5].includes('F')) e[1] = m.l; });
  const time = time0 || [4, 4], pt = pulse(time).ticks; tempo = tempo ? Math.round(tempo * 480 / pt) : 80;
  const title = q(doc, 'work > work-title') || q(doc, 'movement-title') || q(doc, 'credit > credit-words') || fallback || 'Imported piece';
  const comp = [...doc.querySelectorAll('identification > creator')].find(c => c.getAttribute('type') === 'composer');
  const piece = { id: 'x' + Date.now().toString(36), title: title.slice(0, 90), composer: comp ? comp.textContent.trim().slice(0, 90) : 'Imported', key: key0 || 0, minor, time, tempo: clamp(tempo, 20, 240), tempoText: word || '', staves, raw: M, imported: true };
  buildScore(piece); return { piece, notes: [...warn] };
}

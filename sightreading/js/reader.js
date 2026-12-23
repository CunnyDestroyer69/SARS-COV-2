/* The reader: shows a score, runs it (keep the beat / wait for me / listen), marks what was played. */
'use strict';
const ICON = {
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', star: '<path d="M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>', undo: '<path d="M8 6L4 10l4 4M4 10h10a5 5 0 010 10h-3"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>', stop: '<path d="M6 6h12v12H6z"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  today: '<path d="M5 3.5h14v17H5zM9 8v7M9 8l6-1.5V13"/><circle cx="7.6" cy="15" r="1.4"/><circle cx="13.6" cy="13.3" r="1.4"/>', learn: '<path d="M12 6c-2-1.6-5-2-8.5-2v14c3.500 0 6.500.4 8.500 2 2-1.600 5-2 8.500-2V4C17 4 14 4.400 12 6zM12 6v14"/>', drills: '<circle cx="12" cy="13" r="7.500"/><path d="M12 13V8.500M9.500 2.500h5M12 2.500v3M18 6.500l1.500-1.500"/>', read: '<path d="M2.500 6h19M2.500 10h19M2.500 14h19M2.500 18h19"/><circle cx="9" cy="14" r="2.300" fill="currentColor"/><path d="M11.300 14V4"/>', pieces: '<path d="M4 5v15M8 5v15M12 5v15M15.500 5.500l4 14"/>', reference: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/><path d="M12 3.500v5M12 15.500v5M3.500 12h5M15.500 12h5"/>', progress: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>', coach: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
let toastT; function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function dialog(title, html, mount) {
  const L = $('#layer'), was = document.activeElement; L.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h2>${esc(title)}</h2><button class="icon" data-x aria-label="Close">${icon('close')}</button></div>${html}</div>`;
  L.classList.add('on'); const close = () => { L.classList.remove('on'); L.innerHTML = ''; L.onclick = null; document.removeEventListener('keydown', esck); if (was && was.focus) was.focus(); }, esck = e => { if (e.key === 'Escape') close(); };
  L.onclick = e => { if (e.target === L || e.target.closest('[data-x]')) close(); }; document.addEventListener('keydown', esck); if (mount) mount(L.firstChild, close); $('[data-x]', L).focus(); return close;
}
const seg = (name, items, val) => `<div class="seg" role="group" data-seg="${name}">${items.map(([v, t]) => `<button data-v="${esc(v)}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;
function onSeg(root, name, f) { const g = $(`[data-seg="${name}"]`, root); if (g) g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); f(b.dataset.v); }); }
const INPUTS = { keys: ['On-screen keys', 'Tap the piano on the screen'], mic: ['Microphone', 'Play your own piano, the app listens'], midi: ['MIDI keyboard', 'A connected digital piano'], self: ['My own piano, no listening', 'You follow the score and rate yourself'] };

async function chooseInput(kind) {
  const set = Store.s.set;
  if (kind === 'mic') {
    try { await Input.startMic(); } catch (e) {
      const why = e && e.name === 'NotFoundError' ? 'This device has no microphone the page can use.' : 'The microphone is not available here. In the Claude app it is always off; open this page in Safari at claude.ai and allow the microphone when asked.';
      dialog('Microphone unavailable', `<p>${why}</p><p class="soft">Meanwhile you can still read with your own piano: choose “My own piano, no listening” and rate each run yourself.</p><div class="row"><button class="btn" data-self>Use my own piano without listening</button></div>`, (d, close) => { $('[data-self]', d).onclick = () => { close(); chooseInput('self'); }; }); return false;
    }
  } else Input.stopMic();
  if (kind === 'midi') { try { const n = await Input.startMidi(); toast(n ? 'MIDI keyboard connected' : 'Waiting for a MIDI keyboard. Plug it in now.'); } catch { toast('This browser does not allow MIDI here.'); return false; } }
  set.input = kind; Store.save(); document.dispatchEvent(new Event('input-changed')); return true;
}
function inputDialog() {
  const kinds = Object.keys(INPUTS).filter(k => k !== 'midi' || Input.midiPossible());
  dialog('What will you play on?', `<ul class="list">${kinds.map(k => `<li><button class="item" data-k="${k}"><span class="tick ${Store.s.set.input === k ? 'on' : ''}">${Store.s.set.input === k ? icon('check') : ''}</span><span><b style="color:var(--ink)">${INPUTS[k][0]}</b>${INPUTS[k][1]}</span></button></li>`).join('')}</ul><p class="soft sm">The microphone works best within about three feet of the piano in a quiet room. Sound is analyzed on this iPad and never recorded or sent anywhere.</p>`, (d, close) => { $$('[data-k]', d).forEach(b => { b.onclick = async () => { close(); await chooseInput(b.dataset.k); }; }); });
}
const noteKey = (score, staff, midi) => ((score.staves[staff] || 'treble')[0] === 'b' ? 'b' : 't') + midi;

class Reader {
  constructor(host, piece, o = {}) {
    this.host = host; this.piece = piece; this.o = o; const set = Store.s.set;
    this.mode = o.mode || (set.input === 'self' ? 'flow' : set.lastMode || 'flow'); this.hands = 'both'; this.key = piece.key || 0; this.tempo = (Store.s.pieces[piece.id] || {}).tempo || piece.tempo || 80; this.loop = null; this.start0 = 0; this.showKeys = null;
    this.ink = ((Store.s.pieces[piece.id] || {}).ink || []).slice();
    this.off = [Input.on(e => this.onInput(e))];
    const ic = () => { this.refreshDock(); this.sizePiano(); }; document.addEventListener('input-changed', ic); this.off.push(() => document.removeEventListener('input-changed', ic));
    this.render();
  }
  get set() { return Store.s.set; }
  build() { const src = this.piece.raw ? this.piece : transposeSource(this.piece, this.key); this.score = buildScore({ ...src, key: this.key, tempoText: this.piece.tempoText || '' }); this.score.tempo = this.tempo; if (this.score.staves.length < 2) this.hands = 'both'; }
  render() {
    this.build(); const p = this.piece, two = this.score.staves.length > 1;
    this.host.innerHTML = `<section class="stage">
      <div class="tools"><button class="icon" data-a="back" aria-label="Back">${icon('back')}</button>
        ${seg('mode', [['flow', 'Keep the beat'], ['wait', 'Wait for me'], ['listen', 'Listen']], this.mode)}
        ${two ? seg('hands', [['both', 'Both hands'], ['rh', 'Right'], ['lh', 'Left']], this.hands) : ''}
        <button class="chip" data-t="curtain"></button><button class="chip" data-t="names">Names</button><button class="chip" data-t="loop">Loop bars</button><button class="chip" data-t="pen">Pencil</button><button class="icon" data-a="undo" aria-label="Undo pencil mark" hidden>${icon('undo')}</button>
        <button class="icon" data-a="zo" aria-label="Smaller notes">${icon('minus')}</button><button class="icon" data-a="zi" aria-label="Larger notes">${icon('plus')}</button>
        <button class="icon" data-a="star" aria-label="Keep this piece" ${p.gen || p.ai ? '' : 'hidden'}>${icon('star')}</button><button class="icon" data-a="more" aria-label="More options">${icon('more')}</button></div>
      <div class="desk"><div class="sheet"><header><h1></h1><p class="by"></p><p class="tip" hidden></p></header><div class="music"></div></div></div>
      <div class="dock"><button class="chip" data-a="input"></button><div class="level" hidden><i></i></div><div class="beats" aria-hidden="true"></div><div class="msg" role="status"></div>
        <div class="step" role="group" aria-label="Tempo"><button data-a="slow" aria-label="Slower">−</button><output></output><button data-a="fast" aria-label="Faster">+</button></div>
        <button class="btn go" data-a="go"></button></div>
      <div class="piano"></div></section>`;
    const r = this.root = this.host.firstChild; $('header h1', r).textContent = p.title; $('header .by', r).textContent = [p.composer, p.arr ? (p.excerpt ? 'simplified excerpt' : 'simplified') : p.excerpt ? 'opening' : ''].filter(Boolean).join(', ');
    if (p.about) { const t = $('header .tip', r); t.hidden = false; t.textContent = p.about; }
    this.music = $('.music', r); this.desk = $('.desk', r); this.msg = $('.msg', r);
    this.piano = new Piano($('.piano', r), { labels: this.set.labels }); this.sizePiano();
    r.addEventListener('click', e => { const a = e.target.closest('[data-a]'), t = e.target.closest('[data-t]'); if (a) this.act(a.dataset.a); if (t) this.toggle(t.dataset.t); });
    onSeg(r, 'mode', v => { this.halt(); this.mode = v; if (v !== 'listen') this.set.lastMode = v; this.clear(); this.refreshDock(); });
    onSeg(r, 'hands', v => { this.halt(); this.hands = v; this.draw(); this.sizePiano(); this.refreshDock(); });
    this.bindPaper(); this.refreshTools(); this.refreshDock(true);
    this.ro = new ResizeObserver(() => { const w = this.music.clientWidth; if (w && Math.abs(w - (this.lastW || 0)) > 3) { this.lastW = w; if (this.run) this.halt(); this.draw(); } }); this.ro.observe(this.music);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (this.eng && !this.run && !this.dead) this.draw(); });
  }
  sp() { return clamp(this.music.clientWidth / 104, 7.4, 11.4) * this.set.zoom; }
  draw() {
    if (!this.music.clientWidth) return; this.lastW = this.music.clientWidth;
    this.eng = (this.set.zoom === 1 ? engraveFit : engrave)(this.music, this.score, { width: this.music.clientWidth, sp: this.sp(), names: this.set.names, bpm: this.tempo, hands: this.hands, label: this.piece.title });
    this.drawInk(); this.drawLoop();
  }
  sizePiano() {
    const show = this.showKeys ?? (this.set.input === 'keys' || this.mode === 'listen'); $('.piano', this.root).hidden = !show;
    let [lo, hi] = scoreRange(this.score, this.hands); lo -= 2; hi += 2; while ((hi - lo) * 7 / 12 < 13) { hi++; if ((hi - lo) * 7 / 12 < 13) lo--; } this.piano.setRange(lo, hi);
  }
  range() { return this.loop ? { from: this.loop[0], to: this.loop[1] } : { from: 0, to: this.score.measures.length - 1 }; }

  /* ---- controls ---- */
  act(a) {
    if (a === 'back') { this.halt(); this.o.back ? this.o.back() : history.back(); }
    else if (a === 'go') { if (this.run) this.finish(true); else this.begin(); }
    else if (a === 'slow' || a === 'fast') this.setTempo(this.tempo + (a === 'fast' ? 1 : -1) * (this.tempo >= 80 ? 4 : 2));
    else if (a === 'zi' || a === 'zo') { this.halt(); this.set.zoom = clamp(+(this.set.zoom * (a === 'zi' ? 1.12 : 1 / 1.12)).toFixed(3), .6, 2.2); Store.save(); this.draw(); }
    else if (a === 'input') inputDialog(); else if (a === 'more') this.more(); else if (a === 'check') this.scanFacts();
    else if (a === 'undo') { this.ink.pop(); this.saveInk(); this.drawInk(); this.refreshTools(); }
    else if (a === 'star') { const id = this.piece.id, m = Store.s.mine; if (m[id]) { delete m[id]; (Store.s.gone ||= []).push(id); toast('Removed from your pieces'); } else { m[id] = { ...this.piece, saved: Date.now(), composer: (this.piece.composer || '').replace(', written just now', '') }; Store.s.gone = (Store.s.gone || []).filter(x => x !== id); toast('Kept in your pieces'); } Store.save(); this.refreshTools(); }
  }
  toggle(t) {
    const s = this.set;
    if (t === 'curtain') { s.curtain = (s.curtain + 1) % 4; toast(['Curtain off', 'Curtain hides each note as you reach it', 'Curtain hides one beat ahead', 'Curtain hides each bar as it starts'][s.curtain]); this.updateCurtain(); }
    if (t === 'names') { this.halt(); s.names = !s.names; this.draw(); }
    if (t === 'loop') { this.halt(); if (this.loop) { this.loop = null; this.looping = 0; } else if (this.looping) this.looping = 0; else { this.looping = 1; this.say('Tap the first bar to loop, then the last.'); } this.drawLoop(); this.clear(); }
    if (t === 'pen') { this.pen = !this.pen; this.music.classList.toggle('pen', this.pen); if (this.pen) this.say('Draw on the page. An Apple Pencil can draw any time, without this button.'); }
    Store.save(); this.refreshTools();
  }
  refreshTools() {
    const s = this.set, q = t => $(`[data-t="${t}"]`, this.root), on = (t, v) => q(t).setAttribute('aria-pressed', !!v);
    q('curtain').textContent = ['Curtain', 'Curtain: now', 'Curtain: ahead', 'Curtain: bar'][s.curtain]; on('curtain', s.curtain); on('names', s.names); on('loop', this.loop || this.looping); on('pen', this.pen);
    q('loop').textContent = this.loop ? (this.loop[0] === this.loop[1] ? `Bar ${this.barNo(this.loop[0])}` : `Bars ${this.barNo(this.loop[0])}–${this.barNo(this.loop[1])}`) : 'Loop bars';
    $('[data-a="undo"]', this.root).hidden = !this.ink.length; const st = $('[data-a="star"] svg', this.root); if (st) st.style.fill = Store.s.mine[this.piece.id] ? 'currentColor' : 'none';
  }
  barNo(i) { return i + (this.score.measures[0].off ? 0 : 1); }
  refreshDock(first) {
    if (this.dead) return; const s = this.set, go = $('[data-a="go"]', this.root); $('[data-a="input"]', this.root).textContent = INPUTS[s.input][0].replace(', no listening', '');
    go.innerHTML = this.run ? icon('stop') + 'Stop' : icon('play') + (this.mode === 'listen' ? 'Play' : 'Start');
    $('.dock output', this.root).textContent = `${pulse(this.score.time).ticks === 720 ? '♩.' : pulse(this.score.time).ticks === 240 ? '♪' : pulse(this.score.time).ticks === 960 ? 'half' : '♩'} = ${this.tempo}`;
    const p = pulse(this.score.time); $('.beats', this.root).innerHTML = '<i></i>'.repeat(p.n > 6 ? 0 : p.n); $('.level', this.root).hidden = s.input !== 'mic';
    if (this.run) return;
    if (this.mode === 'listen') this.say('Hear it played, and follow with your eyes.');
    else if (this.mode === 'wait') this.say(s.input === 'self' ? 'Waiting needs to hear you: pick the microphone or the on-screen keys.' : 'The score waits until each note is right.');
    else if (this.piece.gen && this.set.scan && first) this.msg.innerHTML = 'Scan first: key, meter, starting notes, hardest bar. <button class="chip" data-a="check" style="margin-left:8px;color:#fff">Check my scan</button>';
    else this.say('One bar of clicks, then keep going whatever happens.');
  }
  say(t) { this.msg.textContent = t; }
  scanFacts() {
    const s = this.score, first = st => { const g = timeline(s).find(g => g.notes.some(n => n.staff === st)); return g ? g.notes.filter(n => n.staff === st).map(n => pitchName(n.n, 1)).join(' ') : null; };
    const busy = s.measures.map((m, i) => [m.voices.flatMap(v => v.evs).filter(e => !e.rest).reduce((a, e) => a + 1 + (e.base >= 16 ? .5 : 0) + e.notes.filter(n => n.alter !== keyAlter(s.key, n.step)).length, 0), i]).sort((a, b) => b[0] - a[0])[0][1];
    const names = s.staves.length > 1 ? ['Right', 'Left'] : [s.staves[0] === 'bass' ? 'Left' : 'Right']; const st = names.map((n, i) => first(i) && `${n} hand starts on ${first(i)}`).filter(Boolean).map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x).join(', ');
    this.say(`${keyName(s.key, s.minor)}, ${s.time.join('/')}. ${st}. Busiest bar: ${this.barNo(busy)}.`);
  }
  setTempo(v) { this.tempo = clamp(Math.round(v), 20, 240); this.score.tempo = this.tempo; if (this.run && this.run.tr) this.run.tr.setTempo(this.tempo); $('.dock output', this.root).textContent = $('.dock output', this.root).textContent.replace(/\d+$/, this.tempo); if (!this.piece.gen) { (Store.s.pieces[this.piece.id] ||= {}).tempo = this.tempo; Store.save(); } if (!this.run) this.draw(); }
  more() {
    const s = this.set, sw = (k, t, d) => `<div class="sw"><span><b>${t}</b><br><span class="soft sm">${d}</span></span><button role="switch" aria-checked="${!!s[k]}" aria-label="${t}" data-sw="${k}"></button></div>`;
    dialog('Reading options', `<div>${sw('clickOn', 'Metronome click', 'The count-in always clicks')}${sw('sub', 'Click the subdivision', 'A quiet click between beats')}${sw('backing', 'Play the other hand for me', 'When you practice one hand on the on-screen keys')}</div>
      <div class="sw"><b>Size of the notes</b><div class="row"><button class="btn alt" data-z="zo">Smaller</button><button class="btn alt" data-z="zi">Larger</button></div></div>
      <label class="f">Playhead ${seg('playhead', [['line', 'Moving line'], ['bar', 'Current bar'], ['off', 'None']], s.playhead)}</label>
      <label class="f">Piano on screen ${seg('kbd', [['auto', 'When needed'], ['1', 'Always'], ['0', 'Never']], this.showKeys === null ? 'auto' : +this.showKeys)}</label>
      ${this.piece.raw ? '' : `<label class="f" for="tkey">Key<select id="tkey">${Array.from({ length: 13 }, (_, i) => i - 6).map(k => `<option value="${k}" ${k === this.key ? 'selected' : ''}>${keyName(k, this.score.minor)}${k === (this.piece.key || 0) ? ' (as written)' : ''}</option>`).join('')}</select></label>`}
      ${this.ink.length ? '<button class="btn alt" data-wipe>Erase all pencil marks</button>' : ''}`, (d, close) => {
      $$('[data-sw]', d).forEach(b => { b.onclick = () => { const k = b.dataset.sw; s[k] = !s[k]; b.setAttribute('aria-checked', s[k]); Store.save(); }; });
      $$('[data-z]', d).forEach(b => { b.onclick = () => this.act(b.dataset.z); }); onSeg(d, 'playhead', v => { s.playhead = v; Store.save(); }); onSeg(d, 'kbd', v => { this.showKeys = v === 'auto' ? null : v === '1'; this.sizePiano(); });
      const k = $('#tkey', d); if (k) k.onchange = () => { this.halt(); this.key = +k.value; this.build(); this.draw(); this.sizePiano(); };
      const w = $('[data-wipe]', d); if (w) w.onclick = () => { this.ink = []; this.saveInk(); this.drawInk(); this.refreshTools(); close(); };
    });
  }

  /* ---- paper: tapping notes, choosing loop bars, pencil ---- */
  bindPaper() {
    let st = null; const at = e => { const r = this.eng.svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    this.music.addEventListener('pointerdown', e => { if (!this.eng) return; const [x, y] = at(e); st = { x, y, id: e.pointerId, draw: e.pointerType === 'pen' || this.pen }; if (st.draw) { e.preventDefault(); this.music.setPointerCapture(e.pointerId); const h = this.eng.hit(x, y); const bar = h.sys.bars.find(b => b.i === h.bar); st.bar = h.bar; st.ox = bar.x; st.oy = h.sys.y; st.pts = []; st.el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); st.el.setAttribute('class', 'ink'); this.eng.over.after(st.el); this.addPt(st, x, y); } });
    this.music.addEventListener('pointermove', e => { if (st && st.draw && e.pointerId === st.id) { for (const c of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) this.addPt(st, ...at(c)); } });
    this.music.addEventListener('pointerup', e => {
      if (!st || e.pointerId !== st.id) return; const s = st; st = null; const [x, y] = at(e);
      if (s.draw) { if (s.pts.length > 4) { this.ink.push({ b: s.bar, p: s.pts }); this.saveInk(); this.refreshTools(); } this.drawInk(); if (s.pts.length > 4) return; }
      if (Math.hypot(x - s.x, y - s.y) > 10) return; this.tap(x, y);
    });
    this.music.addEventListener('pointercancel', () => { st = null; });
    this.music.addEventListener('touchstart', e => { if (this.pen || [...e.touches].some(t => t.touchType === 'stylus')) e.preventDefault(); }, { passive: false });
  }
  addPt(s, x, y) { const k = this.eng.k; s.pts.push(+(x / k - s.ox).toFixed(1), +(y / k - s.oy).toFixed(1)); s.el.setAttribute('d', this.inkPath(s.pts, s.ox, s.oy)); }
  inkPath(p, ox, oy) { let d = `M${p[0] + ox} ${p[1] + oy}`; for (let i = 2; i < p.length; i += 2) d += `L${(p[i] + ox).toFixed(1)} ${(p[i + 1] + oy).toFixed(1)}`; return d; }
  drawInk() { $$('.ink', this.eng.svg).forEach(e => e.remove()); let h = ''; for (const s of this.ink) { const sys = this.eng.systems.find(q => q.bars.some(b => b.i === s.b)); if (!sys) continue; const b = sys.bars.find(b => b.i === s.b); h += `<path class="ink" d="${this.inkPath(s.p, b.x, sys.y)}"/>`; } if (h) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'inkg'); g.innerHTML = h; $$('.inkg', this.eng.svg).forEach(e => e.remove()); this.eng.over.after(g); } }
  saveInk() { if (this.piece.gen && !Store.s.mine[this.piece.id]) return; (Store.s.pieces[this.piece.id] ||= {}).ink = this.ink.slice(-120); Store.save(); }
  tap(x, y) {
    if (this.run) return; const h = this.eng.hit(x, y);
    if (this.looping === 1) { this.loop = [h.bar, h.bar]; this.looping = 2; this.drawLoop(); this.refreshTools(); this.say('Now tap the last bar of the loop.'); return; }
    if (this.looping === 2) { this.loop = [Math.min(this.loop[0], h.bar), Math.max(this.loop[0], h.bar)]; this.looping = 0; this.drawLoop(); this.refreshTools(); this.refreshDock(); return; }
    if (h.note) { Sound.unlock(); Sound.play([h.note.note.midi], { dur: 1 }); this.eng.mark(h.note.note, 'now'); setTimeout(() => this.eng.mark(h.note.note, null), 900); this.piano.flash(h.note.note.midi, 'lit', 900); this.bubble(h.note, pitchName(h.note.note, 1)); }
  }
  bubble(g, text, ms = 1500) { $$('.bub', this.music).forEach(b => b.remove()); const b = document.createElement('div'); b.className = 'bub'; b.textContent = text; b.style.left = g.x * this.eng.k + 'px'; b.style.top = g.y * this.eng.k + 'px'; this.music.append(b); setTimeout(() => b.remove(), ms); }
  drawLoop() { if (!this.eng) return; let h = ''; if (this.loop) for (const s of this.eng.systems) for (const b of s.bars) if (b.i >= this.loop[0] && b.i <= this.loop[1]) h += `<rect class="loop" x="${b.x}" y="${s.y - 14}" width="${b.w}" height="${s.bottom - s.y + 28}"/>`; this.eng.under.innerHTML = h; }

  /* ---- running ---- */
  clear() { if (this.eng) { this.eng.clearMarks(); this.eng.over.innerHTML = ''; } const r = $('.result', this.root); if (r) { r.remove(); this.sizePiano(); } }
  async begin() {
    Sound.unlock(); const s = this.set;
    if (s.input === 'mic' && !Input.mic && this.mode !== 'listen') { if (!await chooseInput('mic')) return; }
    if (s.input === 'midi' && !Input.midi) await chooseInput('midi');
    if (s.input === 'self' && this.mode === 'wait') { inputDialog(); return; }
    this.looping = 0; this.clear(); this.sizePiano(); const { from, to } = this.range(); const groups = timeline(this.score, { hands: this.hands, from, to });
    if (!groups.length) { toast('Nothing to play in these bars for this hand.'); return; }
    this.piano.quiet = false; this.heads = groups; this.lastSys = -1;
    const run = this.run = { mode: this.mode, groups, gi: 0, extra: 0, wrong: [], began: Date.now() };
    if (this.mode === 'wait') { run.t = performance.now(); run.times = []; run.expect = groups.flatMap(g => g.notes.map(n => ({ ...n, tick: g.tick, m: g.m }))); this.needNext(); }
    else {
      run.expect = this.mode === 'flow' ? groups.flatMap(g => g.notes.map(n => ({ ...n, tick: g.tick, m: g.m, hit: null }))) : [];
      const back = this.mode === 'listen' ? this.hands : s.backing && this.hands !== 'both' && s.input !== 'mic' ? (this.hands === 'rh' ? 'lh' : 'rh') : 'none';
      const tr = run.tr = new Transport(this.score, { tempo: this.tempo, from, to, play: back, click: this.mode === 'listen' ? null : s.clickOn, countIn: this.mode === 'listen' ? 0 : 1, sub: s.sub, loop: !!this.loop && this.mode === 'listen' });
      if (this.mode === 'listen') Input.deafen(1e6); else Input.deaf = 0;
      const p = pulse(this.score.time); tr.onbeat = c => { $$('.beats i', this.root).forEach((b, i) => b.classList.toggle('on', i === c.beat)); if (c.count) this.countNum(p.n - c.beat <= 0 ? '' : c.beat + 1); else this.countNum(''); };
      tr.onend = () => this.finish(); tr.onloop = () => { run.gi = 0; this.eng.clearMarks(); }; run.lag = s.offset / 1000 + (s.input === 'mic' ? .02 : 0); tr.start();
      this.say(this.mode === 'listen' ? 'Listening…' : 'Eyes ahead. Keep going past mistakes.');
    }
    this.refreshDock(); if (this.mode === 'wait') this.say('Play the notes on the blue band.');
    const loop = () => { if (!this.run || this.dead) return; this.frame(); this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop);
  }
  countNum(n) { let c = $('.count', this.root); if (n === '') { if (c) c.remove(); return; } if (!c) { c = document.createElement('div'); c.className = 'count'; $('.sheet', this.root).append(c); } c.textContent = n; }
  frame() {
    const run = this.run; if (Input.mic) $('.level i', this.root).style.width = clamp(Math.sqrt(Input.mic.tracker.level) * 220, 0, 100) + '%';
    let tick;
    if (run.mode === 'wait') tick = run.groups[Math.min(run.gi, run.groups.length - 1)].tick;
    else {
      tick = run.tr.tick(); const secTick = 1 / run.tr.k;
      while (run.gi < run.groups.length && run.groups[run.gi].tick <= tick) { const g = run.groups[run.gi++]; if (run.mode === 'listen') for (const n of g.notes) { this.eng.mark(n.n, 'now'); const d = n.dur * run.tr.k * 1000; this.piano.flash(n.midi, 'lit', Math.max(120, d - 40)); setTimeout(() => this.run === run && this.eng.mark(n.n, null), d); } }
      if (run.mode === 'flow') { if (this.set.input !== 'self') { const W = this.win() * secTick; for (const x of run.expect) if (!x.hit && !x.miss && x.tick + W < tick) { x.miss = true; this.eng.mark(x.n, 'bad'); } if (Input.mic) { const near = run.expect.filter(x => !x.hit && !x.miss && x.tick - tick < W * 1.2).map(x => x.midi); Input.expect(near); } } }
    }
    this.cursor(tick, run.mode === 'wait'); run.tick = tick;
  }
  win() { return clamp(this.beatSec() * .4, .13, .3); }
  beatSec() { return 60 / this.tempo; }
  cursor(tick, still) {
    const e = this.eng, t0 = this.score.measures[this.range().from].start, a = e.at(Math.max(tick, t0)); if (!a) return; const s = this.set;
    if (a.sys.i !== this.lastSys) { this.lastSys = a.sys.i; const k = e.k, top = this.music.offsetTop + $('.sheet', this.root).offsetTop + a.sys.y * k, H = this.desk.clientHeight, sh = (a.sys.bottom - a.sys.y) * k; if (e.systems.length > 1 || top + sh > this.desk.scrollTop + H) this.desk.scrollTo({ top: Math.max(0, top - Math.max(30, (H - sh * 2.4) / 3)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    let h = this.curtainSvg(tick, a);
    if (still) h += `<rect class="ph" x="${a.stop.x - 12}" y="${a.sys.y - 16}" width="24" height="${a.sys.bottom - a.sys.y + 32}" rx="6"/>`;
    else if (s.playhead === 'line') h += `<rect class="pl" x="${(a.x - 1.1).toFixed(1)}" y="${a.sys.y - 14}" width="2.2" height="${a.sys.bottom - a.sys.y + 28}" rx="1"/>`;
    else if (s.playhead === 'bar') { const b = a.sys.bars.find(b => b.i === a.m); h += `<rect class="cur2" x="${b.x}" y="${a.sys.y - 14}" width="${b.w}" height="${a.sys.bottom - a.sys.y + 28}"/>`; }
    e.over.innerHTML = h;
  }
  updateCurtain() { if (this.eng && !this.run) this.eng.over.innerHTML = ''; }
  curtainSvg(tick, a) {
    const c = this.set.curtain, e = this.eng; if (!c || this.mode === 'listen') return ''; const p = pulse(this.score.time).ticks; let to = tick, x, sys = a.sys;
    if (tick < this.score.measures[this.range().from].start) return '';
    if (c === 3) { const b = sys.bars.find(b => b.i === a.m); x = b.x + b.w - 3; } else { if (c === 2) to = Math.min(tick + p, this.score.len); const q = e.at(to); sys = q.sys; x = q.x + (c === 1 && this.run.mode === 'wait' ? -9 : 9); }
    let h = ''; for (const s of e.systems) { if (s.i > sys.i) break; const end = s.i === sys.i ? x : s.xEnd - 3; if (end > s.xStart) h += `<rect class="cur" x="${s.xStart}" y="${s.y - 34}" width="${(end - s.xStart).toFixed(1)}" height="${s.bottom - s.y + 68}"/>`; } return h;
  }
  onInput(e) {
    if (this.dead) return; Store.touch(); const run = this.run; if (!run) { if (e.on && e.src !== 'keys') { this.piano.flash(e.midi, 'lit', 300); } return; } if (!e.on || run.mode === 'listen' || this.set.input === 'self') return;
    if (e.src === 'midi' && !this.set.midiSilent) { /* the instrument makes its own sound */ }
    if (run.mode === 'wait') return this.waitNote(e);
    const tr = run.tr, tick = (e.t - Sound.outLag() - run.lag - tr.base) / tr.k, W = this.win() / tr.k; let best = null;
    // how far from its written place did this land, even when outside the window? A steady gap is the equipment, not the player
    const nearest = run.expect.filter(x => x.midi === e.midi).reduce((a, x) => a === null || Math.abs(x.tick - tick) < Math.abs(a) ? tick - x.tick : a, null); if (nearest !== null && Math.abs(nearest * tr.k) < .6) (run.gaps ||= []).push(nearest * tr.k);
    for (const x of run.expect) if (x.midi === e.midi && !x.hit && !x.miss) { const d = Math.abs(x.tick - tick); if (d <= W && (!best || d < Math.abs(best.tick - tick))) best = x; }
    if (best) { best.delta = (tick - best.tick) * tr.k; best.hit = true; const ok = Math.abs(best.delta) <= this.tight(); this.eng.mark(best.n, ok ? 'ok' : 'late'); (best.twins || []).forEach(t => this.eng.mark(t, ok ? 'ok' : 'late')); this.piano.flash(e.midi, 'ok', 260); return; }
    if (e.src === 'mic') return; if (tick < run.expect[0].tick - W) return;
    this.piano.flash(e.midi, 'bad', 320); run.extra++; const near = run.expect.filter(x => !x.hit && Math.abs(x.tick - tick) < W).sort((a, b) => Math.abs(a.tick - tick) - Math.abs(b.tick - tick))[0]; run.wrong.push({ m: near ? near.m : this.eng.at(tick).m, got: e.midi, want: near && near.n });
  }
  tight() { return clamp(this.beatSec() * .17, .075, .12); }
  /* wait mode */
  needNext() {
    const run = this.run, g = run.groups[run.gi]; clearTimeout(run.hint); if (!g) { this.finish(); return; }
    run.need = new Map(g.notes.map(n => [n.midi, n])); run.miss = 0; run.t = performance.now(); Input.expect([...run.need.keys()], true); this.piano.focus([...run.need.keys()]); this.piano.mark([]);
    if (run.skipping) { run.skipping = false; this.say('Play the notes on the blue band.'); }
    run.hint = setTimeout(() => { if (this.run !== run || !run.need) return; if (Input.mic && this.set.input === 'mic') { run.skipping = true; this.msg.innerHTML = 'Not heard yet. <button class="skip">Skip it</button>'; $('.skip', this.msg).onclick = () => { if (this.run !== run) return; Store.touch(); run.miss++; run.need.clear(); this.advance(); }; } this.piano.mark([...run.need.keys()]); const n = [...run.need.values()][0]; if (n && n.n._g) this.bubble(n.n._g, g.notes.filter(x => run.need.has(x.midi)).map(x => pitchName(x.n, 1)).join('  '), 2600); }, 5200);
  }
  waitNote(e) {
    const run = this.run, n = run.need && run.need.get(e.midi);
    if (!n) { if (e.src === 'mic' && !e.want) { const near = [...(run.need || [])].some(([m]) => Math.abs(m - e.midi) <= 2); if (!near) return; if (!e.sure) { const gi = run.gi; setTimeout(() => { if (this.run === run && run.gi === gi && run.need) this.waitNote({ ...e, sure: true }); }, 190); return; } } if (e.want) return; this.piano.flash(e.midi, 'bad', 320); run.extra++; run.miss++; run.wrong.push({ m: run.groups[run.gi].m, got: e.midi, want: [...run.need.values()][0].n }); if (run.miss === 3) this.piano.mark([...run.need.keys()]); return; }
    run.need.delete(e.midi); this.piano.flash(e.midi, 'ok', 260); this.eng.mark(n.n, 'ok'); (n.twins || []).forEach(t => this.eng.mark(t, 'ok'));
    if (e.src === 'mic' && run.need.size === 1 && run.groups[run.gi].notes.length > 2) { const gi = run.gi; setTimeout(() => { if (this.run === run && run.gi === gi && run.need.size === 1) { const [m, x] = [...run.need][0]; run.need.delete(m); this.eng.mark(x.n, 'ok'); this.advance(); } }, 450); }
    if (!run.need.size) this.advance();
  }
  advance() { const run = this.run, g = run.groups[run.gi], ms = performance.now() - run.t, clean = !run.miss; run.times.push({ ms, m: g.m, clean, g }); for (const n of g.notes) { Store.note(noteKey(this.score, n.staff, n.midi), clean, g.notes.length === 1 ? ms : 0); const x = run.expect.find(x => x.n === n.n); if (x) { x.hit = clean; x.done = true; } if (!clean) this.eng.mark(n.n, 'late'); } run.gi++; this.needNext(); }

  halt() { if (!this.run) return; const r = this.run; this.run = null; if (r.tr) r.tr.stop(); clearTimeout(r.hint); cancelAnimationFrame(this.raf); Input.expect([]); Input.deaf = 0; this.countNum(''); this.piano.mark([]); if (this.eng) this.eng.over.innerHTML = ''; $$('.beats i', this.root).forEach(b => b.classList.remove('on')); this.refreshDock(); }
  finish(early) {
    const run = this.run; if (!run) return; const tick = run.tick ?? 0; this.halt(); if (early && run.mode !== 'wait' && run.tr) Sound.stopAll();
    if (run.mode === 'listen') { this.eng.clearMarks(); return; }
    const done = run.mode === 'wait' ? run.expect.filter(x => x.done) : run.expect.filter(x => !early || x.tick < tick); if (done.length < 3 && early) { this.clear(); return; }
    Store.touch();
    if (this.set.input === 'self' && run.mode === 'flow') return this.selfRate();
    const total = done.length, hit = done.filter(x => x.hit).length, notes = Math.round(clamp((hit - run.extra * .35) / total, 0, 1) * 100); let time = null, avg = 0;
    let shift = 0; if (run.mode === 'flow' && run.gaps && run.gaps.length > 5) { const g = median(run.gaps), spread = median(run.gaps.map(x => Math.abs(x - g))); if (Math.abs(g) > .045 && spread < .035 && spread < Math.abs(g) * .5) shift = Math.round(g * 1000); }
    const off = !!shift && hit < total * .6;
    if (run.mode === 'flow') { const ds = done.filter(x => x.hit).map(x => x.delta); time = ds.length ? Math.round(ds.filter(d => Math.abs(d) <= this.tight()).length / ds.length * 100) : 0; avg = Math.round(median(ds) * 1000); if (!off) for (const x of done) Store.note(noteKey(this.score, x.staff, x.midi), !!x.hit, 0); }
    else { const beats = run.times.map((t, i) => { const nx = run.groups[i + 1]; return t.ms; }); const base = median(beats); time = Math.round(beats.filter(b => b < Math.max(base * 2.2, 900)).length / beats.length * 100); }
    const score = Math.round(run.mode === 'flow' ? notes * .72 + time * .28 : notes * .75 + time * .25);
    // the bars that need work
    const bad = {}; for (const x of done) if (!x.hit) (bad[x.m] ||= []).push(x); if (run.mode === 'wait') { const base = median(run.times.map(t => t.ms)); for (const t of run.times) if (t.ms > Math.max(base * 3, 2500)) (bad[t.m] ||= []); }
    const worst = Object.entries(bad).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
    const lines = worst.map(([m, xs]) => `Bar ${this.barNo(+m)}: ${xs.length ? (run.mode === 'flow' ? 'missed ' : 'slipped on ') + [...new Set(xs.map(x => pitchName(x.n, 1)))].slice(0, 4).join(', ') : 'a long pause'}${xs.length && this.score.staves.length > 1 ? xs.every(x => x.staff) ? ' (left hand)' : xs.every(x => !x.staff) ? ' (right hand)' : '' : ''}`);
    if (off) { lines.length = 0; lines.push(`Every note arrived about ${Math.abs(shift)} ms ${shift > 0 ? 'late' : 'early'}. A gap that steady is usually the sound equipment, not you.`, 'Correct for it, then read this again. This run was not counted.'); }
    else if (run.mode === 'flow' && Math.abs(avg) > 45) lines.push(`You play about ${Math.abs(avg)} ms ${avg > 0 ? 'behind' : 'ahead of'} the beat.`); if (run.extra) lines.push(`${run.extra} extra ${run.extra === 1 ? 'note' : 'notes'}.`);
    this.report({ score, notes, time, lines, worst: worst.length && !off ? +worst[0][0] : null, early, mode: run.mode, shift, off, whole: !this.loop && !early && !off });
  }
  selfRate() {
    this.panel(`<div><h2 style="font-size:26px">How did that go?</h2><p class="soft">Be honest; it sets the next piece.</p></div><div class="row"><button class="btn" data-r="96">Clean</button><button class="btn alt" data-r="86">A few slips</button><button class="btn alt" data-r="68">Rough, but kept going</button><button class="btn alt" data-r="40">Fell apart</button></div><span></span>`, d => { $$('[data-r]', d).forEach(b => { b.onclick = () => { const v = +b.dataset.r; this.report({ score: v, lines: [], self: b.textContent, whole: !this.loop, mode: 'flow' }); }; }); });
  }
  panel(html, mount) { const old = $('.result', this.root); if (old) old.remove(); const d = document.createElement('div'); d.className = 'result'; d.innerHTML = html; $('.piano', this.root).hidden = true; $('.piano', this.root).before(d); mount(d); }
  report(r) {
    const p = this.piece, lv = p.level || 0; let delta = 0;
    if (r.whole && lv) { if (this.hands === 'both' && (!this.set.names)) delta = Store.grade(lv, r.score); }
    if (r.whole) { if (!p.gen) { const s = Store.s.pieces[p.id] ||= {}; s.plays = (s.plays || 0) + 1; if (this.hands === 'both') s.best = Math.max(s.best || 0, r.score); s.last = Date.now(); } Store.add('read', { s: r.score, l: lv, v: Store.s.level || undefined, id: p.gen ? undefined : p.id, m: r.mode }); } else Store.save();
    const word = r.off ? 'The timing needs a correction' : r.score >= 95 ? 'Clean reading' : r.score >= 85 ? 'Solid' : r.score >= 70 ? 'Getting there' : 'Slow it down and go again';
    this.panel(`<div class="figs">${r.self ? `<div><b>${esc(r.self)}</b><span>your rating</span></div>` : `<div><b>${r.notes}%</b><span>right notes</span></div><div><b>${r.time}%</b><span>${r.mode === 'flow' ? 'on the beat' : 'without pausing'}</span></div>`}</div>
      <div class="notes"><b>${word}.</b> ${delta ? `<span class="soft">Reading level ${Store.s.level.toFixed(1)}${Math.abs(delta) >= .01 ? `, ${delta > 0 ? 'up' : 'down'} ${Math.abs(delta).toFixed(2)}` : ''}</span>` : ''}${r.lines.length ? `<ul>${r.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}</div>
      <div class="row">${r.worst !== null && r.worst !== undefined && this.set.input !== 'self' ? `<button class="btn alt" data-b="fix">Work on bar ${this.barNo(r.worst)}</button>` : ''}${r.shift ? '<button class="btn alt" data-b="lag">Correct for this delay</button>' : ''}<button class="btn alt" data-b="again">Once more</button>${this.o.next ? `<button class="btn blue" data-b="next">${this.o.nextLabel || 'New piece'}</button>` : ''}</div>`, d => {
      const on = (k, f) => { const b = $(`[data-b="${k}"]`, d); if (b) b.onclick = f; };
      on('again', () => { this.clear(); this.begin(); }); on('next', () => this.o.next(r)); on('lag', () => { this.set.offset = clamp(Math.round(this.set.offset + r.shift), -400, 600); Store.save(); $('[data-b="lag"]', d).remove(); toast('Timing corrected. The next run is measured from there.'); }); on('fix', () => { this.clear(); this.loop = [r.worst, r.worst]; this.mode = 'wait'; $$('[data-seg="mode"] button', this.root).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === 'wait')); this.drawLoop(); this.refreshTools(); this.begin(); });
    });
    if (this.o.onDone) this.o.onDone(r);
  }
  key_(e) { if (e.key === ' ') { e.preventDefault(); this.act('go'); } else if (e.key === 'ArrowUp') { e.preventDefault(); this.act('fast'); } else if (e.key === 'ArrowDown') { e.preventDefault(); this.act('slow'); } }
  destroy() { this.halt(); this.dead = true; this.off.forEach(f => f()); this.ro.disconnect(); this.piano.destroy(); }
}

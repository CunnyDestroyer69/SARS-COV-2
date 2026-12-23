/* Sound: a sampled concert grand (Salamander Grand Piano by Alexander Holm, CC BY 3.0),
   the metronome, and the transport that keeps score, clicks and playhead on one clock. */
'use strict';
const SAMPLE_NOTES = [];
for (let o = 0; o <= 8; o++) for (const [n, s] of [['c', 0], ['ds', 3], ['fs', 6], ['a', 9]]) { const m = 12 + o * 12 + s; if (m >= 21 && m <= 108) SAMPLE_NOTES.push([m, n + o]); }

const Sound = {
  ctx: null, bufs: new Map(), loaded: 0, total: SAMPLE_NOTES.length, voices: new Set(), volume: .9, clickVolume: .6, muted: false,
  init() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    const c = this.ctx = new AC({ latencyHint: 'interactive' });
    this.setSession('playback');
    this.master = c.createGain(); this.master.gain.value = this.volume;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 5; lim.attack.value = .004; lim.release.value = .18;
    const room = c.createConvolver(), wet = c.createGain(); wet.gain.value = .13; room.buffer = this.impulse(1.5);
    this.master.connect(lim); this.master.connect(room); room.connect(wet); wet.connect(lim); lim.connect(c.destination);
    this.clicks = c.createGain(); this.clicks.gain.value = this.clickVolume; this.clicks.connect(c.destination);
    this.load();
    return c;
  },
  /** iPads silence web audio with the mute switch unless the page says it is playing media */
  setSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { } },
  unlock() { const c = this.init(); if (c && c.state !== 'running') c.resume().catch(() => { }); return c; },
  now() { return this.ctx ? this.ctx.currentTime : 0; },
  /** audio-clock time of a DOM event */
  at(ev) { const lag = ev && ev.timeStamp ? clamp((performance.now() - ev.timeStamp) / 1000, 0, .25) : 0; return this.now() - lag; },
  outLag() { const c = this.ctx; return c ? (c.outputLatency || c.baseLatency || .012) : 0; },
  impulse(sec) {
    const c = this.ctx, n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const x = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); lp += (x - lp) * .35; d[i] = lp; } }
    return b;
  },
  async load() {
    const order = SAMPLE_NOTES.slice().sort((a, b) => Math.abs(a[0] - 62) - Math.abs(b[0] - 62));
    const one = async ([m, name]) => {
      try {
        const r = await fetch('audio/' + name + '.mp3'); if (!r.ok) throw 0;
        const raw = await r.arrayBuffer();
        const buf = await new Promise((ok, no) => { const p = this.ctx.decodeAudioData(raw, ok, no); if (p && p.catch) p.catch(no); });
        const d = buf.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .004) i++;
        this.bufs.set(m, { buf, off: Math.max(0, i / buf.sampleRate - .002) });
      } catch { /* the built-in tone covers for a missing sample */ }
      this.loaded++; if (this.onload) this.onload(this.loaded / this.total);
    };
    const q = order.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  },
  noteOn(midi, { when = 0, vel = .75, dur = 0, bus } = {}) {
    const c = this.ctx; if (!c || this.muted) return null;
    const t = Math.max(when, c.currentTime), g = c.createGain(); g.connect(bus || this.master);
    let s = null, bd = 99; for (const [m, b] of this.bufs) { const d = Math.abs(m - midi); if (d < bd) { bd = d; s = [m, b]; } }
    const v = { midi, g, t, src: [] };
    if (s && bd <= 5) {
      const n = c.createBufferSource(); n.buffer = s[1].buf; n.playbackRate.value = Math.pow(2, (midi - s[0]) / 12);
      g.gain.setValueAtTime(vel * 1.5, t); n.connect(g); n.start(t, s[1].off); v.src.push(n); n.onended = () => { this.voices.delete(v); g.disconnect(); };
    } else {
      const f = 440 * Math.pow(2, (midi - 69) / 12), len = clamp(5 - (midi - 40) * .06, .8, 5);
      [[1, .5], [2, .22], [3, .1], [4, .05]].forEach(([h, a]) => { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * h; og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(a * vel * .5, t + .004); og.gain.exponentialRampToValueAtTime(.0006, t + len / h ** .5); o.connect(og); og.connect(g); o.start(t); o.stop(t + len); v.src.push(o); });
      v.src[0].onended = () => { this.voices.delete(v); g.disconnect(); };
    }
    this.voices.add(v);
    if (dur) this.noteOff(v, t + dur);
    return v;
  },
  noteOff(v, when = 0) {
    if (!v || !this.ctx) return; const t = Math.max(when, this.ctx.currentTime);
    if (v.midi > 90) return;
    const tau = v.midi < 45 ? .12 : .07;
    try { v.g.gain.setTargetAtTime(0, t, tau); v.src.forEach(s => s.stop(t + tau * 8)); } catch { }
  },
  stopAll() { for (const v of this.voices) { try { v.g.gain.cancelScheduledValues(0); v.g.gain.setTargetAtTime(0, this.ctx.currentTime, .03); v.src.forEach(s => s.stop(this.ctx.currentTime + .25)); } catch { } } this.voices.clear(); },
  click(when, kind = 'beat') {
    const c = this.ctx; if (!c) return; const t = Math.max(when, c.currentTime), o = c.createOscillator(), g = c.createGain();
    const [f, a] = { down: [1760, .55], beat: [1175, .38], sub: [880, .14] }[kind];
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + .04);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .001); g.gain.exponentialRampToValueAtTime(.0005, t + .055);
    o.connect(g); g.connect(this.clicks); o.start(t); o.stop(t + .07);
  },
  tap(when = 0) { const c = this.ctx; if (!c) return; const t = Math.max(when, c.currentTime), o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(120, t + .06); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(g); g.connect(this.clicks); o.start(t); o.stop(t + .11); },
  blip(ok) { const c = this.ctx; if (!c || this.quiet) return; const t = c.currentTime; (ok ? [784, 1175] : [196]).forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .07); g.gain.linearRampToValueAtTime(.12, t + i * .07 + .005); g.gain.exponentialRampToValueAtTime(.0008, t + i * .07 + .16); o.connect(g); g.connect(this.clicks); o.start(t + i * .07); o.stop(t + i * .07 + .18); }); },
  /** play a list of pitches together or one after another */
  play(midis, { gap = 0, dur = 1.2, vel = .7 } = {}) { this.unlock(); const t = this.now() + .03; midis.forEach((m, i) => this.noteOn(m, { when: t + i * gap, dur, vel })); return midis.length * gap + dur; },
  playDsl(dsl, tempo) { const s = dsl.measures ? dsl : buildScore(dsl); this.unlock(); const k = secPerTick(s, tempo), t = this.now() + .06; for (const g of timeline(s)) for (const n of g.notes) this.noteOn(n.midi, { when: t + g.tick * k, dur: n.dur * k * (n.short ? .45 : .95), vel: n.loud ? .9 : .68 }); return s.len * k; },
};

/** One clock for clicks, playback and the moving playhead */
class Transport {
  constructor(score, o) {
    this.score = score;
    Object.assign(this, { tempo: score.tempo, from: 0, to: score.measures.length - 1, countIn: 1, click: true, sub: false, play: 'none', hands: 'both', loop: false }, o);
    const ms = score.measures; this.t0tick = ms[this.from].start; this.t1tick = ms[this.to].start + ms[this.to].len;
    this.buildClicks(); this.notes = this.play === 'none' ? [] : timeline(score, { hands: this.play, from: this.from, to: this.to });
  }
  buildClicks() {
    const p = pulse(this.score.time), ms = this.score.measures, list = [], first = ms[this.from], bar = barTicks(this.score.time);
    const lead = this.countIn ? bar * (this.countIn > 1 || p.n < 3 && this.countIn ? 2 : 1) : 0, off = first.off || 0;
    const start = this.t0tick - off - (off && lead ? lead - (off >= p.ticks * 2 ? bar : 0) : lead);
    const subT = p.ticks === 720 ? 240 : p.ticks / 2;
    if (this.countIn) for (let t = start, i = 0; t < this.t0tick - 1; t += p.ticks, i++) { list.push({ tick: t, kind: i % p.n === 0 ? 'down' : 'beat', beat: i % p.n, count: true }); if (this.sub) for (let u = subT; u < p.ticks; u += subT) if (t + u < this.t0tick) list.push({ tick: t + u, kind: 'sub' }); }
    for (let mi = this.from; mi <= this.to; mi++) { const m = ms[mi], o = m.off || 0; for (let t = 0, i = 0; t < m.len + o - 1; t += p.ticks, i++) { if (t >= o) list.push({ tick: m.start + t - o, kind: i === 0 ? 'down' : 'beat', beat: i, bar: mi }); if (this.sub) for (let u = subT; u < p.ticks; u += subT) if (t + u >= o && t + u - o < m.len) list.push({ tick: m.start + t + u - o, kind: 'sub' }); } }
    this.clicks = list; this.startTick = this.countIn ? Math.min(start, this.t0tick) : this.t0tick;
  }
  start() {
    Sound.unlock(); this.k = secPerTick(this.score, this.tempo); this.base = Sound.now() + .14 - this.startTick * this.k; this.ci = this.ni = 0; this.on = true;
    this.pump(); this.timer = setInterval(() => this.pump(), 25); return this;
  }
  timeAt(tick) { return this.base + tick * this.k; }
  /** the tick being heard right now */
  tick() { return (Sound.now() - Sound.outLag() - this.base) / this.k; }
  setTempo(bpm) { if (!this.on) { this.tempo = bpm; return; } const now = Sound.now(), t = (now - this.base) / this.k; this.tempo = bpm; this.k = secPerTick(this.score, bpm); this.base = now - t * this.k; }
  pump() {
    if (!this.on) return; const h = Sound.now() + .12;
    while (this.ci < this.clicks.length && this.timeAt(this.clicks[this.ci].tick) < h) { const c = this.clicks[this.ci++]; if (this.click || (c.count && this.click !== null)) Sound.click(this.timeAt(c.tick), c.kind); if (this.onbeat && c.kind !== 'sub') { const d = Math.max(0, (this.timeAt(c.tick) - Sound.now()) * 1000); setTimeout(() => this.on && this.onbeat(c), d); } }
    while (this.ni < this.notes.length && this.timeAt(this.notes[this.ni].tick) < h) { const g = this.notes[this.ni++]; for (const n of g.notes) Sound.noteOn(n.midi, { when: this.timeAt(g.tick), dur: n.dur * this.k * (n.short ? .45 : .96), vel: n.loud ? .92 : n.staff ? .58 : .72 }); }
    if (Sound.now() > this.timeAt(this.t1tick)) {
      if (this.loop) { const len = this.t1tick - this.t0tick; this.base += len * this.k; this.ci = this.clicks.findIndex(c => !c.count); this.ni = 0; if (this.onloop) this.onloop(); }
      else if (Sound.now() > this.timeAt(this.t1tick) + (this.tail || .35)) { this.stop(true); if (this.onend) this.onend(); }
    }
  }
  stop(quiet) { if (!this.on) return; this.on = false; clearInterval(this.timer); if (!quiet) Sound.stopAll(); }
}

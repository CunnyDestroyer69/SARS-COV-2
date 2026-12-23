/* Input: everything that can play a note ends up here as {on, midi, t, src}.
   PitchTracker listens to an acoustic piano through the microphone. */
'use strict';
class FFT {
  constructor(n) { this.n = n; this.cos = new Float32Array(n / 2); this.sin = new Float32Array(n / 2); for (let i = 0; i < n / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / n); this.sin[i] = Math.sin(2 * Math.PI * i / n); } this.rev = new Uint32Array(n); let b = Math.log2(n); for (let i = 0; i < n; i++) { let r = 0; for (let j = 0; j < b; j++) r |= ((i >> j) & 1) << (b - 1 - j); this.rev[i] = r; } this.re = new Float32Array(n); this.im = new Float32Array(n); }
  run(x, win) {
    const { n, re, im, rev, cos, sin } = this; for (let i = 0; i < n; i++) { re[i] = x[rev[i]] * win[rev[i]]; im[i] = 0; }
    for (let s = 2; s <= n; s <<= 1) { const h = s >> 1, st = n / s; for (let i = 0; i < n; i += s) for (let j = 0, k = 0; j < h; j++, k += st) { const a = i + j, b = a + h, tr = re[b] * cos[k] + im[b] * sin[k], ti = im[b] * cos[k] - re[b] * sin[k]; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
  }
}
class PitchTracker {
  constructor(sr, n = 8192) {
    this.sr = sr; this.n = n; this.fft = new FFT(n); this.win = new Float32Array(n); this.mag = new Float32Array(n / 2);
    // lopsided window: long memory for low notes, but new sound counts almost at once
    const fall = n >> 3; for (let i = 0; i < n; i++) this.win[i] = i < n - fall ? .5 - .5 * Math.cos(Math.PI * i / (n - fall)) : .5 + .5 * Math.cos(Math.PI * (i - n + fall) / fall);
    this.lo = 28; this.hi = 98; this.state = new Map(); this.expected = new Set(); this.gate = .004; this.level = 0; this.hist = []; this.lastOnset = -9;
  }
  peaks() {
    const { mag, n, sr } = this, hz = sr / n, out = []; let mx = 0; const top = Math.min(n / 2 - 2, Math.floor(5200 / hz));
    for (let i = 4; i < top; i++) if (mag[i] > mx) mx = mag[i];
    const floor = Math.max(mx * .006, 1e-6);
    for (let i = 5; i < top; i++) { const b = mag[i]; if (b > floor && b >= mag[i - 1] && b > mag[i + 1]) { const a = Math.log(mag[i - 1] + 1e-12), c = Math.log(mag[i + 1] + 1e-12), m = Math.log(b), d = .5 * (a - c) / (a - 2 * m + c || 1); out.push({ f: (i + clamp(d, -.5, .5)) * hz, a: b }); } }
    this.mx = mx; return out;
  }
  /** returns [{midi, s}] strongest first */
  analyse(x) {
    this.fft.run(x, this.win); const { re, im } = this.fft; for (let i = 0; i < this.n / 2; i++) this.mag[i] = Math.hypot(re[i], im[i]);
    const pk = this.peaks(), found = []; if (!pk.length) return found;
    const amp = pk.map(p => Math.sqrt(p.a / this.mx));
    const near = f => { let lo = 0, hi = pk.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (pk[m].f < f) lo = m + 1; else hi = m; } if (lo > 0 && Math.abs(pk[lo - 1].f - f) < Math.abs(pk[lo].f - f)) lo--; return lo; };
    const score = m => {
      const f0 = 440 * Math.pow(2, (m - 69) / 12), B = m < 45 ? .0002 : .0004; let s = 0, idx = [], got = 0, first = 0, raw = 0;
      for (let h = 1; h <= 9; h++) { const f = f0 * h * Math.sqrt(1 + B * h * h); if (f > 5000) break; const i = near(f), off = Math.abs(1200 * Math.log2(pk[i].f / f)); const tol = Math.max(42, 1200 * Math.log2(1 + .32 * this.sr / this.n / f)); if (off < tol) { const w = Math.pow(.84, h - 1) * (1 - .35 * off / tol); s += amp[i] * w; idx.push(i); if (h <= 3) got++; if (h === 1) first = amp[i]; if (h === 1 || (h === 2 && m < 45)) raw = Math.max(raw, pk[i].a); } else s -= .035 * Math.pow(.84, h - 1); }
      if (m >= 48 && first < .06) s *= .3; if (m < 48 && got < 2) s *= .3;
      return { m, s, idx, first, raw };
    };
    let top0 = 0;
    for (let k = 0; k < 7; k++) {
      let best = null; for (let m = this.lo; m <= this.hi; m++) { const c = score(m); if (this.expected.has(m)) c.s *= 1.12; if (!best || c.s > best.s) best = c; }
      if (!best || best.s < .32 || best.s < top0 * .2) break; top0 = top0 || best.s;
      found.push({ midi: best.m, s: best.s, first: best.first, raw: best.raw });
      best.idx.forEach((i, h) => { amp[i] *= h === 0 ? .05 : .3; });
    }
    return found;
  }
  /** feed the newest n samples; calls emit(midi, time) for each new note */
  frame(x, t, emit) {
    let e = 0, e2 = 0; const n = x.length; for (let i = n - 1024; i < n; i++) e += x[i] * x[i]; for (let i = n - 3072; i < n - 1024; i++) e2 += x[i] * x[i];
    const rms = Math.sqrt(e / 1024), prev = Math.sqrt(e2 / 2048); this.level = rms;
    this.hist.push(rms); if (this.hist.length > 9) this.hist.shift();
    const dip = Math.min(...this.hist.slice(0, -1), 9), rise = rms > this.gate && rms > dip * 1.45 && rms > prev * 1.12;
    if (rise && t - this.lastOnset > .07) { this.lastOnset = t; this.onsetId = (this.onsetId || 0) + 1; }
    if (rms < this.gate * .5) { this.state.clear(); return []; }
    const found = this.analyse(x), live = new Set(found.map(f => f.midi));
    // an octave or a twelfth hides inside the lower note: believe it when it was asked for
    for (const m of this.expected) if (!live.has(m) && [12, 19, 24, 28, 31, 36].some(d => live.has(m - d) && this.expected.has(m - d))) { found.push({ midi: m, s: .6, octave: true }); live.add(m); }
    for (const f of found) {
      const s = this.state.get(f.midi) || { n: 0, quiet: 0, onset: -1, said: false, past: [] }; s.quiet = 0; s.n++;
      // struck again: a fresh attack, and this very note got louder than it was a moment ago
      s.past.push(f.raw || 0); if (s.past.length > 12) s.past.shift();
      if (s.said && s.onset !== this.onsetId && t - this.lastOnset < .22 && t - s.at > .1 && f.raw > Math.min(...s.past) * (this.expected.has(f.midi) ? 1.45 : 4)) { s.said = false; s.n = 9; }
      else if (s.said && t - this.lastOnset > .22) s.onset = this.onsetId;
      const want = this.expected.has(f.midi), need = want ? 2 : 4;
      const others = found.filter(q => q !== f && q.s > f.s);
      const partial = others.some(q => [12, 19, 24, 28, 31, 36].includes(f.midi - q.midi) && !(want && this.expected.has(q.midi)));
      const smear = others.some(q => Math.abs(q.midi - f.midi) <= 2 && q.s > f.s * 1.6 && !this.expected.has(q.midi));
      // overtones of anything still sounding are never taken for a wrong note
      const over = !want && [...this.state].some(([m, q]) => q.said && m < f.midi && [12, 19, 24, 28, 31, 36].includes(f.midi - m));
      const ghost = partial || smear || over || (!want && [...this.expected].some(q => [12, 19, 24, -12, -24].includes(f.midi - q)));
      if (want && !s.said && s.n >= need && this.onsetId === this.spent) { s.said = true; s.onset = this.onsetId; s.at = t; s.past = [f.raw || 0]; } // still sounding from the strike that turned the page
      if (!s.said && s.n >= need && t - this.lastOnset < .45 && !ghost && (want || f.s > .8)) { s.said = true; s.onset = this.onsetId; s.at = t; s.past.length = 0; emit(f.midi, Math.max(this.lastOnset, t - .16), want); }
      this.state.set(f.midi, s);
    }
    for (const [m, s] of this.state) if (!live.has(m) && ++s.quiet > (s.said ? 16 : 5)) this.state.delete(m); // a ringing note may duck under a new attack; it is not new when it returns
    return found;
  }
}

const Input = {
  subs: new Set(), mic: null, midi: null, expected: new Set(),
  on(f) { this.subs.add(f); return () => this.subs.delete(f); },
  emit(e) { for (const f of [...this.subs]) f(e); },
  /** which notes to listen for; fresh = they need a strike of their own, not the one still sounding */
  expect(list, fresh) { this.expected = new Set(list); if (this.mic) { this.mic.tracker.expected = this.expected; if (fresh) this.mic.tracker.spent = this.mic.tracker.onsetId; } },
  async startMic() {
    if (this.mic) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('no mic'), { name: 'NotFoundError' });
    const c = Sound.unlock(); Sound.setSession('play-and-record');
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { Sound.setSession('playback'); throw e; }
    await c.resume();
    const src = c.createMediaStreamSource(stream), hp = c.createBiquadFilter(), an = c.createAnalyser(); hp.type = 'highpass'; hp.frequency.value = 38; an.fftSize = 8192; src.connect(hp); hp.connect(an);
    const tracker = new PitchTracker(c.sampleRate), buf = new Float32Array(8192); tracker.expected = this.expected;
    const loop = () => { if (!this.mic) return; an.getFloatTimeDomainData(buf); const t = c.currentTime; if (!this.deaf || t > this.deaf) tracker.frame(buf, t, (midi, at, want) => this.emit({ on: true, midi, t: at, src: 'mic', want })); };
    this.mic = { stream, src, tracker, timer: setInterval(loop, 18) }; return true;
  },
  /** ignore the room for a moment, e.g. while the app itself is playing */
  deafen(sec) { this.deaf = Sound.now() + sec; },
  stopMic() { if (!this.mic) return; clearInterval(this.mic.timer); this.mic.stream.getTracks().forEach(t => t.stop()); this.mic.src.disconnect(); this.mic = null; Sound.setSession('playback'); },
  midiPossible() { try { return !!navigator.requestMIDIAccess && !(document.featurePolicy && !document.featurePolicy.allowsFeature('midi')); } catch { return !!navigator.requestMIDIAccess; } },
  async startMidi() {
    if (this.midi) return this.midi.inputs.size; const a = await navigator.requestMIDIAccess(); this.midi = a;
    const hook = () => a.inputs.forEach(i => { i.onmidimessage = m => { const [s, n, v] = m.data, k = s & 0xf0; if (k === 0x90 && v) this.emit({ on: true, midi: n, vel: v / 127, t: Sound.at(m), src: 'midi' }); else if (k === 0x80 || k === 0x90) this.emit({ on: false, midi: n, t: Sound.at(m), src: 'midi' }); }; });
    hook(); a.onstatechange = hook; return a.inputs.size;
  },
};

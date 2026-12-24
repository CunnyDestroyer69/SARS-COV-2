// Clip playback, microphone, and small synthesized sound effects.
const Snd = (() => {
  let ctx = null, out = null, an = null, cur = null;
  const index = {}, packs = {}, bufs = new Map(), tbuf = new Float32Array(1024);
  const ac = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); an = ctx.createAnalyser(); an.fftSize = 1024;
      const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 3; out.gain.value = 1.7; out.connect(an); an.connect(c); c.connect(ctx.destination);
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => { });
    return ctx;
  };
  addEventListener('pointerdown', ac, { capture: true }); addEventListener('keydown', ac, { capture: true });

  async function load(world) {
    if (!index[world]) index[world] = fetch(`data/clips-${world}.json`).then(r => { if (!r.ok) throw Error('clips ' + r.status); return r.json(); }).then(a => { const m = new Map(); a.forEach(c => m.set(c.a + '|' + c.v + '|' + c.t, c)); return m; }).catch(e => { delete index[world]; throw e; });
    return index[world];
  }
  const worldOf = a => ({ tx: 'tx', txl: 'tx', nz: 'nz', nzl: 'nz' })[a];
  // find a clip. us and gb clips live beside the world that uses them
  async function find(a, v, t, w) { const id = a + '|' + v + '|' + t, n = w || worldOf(a) || 'base', c = (await load(n)).get(id); return c || (a === 'us' && n !== 'base' ? (await load('base')).get(id) : null) || null; }
  const pack = p => packs[p] = packs[p] || fetch(`audio/${p}.mp3`).then(r => { if (!r.ok) throw Error('audio ' + r.status); return r.arrayBuffer(); }).catch(e => { delete packs[p]; throw e; });

  function onset(x, sr) {
    const h = Math.round(sr / 200), e = []; let mx = 0;
    for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let j = 0; j < h; j++) s += x[i + j] * x[i + j]; s = Math.sqrt(s / h); e.push(s); if (s > mx) mx = s; }
    return Math.max(0, e.findIndex(v => v > mx * .05)) * h / sr;
  }
  async function data(c) {
    const id = c.p + c.o[0]; if (bufs.has(id)) return bufs.get(id);
    const job = (async () => {
      const raw = (await pack(c.p)).slice(c.o[0], c.o[0] + c.o[1]);
      const ab = await new Promise((ok, no) => { const p = ac().decodeAudioData(raw, ok, no); if (p && p.then) p.then(ok, no); });
      const sr = ab.sampleRate, x = ab.getChannelData(0), cut = Math.max(0, Math.round((onset(x, sr) - c.n) * sr));
      return { x: x.slice(cut, Math.min(x.length, cut + Math.ceil((c.d + .05) * sr))), sr };
    })();
    bufs.set(id, job); job.catch(() => bufs.delete(id));
    if (bufs.size > 160) bufs.delete(bufs.keys().next().value);
    return job;
  }
  const ref24 = async c => { const d = await data(c); return d.r24 = d.r24 || DSP.resample(d.x, d.sr, 24000); };

  function stop() { if (cur) { const c = cur; cur = null; try { c.src.stop(); } catch (e) { } c.done(false); } }
  async function raw(x, sr, o = {}) {
    stop(); const token = {}; raw.t = token; ac();
    const y = o.rate && o.rate !== 1 ? DSP.stretch(x, sr, o.rate) : x; if (raw.t !== token) return false;
    const b = ctx.createBuffer(1, Math.max(1, y.length), sr); b.copyToChannel(y instanceof Float32Array ? y : Float32Array.from(y), 0);
    const src = ctx.createBufferSource(); src.buffer = b; const g = ctx.createGain(); g.gain.value = o.gain || 1; src.connect(g); g.connect(out);
    const t0 = ctx.currentTime + .02; src.start(t0);
    return new Promise(ok => {
      let live = true; const me = { src, done(v) { if (!live) return; live = false; if (o.tick) o.tick(-1, 0); ok(v); } }; cur = me;
      src.onended = () => { if (cur === me) cur = null; me.done(true); };
      const loop = () => { if (!live) return; if (o.tick) { an.getFloatTimeDomainData(tbuf); let s = 0; for (const v of tbuf) s += v * v; o.tick(Math.max(0, (ctx.currentTime - t0) * (o.rate || 1)), Math.sqrt(s / tbuf.length)); } requestAnimationFrame(loop); }; if (o.tick) loop();
      setTimeout(() => { if (live && ctx.state !== 'running') { if (cur === me) cur = null; me.done(false); } }, y.length / sr * 1000 + 1500);
    });
  }
  async function play(c, o = {}) { if (!c) return false; stop(); const k = play.k = {}; const d = await data(c); if (play.k !== k) return false; return raw(d.x, d.sr, o); }
  const halt = () => { play.k = null; raw.t = null; stop(); };

  // ----- effects -----
  let on = true;
  function pluck(f, t = 0, v = .2, d = .996) {
    if (!on) return; const c = ac(), sr = c.sampleRate, n = Math.floor(sr * 1.1), N = Math.round(sr / f), b = c.createBuffer(1, n, sr), x = b.getChannelData(0);
    for (let i = 0; i < N; i++) x[i] = Math.random() * 2 - 1; for (let i = N; i < n; i++) x[i] = d * .5 * (x[i - N] + x[i - N + 1]);
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(c.destination); s.start(c.currentTime + t);
  }
  function noise(d, f0, f1, v = .12, q = 1) {
    if (!on) return; const c = ac(), n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, c.currentTime); f.frequency.exponentialRampToValueAtTime(f1, c.currentTime + d); g.gain.value = v; s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  }
  const fx = {
    good(w) { const s = w === 'nz' ? [392, 494, 587] : [330, 415, 494]; s.forEach((f, i) => pluck(f, i * .07, .22)); }, bad() { pluck(110, 0, .25, .985); pluck(116, .02, .2, .985); },
    win(w) { (w === 'nz' ? [392, 494, 587, 784, 988] : [330, 415, 494, 659, 831]).forEach((f, i) => pluck(f, i * .11, .24)); }, whoosh() { noise(.28, 500, 2600, .3, .8); }, splash() { noise(.45, 1800, 400, .3, .6); }, tap() { pluck(660, 0, .08, .97); }, smash() { noise(.3, 5200, 2400, .5, .7); noise(.18, 900, 300, .35, .8); }
  };

  // ----- microphone -----
  const Mic = {
    state: 'idle', stream: null, src: null, an: null, sp: null, sink: null, rec: null, buf: new Float32Array(4096),
    async open() {
      if (this.stream && this.stream.getAudioTracks().some(t => t.readyState === 'live')) return true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { this.state = 'none'; return false; }
      try {
        try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { }
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        const c = ac(); this.src = c.createMediaStreamSource(this.stream); this.an = c.createAnalyser(); this.an.fftSize = 4096; this.src.connect(this.an);
        this.sp = c.createScriptProcessor(2048, 1, 1); this.sink = c.createGain(); this.sink.gain.value = 0; this.src.connect(this.sp); this.sp.connect(this.sink); this.sink.connect(c.destination);
        this.sp.onaudioprocess = e => { if (this.rec) this.rec(new Float32Array(e.inputBuffer.getChannelData(0))); };
        this.state = 'ok'; document.body.classList.add('miclive'); return true;
      } catch (e) { this.state = e && e.name === 'NotFoundError' ? 'none' : 'denied'; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (x) { } return false; }
    },
    close() { this.rec = null; if (this.stream) this.stream.getTracks().forEach(t => t.stop()); for (const n of [this.src, this.sp, this.sink]) try { n && n.disconnect(); } catch (e) { } this.stream = this.src = this.an = this.sp = null; document.body.classList.remove('miclive'); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } },
    frame() { if (!this.an) return null; this.an.getFloatTimeDomainData(this.buf); return this.buf; },
    // record until the speaker goes quiet
    record({ max = 8, quiet = .75, wait = 5, level, signal } = {}) {
      const sr = ctx.sampleRate, ch = []; let n = 0, floor = .004, spoke = 0, still = 0, seen = 0;
      return new Promise(ok => {
        const fin = () => { this.rec = null; const x = new Float32Array(n); let o = 0; for (const c of ch) { x.set(c, o); o += c.length; } ok({ x, sr, spoke: spoke > .06 }); };
        if (signal) signal.stop = fin;
        this.rec = c => {
          ch.push(c); n += c.length; let s = 0; for (const v of c) s += v * v; const r = Math.sqrt(s / c.length), dt = c.length / sr;
          if (seen < 3) { floor = seen ? Math.min(floor, r) : r; seen++; } const th = Math.max(.006, Math.min(floor, .03) * 3); if (r < floor) floor = r;
          if (r > th) { spoke += dt; still = 0; } else still += dt; if (level) level(Math.min(1, r * 9));
          if (n / sr > max || (spoke > .06 && still > quiet) || (spoke <= .06 && n / sr > wait)) fin();
        };
      });
    }
  };
  return { load, find, data, ref24, play, raw, stop: halt, fx, Mic, ac, get on() { return on; }, set on(v) { on = v; } };
})();

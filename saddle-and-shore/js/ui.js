// Small building blocks shared by every screen.
const h = (sel, props, ...kids) => {
  const [tag, ...cls] = sel.split('.'), el = document.createElement(tag || 'div'); if (cls.length) el.className = cls.join(' ');
  if (props && (props instanceof Node || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const k in props || {}) { const v = props[k]; if (k.startsWith('aria-')) { if (v != null) el.setAttribute(k, v); continue; } if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v; else if (k === 'style') el.style.cssText = v; else el.setAttribute(k, v === true ? '' : v); }
  const add = c => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else el.append(c instanceof Node ? c : String(c)); }; kids.forEach(add); return el;
};
const art = (s, cls = '') => h('div.' + (cls || 'art'), { html: s });
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.floor(Math.random() * a.length)];
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const plain = t => t.replace(/\{([^|}]+)\|[^}]*\}/g, '$1').replace(/[*^]/g, '');
const WORLD = { tx: { adj: 'Texan', std: 'Plain', full: 'Full Texan', light: 'Office Texan', place: 'Texas' }, nz: { adj: 'Kiwi', std: 'Plain', full: 'Full Kiwi', light: 'Office Kiwi', place: 'New Zealand' }, base: { adj: 'Clear', std: 'Plain', full: 'Clear', light: 'Clear', place: 'Base camp' } };
const voiceOf = w => w[Store.s.voice === 'bright' ? 'bright' : 'deep'];
const stopOf = id => { for (const w of Object.values(W)) { const s = (w.stops || []).find(q => q.id === id); if (s) return [w, s]; } return []; };
const whoSays = (w, v) => Object.keys(w.cast).find(k => w.cast[k].v === v);
const kOf = () => Store.s.cal || Score.guessK(Store.s.f0 || 130);

function toast(msg) { document.querySelectorAll('.toast').forEach(t => t.remove()); const t = h('div.toast', { role: 'status' }, msg); document.body.append(t); setTimeout(() => t.classList.add('bye'), 3200); setTimeout(() => t.remove(), 3700); }
function sheet(title, body, acts = [['OK', null]]) {
  return new Promise(ok => {
    const last = document.activeElement, close = v => { box.remove(); removeEventListener('keydown', esc); last && last.focus && last.focus(); ok(v); }, esc = e => { if (e.key === 'Escape') close(null); };
    const box = h('div.veil', { onclick: e => { if (e.target === box) close(null); } }, h('div.sheet.panel', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('h2', title), body, h('div.row.end', acts.map(([t, v], i) => h('button.btn' + (i ? '.ghost' : ''), { onclick: () => close(v) }, t)))));
    addEventListener('keydown', esc); document.body.append(box); box.querySelector('button').focus();
  });
}
function burst(el, n = 18) {
  if (calm() || !el || !el.isConnected) return; const b = el.getBoundingClientRect(), w = document.body.dataset.w, col = w === 'nz' ? ['#d1362f', '#f4c430', '#1c7c86', '#fff'] : ['#f2b33d', '#a8412a', '#1f8a86', '#fff1d6'];
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = 60 + Math.random() * 110, p = h('i.bit', { style: `left:${b.left + b.width / 2}px;top:${b.top + b.height / 2}px;background:${pick(col)};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 50}px;--r:${Math.random() * 700 - 350}deg` }); document.body.append(p); setTimeout(() => p.remove(), 950); }
}
const stars = (n, of = 3) => h('span.stars', { role: 'img', 'aria-label': `${n} of ${of} stars` }, [...Array(of)].map((_, i) => h('i' + (i < n ? '.on' : ''), { html: Art.icon('star') })));
const starsFor = s => s >= .82 ? 3 : s >= .6 ? 2 : 1;
const ic = n => h('span.ic', { html: Art.icon(n) });

// ----- portraits that talk -----
function face(id, cls = '') {
  const el = art(Art.person(id), 'face' + (cls ? '.' + cls : '')), mo = el.querySelector('.mo'), ms = el.querySelector('.ms'); let q = 0;
  el.say = (t, lv) => { if (!mo) return; q = t < 0 ? 0 : q * .55 + Math.min(1, lv * 5.5) * .45; mo.setAttribute('ry', (1 + q * 11).toFixed(1)); mo.setAttribute('rx', (13 - q * 2.5).toFixed(1)); mo.style.opacity = q > .06 ? 1 : 0; ms.style.opacity = q > .06 ? 0 : 1; }; el.say(-1, 0); return el;
}

// ----- lines of text with the accent written above changed words -----
function tokens(raw) { return raw.replace(/\{([^|}]+)\|[^}]*\}/g, (_, a) => a.replace(/ /g, '\u00a0')).split(' ').filter(Boolean).map(t => ({ star: /\*/.test(t), rise: /\^/.test(t), t: t.replace(/[*^]/g, '') })); }
function textLine(raw, meta, o = {}) {
  const T = tokens(raw), words = []; let i = 0; const m = meta && meta.w, fits = m && T.filter(t => /[\p{L}\d]/u.test(t.t)).length === m.length;
  const el = h('p.line' + (o.cls ? '.' + o.cls : ''));
  T.forEach(t => {
    const isW = /[\p{L}\d]/u.test(t.t), w = fits && isW ? m[i] : null, on = w && w[4] && o.show !== false, foc = on && (!o.focus || o.focus.includes(w[5]));
    const s = h((o.tap && isW ? 'button.w' : 'span.w') + (on ? '.chg' : '') + (foc ? '.foc' : '') + (t.star && !o.tap ? '.long' : ''), o.tap ? { type: 'button' } : null, on ? h('small', w[3]) : (o.show !== false && fits) || (o.tap && isW) ? h('small', '\u00a0') : null, h('b', t.t.replace(/\u00a0/g, ' ')), t.rise ? h('i.up', { 'aria-label': 'voice rises' }, '↗') : null);
    if (isW) { if (o.tap) s.addEventListener('click', () => o.tap(words.indexOf(s), s)); words.push(s); i++; } el.append(s, ' ');
  });
  el.words = words; el.fits = fits;
  el.tick = t => { if (!fits) return; words.forEach((s, j) => s.classList.toggle('now', t >= 0 && t >= m[j][1] - .02 && t < m[j][2] + .03)); }; return el;
}

// a button that plays one clip
function hear(label, get, o = {}) {
  const b = h('button.' + (o.cls || 'btn.ghost'), { type: 'button', 'aria-label': o.aria }, o.icon === false ? null : ic(o.icon || 'play'), label ? h('span', label) : null);
  b.addEventListener('click', async e => {
    e.stopPropagation(); if (b.classList.contains('on')) { Snd.stop(); return; }
    b.classList.add('on'); try { const c = await get(); if (!c) { toast('That recording did not load. Try again.'); return; } if (o.pre) o.pre(c); await Snd.play(c, { rate: o.rate, tick: o.tick }); if (o.after) o.after(); } catch (x) { toast('Sound did not load. Check your connection and try again.'); } finally { b.classList.remove('on'); }
  }); return b;
}
const clip = (w, acc, raw, v) => Snd.find(acc, v || voiceOf(w), raw, w.id);

// ----- meters and plots -----
const meter = (n, v, note) => h('div.meter', h('div.mt', h('span', n), h('b', v == null ? '–' : String(v))), h('div.bar', { role: 'img', 'aria-label': `${n} ${v == null ? 'not measured' : v + ' out of 100'}` }, h('i', { style: `width:${v || 0}%` })), note ? h('small', note) : null);
const PX = f2 => 100 - 100 * (Math.log(f2 / 620) / Math.log(2650 / 620)), PY = f1 => 100 * (Math.log(f1 / 250) / Math.log(960 / 250));
const lim = (v, a = 3, b = 97) => Math.max(a, Math.min(b, v));
function vowelPlot(world, r) {
  const X = f => 14 + lim(PX(f)) * 2.92, Y = f => 12 + lim(PY(f)) * 1.76, n = WORLD[world].adj;
  const path = (p, c) => { const a = p.filter(Boolean).map(q => [X(q[1]), Y(q[0])]); if (!a.length) return ''; const e = a[a.length - 1]; return `<path class="${c}" d="M${a.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}"/><circle class="${c}" cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="6"/>`; };
  const ends = p => [X(p[0][1]), Y(p[0][0])], [tx, ty] = ends(r.target), [nx, ny] = ends(r.neutral), same = r.target === r.neutral;
  return h('figure.vplot', { html: `<svg viewBox="0 0 320 200" role="img" aria-label="Where your vowel sat in the mouth, against the target"><rect x="1" y="1" width="318" height="198" rx="10" class="vb"/><text x="12" y="192" class="vx">front of mouth</text><text x="308" y="192" class="vx" text-anchor="end">back of mouth</text><text x="308" y="18" class="vx" text-anchor="end">jaw closed</text><text x="308" y="176" class="vx" text-anchor="end">jaw open</text>${same ? '' : path(r.neutral, 'vn')}${path(r.target, 'vt')}${r.norm ? path(r.norm.map((q, i, a) => { const z = [a[i - 1], q, q, a[i + 1]].filter(Boolean); return z.length ? [0, 1].map(j => z.reduce((s, v) => s + v[j], 0) / z.length) : null; }), 'vu') : ''}</svg>` },
    h('figcaption', same ? null : h('span.kn', 'Plain'), h('span.kt', world === 'base' ? 'Target' : n), r.norm ? h('span.ku', 'You') : null, h('small', 'The dot is where the sound ends.')));
}
function melodyPlot(meta, R) {
  const n = R.ref.length, line = a => { let d = '', pen = 0; a.forEach((v, i) => { if (v === null || Math.abs(v) > 13) { pen = 0; return; } d += `${pen ? 'L' : 'M'}${(8 + i / (n - 1) * 304).toFixed(1)} ${(62 - v * 4.6).toFixed(1)}`; pen = 1; }); return d; };
  const U = meta.w.map(w => R.at(w[2]) - R.at(w[1])), uT = U.reduce((a, b) => a + b, 0), mT = meta.w.reduce((a, w) => a + w[2] - w[1], 0);
  const strip = (c, f) => h('div.strip.' + c, meta.w.map((w, i) => h('i', { style: `flex:${Math.max(.02, f(w, i)).toFixed(3)}` }, w[0])));
  return h('figure.mplot', { html: `<svg viewBox="0 0 320 124" role="img" aria-label="Your melody against the model"><rect x="1" y="1" width="318" height="122" rx="10" class="vb"/><path class="vt" d="${line(R.ref)}"/><path class="vu" d="${line(R.usr)}"/></svg>` }, h('figcaption', h('span.kt', 'Model'), h('span.ku', 'You'), h('small', 'Melody, then how long each word lasted.')), strip('m', w => (w[2] - w[1]) / mT), strip('u', (w, i) => U[i] / uT));
}
function dialBar(world, d) {
  const p = lim(12 + d * 70, 2, 98); return h('div.dial', { role: 'img', 'aria-label': `Accent dial at ${Math.round(d * 100)} percent` }, h('div.track', h('i.zone'), h('i.pin', { style: `left:${p}%` })), h('div.ends', h('span', 'Plain'), h('span.z', WORLD[world].adj), h('span', 'Cartoon')));
}
// animated mouth: a = before, b = after
function mouthBox(m) {
  const box = h('div.mouthbox'), pic = h('div.mpic'), cap = h('p.mcap'), clean = s => ({ x: s.x, y: s.y, j: s.j, r: s.r || 0, tip: s.tip, teeth: s.teeth }); let cur = clean(m.a), run = 0;
  const draw = s => { pic.innerHTML = Art.mouth(s); cur = s; };
  const go = (to, ms) => new Promise(ok => { const from = cur, t0 = performance.now(), me = ++run; if (calm()) ms = 1; const f = t => { if (me !== run || !box.isConnected && t - t0 > 50) return ok(false); const u = Math.min(1, (t - t0) / ms), e = u * u * (3 - 2 * u), s = { ...to }; for (const k of ['x', 'y', 'j', 'r']) s[k] = from[k] + ((to[k] === undefined ? from[k] : to[k]) - from[k]) * e; draw(s); u < 1 ? requestAnimationFrame(f) : ok(true); }; requestAnimationFrame(f); });
  const show = async k => { [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); cap.textContent = m[k].n; if (await go(clean(m[k]), 450) && m[k].to) { await wait(250); await go({ ...clean(m[k]), ...m[k].to }, 800); } };
  const tabs = h('div.seg', ['a', 'b'].map((k, i) => h('button', { type: 'button', 'data-k': k, 'aria-pressed': false, onclick: () => show(k) }, i ? 'New shape' : 'Usual shape')));
  draw(cur); box.append(pic, cap, tabs); box.show = show; setTimeout(() => show('b'), 500); return box;
}

// ----- microphone helpers -----
async function micReady() {
  if (Snd.Mic.state === 'ok' && Snd.Mic.stream) return true; if (Snd.Mic.state === 'none') return false;
  const ok = await Snd.Mic.open(); if (!ok) toast(Snd.Mic.state === 'none' ? 'No microphone here. You can still practice and rate yourself.' : 'The microphone is off. Turn it on in your browser to get scores, or rate yourself.'); return ok;
}
// big round record button. onTake gets {x, sr, spoke}
function recorder(opts) {
  const b = h('button.rec', { type: 'button' }, h('i.ring'), ic('mic')), lab = h('span.reclab', opts.label || 'Tap and say it'), box = h('div.recbox', b, lab); let sig = null;
  b.addEventListener('click', async () => {
    if (sig) { sig.stop && sig.stop(); return; } Snd.stop(); sig = {}; b.disabled = true; const ok = await micReady(); b.disabled = false; if (!ok) { sig = null; opts.nomic && opts.nomic(); return; }
    await wait(120); b.classList.add('on'); lab.textContent = 'Listening. Tap to stop.'; if (opts.start) opts.start();
    const take = await Snd.Mic.record({ max: opts.max || 4, quiet: opts.quiet || .7, signal: sig, level: v => { b.style.setProperty('--lv', v.toFixed(2)); opts.level && opts.level(v); } });
    sig = null; b.classList.remove('on'); b.style.setProperty('--lv', 0); lab.textContent = opts.again || 'Tap to try again';
    if (!take.spoke) { toast('I did not catch that. Get closer to the mic and speak up.'); return; } take.x = DSP.trimSilence ? trim(take.x, take.sr) : take.x; await opts.onTake(take);
  }); box.btn = b; box.lab = lab; return box;
}
const trim = (x, sr) => { const r = DSP.trimSilence(x, sr); return r instanceof Float32Array ? r : r && r.x ? r.x : x; };
function selfRate(cb, q = 'How close was that?') { return h('div.rate', h('p', q), h('div.row', [['Not yet', .3], ['Close', .7], ['Nailed it', 1]].map(([t, v]) => h('button.btn.ghost', { type: 'button', onclick: e => { [...e.currentTarget.parentNode.children].forEach(b => b.classList.toggle('sel', b === e.currentTarget)); cb(v); } }, t)))); }

// live vowel and pitch from the open mic
const Live = {
  hist: [], reset() { this.hist = []; },
  read(k) {
    const f = Snd.Mic.frame(); if (!f) return null; const sr = Snd.ac().sampleRate, n = Math.round(sr * .046), x = f.slice(f.length - n); let s = 0; for (const v of x) s += v * v; const rms = Math.sqrt(s / n);
    if (rms < .006) { this.hist = []; return { rms, f0: 0 }; } const z = DSP.resample(x, sr, 16000), f0 = DSP.pitchFrame(z.subarray(0, 720), 16000, 65, 420)[0]; if (!f0) return { rms, f0: 0 };
    const kk = (k[0] + k[1]) / 2, rs = kk > 1.09 ? 11000 : 10000, y = DSP.resample(x, sr, rs), wl = Math.round(.03 * rs); this.hist.push(DSP.resonances(y.subarray(y.length - wl), rs, 10)); if (this.hist.length > 7) this.hist.shift();
    const t = DSP.track(this.hist, kk), q = t[t.length - 1]; return { rms, f0, f1: q ? q[0] / k[0] : 0, f2: q ? q[1] / k[1] : 0 };
  }
};

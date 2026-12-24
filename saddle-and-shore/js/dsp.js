// Speech analysis that runs on the player's own device. No recording leaves the page.
// Formants: Burg LPC + root finding + Viterbi tracking. Pitch: YIN. Alignment: MFCC + DTW.
(function (root) {
  const TAU = Math.PI * 2, log2 = Math.log2;

  function resample(x, from, to) {
    if (Math.abs(from - to) < 1) return x;
    const ratio = from / to, n = Math.floor(x.length / ratio), out = new Float32Array(n);
    const cut = Math.min(1, to / from) * .94, half = Math.ceil(16 / cut), step = cut;
    for (let i = 0; i < n; i++) {
      const c = i * ratio, a = Math.max(0, Math.ceil(c - half)), b = Math.min(x.length - 1, Math.floor(c + half));
      let s = 0, w = 0;
      for (let j = a; j <= b; j++) {
        const t = (j - c) * step, u = (j - c) / half;
        const h = (Math.abs(t) < 1e-6 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)) * (.5 + .5 * Math.cos(Math.PI * u));
        s += h * x[j]; w += h;
      }
      out[i] = w ? s / w : 0;
    }
    return out;
  }

  function burg(x, order) {
    const n = x.length, f = Float64Array.from(x), b = Float64Array.from(x);
    let a = [1];
    for (let k = 0; k < order; k++) {
      let num = 0, den = 1e-12;
      for (let i = k + 1; i < n; i++) { num += f[i] * b[i - 1]; den += f[i] * f[i] + b[i - 1] * b[i - 1]; }
      const r = -2 * num / den, na = new Array(k + 2);
      for (let i = 0; i <= k + 1; i++) na[i] = (a[i] || 0) + r * (a[k + 1 - i] || 0);
      a = na;
      for (let i = n - 1; i > k; i--) { const t = f[i]; f[i] = t + r * b[i - 1]; b[i] = b[i - 1] + r * t; }
    }
    return a;
  }

  // Durand-Kerner on a monic real polynomial a[0]z^p + ... + a[p]
  function roots(a) {
    const p = a.length - 1, re = new Float64Array(p), im = new Float64Array(p);
    for (let i = 0; i < p; i++) { const t = TAU * i / p + .4; re[i] = .9 * Math.cos(t); im[i] = .9 * Math.sin(t); }
    for (let it = 0; it < 60; it++) {
      let mv = 0;
      for (let i = 0; i < p; i++) {
        let pr = 1, pi = 0;
        for (let k = 1; k <= p; k++) { const t = pr * re[i] - pi * im[i] + a[k]; pi = pr * im[i] + pi * re[i]; pr = t; }
        let qr = 1, qi = 0;
        for (let j = 0; j < p; j++) if (j !== i) { const dr = re[i] - re[j], di = im[i] - im[j], t = qr * dr - qi * di; qi = qr * di + qi * dr; qr = t; }
        const d = qr * qr + qi * qi + 1e-300, sr = (pr * qr + pi * qi) / d, si = (pi * qr - pr * qi) / d;
        re[i] -= sr; im[i] -= si; mv = Math.max(mv, Math.abs(sr) + Math.abs(si));
      }
      if (mv < 1e-7) break;
    }
    return [re, im];
  }

  // candidate resonances for one frame, [freq, bandwidth] ascending
  function resonances(frame, sr, order) {
    const n = frame.length, x = new Float64Array(n);
    let e = 0;
    for (let i = 0; i < n; i++) {
      const v = frame[i] - (i ? .96 * frame[i - 1] : 0), u = 2 * i / (n - 1) - 1;
      x[i] = v * Math.exp(-6 * u * u); e += x[i] * x[i];
    }
    if (e < 1e-9) return [];
    const [re, im] = roots(burg(x, order)), out = [];
    for (let i = 0; i < re.length; i++) if (im[i] > 0) {
      const f = Math.atan2(im[i], re[i]) * sr / TAU, bw = -Math.log(Math.hypot(re[i], im[i]) + 1e-12) * sr / Math.PI;
      if (f > 150 && f < sr / 2 - 80 && bw < 700) out.push([f, bw]);
    }
    return out.sort((p, q) => p[0] - q[0]);
  }

  // pick F1/F2 per frame with continuity. frames: array of candidate lists. k: vocal-tract scale vs an average low voice
  function track(cands, k) {
    k = k || 1;
    const S = [], B = [];
    cands.forEach((c, t) => {
      const st = [];
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < Math.min(c.length, i + 3); j++) {
        const [f1, b1] = c[i], [f2, b2] = c[j], g1 = f1 / k, g2 = f2 / k;
        if (g1 > 1150 || g2 < 550 || g2 > 2900) continue;
        // an open mouth cannot have a very high F2, so punish impossible pairs
        const lim = 2750 - 1.75 * Math.max(0, g1 - 300);
        let cost = b1 / 450 + b2 / 700 + (i ? 1.6 * i : 0) + (j - i - 1) * 1.1 + (g1 < 220 ? .8 : 0) + Math.max(0, (g2 - lim) / 110);
        st.push({ f1, f2, c: cost, p: -1 });
      }
      // rounded back vowels: F1 and F2 can melt into one peak. Split it.
      c.forEach(([f, bw], i) => { const g = f / k, nx = c[i + 1] ? c[i + 1][0] / k : 9e3; if (i < 2 && g > 540 && g < 1000 && nx > 2200) st.push({ f1: f * .8, f2: f * 1.32, c: 1.5 + bw / 900 + i, p: -1 }); });
      if (!st.length) st.push({ f1: 0, f2: 0, c: 3, p: -1 });
      if (t) for (const s of st) {
        let best = 1e9, bi = -1;
        S[t - 1].forEach((q, i) => {
          const tr = s.f1 && q.f1 ? 5 * Math.abs(Math.log(s.f1 / q.f1)) + 7 * Math.abs(Math.log(s.f2 / q.f2)) : 1;
          if (q.c + tr < best) { best = q.c + tr; bi = i; }
        });
        s.c += best; s.p = bi;
      }
      S.push(st);
    });
    if (!S.length) return [];
    let i = S[S.length - 1].reduce((m, s, j, a) => s.c < a[m].c ? j : m, 0);
    for (let t = S.length - 1; t >= 0; t--) { const s = S[t][i]; B[t] = s.f1 ? [s.f1, s.f2] : null; i = s.p; }
    return B;
  }

  function pitchFrame(x, sr, lo, hi) {
    const W = Math.floor(x.length / 2), a = Math.floor(sr / hi), b = Math.min(Math.floor(sr / lo), W - 1);
    let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i];
    if (e / x.length < 2e-7) return [0, 0];
    let run = 0, best = -1, bv = 1; const d = new Float32Array(b + 2);
    for (let t = 1; t <= b + 1; t++) {
      let s = 0; for (let i = 0; i < W; i++) { const q = x[i] - x[i + t]; s += q * q; }
      run += s; d[t] = run ? s * t / run : 1;
    }
    for (let t = Math.max(a, 2); t <= b; t++) if (d[t] < .16 && d[t] <= d[t + 1]) { best = t; bv = d[t]; break; }
    if (best < 0) { for (let t = Math.max(a, 2); t <= b; t++) if (d[t] < bv) { bv = d[t]; best = t; } if (bv > .38) return [0, 1 - bv]; }
    const p = d[best - 1], q = d[best], r = d[best + 1] || q, sh = p + r - 2 * q ? (p - r) / (2 * (p + r - 2 * q)) : 0;
    return [sr / (best + Math.max(-.5, Math.min(.5, sh))), 1 - bv];
  }

  // Whole-clip analysis every 8 ms
  function analyze(x, sr, opt) {
    opt = opt || {};
    const k = opt.k || 1, top = opt.top || (k > 1.09 ? 5500 : 5000), rs = 2 * top;
    const y = resample(x, sr, rs), z = resample(x, sr, 16000);
    const hop = .008, n = Math.max(0, Math.floor((x.length / sr - .05) / hop)), wl = Math.round(.03 * rs), pl = 720;
    const f0 = [], per = [], rms = [], c = [];
    for (let i = 0; i < n; i++) {
      const t = .025 + i * hop, a = Math.round(t * rs - wl / 2), b = Math.round(t * 16000 - pl / 2);
      const fr = y.subarray(Math.max(0, a), Math.max(0, a) + wl), pf = z.subarray(Math.max(0, b), Math.max(0, b) + pl);
      let e = 0; for (const v of fr) e += v * v; e = Math.sqrt(e / fr.length); rms.push(e);
      const [p, q] = pf.length === pl ? pitchFrame(pf, 16000, 65, 420) : [0, 0]; f0.push(p); per.push(q);
      c.push(opt.noFormants || fr.length < wl ? [] : resonances(fr, rs, 10));
    }
    let mx = 0; for (const v of rms) mx = Math.max(mx, v);
    for (let i = 1; i < n - 1; i++) { const m = [f0[i - 1], f0[i], f0[i + 1]].sort((a, b) => a - b)[1]; if (m && f0[i] && Math.abs(log2(f0[i] / m)) > .4) f0[i] = m; }
    return { hop, t0: .025, n, f0, per, rms, max: mx, cands: c, fm: opt.noFormants ? [] : track(c, k), k };
  }

  // the main vowel of a short word: loudest voiced stretch
  function nucleus(A, drop) {
    const th = A.max * Math.pow(10, -(drop || 12) / 20), ok = A.rms.map((e, i) => e > th && A.f0[i] > 0);
    let bi = -1, bv = 0; A.rms.forEach((e, i) => { if (ok[i] && e > bv) { bv = e; bi = i; } });
    if (bi < 0) return null;
    let a = bi, b = bi;
    while (a > 0 && (ok[a - 1] || ok[a - 2])) a--;
    while (b < A.n - 1 && (ok[b + 1] || ok[b + 2])) b++;
    return [a, b];
  }

  // F1/F2 path across frames a..b, m points, median smoothed
  function path(A, a, b, m, trim) {
    const P = []; m = m || 5; const lo = trim ? trim[0] : .1, hi = trim ? trim[1] : .74; // the last quarter belongs to the next consonant
    for (let i = 0; i < m; i++) {
      const c = a + (b - a) * (lo + (hi - lo) * i / (m - 1)), w = [];
      for (let j = Math.max(a, Math.round(c) - 2); j <= Math.min(b, Math.round(c) + 2); j++) if (A.fm[j]) w.push(A.fm[j]);
      if (!w.length) { P.push(null); continue; }
      const md = q => w.map(v => v[q]).sort((x, y) => x - y)[w.length >> 1];
      P.push([md(0), md(1)]);
    }
    for (let i = 0; i < m; i++) if (!P[i]) P[i] = P.find((v, j) => v && j > i) || P.slice(0, i).reverse().find(Boolean) || null;
    return P[0] ? P : null;
  }

  // MFCC (13, no c0) with mean removal, 10 ms hop
  const mel = f => 2595 * Math.log10(1 + f / 700), imel = m => 700 * (Math.pow(10, m / 2595) - 1);
  let FB = null;
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let l = 2; l <= n; l <<= 1) {
      const a = -TAU / l, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += l) {
        let cr = 1, ci = 0;
        for (let j = 0; j < l / 2; j++) {
          const u = i + j, v = u + l / 2, xr = re[v] * cr - im[v] * ci, xi = re[v] * ci + im[v] * cr;
          re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  function mfcc(x, sr) {
    const y = resample(x, sr, 16000), N = 512, wl = 400, hop = 160, nf = 26;
    if (!FB) {
      const lo = mel(80), hi = mel(7000), pt = []; for (let i = 0; i < nf + 2; i++) pt.push(imel(lo + (hi - lo) * i / (nf + 1)) * N / 16000);
      FB = []; for (let i = 1; i <= nf; i++) { const r = []; for (let k = Math.ceil(pt[i - 1]); k <= pt[i + 1]; k++) r.push([k, k < pt[i] ? (k - pt[i - 1]) / (pt[i] - pt[i - 1]) : (pt[i + 1] - k) / (pt[i + 1] - pt[i])]); FB.push(r); }
    }
    const F = [];
    for (let s = 0; s + wl <= y.length; s += hop) {
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let i = 0; i < wl; i++) re[i] = (y[s + i] - (s + i ? .97 * y[s + i - 1] : 0)) * (.54 - .46 * Math.cos(TAU * i / (wl - 1)));
      fft(re, im);
      const e = FB.map(r => { let v = 1e-8; for (const [k, w] of r) v += w * (re[k] * re[k] + im[k] * im[k]); return Math.log(v); });
      const c = []; for (let q = 1; q <= 13; q++) { let v = 0; for (let i = 0; i < nf; i++) v += e[i] * Math.cos(Math.PI * q * (i + .5) / nf); c.push(v / (1 + .12 * q)); }
      c.push(e.reduce((a, b) => a + b, 0) / nf * 1.2); F.push(c);
    }
    if (!F.length) return F;
    for (let q = 0; q < F[0].length; q++) { let m = 0, s = 0; for (const f of F) m += f[q]; m /= F.length; for (const f of F) s += (f[q] - m) * (f[q] - m); s = Math.sqrt(s / F.length) + 1e-6; for (const f of F) f[q] = (f[q] - m) / s; }
    return F;
  }
  // map reference time -> player time
  function align(ref, refSr, usr, usrSr) {
    const A = mfcc(ref, refSr), B = mfcc(usr, usrSr), n = A.length, m = B.length;
    if (n < 5 || m < 5) return null;
    const D = [], bk = []; const dist = (a, b) => { let s = 0; for (let q = 0; q < a.length; q++) { const d = a[q] - b[q]; s += d * d; } return Math.sqrt(s); };
    for (let i = 0; i < n; i++) {
      D.push(new Float64Array(m).fill(1e12)); bk.push(new Uint8Array(m));
      for (let j = 0; j < m; j++) {
        const c = dist(A[i], B[j]);
        if (!i && !j) { D[0][0] = c; continue; }
        const d = i && j ? D[i - 1][j - 1] : 1e12, u = i ? D[i - 1][j] + .35 : 1e12, l = j ? D[i][j - 1] + .35 : 1e12, v = Math.min(d, u, l);
        D[i][j] = v + c; bk[i][j] = v === d ? 0 : v === u ? 1 : 2;
      }
    }
    const M = new Array(n).fill(0); let i = n - 1, j = m - 1;
    for (;;) { M[i] = j; if (!i && !j) break; const b = bk[i][j]; if (b === 0) { i--; j--; } else if (b === 1) i--; else j--; if (i < 0) i = 0; if (j < 0) j = 0; }
    return { map: t => { const k = Math.max(0, Math.min(n - 1, (t - .0125) / .01)), a = Math.floor(k), b = Math.min(n - 1, a + 1); return (M[a] + (M[b] - M[a]) * (k - a)) * .01 + .0125; }, cost: D[n - 1][m - 1] / (n + m) };
  }

  // time stretch without changing pitch (WSOLA). rate .7 = slower
  function stretch(x, sr, rate) {
    if (Math.abs(rate - 1) < .02) return x;
    const w = Math.round(.03 * sr), h = w >> 1, sk = Math.round(.008 * sr), n = Math.floor(x.length / rate), out = new Float32Array(n + w), nm = new Float32Array(n + w);
    let prev = 0;
    for (let o = 0; o + w < n + w; o += h) {
      let a = Math.round(o * rate), best = a, bv = -1e9;
      if (o) for (let d = -sk; d <= sk; d += 2) { const s = a + d; if (s < 0 || s + w >= x.length) continue; let c = 0; for (let i = 0; i < h; i += 4) c += x[s + i] * (x[prev + h + i] || 0); if (c > bv) { bv = c; best = s; } }
      for (let i = 0; i < w; i++) { const g = .5 - .5 * Math.cos(TAU * i / (w - 1)); out[o + i] += g * (x[best + i] || 0); nm[o + i] += g; }
      prev = best;
    }
    for (let i = 0; i < out.length; i++) if (nm[i] > .05) out[i] /= nm[i];
    return out.subarray(0, n);
  }

  function trimSilence(x, sr) {
    const w = Math.round(.02 * sr), e = []; for (let i = 0; i + w <= x.length; i += w) { let s = 0; for (let j = 0; j < w; j++) s += x[i + j] * x[i + j]; e.push(Math.sqrt(s / w)); }
    if (!e.length) return x;
    const so = [...e].sort((a, b) => a - b), floor = so[Math.floor(e.length * .1)], mx = so[Math.floor(e.length * .98)], th = Math.max(floor * 3, mx * .06);
    let a = e.findIndex(v => v > th), b = e.length - 1; while (b > 0 && e[b] <= th) b--;
    if (a < 0) return x;
    return x.subarray(Math.max(0, (a - 4) * w), Math.min(x.length, (b + 7) * w));
  }

  const bark = f => 26.81 * f / (1960 + f) - .53;
  const api = { resample, resonances, track, pitchFrame, analyze, nucleus, path, mfcc, align, stretch, trimSilence, bark };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DSP = api;
})(typeof window !== 'undefined' ? window : globalThis);

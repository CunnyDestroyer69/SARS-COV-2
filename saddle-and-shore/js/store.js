// Progress: saved in this browser at once, and in the player's private claude.ai storage when the page runs there.
const Store = (() => {
  const KEY = 'saddle-and-shore-1';
  const blank = () => ({ v: 1, xp: 0, days: {}, voice: 'deep', sfx: true, open: false, cal: null, f0: 0, stops: {}, best: {}, srs: {}, scenes: {}, reads: {}, exams: {}, missions: {}, seen: {}, at: 0 });
  let s = blank(), doc = null, ready = false, timer = 0, busy = false, again = false; const subs = [];
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v) s = { ...s, ...j }; } catch (e) { }
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const mx = (a, b) => { const r = { ...a }; for (const k in b) r[k] = Math.max(r[k] || 0, b[k] || 0); return r; };
  function merge(a, b) {
    const n = (b.at || 0) > (a.at || 0) ? b : a, r = { ...blank(), ...a, ...b, voice: n.voice, sfx: n.sfx, cal: n.cal || a.cal || b.cal, open: a.open || b.open };
    r.xp = Math.max(a.xp || 0, b.xp || 0); for (const k of ['days', 'best', 'scenes', 'reads', 'exams', 'missions', 'seen']) r[k] = mx(a[k] || {}, b[k] || {});
    r.stops = { ...a.stops }; for (const k in b.stops || {}) r.stops[k] = mx(r.stops[k] || {}, b.stops[k]);
    r.srs = { ...a.srs }; for (const k in b.srs || {}) if (!r.srs[k] || b.srs[k].d > r.srs[k].d) r.srs[k] = b.srs[k];
    r.at = Math.max(a.at || 0, b.at || 0); return r;
  }
  async function push() {
    if (!doc || !ready) return; if (busy) { again = true; return; } busy = true;
    try { await doc.set({ json: JSON.stringify(s), at: s.at }); } catch (e) { }
    busy = false; if (again) { again = false; push(); }
  }
  function save() { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } clearTimeout(timer); timer = setTimeout(push, 2500); subs.forEach(f => f()); }
  async function cloud() {
    if (!window.claude || !claude.use) return;
    try {
      const [u, db] = await Promise.all([claude.use('user'), claude.use('db')]); if (!u || !db) return; const id = await u.id(); if (!id) return;
      doc = db.doc(`data/users/${id}/progress`); const g = await doc.get(); if (g.metadata && g.metadata.fromCache && !g.exists) return;
      if (g.exists) { const j = JSON.parse(g.data().json || '{}'); if (j.v) { s = merge(s, j); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } subs.forEach(f => f()); } }
      ready = true; if (s.at) push();
    } catch (e) { }
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(timer); push(); } });
  const api = {
    get s() { return s; }, save, cloud, day, on: f => subs.push(f), reset() { s = blank(); s.at = Date.now(); save(); },
    xp(n) { s.xp += n; const d = day(); s.days[d] = (s.days[d] || 0) + n; save(); },
    streak() { let n = 0, d = new Date(); if (!s.days[day(d)]) d.setDate(d.getDate() - 1); while (s.days[day(d)]) { n++; d.setDate(d.getDate() - 1); } return n; },
    star(stop, act, n) { const o = s.stops[stop] = s.stops[stop] || {}; const was = o[act] || 0; if (n > was) o[act] = n; save(); return n > was; },
    best(k, v) { s.best[k] = Math.round(s.best[k] ? Math.max(s.best[k] * .7 + v * .3, v > s.best[k] ? s.best[k] * .4 + v * .6 : 0) : v); },
    // spaced repetition: id -> {b: box, d: due day number}
    review(id, ok) { const t = Math.floor(Date.now() / 864e5), q = s.srs[id] || { b: 0, d: 0 }; q.b = ok ? Math.min(6, q.b + 1) : 0; q.d = t + [0, 1, 2, 4, 8, 16, 32][q.b]; s.srs[id] = q; },
    due(p) { const t = Math.floor(Date.now() / 864e5); return Object.entries(s.srs).filter(([k, q]) => k.startsWith(p) && q.d <= t).sort((a, b) => a[1].b - b[1].b || a[1].d - b[1].d).map(e => e[0]); }
  };
  return api;
})();

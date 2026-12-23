/* What the app remembers. Kept in the artifact's private store when there is one,
   with a copy in this browser so it opens instantly and works offline. */
'use strict';
const STORE_KEY = 'grand-staff-v1';
const freshState = () => ({
  v: 1, at: 0, level: 0, course: {}, notes: {}, days: {}, log: [], drills: {}, pieces: {}, mine: {}, unlocked: 6, plan: null,
  set: { input: 'keys', volume: .9, click: .6, clickOn: true, sub: false, playhead: 'line', curtain: 0, names: false, zoom: 1, offset: 0, backing: false, labels: false, answer: 'letters', keySize: 1, scan: true },
});
const Store = {
  s: freshState(), db: null, uid: null, dirty: false, state: 'local',
  loadLocal() { try { const j = JSON.parse(localStorage.getItem(STORE_KEY)); if (j && j.v === 1) this.s = this.merge(freshState(), j); } catch { } },
  /** keep the best of both copies, so practising on two devices never loses anything */
  merge(a, b) {
    const wa = a.wiped || 0, wb = b.wiped || 0; if (wa !== wb) { const w = wa > wb ? a : b, o = w === a ? b : a; if ((o.at || 0) < Math.max(wa, wb)) return { ...freshState(), ...w, set: { ...freshState().set, ...w.set } }; }
    const newer = (b.at || 0) >= (a.at || 0) ? b : a, older = newer === b ? a : b, out = { ...older, ...newer };
    out.set = { ...freshState().set, ...older.set, ...newer.set }; out.course = { ...older.course, ...newer.course };
    out.notes = { ...a.notes }; for (const k in b.notes) if (!out.notes[k] || (b.notes[k].n || 0) >= out.notes[k].n) out.notes[k] = b.notes[k];
    out.days = { ...a.days }; for (const k in b.days) out.days[k] = Math.max(out.days[k] || 0, b.days[k]);
    const seen = new Set(); out.log = [...(a.log || []), ...(b.log || [])].filter(e => !seen.has(e.t + e.k) && seen.add(e.t + e.k)).sort((x, y) => x.t - y.t).slice(-600);
    out.drills = { ...older.drills }; for (const k in newer.drills) { const o = out.drills[k], n = newer.drills[k]; out.drills[k] = o ? { ...n, best: Math.max(o.best || 0, n.best || 0), runs: Math.max(o.runs || 0, n.runs || 0) } : n; }
    out.pieces = { ...older.pieces, ...newer.pieces }; for (const k in out.pieces) { const o = (older.pieces || {})[k], n = (newer.pieces || {})[k]; if (o && n) out.pieces[k] = { ...o, ...n, best: Math.max(o.best || 0, n.best || 0), plays: Math.max(o.plays || 0, n.plays || 0) }; }
    out.mine = { ...older.mine, ...newer.mine }; for (const k of newer.gone || []) delete out.mine[k]; out.gone = [...new Set([...(a.gone || []), ...(b.gone || [])])].slice(-200);
    out.unlocked = Math.max(a.unlocked || 6, b.unlocked || 6); out.at = Math.max(a.at || 0, b.at || 0); return out;
  },
  save() {
    this.s.at = Date.now(); this.dirty = true;
    clearTimeout(this.t1); this.t1 = setTimeout(() => { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.s)); } catch { } }, 150);
    if (this.db) { clearTimeout(this.t2); this.t2 = setTimeout(() => this.push(), 2500); }
  },
  flush() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.s)); } catch { } if (this.db && this.dirty) this.push(); },
  ref(name) { return this.db.doc(`data/users/${this.uid}/${name}`); },
  async push() {
    if (!this.db || this.busy || !this.dirty) return; this.busy = true; this.dirty = false;
    try {
      const { mine, ...rest } = this.s; await this.ref('progress').set(JSON.parse(JSON.stringify({ ...rest, log: rest.log.slice(-600) })));
      for (const id in mine) if (!this.sent[id] || this.sent[id] !== mine[id].saved) { const body = JSON.parse(JSON.stringify(mine[id])); if (JSON.stringify(body).length < 240000) await this.ref('piece-' + id).set({ piece: body }); this.sent[id] = mine[id].saved; }
      for (const id of this.s.gone || []) if (this.sent[id]) { await this.ref('piece-' + id).delete(); delete this.sent[id]; }
      this.state = 'saved';
    } catch (e) { this.dirty = true; this.state = e && (e.code === 'revoked' || e.code === 'not_granted') ? 'local' : 'waiting'; if (this.state === 'local') this.db = null; }
    this.busy = false; if (this.onstate) this.onstate(this.state); if (this.dirty && this.db) setTimeout(() => this.push(), 8000);
  },
  async connect() {
    this.sent = {}; if (!window.claude || !claude.use) return false;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return false;
      const id = await user.id(); if (!id) return false; this.uid = id;
      const snap = await db.collection('data/users/' + id).get(); if (snap.metadata.fromCache && snap.empty) return false;
      this.db = db; const remote = { mine: {} };
      for (const d of snap.docs) { const x = JSON.parse(JSON.stringify(d.data())); if (d.id === 'progress') Object.assign(remote, x); else if (d.id.startsWith('piece-') && x.piece) { remote.mine[d.id.slice(6)] = x.piece; this.sent[d.id.slice(6)] = x.piece.saved; } }
      if (remote.v === 1) { this.s = this.merge(this.s, { ...freshState(), ...remote }); }
      else if (Object.keys(remote.mine).length) this.s.mine = { ...remote.mine, ...this.s.mine };
      this.state = 'saved'; if (this.s.at) { this.dirty = true; this.push(); } try { localStorage.setItem(STORE_KEY, JSON.stringify(this.s)); } catch { }
      return true;
    } catch { return false; }
  },

  /* practice time: counts only while something is happening */
  touch() { const now = Date.now(); if (this.last && now - this.last < 45000) { const k = dayKey(); this.s.days[k] = (this.s.days[k] || 0) + (now - this.last) / 60000; } this.last = now; },
  minutes(k = dayKey()) { return this.s.days[k] || 0; },
  streak() { let n = 0; const d = new Date(); if (this.minutes(dayKey(d)) < 1) d.setDate(d.getDate() - 1); while (this.minutes(dayKey(d)) >= 1) { n++; d.setDate(d.getDate() - 1); } return n; },
  note(key, ok, ms) {
    const n = this.s.notes[key] ||= { n: 0, ok: 0, ms: 0 }; n.n++; const w = Math.max(.18, 1 / n.n);
    n.ok += ((ok ? 1 : 0) - n.ok) * w; if (ok && ms && ms < 15000) n.ms = n.ms ? n.ms + (ms - n.ms) * Math.max(.2, w) : ms;
  },
  weakness(key) { const n = this.s.notes[key]; if (!n) return 2.6; return .6 + (1 - n.ok) * 7 + clamp((n.ms - 1100) / 500, 0, 5) + (n.n < 4 ? 1.2 : 0); },
  add(k, x) { this.s.log.push({ t: Date.now(), k, ...x }); if (this.s.log.length > 600) this.s.log.splice(0, this.s.log.length - 600); this.save(); },
  /** move the reading level after a run; score is 0 to 100 */
  grade(level, score) { const s = this.s, cur = s.level || level; let d = score >= 95 ? .22 : score >= 88 ? .14 : score >= 78 ? .05 : score >= 62 ? -.02 : -.12; if (level < Math.floor(cur) && d > 0) d *= .3; if (level > Math.floor(cur) && d < 0) d *= .4; if (level > cur + 1 && d > 0) d *= 2; s.level = clamp(+(cur + d).toFixed(2), 1, 12.99); return s.level - cur; },
};

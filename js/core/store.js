// Progress lives in this browser only. Everything degrades gracefully if storage is blocked.
const KEY = 'parallax.v1';
let s = { v: 1, prog: {}, cards: {}, exams: [], last: null, run: null };
try { const raw = localStorage.getItem(KEY); if (raw) s = { ...s, ...JSON.parse(raw) }; } catch { /* private mode */ }
let timer;
const flush = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* full or blocked */ } };
export const save = () => { clearTimeout(timer); timer = setTimeout(flush, 250); listeners.forEach(f => f()); };
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
const listeners = new Set(); export const onSave = f => { listeners.add(f); return () => listeners.delete(f); };
export const state = s;
export const prog = id => (s.prog[id] ??= { read: 0, goals: [], gt: 0, ok: 0, n: 0, ex: {}, et: 0 });
/* 0..1: notes 10%, experiment goals 30%, quick checks 40%, exam questions 20% */
export function mastery(id) {
  const p = s.prog[id]; if (!p) return 0;
  const ex = Object.values(p.ex).reduce((a, b) => a + b, 0);
  return 0.1 * (p.read ? 1 : 0) + 0.3 * (p.gt ? p.goals.length / p.gt : 0) + 0.4 * Math.min(1, p.ok / 8) + 0.2 * (p.et ? Math.min(1, ex / p.et / 0.8) : 0);
}
export const dayNum = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
export const GAPS = [0, 1, 3, 7, 16, 35];
export function gradeCard(key, good) { const c = s.cards[key] || [0, 0]; const b = good ? Math.min(5, c[0] + 1) : 0; s.cards[key] = [b, dayNum() + GAPS[b]]; save(); }
export const exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify({ ...s, run: null }))));
export function importCode(code) { const d = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (d.v !== 1 || typeof d.prog !== 'object') throw new Error('bad code'); Object.assign(s, { prog: d.prog, cards: d.cards || {}, exams: d.exams || [], last: d.last || null }); flush(); listeners.forEach(f => f()); }
export function reset() { Object.assign(s, { prog: {}, cards: {}, exams: [], last: null, run: null }); flush(); listeners.forEach(f => f()); }

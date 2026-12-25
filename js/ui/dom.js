import { rich, inline } from '../core/rich.js';
export const $ = (s, r = document) => r.querySelector(s);
/* h('div.card', {onclick, html, ...}, ...children) */
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
  if (props !== undefined && props !== null && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null) continue;
    if (k.startsWith('aria')) { el.setAttribute(k, String(v)); continue; }
    if (v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v; else if (k === 'class') el.className += ' ' + v; else if (k === 'style') el.style.cssText = v; else if (k in el && k !== 'list' && k !== 'form') el[k] = v; else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false)); return el;
}
export const R = (s, cls = 'prose') => h('div.' + cls, { html: rich(s) });
export const I = (s, tag = 'span') => h(tag, { html: inline(s) });
export const key = (label, onclick, cls = '', o = {}) => h('button.key' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: 'button', onclick, ...o }, label);
// decorative: the percentage or score is always printed beside it
export const bar = v => h('span.bar', { 'aria-hidden': true }, h('i', { style: `transform:scaleX(${v})` }));
let tHost; export function toast(msg, kind = '') { tHost ??= document.body.appendChild(h('div.toasts', { role: 'status', 'aria-live': 'polite' })); const t = h('div.toast' + (kind ? '.' + kind : ''), I(msg)); tHost.append(t); setTimeout(() => t.classList.add('out'), 3400); setTimeout(() => t.remove(), 3800); while (tHost.children.length > 3) tHost.firstChild.remove(); }
export const rnd = { int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick: a => a[Math.floor(Math.random() * a.length)] };
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* two-step button for anything destructive */
export function confirmKey(label, sure, fn) { let t; const b = key(label, () => { if (b.dataset.arm) { clearTimeout(t); delete b.dataset.arm; b.textContent = label; fn(); } else { b.dataset.arm = 1; b.textContent = sure; t = setTimeout(() => { delete b.dataset.arm; b.textContent = label; }, 4000); } }); return b; }
export function tabs(items, active, onpick, name) {
  const btns = items.map(([k, l]) => h('button.tab', { type: 'button', role: 'tab', id: `${name}-${k}`, 'aria-selected': k === active, tabIndex: k === active ? 0 : -1, onclick: () => pick(k) }, l));
  const el = h('div.tabs', { role: 'tablist', 'aria-label': name, onkeydown: e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = items.findIndex(x => x[0] === cur), j = (i + d + items.length) % items.length; pick(items[j][0]); btns[j].focus(); } }, btns); let cur = active;
  const pick = k => { cur = k; btns.forEach((b, i) => { const on = items[i][0] === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }); onpick(k); };
  el.pick = pick; return el;
}

// Live graph shown on the deck and mirrored on the wall display inside the chamber.
import { PLOT, num } from './kit.js';
const F = '"IBM Plex Sans", "Segoe UI", sans-serif';
export class Plot {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.hover = null;
    canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); this.hover = (e.clientX - r.left) / r.width; });
    canvas.addEventListener('pointerleave', () => { this.hover = null; });
  }
  draw(d) {
    const { c, g } = this, css = c.clientWidth || 300, csh = c.clientHeight || 180, k = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(css * k) || c.height !== Math.round(csh * k)) { c.width = Math.round(css * k); c.height = Math.round(csh * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#14181b'; g.fillRect(0, 0, css, csh);
    if (!d) return;
    const L = 46, R = css - 12, multi = d.s.filter(s => s.n).length > 1, T = multi ? 40 : 26, B = csh - 34;
    let [x0, x1] = d.x, [y0, y1] = d.y; if (y1 - y0 < 1e-9) y1 = y0 + 1; if (x1 - x0 < 1e-9) x1 = x0 + 1;
    const X = x => L + (x - x0) / (x1 - x0) * (R - L), Y = y => B - (y - y0) / (y1 - y0) * (B - T);
    const nice = (span, n) => { const p = 10 ** Math.floor(Math.log10(span / n)), m = span / n / p; return p * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); };
    const dx = nice(x1 - x0, 5), dy = nice(y1 - y0, 4), f = v => { const s = +v.toPrecision(5); return Math.abs(s) >= 1e4 || (s && Math.abs(s) < 1e-3) ? num(s, 2) : String(s).replace('-', '−'); };
    g.font = `400 11px ${F}`; g.lineWidth = 1; g.strokeStyle = '#2b3338'; g.fillStyle = '#a9b6bc'; g.textBaseline = 'middle'; g.textAlign = 'right';
    g.beginPath(); for (let y = Math.ceil(y0 / dy - 1e-6) * dy; y <= y1 + 1e-9; y += dy) { g.moveTo(L, Y(y)); g.lineTo(R, Y(y)); g.fillText(f(y), L - 6, Y(y)); } g.stroke();
    g.textAlign = 'center'; for (let x = Math.ceil(x0 / dx - 1e-6) * dx; x <= x1 + 1e-9; x += dx) if (X(x) < R - 4) g.fillText(f(x), X(x), B + 10);
    g.strokeStyle = '#66747b'; g.beginPath(); g.moveTo(L, y0 < 0 && y1 > 0 ? Y(0) : B); g.lineTo(R, y0 < 0 && y1 > 0 ? Y(0) : B); if (x0 < 0 && x1 > 0) { g.moveTo(X(0), T); g.lineTo(X(0), B); } g.stroke();
    g.fillStyle = '#dfe6e9'; g.font = `500 12px ${F}`; g.textAlign = 'left'; g.fillText(d.yl || '', 8, 13); g.textAlign = 'right'; g.fillText(d.xl || '', R, csh - 9);
    g.save(); g.beginPath(); g.rect(L, T - 4, R - L + 6, B - T + 8); g.clip();
    d.s.forEach((s, i) => {
      const col = s.c || PLOT[i % 4]; g.strokeStyle = g.fillStyle = col; g.lineWidth = 2; g.lineJoin = 'round';
      const pts = s.f ? Array.from({ length: 160 }, (_, j) => { const x = x0 + (x1 - x0) * j / 159; return [x, s.f(x)]; }) : s.p;
      if (s.bars) { const bw = Math.max(2, (R - L) / (x1 - x0) * (s.w || 1) - 2); pts.forEach(([x, y, c2]) => { g.fillStyle = c2 || col; g.beginPath(); g.roundRect(X(x) - bw / 2, Y(y), bw, Math.max(0, Y(Math.max(0, y0)) - Y(y)), [Math.min(4, bw / 2), Math.min(4, bw / 2), 0, 0]); g.fill(); }); return; }
      if (s.dots) { pts.forEach(([x, y, e]) => { if (e) { g.beginPath(); g.moveTo(X(x), Y(y - e)); g.lineTo(X(x), Y(y + e)); g.stroke(); } g.beginPath(); g.arc(X(x), Y(y), 4, 0, 7); g.fill(); }); return; }
      if (s.dash) g.setLineDash([5, 5]);
      g.beginPath(); let pen = false; pts.forEach(([x, y]) => { if (!Number.isFinite(y) || y > y1 + 9 * (y1 - y0) || y < y0 - 9 * (y1 - y0)) { pen = false; return; } pen ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); pen = true; }); g.stroke(); g.setLineDash([]);
    });
    (d.m || []).forEach(m => { g.fillStyle = '#fff'; g.strokeStyle = '#14181b'; g.lineWidth = 2; g.beginPath(); g.arc(X(m[0]), Y(m[1]), 5, 0, 7); g.fill(); g.stroke(); });
    g.restore();
    if (multi) { let lx = L; g.font = `500 11px ${F}`; g.textAlign = 'left'; d.s.forEach((s, i) => { if (!s.n) return; g.fillStyle = s.c || PLOT[i % 4]; g.fillRect(lx, 27, 12, 3); g.fillStyle = '#dfe6e9'; g.fillText(s.n, lx + 16, 29); lx += 28 + g.measureText(s.n).width; }); }
    if (this.hover !== null) {
      const x = x0 + (this.hover * css - L) / (R - L) * (x1 - x0);
      if (x >= x0 && x <= x1) {
        const at = s => { if (s.f) return s.f(x); let b = null, bd = 1e99; for (const q of s.p) { const D = Math.abs(q[0] - x); if (D < bd) { bd = D; b = q; } } return b && b[1]; };
        const txt = [`${f(+x.toPrecision(3))}`, ...d.s.filter(s => !s.dash || s.n).map(s => { const v = at(s); return (s.n ? s.n + ' ' : '') + (Number.isFinite(v) ? num(v) : '—'); })].join('   ');
        g.strokeStyle = '#dfe6e9'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(x), T); g.lineTo(X(x), B); g.stroke();
        g.font = `500 12px ${F}`; const w = g.measureText(txt).width + 14, bx = Math.min(R - w, Math.max(L, X(x) - w / 2));
        g.fillStyle = '#f1f2ee'; g.beginPath(); g.roundRect(bx, B - 26, w, 21, 4); g.fill(); g.fillStyle = '#14181b'; g.textAlign = 'left'; g.fillText(txt, bx + 7, B - 15);
      }
    }
  }
}

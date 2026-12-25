// Tiny text format: $inline$ and $$display$$ math, **bold**, "- " bullets, "1. " steps, blank line = new paragraph.
import katex from '../../vendor/katex.js';
const cache = new Map();
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function tex(src, display = false) {
  const k = (display ? 'D' : 'I') + src;
  if (!cache.has(k)) {
    let h; try { h = katex.renderToString(src, { displayMode: display, throwOnError: true, strict: false }); } catch (e) { h = `<code class="texerr">${esc(src)}</code>`; }
    cache.set(k, h);
  }
  return cache.get(k);
}
export function inline(s) {
  const m = [];
  const t = String(s).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, d, i) => (m.push(d ? `<span class="dm">${tex(d, true)}</span>` : tex(i)), `\u0001${m.length - 1}\u0001`));
  return esc(t).replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, ' ').replace(/\u0001(\d+)\u0001/g, (_, i) => m[i]);
}
export function rich(s) {
  return String(s).trim().split(/\n\s*\n/).map(b => {
    b = b.trim();
    if (/^\$\$[^$]+\$\$$/.test(b)) return `<div class="dm">${tex(b.slice(2, -2), true)}</div>`;
    const lines = b.split('\n').map(l => l.trim());
    if (lines.length > 2 && lines.every(l => l.startsWith('|'))) {
      const rows = lines.filter(l => !/^\|[-\s|:]+\|$/.test(l)).map(l => l.slice(1, -1).split('|').map(c => inline(c.trim())));
      return `<div class="tw"><table><thead><tr>${rows[0].map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    const take = re => { const items = []; let intro = []; lines.forEach(l => re.test(l) ? items.push(l.replace(re, '')) : items.length ? items.push(items.pop() + ' ' + l) : intro.push(l)); return [intro.join(' '), items]; };
    for (const [re, tag] of [[/^- /, 'ul'], [/^\d+\. /, 'ol']]) if (lines.some(l => re.test(l))) { const [i, it] = take(re); return (i ? `<p>${inline(i)}</p>` : '') + `<${tag}>${it.map(x => `<li>${inline(x)}</li>`).join('')}</${tag}>`; }
    return `<p>${inline(b)}</p>`;
  }).join('');
}
/* LaTeX-friendly number: 3 s.f. by default, scientific form when it helps */
export function sci(x, sf = 3) {
  if (x === 0) return '0'; const a = Math.abs(x);
  if (a >= 1e4 || a < 0.01) { const [m, e] = x.toExponential(sf - 1).split('e'); return `${m}\\times10^{${+e}}`; }
  return a >= 10 ** (sf - 1) ? String(Math.round(x * 10 ** Math.max(0, sf - 1 - Math.floor(Math.log10(a)))) / 10 ** Math.max(0, sf - 1 - Math.floor(Math.log10(a)))) : x.toPrecision(sf);
}

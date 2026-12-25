// Mounts every experiment in a real browser, runs it, exercises each control and checks goals.
// node tests/labs.cjs [ids] [--shots dir] [--shard 1/3]
const { chromium } = require('playwright');
(async () => {
  const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
  const shots = opt('--shots'), [sh, of] = (opt('--shard') || '1/1').split('/').map(Number), only = args[0]?.split(',');
  const port = 8120 + sh, { serve } = await import('./serve.mjs'), srv = await serve(port);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 860, height: 560 } }); let errs = [];
  pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|WebGL/i.test(m.text())) errs.push(m.text()); }); pg.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 500)));
  await pg.goto(`http://localhost:${port}/tests/bench.html`); await pg.waitForFunction(() => window.ready); let bad = 0;
  const ids = (only || await pg.evaluate(() => IDS)).filter((_, i) => i % of === sh - 1);
  for (const id of ids) {
    errs = [];
    const r = await pg.evaluate(async id => {
      const out = { probs: [] }, bad = m => out.probs.push(m); let n;
      try { n = await go(id); } catch (e) { bad('mount: ' + e.stack.slice(0, 400)); return out; }
      E.paused = true; const d = V.def, s = V.sim, p = V.p, chk = w => { try { const rd = s.read(p); rd.forEach(([l, v]) => { if (typeof v === 'number' && Number.isNaN(v)) (id === 'x1' || l.startsWith('P(') || bad(w + ' NaN readout ' + l)); }); const pl = s.plot?.(p); if (!pl) bad(w + ' no plot'); else { if (![...pl.x, ...pl.y].every(Number.isFinite)) bad(w + ' plot range ' + pl.x + ' ' + pl.y); } } catch (e) { bad(w + ' read/plot: ' + e.stack.slice(0, 300)); } };
      chk('start'); d.goals.forEach(([t, f], i) => { try { if (f(p, s)) bad('goal ' + i + ' already met: ' + t); } catch (e) { bad('goal ' + i + ' throws ' + e.message); } });
      const run = (n, w) => { try { for (let i = 0; i < n; i++) { V.time += 1 / 60; s.step(1 / 60, V.p, V.time); } } catch (e) { bad(w + ' step: ' + e.stack.slice(0, 300)); } };
      run(120, 'default'); chk('after 2 s');
      const base = { ...p };
      for (const c of d.ctl) { const set = v => { try { V.change(c.k, v); run(20, c.k + '=' + v); chk(c.k + '=' + v); } catch (e) { bad(c.k + '=' + v + ' change: ' + e.stack.slice(0, 300)); } };
        if (c.t === 'range') { set(c.min); set(c.max); set(base[c.k]); } else if (c.t === 'sel') { for (let v = 0; v < c.opts.length; v++) { set(v); for (const q of d.ctl) if (q.t === 'btn') { try { V.press(q.k); run(40, 'press ' + q.k); } catch (e) { bad('press ' + q.k + ': ' + e.stack.slice(0, 300)); } } chk(c.k + '=' + v + ' pressed'); } set(base[c.k]); } else { try { V.press(c.k); run(60, 'press ' + c.k); chk('press ' + c.k); } catch (e) { bad('press ' + c.k + ': ' + e.stack.slice(0, 300)); } } }
      out.tris = E.r.info.render.triangles; out.calls = E.r.info.render.calls; await go(id); E.paused = false; return out;
    }, id);
    if (shots) { await pg.waitForTimeout(900); await pg.screenshot({ path: `${shots}/${id}.png` }); }
    if (errs.length || r.probs.length) { bad++; console.log('FAIL', id, [...new Set([...r.probs, ...errs])].slice(0, 8).join('\n   ')); } else console.log('ok  ', id, r.tris, 'tris', r.calls, 'calls');
  }
  await b.close(); srv.close(); console.log(bad ? bad + ' labs with problems' : 'all labs pass'); process.exit(bad ? 1 : 0);
})();

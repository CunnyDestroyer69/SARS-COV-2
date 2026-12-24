// Exercise cards. Each card draws into `st`, then resolves with {s: 0..1} through ctx.done().
const KEYS = {
  t1: ['PRICE', 'FIRE'], t2: ['PEN'], t3: ['DRESS', 'KIT', 'TRAP', 'PEN'], t4: ['FACE', 'GOAT', 'GOOSE'], t5: ['THOUGHT', 'CHOICE', 'FIRE'], t6: ['FLEECEL', 'FACEL', 'GOOSEL', 'NURSE', 'START', 'NORTH'], t12: ['PRICE', 'PEN'],
  n1: ['KIT'], n2: ['DRESS', 'PEN'], n3: ['TRAP'], n4: ['STRUT', 'START', 'NURSE'], n6: ['NEAR', 'SQUARE'], n7: ['FACE', 'PRICE', 'GOAT', 'MOUTH'], n8: ['GOOSE', 'GOOSEL'], n12: ['KIT', 'DRESS', 'PEN'], b3: ['KIT']
};
const LAZY = /^(a|an|the|of|to|for|can|and|or|at|as|them|from|was|some|there's)$/i;
const SPOT = {
  t1: ['Tap every word with a flat I.'], t2: ['Tap every word where E turns into I.'], t6: ['Tap every word with a growled R.', w => /r/i.test(w) && !/^r/i.test(w)], t7: ['Tap every word that gets smushed or loses its G.', w => /in'$|y'all|ain't|lemme|gimme|kinda|fixin/i.test(w)], t8: ['Tap every word that lands on its front beat, or swaps Z for D.', w => /^(police|insurance|umbrella|hotel|guitar|tv|july|thanksgiving|cement|display|isn't|wasn't|doesn't|business)$/i.test(w)], t12: ['Tap the words you would give a light Texan touch.'],
  n1: ['Tap every word with the short, dull I.'], n2: ['Tap every word with the raised E.'], n5: ['Tap every word that loses an R at the end.', w => /(r|re|rs|res)$/i.test(w) || /^(park|carpark|farm|after)$/i.test(w)], n6: ['Tap every word with the beer and bear sound.'], n12: ['Tap the words you would give a light Kiwi touch.'],
  b1: ['Tap every word that starts with round lips.', w => /^(w(?!ho\b|rite|rote)|one|every?one)/i.test(w) && !/^every/i.test(w)], b2: ['Tap every word with a TH in it.', w => /th/i.test(w) && !/^thurs.*xx/.test(w)], b3: ['Tap every word with the loose "ih".'], b4: ['Tap every word that starts with S plus a consonant.', w => /^s(?!h)[bcdfghjklmnpqrtvwxz]/i.test(w)], b5: ['Tap the small words that go weak and lazy.', w => LAZY.test(w)], b7: ['Tap every word with a soft NG.', w => /ng/i.test(w)], b8: ['Tap every word that links onto the next one.', null, 1]
};
const CHAL = { t1: 'spot', t2: 'spot', t3: 'ride', t4: 'live', t5: 'live', t6: 'sort', t7: 'spot', t8: 'spot', t9: 'ride', t10: 'trade', t11: 'dash', t12: 'spot', n1: 'spot', n2: 'spot', n3: 'dash', n4: 'live', n5: 'spot', n6: 'spot', n7: 'live', n8: 'sort', n9: 'sort', n10: 'surf', n11: 'live', n12: 'trade', b1: 'sort', b2: 'sort', b3: 'sort', b4: 'spot', b5: 'spot', b6: 'ride', b7: 'spot', b8: 'spot' };
const CHALNAME = {
  tx: { spot: ['Branding time', 'Mark the words that carry the brand.'], ride: ['Bull ride', 'Hold on through every long vowel.'], live: ['Vowel corral', 'Steer the steer with your voice.'], sort: ['Cutting gate', 'Send each word through the right gate.'], dash: ['Round-up', 'Sixty seconds. Rope all you can.'], trade: ['The auction', 'Know the phrase, win the bid.'] },
  nz: { spot: ['Raddle the mob', 'Mark the words that change.'], live: ['Vowel cove', 'Sail the tinny with your voice.'], sort: ['Drafting gate', 'Send each word to the right pen.'], dash: ['Muster', 'Sixty seconds. Bring in the lot.'], trade: ['The honesty box', 'Know the phrase, fill the box.'], surf: ['Catch the rise', 'Ride the pitch to the top of the wave.'] },
  base: { spot: ['Trail signs', 'Find the words that matter.'], ride: ['Drum circle', 'Press on every strong beat.'], sort: ['Two creeks', 'Which side does the word belong on?'] }
};
const vkeys = id => KEYS[id] || null;
const scorable = (w, key) => !!(Score.T[w.acc] || {})[key] && key;

const Cards = {
  // ---- hear a word, find the animal wearing it ----
  hunt(w, stop, set, ans, o = {}) {
    return async (st, cx) => {
      const acc = stop.lightStop ? w.light : w.acc, id = w.id, spr = id === 'tx' ? () => Art.steer(...pick([['#9a4a26', '#7a3519'], ['#c98d56', '#a56d3b'], ['#5b3324', '#432317']])) : id === 'nz' ? () => Art.sheep() : () => Art.fish(pick(['#e58a6a', '#6fa8a0', '#d9a44a']));
      const v = pick([w.deep, w.bright]), get = () => Snd.find(acc, v, ans, id), opts = mix(set); let tries = 0, done = false;
      const herd = h('div.herd.n' + opts.length, opts.map((t, i) => h('button.beast', { type: 'button', style: `--d:${(-i * .7).toFixed(1)}s`, 'aria-label': plain(t), onclick: e => go(t, e.currentTarget) }, h('span.sp', { html: spr() }), h('span.tag', plain(t)))));
      st.append(h('div.field.' + id, h('p.ask', id === 'tx' ? 'Rope the word you hear.' : id === 'nz' ? 'Muster the word you hear.' : 'Catch the word you hear.'), herd), h('div.row.mid', hear('Play again', get, { cls: 'btn' }), hear('Slow', get, { rate: .65 })));
      cx.keys(opts.map((t, i) => () => herd.children[i].click()));
      setTimeout(async () => { if (st.isConnected && !done) { const c = await get(); c && st.isConnected && Snd.play(c); } }, 350);
      async function go(t, el) {
        if (done || el.classList.contains('no')) return; tries++;
        if (t === ans) {
          done = true; el.classList.add('yes'); [...herd.children].forEach(b => b !== el && b.classList.add('dim')); Snd.fx.good(id); burst(el, 12); Store.review(`${id}:h:${stop.id}:${ans}`, tries === 1); if (o.dash) { await wait(420); return cx.done({ s: tries === 1 ? 1 : 0 }); }
          await wait(tries === 1 ? 750 : 400); if (tries > 1) { await cx.next(`It was "${plain(ans)}". Tap the others to compare, then move on.`, () => { [...herd.children].forEach((b, i) => { b.classList.remove('dim', 'no'); b.onclick = async () => { const c = await Snd.find(acc, v, opts[i], id); Snd.play(c); }; }); }); } cx.done({ s: tries === 1 ? 1 : tries === 2 ? .4 : .1 });
        } else { el.classList.add('no'); Snd.fx.bad(); if (o.dash) { done = true; [...herd.children].find((b, i) => opts[i] === ans).classList.add('yes'); Store.review(`${id}:h:${stop.id}:${ans}`, false); await wait(800); return cx.done({ s: 0 }); } await wait(350); const a = await Snd.find(acc, v, t, id), b = await get(); if (await Snd.play(a)) { await wait(220); if (!done) Snd.play(b); } }
      }
    };
  },
  // ---- two voices, same word: which one has the accent? ----
  duel(w, stop, raw, line) {
    return async (st, cx) => {
      const acc = stop.lightStop ? w.light : w.acc, v = pick([w.deep, w.bright]), first = Math.random() < .5, accs = first ? [acc, w.std] : [w.std, acc]; let done = false, busy = false;
      const spr = w.id === 'nz' ? () => Art.gull() : i => Art.bottle(i ? '#b0682c' : '#3d7a5a');
      const row = h('div.shelf.' + w.id, [0, 1].map(i => h('button.target', { type: 'button', 'aria-label': `Voice ${i + 1}`, onclick: () => go(i) }, h('span.sp', { html: spr(i) }), h('b', i ? 'Second' : 'First'))));
      const both = async () => { if (busy) return; busy = true; for (const i of [0, 1]) { if (!st.isConnected) return; const c = await Snd.find(accs[i], v, raw, w.id); row.children[i].classList.add('hop'); await Snd.play(c); row.children[i] && row.children[i].classList.remove('hop'); await wait(260); } busy = false; };
      st.append(h('div.field.' + w.id + '.duel', h('p.ask', w.id === 'nz' ? 'Which voice is the Kiwi? Throw that gull a chip.' : 'Which voice is the Texan? Knock that bottle down.'), h('p.big' + (line ? '.ln' : ''), plain(raw)), row), h('div.row.mid', h('button.btn', { type: 'button', onclick: both }, ic('play'), 'Play both again')));
      cx.keys([() => go(0), () => go(1)]); setTimeout(both, 350);
      async function go(i) {
        if (done) return; done = true; Snd.stop(); const ok = accs[i] === acc, el = row.children[i], right = row.children[accs.indexOf(acc)]; if (ok) { el.classList.add(w.id === 'nz' ? 'fed' : 'hit'); w.id === 'nz' ? Snd.fx.whoosh() : Snd.fx.smash(); setTimeout(() => Snd.fx.good(w.id), 180); burst(el, 14); } else { el.classList.add('miss'); right.classList.add('yes'); Snd.fx.bad(); }
        Store.review(`${w.id}:d:${stop.id}:${raw}`, ok); await wait(ok ? 900 : 500); if (!ok) { const c = await Snd.find(acc, v, raw, w.id); await Snd.play(c, { rate: .8 }); await cx.next(`That was the plain one. The ${WORLD[w.id].adj} voice was ${accs.indexOf(acc) ? 'second' : 'first'}.`); } cx.done({ s: ok ? 1 : 0 });
      }
    };
  },
  // ---- which sound family? ----
  sort(w, stop, raw, right, names) {
    return async (st, cx) => {
      const v = pick([w.deep, w.bright]), get = () => Snd.find(w.acc, v, raw, w.id); let done = false;
      const pens = h('div.pens', names.map((n, i) => h('button.pen', { type: 'button', onclick: () => go(i) }, h('b', n), h('small', stop.sets[i].w.slice(0, 2).map(plain).filter(x => x !== plain(raw)).slice(0, 1).map(x => 'like ' + x).join('')))));
      const spr = w.id === 'tx' ? Art.steer() : w.id === 'nz' ? Art.sheep() : Art.fish(), an = h('div.walker', h('span.sp', { html: spr }), h('span.tag', w.id === 'base' ? '?' : plain(raw)));
      st.append(h('div.field.' + w.id, h('p.ask', w.id === 'base' ? 'Listen. Which side?' : 'Which gate?'), an, pens), h('div.row.mid', hear('Play again', get, { cls: 'btn' }), hear('Slow', get, { rate: .65 }))); cx.keys(names.map((_, i) => () => go(i)));
      setTimeout(async () => { const c = await get(); c && st.isConnected && !done && Snd.play(c); }, 300);
      async function go(i) { if (done) return; done = true; const ok = i === right; an.querySelector('.tag').textContent = plain(raw); pens.children[right].classList.add('yes'); if (!ok) pens.children[i].classList.add('no'); an.classList.add('go'); an.style.setProperty('--to', ((right + .5) / names.length - .5) * 100 + '%'); ok ? Snd.fx.good(w.id) : Snd.fx.bad(); Store.review(`${w.id}:o:${stop.id}:${raw}`, ok); await wait(700); if (!ok) { await Snd.play(await get(), { rate: .8 }); await cx.next(`"${plain(raw)}" belongs with ${names[right]}.`); } cx.done({ s: ok ? 1 : 0 }); }
    };
  },
  // ---- say one word ----
  say(w, stop, raw, set) {
    return async (st, cx) => {
      const acc = stop.lightStop ? w.light : w.acc, v = voiceOf(w), ref = await Snd.find(acc, v, raw, w.id); if (!ref) return cx.done({ s: null });
      const key = (ref.s.find(s => (vkeys(stop.id) || []).includes(s[4])) || ref.s[0] || [])[4], can = scorable(w, key) && ref.s.length > 0 && w.id !== 'base' || (w.id === 'base' && stop.id === 'b3' && scorable(w, key)), out = h('div.result'); let best = null, used = false;
      const wd = ref.w[0], re = wd && wd[4] ? ref.w.map(x => x[3]).join(' ') : '';
      const play = h('div.row.mid', hear(w.id === 'base' ? 'Hear it' : WORLD[w.id].adj, async () => ref, { cls: 'btn' }), hear('Slow', async () => ref, { rate: .6 }), w.std !== acc ? hear('Plain', () => Snd.find(w.std, v, raw, w.id)) : null);
      const rec = recorder({ label: 'Tap and say it', max: 3.2, quiet: .55, nomic: rate, onTake: async t => {
        used = true; out.replaceChildren(h('p.busy', 'Listening back…')); await wait(30); let r = null; try { r = Score.word(await Snd.ref24(ref), ref, t.x, t.sr, acc, Store.s.cal, vkeys(stop.id) || undefined); if (r && r.f0) Store.s.f0 = Math.round(r.f0); } catch (e) { }
        const mine = hear('You', async () => 1, { cls: 'btn.ghost' }), ab = h('div.row.mid', h('button.btn.ghost', { type: 'button', onclick: () => Snd.raw(t.x, t.sr, { gain: norm(t.x) }) }, ic('play'), 'You'), hear('Model', async () => ref), h('button.btn.ghost', { type: 'button', onclick: async () => { if (await Snd.raw(t.x, t.sr, { gain: norm(t.x) })) { await wait(200); Snd.play(ref); } } }, ic('play'), 'Back to back'));
        if (r && r.score != null && can) {
          best = Math.max(best || 0, r.score); Store.best(`${w.id}:${key}`, r.score); r.score >= 75 ? Snd.fx.good(w.id) : Snd.fx.tap();
          out.replaceChildren(h('div.scored', h('div.sc', h('b', String(r.score)), h('small', 'vowel match')), h('div.sr', r.dial != null ? dialBar(w.id, r.dial) : null, h('p.tip', r.tip))), vowelPlot(w.id, r), ab); if (r.score >= 82) burst(rec.btn); cx.ready(r.score >= 60 ? 'Next word' : 'Move on'); reveal(out);
        } else { out.replaceChildren(ab, selfRate(s => { best = Math.max(best || 0, s * 100); cx.ready('Next word'); }, 'Play them back to back. How close was it?')); }
      } });
      function rate() { out.replaceChildren(selfRate(s => { best = s * 100; used = true; cx.ready('Next word'); }, 'Say it out loud after the voice. How close was it?')); }
      st.append(h('div.wordcard', set ? h('p.eyebrow', set.n) : null, h('p.huge', plain(raw)), re ? h('p.resp', 'say it like ', h('b', re)) : null, play, rec, out)); cx.skip('Skip'); Snd.play(ref); await cx.go;
      if (best != null) Store.review(`${w.id}:s:${stop.id}:${raw}`, best >= 60); cx.done({ s: best == null ? null : best / 100 });
    };
  },
  // ---- shadow a whole line ----
  line(w, raw, o = {}) {
    return async (st, cx) => {
      const acc = o.acc || w.acc, v = o.v || voiceOf(w), ref = await Snd.find(acc, v, raw, w.id); if (!ref) return cx.done({ s: null });
      const L = textLine(raw, ref, { focus: o.keys }), who = whoSays(w, v) || Object.keys(w.cast)[0], f = face(who, 'sm'), tick = (t, lv) => { L.tick(t); f.say(t, lv); }, out = h('div.result'); let best = null;
      const std = w.std !== acc && o.std !== false ? hear('Plain', () => Snd.find(w.std, v, raw, w.id), { tick: (t, lv) => f.say(t, lv) }) : null;
      const rec = recorder({ label: 'Tap, then say the line', max: Math.max(5, ref.d * 2.6), quiet: 1, nomic: rate, onTake: async t => {
        out.replaceChildren(h('p.busy', 'Listening back…')); await wait(40); let R = null; try { R = Score.sentence(await Snd.ref24(ref), ref, t.x, t.sr, acc, Store.s.cal); if (R && R.f0) Store.s.f0 = Math.round(R.f0); } catch (e) { }
        const ab = h('div.row.mid', h('button.btn.ghost', { type: 'button', onclick: () => Snd.raw(t.x, t.sr, { gain: norm(t.x) }) }, ic('play'), 'You'), hear('Model', async () => ref, { tick }), h('button.btn.ghost', { type: 'button', onclick: async () => { if (await Snd.raw(t.x, t.sr, { gain: norm(t.x) })) { await wait(250); Snd.play(ref, { tick }); } } }, ic('play'), 'Back to back'));
        if (!R) { out.replaceChildren(ab, selfRate(s => { best = s * 100; cx.ready(); })); return; }
        const ks = o.keys, V = R.vow.filter(q => !ks || ks.includes(q.key)), use = V.length ? V : R.vow, vs = use.length ? Math.min(100, Math.round(4 + 1.12 * use.reduce((a, q) => a + q.score, 0) / use.length)) : null, parts = [vs, R.rhythm, R.melody].filter(x => x != null), all = parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length) : 50;
        best = Math.max(best || 0, all); for (const q of use) Store.best(`${w.id}:${q.key}`, q.score); if (R.rhythm != null) Store.best(`${w.id}:rhythm`, R.rhythm); Store.best(`${w.id}:melody`, R.melody);
        L.words.forEach(s => s.classList.remove('hi', 'lo')); for (const q of use) if (L.fits) L.words[q.w].classList.add(q.score >= 55 ? 'hi' : 'lo');
        const worst = use.length ? use.reduce((a, b) => b.score < a.score ? b : a) : null, tips = [];
        if (worst && worst.score < 55) tips.push([worst.score, `Word to fix: "${ref.w[worst.w][0]}". ${worst.tip}`]);
        if (R.rhythm != null && R.rhythm < 62) { const T = R.tempo, U = ref.w.map(x => R.at(x[2]) - R.at(x[1])), a = U.reduce((x, y) => x + y, 0), b = ref.w.reduce((x, y) => x + y[2] - y[1], 0); let k = 0, g = 0; ref.w.forEach((x, i) => { const z = (x[2] - x[1]) / b - U[i] / a; if (z > g) { g = z; k = i; } }); tips.push([R.rhythm, g > .03 ? `Give "${ref.w[k][0]}" more time, and rush the small words around it.` : 'Even out the beat. Copy the length of each word in the bars below.']); }
        if (R.melody < 58) tips.push([R.melody, R.range < .6 ? 'Your pitch is too level. Swing it wider: go higher on the strong word, then drop.' : 'The tune goes a different way. Hum the line first with no words, then speak it on that tune.']);
        if (R.tempo > 1.45) tips.push([55, 'A bit slow. Say it as one breath.']); if (R.tempo < .68) tips.push([55, w.id === 'tx' ? 'Too quick. Slow down and lean on the long words.' : 'Too quick. Give the long words their room.']);
        tips.sort((a, b) => a[0] - b[0]); all >= 75 ? Snd.fx.good(w.id) : Snd.fx.tap(); if (all >= 82) burst(rec.btn);
        out.replaceChildren(h('div.three', meter('Vowels', vs), meter('Rhythm', R.rhythm), meter('Melody', R.melody)), h('p.tip', tips.length ? tips[0][1] : 'That sat right in the pocket. Do it once more with your eyes shut.'), melodyPlot(ref, R), ab); cx.ready(all >= 60 ? 'Next line' : 'Move on'); reveal(out);
      } });
      function rate() { out.replaceChildren(selfRate(s => { best = s * 100; cx.ready('Next line'); }, 'Say it out loud with the voice. How close was it?')); }
      st.append(h('div.linecard', h('div.spk', f, h('div.bubble', o.pre || null, L)), h('div.row.mid', hear('Listen', async () => ref, { cls: 'btn', tick }), hear('Slow', async () => ref, { rate: .68, tick }), std), rec, out)); cx.skip('Skip'); if (o.auto !== false) Snd.play(ref, { tick }); await cx.go; cx.done({ s: best == null ? null : best / 100 });
    };
  },
  // ---- mark the words that change ----
  spot(w, stop, raw) {
    return async (st, cx) => {
      const acc = stop.lightStop ? w.light : w.acc, v = voiceOf(w), ref = await Snd.find(acc, v, raw, w.id); if (!ref) return cx.done({ s: null }); const [ask, fn, link] = SPOT[stop.id] || ['Tap every word that changes.'], K = KEYS[stop.id];
      const bare = q => q.replace(/[^\p{L}' -]/gu, ''), T = tokens(raw).filter(t => /[\p{L}\d]/u.test(t.t)).map(t => bare(t.t)), hit = T.map((t, i) => link ? i < T.length - 1 && /[^aeiou]$/i.test(t.replace(/e$/, '')) && /^[aeiou]/i.test(T[i + 1]) && !/^(one|us)/i.test(T[i + 1]) : fn ? fn(t) : !!(ref.w[i] && ref.w[i][4] && K && K.includes(ref.w[i][5])) || (w.id === 'base' && K && K.includes((ref.w[i] || [])[5])));
      if (!hit.some(Boolean)) return cx.done({ s: null }); const on = new Set(), n = hit.filter(Boolean).length, cnt = h('b', '0'); let done = false;
      const L = textLine(raw, ref, { show: false, cls: 'tapline', tap: (i, s) => { if (done) return; on.has(i) ? on.delete(i) : on.add(i); s.classList.toggle('mark', on.has(i)); s.setAttribute('aria-pressed', on.has(i)); on.has(i) ? Snd.fx.tap() : 0; cnt.textContent = on.size; } });
      const f = face(whoSays(w, v), 'sm'), tick = (t, lv) => { L.tick(t); f.say(t, lv); }, chk = h('button.btn', { type: 'button', onclick: check }, 'Check');
      st.append(h('p.ask', ask), h('div.linecard', h('div.spk', f, h('div.bubble', L)), h('p.count', cnt, ` of ${n} marked`), h('div.row.mid', hear('Listen', async () => ref, { tick }), hear('Slow', async () => ref, { rate: .68, tick }), chk)));
      async function check() {
        if (done) return; done = true; Snd.stop(); let ok = 0, bad = 0; L.words.forEach((s, i) => { const a = hit[i], b = on.has(i); s.classList.remove('mark'); if (a && b) { ok++; s.classList.add('hi'); } else if (a) { s.classList.add('lo'); } else if (b) { bad++; s.classList.add('wrong'); } if (a && ref.w[i] && ref.w[i][4]) s.querySelector('small').textContent = ref.w[i][3]; else if (a) s.querySelector('small').textContent = link ? 'link' : '\u00a0'; });
        const s = Math.max(0, (ok - bad * .5) / n); chk.remove(); s > .8 ? (Snd.fx.good(w.id), burst(L)) : Snd.fx.bad(); await wait(350); Snd.play(ref, { tick }); await cx.next(s === 1 ? 'Every one of them.' : bad ? 'Crossed out words stay as they are. Listen to the marked ones.' : 'You missed the underlined ones. Listen for them.'); cx.done({ s });
      }
    };
  },
  // ---- hold through the long vowels ----
  ride(w, stop, raw) {
    return async (st, cx) => {
      const v = voiceOf(w), ref = await Snd.find(w.acc, v, raw, w.id); if (!ref || !ref.w.length) return cx.done({ s: null }); const T = tokens(raw).filter(t => /[\p{L}\d]/u.test(t.t)), K = KEYS[stop.id], drum = w.id === 'base', rate = drum ? .9 : .85, C = [];
      const seg = i => { const s = ref.s.filter(q => q[0] === i).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]))[0]; return s ? [s[1], s[2]] : [ref.w[i][1], ref.w[i][2]]; };
      if (drum) ref.s.filter(s => !LAZY.test(ref.w[s[0]][0])).forEach(s => C.push([s[0], s[1], Math.max(s[2], s[1] + .1)])); else { let I = T.map((t, i) => t.star ? i : -1).filter(i => i >= 0 && ref.w[i]); if (I.length < 1) I = ref.w.map((x, i) => [x[2] - x[1], i]).filter(q => K && K.includes(ref.w[q[1]][5])).sort((a, b) => b[0] - a[0]).slice(0, 3).map(q => q[1]); I.sort((a, b) => a - b).forEach(i => { const [a, b] = seg(i); C.push([i, a, Math.max(b, a + .16)]); }); }
      if (!C.length) return cx.done({ s: null }); const px = 190, lane = h('div.lane-in', C.map(([i, a, b]) => h('span.block', { style: `left:${a * px}px;width:${(b - a) * px}px` })), ref.w.map((x, i) => h('span.lw' + (C.some(c => c[0] === i) ? '.big' : ''), { style: `left:${x[1] * px}px` }, x[0]))), pad = h('button.pad', { type: 'button' }, drum ? 'Press on the beat' : 'Hold on the long ones');
      const bull = h('div.bull', { html: drum ? Prize('b6') : `<svg viewBox="-10 -70 240 230">${Art.raw.steer('#5b3324', '#432317')}<g transform="translate(56 -62) scale(.62)">${Art.person(whoSays(w, v)).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>` }), go = h('button.btn', { type: 'button', onclick: run }, ic('play'), 'Ride'), out = h('div.result'); let down = false, holds = [], t = -1, live = false, best = null;
      const press = e => { if (e) e.preventDefault(); if (down) return; down = true; pad.classList.add('on'); if (live) holds.push([t, null]); }, lift = () => { if (!down) return; down = false; pad.classList.remove('on'); if (live && holds.length) holds[holds.length - 1][1] = t; };
      pad.addEventListener('pointerdown', press); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(e, lift); pad.addEventListener('contextmenu', e => e.preventDefault()); const kd = e => { if (!pad.isConnected) { removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; } if (e.code === 'Space' && !e.repeat && (document.activeElement === pad || document.activeElement === document.body || live)) { e.preventDefault(); live ? press() : 0; } }, ku = e => { if (e.code === 'Space') lift(); }; addEventListener('keydown', kd); addEventListener('keyup', ku);
      st.append(h('p.ask', drum ? 'Watch once, then press on each strong beat.' : 'Watch the gold blocks. Hold the button for exactly as long as each vowel.'), h('div.arena.' + w.id, bull, h('div.lane', h('i.hit'), lane)), h('div.row.mid', hear('Listen first', async () => ref, { rate, tick: x => { t = x; move(x); } }), go), pad, out);
      const move = x => { lane.style.transform = `translateX(${(-Math.max(0, x) * px).toFixed(1)}px)`; }; move(0); cx.skip('Skip');
      async function run() {
        if (live) return; Snd.stop(); go.disabled = true; holds = []; out.replaceChildren(); for (const n of ['3', '2', '1']) { pad.textContent = n; Snd.fx.tap(); await wait(450); if (!st.isConnected) return; } pad.textContent = drum ? 'Press!' : 'Hold!'; live = true; pad.focus();
        await Snd.play(ref, { rate, tick: (x, lv) => { if (x < 0) return; t = x - (Snd.ac().outputLatency || 0) * rate; move(t); const on = C.some(c => t >= c[1] && t <= c[2]), kick = calm() ? 0 : (on && !down ? 14 : 4) * Math.sin(x * 22) * Math.min(1, lv * 8); bull.style.transform = `translateY(${-Math.abs(kick) * 1.4}px) rotate(${kick * .7}deg)`; lane.classList.toggle('good', on && down); } });
        lift(); live = false; bull.style.transform = ''; go.disabled = false; pad.textContent = drum ? 'Press on the beat' : 'Hold on the long ones'; let cov = 0, extra = 0; const H = holds.map(([a, b]) => [a, b == null ? ref.d : b]);
        C.forEach(([, a, b], i) => { let s; if (drum) s = H.some(q => q[0] > a - .13 && q[0] < b + .06) ? 1 : 0; else s = Math.min(1, H.reduce((z, q) => z + Math.max(0, Math.min(q[1], b + .03) - Math.max(q[0], a - .03)), 0) / ((b - a) * .78)); cov += s; lane.children[i].classList.toggle('ok', s > .55); lane.children[i].classList.toggle('bad', s <= .55); });
        if (drum) extra = Math.max(0, H.length - C.length) * .12; else H.forEach(q => { let l = Math.max(0, q[1] - q[0] - .16); C.forEach(c => l -= Math.max(0, Math.min(q[1], c[2]) - Math.max(q[0], c[1]))); extra += Math.max(0, l) * .7; }); const s = Math.max(0, Math.min(1, cov / C.length - extra)); best = Math.max(best || 0, s);
        s > .75 ? (Snd.fx.good(w.id), burst(bull)) : Snd.fx.bad(); out.replaceChildren(h('div.three.one', meter(drum ? 'Beats caught' : 'Time in the saddle', Math.round(s * 100))), h('p.tip', s > .85 ? 'Smooth as butter. Now say the line out loud with the same timing.' : s > .5 ? 'Close. Press a hair earlier and let go only when the vowel is truly over.' : 'Listen once more with your eyes on the blocks, then go again.')); go.lastChild.textContent = 'Again'; cx.ready();
      } await cx.go; cx.done({ s: best });
    };
  },
  // ---- phrase trading ----
  trade(w, p, all, pot) {
    return async (st, cx) => {
      const opts = mix([p, ...mix(all.filter(q => q !== p)).slice(0, 2)]), get = () => Snd.find(w.acc, w.deep, p[0], w.id), ex = () => Snd.find(w.acc, w.bright, p[2], w.id), who = whoSays(w, w.deep), f = face(who, 'sm'); let done = false;
      const box = h('div.opts', opts.map(q => h('button.opt', { type: 'button', onclick: e => go(q, e.currentTarget) }, q[1]))), bar = h('div.fuse', h('i'));
      st.append(h('p.ask', w.id === 'tx' ? 'What does the bidder mean?' : 'What are they telling you?'), h('div.linecard', h('div.spk', f, h('div.bubble', h('p.big', plain(p[0])), h('p.pot', w.id === 'tx' ? `Herd worth $${pot.v}` : `Honesty box: $${pot.v}`))), bar, box, h('div.row.mid', hear('Play again', get, { tick: f.say })))); cx.keys(opts.map((_, i) => () => box.children[i].click()));
      setTimeout(async () => { await Snd.play(await get(), { tick: f.say }); if (!done && st.isConnected) bar.classList.add('run'); }, 300); const t0 = performance.now();
      async function go(q, el) { if (done) return; done = true; bar.classList.remove('run'); const ok = q === p, sec = (performance.now() - t0) / 1000; [...box.children].forEach((b, i) => b.classList.add(opts[i] === p ? 'yes' : b === el ? 'no' : 'dim')); if (ok) { pot.v += sec < 5 ? 200 : 100; Snd.fx.good(w.id); burst(el, 14); } else Snd.fx.bad(); Store.s.seen[`${w.id}:p:${p[0]}`] = 1; Store.review(`${w.id}:p:${p[0]}`, ok); st.querySelector('.pot').textContent = w.id === 'tx' ? `Herd worth $${pot.v}` : `Honesty box: $${pot.v}`; await wait(300); const c = await ex(); st.querySelector('.linecard').append(h('p.exl', textLine(p[2], c))); Snd.play(c); await cx.next(`${p[3] === 'any' ? 'Fine at work and anywhere else.' : p[3] === 'casual' ? 'For friends and easy company, not the boardroom.' : p[3] === 'work' ? 'Good at work.' : 'Know it when you hear it.'}`); cx.done({ s: ok ? 1 : 0 }); }
    };
  },
  // ---- steer by vowel ----
  live(w, stop, list) {
    return async (st, cx) => {
      if (!await gate(st, cx)) return cx.swap(Build.chal(w, stop, 'sort'));
      const nz = w.id === 'nz', X = f => lim(PX(f), 6, 94), Y = f => lim(PY(f), 10, 88), who = h('div.critter', { html: nz ? Art.tinny() : Art.steer() }), a = h('div.goal.a'), b = h('div.goal.b'), pen = h('div.sea.' + w.id, h('span.ed.l', 'tongue forward'), h('span.ed.r', 'tongue back'), h('span.ed.t', 'jaw closed'), h('span.ed.b', 'jaw open'), a, b, who), info = h('div.tgt'), tip = h('p.tip', 'Hold the vowel. Your voice moves the ' + (nz ? 'boat' : 'steer') + '.');
      st.append(h('p.ask', nz ? 'Bring the tinny into the ring using only your vowel.' : 'Walk the steer into the ring using only your vowel.'), pen, info, tip); cx.skip('Finish'); let got = 0, stopd = false; cx.go.then(() => stopd = true); Live.reset(); let px = 50, py = 50;
      for (const g of list) {
        if (stopd || !st.isConnected) break; const mv = g.p.length > 1 && Math.hypot(DSP.bark(g.p[0][0]) - DSP.bark(g.p[1][0]), DSP.bark(g.p[0][1]) - DSP.bark(g.p[1][1])) > 1.6, G = mv ? g.p : [g.p[g.p.length - 1]], el = [a, b], c = await Snd.find(w.acc, voiceOf(w), g.raw, w.id);
        el.forEach((e, i) => { e.className = 'goal ' + (i ? 'b' : 'a'); e.hidden = !G[i]; if (G[i]) { e.style.left = X(G[i][1]) + '%'; e.style.top = Y(G[i][0]) + '%'; e.textContent = mv ? (i ? 'then here' : 'start') : ''; } }); info.replaceChildren(h('b', plain(g.raw)), h('span', g.n), hear('Hear it', async () => c), hear('Slow', async () => c, { rate: .6 })); await Snd.play(c); let step = 0, dwell = 0, last = performance.now(), quiet = 0, t0 = last;
        const ok = await new Promise(res => { const f = now => {
          if (!st.isConnected || stopd) return res(false); const dt = Math.min(.1, (now - last) / 1000), r = Live.read(kOf()); last = now;
          if (r && r.f0 && r.f1 > 150) { quiet = 0; const tx = X(r.f2), ty = Y(r.f1); px += (tx - px) * .42; py += (ty - py) * .42; who.classList.add('go'); const q = G[step], d = Math.hypot(DSP.bark(r.f1) - DSP.bark(q[0]), .7 * (DSP.bark(r.f2) - DSP.bark(q[1]))); if (d < 1.15) { dwell += dt; el[step].classList.add('in'); if (dwell > (mv ? .12 : .45)) { el[step].classList.add('ok'); step++; dwell = 0; Snd.fx.tap(); if (step >= G.length) return res(true); } } else { dwell = Math.max(0, dwell - dt * .5); el[step].classList.remove('in'); if (now - t0 > 5000) tip.textContent = Math.abs(py - Y(q[0])) > Math.abs(px - X(q[1])) * .8 ? (py > Y(q[0]) ? 'Close the jaw a little.' : 'Open the jaw more.') : (px > X(q[1]) ? 'Push the tongue forward, closer to a smile.' : 'Pull the tongue back, or round the lips.'); } } else { who.classList.remove('go'); quiet += dt; if (quiet > .5 && mv && step) { step = 0; el[0].classList.remove('ok', 'in'); } }
          who.style.left = px + '%'; who.style.top = py + '%'; who.style.setProperty('--f', G[Math.min(step, G.length - 1)][1] < 1300 ? -1 : 1); if (now - t0 > 30000) return res(false); requestAnimationFrame(f); }; requestAnimationFrame(f); });
        if (ok) { got++; Snd.fx.good(w.id); burst(who, 14); tip.textContent = pick(['In she goes.', 'Right in the ring.', 'That is the one.']); await wait(700); } else if (!stopd) { tip.textContent = 'Out of time on that one. On to the next.'; await wait(900); }
      } cx.done({ s: list.length ? got / list.length : 0 });
    };
  },
  // ---- final rise ----
  surf(w, raw) {
    return async (st, cx) => {
      const v = voiceOf(w), ref = await Snd.find(w.acc, v, raw, w.id); if (!ref) return cx.done({ s: null }); const f0s = (ref.f || []).filter(Boolean).sort((a, b) => a - b), md = f0s[f0s.length >> 1] || 150, W = 640, H = 230, y = s => 140 - lim(s, -9, 12) * 8.5, n = (ref.f || []).length || 48; let d = '', lastY = 140; (ref.f || []).forEach((f, i) => { if (f) lastY = y(12 * Math.log2(f / md)); d += `${d ? 'L' : 'M'}${(i / (n - 1) * W).toFixed(0)} ${lastY.toFixed(0)}`; });
      const box = h('div.wavebox', { html: `<svg viewBox="0 0 ${W} ${H}"><path class="wv" d="${d || 'M0 140H640'}L${W} ${H}L0 ${H}z"/><path class="wl" d="${d}"/><path class="wu" d=""/><g class="surfer" transform="translate(0 140)"><path d="M-30 6c18 8 44 8 62-4-6 14-48 18-62 4z" fill="#f4c430"/><path d="M-6 4c-2-14 2-20 8-26l8 6-4 8 8 12h-6l-7-9-3 9z" fill="#0f2a30"/><circle cx="6" cy="-30" r="7" fill="#e7b48f"/><path d="M4-20l16 4M2-18l-14 6" stroke="#e7b48f" stroke-width="4" stroke-linecap="round"/></g></svg>` }), wu = box.querySelector('.wu'), sf = box.querySelector('.surfer'), L = textLine(raw, ref), out = h('div.result'); let best = null;
      const mv = (t, s) => sf.setAttribute('transform', `translate(${lim(t / ref.d * W, 20, W - 30)} ${y(s)})`), tick = t => { L.tick(t); if (t >= 0) { const i = Math.min(n - 1, Math.floor(t / ref.d * n)); let j = i; while (j > 0 && !ref.f[j]) j--; if (ref.f[j]) mv(t, 12 * Math.log2(ref.f[j] / md)); } }; let on = 0;
      const rec = recorder({ label: 'Tap, then ride it', max: Math.max(4, ref.d * 2.2), quiet: .8, nomic: () => { out.replaceChildren(selfRate(s => { best = s; cx.ready(); }, 'Say it out loud and let the end lift. Did it?')); }, start: () => { on = performance.now(); let t0 = 0, um = [], p = ''; const f = () => { if (!rec.btn.classList.contains('on') || !st.isConnected) return; const r = Live.read(kOf()); if (r && r.f0) { if (!t0) t0 = performance.now(); um.push(r.f0); const m = [...um].sort((a, b) => a - b)[um.length >> 1], t = (performance.now() - t0) / 1000, s = 12 * Math.log2(r.f0 / m); mv(t, s); p += `${p ? 'L' : 'M'}${lim(t / ref.d * W, 0, W).toFixed(0)} ${y(s).toFixed(0)}`; wu.setAttribute('d', p); } requestAnimationFrame(f); }; f(); }, onTake: async t => {
        const A = DSP.analyze(t.x, t.sr, { noFormants: true }), up = Score.finalRise(A), s = Score.clamp((up + .4) / 4, 0, 1); best = Math.max(best || 0, s); s > .75 ? (Snd.fx.good('nz'), burst(sf)) : (Snd.fx.splash());
        out.replaceChildren(h('div.three.one', meter('Lift at the end', Math.round(s * 100))), h('p.tip', up > 9 ? 'Big lift. Bring it down a notch and it will sound natural.' : up > 2 ? 'There it is. Friendly, not unsure.' : up > .5 ? 'It lifts a little. Start the last strong word lower so there is room to climb.' : 'It fell at the end. Go up as if asking "you know?", on the very last beat.'), h('div.row.mid', h('button.btn.ghost', { type: 'button', onclick: () => Snd.raw(t.x, t.sr, { gain: norm(t.x) }) }, ic('play'), 'You'), hear('Model', async () => ref, { tick }))); cx.ready();
      } }); st.append(h('p.ask', 'The wave is the tune of the line. Follow it up at the end.'), h('div.linecard', L), box, h('div.row.mid', hear('Listen', async () => ref, { cls: 'btn', tick }), hear('Slow', async () => ref, { rate: .7, tick })), rec, out); cx.skip('Skip'); Snd.play(ref, { tick }); await cx.go; cx.done({ s: best });
    };
  }
};
const reveal = el => setTimeout(() => { const b = el.getBoundingClientRect(); if (b.bottom > innerHeight - 90) scrollBy({ top: Math.min(b.bottom - innerHeight + 100, b.top - 150), behavior: calm() ? 'auto' : 'smooth' }); }, 60);
const norm = x => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return Math.min(6, .7 / (m || 1)); };

// ask for the microphone inside a card
async function gate(st, cx) {
  if (Snd.Mic.state === 'none' || Snd.Mic.state === 'denied') return false; if (Snd.Mic.state === 'ok' && Snd.Mic.stream) return true;
  return new Promise(ok => { const c = h('div.gate.panel', h('h3', 'This one runs on your voice'), h('p', 'Your browser will ask to use the microphone. Sound is measured on this device and never uploaded.'), h('div.row.mid', h('button.btn', { type: 'button', onclick: async () => { const r = await micReady(); c.remove(); ok(r); } }, ic('mic'), 'Turn on the mic'), h('button.btn.ghost', { type: 'button', onclick: () => { c.remove(); ok(false); } }, 'Play without it'))); st.append(c); });
}

// ----- build the card lists -----
const Build = {
  hunts(w, s, n) { const o = []; let g = []; while (o.length < n && s.mix.length) { if (!g.length) g = mix(s.mix); const m = g.pop(); o.push(Cards.hunt(w, s, m, pick(m))); } return o; },
  duels(w, s, n) { const words = s.sets.flatMap(g => g.w), L = s.lines.slice(0, 4); let pool = mix([...words, ...L]); if (!words.length) pool = mix(s.lines); const o = []; for (let i = 0; i < n; i++) { const r = pool[i % pool.length]; o.push(Cards.duel(w, s, r, s.lines.includes(r))); } return o; },
  listen(w, s) { if (w.id === 'base') return Build.hunts(w, s, 10); if (!s.mix.length) return Build.duels(w, s, 8); const a = Build.hunts(w, s, 7), b = Build.duels(w, s, 4); return [...a.slice(0, 3), ...b.slice(0, 2), ...a.slice(3, 5), ...b.slice(2), ...a.slice(5)]; },
  says(w, s, n) { const o = [], q = s.sets.map(g => [g, mix(g.w)]); let i = 0; while (o.length < n && q.some(z => z[1].length)) { const [g, l] = q[i++ % q.length]; if (l.length) o.push(Cards.say(w, s, l.pop(), g)); } return o; },
  lines(w, s) { return s.lines.map(l => Cards.line(w, l, { acc: s.lightStop ? w.light : w.acc, keys: vkeys(s.id) })); },
  sorts(w, s, n) { const nm = s.sets.map(g => g.n), P = mix(s.sets.flatMap((g, i) => g.w.map(x => [x, i]))); const by = s.sets.map((_, i) => P.filter(p => p[1] === i)), o = []; while (o.length < n && by.some(b => b.length)) for (const b of mix(by)) if (b.length && o.length < n) { const [x, i] = b.pop(); o.push(Cards.sort(w, s, x, i, nm)); } return mix(o); },
  targets(w, s) {
    if (s.id === 'n11') return mix([['kai', 'a as in "far", short', [[740, 1350]]], ['mōrena', 'long o as in "or"', [[440, 780]]], ['aroha', 'a, then rolled r, then o', [[720, 1350]]], ['Taupō', 'finish on the long o', [[440, 780]]], ['kūmara', 'long u, far forward', [[330, 1500]]]]).map(([raw, n, p]) => ({ raw, n, p }));
    const T = Score.T[w.acc], o = []; for (const g of s.sets) for (const raw of mix(g.w).slice(0, 8)) { const k = { OIL: 'CHOICE', LVOC: null, NOR: null }[g.k] === undefined ? g.k : { OIL: 'CHOICE' }[g.k]; if (T[k] && o.filter(q => q.k === k).length < Math.ceil(6 / s.sets.length)) o.push({ k, raw, n: g.n, p: [T[k][0], T[k][2]] }); } return mix(o).slice(0, 6);
  },
  chal(w, s, force) {
    const k = force || CHAL[s.id];
    if (k === 'spot') return s.lines.map(l => Cards.spot(w, s, l)); if (k === 'ride') return s.lines.map(l => Cards.ride(w, s, l)); if (k === 'sort') return Build.sorts(w, s, 12); if (k === 'surf') return s.lines.map(l => Cards.surf(w, l)); if (k === 'live') return [Cards.live(w, s, Build.targets(w, s))];
    if (k === 'trade') { const pot = { v: 0 }, P = s.id === 'n12' ? w.phrases.filter(p => p[3] !== 'casual') : w.phrases, due = P.filter(p => !Store.s.seen[`${w.id}:p:${p[0]}`]); return mix([...mix(due), ...mix(P)].filter((p, i, a) => a.indexOf(p) === i).slice(0, 10)).map(p => Cards.trade(w, p, w.phrases, pot)); }
    if (k === 'dash') { const src = s.id === 'n3' ? w.stops.slice(0, 3) : [s], o = []; for (let i = 0; i < 70; i++) { const q = pick(src), m = pick(q.mix); o.push(Cards.hunt(w, q, m, pick(m), { dash: 1 })); } o.dash = 60; return o; }
    return [];
  },
  // spaced repetition: turn a saved id back into a card
  revive(id) { const [wi, k, a, ...r] = id.split(':'), w = W[wi]; if (!w) return null; if (k === 'p') { const n = [a, ...r].join(':'), p = w.phrases.find(q => q[0] === n); return p && Cards.trade(w, p, w.phrases, { v: 0 }); } const s = w.stops.find(q => q.id === a), raw = r.join(':'); if (!s) return null; if (k === 'h') { const m = s.mix.filter(q => q.includes(raw)); return m.length ? Cards.hunt(w, s, pick(m), raw) : null; } if (k === 'd') return Cards.duel(w, s, raw, s.lines.includes(raw)); if (k === 's') return Cards.say(w, s, raw, s.sets.find(g => g.w.includes(raw))); if (k === 'o') { const i = s.sets.findIndex(g => g.w.includes(raw)); return i < 0 ? null : Cards.sort(w, s, raw, i, s.sets.map(g => g.n)); } return null; }
};

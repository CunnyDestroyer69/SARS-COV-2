/* The coach: a conversation with Claude that knows how your practice is going and can write music to read. */
'use strict';
const COACH_ASKS = ['What should I work on this week?', 'Write me a piece with lots of left-hand skips', 'Explain 6/8 as if I had never seen it', 'Quiz me on key signatures'];
const Coach = { sample: null, log: [], ready: false,
  async connect() { try { this.sample = window.claude && claude.use ? await claude.use('sample') : null; } catch { this.sample = null; } this.ready = true; document.dispatchEvent(new Event('coach-ready')); },
  facts() {
    const s = Store.s, reads = s.log.filter(e => e.k === 'read').slice(-12), nn = Object.entries(s.notes).filter(([k, n]) => /^[tb]\d/.test(k) && n.n > 2).sort((a, b) => Store.weakness(b[0]) - Store.weakness(a[0])).slice(0, 8).map(([k, n]) => `${pitchName(spell(+k.slice(1), 0), 1)} ${k[0] === 't' ? 'treble' : 'bass'} (${Math.round(n.ok * 100)}% right${n.ms ? ', ' + (n.ms / 1000).toFixed(1) + ' s' : ''})`), dr = Object.entries(s.drills).filter(([id, d]) => DRILLS[id] && d.runs).map(([id, d]) => `${DRILLS[id].title}: last ${d.last}%, best ${d.best}%, ${d.runs} runs`), next = LESSONS.find(l => !s.course[l.id]);
    return [`Reading level ${(s.level || 1).toFixed(1)} of 12 (${LEVELS[level() - 1].name}: ${LEVELS[level() - 1].learn}).`, `Practice streak ${Store.streak()} days, ${Math.round(Store.minutes())} minutes today.`, reads.length ? 'Recent readings (level, score): ' + reads.map(e => `${e.l || '?'}: ${e.s}%`).join(', ') + '.' : 'No pieces read yet.', nn.length ? 'Weakest notes: ' + nn.join('; ') + '.' : '', dr.length ? 'Drills: ' + dr.join('; ') + '.' : '', next ? `Next lesson: ${next.title}.` : 'All lessons finished.'].filter(Boolean).join('\n');
  },
  brief() {
    return `You are the reading coach inside Grand Staff, a piano sight-reading app. Help one person read music better. Be warm, direct and concrete; usually under 130 words; plain sentences, no headings, no emoji, no markdown except simple dashes for a list. Assume nothing about who they are beyond the facts below.

What the app has: Learn (30 lessons), Drills (${Object.values(DRILLS).map(d => d.title).join(', ')}), Read (endless new pieces at 12 levels), Pieces (classics and imported scores), Reference. Point them to these by name when useful.

Their practice so far:
${this.facts()}

You can write music. When a piece or example would help, or they ask for one, include one block exactly like this:
\`\`\`piece
{"title":"Left-hand skips","key":1,"minor":false,"time":[4,4],"tempo":72,"level":3,"rh":"!p g4:h b4 | a4:q g4 f#4:h | g4:q a4 b4 c5 | b4:w","lh":"g3:q b2 d3 b2 | c3:h d3 | g2:q b2 d3 f#2 | g2:w"}
\`\`\`
Rules for the music: rh and lh are strings; bars are separated by |; both hands have the same number of bars; every bar adds up exactly to the time signature. A note is pitch:length, e.g. c4:q, f#5:e., bb3:s; c4 is Middle C. Lengths: w h q e s, with . for dotted and 3 for a triplet (e3). The length carries on until it changes. Chords use +, as in c4+e4+g4:h. r is a rest. Write every sharp and flat on the note itself, even those in the key signature. Optional marks: ( and ) for slurs attached to notes, ~ after a note ties it to the same pitch next, ' staccato, > accent, !p !mf !f dynamics, /1 to /5 fingering. key is the number of sharps (positive) or flats (negative). For one hand alone, leave the other out. Use 4 to 8 bars unless asked for more, keep each hand within an octave at a time, and match their level.`;
  },
  /** split an answer into text and pieces */
  parse(text) {
    const parts = []; let last = 0; const re = /```(?:piece|json)?\s*\n?([\s\S]*?)(?:```|$)/g; let m; while ((m = re.exec(text))) { if (m.index > last) parts.push({ text: text.slice(last, m.index).trim() }); const open = !m[0].trimEnd().endsWith('```') || m[0].length < 7; let piece = null, errs = []; if (!open) try { const j = JSON.parse(m[1].trim()); ({ piece, errs } = this.check(j)); } catch { errs = ['The JSON could not be read.']; } parts.push({ music: true, open, piece, errs }); last = re.lastIndex; if (m[0] === '') break; } if (last < text.length) parts.push({ text: text.slice(last).trim() }); return parts.filter(p => p.music || p.text);
  },
  check(j) {
    const time = Array.isArray(j.time) && [2, 4, 8].includes(+j.time[1]) && +j.time[0] > 0 && +j.time[0] < 16 ? [+j.time[0], +j.time[1]] : [4, 4], str = v => typeof v === 'string' && v.length < 6000 ? v : undefined, p = { id: 'ai' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), title: String(j.title || 'Study').slice(0, 60), composer: 'Written by your coach', key: clamp(Math.round(+j.key || 0), -7, 7), minor: !!j.minor, time, tempo: clamp(+j.tempo || 76, 30, 200), level: clamp(Math.round(+j.level || level()), 1, 12), rh: str(j.rh), lh: str(j.lh), ai: true }; if (!p.rh) delete p.rh; if (!p.lh) delete p.lh; if (!p.rh && !p.lh) return { piece: null, errs: ['No notes.'] };
    p.staves = p.rh && p.lh ? ['treble', 'bass'] : p.lh ? ['bass'] : ['treble']; const s = buildScore(p), count = timeline(s).length; return { piece: count > 1 ? p : null, errs: s.errors.slice(0, 6) };
  },
};
class CoachView extends View {
  draw() {
    this.host.innerHTML = `<section class="coach"><div class="field"><div class="wrap head" style="max-width:900px;padding-block:18px"><h1 style="font-size:32px">Coach</h1><p style="margin-top:4px">Ask Claude about anything on the page, or have it write music for you to read.</p></div></div><div class="log"><div class="wrap" aria-live="polite"></div></div><div class="ask"><div class="wrap" style="max-width:900px"><form><textarea rows="1" placeholder="Ask about reading, rhythm, or your practice" aria-label="Message"></textarea><button class="btn blue">Send</button></form></div></div></section>`;
    this.list = $('.log .wrap', this.host); this.ta = $('textarea', this.host); const f = $('form', this.host); f.onsubmit = e => { e.preventDefault(); this.busy ? this.abort.abort() : this.send(this.ta.value); }; this.ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!this.busy) this.send(this.ta.value); } }; this.ta.oninput = () => { this.ta.style.height = 'auto'; this.ta.style.height = Math.min(140, this.ta.scrollHeight + 3) + 'px'; };
    const r = () => this.paint(); document.addEventListener('coach-ready', r); this.offs.push(() => document.removeEventListener('coach-ready', r)); this.paint(); this.onWidth(this.list, r);
  }
  paint() {
    const L = this.list, on = !!Coach.sample; $('.ask', this.host).hidden = !on; L.innerHTML = ''; if (!on) { L.innerHTML = `<p class="soft" style="padding-top:20px">${Coach.ready ? 'The coach needs a signed-in Claude session, and it is not available in this view. Everything else in the app works without it.' : 'Connecting…'}</p>`; return; }
    if (!Coach.log.length) { const d = document.createElement('div'); d.innerHTML = `<h2 class="sh">Start with one of these</h2><div class="row">${COACH_ASKS.map(a => `<button class="chip" style="white-space:normal;text-align:left">${a}</button>`).join('')}</div>`; $$('button', d).forEach(b => { b.onclick = () => this.send(b.textContent); }); L.append(d); }
    for (const m of Coach.log) this.bubble(m); this.bottom();
  }
  bubble(m) { const d = document.createElement('div'); d.className = m.role === 'user' ? 'me' : 'ai'; this.list.append(d); if (m.role === 'user') d.textContent = m.content; else this.fill(d, m.content, m.done); return d; }
  fill(d, text, done) {
    d.innerHTML = ''; for (const p of Coach.parse(text)) { if (p.text) { const t = document.createElement('div'); t.textContent = p.text.replace(/\*\*(.+?)\*\*/g, '$1'); d.append(t); continue; } const c = document.createElement('div'); c.className = 'pcard sheet'; d.append(c); if (p.open && !done) { c.innerHTML = '<p class="soft">Writing the music…</p>'; continue; } if (!p.piece) { c.innerHTML = '<p class="soft">That music did not come out right. Ask for it again.</p>'; continue; }
      if (!done) { c.innerHTML = '<p class="soft">Setting the page…</p>'; continue; } c.innerHTML = '<div class="ttl"><h2 style="font-size:21px"></h2></div><div class="m"></div><div class="row" style="margin-top:12px"><button class="btn blue" data-r>Read this</button><button class="btn alt" data-h>Hear it</button><button class="btn alt" data-k>Keep it</button></div>'; $('h2', c).textContent = p.piece.title; const W = $('.m', c).clientWidth || 600; engrave($('.m', c), buildScore(p.piece), { width: W, sp: clamp(W / 90, 6.5, 9), bpm: p.piece.tempo }); $('[data-r]', c).onclick = () => { App.piece = p.piece; App.openReader(p.piece, { back: () => App.go('coach') }); }; $('[data-h]', c).onclick = () => { Sound.stopAll(); Sound.playDsl(p.piece); }; $('[data-k]', c).onclick = e => { Store.s.mine[p.piece.id] = { ...p.piece, saved: Date.now() }; Store.save(); e.target.textContent = 'Kept in Pieces'; e.target.disabled = true; }; }
    if (!d.childNodes.length) d.innerHTML = '<span class="soft">Thinking…</span>';
  }
  bottom() { const l = $('.log', this.host); l.scrollTop = l.scrollHeight; }
  async send(text) {
    text = text.trim(); if (!text || this.busy || !Coach.sample) return; if (!Coach.log.length) this.list.innerHTML = ''; this.ta.value = ''; this.ta.style.height = 'auto'; Coach.log.push({ role: 'user', content: text }); this.bubble(Coach.log[Coach.log.length - 1]); const m = { role: 'assistant', content: '' }, d = this.bubble(m); this.bottom(); this.busy = true; const btn = $('form .btn', this.host); btn.textContent = 'Stop';
    const past = Coach.log.slice(-13), ask = extra => { const msgs = past.map(x => ({ role: x.role, content: x.content })); while (msgs[0].role !== 'user') msgs.shift(); msgs[0] = { role: 'user', content: Coach.brief() + '\n\nTheir message:\n' + msgs[0].content }; this.abort = new AbortController(); return Coach.sample(extra ? [...msgs, ...extra] : msgs, { cache: false, signal: this.abort.signal, onText: ({ text }) => { if (this.dead) return; m.content = text; this.fill(d, text, false); this.bottom(); } }); };
    try {
      let r = await ask(); const bad = Coach.parse(r.text).find(p => p.music && p.errs.length); if (bad && !this.dead) r = await ask([{ role: 'assistant', content: r.text }, { role: 'user', content: 'The app found mistakes in that music:\n' + bad.errs.join('\n') + '\nSend the same answer again with the music corrected. Do not mention the mistake.' }]); m.content = r.text;
    } catch (e) { const c = e && e.code; if (c === 'not_granted') { Coach.sample = null; Coach.log.pop(); if (!this.dead) this.paint(); this.busy = false; return; } m.content = m.content || (c === 'rate_limited' ? 'Claude is busy for you right now. Wait a minute, then ask again.' : e && e.name === 'AbortError' || c === 'aborted' ? 'Stopped.' : 'That did not go through. Try again.'); if (!/```/.test(m.content)) m.skip = false; }
    m.done = true; Coach.log.push(m); this.busy = false; if (this.dead) return; btn.textContent = 'Send'; this.fill(d, m.content, true); this.bottom();
  }
  destroy() { super.destroy(); if (this.abort) this.abort.abort(); }
}

// Routes: #tx, #t1, #t1-say, #ts1, #tr1, #chat-tx ...
const App = (() => {
  function go() {
    Snd.stop(); Snd.Mic.close(); document.querySelectorAll('.toast,.veil').forEach(e => e.remove()); const [a, b] = decodeURIComponent(location.hash.slice(1) || 'home').split('-');
    if (/^(tx|nz|base)$/.test(a)) return Pages.world(a); if (/^[tnb]\d+$/.test(a) && stopOf(a)[1]) return b && Pages.ACTS.includes(b) && b !== 'learn' ? Pages.act(a, b) : Pages.stop(a);
    if (/^[tn]s\d$/.test(a) && W[a[0] === 't' ? 'tx' : 'nz'].scenes.some(s => s.id === a)) return Pages.scene(a); if (/^[tn]r\d$/.test(a) && W[a[0] === 't' ? 'tx' : 'nz'].reads.some(s => s.id === a)) return Pages.read(a, b);
    if (/^(reads|phrases|sounds|script|chat|daily|exam)$/.test(a) && /^(tx|nz)$/.test(b)) return Pages[a](b); if (/^(tune|mirror|missions|passport)$/.test(a)) return Pages[a](); return Pages.home();
  }
  addEventListener('hashchange', go); addEventListener('pagehide', () => Snd.Mic.close()); Snd.on = Store.s.sfx; go(); Store.cloud(); Ai.boot();
  let first = true; Store.on(() => { if (first && document.body.dataset.w === 'home' && (location.hash.length < 2 || location.hash === '#home')) { first = false; Pages.home(); } });
  return { go };
})();

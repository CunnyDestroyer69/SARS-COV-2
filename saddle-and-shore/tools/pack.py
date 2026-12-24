"""Collect cached clips into per-lesson audio packs + JSON indexes.  usage: pack.py clips.json cachedir outdir"""
import sys, os, json, io
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import accent as A
from build_audio import key
from spell import respell, keyof, stem
clips, cache, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
os.makedirs(out + '/audio', exist_ok=True); os.makedirs(out + '/data', exist_ok=True)
LEAD = .075   # the voice model speaks three frames ahead of its own timings


def onset(x, sr=24000):
    h = 120; e = np.sqrt(np.add.reduceat(x[:len(x) // h * h] ** 2, np.arange(0, len(x) // h * h, h)) / h)
    return int(np.argmax(e > e.max() * .05)) * h / sr


def probe():
    import lameenc
    x = np.zeros(12000, np.float32); x[4000:4600] = np.sin(np.arange(600) * .3) * .5
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(3); e.silence()
    b = bytes(e.encode((x * 32767).astype(np.int16).tobytes()) + e.flush()); z = sf.read(io.BytesIO(b), dtype='float32')[0]
    return int(np.correlate(z, x, 'full').argmax()) - len(x) + 1


DELAY = probe()
packs, idx, miss = {}, {}, 0
for c in clips:
    p = f'{cache}/{key(c)}'
    if not os.path.exists(p + '.json'): miss += 1; continue
    m = json.load(open(p + '.json')); b = open(p + '.mp3', 'rb').read(); T = lambda t: round(max(t - LEAD, 0), 3)
    m['w'] = [[w, T(a), T(e), q] for w, a, e, q in m['w']]; m['s'] = [[i, T(a), T(e), v] for i, a, e, v in m['s']]
    on = round(onset(sf.read(io.BytesIO(b), dtype='float32')[0]) - DELAY / 24000, 3); pk = packs.setdefault(c['pack'], bytearray())
    std = {'tx': 'us', 'txl': 'us', 'nz': 'gb', 'nzl': 'gb'}.get(c['a']); W = []
    sw = {w[0]: w[3] for w in m['w']} if not std else {}
    if std:
        lv = c['v']; _, ws, _ = A.run(c['t'], std, lv); sph = A.run(c['t'], std, lv)[0]; sw = [sph[a:b] for _, a, b, _ in ws]
    for i, (w, a, e, ph) in enumerate(m['w']):
        W.append([w, a, e, respell(ph, c['a'], w), 1 if std and i < len(sw) and stem(sw[i]) != stem(ph) else 0, keyof(w, c['a'])])
    S = [[i, a, e, v, keyof(m['w'][i][0], c['a'])] for i, a, e, v in m['s']]
    w = 'base' if c['pack'][0] == 'b' else 'tx' if c['pack'][0] == 't' else 'nz'
    rec = dict(a=c['a'], v=c['v'], t=c['t'], p=c['pack'], o=[len(pk), len(b)], d=m['d'], n=on, w=W, s=S)
    if c['k'] != 'w' or c['a'] in ('us', 'gb', 'tx', 'nz'): rec['f'] = m['f']
    if c['k'] == 'w': rec.pop('f', None)
    idx.setdefault(w, []).append(rec); pk.extend(b)
for k, b in packs.items(): open(f'{out}/audio/{k}.mp3', 'wb').write(b)
for w, r in idx.items(): open(f'{out}/data/clips-{w}.json', 'w').write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in r) + '\n]')
print('decoder delay', DELAY, 'packed', sum(len(v) for v in idx.values()), 'missing', miss, 'MB', round(sum(map(len, packs.values())) / 1e6, 1))

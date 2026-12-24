"""Synthesize every clip.  usage: build_audio.py clips.json cachedir shard nshards [limit]
Needs kokoro-v1.0.onnx and voices-v1.0.bin in $MODELS (github.com/thewh1teagle/kokoro-onnx releases)."""
import sys, os, json, hashlib, re
import numpy as np, onnx, onnxruntime as ort, lameenc
from onnx import helper, TensorProto, numpy_helper
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import accent as A
from kokoro_onnx.tokenizer import Tokenizer
VOCAB = Tokenizer().vocab
MOD = os.environ['MODELS']; SR = 24000; HOP = 600
VER = '7'


def patched():
    p = MOD + '/kokoro-ctl2.onnx'
    if os.path.exists(p): return p
    m = onnx.load(MOD + '/kokoro-v1.0.onnx'); g = m.graph
    c, f = '/encoder/Clip_output_0', '/encoder/F0_proj/Conv_output_0'
    for n in g.node:
        for i, x in enumerate(n.input):
            if x == c: n.input[i] = 'dur_new'
            if x == f: n.input[i] = 'f0_new'
    ctype = TensorProto.FLOAT
    idx = {n.output[0]: k for k, n in enumerate(g.node)}
    g.initializer.append(numpy_helper.from_array(np.array(1, dtype=np.float32), 'one_f'))
    a = [helper.make_node('Cast', [c], ['dur_f'], to=ctype), helper.make_node('Mul', ['dur_f', 'dur_scale'], ['dur_m']),
         helper.make_node('Round', ['dur_m'], ['dur_r']), helper.make_node('Max', ['dur_r', 'one_f'], ['dur_new'])]
    b = [helper.make_node('Mul', [f, 'f0_mul'], ['f0_m']), helper.make_node('Add', ['f0_m', 'f0_add'], ['f0_new'])]
    nodes = list(g.node)
    for k, new in sorted([(idx[c], a), (idx[f], b)], key=lambda t: -t[0]): nodes[k + 1:k + 1] = new
    del g.node[:]; g.node.extend(nodes)
    g.input.append(helper.make_tensor_value_info('dur_scale', ctype, None)); [g.input.append(helper.make_tensor_value_info(k, ctype, None)) for k in ('f0_mul', 'f0_add')]
    g.output.append(helper.make_tensor_value_info('dur_new', ctype, None)); g.output.append(helper.make_tensor_value_info(f, ctype, None))
    onnx.save(m, p); return p


def sub(name, outs):
    p = f'{MOD}/kokoro-{name}.onnx'
    if not os.path.exists(p): onnx.utils.extract_model(patched(), p, ['tokens', 'style', 'speed', 'dur_scale'], outs, check_model=False)
    return p


so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get('TH', '1')); so.log_severity_level = 3
SESS = DUR = PIT = None; VOI = np.load(MOD + '/voices-v1.0.bin')
SPEED = dict(tx=.95, txl=1.0, nz=1.0, nzl=1.0, us=.97, gb=.97)
VOWELS = set('aeiouæɐɑɒɔəɚɛɜɨɪʊʌᵻᵊyøœɤAIOQWY')


def spans(ph):
    """vowel spans: (start, end, stressed)"""
    r, i = [], 0
    while i < len(ph):
        if ph[i] in VOWELS:
            j = i
            while j < len(ph) and (ph[j] in VOWELS or ph[j] == 'ː'): j += 1
            r.append((i, j, i > 0 and ph[i - 1] == 'ˈ')); i = j
        else: i += 1
    return r


def synth(text, acc, voice, kind):
    global SESS, DUR, PIT
    if SESS is None:
        cpu = ['CPUExecutionProvider']
        SESS = ort.InferenceSession(patched(), so, providers=cpu)
        DUR = ort.InferenceSession(sub('dur', ['dur_new']), so, providers=cpu)
        PIT = ort.InferenceSession(sub('f0', ['/encoder/F0_proj/Conv_output_0']), so, providers=cpu)
    ph, words, rises = A.run(text, acc, voice)
    end = '' if ph[-1:] in '.!?,' and ph else '.'
    ph += end
    bad = {c for c in ph if c not in VOCAB}
    if bad: raise ValueError(f'{bad} in {ph} ({text})')
    ids = [0] + [VOCAB[c] for c in ph] + [0]
    N = len(ids); ds = np.ones((1, N), np.float32); sp = spans(ph)
    star = [(a, b) for _, a, b, s in words if s]
    if acc in ('us', 'gb'): star, rises = [], []   # the plain version gets no drawl and no lift
    if rises and voice == 'bm_lewis': voice = 'bm_daniel'   # this voice goes creaky at the end and cannot lift
    st = VOI[voice][len(ph)].astype(np.float32).reshape(1, 256)
    k1, k2 = {'tx': (1.28, .92), 'txl': (1.12, .97), 'nz': (.97, 1.1), 'nzl': (1, 1.04)}.get(acc, (1, 1))
    for a, b, s in sp:
        m = k1 if s else k2
        if s and any(x <= a < y for x, y in star): m = {'tx': 2.0, 'txl': 1.6}.get(acc, 1.25)
        ds[0, a + 1:b + 1] = m
    speed = SPEED[acc] * (.92 if kind == 'w' else 1.0)
    f0n = '/encoder/F0_proj/Conv_output_0'
    base = {'tokens': np.array([ids], np.int64), 'style': st, 'speed': np.array([speed], np.float32), 'dur_scale': ds}
    dur = DUR.run(['dur_new'], base)[0].reshape(-1)
    T = int(dur.sum()); cum = np.concatenate([[0], np.cumsum(dur)])
    mul = np.ones((1, 1, 2 * T), np.float32); add = np.zeros((1, 1, 2 * T), np.float32)
    if rises or star or acc == 'tx':
        f0 = PIT.run([f0n], base)[0].reshape(-1)
        v = f0 > 60; med = np.exp(np.median(np.log(f0[v]))) if v.any() else 150
        st_ = np.zeros(2 * T); goal = []
        if acc == 'tx' and kind != 'w': st_[v] += 0.18 * 12 * np.log2(f0[v] / med)
        for x, y in star:
            for a, b, s in sp:
                if s and x <= a < y and not any(abs(r - y) < 3 for r in rises):
                    p, q = int(cum[a + 1] * 2), int(cum[b + 1] * 2); u = np.linspace(0, 1, max(q - p, 2))[:q - p]
                    st_[p:q] += (3.2 if acc == 'tx' else 1.6) * np.sin(np.pi * np.clip(u / .75, 0, 1)) - 2.0 * np.clip((u - .6) / .4, 0, 1)
        for r in rises:
            c = [s for s in sp if s[2] and s[0] < r] or [s for s in sp if s[0] < r]
            lv = [s for s in sp if s[0] < r][-1]
            p = int(cum[c[-1][0] + 1] * 2); q = min(int(cum[r + 1] * 2), 2 * T); z = max(int(cum[lv[1] + 1] * 2) - p, 4)
            u = np.clip(np.arange(q - p) / z, 0, 1)
            goal.append((p, q, med * .94 * 2 ** (8.5 * u ** 1.3 / 12)))
        k = np.hanning(9); k /= k.sum(); st_ = np.convolve(st_, k, 'same')
        mul[0, 0] = 2 ** (np.clip(st_, -12, 14) / 12)
        for p, q, g in goal:   # a lift sets the pitch outright, since some voices let the ending go breathy
            mix = np.clip(np.arange(q - p) / 4, 0, 1); mul[0, 0, p:q] *= 1 - mix; add[0, 0, p:q] = g * mix
    y, f0 = SESS.run(['audio', f0n], {**base, 'f0_mul': mul, 'f0_add': add}); y = y.reshape(-1); f0 = f0.reshape(-1) * mul[0, 0] + add[0, 0]
    # trim to speech
    e = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, 'same')); on = np.where(e > max(e.max() * .02, 1e-4))[0]
    a, b = max(on[0] - 900, 0), min(on[-1] + 2400, len(y)); y = y[a:b].copy(); off = a / SR
    y[:120] *= np.linspace(0, 1, 120); y[-1200:] *= np.linspace(1, 0, 1200)
    y *= min(.085 / np.sqrt(np.mean(y[np.abs(y) > .01] ** 2) + 1e-9), .93 / np.abs(y).max())
    tm = lambda i: round(min(max(float(cum[i + 1]) * HOP / SR - off, 0), len(y) / SR), 3)
    W = [[w, tm(a), tm(b), ph[a:b]] for w, a, b, _ in words]
    seg = []
    for i, (w, a, b, _) in enumerate(words):
        for x, z, s in sp:
            if s and a <= x < b: seg.append([i, tm(x - 1), tm(z), ph[x:z]])  # the stress mark holds the vowel's onset
    d = len(y) / SR; n = 48; t = (np.linspace(0, d, n) + off) * SR / 300; g = f0[np.clip(t.astype(int), 0, len(f0) - 1)]
    en = np.array([np.sqrt(np.mean(y[int(i * len(y) / n):int((i + 1) * len(y) / n)] ** 2)) for i in range(n)])
    contour = [int(round(x)) if x > 60 and q > .012 else 0 for x, q in zip(g, en)]
    return y, dict(d=round(d, 3), w=W, s=seg, f=contour, q=1)


def retime(c, m):
    """older cached clips: move vowel starts back onto the stress mark"""
    ph, words, _ = A.run(c['t'], c['a'], c['v']); ph += '' if ph[-1:] in '.!?,' and ph else '.'
    ids = [0] + [VOCAB[x] for x in ph] + [0]; ds = np.ones((1, len(ids)), np.float32); sp = spans(ph); star = [(a, b) for _, a, b, s in words if s]
    k1, k2 = {'tx': (1.28, .92), 'txl': (1.12, .97), 'nz': (.97, 1.1), 'nzl': (1, 1.04)}.get(c['a'], (1, 1))
    for a, b, s in sp:
        ds[0, a + 1:b + 1] = ({'tx': 2.0, 'txl': 1.6}.get(c['a'], 1.25) if s and any(x <= a < y for x, y in star) else k1 if s else k2)
    dur = DUR.run(['dur_new'], {'tokens': np.array([ids], np.int64), 'style': VOI[c['v']][len(ph)].astype(np.float32).reshape(1, 256),
                                'speed': np.array([SPEED[c['a']] * (.92 if c['k'] == 'w' else 1)], np.float32), 'dur_scale': ds})[0].reshape(-1)
    cum = np.concatenate([[0], np.cumsum(dur)]) * HOP / SR; j = 0
    for i, (w, a, b, _) in enumerate(words):
        for x, z, s in sp:
            if s and a <= x < b:
                m['s'][j][1] = round(max(m['s'][j][1] - float(cum[x + 1] - cum[x]), 0), 3); j += 1
    m['q'] = 1; return m


def mp3(y):
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(SR); e.set_channels(1); e.set_quality(3); e.silence()
    return bytes(e.encode((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush())


def key(c): return hashlib.sha1('|'.join([VER, c['a'], c['v'], c['t'], c['k']]).encode()).hexdigest()[:20]


if __name__ == '__main__':
    clips = json.load(open(sys.argv[1])); cache = sys.argv[2]; sh, n = int(sys.argv[3]), int(sys.argv[4]); lim = int(sys.argv[5]) if len(sys.argv) > 5 else 10 ** 9
    os.makedirs(cache, exist_ok=True); done = 0
    for c in clips[sh::n]:
        p = f'{cache}/{key(c)}'
        if os.path.exists(p + '.json'):
            m = json.load(open(p + '.json'))
            if 'q' not in m:
                if DUR is None: DUR = ort.InferenceSession(sub('dur', ['dur_new']), so, providers=['CPUExecutionProvider'])
                json.dump(retime(c, m), open(p + '.json', 'w'), ensure_ascii=False)
            continue
        try: y, m = synth(c['t'], c['a'], c['v'], c['k'])
        except Exception as ex: print('FAIL', c, repr(ex)[:200], flush=True); continue
        open(p + '.mp3', 'wb').write(mp3(y)); json.dump(m, open(p + '.json', 'w'), ensure_ascii=False); done += 1
        if done >= lim: break
    print('done', done, flush=True)

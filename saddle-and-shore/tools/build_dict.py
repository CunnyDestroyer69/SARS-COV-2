"""Accent dictionary for the script coach: the most common English words respelled in each accent.
usage: build_dict.py out.json [count]"""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import accent as A
from spell import respell, keyof, stem
from wordfreq import top_n_list
n = int(sys.argv[2]) if len(sys.argv) > 2 else 9000
SKIP = re.compile(r"(fuck|shit|cunt|nigg|fagg|porn|slut|whore|bitch|cock|dick|pussy|tits|rape|penis|vagina|anal|sex|nazi|hitler|jihad|isis)", re.I)
words = [w for w in top_n_list('en', n + 3000) if re.fullmatch(r"[a-z]+('[a-z]+)?", w) and (len(w) > 1 or w in 'ai') and not SKIP.search(w)][:n]
for w in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'extra_words.txt')).read().split():
    if w not in words: words.append(w)
VO = {'tx': 'am_fenrir', 'txl': 'am_fenrir', 'us': 'am_fenrir', 'nz': 'bm_lewis', 'nzl': 'bm_lewis', 'gb': 'bm_lewis'}
out = {}
def one(w, acc):
    ph, ws, _ = A.run(w, acc, VO[acc]); return ''.join(ph[a:b] for _, a, b, _ in ws)
for i, w in enumerate(words):
    try: p = {a: one(w, a) for a in VO}
    except Exception as e: print('skip', w, e); continue
    r = []
    for a, s in (('tx', 'us'), ('txl', 'us'), ('nz', 'gb'), ('nzl', 'gb')):
        r.append(respell(p[a], a, w) + ('*' if stem(p[a]) != stem(p[s]) else ''))
    r.append(keyof(w, 'us') or ''); r.append(keyof(w, 'gb') or '')
    if r[1] == r[0]: r[1] = ''
    if r[3] == r[2]: r[3] = ''
    out[w] = '|'.join(r)
# Small grammar words are said quickly in a sentence, so the coach shows their quick forms, not the drawn-out ones.
WEAK = '''a uh||uh| an uhn||uhn| and uhn*||uhn*| the thuh||thuh| to tuh||tuh| for fer*||fuh*| of uh*|uhv|uhv| in ihn||uhn*| is ihz||uhz*| it iht||uht*| its ihts||uhts*|
as uhz||uhz| at uht||uht| that that||thuht| this thihs||thuhs*| his hihz||uhz*| him ihm||uhm*| them thuhm||thuhm| then thihn*||thihn*| than thuhn||thuhn| with wihth||wuhth*|
will wihl||wuhl*| can kihn*|kuhn|kuhn| have hav||huhv| has haz||huhz| had had||huhd| did dihd||duhd*| been bihn||bihn*| into ihn-tuh||uhn-tuh*| if ihf||uhf*| when wihn*||wihn*|'''.split()
def weak(out):
    for w, q in zip(WEAK[::2], WEAK[1::2]):
        if w in out: out[w] = q + '|' + '|'.join(out[w].split('|')[-2:])
weak(out)
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), os.path.getsize(sys.argv[1]))

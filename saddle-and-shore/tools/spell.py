"""Phonemes -> plain-letter respelling, plus the sound family of each word."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import accent as A
MAP = [('əɹɹ', 'ur'), ('jyː', 'yew'), ('jˈyː', 'yew')]
TX = {'aːɹ': 'ahr', 'aː': 'ah', 'æʊ': 'a·oo', 'ɛɪ': 'eh·ee', 'ɛə': 'eh·uh', 'ɪə': 'ee·uh', 'æə': 'a·uh', 'ɪu': 'ih·oo', 'ɔʊ': 'aw·oo', 'ɔː': 'aw', 'ɔɪ': 'oy', 'Q': 'uh·oh', 'iə': 'ee·uh'}
NZ = {'ɑɪə': 'oy·uh', 'ɑɪ': 'o·ee', 'æɪ': 'a·ee', 'ɛʊə': 'eh·ow·uh', 'ɛʊ': 'eh·oo', 'ɪʊ': 'ih·oo', 'ɨʊ': 'uh·oo', 'ʌʊə': 'ow·uh', 'ʌʊ': 'ah·oo', 'ɒʊ': 'o·oo', 'ɪə': 'ee·uh', 'ɪi': 'uh·ee', 'iːʊ': 'ee·oo', 'oːʊ': 'aw·oo', 'oːl': 'awl', 'oɪ': 'oy',
      'oː': 'aw', 'ɔː': 'aw', 'aː': 'ah', 'øː': 'eu', 'ɜː': 'eu', 'yː': 'ew', 'ɨ': 'uh', 'ɪ': 'ih', 'ɛ': 'eh', 'a': 'uh', 'iːa': 'ee·uh', 'iːə': 'ee·uh', 'ɔ': 'o'}
V = {'I': 'eye', 'A': 'ay', 'O': 'oh', 'Q': 'oh', 'W': 'ow', 'Y': 'oy', 'iː': 'ee', 'i': 'ee', 'uː': 'oo', 'u': 'oo', 'ɑː': 'ah', 'ɑ': 'ah', 'ɔ': 'aw', 'ɔː': 'aw', 'ɜɹ': 'ur', 'ɜː': 'ur', 'əɹ': 'er', 'ə': 'uh', 'ᵊ': 'uh', 'ʌ': 'uh', 'ɛː': 'air', 'ɛ': 'eh', 'e': 'eh',
     'ɪ': 'ih', 'ᵻ': 'ih', 'æ': 'a', 'ʊ': 'uu', 'ɒ': 'o', 'a': 'ah', 'ɪə': 'ee·uh', 'o': 'oh'}
C = {'ʃ': 'sh', 'ʒ': 'zh', 'ʧ': 'ch', 'ʤ': 'j', 'θ': 'th', 'ð': 'th', 'ŋ': 'ng', 'j': 'y', 'ɡ': 'g', 'ɹ': 'r', 'ɾ': 'd'}
ONS = set('p b t d k ɡ f v θ ð s z ʃ ʧ ʤ m n l ɹ w j h ɾ pl pɹ bl bɹ tɹ dɹ kl kɹ ɡl ɡɹ fl fɹ θɹ ʃɹ sp st sk sm sn sl sw tw kw dw spɹ stɹ skɹ spl skw kj bj fj mj pj hj vj'.split()) | {''}


def respell(ph, acc, word=''):
    C['ɾ'] = 'r' if 'ɾ' in A.NZLEX.get(word.lower(), '') else 'd'   # a tap spells R in Māori words, D in butter
    T = {**V, **(TX if acc in ('tx', 'txl') else NZ if acc in ('nz', 'nzl') else {})}
    vk = sorted(T, key=len, reverse=True); L = []; i = 0; st = False
    while i < len(ph):
        if ph[i] in 'ˈˌ': st = ph[i] == 'ˈ'; i += 1; continue
        for k in vk:
            if ph.startswith(k, i): L.append(('v', T[k], st)); i += len(k); st = False; break
        else:
            if ph[i] not in 'ː.,!? ': L.append(('c', ph[i], False))
            i += 1
    syl, cons = [], []
    for t, s, x in L:
        if t == 'c': cons.append(s); continue
        k = 0
        if syl:
            while k < len(cons) and ''.join(cons[k:]) not in ONS: k += 1
            if x is False and k == 0 and cons and syl[-1][1] and len(cons) == 1: k = 1 if len(syl[-1][0][-1]) < 3 else 0
            syl[-1][0].extend(C.get(c, c) for c in cons[:k])
        syl.append([[C.get(c, c) for c in cons[k:]] + [s], x]); cons = []
    if syl: syl[-1][0].extend(C.get(c, c) for c in cons)
    else: return ''.join(C.get(c, c) for c in cons)
    many = len(syl) > 1
    return '-'.join(''.join(s).upper() if x and many else ''.join(s) for s, x in syl)


KC = {}
def keyof(w, acc):
    g = 'us' if acc in ('tx', 'txl', 'us') else 'gb'
    if (w, g) not in KC: KC[w, g] = A.key_of(w, g)
    return KC[w, g]


def stem(s): return s.replace('ˌ', '').replace('ˈ', '').replace('ː', '').replace('ᵊ', 'ə')

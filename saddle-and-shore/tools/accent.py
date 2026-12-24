"""Text -> accent phonetics.

Turns marked-up English into Kokoro phoneme strings in four accents:
  tx  full Texan      txl  light Texan (boardroom)
  nz  full Kiwi       nzl  light Kiwi
  us  plain American  gb   plain British  (the "before" versions)
Markup: {word|phonemes} forces a pronunciation.
"""
import re
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path())
EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer.backend import EspeakBackend

_B = {l: EspeakBackend(l, preserve_punctuation=True, with_stress=True, words_mismatch='ignore')
      for l in ('en-us', 'en-gb-x-rp')}

# longest first
INV = ['tʃ', 'dʒ', 'aɪɚ', 'aɪə', 'aʊɚ', 'aʊə', 'aʊɐ', 'aɪɐ', 'ɔːɹ', 'oːɹ', 'ɑːɹ', 'juː', 'aɪ', 'aʊ', 'eɪ', 'oʊ', 'əʊ', 'ɔɪ',
       'ɪɹ', 'ɛɹ', 'ʊɹ', 'iə', 'ɪə', 'eə', 'ʊə', 'əl', 'iː', 'uː', 'ɑː', 'ɔː', 'ɜː', 'n̩', 'l̩']
VOW = set('aɪɚə ʊɐɔoɑeiɛuæʌɒɜᵻ')
VL = set('ptkfsθʃ') | {'tʃ'}

TXLEX = {  # word -> phonemes, always used in the full Texan accent
    "y'all": 'jˈɔl', "y'all's": 'jˈɔlz', "y'all're": 'jˈɔləɹ', "y'all'd": 'jˈɔləd', "fixin'": 'fˈɪksən', 'isn\'t': 'ˈɪdᵊnt', "wasn't": 'wˈʌdᵊnt',
    'business': 'bˈɪdnəs', "doesn't": 'dˈʌdᵊnt', "ain't": 'ˈɛɪnt', 'yellow': 'jˈɛləɹ', 'window': 'wˈɪndəɹ', 'windows': 'wˈɪndəɹz',
    'fellow': 'fˈɛləɹ', 'fellows': 'fˈɛləɹz', 'pillow': 'pˈɪləɹ', 'tomorrow': 'təmˈɑɹə', 'potato': 'pətˈɛɪɾəɹ', 'potatoes': 'pətˈɛɪɾəɹz',
    'police': 'pˈQlˌis', 'insurance': 'ˈɪnʃɹəns', 'july': 'ʤˈulˌaː', 'umbrella': 'ˈʌmbɹˌɛlə', 'cement': 'sˈimˌɪnt', 'tv': 'tˈivˌi',
    'detroit': 'dˈiʧɹˌYt', 'guitar': 'ɡˈɪtˌɑɹ', 'thanksgiving': 'θˈæŋksɡˌɪvən', 'entire': 'ˈɪntˌaːɹ', 'display': 'dˈɪsplˌɛɪ', 'hotel': 'hˈQtˌɛl',
    'on': 'ˈQn', 'our': 'ɑɹ', 'can\'t': 'kˈɛɪnt', 'get': 'ɡɪt', 'just': 'ʤɪst', 'for': 'fəɹ', 'to': 'tə', 'and': 'ən', 'of': 'ə', 'wolf': 'wˈʊf',
    'i': 'aː', "i'm": 'aːm', "i'd": 'aːd', "i'll": 'aːl', "i've": 'aːv', 'my': 'maː', 'thing': 'θˈæŋ', 'things': 'θˈæŋz', 'think': 'θˈæŋk', 'your': 'jəɹ', "you're": 'jəɹ',
    'idea': 'ˈaːdˌiə', 'texas': 'tˈɛksəs', 'ma\'am': 'mˈæəm', 'sir': 'sˈɜɹ', 'wash': 'wˈɔɹʃ', "d'you": 'ʤə', "'em": 'əm', 'help': 'hˈɛəp', 'helped': 'hˈɛəpt', 'where': 'wˈɛɹ',
}
TXLIGHT = {"y'all": 'jˈɔl', "y'all's": 'jˈɔlz', "y'all're": 'jˈɔləɹ', "y'all'd": 'jˈɔləd', "fixin'": 'fˈɪksən', 'and': 'ən', 'for': 'fəɹ', 'to': 'tə',
           'i': 'aː', "i'm": 'aːm', "i'd": 'aːd', "i'll": 'aːl', "i've": 'aːv', 'my': 'maː', 'your': 'jəɹ', "ma'am": 'mˈæəm', "ain't": 'ˈAnt', "d'you": 'ʤə', "'em": 'əm'}
NZLEX = {
    "g'day": 'ɡədˈæɪ', "d'you": 'ʤə', "'em": 'əm', 'scone': 'skˈɒn', 'scones': 'skˈɒnz',
    'eh': 'ˈæɪ', 'yeah': 'jˈɪə', 'yep': 'jˈɪp', 'aye': 'ˈæɪ', 'nah': 'nˈaː', 'and': 'ən', "'n'": 'ən', 'known': 'nˈʌʊən', 'grown': 'ɡɹˈʌʊən', 'thrown': 'θɹˈʌʊən', 'women': 'wˈʊmən',
    'kia': 'kˈiːa', 'ora': 'ˈoːɾa', 'whānau': 'fˈaːnʌʊ', 'māori': 'mˈaːʊɾi', 'aotearoa': 'ˌaːɔtˌɛaɾˈoːa', 'kai': 'kˈI', 'mana': 'mˈana', 'puku': 'pˈuku',
    'aroha': 'ˈaɾɔha', 'koha': 'kˈoːha', 'haere': 'hˈIɾɛ', 'mai': 'mˈI', 'rā': 'ɾˈaː', 'tū': 'tˈuː', 'tu': 'tˈuː', 'meke': 'mˈɛkɛ', 'ka': 'ka', 'pai': 'pˈI', 'mōrena': 'mˈoːɾɛna',
    'pāua': 'pˈaːwa', 'kūmara': 'kˈuːmaɾa', 'pōhutukawa': 'pˌoːhutukˈawa', 'tūī': 'tˈuːiː', 'hāngī': 'hˈaːŋiː', 'marae': 'maɾˈI', 'tapu': 'tˈapu', 'iwi': 'ˈiwi',
    'waka': 'wˈaka', 'taonga': 'tˈaɔŋa', 'mahi': 'mˈahi', 'whakatāne': 'fˌakatˈaːnɛ', 'whangārei': 'fˌaŋaːɾˈA', 'whanganui': 'fˌaŋanˈui', 'hoki': 'hˈoːki',
    'taupō': 'tˈʌʊpˌɔː', 'tauranga': 'tˈʌʊɾaŋa', 'rotorua': 'ɾˌɔtɔɾˈua', 'wānaka': 'wˈaːnaka', 'kaikōura': 'kˌIkˈɔːɾa', 'timaru': 'tˈimaɾˌu',
    'taranaki': 'tˌaɾanˈaki', 'waikato': 'wˈIkˌatɔ', 'paraparaumu': 'pˌaɾapaɾˈʌʊmu', 'waiheke': 'wIhˈɛkɛ', 'whare': 'fˈaɾɛ', 'whenua': 'fˈɛnua',
    'papamoa': 'pˌapəmˈoːə', 'whakatipu': 'fˌakətˈipuː', 'piha': 'pˈiːhə', 'raglan': 'ɹˈɛɡlən', 'gizza': 'ɡˈəzə', 'to': 'tə', 'for': 'fə', 'as': 'əz', 'of': 'əv', 'wellington': 'wˈɛlɪŋtən', 'mum': 'mˈam', 'often': 'ˈɒftən', 'the': 'ðə', 'a': 'ə',
}
LEX = {'tx': TXLEX, 'txl': TXLIGHT, 'nz': NZLEX, 'nzl': NZLEX, 'us': {"d'you": 'ʤə', "'em": 'əm', 'and': 'ænd', 'to': 'tə', "y'all": 'jˈɔl', "ma'am": 'mˈæm', "ain't": 'ˈAnt'},
       'gb': {"g'day": 'ɡədˈA', "d'you": 'ʤə', "'em": 'əm', 'scone': 'skˈɒn', 'scones': 'skˈɒnz', 'and': 'ænd', 'to': 'tə', 'kia': 'kˈiːə', 'ora': 'ˈɔːɹə', 'eh': 'ˈA'}}
CLOTH = set('''dog dogs boss bosses coffee lost cost costs long song songs off frog frogs office offices soft cross log logs hog hogs gone wrong strong
moth broth cloth toss tossed sausage along across often loss belong longer stronger fog foggy golf dollar'''.split()) - {'dollar', 'golf'}

NZV = {  # per-voice symbols, tuned by measuring formants of the output
    'bf_emma': dict(D='ɪ', K='ɨ', N='øː', G='yː'), 'bm_lewis': dict(D='ɪ', K='ɨ', N='øː', G='yː'), 'bm_george': dict(D='ɪ', K='ə', N='ɜː', G='yː'),
    'bm_daniel': dict(D='ɪ', K='ɨ', N='ɜː', G='yː'), 'bf_isabella': dict(D='ɪ', K='ɨ', N='øː', G='yː'), 'bf_lily': dict(D='ɪ', K='ɨ', N='ɜː', G='yː'),
}


def toks(w):
    out, i, st = [], 0, ''
    while i < len(w):
        c = w[i]
        if c in 'ˈˌ':
            st = c; i += 1; continue
        for p in INV:
            if w.startswith(p, i):
                out.append((p, st)); i += len(p); st = ''; break
        else:
            out.append((c, st)); i += 1; st = ''
    return out


def isv(p): return p[0] in VOW and p not in ('ɾ',)


BASE = {'tʃ': 'ʧ', 'dʒ': 'ʤ', 'n̩': 'ᵊn', 'l̩': 'ᵊl', 'ʔ': 't', 'ɐ': 'ə', 'ɚ': 'əɹ', 'r': 'ɹ', 'x': 'k', 'ɫ': 'l', '̩': '', 'g': 'ɡ'}
US = {**BASE, 'aɪɚ': 'Iəɹ', 'aɪə': 'Iə', 'aʊɚ': 'Wəɹ', 'aʊə': 'Wə', 'ɔːɹ': 'ɔɹ', 'oːɹ': 'ɔɹ', 'ɑːɹ': 'ɑɹ', 'juː': 'ju', 'aɪ': 'I', 'aʊ': 'W', 'eɪ': 'A', 'oʊ': 'O',
      'ɔɪ': 'Y', 'iː': 'i', 'uː': 'u', 'ɑː': 'ɑ', 'ɔː': 'ɔ', 'ɜː': 'ɜɹ', 'iə': 'iə', 'əl': 'ᵊl'}
GB = {**BASE, 'aɪə': 'Iə', 'aɪɐ': 'Iə', 'aʊə': 'Wə', 'aʊɐ': 'Wə', 'aɪ': 'I', 'aʊ': 'W', 'eɪ': 'A', 'əʊ': 'Q', 'oʊ': 'Q', 'ɔɪ': 'Y', 'iə': 'ɪə', 'eə': 'ɛː', 'əl': 'ᵊl', 'ɚ': 'ə', 'ᵻ': 'ɪ'}


def conv(word, acc, voice, nextv):
    """one espeak word -> accent phonemes. nextv: does the next word start with a vowel?"""
    T = toks(word); n = len(T); out = ''
    nv = sum(isv(p) for p, _ in T)
    for i, (p, s) in enumerate(T):
        nx = T[i + 1][0] if i + 1 < n else ''
        pv = T[i - 1][0] if i else ''
        last = i == n - 1
        closed = not last
        mono = nv == 1
        r = None
        if acc in ('us', 'gb'):
            r = (US if acc == 'us' else GB).get(p, p)
            if acc == 'gb' and p == 'ɪ' and last and nv > 1: r = 'i'
        elif acc in ('tx', 'txl'):
            full = acc == 'tx'
            if p == 'aɪ': r = 'I' if (not full and nx in VL and s) else 'aː'
            elif p in ('aɪɚ', 'aʊɚ'): r = 'aːɹ' if full else US[p]
            elif p == 'aʊ': r = 'æʊ'
            elif p == 'ɔɪ': r = ('ɔː' if nx == 'l' else 'ɔɪ') if full else 'Y'
            elif p == 'eɪ':
                if nx == 'l' and full: r = 'ɛə'
                elif last and nv > 1 and not s and pv == 'd' and full: r = 'i'
                else: r = 'ɛɪ' if full else 'A'
            elif p == 'iː' and nx == 'l': r = 'ɪə' if full else 'i'
            elif p == 'oʊ': r = 'Q' if full and nx != 'l' else 'O'
            elif p == 'uː': r = 'ɪu' if full and nx != 'l' and s else 'u'
            elif p in ('ɛ',) and nx in ('n', 'm'): r = 'ɪə' if full and mono and s else 'ɪ'
            elif p == 'ɛ' and s and mono and full: r = 'A' if nx in ('ɡ', 'g') else 'ɛə'
            elif p == 'ɪ' and s and mono and full and nx not in ('ŋ',): r = 'ɪə'
            elif p == 'æ' and s and mono and full and nx not in ('p', 't', 'k', 'tʃ', 'ŋ'): r = 'æə'
            elif p == 'ɔː' and nx not in ('ɹ', 'l'): r = 'ɔʊ' if s else 'ɔ'
            elif p == 'ŋ' and last and nv > 1 and pv == 'ɪ' and not T[i - 1][1]: r = 'n'
            else: r = US.get(p, p)
        else:
            full = acc == 'nz'; Z = NZV.get(voice, NZV['bf_emma'])
            coda_l = p == 'l' and not (nx and isv(nx)) and not (last and nextv)
            nl = nx == 'l' and not (i + 2 < n and isv(T[i + 2][0]))
            yod = lambda k: k + 1 < n and T[k][0] == 'j' and T[k + 1][0] in ('uː', 'ʊə')
            if p in 'td' and (nx == 'juː' or yod(i + 1)): r = 'ʧ' if p == 't' else 'ʤ'
            elif p == 'j' and pv in ('t', 'd'): r = ''
            elif p == 'juː' and pv in ('t', 'd'): r = Z['G']
            elif p == 'juː': r = 'j' + Z['G']
            elif p == 'uː': r = 'uː' if nx == 'l' else Z['G']
            elif p == 'iː': r = ('iː' if nl else 'ɪi') if s and full else 'iː'
            elif p == 'ɪ' and last and nv > 1: r = 'iː'
            elif p == 'i' and last: r = 'iː'
            elif p == 'ɪ' and nx == 'ŋ': r = 'ɪ'
            elif p in ('ɪ', 'ᵻ'): r = Z['K'] if s else 'ə'
            elif p == 'ɛ': r = 'ɛ' if nx == 'l' else Z['D']
            elif p == 'æ': r = 'ɛ'
            elif p == 'ʌ': r = 'a'
            elif p == 'ɑː': r = 'aː'
            elif p == 'ɔː' or p == 'ʊə': r = 'oː'
            elif p == 'ɜː': r = Z['N']
            elif p in ('iə', 'ɪə', 'eə'): r = 'ɪə'
            elif p == 'eɪ': r = 'æɪ' if full else 'A'
            elif p == 'aɪ': r = 'ɑɪ' if full else 'I'
            elif p in ('aɪə', 'aɪɐ'): r = 'ɑɪə' if full else 'Iə'
            elif p in ('aʊə', 'aʊɐ'): r = 'ɛʊə'
            elif p == 'aʊ': r = 'ɛʊ' if full else 'æʊ'
            elif p == 'əʊ': r = ('ɒʊ' if nl else 'ʌʊ') if full else 'Q'
            elif p == 'ɔɪ': r = 'oɪ' if full else 'Y'
            elif p == 'əl' and full and not nextv and last: r = 'ʊ'
            elif coda_l and full: r = '' if pv in ('ʊ', 'əʊ') and nx else 'ʊ' if pv not in ('ʊ', 'uː', 'əʊ') else 'l'
            elif p == 't' and full and pv and nx and isv(pv) and nx in ('ə', 'ɐ', 'ɪ', 'əl', 'i') and not (i + 1 < n and T[i + 1][1]): r = 'ɾ'
            else: r = GB.get(p, p)
        if r is None: r = p
        # stress sits right before the vowel
        out += (s + r) if isv(p) or not s else r
    return out


def fix(p):
    return p.replace('ʧjyː', 'ʧyː').replace('ː ː', 'ː ').replace('ʤjyː', 'ʤyː')


KEYS = {'aɪ': 'PRICE', 'eɪ': 'FACE', 'oʊ': 'GOAT', 'əʊ': 'GOAT', 'uː': 'GOOSE', 'juː': 'GOOSE', 'iː': 'FLEECE', 'ɪ': 'KIT', 'ɛ': 'DRESS', 'æ': 'TRAP', 'ʌ': 'STRUT',
        'ɔː': 'THOUGHT', 'ɒ': 'LOT', 'ɜː': 'NURSE', 'aʊ': 'MOUTH', 'ɔɪ': 'CHOICE', 'iə': 'NEAR', 'ɪə': 'NEAR', 'eə': 'NEAR', 'ɪɹ': 'NEAR', 'ɛɹ': 'SQUARE', 'ɔːɹ': 'NORTH', 'oːɹ': 'NORTH',
        'ɑːɹ': 'START', 'aɪɚ': 'FIRE', 'aʊɚ': 'FIRE', 'aɪə': 'FIRE', 'aʊə': 'FIRE', 'ʊ': 'FOOT'}


def key_of(word, acc):
    """lexical set of the stressed vowel, from the standard pronunciation"""
    lang = 'en-us' if acc in ('tx', 'txl', 'us') else 'en-gb-x-rp'
    r = _B[lang].phonemize([word], strip=True)[0].replace(' ', '')
    if word.lower() in CLOTH and lang == 'en-us': r = r.replace('ɑː', 'ɔː', 1)
    T = toks(r); best = None
    for i, (p, s) in enumerate(T):
        if isv(p) and (s == 'ˈ' or best is None):
            nx = T[i + 1][0] if i + 1 < len(T) else ''
            if p == 'ɑː': k = 'LOT' if lang == 'en-us' else 'START'
            else: k = KEYS.get(p)
            if lang == 'en-us' and p == 'ɛ' and nx in 'nm' and nx: k = 'PEN'
            if lang == 'en-us' and nx == 'l' and k in ('FLEECE', 'FACE', 'GOOSE'): k += 'L'
            best = (k, s)
            if s == 'ˈ': break
    return best[0] if best else None


def run(text, acc, voice):
    """returns phoneme string, word list [(text, start, end, starred)], rising flag"""
    text = text.replace('’', "'").replace('‘', "'")
    lang = 'en-us' if acc in ('tx', 'txl', 'us') else 'en-gb-x-rp'
    lex = LEX[acc]
    parts = re.findall(r"\{[^}]+\}|\*|\^|[A-Za-zāēīōūĀĒĪŌŪ']+(?:-[A-Za-z']+)*|[^A-Za-zāēīōūĀĒĪŌŪ'{}*^]+", text)
    items, star = [], False
    for q in parts:
        if q == '*': star = not star; continue
        if q == '^': items.append(['r', '^', q, star]); continue
        if q[0] == '{':
            w, ph = q[1:-1].split('|', 1); items.append(['p', ph.replace('oʊ', 'O').replace('eɪ', 'A'), w, star])
        elif re.match(r"[A-Za-zāēīōūĀĒĪŌŪ']", q):
            lw = q.lower()
            if lw in lex: items.append(['p', lex[lw], q, star])
            else: items.append(['t', q, q, star])
        else: items.append(['x', q, q, star])
    i = 0
    while i < len(items):
        if items[i][0] != 't': i += 1; continue
        j = i; words = []
        while j < len(items) and (items[j][0] == 't' or (items[j][0] == 'x' and items[j][1].strip() == '')):
            if items[j][0] == 't': words.append(j)
            j += 1
        res = _B[lang].phonemize([' '.join(items[k][1] for k in words)], strip=True)[0].split()
        if len(res) != len(words):
            res = [_B[lang].phonemize([items[k][1]], strip=True)[0].replace(' ', '') for k in words]
        for k, r in zip(words, res):
            w = items[k][1].lower()
            if w in CLOTH and acc in ('tx', 'txl'): r = r.replace('ɑː', 'ɔː', 1)
            items[k][0] = 'e'; items[k][1] = r
        i = j
    out, W, rises = '', [], []
    for i, it in enumerate(items):
        if it[0] == 'r': rises.append(len(out)); continue
        if it[0] == 'x':
            s = re.sub(r'[^ !,.:;?—…]', ' ' if it[1].strip() == '' else '', it[1].replace('\n', ' ')); out += re.sub(r' +', ' ', s)
            continue
        nextv = False
        for m in items[i + 1:]:
            if m[0] == 'x' and m[1].strip(): break
            if m[0] in 'pe':
                b = re.sub('[ˈˌ]', '', m[1]); nextv = bool(b) and isv(b[0]); break
        if it[0] == 'p':
            ph = it[1]; lw = it[2].lower()
            if lw == 'for' and nextv and acc in ('nz', 'nzl'): ph = 'fəɹ'
        else:
            ph = conv(it[1], acc, voice, nextv)
        ph = fix(ph)
        W.append((it[2], len(out), len(out) + len(ph), it[3]))
        out += ph
    pad = len(out) - len(out.lstrip())
    return out[pad:].rstrip(), [(w, a - pad, b - pad, s) for w, a, b, s in W], [r - pad for r in rises]


if __name__ == '__main__':
    for a, v, t in [('tx', 'am_fenrir', "My wife's fixin' to buy some ice, but ten dollars ain't gonna do it."), ('txl', 'am_puck', "I'll send that file over by nine tonight, and y'all can take a look."),
                    ('tx', 'af_heart', "Well bless your heart, it's a mighty fine day for a cold drink."), ('nz', 'bf_emma', 'Yes, the fish and chips were really good, better than the bad bread by the beach, eh.'),
                    ('nz', 'bm_lewis', "Yeah nah, she'll be right mate. The milk's in the chilly bin."), ('nz', 'bm_george', "Kia ora! I've known her for ten years. The bear stood near the chair, and the idea of it was good."),
                    ('nz', 'bf_emma', 'School, help, feel, yellow helicopter, full, all right, Tuesday, new tune, due. Women. Rabbit. Dance.'), ('gb', 'bf_emma', 'Yes, the fish and chips were really good, better than the bad bread.'), ('us', 'am_fenrir', "My wife's going to buy some ice.")]:
        print(a, *run(t, a, v))

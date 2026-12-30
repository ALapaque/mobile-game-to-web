# Prépare les listes de mots à partir de deux sources libres :
#   python3 -I mots.py <Lexique383.txt> <index.aff> <index.dic> <sortie.json>
import sys, re, json, csv, unicodedata, collections
LEX, AFF, DIC, OUT = sys.argv[1:5]
def norm(w): return ''.join(c for c in unicodedata.normalize('NFD', w.replace('œ', 'oe').replace('æ', 'ae')) if not unicodedata.combining(c))
SFX = collections.defaultdict(list)
for l in open(AFF, encoding='utf8'):
    p = l.split()
    if len(p) >= 5 and p[0] == 'SFX' and not l.startswith('#'):
        add, _, cont = p[3].partition('/')
        SFX[p[1]].append(('' if p[2] == '0' else p[2], '' if add == '0' else add, re.compile(p[4] + '$'), [cont[i:i + 2] for i in range(0, len(cont), 2)]))
VALID = set()
def grow(w, flags, depth=0):
    if '{}' in flags: return
    if '()' not in flags: VALID.add(w)
    for f in flags:
        for strip, add, cond, cont in SFX.get(f, ()):
            if w.endswith(strip) and cond.search(w) and depth < 2: grow(w[:len(w) - len(strip)] + add, cont, depth + 1)
for l in open(DIC, encoding='utf8'):
    e = l.split()
    if not e: continue
    w, _, f = e[0].partition('/')
    if w[:1].islower(): grow(w, [f[i:i + 2] for i in range(0, len(f), 2)])
VALID = {w for w in VALID if re.fullmatch(r'[a-z]{3,7}', norm(w)) and re.fullmatch(r'[a-zàâäéèêëîïôöùûüçœæÿñ]+', w)}
rows = collections.defaultdict(list)
for r in csv.DictReader(open(LEX, encoding='cp1252', errors='replace'), delimiter='\t', quoting=csv.QUOTE_NONE):
    f = lambda k: float(r[k].replace(',', '.') or 0)
    rows[r['1_ortho']].append((f('9_freqfilms2') + f('10_freqlivres'), min(f('7_freqlemfilms2'), f('8_freqlemlivres')), r['4_cgram'], r['3_lemme'], r['11_infover'].strip('"'), r['6_nombre'], r['5_genre']))
forms, cands = collections.defaultdict(list), {}
for w in VALID:
    o = w.replace('œ', 'oe').replace('æ', 'ae'); rs = rows.get(o, []); freq = sum(r[0] for r in rs); forms[norm(w)].append((freq, w))
    if not rs: continue
    r = max(rs); cg = r[2]; lemma = r[3] == o
    ok = (cg.startswith(('NOM', 'ADJ')) and (lemma or r[5] != 'p')) or cg == 'ADV' or (cg == 'VER' and (lemma or 'par:pas' in r[4] and r[5] != 'p')) or cg.startswith(('PRO', 'PRE', 'CON'))
    if ok and freq >= 1.5: cands[w] = (round(min(freq, r[1] * 2) if not lemma else freq, 2), cg, lemma)
best = {k: max(v)[1] for k, v in forms.items()}
pool = {}
for k, w in best.items():
    if w in cands: pool[w] = cands[w]
json.dump({'valid': sorted(best.values()), 'pool': pool}, open(OUT, 'w'), ensure_ascii=False)
print(len(VALID), len(best), len(pool), collections.Counter(len(norm(w)) for w in pool))

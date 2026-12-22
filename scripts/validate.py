#!/usr/bin/env python3
"""Adatvalidálás + lefedettség. Kilépési kód 1, ha hiba van. Használat: python3 scripts/validate.py [--strict]"""
import json, re, sys, glob, unicodedata
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parent.parent
DATA, SRC = ROOT / 'src' / 'data', ROOT / 'src'
ERR, WARN = [], []
err = lambda m: ERR.append(m)
warn = lambda m: WARN.append(m)
SLUG = re.compile(r'^[a-z0-9]+(-[a-z0-9]+)*$')
STRICT = '--strict' in sys.argv


def j(name, required=True):
    p = DATA / name
    if not p.exists():
        (err if required else warn)(f'hiányzó fájl: {name}')
        return None
    try:
        return json.loads(p.read_text(encoding='utf-8'))
    except Exception as e:
        err(f'{name}: érvénytelen JSON ({e})')
        return None


def norm(s):
    return unicodedata.normalize('NFD', str(s)).encode('ascii', 'ignore').decode().lower().strip()


def year_of(label):
    """'Kr. e. 490' -> -490; '1222' -> 1222; '1848–1849' -> 1848; 'Kr. e. 6. sz.' -> None"""
    s = label.strip()
    m = re.match(r'^(?:Kr\.\s?e\.\s?)(\d{1,4})(?!\d)(?!\.\s?sz(?:\.|ázad))', s)
    if m: return -int(m.group(1))
    m = re.match(r'^(?:Kr\.\s?u\.\s?)?(\d{1,4})(?!\d)(?!\.\s?sz(?:\.|ázad))', s)
    if m: return int(m.group(1))
    return None


NET_TYPES = {'csalad', 'szerelem', 'konfliktus', 'szovetseg', 'hatalom', 'egyeb'}
CC_TER = {'politikai', 'gazdasagi', 'tarsadalmi', 'nemzetkozi', 'katonai', 'technikai', 'eszmei', 'vallasi', 'kulturalis'}
TEXT_CHECKS = [
    (re.compile(r'\b(1[0-9]{3}|[1-9][0-9]{2})-(1[0-9]{3}|[0-9]{2,3})\b'), 'évszám-intervallum kötőjellel (nagykötőjel – kell)'),
    (re.compile(r'Kr\.e\.|Kr\. e\.(?=\d)|Kr\.u\.'), 'Kr. e./Kr. u. írásmód (szóközzel: „Kr. e. 490”)'),
    (re.compile(r'<[a-z/][^>]*>'), 'HTML-címke a szövegben'),
]


def km_check(where, s, lo, hi):
    """kulcsmondat-jelölés (==…==): páros, nem vág ketté félkövért, darabszám lo..hi"""
    s = s or ''
    if s.count('==') % 2: err(f'{where}: páratlan számú == jel'); return
    km = re.findall(r'==(.+?)==', s)
    for m in km:
        if m.count('**') % 2: err(f'{where}: a kulcsmondat ketté vág egy félkövér részt: „{m[:50]}”')
        if len(m) > 340: warn(f'{where}: túl hosszú kulcsmondat ({len(m)} karakter)')
    if not lo <= len(km) <= hi: warn(f'{where}: {len(km)} kulcsmondat (várható {lo}–{hi})')


def text_scan(where, obj):
    if isinstance(obj, str):
        for rx, msg in TEXT_CHECKS:
            if rx.search(obj): warn(f'{where}: {msg}: „{rx.search(obj).group(0)}”')
    elif isinstance(obj, list):
        for i, x in enumerate(obj): text_scan(f'{where}[{i}]', x)
    elif isinstance(obj, dict):
        for k, x in obj.items():
            if k in ('forras', 'forrasok', 'hol', 'kereso', 'svg', 'src', 'id', 'lecke', 'leckek', 'elofeltetelek'): continue
            text_scan(f'{where}.{k}', x)


def main():
    tem = j('tematika.json')
    if not tem: return report()
    tk_ids = {t['id'] for t in tem['temakorok']}
    pont_ids = {p['id'] for t in tem['temakorok'] for p in t['temak']}
    kozep_pontok = [(t['id'], p['id']) for t in tem['temakorok'] for p in t['temak'] if p.get('kozepszint')]
    lessons = tem['leckek']
    lids = [l['id'] for l in lessons]
    L = set(lids)
    LTK = {l['id']: l['temakor'] for l in lessons}
    if len(L) != len(lids): err('ismétlődő lecke-azonosító')
    for l in lessons:
        if not SLUG.match(l['id']): err(f'rossz lecke-azonosító: {l["id"]}')
        if l.get('temakor') not in tk_ids: err(f'{l["id"]}: ismeretlen témakör')
        for k in l.get('kovetelmenyek', []):
            if k not in pont_ids: err(f'{l["id"]}: ismeretlen követelménypont {k}')
    if sorted(l['sorrend'] for l in lessons) != list(range(1, len(lessons) + 1)): err('a leckék sorrendje nem folytonos')
    if not 30 <= len(lessons) <= 50: err(f'leckeszám {len(lessons)} (30–50 kell)')
    covered = {k for l in lessons for k in l.get('kovetelmenyek', [])}
    miss = [p for _, p in kozep_pontok if p not in covered]
    if miss: err(f'lefedetlen középszintű követelménypontok: {miss}')
    print(f'Követelmény-lefedettség: {len(kozep_pontok) - len(miss)}/{len(kozep_pontok)} középszintű pont leckéhez rendelve')

    # --- leckék tartalma
    content = {}
    for f in sorted(glob.glob(str(DATA / 'leckek-*.json'))):
        try: arr = json.loads(Path(f).read_text(encoding='utf-8'))
        except Exception as e: err(f'{Path(f).name}: érvénytelen JSON ({e})'); continue
        for x in arr:
            if x.get('id') not in L: err(f'{Path(f).name}: ismeretlen lecke {x.get("id")}')
            if x.get('id') in content: err(f'kétszer szereplő lecke: {x.get("id")}')
            content[x.get('id')] = x
    need = {'attekintes': dict, 'jellemzes': str, 'miert': list, 'kovetkezmenyek': list, 'osszefuggesek': dict, 'fogalmak': list,
            'szemelyek': list, 'evszamok': list, 'modszer': dict, 'peldak': list, 'hibak': list, 'osszefoglalas': list, 'onellenorzes': dict}
    mins = {'miert': 3, 'fogalmak': 5, 'evszamok': 3, 'peldak': 2, 'hibak': 3, 'osszefoglalas': 5}
    for lid in lids:
        x = content.get(lid)
        if not x: err(f'nincs tartalom: {lid}'); continue
        for k, typ in need.items():
            if not isinstance(x.get(k), typ) or not x.get(k): err(f'{lid}: hiányzó/üres mező {k}')
        km_check(f'{lid}: jellemzes', x.get('jellemzes'), 1, 2)
        for k, n in mins.items():
            if isinstance(x.get(k), list) and len(x[k]) < n: warn(f'{lid}: {k} csak {len(x[k])} (min. {n})')
        a = x.get('attekintes') or {}
        for k in ('cel', 'erettsegi'):
            if not a.get(k): err(f'{lid}: attekintes.{k} üres')
        for p in a.get('elofeltetelek', []):
            if p not in L: err(f'{lid}: ismeretlen előfeltétel {p}')
        bv = x.get('bevezeto')
        if not isinstance(bv, dict): err(f'{lid}: nincs konkrét bevezető (bevezeto)')
        else:
            for k in ('lenyeg', 'szoveg'):
                t = bv.get(k)
                if not isinstance(t, str) or len(t) < 60: err(f'{lid}: bevezeto.{k} hiányzik vagy túl rövid')
                elif t.count('**') % 2 or t.count('==') % 2: err(f'{lid}: bevezeto.{k}: páratlan kiemelésjel')
            km_check(f'{lid}: bevezeto.szoveg', bv.get('szoveg'), 1, 1)
            for k, f1, f2 in (('evszamok', 'ev', 'mi'), ('szemelyek', 'nev', 'ki'), ('fogalmak', 'nev', 'mi')):
                arr = bv.get(k)
                if not isinstance(arr, list) or not (1 <= len(arr) <= 7) or not all(isinstance(e, dict) and e.get(f1) and e.get(f2) for e in arr): err(f'{lid}: bevezeto.{k} hibás (1–7 elem, {f1} + {f2})')
            yrs = json.dumps(x.get('evszamok', []), ensure_ascii=False).replace(' ', '')
            for e in bv.get('evszamok') or []:
                y = re.match(r'(?:Kr\.\s?[eu]\.\s?)?\d{1,4}', str(e.get('ev', '')))
                if not y or y.group(0).replace(' ', '') not in yrs: warn(f'{lid}: a bevezető évszáma nincs a lecke évszámai közt: {e.get("ev")}')
        o = x.get('onellenorzes') or {}
        if len(o.get('gyors', [])) < 5: warn(f'{lid}: kevés gyors kérdés ({len(o.get("gyors", []))})')
        fs = o.get('feladatok', [])
        if {f.get('szint') for f in fs} < {'alap', 'kozepes', 'erettsegi'}: err(f'{lid}: hiányzik alap/közepes/érettségi szintű saját feladat')
        for i, f in enumerate(fs):
            if not f.get('kerdes') or not f.get('megoldas'): err(f'{lid}:{i} feladat kérdés/megoldás hiányzik')
            if not f.get('tippek'): warn(f'{lid}:{i} feladatnak nincs tippje')
        m = x.get('modszer') or {}
        if m.get('tipus') not in ('forras', 'terkep', 'tablazat', 'kep', 'rovid', 'kifejtos'): err(f'{lid}: ismeretlen módszertípus {m.get("tipus")}')
        if len(m.get('lepesek', [])) < 3: warn(f'{lid}: módszer kevés lépés')
        for e in x.get('evszamok', []):
            if year_of(e.get('ev', '')) is None and not re.search(r'sz(\.|ázad)', e.get('ev', '')): warn(f'{lid}: nem értelmezhető évszám „{e.get("ev")}”')
        if not x.get('forrasok'): warn(f'{lid}: nincs forráslista')
        text_scan(lid, x)


    # --- stabil id-k (haladás-kulcsok) és mini-kérdések
    lock_p = ROOT / 'scripts' / 'id-lock.json'
    if lock_p.exists():
        lock = json.loads(lock_p.read_text(encoding='utf-8'))
        for lid, d in lock.items():
            x = content.get(lid) or {}
            o = x.get('onellenorzes') or {}
            for kind in ('gyors', 'feladatok'):
                have = [g.get('id') for g in o.get(kind, [])]
                if len(set(have)) != len(have): err(f'{lid}: ismétlődő {kind}-id')
                for i in d.get(kind, []):
                    if i not in have: err(f'{lid}: eltűnt a(z) {kind} „{i}” id – a mentett haladás elveszne')
    # ---- saját vázlatábrák (src/data/abrak/<lecke>.json)
    na = 0
    for f in sorted(glob.glob(str(DATA / 'abrak' / '*.json'))):
        try: ad = json.loads(Path(f).read_text(encoding='utf-8'))
        except Exception as e: err(f'{Path(f).name}: érvénytelen JSON ({e})'); continue
        lid = ad.get('lecke')
        if lid not in L or Path(f).stem != lid: err(f'{Path(f).name}: rossz lecke-id')
        ids = set()
        for a in ad.get('abrak', []):
            w = f'ábra {lid}/{a.get("id")}'; na += 1
            if not a.get('id') or a['id'] in ids: err(f'{w}: hiányzó vagy ismétlődő id')
            ids.add(a.get('id'))
            if not a.get('cim') or not a.get('forras'): err(f'{w}: cím vagy forrás (tankönyvi oldal) hiányzik')
            if a.get('lepes', 1) not in (1, 2, 3, 4, 5, 6, 7): err(f'{w}: lepes 1–7 kell')
            t = a.get('tipus'); long_ = []
            box = lambda x: isinstance(x, dict) and x.get('nev')
            if t == 'szerkezet':
                sz = a.get('szintek') or []; kt = a.get('kotok') or []
                if len(sz) < 2 or len(kt) != len(sz) - 1: err(f'{w}: szintek ≥ 2 és kotok = szintek − 1 kell')
                for x in sz:
                    el = x.get('elemek') or []
                    if not 1 <= len(el) <= 5 or not all(box(e) for e in el): err(f'{w}: szintenként 1–5 elem, mindnek „nev”')
                    long_ += el
                for k_ in kt:
                    if k_.get('irany', 'le') not in ('le', 'fel', 'mindket'): err(f'{w}: ismeretlen irány')
            elif t == 'piramis':
                r = a.get('retegek') or []
                if not 2 <= len(r) <= 7 or not all(box(e) for e in r): err(f'{w}: 2–7 réteg, mindnek „nev”')
                long_ += r
            elif t == 'folyamat':
                r = a.get('lepesek') or []
                if not 2 <= len(r) <= 8 or not all(box(e) for e in r): err(f'{w}: 2–8 lépés, mindnek „nev”')
                long_ += r
            elif t == 'osszevetes':
                o = a.get('oszlopok') or []; so = a.get('sorok') or []
                if not 2 <= len(o) <= 3 or not so or any(len(x.get('ertekek') or []) != len(o) or not x.get('szempont') for x in so): err(f'{w}: 2–3 oszlop, soronként szempont + oszlopszámnyi érték')
            elif t == 'adat':
                d = a.get('adatok') or []
                if not 2 <= len(d) <= 10 or any(not x.get('nev') or not isinstance(x.get('ertek'), (int, float)) for x in d): err(f'{w}: 2–10 adat, név + szám érték')
            else: err(f'{w}: ismeretlen típus „{t}”')
            for e in long_:
                if len(e.get('nev', '')) > 60: warn(f'{w}: hosszú doboznév ({len(e["nev"])} kar.)')
                if len(e.get('leiras', '') or '') > 160: warn(f'{w}: hosszú leírás ({len(e["leiras"])} kar.)')
            text_scan(w, a)
    if na: print(f'vázlatábrák: {na} db')
    qtypes = {'valaszt', 'igazhamis', 'parosit', 'sorrend', 'hianyzo'}
    nq = 0
    for f in sorted(glob.glob(str(DATA / 'miniquiz' / '*.json'))):
        try: mq = json.loads(Path(f).read_text(encoding='utf-8'))
        except Exception as e: err(f'{Path(f).name}: érvénytelen JSON ({e})'); continue
        lid = mq.get('lecke')
        if lid not in L or Path(f).stem != lid: err(f'{Path(f).name}: rossz lecke-id')
        ids = set()
        for q in mq.get('kerdesek', []):
            w = f'kvíz {lid}/{q.get("id")}'; nq += 1
            if q.get('id') in ids: err(f'{w}: ismétlődő id')
            ids.add(q.get('id'))
            if q.get('tipus') not in qtypes: err(f'{w}: ismeretlen típus')
            if not isinstance(q.get('lepes'), int) or not 0 <= q['lepes'] <= 5: err(f'{w}: lepes 0–5 kell')
            if not q.get('k') or not q.get('magyarazat'): err(f'{w}: kérdés/magyarázat hiányzik')
            t = q.get('tipus')
            if t in ('valaszt', 'hianyzo'):
                op = q.get('opciok') or []
                if len(op) < 3 or not isinstance(q.get('helyes'), int) or not 0 <= q['helyes'] < len(op): err(f'{w}: opciók/helyes hibás')
                if len(set(op)) != len(op): err(f'{w}: ismétlődő opció')
                if t == 'hianyzo' and '___' not in q.get('k', ''): err(f'{w}: a hiányzó szó jele (___) nincs a szövegben')
            if t == 'igazhamis' and not isinstance(q.get('helyes'), bool): err(f'{w}: helyes true/false kell')
            if t == 'parosit':
                pr = q.get('parok') or []
                if len(pr) < 3 or any(len(x) != 2 for x in pr) or len({x[1] for x in pr}) != len(pr): err(f'{w}: párok hibásak (min. 3, egyedi jobb oldal)')
            if t == 'sorrend':
                el = q.get('elemek') or []
                if len(el) < 3 or any(not e.get('t') or not e.get('ev') for e in el): err(f'{w}: sorrend-elemek hibásak')
                ys = [year_of(e.get('ev', '')) for e in el]
                if all(y is not None for y in ys) and ys != sorted(ys): err(f'{w}: a sorrend-elemek nincsenek időrendben')
            text_scan(w, q)
    print(f'Mini-kérdések: {nq}')

    # --- idővonal
    tl = j('idovonal.json') or []
    ids = set()
    for e in tl:
        w = f'idovonal {e.get("id")}'
        if e.get('id') in ids: err(f'{w}: ismétlődő id')
        ids.add(e.get('id'))
        if not isinstance(e.get('ev'), int): err(f'{w}: ev nem egész szám'); continue
        if e.get('veg') is not None and (not isinstance(e['veg'], int) or e['veg'] < e['ev']): err(f'{w}: veg < ev')
        if e.get('temakor') not in tk_ids: err(f'{w}: ismeretlen témakör')
        if e.get('lecke') and e['lecke'] not in L: err(f'{w}: ismeretlen lecke {e["lecke"]}')
        if e.get('tema') not in ('politika', 'gazdasag', 'tarsadalom', 'vallas-kultura', 'haboru', 'nemzetkozi'): err(f'{w}: ismeretlen téma {e.get("tema")}')
        y = year_of(e.get('cimke', ''))
        if e.get('pontossag', 'ev') == 'ev' and y is not None and y != e['ev']: err(f'{w}: a címke ({e.get("cimke")}) és az ev ({e["ev"]}) eltér')
        if not e.get('forras'): warn(f'{w}: nincs forrás')
    # azonos éven belül a fájl sorrendje az időrend: a címkében szereplő hónap és nap nem mehet visszafelé
    HO = ('január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december')
    prev = {}
    for e in tl:
        m = re.search(r'\b(' + '|'.join(HO) + r')(?:–\w+)?\s*(\d+)?', e.get('cimke', ''))
        if not m or e.get('veg') not in (None, e.get('ev')): continue
        k = (HO.index(m[1]), int(m[2] or 0))
        if prev.get(e['ev'], (-1, 0)) > k: err(f'idovonal {e.get("id")}: azonos éven belül nem időrendben áll')
        prev[e['ev']] = k
    # korszakhatár-ellenőrzés (durva): témakörök időrendje
    order = {t['id']: t['sorszam'] for t in tem['temakorok']}
    rng = {}
    for e in tl:
        if isinstance(e.get('ev'), int) and e.get('temakor') in order: rng.setdefault(e['temakor'], []).append(e['ev'])
    meds = {k: sorted(v)[len(v) // 2] for k, v in rng.items()}
    seq = [meds[k] for k in sorted(meds, key=lambda k: order[k])]
    if seq != sorted(seq): warn(f'a témakörök idővonal-mediánjai nem időrendiek: {seq}')
    print(f'Idővonal: {len(tl)} bejegyzés, ebből kulcs: {sum(1 for e in tl if e.get("kulcs"))}')

    for name in ('fogalomtar.json', 'szemelyek.json'):
        arr = j(name) or []
        seen = set()
        for x in arr:
            if x.get('id') in seen: err(f'{name}: ismétlődő id {x.get("id")}')
            seen.add(x.get('id'))
            if not SLUG.match(str(x.get('id', ''))): err(f'{name}: rossz id {x.get("id")}')
            if x.get('temakor') not in tk_ids: err(f'{name} {x.get("id")}: ismeretlen témakör')
            for lid in x.get('leckek', []):
                if lid not in L: err(f'{name} {x.get("id")}: ismeretlen lecke {lid}')
            if not (x.get('def') or x.get('szerep')): err(f'{name} {x.get("id")}: üres magyarázat')
        print(f'{name}: {len(arr)} tétel')

    # --- lexika-lefedettség (kerettanterv)
    lex = tem.get('lexika') or {}
    if lex.get('ellenorizve'):
        pool = ' | '.join(norm(x.get('nev', '')) for x in (j('fogalomtar.json') or []) + (j('szemelyek.json') or []))
        pool += ' | ' + ' | '.join(norm(e.get('cim', '') + ' ' + e.get('cimke', '')) for e in tl)
        pool += ' | ' + ' | '.join(norm(json.dumps(content.get(l, {}), ensure_ascii=False)) for l in lids)
        tot = hit = 0; missing = []
        pool = re.sub(r'\s+', ' ', pool.replace('-', ' '))   # „Kamenyec-Podolszkij” ~ „Kamenyec Podolszk”
        clean = lambda x: re.sub(r'\s+', ' ', norm(x).replace('-', ' ')).strip()
        # gyűjtőfogalmak és körülírt elemek: ezek közül mindnek szerepelnie kell
        ALIAS = {'Hanza kereskedelmi hálózat': ['Hanza'],
                 'Magyarország miniszterelnökei a rendszerváltoztatás óta': ['Antall József', 'Horn Gyula', 'Orbán Viktor', 'Gyurcsány Ferenc']}
        def text_ok(item):
            base = re.split(r',', item)[0]
            plain = re.sub(r'\(.*?\)', '', base).strip()
            if plain in ALIAS: return all(clean(a) in pool for a in ALIAS[plain])
            if '/' in plain: return all(clean(x) in pool for x in plain.split('/') if x.strip())   # Párizs/Versailles
            alts = [plain]
            for par in re.findall(r'\((.*?)\)', base):
                if par[:1].isupper(): alts.append(par)                               # Leningrád (Szentpétervár), de nem: Szibéria (munkatáborok)
                alts.append(par + ' ' + re.sub(r'\b[IVX]+\.\s*', '', plain))          # I. (Hunyadi) Mátyás → Hunyadi Mátyás
            return any(clean(a) and clean(a) in pool for a in alts) or (not alts[0].strip() and clean(item) in pool)
        for tkid, d in (lex.get('temakorok') or {}).items():
            for kind in ('fogalmak', 'szemelyek', 'evszamok', 'topografia'):
                for item in d.get(kind, []):
                    tot += 1
                    if kind == 'evszamok':
                        m = re.match(r'^((?:Kr\.\s?[eu]\.\s?)?\d{1,4})', item.strip())
                        yk = norm(m.group(1)).replace(' ', '') if m else ''
                        ys = (yk, re.sub(r'^kr\.u\.', '', yk)) if yk else ()           # az idővonal a Kr. u. éveket előtag nélkül írja
                        ok = bool(yk) and any(norm(e.get('cimke', '')).replace(' ', '').startswith(ys) for e in tl if e.get('kulcs'))
                        if not m: ok = text_ok(re.sub(r'\(.*?\)', '', item))       # évszám nélküli elem: szöveges egyezés
                    else:
                        ok = text_ok(item)
                    if ok: hit += 1
                    else: missing.append(f'{tkid}/{kind}: {item}')
        print(f'Kerettantervi lexika lefedettsége (szöveges egyezés): {hit}/{tot}')
        if missing: warn(f'nem talált lexikai elemek ({len(missing)}): ' + '; '.join(missing[:60]) + (' …' if len(missing) > 60 else ''))

    # --- térképek
    maps = j('terkepek.json') or []
    for m in maps:
        p = SRC / m.get('svg', '')
        if not p.exists(): err(f'térkép {m.get("id")}: hiányzó SVG'); continue
        s = p.read_text(encoding='utf-8')
        if 'viewBox' not in s: err(f'térkép {m["id"]}: nincs viewBox')
        if re.search(r'<svg[^>]*\swidth="\d', s): warn(f'térkép {m["id"]}: fix szélesség az <svg>-n')
        if re.search(r'<(image|script|foreignObject)', s): err(f'térkép {m["id"]}: tiltott elem (image/script)')
        if re.search(r'(?:fill|stroke|stop-color|color)\s*[:=]\s*"?#[0-9a-fA-F]{3,8}', s): err(f'térkép {m["id"]}: rögzített hex szín – csak var(--map-…) tokent használj')
        kinds = {c for c in re.findall(r'class="(m-[a-z]+)[^"]*\bkey\b', s) if c != 'm-lbl'}
        kl = [x for x in m.get('jelmagyarazat', []) if x.get('kiemel')]
        if len(kinds) > 1 or len(kl) > 1: err(f'térkép {m["id"]}: legfeljebb egy kiemelt (narancs) elem lehet: {sorted(kinds)}')
        if bool(kinds) != bool(kl): err(f'térkép {m["id"]}: a „key” elem és a jelmagyarázat „kiemel” jelzése nem egyezik')
        if not m.get('figyelj'): err(f'térkép {m["id"]}: nincs „mit figyelj meg?”')
        for lid in m.get('leckek', []):
            if lid not in L: err(f'térkép {m["id"]}: ismeretlen lecke {lid}')
        if m.get('temakor') not in tk_ids: err(f'térkép {m["id"]}: ismeretlen témakör')
    print(f'Térképek: {len(maps)}')

    # --- hivatalos feladatok
    idx = j('feladatok-index.json')
    sol = {}
    for f in sorted(glob.glob(str(DATA / 'feladatok-megoldas-*.json'))):
        try:
            for t in json.loads(Path(f).read_text(encoding='utf-8')): sol[t['id']] = t
        except Exception as e: err(f'{Path(f).name}: {e}')
    kihagyott = json.loads((ROOT / 'scripts' / 'kihagyott-feladatok.json').read_text(encoding='utf-8'))['feladatok']
    if idx:
        utpages = {}
        for s in idx['feladatsorok']:
            utpages[s['sor']] = pymupdf.open(ROOT / s['ut']).page_count
        for s in idx['feladatsorok']:
            tasks = [t for t in idx['feladatok'] if t['sor'] == s['sor']]
            ki = {k: v for k, v in kihagyott.items() if v['sor'] == s['sor']}
            nums = sorted([t['sorszam'] for t in tasks] + [v['sorszam'] for v in ki.values()])
            if nums != list(range(1, 17)): err(f'{s["kod"]}: a feladatsorszámok (a kihagyottakkal együtt) nem 1–16: {nums}')
            for k in ki:
                if any(t['id'] == k for t in tasks): err(f'{k}: kihagyott feladat, mégis az indexben van')
                if k in sol: err(f'{k}: kihagyott feladat, mégis van megoldás/besorolás')
            ip = 0
            for t in tasks:
                for k in t['kepek']:
                    if not (SRC / k['src']).exists(): err(f'{t["id"]}: hiányzó kép {k["src"]}')
                x = sol.get(t['id'])
                if not x: err(f'{t["id"]}: nincs megoldás/besorolás'); continue
                if x.get('temakor') not in tk_ids: err(f'{t["id"]}: ismeretlen témakör')
                if x.get('kivul'):  # a 2024-től érvényes követelményben nincs (vagy csak emelt szintű): nem maradhat az oldalon
                    err(f'{t["id"]}: „kivul” feladat – a témája 2024 óta nem középszintű követelmény, a scripts/kihagyott-feladatok.json-be kell tenni')
                elif x.get('lecke') not in L: err(f'{t["id"]}: ismeretlen lecke {x.get("lecke")}')
                elif LTK[x['lecke']] != x.get('temakor'): err(f'{t["id"]}: a lecke témaköre ({LTK[x["lecke"]]}) ≠ {x.get("temakor")}')
                for lid in x.get('leckek', []):
                    if lid not in L: err(f'{t["id"]}: ismeretlen további lecke {lid}')
                if x.get('altema') and x['altema'] not in pont_ids: err(f'{t["id"]}: ismeretlen altéma {x["altema"]}')
                for p in x.get('ut_oldalak', []):
                    if not 1 <= p <= utpages[s['sor']]: err(f'{t["id"]}: útmutató-oldal {p} kívül esik')
                if not x.get('ut_oldalak'): err(f'{t["id"]}: nincs útmutató-oldal')
                if x.get('csak_besorolas'):  # 2023-ig: csak besorolás, a megoldás a hivatalos útmutatóban
                    if x.get('megoldas') or x.get('kifejtos'): err(f'{t["id"]}: „csak_besorolas”, mégis van kidolgozott megoldás')
                    if t['resz'] == 'I': ip += x.get('pont') or 0
                    elif x.get('pont') != (17 if t['sorszam'] in (13, 14) else 33): err(f'{t["id"]}: kifejtős max pont {x.get("pont")}')
                    text_scan(t['id'], {k: v for k, v in x.items() if k != 'kereso'})
                    continue
                if t['resz'] == 'I':
                    ip += x.get('pont') or 0
                    sm = sum(float(m.get('pont') or 0) for m in x.get('megoldas', []))
                    if abs(sm - (x.get('pont') or 0)) > 0.01: err(f'{t["id"]}: a részpontok összege ({sm}) ≠ max pont ({x.get("pont")})')
                else:
                    exp = 17 if t['sorszam'] in (13, 14) else 33
                    if x.get('pont') != exp: err(f'{t["id"]}: kifejtős max pont {x.get("pont")} (várt {exp})')
                    if not (x.get('kifejtos') or {}).get('szempontok'): err(f'{t["id"]}: kifejtős szempontok hiányoznak')
                    else:
                        sp = sum(float(z.get('pont') or 0) for z in x['kifejtos']['szempontok'])
                        target = x['kifejtos'].get('nyers_osszeg') or exp
                        if abs(sp - target) > 0.01: err(f'{t["id"]}: a kifejtős szempontok pontösszege {sp} ≠ {target}')
                        if x['kifejtos'].get('nyers_osszeg') and not x['kifejtos'].get('atvaltas'): err(f'{t["id"]}: nyerspont van, átváltás nincs')
                text_scan(t['id'], {k: v for k, v in x.items() if k != 'kereso'})
            ip_ki = sum(v['pont'] for v in ki.values() if v['resz'] == 'I')
            if ip != 50 - ip_ki: err(f'{s["kod"]}: az I. rész pontösszege {ip} ({50 - ip_ki} kell' + (f', mert {ip_ki} pontnyi feladat kimaradt' if ip_ki else '') + ')')
        nb = sum(1 for x in sol.values() if x.get('csak_besorolas'))
        print(f'Hivatalos feladatok: {len(idx["feladatok"])} ({len(idx["feladatsorok"])} feladatsor), kidolgozott megoldással: {len(sol) - nb}, csak besorolással: {nb}')

    # --- szóbeli
    sz = j('szobeli.json')
    if sz:
        tt = [t for t in sz.get('tetelek', []) if not t.get('kiegeszito')]
        kieg = [t for t in sz.get('tetelek', []) if t.get('kiegeszito')]
        if kieg: print(f'Szóbeli kiegészítő tételek: {len(kieg)}')
        if not 20 <= len(tt) <= 22: err(f'szóbeli: {len(tt)} tétel (20–22 kell)')
        if tt:
            hu = sum(1 for t in tt if t.get('magyar')) / len(tt); post = sum(1 for t in tt if t.get('1849_utan')) / len(tt)
            if not .55 <= hu <= .65: warn(f'szóbeli: magyar arány {hu:.0%} (55–65% az előírás)')
            if not .45 <= post <= .55: warn(f'szóbeli: 1849 utáni arány {post:.0%} (45–55% az előírás)')
            print(f'Szóbeli: {len(tt)} tétel, magyar {hu:.0%}, 1849 után {post:.0%}')
        terul = set(tem.get('szobeli_temateruletek') or [])
        for t in tt + kieg:
            for lid in t.get('leckek', []):
                if lid not in L: err(f'szóbeli {t.get("id")}: ismeretlen lecke {lid}')
            if terul and t.get('terulet') not in terul: err(f'szóbeli {t.get("id")}: ismeretlen tématerület „{t.get("terulet")}”')
            ib = t.get('idobeosztas', [])
            if not ib or not re.search(r'15\D*$', ib[-1].get('perc', '')): err(f'szóbeli {t.get("id")}: az időbeosztás nem 15 percig tart')
            for k in ('vazlat', 'fogalmak', 'evszamok', 'szemelyek', 'forrastipusok', 'kerdesek', 'hibak'):
                if not t.get(k): err(f'szóbeli {t.get("id")}: üres {k}')
            for k in t.get('kidolgozas', []):
                if not (isinstance(k, dict) and k.get('cim') and k.get('szoveg')): err(f'szóbeli {t.get("id")}: hibás kidolgozás-bekezdés')
                else: km_check(f'szóbeli {t.get("id")} „{k["cim"]}”', k['szoveg'], 1, 1)
            text_scan(f'szóbeli {t.get("id")}', t)
            # szereplőháló: [azonosító, név, szerep, (rövid név)], kapcsolat: [kitől, kihez, típus, felirat]; mindenki elérhető a központi szereplőtől
            sr = t.get('szereplok')
            w = f'szóbeli {t.get("id")} szereplőháló'
            if not tt or t in tt:
                if not isinstance(sr, dict): err(f'{w}: hiányzik')
            if isinstance(sr, dict):
                P, Ls = sr.get('p') or [], sr.get('l') or []
                pid = [x[0] if isinstance(x, list) and x else None for x in P]
                if not 3 <= len(P) <= 9: err(f'{w}: {len(P)} szereplő (3–9 fér el az ábrán)')
                for x in P:
                    if not (isinstance(x, list) and 3 <= len(x) <= 4 and all(isinstance(y, str) and y.strip() for y in x) and re.fullmatch(r'[a-z][a-z0-9]{0,19}', x[0])): err(f'{w}: hibás szereplő {x!r}')
                if len(pid) != len(set(pid)): err(f'{w}: ismétlődő szereplő-azonosító')
                adj = {i: set() for i in pid}
                for l in Ls:
                    if not (isinstance(l, list) and len(l) == 4 and l[0] in adj and l[1] in adj and l[0] != l[1] and l[2] in NET_TYPES and isinstance(l[3], str) and l[3].strip()):
                        err(f'{w}: hibás kapcsolat {l!r}'); continue
                    adj[l[0]].add(l[1]); adj[l[1]].add(l[0])
                    if len(l[3].split(';')[0]) > 70: warn(f'{w}: túl hosszú ábrafelirat (a „;” előtti rész legfeljebb 70 karakter): {l[3][:40]}…')
                if pid and pid[0] in adj:
                    seen, st = {pid[0]}, [pid[0]]
                    while st:
                        for y in adj[st.pop()] - seen: seen.add(y); st.append(y)
                    if seen != set(adj): err(f'{w}: nincs kapcsolatban a központi szereplővel: {", ".join(sorted(set(adj) - seen))}')
            # ok–okozat ábra: okok [idő, terület, címke, magyarázat] (hosszu/rovid/kivalto), következmények (rovid/hosszu)
            cc = t.get('okokozat')
            w = f'szóbeli {t.get("id")} ok–okozat'
            if cc is None and t in tt: err(f'{w}: hiányzik')
            if cc is not None:
                if not (isinstance(cc, dict) and isinstance(cc.get('esemeny'), str) and cc['esemeny'].strip() and isinstance(cc.get('ido'), str) and cc['ido'].strip()):
                    err(f'{w}: hiányzó esemény vagy időpont'); cc = {}
                for side, idos, order in (('okok', ('hosszu', 'rovid', 'kivalto'), 'hosszú → rövid → kiváltó'), ('kov', ('rovid', 'hosszu'), 'rövid → hosszú')):
                    rows = cc.get(side) or []
                    if not 4 <= len(rows) <= 7: err(f'{w}: {len(rows)} elem a(z) {side} oldalon (4–7 kell)')
                    ok_rows = [x for x in rows if isinstance(x, list) and len(x) == 4 and x[0] in idos and x[1] in CC_TER and all(isinstance(y, str) and y.strip() for y in x[2:])]
                    for x in rows:
                        if x not in ok_rows: err(f'{w}: hibás elem {x!r}')
                    for x in ok_rows:
                        if len(x[2]) > 48: err(f'{w}: túl hosszú címke (legfeljebb 48 karakter): {x[2]}')
                        if not 30 <= len(x[3]) <= 320: err(f'{w}: a magyarázat 30–320 karakter legyen: {x[2]}')
                    if [idos.index(x[0]) for x in ok_rows] != sorted(idos.index(x[0]) for x in ok_rows): err(f'{w}: a(z) {side} sorrendje {order} legyen')
                    if not any(x[0] == 'hosszu' for x in ok_rows): err(f'{w}: nincs hosszú távú elem a(z) {side} oldalon')
                    if not any(x[0] == 'rovid' for x in ok_rows): err(f'{w}: nincs rövid távú elem a(z) {side} oldalon')
                if sum(1 for x in cc.get('okok') or [] if isinstance(x, list) and x and x[0] == 'kivalto') > 1: err(f'{w}: legfeljebb egy kiváltó ok')
            sf = t.get('szim_forras')
            if sf is not None and not (isinstance(sf, dict) and all(isinstance(sf.get(k), str) and sf.get(k).strip() for k in ('cim', 'szoveg', 'kerdes'))):
                err(f'szóbeli {t.get("id")}: hibás szimulátor-forrás')
            elif sf is None and t in tt: warn(f'szóbeli {t.get("id")}: nincs szimulátor-forrás')
        ids = [t.get('id') for t in tt + kieg]
        if len(ids) != len(set(ids)): err('szóbeli: ismétlődő tétel-azonosító')
        sors = [t['sorszam'] for t in tt if t.get('sorszam')]
        if len(sors) != len(set(sors)): err('szóbeli: ismétlődő sorszám')

    me = j('mintaesszek.json', required=False)
    if me is not None:
        ids = set()
        for e in me:
            w = f'mintaesszé {e.get("id")}'
            if e.get('id') in ids: err(f'{w}: ismétlődő id')
            ids.add(e.get('id'))
            if e.get('tipus') not in ('rovid', 'hosszu'): err(f'{w}: tipus rovid/hosszu')
            segs = e.get('szegmensek') or []
            if not segs or any(not isinstance(x.get('t'), str) for x in segs): err(f'{w}: szegmensek hibásak')
            if any(x.get('k') not in (None, 'T', 'K', 'F', 'E') for x in segs): err(f'{w}: ismeretlen jelölés')
            n = len(re.findall(r'[\w]+(?:[-–][\w]+)*', ' '.join(x.get('t', '') for x in segs)))
            lo, hi = (100, 130) if e.get('tipus') == 'rovid' else (210, 260)
            if not lo <= n <= hi: err(f'{w}: {n} szó ({lo}–{hi} kell)')
            for lid in e.get('leckek', []):
                if lid not in L: err(f'{w}: ismeretlen lecke {lid}')
            for k in ('tema', 'feladat'):
                if not e.get(k): err(f'{w}: üres {k}')
            text_scan(w, e)
        print(f'Mintaesszék: {len(me)}')
    gy = j('gyakorlas.json')
    if gy:
        have = {t['id'] for t in gy.get('tipusok', [])}
        for need_t in ('forras', 'terkep', 'tablazat', 'kep', 'rovid', 'kifejtos'):
            if need_t not in have: err(f'gyakorlas: hiányzó típus {need_t}')
        if not gy.get('diagnozis'): err('gyakorlas: nincs diagnózis')
        if not (gy.get('kifejtos') or {}).get('checklist'): err('gyakorlas: nincs esszé-checklist')
    st = j('strategia.json')
    if st and not (st.get('irasbeli') or {}).get('idobeosztas'): err('strategia: nincs időbeosztás')
    report()


def report():
    for w in WARN: print('FIGYELEM:', w)
    for e in ERR: print('HIBA:', e)
    print(f'\n{len(ERR)} hiba, {len(WARN)} figyelmeztetés')
    sys.exit(1 if ERR or (STRICT and WARN) else 0)


if __name__ == '__main__':
    main()

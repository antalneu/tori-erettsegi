#!/usr/bin/env python3
"""Build: HTML (CSS, JS, közös ERS-modul, kis „core” adat) + külön adatdarabok és betűk.
Kimenetek:
  dist/site/index.html + data/*.json + fonts/ + img/ + pdf/   (közös oldal, artifact: a darabok lustán töltődnek, ERS.data)
  dist/offline/tori-erettsegi-offline.html  (egyetlen fájl, a feladatképek is beágyazva; a PDF-gombok a pdf/ mappát keresik mellette)
"""
import base64, json, shutil, sys, glob, hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DATA, DIST = ROOT / 'src', ROOT / 'src' / 'data', ROOT / 'dist'
LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'


def jload(name, default=None):
    p = DATA / name
    if not p.exists():
        if default is None:
            sys.exit(f'HIÁNYZÓ ADATFÁJL: {p}')
        print(f'  figyelem: {name} hiányzik, üres alapértelmezés')
        return default
    return json.loads(p.read_text(encoding='utf-8'))


def fonts_css(files=None):
    """Betűk: files=None → base64 a lapba (egyfájlos változat); files=(mappa, előtag) → külön .woff2 fájlok, a CSS ezekre hivatkozik."""
    out = []
    def face(fam, fname, style, weight, rng):
        f = SRC / 'fonts' / fname
        if not f.exists():
            return
        if files:
            shutil.copyfile(f, files[0] / fname)
            url = files[1] + fname
        else:
            url = 'data:font/woff2;base64,' + base64.b64encode(f.read_bytes()).decode()
        out.append(f"@font-face{{font-family:'{fam}';font-style:{style};font-display:swap;font-weight:{weight};"
                   f"src:url({url}) format('woff2');unicode-range:{rng}}}")
    for sub, rng in (('latin', LATIN), ('latin-ext', LATIN_EXT)):
        face('Geist', f'geist-{sub}-wght-normal.woff2', 'normal', '100 900', rng)
        face('Geist Mono', f'geist-mono-{sub}-wght-normal.woff2', 'normal', '100 900', rng)
        for st in ('normal', 'italic'):
            face('Literata', f'literata-{sub}-wght-{st}.woff2', st, '200 900', rng)
    return '\n'.join(out)


def collect():
    tem = jload('tematika.json')
    meta = {l['id']: l for l in tem['leckek']}
    content = {}
    for f in sorted(glob.glob(str(DATA / 'leckek-*.json'))):
        for l in json.loads(Path(f).read_text(encoding='utf-8')):
            content[l['id']] = l
    leckek = []
    for m in sorted(tem['leckek'], key=lambda x: x['sorrend']):
        l = dict(content.get(m['id'], {}))
        l.update({k: m[k] for k in ('id', 'temakor', 'sorrend', 'cim', 'kovetelmenyek', 'rovid') if k in m})
        mq = DATA / 'miniquiz' / f"{m['id']}.json"
        if mq.exists():
            l['miniquiz'] = json.loads(mq.read_text(encoding='utf-8'))['kerdesek']
        ab = DATA / 'abrak' / f"{m['id']}.json"
        if ab.exists():
            l['abrak'] = json.loads(ab.read_text(encoding='utf-8'))['abrak']
        leckek.append(l)
    idx = jload('feladatok-index.json')
    sol = {}
    for f in sorted(glob.glob(str(DATA / 'feladatok-megoldas-*.json'))):
        for t in json.loads(Path(f).read_text(encoding='utf-8')):
            sol[t['id']] = t
    feladatok = []
    for t in idx['feladatok']:
        x = dict(t)
        x.pop('pont_jelolesek', None)
        x.update(sol.get(t['id'], {}))
        feladatok.append(x)
    terkepek = jload('terkepek.json', [])
    for m in terkepek:
        p = SRC / m.get('svg', '')
        m['svg_tartalom'] = p.read_text(encoding='utf-8') if m.get('svg') and p.exists() else ''
        if m['svg_tartalom'].startswith('<?xml'):
            m['svg_tartalom'] = m['svg_tartalom'].split('?>', 1)[1].strip()
    return {
        'tematika': tem, 'leckek': leckek, 'feladatsorok': idx['feladatsorok'], 'feladatok': feladatok,
        'idovonal': jload('idovonal.json', []), 'fogalomtar': jload('fogalomtar.json', []),
        'szemelyek': jload('szemelyek.json', []), 'terkepek': terkepek,
        'szobeli': jload('szobeli.json', {'megjegyzes': '', 'tetelek': []}),
        'gyakorlas': jload('gyakorlas.json', {'tipusok': [], 'diagnozis': []}),
        'strategia': jload('strategia.json', {}), 'vizsga': jload('vizsga.json'), 'rovidites': jload('rovidites.json', {'lista': {}}), 'mintaesszek': jload('mintaesszek.json', []),
    }


# Adatdarabok: a lap csak a kis „core” részt kapja beágyazva; a többi külön JSON-fájl (lusta betöltés, ERS.data).
TASK_HEAVY = ('kereso', 'kifejtos', 'megoldas', 'tipp', 'kepek')
ORAL_LITE = ('id', 'sorszam', 'cim', 'magyar', 'kiegeszito', 'leckek', 'terulet', '1849_utan')


def split(data):
    core = {k: v for k, v in data.items() if k not in ('leckek', 'fogalomtar', 'szemelyek', 'idovonal', 'feladatok', 'terkepek', 'szobeli')}
    core['feladatok'] = [{k: v for k, v in t.items() if k not in TASK_HEAVY} for t in data['feladatok']]
    core['terkepek'] = [{k: v for k, v in m.items() if k != 'svg_tartalom'} for m in data['terkepek']]
    sz = data['szobeli']
    core['szobeli'] = dict(sz, tetelek=[{k: v for k, v in t.items() if k in ORAL_LITE} for t in sz.get('tetelek', [])])
    chunks = {
        'tanulas': {k: data[k] for k in ('leckek', 'fogalomtar', 'szemelyek', 'idovonal')},
        'feladatok': {t['id']: {k: t[k] for k in TASK_HEAVY if k in t} for t in data['feladatok']},
        'szobeli': {t['id']: {k: v for k, v in t.items() if k not in ORAL_LITE} for t in sz.get('tetelek', [])},
    }
    for m in data['terkepek']:
        chunks['map-' + m['id']] = m.get('svg_tartalom', '')
    return core, chunks


def jdump(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def page(tpl, css, js, ers_css, ers_js, fonts, core, chunks_tag, preload, imgs=''):
    return (tpl.replace('/*FONTS*/', fonts).replace('/*CSS*/', css)
            .replace('<!--ERS-CSS-->', f'<style id="ers-css">{ers_css}</style>')
            .replace('<!--PRELOAD-->', preload)
            .replace('/*DATA*/', jdump(core)).replace('<!--CHUNKS-->', chunks_tag)
            .replace('<!--IMGS-->', imgs)
            .replace('<!--ERS-JS-->', '<script id="ers-js">' + ers_js.replace('</script', '<\\/script') + '</script>')
            .replace('/*JS*/', js.replace('</script', '<\\/script')))


def main():
    data = collect()
    core, chunks = split(data)
    tpl = (SRC / 'index.html').read_text(encoding='utf-8')
    css = (SRC / 'styles.css').read_text(encoding='utf-8')
    js = (SRC / 'app.js').read_text(encoding='utf-8')
    ers_css = (SRC / 'shared' / 'ers-core.css').read_text(encoding='utf-8')
    ers_js = (SRC / 'shared' / 'ers-core.js').read_text(encoding='utf-8')
    site = DIST / 'site'
    if site.exists(): shutil.rmtree(site)
    (site / 'img').mkdir(parents=True)
    (site / 'data').mkdir()
    (site / 'fonts').mkdir()
    shutil.copytree(SRC / 'img' / 'feladat', site / 'img' / 'feladat')
    shutil.copytree(ROOT / 'pdf', site / 'pdf', ignore=shutil.ignore_patterns('kovetelmeny*'))
    # 1) több fájlos változat (közös oldal, artifact): darabok tartalomhash-es néven
    urls = {}
    for name, obj in chunks.items():
        body = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
        h = hashlib.sha1(body.encode()).hexdigest()[:10]
        fn = f'data/{name}.{h}.json'
        (site / fn).write_text(body, encoding='utf-8')
        urls[name] = fn
    tag = '<script type="application/json" id="app-chunks">' + jdump(urls) + '</script>'
    pre = f'<link rel="preload" href="{urls["tanulas"]}" as="fetch" crossorigin="anonymous">'
    html = page(tpl, css, js, ers_css, ers_js, fonts_css((site / 'fonts', 'fonts/')), core, tag, pre)
    (site / 'index.html').write_text(html, encoding='utf-8')
    # 2) egyfájlos, internet nélküli változat: minden darab és kép beágyazva (a PDF-gombok a pdf/ mappát keresik mellette)
    inl = ''.join(f'<script type="application/json" id="chunk-{n}">{jdump(o)}</script>' for n, o in chunks.items())
    imgs = {}
    for t in data['feladatok']:
        for k in t.get('kepek', []):
            p = SRC / k['src']
            imgs[k['src']] = 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode()
    off = DIST / 'offline'; off.mkdir(parents=True, exist_ok=True)
    blob = '<script>window.__IMGS=' + json.dumps(imgs, separators=(',', ':')) + ';</script>'
    (off / 'tori-erettsegi-offline.html').write_text(page(tpl, css, js, ers_css, ers_js, fonts_css(), core, inl, '', blob), encoding='utf-8')
    kb = lambda p: f'{p.stat().st_size/1e6:.2f} MB'
    dsz = sum((site / f).stat().st_size for f in urls.values())
    print('site/index.html', kb(site / 'index.html'), f'+ {len(urls)} adatdarab ({dsz/1e6:.2f} MB)', '| offline', kb(off / 'tori-erettsegi-offline.html'),
          '| leckék', len(data['leckek']), 'tartalommal', sum(1 for l in data['leckek'] if l.get('attekintes')),
          '| feladatok', len(data['feladatok']), 'megoldással', sum(1 for t in data['feladatok'] if t.get('megoldas') or t.get('kifejtos')))


if __name__ == '__main__':
    main()

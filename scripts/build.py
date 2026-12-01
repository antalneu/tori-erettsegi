#!/usr/bin/env python3
"""Build: mindent egy HTML-be (CSS, JS, adatok, betűtípusok, SVG-térképek).
Kimenetek:
  dist/site/index.html  + img/ + pdf/       (artifact: a feladatképek és PDF-ek külön fájlok)
  dist/offline/tori-erettsegi-offline.html  (egyetlen fájl, a feladatképek is beágyazva; a PDF-gombok a pdf/ mappát keresik mellette)
"""
import base64, json, shutil, sys, glob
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


def fonts_css():
    out = []
    for fam, stem in (('Literata', 'literata'), ('Inter', 'inter')):
        for style in ('normal', 'italic'):
            for sub, rng in (('latin', LATIN), ('latin-ext', LATIN_EXT)):
                f = SRC / 'fonts' / f'{stem}-{sub}-wght-{style}.woff2'
                b64 = base64.b64encode(f.read_bytes()).decode()
                out.append(f"@font-face{{font-family:'{fam}';font-style:{style};font-display:swap;font-weight:200 900;"
                           f"src:url(data:font/woff2;base64,{b64}) format('woff2');unicode-range:{rng}}}")
    def face(fam, fname, style, weight, rng, extra=''):
        f = SRC / 'fonts' / fname
        if f.exists():
            b64 = base64.b64encode(f.read_bytes()).decode()
            out.append(f"@font-face{{font-family:'{fam}';font-style:{style};font-display:swap;font-weight:{weight};{extra}"
                       f"src:url(data:font/woff2;base64,{b64}) format('woff2');unicode-range:{rng}}}")
    for sub, rng in (('latin', LATIN), ('latin-ext', LATIN_EXT)):
        face('Archivo', f'archivo-{sub}-standard-normal.woff2', 'normal', '100 900', rng, 'font-stretch:62% 125%;')
        face('Geist Mono', f'geist-mono-{sub}-wght-normal.woff2', 'normal', '100 900', rng)
        for st in ('normal', 'italic'):
            face('Instrument Serif', f'instrument-serif-{sub}-400-{st}.woff2', st, '400', rng)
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


def main():
    data = collect()
    tpl = (SRC / 'index.html').read_text(encoding='utf-8')
    css = (SRC / 'styles.css').read_text(encoding='utf-8')
    js = (SRC / 'app.js').read_text(encoding='utf-8')
    djson = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    html = (tpl.replace('/*FONTS*/', fonts_css()).replace('/*CSS*/', css)
               .replace('/*DATA*/', djson).replace('/*JS*/', js.replace('</script', '<\\/script')))
    site = DIST / 'site'
    if site.exists(): shutil.rmtree(site)
    (site / 'img').mkdir(parents=True)
    shutil.copytree(SRC / 'img' / 'feladat', site / 'img' / 'feladat')
    shutil.copytree(ROOT / 'pdf', site / 'pdf', ignore=shutil.ignore_patterns('kovetelmeny*'))
    (site / 'index.html').write_text(html.replace('<!--IMGS-->', ''), encoding='utf-8')
    # offline, egyfájlos változat
    imgs = {}
    for t in data['feladatok']:
        for k in t.get('kepek', []):
            p = SRC / k['src']
            imgs[k['src']] = 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode()
    off = DIST / 'offline'; off.mkdir(parents=True, exist_ok=True)
    blob = '<script>window.__IMGS=' + json.dumps(imgs, separators=(',', ':')) + ';</script>'
    (off / 'tori-erettsegi-offline.html').write_text(html.replace('<!--IMGS-->', blob), encoding='utf-8')
    kb = lambda p: f'{p.stat().st_size/1e6:.2f} MB'
    print('site/index.html', kb(site / 'index.html'), '| offline', kb(off / 'tori-erettsegi-offline.html'),
          '| leckék', len(data['leckek']), 'tartalommal', sum(1 for l in data['leckek'] if l.get('attekintes')),
          '| feladatok', len(data['feladatok']), 'megoldással', sum(1 for t in data['feladatok'] if t.get('megoldas') or t.get('kifejtos')))


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Hivatalos feladatlapok feladatonkénti kivágása 200 dpi-n (fejléc és lábléc nélkül).
Kimenet: src/img/feladat/<KOD>-<NN>-<i>.webp és src/data/feladatok-index.json
A scripts/kihagyott-feladatok.json feladatai (témájuk 2024 óta nem középszintű követelmény) nem kerülnek az indexbe,
és a képük sem marad meg.
"""
import json, re, sys, io
from pathlib import Path
import pymupdf as fitz
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / 'pdf'
OUT_IMG = ROOT / 'src' / 'img' / 'feladat'
OUT_IMG.mkdir(parents=True, exist_ok=True)
DPI = 200
TOP, BOTTOM = 66, 778          # fejléc (Név-sor) alatt, lábléc felett (pt)
LEFT, RIGHT = 60, 537

KIHAGYOTT = set(json.loads((ROOT / 'scripts' / 'kihagyott-feladatok.json').read_text(encoding='utf-8'))['feladatok'])

EXAMS = [  # (fájlnév-tő, időszak címke, rendezőkulcs) – a 2020–2023-as sorok a 2024 előtti követelményre készültek, de szerkezetük azonos
    ('20maj', '2020. május–június', 1), ('20okt', '2020. október–november', 2),
    ('21maj', '2021. május–június', 3), ('21okt', '2021. október–november', 4),
    ('22maj', '2022. május–június', 5), ('22okt', '2022. október–november', 6),
    ('23maj', '2023. május–június', 7), ('23okt', '2023. október–november', 8),
    ('24maj', '2024. május–június', 9), ('24okt', '2024. október–november', 10),
    ('25maj', '2025. május–június', 11), ('25okt', '2025. október–november', 12),
    ('26maj', '2026. május–június', 13), ('26okt', '2026. október–november', 14),
]

HEAD = re.compile(r'^(\d{1,2})\.\s+A\s+feladat')
PONT = re.compile(r'^(\d{1,2}(?:,5)?)\s*pont$')


def lines_of(page):
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = ''.join(s['text'] for s in l['spans']).strip()
            if t:
                yield t, l['bbox']


def page_has_content(page):
    txt = page.get_text(clip=fitz.Rect(0, TOP, page.rect.width, BOTTOM)).strip()
    return len(txt) > 25 or page.get_images() or len(page.get_drawings()) > 8


def trim_bottom(img, pad=18):
    g = ImageOps.invert(img.convert('L')).point(lambda v: 255 if v > 24 else 0)
    bbox = g.getbbox()
    if not bbox:
        return None
    return img.crop((0, max(0, bbox[1] - pad), img.width, min(img.height, bbox[3] + pad)))


def process(stem, label, order):
    fl = PDF / f'k_tort_{stem}_fl.pdf'
    d = fitz.open(fl)
    marks = []  # (kind, num, page_index, y)
    code = None
    for pno, p in enumerate(d):
        for t, bb in lines_of(p):
            if code is None:
                m = re.search(r'\bK2\d{3}\b', t) or re.search(r'írásbeli vizsga (\d{4})\b', t)
                if m: code = m.group(0) if m.group(0).startswith('K') else 'K' + m.group(1)  # 2023-ig a kód előtt nincs „K”
            m = HEAD.match(t)
            if m and bb[0] < 80:
                marks.append(('task', int(m.group(1)), pno, bb[1]))
            elif t.startswith('II. SZÖVEGES'):
                marks.append(('stop', 0, pno, bb[1]))
            elif t.startswith('A választott'):
                marks.append(('stop', 0, pno, bb[1]))
    marks.sort(key=lambda m: (m[2], m[3]))
    tasks = []
    for i, m in enumerate(marks):
        if m[0] != 'task':
            continue
        num, sp, sy = m[1], m[2], m[3]
        nxt = marks[i + 1] if i + 1 < len(marks) else None
        if nxt is None:
            ep, ey = sp, BOTTOM
        else:
            ep, ey = nxt[2], nxt[3]
        segs = []
        for pno in range(sp, ep + 1):
            y0 = sy - 4 if pno == sp else TOP
            y1 = ey - 3 if pno == ep else BOTTOM
            if y1 - y0 < 18:
                continue
            page = d[pno]
            if pno not in (sp, ep) and not page_has_content(page):
                continue
            segs.append((pno, y0, y1))
        images, text, points = [], [], []
        for k, (pno, y0, y1) in enumerate(segs):
            page = d[pno]
            clip = fitz.Rect(LEFT, y0, RIGHT, y1)
            pix = page.get_pixmap(dpi=DPI, clip=clip, alpha=False)
            img = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
            img = trim_bottom(img)
            if img is None or img.height < 40:
                continue
            name = f'{code}-{num:02d}-{len(images)+1}.webp'
            img.save(OUT_IMG / name, 'WEBP', quality=72, method=6)
            images.append({'src': f'img/feladat/{name}', 'w': img.width, 'h': img.height, 'oldal': pno + 1})
            t = page.get_text(clip=clip)
            text.append(t)
            for line in t.splitlines():
                pm = PONT.match(line.strip())
                if pm: points.append(float(pm.group(1).replace(',', '.')))
        search = re.sub(r'[.…_]{3,}', ' ', ' '.join(text))
        search = re.sub(r'\s+', ' ', search).strip()
        tasks.append({
            'id': f'{code}-{num:02d}', 'kod': code, 'sor': stem, 'idoszak': label, 'rend': order,
            'sorszam': num, 'resz': 'I' if num <= 12 else 'II',
            'fl': f'pdf/k_tort_{stem}_fl.pdf', 'ut': f'pdf/k_tort_{stem}_ut.pdf',
            'fl_oldalak': sorted({s['oldal'] for s in images}),
            'kepek': images, 'pont_jelolesek': points, 'kereso': search,
        })
    nums = [t['sorszam'] for t in tasks]
    assert nums == list(range(1, 17)), (stem, nums)
    return code, tasks


def main():
    allt, sets = [], []
    for stem, label, order in EXAMS:
        code, tasks = process(stem, label, order)
        sets.append({'sor': stem, 'kod': code, 'idoszak': label, 'rend': order,
                     'fl': f'pdf/k_tort_{stem}_fl.pdf', 'ut': f'pdf/k_tort_{stem}_ut.pdf'})
        for t in tasks:
            if t['id'] in KIHAGYOTT:
                for k in t['kepek']:
                    (ROOT / 'src' / k['src']).unlink(missing_ok=True)
        tasks = [t for t in tasks if t['id'] not in KIHAGYOTT]
        allt += tasks
        print(stem, code, len(tasks), 'feladat', sum(len(t['kepek']) for t in tasks), 'kép')
    out = ROOT / 'src' / 'data' / 'feladatok-index.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({'feladatsorok': sets, 'feladatok': allt}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('kész:', out)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Böngészős füsttesztek (Playwright + rendszer-Chrome): 320/390/1280 px, világos és sötét mód.
Használat: python3 scripts/smoke.py [--shots]   (képernyőképek: work/shots/)"""
import json, sys, os, threading, http.server, functools, re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / 'dist' / 'site'
SHOTS = ROOT / 'work' / 'shots'
FAIL = []
fail = lambda m: FAIL.append(m)


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=str(SITE))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def contrast(c1, c2):
    def lum(c):
        c = c.strip()
        m = re.match(r'rgba?\((\d+),\s*(\d+),\s*(\d+)', c)
        r, g, b = [int(x) / 255 for x in m.groups()]
        f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    a, b = sorted([lum(c1), lum(c2)], reverse=True)
    return (a + 0.05) / (b + 0.05)


CHECK_JS = r"""
() => {
  const de = document.documentElement;
  const over = (h => { const b = document.body; h.style.overflowX = b.style.overflowX = 'visible'; const w = h.scrollWidth; h.style.overflowX = b.style.overflowX = ''; return w; })(document.documentElement) - de.clientWidth;
  const offenders = [];
  if (over > 1) {
    document.querySelectorAll('body *').forEach(el => { const r = el.getBoundingClientRect(); if (r.right > de.clientWidth + 1 && r.width > 0 && getComputedStyle(el).position !== 'fixed') offenders.push(el.tagName + '.' + el.className + ' ' + Math.round(r.right)); });
  }
  const small = [];
  document.querySelectorAll('main button:not(.gl), main .btn, main select, main input:not([type=checkbox]):not([type=radio]):not([type=file]), main summary, .topbar a, .topbar button, .nav-list a, .steps a, .lx-ml a').forEach(el => {
    const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return;
    if (r.height < 43.5 && !el.classList.contains('small')) small.push((el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40) + ' ' + Math.round(r.height));
  });
  const scrollers = []; document.querySelectorAll('main *').forEach(el => { const cs = getComputedStyle(el); if (/auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2) { /* a lecke részeinek fülsora görgethet, de az aktuális résznek látszania kell */ const c = el.classList.contains('lx-ml') && el.querySelector('[aria-current="true"]'); if (c) { const r = c.getBoundingClientRect(); if (r.left >= -1 && r.right <= de.clientWidth + 1) return; } scrollers.push(el.tagName + '.' + el.className); } });
  return { over, offenders: offenders.slice(0, 5), small: small.slice(0, 8), scrollers: scrollers.slice(0, 5), h1: (document.querySelector('main h1') || {}).textContent || '' };
}"""


def main():
    shots = '--shots' in sys.argv
    if shots: SHOTS.mkdir(parents=True, exist_ok=True)
    data = json.loads((ROOT / 'src' / 'data' / 'tematika.json').read_text(encoding='utf-8'))
    idx = json.loads((ROOT / 'src' / 'data' / 'feladatok-index.json').read_text(encoding='utf-8'))
    l0 = sorted(data['leckek'], key=lambda l: l['sorrend'])[0]['id']
    LESSON_IDS = [l['id'] for l in sorted(data['leckek'], key=lambda l: l['sorrend'])]
    t0 = idx['feladatok'][6]['id']; t1 = idx['feladatok'][14]['id']
    routes = ['#/', '#/tananyag', '#/tananyag#tk-t5', '#/tananyag/vilaghaboruk-trianon/attekintes', '#/tananyag/vilaghaboruk-trianon/fogalmak', '#/kereses?q=kisantant&t=Lecke', '#/proba', '#/felmeres', '#/felmeres/t4', '#/gyakorlas/esszeiro', '#/gyakorlas/esszeiro?hossz=hosszu&csop=tema', '#/erettsegi?resz=II-rovid', '#/gyakorlas/esszeiro/K2612-15', '#/gyakorlas/mintaesszek', '#/gyakorlas/mintaesszek/me11', f'#/tananyag/{l0}', f'#/tananyag/{l0}/fogalmak', f'#/tananyag/{l0}/modszer', f'#/tananyag/{l0}/onellenorzes',
              '#/gyakorlas', '#/gyakorlas/kifejtos', '#/gyakorlas/forras', '#/gyakorlas/kartyak', '#/gyakorlas/evszam', '#/gyakorlas/diagnozis',
              '#/erettsegi', '#/erettsegi?mind=1', '#/tananyag/tema/t1', '#/tananyag/tema/t7', '#/kereses?q=okor', f'#/erettsegi/{t0}', f'#/erettsegi/{t1}', '#/szobeli', '#/szobeli/e1', '#/szobeli/m6', '#/szobeli/huzas', '#/idovonal', '#/fogalomtar', '#/szemelyek',
              '#/terkepek', '#/haladas', '#/vizsga', '#/terv', '#/kereses?q=tatarjaras', '#/kovetelmeny', '#/nincs-ilyen', '#/tananyag/nincs-ilyen-lecke', '#/%E0%A4%A']
    maps = json.loads((ROOT / 'src' / 'data' / 'terkepek.json').read_text(encoding='utf-8')) if (ROOT / 'src' / 'data' / 'terkepek.json').exists() else []
    if maps: routes += ['#/terkepek/' + m['id'] for m in maps]
    tem = json.loads((ROOT / 'src' / 'data' / 'fejezetek.json').read_text(encoding='utf-8'))
    def parts_of(lid): return ['lenyeg'] + ['tananyag' if i == 0 else f'tananyag-{i + 1}' for i in range(len(tem[lid]['t']))] + ['ellenorizd', 'feladatok']   # a lecke részei a felosztás szerint
    srv = serve(); base = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=next((x for x in ('/usr/bin/google-chrome', '/opt/pw-browsers/chromium') if os.path.exists(x)), None), args=['--no-sandbox'])
        for w in (320, 390, 1280):
            for scheme in ('light', 'dark'):
                ctx = br.new_context(viewport={'width': w, 'height': 800}, color_scheme=scheme)
                page = ctx.new_page(); errs = []
                page.on('pageerror', lambda e: errs.append(str(e)))
                page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
                page.goto(base); page.wait_for_selector('main h1')
                for r in routes:
                    page.evaluate(f'location.hash = {json.dumps(r)}'); page.wait_for_timeout(120)
                    res = page.evaluate(CHECK_JS)
                    tag = f'[{w}px {scheme}] {r}'
                    if not res['h1']: fail(f'{tag}: nincs h1')
                    if res['over'] > 1: fail(f'{tag}: vízszintes görgetés {res["over"]}px {res["offenders"]}')
                    if res['small']: fail(f'{tag}: 44 px-nél kisebb célpont: {res["small"]}')
                    if res['scrollers']: fail(f'{tag}: vízszintesen görgethető elem (az ábráknál nem lehet): {res["scrollers"]}')
                    if shots and r in ('#/', f'#/tananyag/{l0}', f'#/erettsegi/{t0}', '#/idovonal', '#/gyakorlas/kifejtos', '#/haladas') + (('#/terkepek/' + maps[0]['id'],) if maps else ()):
                        page.screenshot(path=str(SHOTS / f'{w}-{scheme}-{re.sub(r"[^a-z0-9]+", "_", r)}.png'), full_page=False)
                # kontraszt
                cols = page.evaluate("""() => { const s = getComputedStyle(document.body); const v = n => { const d = document.createElement('span'); d.style.color = `var(${n})`; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
                  return {bg: v('--bg'), card: v('--card'), ink: v('--ink'), muted: v('--muted'), accent: v('--accent'), accentInk: v('--accent-ink'), ok: v('--ok'), okS: v('--ok-soft'), bad: v('--bad'), badS: v('--bad-soft'), acc2: v('--accent-2'), acc2S: v('--accent-2-soft'), accS: v('--accent-soft')}; }""")
                for a, b, need in (('ink', 'bg', 7), ('muted', 'bg', 4.5), ('muted', 'card', 4.5), ('accent', 'bg', 4.5), ('accent', 'card', 4.5), ('accentInk', 'accent', 4.5), ('ok', 'okS', 4.5), ('bad', 'badS', 4.5), ('acc2', 'acc2S', 4.5), ('accent', 'accS', 4.5)):
                    c = contrast(cols[a], cols[b])
                    if c < need: fail(f'[{scheme}] kontraszt {a}/{b} = {c:.2f} (< {need})')
                if errs: fail(f'[{w}px {scheme}] konzolhibák: {errs[:5]}')
                ctx.close()
        # ---- működési tesztek
        ctx = br.new_context(viewport={'width': 390, 'height': 800}); page = ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        # a lecke részei („Film”, DESIGN.md): Áttekintés, a témák, Gyakorlás, Érettségi; a rész végére érve a lépései mentődnek
        # minden leckében: minden évszám, szereplő, fogalom, ok és következmény pontosan egyszer ott van a témák között; a kulcselemek nyitva,
        # a többi „Még N” alatt lehet, helyes darabszámmal; a korszak vonalán valódi évszámok vannak
        folded = None; fej = json.loads((ROOT / 'src' / 'data' / 'fejezetek.json').read_text(encoding='utf-8'))
        for f in sorted((ROOT / 'src' / 'data').glob('leckek-*.json')):
            lk = json.loads(f.read_text(encoding='utf-8')); lk = lk if isinstance(lk, list) else lk['leckek']
            for l in lk:
                page.goto(base + f'#/tananyag/{l["id"]}/tananyag'); page.wait_for_selector(f'.lx[data-lid="{l["id"]}"] #sec-tananyag', state='attached')
                r = page.evaluate("""() => { const T = [...document.querySelectorAll('.lxc[data-sec^="tananyag"]')], s = q => T.flatMap(t => [...t.querySelectorAll(q)]), n = q => s(q).length;
                  return { ax: [...document.querySelectorAll('#sec-lenyeg .f-fl b')].map(t => t.textContent.trim()), ev: n('.f-dl>.f-ev'), sz: n('.f-dl>.f-sz'), fo: n('.f-dl>.f-fo'), ok: n('.f-cau>li'), kv: n('.f-kv>li'),
                    ids: new Set(s('.f-dl>[id]').map(e => e.id)).size, key: n('.f-dl>.key'), hidKey: n('details .f-dl>.key'), fold: (s('details.f-mo [id^="fo-"]')[0] || {}).id || '',
                    vd: T.map(t => [...t.querySelectorAll('.f-vd, .f-vt > p')].filter(e => !e.closest('details')).length),
                    folds: s('details.f-mo').map(x => [x.querySelector('summary').textContent, x.querySelectorAll('.f-dl>div').length]) }; }""")
                rossz = [t for t in r['ax'] if any(int(y) > 2030 for y in re.findall(r'\d+', t)) or not re.search(r'\d', t)]
                if rossz: fail(f'{l["id"]}: hibás évszám a korszak vonalán: {rossz}')
                if (r['ev'], r['sz'], r['fo'], r['ok'], r['kv']) != tuple(len(l.get(k) or []) for k in ('evszamok', 'szemelyek', 'fogalmak', 'miert', 'kovetkezmenyek')): fail(f'{l["id"]}: hiányzó vagy ismétlődő évszám, szereplő, fogalom, ok vagy következmény: {r}')
                if r['ids'] != r['sz'] + r['fo']: fail(f'{l["id"]}: a szereplők és fogalmak horgonyai nem egyediek')
                if not r['key'] or r['hidKey']: fail(f'{l["id"]}: nincs kulcselem, vagy a „Még N” alatt van')
                if any(f' {n} ' not in f' {t} ' for t, n in r['folds']): fail(f'{l["id"]}: a „Még N” darabszáma nem egyezik: {r["folds"]}')
                # a téma vázlatának kifejtése (va.d) minden témában kint van, nem lenyíló alatt
                if r['vd'] != [len([x for x in t['va']['d'] if x]) for t in fej[l['id']]['t']]: fail(f'{l["id"]}: a vázlat kifejtése nem látszik minden témában: {r["vd"]}')
                if r['fold'] and not folded: folded = (l['id'], r['fold'])
        # telefonon a téma oldalán a lecke neve egyetlen keskeny sor, nem marad alatta a rejtett leckekép helye
        vp = page.viewport_size; page.set_viewport_size({'width': 390, 'height': 844})
        page.goto(base + '#/tananyag/hideghaboru-1956/tananyag-2'); page.wait_for_selector('.lx.lx-np[data-lid="hideghaboru-1956"] > .lx-head')
        mg = page.evaluate("Math.round(document.querySelector('.lx.lx-np > .lx-head').getBoundingClientRect().height)")
        if not 40 <= mg <= 60: fail(f'lecke, 390 px: a téma oldalán a fejléc sora {mg} px magas (40–60 kell)')
        page.set_viewport_size(vp)
        if not folded: fail('nincs összecsukott fogalom egyik leckében sem, a horgonyos megnyitás nem ellenőrizhető')
        else: page.goto(base + f'#/tananyag/{folded[0]}#{folded[1]}'); page.wait_for_function("id => (e => e && e.offsetParent && e.closest('details').open)(document.getElementById(id))", arg=folded[1], timeout=5000)
        page.goto(base + '#/gyakorlas'); page.wait_for_selector('.eg-fd')
        if page.locator('main .eg-fd a:visible').count(): fail('Gyakorlás: a lenyitható sorok nyitva indulnak')
        page.click('.eg-fd summary')
        if not page.is_visible('.eg-fd a[href="#/gyakorlas/esszeiro"]'): fail('Gyakorlás: az Esszé sor nem nyílik ki')
        page.goto(base + f'#/tananyag/{l0}/lenyeg'); page.wait_for_selector('#sec-lenyeg')
        if not page.query_selector('.ers-chbar .ers-chtog'): fail('szakasznézet: nincs „Teljes lecke egyben” kapcsoló')
        if page.evaluate("[...document.querySelectorAll('.lxc[data-sec]')].filter(s => !s.hidden).length") != 1: fail('szakasznézet: nem pontosan egy szakasz látszik')
        page.evaluate("document.querySelector('#sec-lenyeg .lxc-end').scrollIntoView({block: 'center'})"); page.wait_for_timeout(160)
        st = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.lessons')||'{}')").get(l0, {})
        if 0 not in st.get('steps', []): fail('lecke: a 0. lépés nem mentődött az Áttekintés végigolvasása után')
        if 'lenyeg' not in (st.get('ch') or []): fail('lecke: a szakasz-haladás nem mentődött')
        if 1 in st.get('steps', []): fail('lecke: olvasatlan lépés is késznek jelölődött')
        if not page.query_selector('.lx-ml a[data-sec="lenyeg"].seen'): fail('lecke: a szakasztérképen nincs pipa')
        if page.evaluate("[...document.querySelectorAll('.lx-ml a[data-sec]')].map(a => a.dataset.sec).join()") != ','.join(parts_of(l0)): fail('lecke: a bal oldali lista nem a lecke részeit adja')
        page.evaluate("window.scrollTo(0, 0)"); page.wait_for_timeout(80)
        if not page.is_visible('.lx-ml a[data-sec="tananyag"]'): fail('lecke: a szakaszlista nem látszik a lecke tetején')
        page.click('.lx-ml a[data-sec="tananyag"]'); page.wait_for_timeout(200)
        if page.get_attribute('.lx-ml a[data-sec="tananyag"]', 'aria-current') != 'true': fail('lecke: a szakaszlista nem jelöli az új szakaszt')
        if page.evaluate("(t => t < 0 || t > innerHeight / 2)(document.querySelector('#sec-tananyag').getBoundingClientRect().top)"): fail('lecke: a szakaszra ugrás nem működik')
        if page.is_visible('#lesson-done'): fail('szakasznézet: a „Lecke kész” a lecke vége előtt is látszik')
        for _ in range(40):
            if page.is_visible('#lesson-done'): break
            before = page.evaluate("[...document.querySelectorAll('.lxc[data-sec]')].find(s => !s.hidden).dataset.sec")
            page.click('.lxc[data-sec]:not([hidden]) [data-ch="next"]'); page.wait_for_timeout(60)
            after = page.evaluate("(document.querySelector('.lxc[data-sec]:not([hidden])') || {}).dataset?.sec")
            if after == before and not page.is_visible('#lesson-done'): fail('szakasznézet: a „Kész, következő” nem lépett tovább'); break
        st = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.lessons')||'{}')").get(l0, {})
        if sorted(st.get('steps', [])) != [0, 1, 2, 3, 4, 5]: fail(f'lecke: a szakaszok végén nem a 0–5. lépés mentődött ({st.get("steps")})')
        page.click('#lesson-done'); page.wait_for_timeout(100)
        if len(page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.lessons')||'{}')").get(l0, {}).get('steps', [])) != 7: fail('lecke: a „Lecke kész” nem jelölte késznek')
        page.goto(base + f'#/tananyag/{l0}/ellenorizd'); page.wait_for_selector('#sec-ellenorizd details.lx-rc')
        page.click('#sec-ellenorizd details.lx-rc >> nth=0 >> summary'); page.click('#sec-ellenorizd [data-quick="ok"] >> nth=0'); page.wait_for_timeout(80)
        if 'ok' not in page.evaluate("Object.values(JSON.parse(localStorage.getItem('tortkozep.v1.quick')||'{}'))"): fail('felidézés: a „Tudtam” nem mentődött')
        page.goto(base + f'#/erettsegi/{t0}'); page.wait_for_selector('[data-st="bad"]'); page.click('[data-st="bad"]'); page.wait_for_timeout(100)
        if not page.query_selector('#diagbox input'): fail('feladat: hibadiagnózis nem jelent meg')
        page.reload(); page.wait_for_selector('main h1')
        if page.get_attribute('[data-st="bad"]', 'aria-pressed') != 'true': fail('feladat: az állapot nem maradt meg újratöltés után')
        page.evaluate("location.hash='#/erettsegi?allapot=bad'"); page.wait_for_timeout(150)
        if 'nem sikerült' not in page.inner_text('#tlist'): fail('szűrő: „nem sikerült” szűrés nem működik')
        # export → import
        exp = page.evaluate('JSON.stringify(window.__app ? null : null)')
        page.evaluate("location.hash='#/haladas'"); page.click('details:has(#exp-code)>summary'); page.click('#exp-code'); page.wait_for_timeout(100)
        code = page.input_value('#code-out')
        page.evaluate("localStorage.clear()")
        page.fill('#imp-code', 'szemét'); page.click('#imp-go'); page.wait_for_timeout(100)
        if 'Nem olvasható' not in page.inner_text('#imp-msg'): fail('import: a hibás kódot nem utasította el')
        page.fill('#imp-code', code); page.click('#imp-go'); page.wait_for_selector('#confirm[open]'); page.click('#c-ok'); page.wait_for_timeout(150)
        st = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.official')||'{}')")
        if st.get(t0, {}).get('status') != 'bad': fail('import: a visszatöltés nem állította vissza az adatokat')
        bad = json.dumps({'app': 'tortkozep', 'v': 1, 'data': {'leitner': {'x': {'box': 9}}}})
        page.evaluate("document.querySelector('details:has(#imp-go)').open=true"); page.fill('#imp-code', bad); page.click('#imp-go'); page.wait_for_timeout(100)
        if 'Hibás formájú' not in page.inner_text('#imp-msg'): fail('import: a rossz formájú adatot nem utasította el')
        # import: rossz/hiányzó verzió, XSS-es pontszám
        for v in (None, 2):
            o = {'app': 'tortkozep', 'data': {}}
            if v: o['v'] = v
            page.evaluate("document.querySelector('details:has(#imp-go)').open=true"); page.fill('#imp-code', json.dumps(o)); page.click('#imp-go'); page.wait_for_timeout(100)
            if 'verzió' not in page.inner_text('#imp-msg'): fail(f'import: a verzió={v} mentést nem utasította el')
        page.fill('#imp-code', json.dumps({'app': 'tortkozep', 'v': 1, 'data': {'official': {t0: {'score': '"><img src=x onerror=window.__xss=1>'}}}})); page.click('#imp-go'); page.wait_for_timeout(100)
        if 'Hibás formájú' not in page.inner_text('#imp-msg'): fail('import: szöveges pontszámot elfogadott')
        # útválasztó szélső esetek: horgony, prototípus-kulcs, rossz kódolás
        for r in ('#main', '#/constructor', '#/erettsegi/constructor', '#/tananyag/__proto__', '#/terkepek/toString', '#/%E0%A4%A', '#/erettsegi?allapot=%%'):
            page.evaluate(f'location.hash = {json.dumps(r)}'); page.wait_for_timeout(120)
            if r in ('#/constructor', '#/erettsegi/constructor', '#/tananyag/__proto__', '#/terkepek/toString', '#/%E0%A4%A') and 'nem található' not in page.inner_text('main h1').lower():
                fail(f'router: {r} nem „nem található”')
            if r == '#main' and 'nem található' in page.inner_text('main'): fail('router: #main horgony hibaoldalt adott')
        # skip link: Tab -> Enter, nem vált útvonalat, fókusz a main-en
        page.goto(base + '#/'); page.reload(); page.wait_for_selector('main h1'); page.keyboard.press('Tab')
        if page.evaluate("document.activeElement.className") != 'skip': fail('skip link: nem az első Tab-célpont')
        page.keyboard.press('Enter'); page.wait_for_timeout(100)
        if page.evaluate("document.activeElement.id") != 'main' or 'nem található' in page.inner_text('main'): fail('skip link: nem a tartalomra ugrik')
        # útvonalváltáskor a fókusz a tartalomra kerül; kereső mezője megtartja
        page.evaluate("location.hash='#/szobeli'"); page.wait_for_timeout(150)
        if page.evaluate("document.activeElement.id") != 'main': fail('fókusz: útvonalváltás után nem a main')
        page.evaluate("location.hash='#/kereses'"); page.wait_for_timeout(150)
        if page.evaluate("document.activeElement.id") != 'sq': fail('fókusz: a keresőmező nem kapott fókuszt')
        # megerősítő párbeszéd: Esc zár, a fókusz a nyitó gombra tér vissza
        page.evaluate("location.hash='#/haladas'"); page.wait_for_selector('#reset'); page.focus('#reset'); page.keyboard.press('Enter'); page.wait_for_selector('#confirm[open]')
        page.keyboard.press('Escape'); page.wait_for_timeout(100)
        if page.evaluate("document.activeElement.id") != 'reset': fail('dialog: Esc után a fókusz nem tért vissza a nyitó gombra')
        # képnagyító: nyitás, nyilak, Esc, fókusz vissza
        page.evaluate(f"location.hash='#/erettsegi/{t0}'"); page.wait_for_selector('[data-zoom]'); page.focus('[data-zoom]'); page.keyboard.press('Enter'); page.wait_for_selector('#viewer[open]')
        page.keyboard.press('Escape'); page.wait_for_timeout(100)
        if page.evaluate("document.activeElement.hasAttribute('data-zoom')") is not True: fail('nagyító: Esc után a fókusz nem tért vissza')
        # beállítások (közös keret): nyit, fókusz bent, Esc, fókusz vissza a nyitó gombra
        page.evaluate("location.hash='#/'"); page.wait_for_timeout(100)
        page.click('[data-ers=settings]'); page.wait_for_selector('.ers-dlg[open]')
        for _ in range(4): page.keyboard.press('Tab')
        if not page.evaluate("!!document.querySelector('.ers-dlg[open]') && document.querySelector('.ers-dlg[open]').contains(document.activeElement)"): fail('beállítások: a fókusz kicsúszott az ablakból')
        page.keyboard.press('Escape'); page.wait_for_timeout(150)
        if page.query_selector('.ers-dlg[open]') or page.evaluate("document.activeElement.getAttribute('data-ers')") != 'settings': fail('beállítások: Esc után az ablak nyitva maradt, vagy a fókusz nem a nyitó gombon')
        # tárgyváltó nélküli önálló oldal: a fő menü négy pontja a fejlécben, a mostani jelölve
        if page.evaluate("document.querySelectorAll('#ers-hd .ers-prim a').length") != 4: fail('fejléc: nem négy fő menüpont')
        if page.evaluate("(document.querySelector('#ers-hd .ers-prim a[aria-current=page]')||{}).textContent") != 'Ma': fail('fejléc: a Ma nincs jelölve a kezdőlapon')
        # a régi kártyás cím (#/gyakorlas/kartyak) az Ismétlés átirányító oldalát adja (témakörönkénti feladatgyűjtő)
        page.evaluate("location.hash='#/gyakorlas/kartyak'"); page.wait_for_function("document.querySelector('main h1') && document.querySelector('main h1').textContent.includes('Ismétlés')")
        if page.query_selector('#k-new') or page.query_selector('.flashcard'): fail('régi kártyás cím: még kártyás ismétlés jelenik meg')
        if not page.evaluate("[...document.querySelectorAll('main a')].some(a => /temakor=/.test(a.getAttribute('href')))"): fail('Ismétlés: nincs témakörönkénti link a hivatalos feladatokra')
        # a window.claude hiánya / hibás volta nem okoz hibát a letöltésnél
        page.evaluate("location.hash='#/haladas'"); page.click('details:has(#exp-file)>summary'); page.wait_for_selector('#exp-file'); page.evaluate("delete window.claude"); page.click('#exp-file'); page.wait_for_timeout(200)
        page.evaluate("window.claude = {use: () => Promise.reject(new Error('nem'))}"); page.click('#exp-file'); page.wait_for_timeout(200)
        page.evaluate("window.claude = {use: () => Promise.resolve({})}"); page.click('#exp-file'); page.wait_for_timeout(200)
        if page.evaluate("window.__xss") : fail('XSS: a beszúrt kód lefutott')
        # lépéslista nélküli leckebejegyzés: a kezdőlap és a lecke is megnyílik
        old_l = page.evaluate("localStorage.getItem('tortkozep.v1.lessons')")
        page.evaluate("localStorage.setItem('tortkozep.v1.lessons', JSON.stringify({'okor-athen-demokracia':{last:1}}))")
        for h in ('#/', '#/tananyag/okor-athen-demokracia', '#/haladas'):
            page.evaluate(f"location.hash='{h}'"); page.reload(); page.wait_for_selector('main h1')
            if 'Hiba történt' in page.inner_text('main h1'): fail(f'lépéslista nélküli lecke: {h} nem nyílik meg')
        page.evaluate("v => v === null ? localStorage.removeItem('tortkozep.v1.lessons') : localStorage.setItem('tortkozep.v1.lessons', v)", old_l); page.reload(); page.wait_for_selector('main h1')
        # sérült tárolt adat
        page.evaluate("localStorage.setItem('tortkozep.v1.lessons','{nem json'); localStorage.setItem('tortkozep.v1.leitner', JSON.stringify({a:{box:'x'}}))")
        page.reload(); page.wait_for_selector('main h1')
        if page.is_hidden('#banner'): fail('sérült adat: nincs figyelmeztetés')
        # keresés ékezet nélkül
        page.evaluate("location.hash='#/kereses?q=tatarjaras'"); page.wait_for_timeout(250)
        if '0 találat' in page.inner_text('#sc'): fail('keresés: ékezet nélküli keresés nem talál')
        # a régi kártyaadat megmarad (a felület már nem használja): az Ismétlés oldal nem ír bele
        page.evaluate("localStorage.setItem('tortkozep.v1.leitner', JSON.stringify({'f:demokracia': {box: 3, due: '2026-12-20'}}))")
        page.evaluate("location.hash='#/ismetles'"); page.wait_for_selector('main h1'); page.wait_for_timeout(100)
        if page.evaluate("localStorage.getItem('tortkozep.v1.leitner')") != '{"f:demokracia":{"box":3,"due":"2026-12-20"}}': fail('régi kártyaadat: megváltozott')
        if errs: fail(f'működési teszt hibák: {errs[:5]}')
        ctx.close()
        # ---- v3 funkciók
        ctx = br.new_context(viewport={'width': 390, 'height': 800}); page = ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        # régi kulcsok migrációja
        page.goto(base); page.evaluate("""localStorage.clear(); localStorage.setItem('tortkozep.v1.quick', JSON.stringify({'vilaghaboruk-trianon:0':'ok'})); localStorage.setItem('tortkozep.v1.tasks', JSON.stringify({'vilaghaboruk-trianon:2':{answer:'x',solved:true}}))""")
        page.reload(); page.wait_for_selector('main h1')
        q = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.quick')||'{}')"); tk = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.tasks')||'{}')")
        if q.get('vilaghaboruk-trianon#g1') != 'ok' or 'vilaghaboruk-trianon:0' in q: fail(f'migráció: gyors kérdés kulcsa nem állt át ({q})')
        if not (tk.get('vilaghaboruk-trianon#f3') or {}).get('solved'): fail(f'migráció: saját feladat kulcsa nem állt át ({tk})')
        # első látogatás: nincs kérdéssor, a kezdőlap rögtön a mai tervvel nyílik; a napi időkeret a Tanulási terv oldalon állítható
        page.evaluate("localStorage.clear()"); page.reload(); page.wait_for_selector('#ma-start')
        if page.query_selector('.onb'): fail('kezdőlap: kérdéssor jelent meg (nem kellene)')
        page.evaluate("location.hash = '#/terv'"); page.wait_for_selector('[data-min="15"]'); page.click('[data-min="15"]'); page.wait_for_timeout(100)
        if (page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.settings') || '{}')") or {}).get('dailyMin') != 15: fail('tanulási terv: a napi időkeret nem mentődött')
        page.evaluate("location.hash = '#/'"); page.wait_for_selector('#ma-start')
        page.click('#ma-start'); page.wait_for_selector('#today-next')
        if '#/tananyag/' not in page.url: fail('napi terv: a Kezdés nem a leckére vitt')
        page.click('#today-next'); page.wait_for_timeout(200)
        if '#/gyakorlas/evszam' not in page.url: fail('napi terv: a 2. elem nem az évszám-gyakorló')
        # mini-kérdések
        def open_sec(lesson, sel):
            # fejezetenkénti nézet: annak a fejezetnek a megnyitása, amelyben a keresett elem van
            if page.is_visible(sel): return
            page.goto(base + f'#/tananyag/{lesson}/lenyeg'); page.wait_for_selector('.lxc[data-sec]', state='attached')
            sid = page.evaluate("s => { const q = document.querySelector(s); const c = q && q.closest('.lxc[data-sec]'); return c ? c.dataset.sec : ''; }", sel)
            if sid: page.goto(base + f'#/tananyag/{lesson}/{sid}')
            page.wait_for_selector(sel, state='attached')
            # egyszerre egy kérdés látszik: a keresettig a „Következő kérdés” gombbal lépünk, ahogy a tanuló
            for _ in range(12):
                nx = page.locator(f'.f-qz:has({sel}) [data-qn="1"]')
                if page.is_visible(sel) or not nx.count() or nx.is_disabled(): break
                nx.click()
            page.wait_for_selector(sel)
        page.goto(base + '#/tananyag/vilaghaboruk-trianon/lenyeg'); page.wait_for_selector('.quiz', state='attached')
        open_sec('vilaghaboruk-trianon', '.quiz[data-qid="q1"]')
        page.click('.quiz[data-qid="q1"] .opt[data-i="1"]'); page.wait_for_timeout(50)
        if 'Helyes' not in page.inner_text('.quiz[data-qid="q1"] .qres'): fail('kvíz: a helyes feleletválasztás nem helyes')
        open_sec('vilaghaboruk-trianon', '.quiz[data-qid="q2"]')
        page.click('.quiz[data-qid="q2"] [data-idk]'); page.wait_for_timeout(50)
        lt = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.leitner')||'{}')")
        if lt: fail('kvíz: a kártyás ismétlés megszűnt, a „Nem tudom” mégis kártyát írt')
        # sorrend: helyes sorrend kirakása
        open_sec('vilaghaboruk-trianon', '.quiz[data-qid="q3"]')
        page.evaluate("""(() => { const ol = document.querySelector('.quiz[data-qid="q3"] .order'); [...ol.children].sort((a,b)=>a.dataset.i-b.dataset.i).forEach(li=>ol.appendChild(li)); })()""")
        page.click('.quiz[data-qid="q3"] [data-check]'); page.wait_for_timeout(50)
        if 'Helyes' not in page.inner_text('.quiz[data-qid="q3"] .qres'): fail('kvíz: a helyes sorrendet nem fogadta el')
        page.goto(base + '#/tananyag/vilaghaboruk-trianon/tananyag'); open_sec('vilaghaboruk-trianon', '.quiz[data-qid="q4"]')
        page.evaluate("""(() => { const q = document.querySelector('.quiz[data-qid="q4"]'); q.querySelectorAll('select').forEach(s => { const lab = s.closest('label').textContent; const m = {'Apponyi':'küldöttség','Teleki':'vörös térkép','Clemenceau':'elnöke','Wilson':'önrendelkezési'}; const key = Object.keys(m).find(k => lab.includes(k)); s.value = [...s.options].find(o => o.text.includes(m[key])).text; }); })()""")
        page.click('.quiz[data-qid="q4"] [data-check]'); page.wait_for_timeout(50)
        if 'Helyes' not in page.inner_text('.quiz[data-qid="q4"] .qres'): fail('kvíz: a helyes párosítást nem fogadta el')
        # fogalom-magyarázat
        page.goto(base + '#/tananyag/vilaghaboruk-trianon/lenyeg'); page.wait_for_selector('.lxc:not([hidden]) button.gl')
        page.click('.lxc:not([hidden]) button.gl'); page.wait_for_timeout(50)
        if not page.query_selector('.gl-pop'): fail('fogalom-magyarázat: nem nyílt meg')
        # próbaérettségi
        page.goto(base + '#/proba/26okt'); page.wait_for_selector('#pr-start'); page.click('#pr-start'); page.wait_for_selector('#pr-clock')
        page.click('[data-ch="14,15"]'); page.wait_for_selector('#pr-finish:not([disabled])'); page.click('#pr-finish'); page.wait_for_selector('#confirm[open]'); page.click('#c-ok'); page.wait_for_selector('[data-score]')
        n = page.evaluate("document.querySelectorAll('[data-score]').length")
        if n != 14: fail(f'próba: {n} pontozandó feladat (14 kell: 12 + 2 esszé)')
        page.evaluate("document.querySelectorAll('[data-score]').forEach(i => { i.value = i.max; i.dispatchEvent(new Event('input')); })")
        page.click('#pr-result'); page.wait_for_timeout(150)
        if '100 / 100' not in page.inner_text('main'): fail('próba: a maximális pontszám nem 100')
        # esszéíró
        page.goto(base + '#/gyakorlas/esszeiro/K2612-13'); page.wait_for_selector('#es-text')
        page.fill('#es-text', ' '.join(['szó'] * 110)); page.wait_for_timeout(500)
        if 'jó terjedelem' not in page.inner_text('#es-wc'): fail('esszéíró: a szószámláló nem jelzi a jó terjedelmet')
        page.click('#es-done'); page.wait_for_timeout(100)
        if '/ 17 pont' not in page.inner_text('#es-total'): fail('esszéíró: nincs összesítés')
        # esszé-útmutató: felépítés, T/K/F/E kártyák, színkapcsoló; a Gyakorlás nem ismétli a hivatalos feladatlistát
        page.goto(base + '#/gyakorlas/kifejtos'); page.wait_for_selector('.ek-cards')
        ec = page.evaluate("[document.querySelectorAll('.ek-card').length, document.querySelectorAll('.eb-parts>li').length, document.querySelectorAll('.ek-legend a').length, document.querySelectorAll('#eu-mebox mark[class^=ess-]').length]")
        if ec[0] != 4 or ec[1] < 5 or ec[2] != 4 or ec[3] < 5: fail(f'esszé-útmutató: hiányos (kártyák, részek, jelmagyarázat, minta-jelölések) {ec}')
        page.click('[data-essmk]'); page.wait_for_timeout(100)
        if not page.evaluate("[...document.querySelectorAll('.ess-wrap')].every(w => w.classList.contains('mk-off'))"): fail('esszé-útmutató: a színkapcsoló nem rejti el a jelöléseket')
        page.click('[data-essmk]'); page.wait_for_timeout(100)
        page.click('#eu-me [data-me]:not([aria-pressed="true"])'); page.wait_for_timeout(100)
        if 'Hosszú esszé' not in page.inner_text('#eu-mebox'): fail('esszé-útmutató: a hosszú minta nem jelenik meg')
        page.click('.ek-legend a >> nth=2'); page.wait_for_timeout(150)
        if page.evaluate("document.activeElement && document.activeElement.closest('#esz-F') ? 0 : 1"): fail('esszé-útmutató: a jelmagyarázat nem ugrik az F szemponthoz')
        page.goto(base + '#/gyakorlas'); page.wait_for_selector('main a[href="#/erettsegi"]:visible')
        if page.evaluate("document.querySelectorAll('main a[href*=\"temakor=\"]').length"): fail('gyakorlás: újra megjelent a témakörönkénti hivatalos feladatlista (az Érettségi feladatok oldalon van)')
        # Áttekintés: a lényeg egy mondatban, követelménytérkép a részekre mutató linkekkel, összefoglaló pontok kiemelésekkel, „Így kérdezik”; nincs régi elem
        page.goto(base + '#/tananyag/ujkor-1848-forradalom-aprilisi-torvenyek'); page.wait_for_selector('#sec-lenyeg', state='attached')
        bv = page.evaluate("[!!document.querySelector('#sec-lenyeg .f-key'), document.querySelectorAll('#sec-lenyeg .ln-pts li').length, document.querySelectorAll('#sec-lenyeg .ln-pts .hl').length, /Ezt kell tudni|Röviden, egy perc alatt|Mit tanulsz meg[?]/.test(document.querySelector('#sec-lenyeg').innerText), document.querySelector('#sec-lenyeg h2').textContent, !!document.querySelector('.bv-lead, .bv-card, .ln-col, #sec-attekintes, #sec-korszak, #sec-szereplok, .lx-cx, .lx-flow, .cx'), document.querySelectorAll('#sec-lenyeg .f-map .f-go a').length, [...document.querySelectorAll('#sec-lenyeg .f-bx h3')].some(h => h.textContent === 'Így kérdezik')]")
        if not bv[0] or bv[1] < 3 or bv[2] < 3 or bv[3] or bv[4] != 'Áttekintés' or bv[5] or bv[6] < 2 or not bv[7]: fail(f'Áttekintés: hiányos vagy régi szerkezet (lényeg, pontok, kiemelések, régi doboz, cím, régi elemek, követelménylinkek, így kérdezik) {bv}')
        # minden leckében: a részek sorrendben, számozatlan címmel; témánként kérdés, kiemelt mondat és legfeljebb egy „Megy már?”; a leckében minden kérdés egyszer
        quiz = {}
        for f in (ROOT / 'src' / 'data' / 'miniquiz').glob('*.json'): quiz.update((lambda d: {d['lecke']: d['kerdesek']})(json.loads(f.read_text(encoding='utf-8'))))
        for lid in LESSON_IDS:
            page.goto(base + f'#/tananyag/{lid}'); page.wait_for_selector('#sec-lenyeg', state='attached')
            r = page.evaluate("""[[...document.querySelectorAll('.lxc[data-sec]')].map(s => s.dataset.sec),
              [...document.querySelectorAll('.lxc[data-sec^="tananyag"]')].filter(s => !/\\?$/.test((s.querySelector('.f-op p') || {textContent: ''}).textContent.trim()) || s.querySelectorAll('.f-key').length !== 1).map(s => s.dataset.sec),
              [...document.querySelectorAll('.lxc')].filter(s => [...s.querySelectorAll('h2,h3,h4,summary')].filter(h => /ellenőrizd magad|önellenőrzés|felidézés|megy már|kérdések a leckéből/i.test(h.textContent)).length > (/^tananyag/.test(s.dataset.sec) ? 1 : 0)).map(s => s.dataset.sec),
              [...document.querySelectorAll('.quiz[data-qid]')].map(q => q.dataset.qid).sort().join(),
              [...document.querySelectorAll('.lxc h2, .lx-ml a')].filter(h => /^\\s*(\\d+|[IVX]+)\\.\\s/.test(h.textContent) && !/^(\\d+\\. század|II\\. József|IV\\. Béla)/.test(h.textContent)).length]""")
            if r[0] != parts_of(lid): fail(f'{lid}: a részek nem a felosztás szerintiek {r[0]}')
            if r[1]: fail(f'{lid}: téma vezérkérdés vagy kiemelt mondat nélkül: {r[1]}')
            if r[2]: fail(f'{lid}: egynél több önellenőrző cím egy részben: {r[2]}')
            if r[3] != ','.join(sorted(q['id'] for q in quiz.get(lid, []))): fail(f'{lid}: a „Megy már?” kérdések nem pontosan egyszer szerepelnek ({r[3]})')
            if r[4]: fail(f'{lid}: számozott cím')
        # régi fejezetcímek (könyvjelzők, régi linkek) az új szakaszra mutatnak
        for old, new in (('korszak', 'lenyeg'), ('attekintes', 'lenyeg'), ('idovonal', 'tananyag'), ('okok', 'tananyag'), ('igy', 'ellenorizd'), ('modszer', 'ellenorizd'), ('kapcsolodik', parts_of('ujkor-1848-forradalom-aprilisi-torvenyek')[-3]), ('felidezes', 'ellenorizd'), ('onellenorzes', 'ellenorizd'), ('erettsegi', 'feladatok')):
            page.goto(base + f'#/tananyag/ujkor-1848-forradalom-aprilisi-torvenyek/{old}'); page.wait_for_selector(f'#sec-{new}:not([hidden])')
        page.goto(base + '#/tananyag/ujkor-1848-forradalom-aprilisi-torvenyek/szereplok#sz-0'); page.wait_for_selector('.lxc:not([hidden]) #sz-0')
        # az 5. lépés régi címe (osszefoglalas) az Ellenőrizd magadra visz, nem „nem található” oldalra
        page.goto(base + '#/tananyag/ujkor-reformkor/osszefoglalas'); page.wait_for_selector('#sec-ellenorizd:not([hidden])')
        if 'nem található' in page.inner_text('main').lower(): fail('az osszefoglalas régi lépéscím zsákutcába visz')
        # migráció (CONTRACT §4): régi fejezetpipák → új szakasz; a régi azonosítók maradnak; újrafuttatva nem változik
        page.evaluate("""() => { const k = 'tortkozep.v1.lessons', o = JSON.parse(localStorage.getItem(k) || '{}'); o['ujkor-reformkor'] = { steps: [], ch: ['korszak', 'szereplok'] }; o['ujkor-1848-forradalom-aprilisi-torvenyek'] = { steps: [0, 1, 2, 3, 4], ch: [] }; localStorage.setItem(k, JSON.stringify(o)); localStorage.removeItem('erettsegi:schema:t'); }""")
        page.goto(base + '#/tananyag/ujkor-reformkor'); page.reload(); page.wait_for_selector('.lx-ml', state='attached')
        mg = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.lessons') || '{}')")
        if (mg.get('ujkor-reformkor') or {}).get('ch') != ['korszak', 'szereplok', 'lenyeg']: fail(f'migráció: a régi korszak pipa nem került át az Áttekintésre (a régiek maradnak) {mg.get("ujkor-reformkor")}')
        if (mg.get('ujkor-1848-forradalom-aprilisi-torvenyek') or {}).get('ch') != ['lenyeg', 'tananyag', 'igy'] + parts_of('ujkor-1848-forradalom-aprilisi-torvenyek')[2:-2]: fail(f'migráció: a kész lépések szakaszai nem jelölődtek {mg.get("ujkor-1848-forradalom-aprilisi-torvenyek")}')
        if not page.evaluate("localStorage.getItem('erettsegi:schema:t')"): fail('migráció: a séma-verzió nem íródott')
        if page.evaluate("document.querySelectorAll('.lx-ml a.seen[data-sec=\"lenyeg\"]').length") != 1 or page.query_selector('.lx-ml a.seen[data-sec="tananyag"]'): fail('haladás: a szakasztérkép pipái nem a migrált állapotot mutatják')
        page.evaluate("localStorage.removeItem('erettsegi:schema:t')"); page.reload(); page.wait_for_selector('.lx-ml', state='attached')
        if page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.lessons') || '{}')") != mg: fail('migráció: újrafuttatva megváltoztatta a mentést')
        # szóbeli gyakorló
        page.goto(base + '#/szobeli/e1'); page.wait_for_selector('#op-start'); page.click('#op-start'); page.wait_for_selector('#op-stop'); page.click('#op-stop'); page.wait_for_selector('#op-res')
        # témakör-felmérés
        page.goto(base + '#/felmeres/t4'); page.wait_for_selector('.quiz')
        n = page.evaluate("document.querySelectorAll('#fm-list .quiz').length")
        for i in range(n): page.evaluate(f"document.querySelectorAll('#fm-list .quiz')[{i}].querySelector('[data-idk]').click()")
        page.wait_for_timeout(200)
        if 'helyes válasz' not in page.inner_text('#fm-res'): fail('felmérés: nincs eredmény a végén')
        if errs: fail(f'v3 tesztek hibái: {errs[:5]}')
        ctx.close()
        # ---- v3 regressziós tesztek (ellenőrző: működés és akadálymentesség)
        ctx = br.new_context(viewport={'width': 390, 'height': 800}); page = ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.add_init_script("window.__iv = new Set(); const si = window.setInterval, ci = window.clearInterval; window.setInterval = (f, t, ...a) => { const id = si(f, t, ...a); window.__iv.add(id); return id; }; window.clearInterval = (id) => { window.__iv.delete(id); return ci(id); };")
        LS = 'tortkozep.v1.'
        page.goto(base); page.evaluate("localStorage.clear(); localStorage.setItem('tortkozep.v1.settings', JSON.stringify({onboarded:true}))")
        # 1. a beállítások új mezői validálva: XSS-es dailyMin / hibás today -> alaphelyzet + figyelmeztetés, nincs szkriptfutás
        for bad in ({'onboarded': False, 'dailyMin': '<img src=x onerror=window.__xss=1>'}, {'onboarded': True, 'today': {'date': '2026-01-01', 'idx': 'x', 'items': [{'href': 5}]}}, {'days': 'nem-tomb'}, {'weekGoal': '<b>'}):
            page.evaluate("v => localStorage.setItem('tortkozep.v1.settings', JSON.stringify(v))", bad); page.reload(); page.wait_for_selector('main h1'); page.wait_for_timeout(100)
            if page.evaluate("window.__xss"): fail(f'XSS: settings {list(bad)}')
            if page.is_hidden('#banner'): fail(f'settings validálás: a hibás {list(bad)} mezőt nem utasította el')
        # 2. import: szöveges próba/szóbeli/esszé-adat elutasítva
        page.evaluate("localStorage.clear()"); page.goto(base + '#/haladas'); page.reload(); page.click('details:has(#imp-go)>summary'); page.wait_for_selector('#imp-go')
        for key, val in (('oral', {'e1': {'best': '<img src=x onerror=window.__xss=1>', 'max': 3}}), ('proba', {'26okt': {'start': 1, 'scores': {'a': '<b>'}}}), ('proba', {'26okt': {'start': 1, 'choice': 'xx'}}), ('essays', {'K2612-13': {'total': '<b>'}}), ('settings', {'dailyMin': '<b>'}), ('quiz', {'a#b': 'talan'}), ('szim', {'hist': [{'id': '<b>', 'ts': 1, 'pont': 0, 'max': 8}]}), ('szim', {'cur': {'id': 'e1', 'phase': 'x', 'ps': 1, 'pl': 30}}), ('szim', {'hist': [{'id': 'e1', 'ts': 1, 'pont': 9, 'max': 8}]})):
            page.fill('#imp-code', json.dumps({'app': 'tortkozep', 'v': 1, 'data': {key: val}})); page.click('#imp-go'); page.wait_for_timeout(80)
            if 'Hibás formájú' not in page.inner_text('#imp-msg'): fail(f'import: hibás {key} adatot elfogadott')
        # 3. import után a régi (lecke:index) kulcsok is átállnak
        page.fill('#imp-code', json.dumps({'app': 'tortkozep', 'v': 1, 'data': {'quick': {'vilaghaboruk-trianon:0': 'ok'}}})); page.click('#imp-go'); page.wait_for_selector('#confirm[open]'); page.click('#c-ok'); page.wait_for_timeout(150)
        q = page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.quick')||'{}')")
        if q.get('vilaghaboruk-trianon#g1') != 'ok': fail(f'import: a régi kulcs nem állt át ({q})')
        # 4. kvíz: válasz után a fókusz nem vész el, a második kattintás nem írja felül, az eredmény aria-live
        page.evaluate("localStorage.setItem('tortkozep.v1.settings', JSON.stringify({onboarded:true}))")
        page.goto(base + '#/tananyag/vilaghaboruk-trianon/lenyeg'); page.reload(); open_sec('vilaghaboruk-trianon', '.quiz[data-qid="q1"]')
        if page.get_attribute('.quiz[data-qid="q1"] .qres', 'aria-live') != 'polite': fail('kvíz: a visszajelzés nem aria-live')
        page.focus('.quiz[data-qid="q1"] .opt[data-i="1"]'); page.keyboard.press('Enter'); page.wait_for_timeout(80)
        if page.evaluate("document.activeElement.tagName") == 'BODY': fail('kvíz: válasz után elveszett a billentyűzetfókusz')
        page.click('.quiz[data-qid="q1"] .opt[data-i="0"]', force=True); page.wait_for_timeout(50)
        if page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.quiz'))['vilaghaboruk-trianon#q1']") != 'ok': fail('kvíz: a második kattintás felülírta az eredményt')
        o = page.evaluate("[...document.querySelectorAll('.quiz[data-qid=\"q3\"] [data-up]')].every(b => /: /.test(b.getAttribute('aria-label')))")
        if not o: fail('kvíz: a sorrend-gombok nem nevezik meg az elemet')
        # 5. a lecke évszám-csíkja billentyűzettel görgethető (axe: scrollable-region-focusable)
        # 6. a szóbeli listán nincs árva „}”
        page.evaluate("location.hash='#/szobeli'"); page.wait_for_timeout(150)
        if '}' in page.inner_text('main'): fail('szóbeli lista: árva „}” karakter')
        # 7. időzítők: navigáláskor leállnak (nincs futó setInterval)
        page.evaluate("location.hash='#/proba/26okt'"); page.wait_for_selector('#pr-start'); page.click('#pr-start'); page.wait_for_selector('#pr-clock')
        if not page.evaluate("window.__iv.size"): fail('időzítő-teszt: a próba órája nem indult')
        page.evaluate("location.hash='#/haladas'"); page.wait_for_timeout(150)
        if page.evaluate("window.__iv.size"): fail('időzítő: a próbaórát navigáláskor nem állította le')
        page.evaluate("location.hash='#/szobeli/e1'"); page.wait_for_selector('#op-start'); page.click('#op-start'); page.wait_for_selector('#op-stop')
        if page.evaluate("document.activeElement.id") != 'op-stop': fail('felelet-gyakorló: indítás után a fókusz nem a Befejeztem gombon')
        page.evaluate("location.hash='#/terv'"); page.wait_for_timeout(150)
        if page.evaluate("window.__iv.size"): fail('időzítő: a felelet-gyakorló óráját navigáláskor nem állította le')
        page.evaluate("location.hash='#/gyakorlas/esszeiro/K2612-13'"); page.wait_for_selector('#es-timer'); page.click('#es-timer')
        if page.get_attribute('#es-clock', 'aria-live') != 'off': fail('esszéíró: az óra nem „néma” a képernyőolvasónak')
        page.evaluate("location.hash='#/'"); page.wait_for_timeout(150)
        if page.evaluate("window.__iv.size"): fail('időzítő: az esszéíró óráját navigáláskor nem állította le')
        # 7b. szereplőháló a tételoldalon; tételhúzás: húzás → felkészülési óra → navigáláskor leáll → a jegyzet megmarad → felelet → önértékelés mentve
        page.evaluate("location.hash='#/szobeli/e1'"); page.wait_for_selector('.sz-net svg.nt-m')
        if len(page.query_selector_all('.sz-net .lx-cast > div')) < 3 or not page.query_selector('.sz-net svg[role=group][aria-label]'): fail('szereplőháló: hiányzik az ábra vagy a szöveges lista')
        vp0 = page.viewport_size
        page.set_viewport_size({'width': 1280, 'height': 900}); page.wait_for_timeout(150)
        nid = page.eval_on_selector('.sz-net svg.nt-d .st[data-nid]', 'e => e.dataset.nid')
        page.click(f'.sz-net svg.nt-d .st[data-nid="{nid}"]'); page.wait_for_timeout(120)
        if not page.evaluate(f"!document.querySelector('.sz-net .net-card[data-nid=\"{nid}\"]').hidden && document.querySelector('.sz-net').classList.contains('has-sel')"): fail('szereplőháló: a kőre kattintva nem jelent meg a részletkártya')
        page.keyboard.press('Escape'); page.wait_for_timeout(80)
        page.click('.sz-net .net-card:not([hidden]) .net-x') if page.query_selector('.sz-net .net-card:not([hidden])') else None
        if page.evaluate("document.querySelector('.sz-net').classList.contains('has-sel')"): fail('szereplőháló: a kiválasztás nem szüntethető meg')
        # 7c. ok–okozat ábra: vonalak széles nézetben, kinyitás, letakarós mód számlálóval
        if not page.query_selector('.sz-ccsec .cc-ev'): fail('ok–okozat: hiányzik az ábra')
        n_li = len(page.query_selector_all('.sz-ccsec .cc-li'))
        n_ln = page.eval_on_selector_all('.sz-ccsec .cc-lines path.ln', 'a => a.length')
        if n_ln != n_li: fail(f'ok–okozat: {n_ln} vonal {n_li} buborékhoz széles nézetben')
        page.click('.sz-ccsec .cc-li .cc-btn'); page.wait_for_timeout(80)
        if page.get_attribute('.sz-ccsec .cc-li .cc-btn', 'aria-expanded') != 'true' or page.eval_on_selector('.sz-ccsec .cc-li .cc-x', 'e => e.hidden'): fail('ok–okozat: a buborék nem nyílt ki')
        page.click('.sz-ccsec .cc-quiz'); page.wait_for_timeout(80)
        if not page.eval_on_selector('.sz-ccsec .cc-li .cc-l', 'e => getComputedStyle(e).display === "none"'): fail('ok–okozat: letakarós módban látszik a címke')
        page.click('.sz-ccsec .cc-kov .cc-li .cc-btn'); page.wait_for_timeout(80)
        if f'1 / {n_li}' not in page.inner_text('.sz-ccsec .cc-cnt'): fail('ok–okozat: a felfedés-számláló nem lépett')
        page.click('.sz-ccsec .cc-reveal'); page.wait_for_timeout(80)
        if page.eval_on_selector_all('.sz-ccsec .cc-li:not(.rev)', 'a => a.length'): fail('ok–okozat: a „Mind felfed” nem fedett fel mindent')
        page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(250)
        if page.eval_on_selector_all('.sz-ccsec .cc-lines path', 'a => a.length'): fail('ok–okozat: keskeny nézetben is rajzol vonalakat')
        if page.evaluate("(h => { const b = document.body; h.style.overflowX = b.style.overflowX = 'visible'; const w = h.scrollWidth; h.style.overflowX = b.style.overflowX = ''; return w; })(document.documentElement) - document.documentElement.clientWidth") > 1: fail('ok–okozat: vízszintes túlcsordulás mobilon')
        page.set_viewport_size(vp0); page.wait_for_timeout(100)
        page.evaluate("localStorage.removeItem('tortkozep.v1.szim'); location.hash='#/szobeli/huzas'"); page.wait_for_selector('#sim-draw'); page.click('#sim-draw'); page.wait_for_selector('#sim-clock')
        if not page.evaluate("window.__iv.size"): fail('tételhúzás: a felkészülés órája nem indult')
        if not page.query_selector('.sim-src blockquote'): fail('tételhúzás: nincs szöveges forrás')
        page.fill('#sim-notes', '<img src=x onerror=window.__xss=1> jegyzet'); page.wait_for_timeout(600)
        page.evaluate("location.hash='#/terv'"); page.wait_for_timeout(150)
        if page.evaluate("window.__iv.size"): fail('időzítő: a tételhúzás óráját navigáláskor nem állította le')
        page.evaluate("location.hash='#/szobeli/huzas'"); page.wait_for_selector('#sim-notes')
        if 'jegyzet' not in page.input_value('#sim-notes'): fail('tételhúzás: a jegyzet nem maradt meg')
        page.click('#sim-ans'); page.wait_for_selector('#sim-stop')
        if page.evaluate("window.__xss"): fail('XSS: tételhúzás-jegyzet')
        page.click('#sim-stop'); page.wait_for_selector('.sim-eval'); page.click('label[for=sc1]'); page.wait_for_timeout(80)
        h = page.evaluate("(JSON.parse(localStorage.getItem('tortkozep.v1.szim') || '{}').hist) || []")
        if not h or h[-1].get('pont') != 1: fail(f'tételhúzás: az önértékelés nem mentődött ({h})')
        if page.evaluate("window.__iv.size"): fail('tételhúzás: az értékelésnél még fut óra')
        page.click('#sim-new'); page.wait_for_selector('#sim-draw')
        if 'Eddigi húzásaid' not in page.inner_text('main'): fail('tételhúzás: nincs előzménylista')
        # 8. kész esszé megnyitása nem számít tanulónapnak és nem ír
        page.evaluate("localStorage.setItem('tortkozep.v1.settings', JSON.stringify({onboarded:true, days:[]})); localStorage.setItem('tortkozep.v1.essays', JSON.stringify({'K2612-13': {text:'x', scores:{0:1}, total:1, done:true}}))")
        page.evaluate("location.hash='#/gyakorlas/esszeiro/K2612-13'"); page.reload(); page.wait_for_selector('#es-total'); page.wait_for_timeout(100)
        if page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.settings')).days.length") != 0: fail('esszéíró: a megnyitás tanulónapot rögzített')
        if page.get_attribute('#es-total', 'role') != 'status': fail('esszéíró: az összpontszám nem role=status')
        # 9. mai terv sáv: a megfelelő oldalon jelenik meg, máshol nem
        td = page.evaluate("new Date().toISOString().slice(0,10)")
        page.evaluate("""d => localStorage.setItem('tortkozep.v1.settings', JSON.stringify({onboarded:true, today:{date:d, idx:0, items:[{t:'lecke', href:'#/tananyag/vilaghaboruk-trianon/lenyeg', label:'Lecke: x'}, {t:'kartya', href:'#/gyakorlas/kartyak?ma=1', label:'Kártyák'}]}}))""", td)
        page.evaluate("location.hash='#/tananyag/vilaghaboruk-trianon/fogalmak'"); page.reload(); page.wait_for_selector('main h1'); page.wait_for_timeout(100)
        if not page.query_selector('.today-bar'): fail('mai terv: nincs sáv a terv szerinti leckén')
        page.evaluate("location.hash='#/tananyag'"); page.wait_for_timeout(120)
        if page.query_selector('.today-bar'): fail('mai terv: sáv a Tananyag listán')
        page.evaluate("location.hash='#/szobeli'"); page.wait_for_timeout(120)
        if page.query_selector('.today-bar'): fail('mai terv: sáv idegen oldalon')
        # 10. kiemelések: (összecsukott) sáv, számlálók, kulcsmondatok, kapcsolók (megőrzéssel), átfutás
        CATS = ['ev', 'nv', 'fo', 'km']
        for h, need in (('#/szobeli/e1', CATS), ('#/szobeli/m6', CATS), ('#/tananyag/ujkor-uj-eszmek', CATS), ('#/tananyag/vilaghaboruk-trianon', CATS)):
            page.evaluate(f"location.hash='{h}'"); page.wait_for_selector('main .hl-bar', state='attached'); page.wait_for_timeout(80)
            r = page.evaluate('''C => { const m = document.querySelector('main'), n = {};
              C.forEach(c => { n[c] = m.querySelectorAll('.hlx .hl-' + c).length; });
              const cnt = [...m.querySelectorAll('.hl-bar .hl-t[data-hl]:not(.hl-sk)')].every(b => (b.hidden && !n[b.dataset.hl]) || +b.querySelector('.hl-n').textContent === n[b.dataset.hl]);
              return { n, cnt, nested: m.querySelectorAll('.hl .hl').length, inCtl: m.querySelectorAll(':is(a,button,h1,h2,h3,summary,label) .hl').length, bars: m.querySelectorAll('.hl-bar').length,
                       raw: /==/.test(m.innerText), sec: m.querySelectorAll('.sz-kid h3').length }; }''', CATS)
            for c in need:
                if not r['n'][c]: fail(f'kiemelések {h}: nincs „{c}” kiemelés')
            if not r['cnt']: fail(f'kiemelések {h}: a számláló nem egyezik')
            if r['nested'] or r['inCtl']: fail(f'kiemelések {h}: egymásba ágyazott ({r["nested"]}) vagy vezérlőben lévő ({r["inCtl"]}) kiemelés')
            if r['bars'] != 1: fail(f'kiemelések {h}: {r["bars"]} kiemelősáv')
            if r['raw']: fail(f'kiemelések {h}: nyers == jel a szövegben')
            if h.startswith('#/szobeli') and r['sec'] and r['n']['km'] != r['sec']: fail(f'kiemelések {h}: {r["n"]["km"]} kulcsmondat {r["sec"]} szakaszra')
        page.evaluate("document.querySelectorAll('main details.hl-dd').forEach(d => d.open = true)"); page.click('main .hl-t[data-hl="ev"]'); page.wait_for_timeout(300)
        if not page.evaluate("document.documentElement.classList.contains('hlo-ev')") or page.get_attribute('main .hl-t[data-hl="ev"]', 'aria-pressed') != 'false': fail('kiemelések: a kategória kikapcsolása nem működik')
        if page.evaluate("getComputedStyle(document.querySelector('main .hlx .hl-ev')).backgroundColor") != 'rgba(0, 0, 0, 0)': fail('kiemelések: kikapcsolt kategória háttere megmaradt')
        if page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.hl') || '{}').off") != ['ev']: fail('kiemelések: a kikapcsolás nem mentődött')
        page.reload(); page.wait_for_selector('main .hl-bar', state='attached'); page.wait_for_timeout(60)
        page.evaluate("document.querySelectorAll('main details.hl-dd').forEach(d => d.open = true)");
        if page.get_attribute('main .hl-t[data-hl="ev"]', 'aria-pressed') != 'false': fail('kiemelések: újratöltés után nem maradt kikapcsolva')
        page.click('main .hl-t[data-hl="ev"]'); page.wait_for_timeout(60)
        if page.evaluate("JSON.parse(localStorage.getItem('tortkozep.v1.hl') || '{}').off") != [] or page.evaluate("document.documentElement.classList.contains('hlo-ev')"): fail('kiemelések: a visszakapcsolás nem működik')
        page.focus('main .hl-sk'); page.keyboard.press('Space'); page.wait_for_timeout(60)
        if not page.evaluate("document.documentElement.classList.contains('hl-skim')") or page.get_attribute('main .hl-sk', 'aria-pressed') != 'true': fail('kiemelések: az Átfutás billentyűzettel nem kapcsolható be')
        fade = page.evaluate("[getComputedStyle(document.querySelector('main .hlx p, main .hlx li')).color, getComputedStyle(document.querySelector('main .hlx .hl-km')).color]")
        if fade[0] == fade[1]: fail('kiemelések: Átfutás módban a szöveg nem halványult el')
        page.evaluate("location.hash='#/szobeli/e2'"); page.wait_for_selector('main .hl-bar', state='attached'); page.wait_for_timeout(60)
        if page.evaluate("document.documentElement.classList.contains('hl-skim')"): fail('kiemelések: az Átfutás új oldalon is bekapcsolva maradt')
        # 11. gyengeségtérkép: 20 csempe, színek a jelekből, önértékelés mentése, összegzés a kezdőoldalnak
        page.evaluate("""(() => { const now = Date.now(); ['oral', 'quiz', 'rate', 'szim'].forEach(k => localStorage.removeItem('tortkozep.v1.' + k)); localStorage.setItem('tortkozep.v1.rate', JSON.stringify({ e1: { v: 'ok', ts: now }, e2: { v: 'no', ts: now } }));
          localStorage.setItem('tortkozep.v1.szim', JSON.stringify({ hist: [{ id: 'e4', ts: now, ans: 600, pont: 4, max: 8 }] })); location.hash = '#/szobeli'; })()""")
        page.reload(); page.wait_for_selector('main .gy-map')
        if page.locator('main .gy-map .gy-tile').count() != 20: fail('gyengeségtérkép: nem 20 csempe')
        cl = page.evaluate("[...document.querySelectorAll('main .gy-map .gy-tile')].slice(0, 4).map(a => ['ok','mid','no','none'].find(k => a.classList.contains('gy-' + k)))")
        if cl != ['ok', 'no', 'none', 'mid']: fail(f'gyengeségtérkép: hibás színek {cl}')
        if page.locator('main .gy-top li').count() != 5: fail('gyengeségtérkép: nincs 5 teendő')
        if 'E2' not in page.inner_text('main .gy-top li:first-child'): fail('gyengeségtérkép: a teendők nem a piros tétellel kezdődnek')
        page.evaluate("location.hash='#/szobeli/e3'"); page.wait_for_selector('main .gy-rate'); page.click('main .gy-rate [data-gy-rate="mid"]')
        if page.evaluate("(JSON.parse(localStorage.getItem('tortkozep.v1.rate') || '{}').e3 || {}).v") != 'mid': fail('gyengeségtérkép: az önértékelés nem mentődött')
        sm = page.evaluate("JSON.parse(localStorage.getItem('erettsegi:gy:tori') || 'null')")
        if not sm or sm.get('n') != 20 or sm.get('mid') != 2: fail(f'gyengeségtérkép: hibás összegzés {sm}')
        page.evaluate("location.hash='#/haladas'"); page.wait_for_selector('main .gy-compact')
        if errs: fail(f'v3 regressziós tesztek hibái: {errs[:5]}')
        ctx.close()
        # mentés tiltva
        ctx = br.new_context(viewport={'width': 390, 'height': 800}); page = ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('tiltva')}})")
        page.goto(base); page.wait_for_selector('main h1')
        if page.is_hidden('#banner'): fail('tiltott tárolás: nincs figyelmeztetés')
        page.evaluate(f"location.hash='#/erettsegi/{t0}'"); page.wait_for_selector('[data-st="ok"]'); page.click('[data-st="ok"]')
        if errs: fail(f'tiltott tárolás: hibák {errs[:3]}')
        ctx.close()
        # lusta betöltés: induláskor csak a tananyag-darab jön le; a feladatmegoldások az első feladatnál; hálózati hibánál „Újra”
        ctx = br.new_context(viewport={'width': 390, 'height': 800}); page = ctx.new_page(); errs = []; got = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('request', lambda r: got.append(r.url.rsplit('/', 1)[-1]) if '/data/' in r.url else None)
        page.goto(base); page.wait_for_selector('main h1')
        if [g for g in got if not g.startswith('tanulas.')] or not any(g.startswith('tanulas.') for g in got): fail(f'lusta betöltés: induláskor rossz darabok {got}')
        page.route('**/data/feladatok.*', lambda r: r.abort())
        page.evaluate(f"location.hash='#/erettsegi/{t0}'"); page.wait_for_selector('#need-retry')
        page.unroute('**/data/feladatok.*'); page.click('#need-retry'); page.wait_for_selector('[data-st="ok"]')
        if page.evaluate("document.activeElement && document.activeElement.id") == 'need-retry': fail('lusta betöltés: az Újra után a fókusz a régi gombon maradt')
        page.evaluate("location.hash='#/tananyag/vilaghaboruk-trianon/terkep'"); page.wait_for_timeout(50)
        page.wait_for_function("!document.querySelector('#main').hasAttribute('aria-busy')")
        if errs: fail(f'lusta betöltés: hibák {errs[:3]}')
        ctx.close()
        # egyfájlos, internet nélküli változat (file://): minden darab a lapban
        off = ROOT / 'dist' / 'offline' / 'tori-erettsegi-offline.html'
        if off.exists():
            ctx = br.new_context(viewport={'width': 1280, 'height': 800}); page = ctx.new_page(); errs = []
            page.on('pageerror', lambda e: errs.append(str(e)))
            page.goto(off.as_uri()); page.wait_for_selector('main h1')
            page.evaluate(f"location.hash='#/erettsegi/{t0}'"); page.wait_for_selector('[data-st="ok"]')
            if maps:
                page.evaluate(f"location.hash='#/terkepek/{maps[0]['id']}'"); page.wait_for_selector('.map-figure svg')
            page.evaluate("location.hash='#/szobeli/e1'"); page.wait_for_selector('#op-start')
            page.evaluate("location.hash='#/kereses?q=trianon'"); page.wait_for_selector('#sr a')
            if errs: fail(f'offline változat: hibák {errs[:3]}')
            ctx.close()
        br.close()
    srv.shutdown()
    for f in FAIL: print('HIBA:', f)
    print(f'\nFüsttesztek: {len(FAIL)} hiba ({len(routes)} útvonal × 3 szélesség × 2 mód + működési tesztek)')
    sys.exit(1 if FAIL else 0)


if __name__ == '__main__':
    main()

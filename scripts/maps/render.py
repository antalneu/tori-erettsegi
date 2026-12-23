"""Vázlattérkép-rajzoló: Natural Earth (közkincs) alapréteg + térképenként megadott történelmi rétegek.
Kimenet: src/maps/<id>.svg (800 egység széles, a magasság a vetített keretből adódik).
Stílus: a stílusok.css .map-figure svg .m-* osztályai (vonalvastagság képernyő-pixelben: vector-effect)."""
import json, math, pickle, re, sys
from pathlib import Path
from functools import lru_cache
from shapely.geometry import shape, Polygon, MultiPolygon, LineString, MultiLineString, box, Point, GeometryCollection
from shapely.ops import unary_union, transform as shp_transform
from shapely.validation import make_valid
from pyproj import Transformer

NE = Path('/home/claude/ne')
CACHE = NE / 'cache'; CACHE.mkdir(exist_ok=True)
ROOT = Path(__file__).resolve().parents[2]
W = 800


@lru_cache(None)
def layer(name):
    pk = CACHE / f'{name}.pkl'
    if pk.exists():
        return pickle.loads(pk.read_bytes())
    d = json.loads((NE / f'{name}.geojson').read_text(encoding='utf-8'))
    out = []
    for f in d['features']:
        if not f.get('geometry'): continue
        g = shape(f['geometry'])
        if not g.is_valid: g = make_valid(g)
        out.append((f['properties'], g))
    pk.write_bytes(pickle.dumps(out))
    return out


def A0(*codes, detail='10m'):
    """Mai ország(ok) ADM0_A3 kód szerint."""
    gs = [g for p, g in layer(f'ne_{detail}_admin_0_countries') if p.get('ADM0_A3') in codes or p.get('ISO_A3') in codes]
    missing = set(codes) - {p.get('ADM0_A3') for p, g in layer(f'ne_{detail}_admin_0_countries')} - {p.get('ISO_A3') for p, g in layer(f'ne_{detail}_admin_0_countries')}
    if missing: raise SystemExit(f'ismeretlen országkód: {missing}')
    return unary_union(gs)


def A1(iso, *names):
    """Mai közigazgatási egység(ek) (megye, tartomány) – iso_a2 + név."""
    rows = [(p, g) for p, g in layer('ne_10m_admin_1_states_provinces') if p.get('iso_a2') == iso]
    gs = [g for p, g in rows if p.get('name') in names]
    have = {p.get('name') for p, g in rows}
    miss = [n for n in names if n not in have]
    if miss: raise SystemExit(f'ismeretlen {iso} egység: {miss}')
    return unary_union(gs)


def P(*lonlat):
    """Kézzel megadott sokszög (hosszúság, szélesség) párokból."""
    return Polygon(lonlat).buffer(0)


def LAND(detail='10m'):
    return unary_union([g for p, g in layer(f'ne_{detail}_land')])


class Map:
    def __init__(self, mid, bbox, proj, detail='10m', width=W):
        self.id, self.detail = mid, detail
        self.tr = Transformer.from_crs('EPSG:4326', proj, always_xy=True)
        lo0, la0, lo1, la1 = bbox
        pts = [(lo0 + (lo1 - lo0) * i / 40, la) for i in range(41) for la in (la0, la1)] + [(lo, la0 + (la1 - la0) * i / 40) for i in range(41) for lo in (lo0, lo1)]
        xs, ys = zip(*[self.tr.transform(*p) for p in pts])
        # a keret a vetített középső részre: a szélső pontok közül a belső határ, hogy ne legyen üres sarok
        self.x0, self.x1, self.y0, self.y1 = min(xs), max(xs), min(ys), max(ys)
        self.s = width / (self.x1 - self.x0)
        self.w = width; self.h = round((self.y1 - self.y0) * self.s)
        self.ll_bbox = box(lo0 - 8, la0 - 6, lo1 + 8, la1 + 6)
        self.frame = box(-4, -4, self.w + 4, self.h + 4)
        self.parts = []
        self.defs = []

    # --- vetítés
    def xy(self, lon, lat):
        x, y = self.tr.transform(lon, lat)
        return ((x - self.x0) * self.s, (self.y1 - y) * self.s)

    def proj(self, g):
        g = g.intersection(self.ll_bbox)
        if g.is_empty: return g
        def f(x, y, z=None):
            X, Y = self.tr.transform(x, y)
            return ((X - self.x0) * self.s, (self.y1 - Y) * self.s)
        g = shp_transform(f, g)
        if not g.is_valid: g = make_valid(g)
        return g.intersection(self.frame)

    # --- SVG útvonalak
    @staticmethod
    def d_poly(g, tol=0.45):
        g = g.simplify(tol, preserve_topology=True)
        polys = [g] if isinstance(g, Polygon) else [x for x in getattr(g, 'geoms', []) if isinstance(x, Polygon)]
        out = []
        for p in polys:
            if p.area < 1.2: continue
            for ring in [p.exterior, *p.interiors]:
                c = list(ring.coords)
                if len(c) < 4: continue
                out.append('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in c[:-1]) + 'Z')
        return ''.join(out)

    @staticmethod
    def d_line(g, tol=0.45):
        g = g.simplify(tol)
        lines = [g] if isinstance(g, LineString) else [x for x in getattr(g, 'geoms', []) if isinstance(x, LineString)]
        out = []
        for l in lines:
            c = list(l.coords)
            if len(c) < 2 or l.length < 2: continue
            out.append('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in c))
        return ''.join(out)

    def add(self, s): self.parts.append(s)

    # --- rétegek
    def base(self, rivers=(), lakes=True, borders=False, river_min_rank=None):
        land = self.proj(LAND(self.detail))
        self.land = land
        self.add(f'<rect class="m-sea" width="{self.w}" height="{self.h}"/>')
        self.add(f'<path class="m-land" d="{self.d_poly(land)}"/>')
        self.add_rivers = (rivers, lakes, river_min_rank)
        if borders:
            bl = []
            for p, g in layer(f'ne_{self.detail}_admin_0_countries'):
                pg = self.proj(g)
                if not pg.is_empty: bl.append(pg.boundary)
            if bl:
                b = unary_union(bl).intersection(land.buffer(-0.6))
                self.add(f'<path class="m-bord" d="{self.d_line(b)}"/>')

    def water(self):
        rivers, lakes, rank = self.add_rivers
        src = 'ne_10m_rivers_lake_centerlines' if self.detail == '10m' else 'ne_50m_rivers_lake_centerlines'
        segs = {}
        for p, g in layer(src):
            n = p.get('name') or p.get('name_en') or ''
            if (rivers and n in rivers) or (rank is not None and (p.get('scalerank') or 99) <= rank):
                pg = self.proj(g)
                if not pg.is_empty: segs.setdefault(n, []).append(pg)
        if self.detail == '10m':
            for p, g in layer('ne_10m_rivers_europe'):
                n = p.get('name') or ''
                if rivers and n in rivers:
                    pg = self.proj(g)
                    if not pg.is_empty: segs.setdefault(n, []).append(pg)
        allr = [x for v in segs.values() for x in v]
        if allr: self.add(f'<path class="m-riv" d="{self.d_line(unary_union(allr), 0.6)}"/>')
        if lakes:
            lk = [self.proj(g) for p, g in layer(f'ne_{self.detail}_lakes') if (p.get('scalerank') or 0) <= 6]
            if self.detail == '10m': lk += [self.proj(g) for p, g in layer('ne_10m_lakes_europe')]
            lk = unary_union([x for x in lk if not x.is_empty])
            if not lk.is_empty: self.add(f'<path class="m-lake" d="{self.d_poly(lk, 0.3)}"/>')

    def region(self, g, cls, clip_land=True, hatch=False):
        pg = self.proj(g)
        if clip_land: pg = pg.intersection(self.land)
        if pg.is_empty: return pg
        self.add(f'<path class="m-reg {cls}{" hatch" if hatch else ""}" d="{self.d_poly(pg)}"/>')
        return pg

    def hatch(self, g, cls='a', clip_land=True):
        pg = self.proj(g)
        if clip_land: pg = pg.intersection(self.land)
        if pg.is_empty: return pg
        pid = f'{self.id}-h-{cls}'
        if pid not in ''.join(self.defs):
            self.defs.append(f'<pattern id="{pid}" class="hp {cls}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7"/></pattern>')
        self.add(f'<path class="m-hatch {cls}" fill="url(#{pid})" d="{self.d_poly(pg)}"/>')
        return pg

    def outline(self, g, cls, already_projected=False, clip_land=True):
        pg = g if already_projected else self.proj(g)
        b = pg.boundary
        if clip_land: b = b.intersection(self.land.buffer(1.0))
        self.add(f'<path class="{cls}" d="{self.d_line(b)}"/>')

    def line(self, lonlats, cls, arrow=False, smooth=True):
        pts = [self.xy(*p) for p in lonlats]
        if smooth and len(pts) > 2:
            d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
            for i in range(len(pts) - 1):
                p0 = pts[i - 1] if i else pts[i]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[i + 2] if i + 2 < len(pts) else p2
                c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6); c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
                d += f'C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
        else:
            d = 'M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in pts)
        col = 'key' if 'key' in cls.split() else next((c for c in cls.split()[1:] if len(c) == 1), 'x')
        mid = f'{self.id}-arr-{col}'
        mk = f' marker-end="url(#{mid})"' if arrow else ''
        if arrow and mid not in ''.join(self.defs):
            self.defs.append(f'<marker id="{mid}" class="mk {col}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" markerUnits="strokeWidth" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z"/></marker>')
        self.add(f'<path class="{cls}" d="{d}"{mk}/>')

    def point(self, lon, lat, kind='city'):
        x, y = self.xy(lon, lat)
        if kind == 'battle':
            self.add(f'<g class="m-battle" transform="translate({x:.1f} {y:.1f})"><path d="M-4,-4L4,4M4,-4L-4,4"/></g>')
        elif kind == 'capital':
            self.add(f'<circle class="m-pt cap" cx="{x:.1f}" cy="{y:.1f}" r="3.6"/><circle class="m-pt-in" cx="{x:.1f}" cy="{y:.1f}" r="1.4"/>')
        elif kind == 'star':
            self.add(f'<path class="m-star" transform="translate({x:.1f} {y:.1f})" d="M0,-4.5L1.35,-1.43L4.5,-1.43L1.95,0.53L2.85,3.75L0,1.8L-2.85,3.75L-1.95,0.53L-4.5,-1.43L-1.35,-1.43Z"/>')
        else:
            self.add(f'<circle class="m-pt" cx="{x:.1f}" cy="{y:.1f}" r="3"/>')
        return x, y

    def label(self, text, lon, lat, cls='city', anchor='middle', dx=0, dy=0, size=None, rotate=0, opt=False, key=False):
        x, y = self.xy(lon, lat); x += dx; y += dy
        fs = step(size or {'country': 13, 'big': 15, 'region': 12, 'sea': 12, 'city': 11, 'small': 10, 'note': 11}[cls])
        fs = round(fs * {'country': 1.16, 'big': 1.27}.get(cls, 1) * 2) / 2   # az országnevek rendes írásmóddal keskenyebbek, ezért nagyobb betűt kapnak
        lines = text.split('\n')
        tsp = tspans(lines, x)
        y0 = y - (len(lines) - 1) * fs * 0.55
        rot = f' transform="rotate({rotate} {x:.1f} {y:.1f})"' if rotate else ''
        style = ' font-style="italic"' if cls in ('region', 'sea') else ''
        self.add(f'<text class="m-lbl {cls}{" opt" if opt else ""}{" key" if key else ""}" x="{x:.1f}" y="{y0:.1f}" font-size="{fs:g}" text-anchor="{anchor}"{style}{rot}>{tsp}</text>')

    def city(self, name, lon, lat, pos='r', kind='city', cls='city', opt=False, **kw):
        self.point(lon, lat, kind)
        off = 6.5 if kind != 'battle' else 7.5
        a = {'r': ('start', off, 4), 'l': ('end', -off, 4), 't': ('middle', 0, -7), 'b': ('middle', 0, 14), 'tr': ('start', 4, -5), 'tl': ('end', -4, -5), 'br': ('start', 4, 12), 'bl': ('end', -4, 12)}[pos]
        x, y = self.xy(lon, lat); x += kw.get('dx', 0); y += kw.get('dy', 0)   # csak a felirat mozdul, a pont nem
        fs = step(kw.get('size') or (11 if cls == 'city' else 10))
        lines = name.split('\n')
        ax, dx, dy = a
        tsp = tspans(lines, x + dx)
        self.add(f'<text class="m-lbl {cls}{" b" if kind == "battle" else ""}{" opt" if opt else ""}" x="{x + dx:.1f}" y="{y + dy:.1f}" font-size="{fs:g}" text-anchor="{ax}">{tsp}</text>')

    def svg(self, title, alt):
        body = ''.join(self.parts)
        defs = f'<defs>{"".join(self.defs)}</defs>' if self.defs else ''
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" class="nmap" role="img" aria-label="{esc(alt)}">'
                f'<title>{esc(title)}</title>{defs}{body}</svg>')


# feliratméret: legfeljebb 5 lépcső (15 / 13 / 12 / 11 / 10 egység), 10 alá nem megy
def step(fs):
    return 15 if fs >= 14 else 13 if fs >= 12.5 else 12 if fs >= 11.75 else 11 if fs >= 10.75 else 10


# évszám (3–4 jegyű szám vagy tartomány, ill. a „Kr. e.” utáni szám) külön tspan-ba – a CSS Geist Monóval, másodlagos színnel írja;
# a „Kr. e.”, a zárójel és a hónap/nap marad a felirat betűjével
_YEAR = re.compile(r'(?:(?<=Kr\. e\. )\d{1,4}|(?<!\d)\d{3,4}(?:–\d{3,4})?)(?!\d)')


def years(line):
    return _YEAR.sub(lambda m: f'<tspan class="y">{m.group(0)}</tspan>', esc(line))


def tspans(lines, x):
    if len(lines) == 1: return years(lines[0])
    return ''.join(f'<tspan x="{x:.1f}" dy="{(0 if i == 0 else 1.1):.2f}em">{years(l)}</tspan>' for i, l in enumerate(lines))


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def save(m, title, alt):
    out = ROOT / 'src' / 'maps' / f'{m.id}.svg'
    out.write_text(m.svg(title, alt), encoding='utf-8')
    print(f'{m.id}: {m.w}×{m.h}, {out.stat().st_size // 1024} KB')

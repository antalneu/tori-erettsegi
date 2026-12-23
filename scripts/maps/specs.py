"""Térképenkénti tartalom. Futtatás: python3 scripts/maps/specs.py [térkép-id ...]"""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from render import Map, A0, A1, P, save, layer
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[2]
META = {m['id']: m for m in json.loads((ROOT / 'src/data/terkepek.json').read_text(encoding='utf-8'))}
LAEA = lambda lat, lon: f'+proj=laea +lat_0={lat} +lon_0={lon} +datum=WGS84 +units=m'

CARP_RIVERS = ['Danube', 'Donau', 'Tisa', 'Mur', 'Sava', 'Drau', 'Mures', 'Olt', 'Váh', 'Hron', 'Hornád', 'Raab', 'Crisul Alb', 'Sebes Koros',
               'Someșul Mare', 'Someşul Cald', 'Timiş', 'Ipel', 'Zagyva', 'Kupa', 'Una', 'Drina', 'Morava', 'Prut', 'Siret', 'Latorytsya', 'Bodrog', 'Somes']


def A1soft(iso, *names):
    rows = [(p, g) for p, g in layer('ne_10m_admin_1_states_provinces') if p.get('iso_a2') == iso and p.get('name') in names]
    return unary_union([g for p, g in rows])


# ---- a történelmi Magyar Királyság részei (mai közigazgatási egységekből közelítve)
def hu_parts():
    felvidek = A0('SVK')
    karpatalja = A1('UA', 'Transcarpathia')
    erdely = A1('RO', 'Satu Mare', 'Maramures', 'Salaj', 'Bihor', 'Arad', 'Timis', 'Caras-Severin', 'Hunedoara', 'Alba', 'Cluj',
                'Bistrita-Nasaud', 'Mures', 'Harghita', 'Covasna', 'Brasov', 'Sibiu')
    delvidek = A1('RS', 'Severno-Backi', 'Zapadno-Backi', 'Južno-Backi', 'Severno-Banatski', 'Srednje-Banatski', 'Južno-Banatski', 'Sremski')
    prekmurje = A1soft('SI', 'Murska Sobota', 'Lendava', 'Beltinci', 'Cankova', 'Dobrovnik', 'Gornji Petrovci', 'Grad', 'Hodoš', 'Kobilje', 'Kuzma',
                       'Moravske Toplice', 'Odranci', 'Puconci', 'Rogašovci', 'Šalovci', 'Tišina', 'Turnišče', 'Velika Polana', 'Črenšovci')
    horvat = A1('HR', 'Bjelovarsko-bilogorska', 'Brodsko-Posavska', 'Grad Zagreb', 'Karlovacka', 'Koprivničko-Križevačka', 'Krapinsko-Zagorska',
                'Licko-Senjska', 'Medimurska', 'Osjecko-Baranjska', 'Primorsko-Goranska', 'Sisacko-Moslavacka', 'Varaždinska',
                'Viroviticko-Podravska', 'Vukovarsko-Srijemska', 'Zagrebacka')
    burgenland = A1('AT', 'Burgenland')
    return dict(hu=A0('HUN'), felvidek=felvidek, karpatalja=karpatalja, erdely=erdely, delvidek=delvidek, prekmurje=prekmurje, horvat=horvat, burgenland=burgenland)


def trianon():
    m = Map('trianon', (14.2, 43.7, 27.4, 50.0), LAEA(47, 20.5))
    m.base(rivers=CARP_RIVERS)
    h = hu_parts()
    m.region(h['hu'], 'e')
    m.region(unary_union([h['felvidek'], h['karpatalja']]), 'a')
    m.region(h['erdely'], 'b')
    m.region(unary_union([h['delvidek'], h['horvat'], h['prekmurje']]), 'c')
    m.region(h['burgenland'], 'd')
    m.water()
    old = unary_union(list(h.values()))
    m.outline(old, 'm-old')
    m.outline(h['hu'], 'm-new key')   # a térkép kiemelt eleme: az új határ
    L = m.label
    L('Trianoni\nMagyarország', 19.3, 46.85, 'big', dx=-26.0)
    L('Csehszlovákia', 19.6, 48.75, 'country')
    L('Románia', 24.6, 46.3, 'country')
    L('Szerb–Horvát–\nSzlovén Királyság', 18.0, 45.05, 'country', dy=46)
    L('Ausztria', 15.6, 47.75, 'country')
    L('Lengyelország', 21.6, 49.8, 'country')
    L('Felvidék', 18.2, 48.45, 'region'); L('Kárpátalja', 23.3, 48.25, 'region'); L('Erdély', 24.2, 46.85, 'region')
    L('Partium', 22.4, 47.35, 'region'); L('Bánság', 21.4, 45.45, 'region', dy=8.0); L('Bácska', 19.55, 45.6, 'region')
    L('Horvátország', 16.2, 45.45, 'region'); L('Burgenland', 16.55, 47.35, 'region', anchor='end', dx=-4)
    C = m.city
    C('Budapest', 19.04, 47.50, 'r', 'capital'); C('Pozsony', 17.11, 48.15, 'l'); C('Kassa', 21.26, 48.72, 'r')
    C('Kolozsvár', 23.60, 46.77, 'b'); C('Nagyvárad', 21.92, 47.07, 'r'); C('Temesvár', 21.23, 45.75, 'b'); C('Arad', 21.31, 46.18, 'r')
    C('Szabadka', 19.67, 46.10, 'l'); C('Újvidék', 19.84, 45.25, 'r'); C('Zágráb', 15.98, 45.81, 'b'); C('Sopron', 16.59, 47.68, 'tr')
    C('Ungvár', 22.30, 48.62, 'tr'); C('Brassó', 25.59, 45.65, 'b'); C('Fiume', 14.44, 45.33, 'b')
    L('Duna', 18.95, 46.30, 'sea', size=10.5, rotate=80, dy=-8.3); L('Tisza', 20.35, 46.75, 'sea', size=10.5, rotate=-70)
    return m


def ketpolusu():
    m = Map('ketpolusu-europa', (-11, 35.5, 40, 66), LAEA(52, 15), detail='50m')
    m.base()
    nato = A0('GBR', 'FRA', 'BEL', 'NLD', 'LUX', 'NOR', 'DNK', 'ISL', 'PRT', 'ITA', 'GRC', 'TUR', detail='50m')
    de_east = A1('DE', 'Mecklenburg-Vorpommern', 'Brandenburg', 'Sachsen', 'Sachsen-Anhalt', 'Thüringen', 'Berlin')
    nszk = A0('DEU', detail='50m').difference(de_east)
    wp = unary_union([A0('RUS', 'UKR', 'BLR', 'LTU', 'LVA', 'EST', 'MDA', 'POL', 'CZE', 'SVK', 'HUN', 'ROU', 'BGR', 'ALB', detail='50m'), de_east])
    neutral = A0('AUT', 'CHE', 'SWE', 'FIN', 'IRL', 'ESP', 'SVN', 'HRV', 'BIH', 'SRB', 'MNE', 'MKD', 'KOS', detail='50m')
    m.region(unary_union([nato, nszk]), 'b')
    m.region(wp, 'a')
    m.region(neutral, 'c')
    # országhatárok a tömbökön belül is (vékony)
    m.base_borders = True
    from render import layer as L0
    bl = []
    for p, g in L0('ne_50m_admin_0_countries'):
        pg = m.proj(g)
        if not pg.is_empty: bl.append(pg.boundary)
    pde = m.proj(de_east).boundary
    m.add(f'<path class="m-bord" d="{m.d_line(unary_union(bl + [pde]).intersection(m.land.buffer(-0.6)))}"/>')
    m.water()
    # vasfüggöny: a keleti tömb és a nyugati/semleges államok közös határa
    pw = m.proj(wp); pwest = m.proj(unary_union([nato, nszk, neutral]))
    from shapely.geometry import box as bx
    x0, y0 = m.xy(9.5, 55.5); x1, y1 = m.xy(23.5, 40.5)
    curtain = pw.boundary.intersection(pwest.buffer(1.2)).intersection(bx(min(x0, x1) - 40, min(y0, y1), max(x0, x1) + 40, max(y0, y1)))
    m.add(f'<path class="m-front curtain key" d="{m.d_line(curtain, 0.8)}"/>')
    L = m.label
    L('Szovjetunió', 33, 57.5, 'big'); L('Lengyel-\nország', 19.3, 52.2, 'country', dx=-12.8, dy=20.3); L('NDK', 12.0, 51.7, 'country', size=11)
    L('NSZK', 9.2, 50.6, 'country', size=11, dx=-13.9, dy=-14.6); L('Csehszlo-\nvákia', 16.4, 49.55, 'country', size=10.5); L('Magyar-\nország', 19.3, 47.15, 'country', size=10.5, dx=1.5, dy=20.0)
    L('Románia', 25.0, 45.9, 'country'); L('Bulgária', 25.3, 42.75, 'country', size=11); L('Jugoszlávia', 19.6, 44.0, 'country', size=11)
    L('Albánia', 20.0, 40.95, 'country', size=9.5, anchor='end', dx=-6); L('Ausztria', 14.0, 47.55, 'country', size=10, dx=24.6)
    L('Svájc', 8.2, 46.75, 'country', size=9.5, dx=-6.0); L('Francia-\nország', 2.5, 46.8, 'country'); L('Olasz-\nország', 12.6, 42.9, 'country', size=11, rotate=0)
    L('Spanyol-\nország', -3.7, 40.2, 'country'); L('Portu-\ngália', -8.0, 39.6, 'country', size=9.5); L('Nagy-\nBritannia', -1.8, 53.2, 'country', size=11)
    L('Írország', -8.0, 53.2, 'country', size=9.5); L('Norvégia', 9.0, 61.5, 'country', size=11); L('Svéd-\nország', 15.5, 62.8, 'country', size=11)
    L('Finn-\nország', 26.2, 63.0, 'country', size=11); L('Dánia', 9.2, 56.2, 'country', size=9.5); L('Görög-\nország', 22.0, 39.4, 'country', size=10.5)
    L('Törökország', 33.5, 39.2, 'country'); L('Belgium', 4.5, 50.75, 'country', size=8.5, anchor='end', dx=-17.6, dy=-0.2); L('Hollandia', 5.6, 52.4, 'country', size=8.5)
    L('Vasfüggöny', 11.6, 49.0, 'note', size=11, rotate=-62, opt=True, key=True)
    L('Atlanti-óceán', -9.5, 46.5, 'sea', rotate=-70); L('Északi-tenger', 3.5, 56.3, 'sea', dx=-2.5); L('Földközi-tenger', 5.5, 38.4, 'sea')
    L('Fekete-tenger', 34.5, 43.3, 'sea'); L('Balti-\ntenger', 19.2, 57.0, 'sea', size=10.5)
    C = m.city
    C('Moszkva', 37.62, 55.75, 'r', 'capital', opt=True); C('Berlin', 13.40, 52.52, 'tr', 'capital'); C('Budapest', 19.04, 47.50, 'r', 'capital', size=9.5, opt=True)
    C('Varsó', 21.01, 52.23, 'r', 'capital', size=10, opt=True); C('Bonn', 7.10, 50.73, 'l', 'capital', size=10, opt=True)
    return m



def hu_kingdom(with_croatia=True):
    h = hu_parts()
    parts = [v for k, v in h.items() if with_croatia or k != 'horvat']
    return unary_union(parts), h


def gorog_perzsa():
    m = Map('gorog-perzsa-haboruk', (19.6, 35.2, 30.2, 42.0), LAEA(38.5, 24.5))
    m.base()
    m.region(A0('GRC'), 'b')
    m.region(A0('TUR').intersection(P((25.5, 35), (31, 35), (31, 42.5), (25.5, 42.5))), 'd')
    m.water()
    m.line([(27.0, 37.7), (25.9, 37.25), (25.0, 37.6), (24.2, 38.2), (23.98, 38.13)], 'm-route a', arrow=True)
    m.line([(26.6, 40.35), (25.6, 40.85), (24.2, 40.8), (23.0, 40.55), (22.5, 39.9), (22.45, 39.3), (22.56, 38.82), (23.1, 38.35), (23.7, 38.02)], 'm-route c', arrow=True)
    L = m.label
    L('Görögország', 21.7, 39.65, 'country'); L('Perzsa Birodalom\n(Kis-Ázsia)', 29.0, 38.9, 'country')
    L('Égei-tenger', 25.3, 38.9, 'sea'); L('Földközi-tenger', 24.5, 35.7, 'sea'); L('Fekete-\ntenger', 29.3, 41.6, 'sea', size=10.5)
    C = m.city
    C('Athén', 23.73, 37.98, 'br', 'capital'); C('Spárta', 22.43, 37.07, 'b'); C('Olümpia', 21.63, 37.64, 'l'); C('Delphoi', 22.50, 38.48, 'l')
    C('Olümposz', 22.35, 40.09, 'l', 'star', cls='small'); C('Milétosz', 27.28, 37.53, 'r'); C('Epheszosz', 27.34, 37.94, 'r')
    C('Marathón, Kr. e. 490', 23.97, 38.15, 'r', 'battle', cls='small'); C('Thermopülai,\nKr. e. 480', 22.54, 38.80, 'l', 'battle', cls='small')
    C('Szalamisz, Kr. e. 480', 23.48, 37.95, 'bl', 'battle', cls='small'); C('Plataiai, Kr. e. 479', 23.27, 38.22, 'tl', 'battle', cls='small')
    return m


def romai():
    m = Map('romai-birodalom', (-10.5, 23.0, 46.0, 56.5), LAEA(40, 17), detail='50m')
    m.base()
    emp = P((-6.5, 49.6), (-5.6, 51.6), (-4.9, 53.4), (-3.6, 54.75), (-3.0, 55.05), (-1.4, 55.05), (2, 55.0), (4.2, 52.2), (6.0, 51.85), (7.0, 50.6), (8.0, 50.4), (8.9, 50.15), (9.4, 49.3),
            (10.6, 48.95), (11.9, 48.85), (13.2, 48.55), (16.4, 48.25), (18.8, 47.8), (19.05, 47.5), (18.95, 46.0), (19.6, 45.25), (20.4, 45.6), (21.2, 46.4),
            (22.2, 47.25), (23.6, 47.45), (24.7, 47.15), (25.8, 46.5), (26.1, 45.8), (25.4, 45.35), (24.6, 44.85), (24.5, 43.85), (28.7, 45.25), (41.6, 41.6),
            (44.6, 41.2), (46.4, 40.0), (45.2, 37.2), (47.2, 33.4), (48.4, 30.0), (44.5, 31.0), (40.8, 33.2), (38.2, 31.6), (37.2, 29.4),
            (35.6, 27.6), (34.0, 26.6), (33.2, 24.0), (32.9, 23.4), (32.4, 23.4), (31.2, 26.0), (30.6, 28.6), (29.4, 30.0), (26.0, 30.9), (23.5, 31.6),
            (21.0, 31.6), (19.6, 30.4), (16.0, 31.1), (12.5, 31.5), (10.6, 32.8), (8.4, 33.7), (6.0, 34.4), (2.5, 34.8), (-1.0, 34.5), (-4.5, 34.0),
            (-6.6, 33.6), (-10.5, 33.4), (-10.5, 49.6))
    m.region(emp, 'a')
    m.water()
    m.line([(6.3, 51.8), (7.0, 50.6), (8.0, 50.4), (8.9, 50.15), (9.4, 49.3), (10.6, 48.95), (11.9, 48.85)], 'm-old', smooth=True)
    L = m.label
    L('Hispania', -4.0, 40.0, 'country'); L('Gallia', 2.5, 46.8, 'country'); L('Britannia', -1.8, 52.6, 'country', size=11)
    L('Pannónia', 17.6, 46.6, 'country', size=10.5, dy=14.6); L('Dácia', 23.6, 46.2, 'country', size=10.5); L('Africa', 9.2, 34.6, 'country', size=11)
    L('Aegyptus', 30.5, 26.5, 'country', size=11); L('Syria', 38.5, 35.0, 'country', size=11); L('Italia', 13.2, 42.4, 'country', size=10.5, dy=-7.0)
    L('Asia Minor', 33.0, 39.0, 'country', size=11); L('Germania\n(a birodalmon kívül)', 12.0, 52.3, 'region')
    L('limes', 8.6, 49.3, 'note', size=11, anchor='end', dx=-6)
    L('Atlanti-óceán', -9.0, 44.5, 'sea', rotate=-70); L('Földközi-tenger', 18.5, 35.2, 'sea'); L('Fekete-tenger', 34.5, 43.3, 'sea')
    C = m.city
    C('Róma', 12.50, 41.90, 'r', 'capital'); C('Aquincum', 19.04, 47.56, 'r', size=10); C('Savaria', 16.62, 47.23, 'l', size=10)
    C('Alexandria', 29.92, 31.20, 'b'); C('Byzantion', 28.98, 41.01, 'r'); C('Karthágó', 10.32, 36.85, 'l'); C('Jeruzsálem', 35.21, 31.77, 'r')
    C('Actium, Kr. e. 31', 20.77, 38.95, 'l', 'battle', cls='small')
    return m


def arab():
    m = Map('arab-hoditas', (-11, 12, 75, 47.5), '+proj=laea +lat_0=30 +lon_0=28 +datum=WGS84 +units=m', detail='50m')
    m.base()
    c632 = A0('SAU', 'YEM', 'OMN', 'ARE', 'QAT', 'BHR', 'KWT', detail='50m')
    egypt = A0('EGY', detail='50m').intersection(P((24.8, 31.8), (34.5, 31.8), (35.0, 29.4), (34.0, 27.4), (33.2, 24.0), (32.7, 22.0), (31.0, 22.0),
                                                  (31.3, 24.6), (30.6, 27.5), (29.5, 29.5), (25.5, 30.6)))
    b661 = unary_union([A0('SYR', 'LBN', 'ISR', 'PSE', 'JOR', 'IRQ', 'IRN', 'ARM', detail='50m'), egypt,
                        A0('LBY', detail='50m').intersection(P((19.5, 29.8), (25.2, 30.4), (25.2, 33), (19.5, 33)))])
    a750 = unary_union([A0('TUN', 'ESP', 'TKM', 'UZB', 'AFG', 'AZE', detail='50m'),
                        A0('PRT', detail='50m').intersection(P((-10, 36), (-6, 36), (-6, 41.6), (-10, 41.6))),
                        A0('ESP', detail='50m').difference(P((-10, 43.0), (-2.5, 43.1), (-2, 44), (-10, 44))),
                        A0('LBY', detail='50m').intersection(P((9, 30.4), (13.0, 30.8), (16.0, 30.6), (19.5, 29.8), (19.5, 34), (9, 34))),
                        A0('DZA', 'MAR', detail='50m').intersection(P((-11, 28.4), (-6, 29.8), (-1.5, 32.2), (3.0, 32.8), (7.0, 32.6), (10, 31.6), (10, 38), (-11, 38))),
                        A0('PAK', detail='50m').intersection(P((61, 23), (70, 23), (71.5, 28.5), (66, 29.5), (61, 26)))])
    a750 = a750.difference(P((-10, 43.0), (-2.5, 43.1), (-2, 44), (-10, 44)))
    m.region(c632, 'c'); m.region(b661, 'b'); m.region(a750, 'a')
    m.region(A0('TUR', 'GRC', detail='50m'), 'f')
    m.water()
    m.line([(39.83, 21.42), (39.2, 23.0), (39.61, 24.47)], 'm-route', arrow=True)
    L = m.label
    L('Arab-\nfélsziget', 45.0, 23.0, 'country'); L('Bizánci\nBirodalom', 33.0, 38.6, 'country', size=11); L('Frank Birodalom', 6.8, 45.6, 'country', size=11)
    L('Hispania', -4.2, 39.6, 'region'); L('Perzsia', 54.0, 32.5, 'region'); L('Észak-Afrika', 3.0, 32.0, 'region'); L('Közép-Ázsia', 62.0, 40.5, 'region')
    L('Földközi-tenger', 17.5, 34.6, 'sea'); L('Atlanti-óceán', -9.5, 33.0, 'sea', rotate=-70); L('Vörös-\ntenger', 38.6, 19.5, 'sea', size=10.5, dy=6.2)
    L('Arab-tenger', 62.5, 17.0, 'sea'); L('Perzsa-öböl', 51.6, 27.0, 'sea', size=10.5, rotate=-35); L('Kaszpi-\ntenger', 50.8, 41.5, 'sea', size=10.5)
    L('Fekete-tenger', 34.5, 43.3, 'sea', size=10.5)
    C = m.city
    C('Mekka', 39.83, 21.42, 'l', 'capital'); C('Medina', 39.61, 24.47, 'l'); C('Damaszkusz', 36.29, 33.51, 'r'); C('Jeruzsálem', 35.21, 31.77, 'l', size=10.5)
    C('Alexandria', 29.92, 31.20, 'b', size=10.5); C('Konstantinápoly', 28.98, 41.01, 'tr', size=10.5); C('Poitiers, 732', 0.34, 46.58, 'l', 'battle', cls='small')
    return m


def honfoglalas():
    m = Map('honfoglalas-kalandozasok', (4.0, 39.5, 37.5, 55.5), LAEA(47.5, 20), detail='50m')
    m.base(rivers=['Danube', 'Donau', 'Dnieper', 'Dniester', 'Tisa', 'Prut', 'Southern Bug', 'Rhine', 'Elbe', 'Po'])
    kb, h = hu_kingdom(False)
    m.region(kb, 'f')
    m.hatch(P((28.6, 45.6), (30.2, 46.2), (32.0, 46.4), (33.6, 47.0), (34.6, 48.0), (33.0, 48.9), (30.6, 48.9), (28.5, 48.3), (27.0, 47.2)), 'c')
    m.water()
    m.line([(31.2, 47.6), (27.6, 48.4), (25.0, 48.9), (23.03, 48.83), (21.5, 48.0), (20.0, 47.4)], 'm-route a key', arrow=True)   # kiemelt: a honfoglalás útja
    for dst in [(11.7, 45.45), (10.9, 48.37), (11.99, 51.36)]:
        m.line([(19.0, 47.4), ((19 + dst[0]) / 2, (47.4 + dst[1]) / 2 + 0.6), dst], 'm-route b', arrow=True)
    m.line([(20.0, 46.6), (22.5, 44.4), (25.5, 42.8), (27.3, 41.45)], 'm-route c', arrow=True)
    L = m.label
    L('Etelköz', 31.2, 47.25, 'country', size=11); L('Kárpát-\nmedence', 19.6, 46.75, 'country', size=11)
    L('Honfoglalás\n895–900', 25.6, 49.6, 'note', size=11, key=True)
    L('Adriai-tenger', 15.4, 43.1, 'sea', size=10.5, rotate=-38); L('Fekete-tenger', 34.0, 43.3, 'sea'); L('Égei-tenger', 25.0, 39.8, 'sea', size=10.5)
    L('Északi-tenger', 5.5, 54.6, 'sea', size=10.5)
    C = m.city
    C('Vereckei-hágó', 23.03, 48.83, 'tl', 'star', cls='small')
    C('Pozsony, 907', 17.11, 48.15, 'l', 'battle', cls='small'); C('Augsburg, 955', 10.90, 48.37, 'l', 'battle', cls='small')
    C('Merseburg, 933', 11.99, 51.36, 'r', 'battle', cls='small'); C('Brenta, 899', 11.70, 45.45, 'b', 'battle', cls='small')
    C('Arkadiopolisz, 970', 27.36, 41.41, 'tl', 'battle', cls='small'); C('Konstantinápoly', 28.98, 41.01, 'br', size=10.5)
    return m


def arpad():
    m = Map('arpad-kori-magyarorszag', (14.4, 43.9, 27.2, 49.9), LAEA(47, 20.5))
    m.base(rivers=CARP_RIVERS)
    kb, h = hu_kingdom(False)
    m.region(kb, 'b')
    horv = unary_union([h['horvat'], A1('HR', 'Zadarska', 'Šibensko-Kninska', 'Splitsko-Dalmatinska')])
    m.region(horv, 'f')
    m.hatch(A1('RO', 'Sibiu', 'Brasov').union(A1soft('RO', 'Alba').intersection(P((23.4, 45.8), (24.3, 45.8), (24.3, 46.3), (23.4, 46.3)))), 'c')
    m.water()
    m.outline(kb, 'm-old')
    L = m.label
    L('Magyar Királyság', 19.6, 46.95, 'big', dx=134.1, dy=-9.3); L('Horvátország', 16.2, 45.25, 'country', size=11); L('Erdély', 24.9, 46.95, 'country', size=11)
    L('Szászföld', 24.6, 45.95, 'region'); L('Adriai-tenger', 14.9, 44.3, 'sea', size=10.5, rotate=-40, dx=8.4, dy=-8.7)
    L('Duna', 18.92, 46.25, 'sea', size=10.5, rotate=80); L('Tisza', 20.3, 46.75, 'sea', size=10.5, rotate=-70)
    C = m.city
    C('Esztergom', 18.74, 47.79, 'tl', 'capital'); C('Székesfehérvár', 18.41, 47.19, 'l', 'capital', dy=-3.0); C('Buda', 19.04, 47.50, 'r', 'capital')
    C('Visegrád', 18.97, 47.79, 'tr', size=10); C('Pannonhalma', 17.76, 47.55, 'b', size=10); C('Sopron', 16.59, 47.68, 'l', size=10)
    C('Veszprém', 17.91, 47.09, 'b', size=10); C('Pécs', 18.23, 46.07, 'l'); C('Kalocsa', 18.98, 46.53, 'r', size=10); C('Eger', 20.38, 47.90, 'l')
    C('Kassa', 21.26, 48.72, 'r'); C('Gyulafehérvár', 23.58, 46.07, 'l'); C('Kolozsvár', 23.60, 46.77, 'b'); C('Nagyszeben', 24.15, 45.79, 'b')
    C('Zágráb', 15.98, 45.81, 'b'); C('Muhi, 1241', 20.93, 47.98, 'r', 'battle', cls='small')
    return m


def torok15():
    m = Map('torokellenes-harcok-15-szazad', (14.5, 39.6, 30.5, 49.3), LAEA(44.5, 22.5), detail='10m')
    m.base(rivers=['Danube', 'Donau', 'Tisa', 'Sava', 'Drau', 'Mures', 'Olt', 'Morava', 'Prut', 'Siret', 'Iskar'])
    kb, h = hu_kingdom(True)
    ott = unary_union([A0('BGR', 'GRC', 'MKD', 'ALB', 'MNE', 'BIH', 'KOS', 'TUR'),
                       A0('SRB').difference(h['delvidek'])])
    vassal = unary_union([A1('RO', 'Mehedinti', 'Gorj', 'Vâlcea', 'Arges', 'Dâmbovita', 'Prahova', 'Buzau', 'Braila', 'Ialomita', 'Calarasi', 'Giurgiu',
                             'Teleorman', 'Olt', 'Dolj', 'Ilfov', 'Bucharest', 'Vrancea', 'Bacau', 'Neamt', 'Iasi', 'Vaslui', 'Galati', 'Botosani', 'Suceava'),
                          A0('MDA')])
    m.region(kb, 'b'); m.region(ott, 'd'); m.hatch(vassal, 'd')
    m.water()
    m.line([(20.46, 44.82), (21.0, 44.0), (21.9, 43.32), (23.32, 42.70), (24.1, 42.72)], 'm-route a', arrow=True)
    L = m.label
    L('Török (Oszmán)\nBirodalom', 24.8, 41.45, 'country'); L('Magyar Királyság', 19.2, 47.15, 'country')
    L('Szerbia', 20.9, 43.6, 'region'); L('Bosznia', 17.9, 44.1, 'region'); L('Bulgária', 25.4, 42.85, 'region'); L('Havasalföld', 25.4, 44.65, 'region')
    L('Moldva', 27.2, 47.0, 'region'); L('Erdély', 24.6, 46.25, 'region')
    L('Adriai-tenger', 15.6, 42.7, 'sea', size=10.5, rotate=-38); L('Fekete-tenger', 30.0, 42.3, 'sea', size=10.5); L('Égei-tenger', 25.0, 39.9, 'sea', size=10.5)
    C = m.city
    C('Buda', 19.04, 47.50, 'r', 'capital'); C('Kolozsvár', 23.60, 46.77, 'r', size=10.5); C('Szófia', 23.32, 42.70, 'b', size=10.5); C('Edirne', 26.56, 41.68, 'r', size=10.5)
    C('Konstantinápoly (1453)', 28.98, 41.01, 'bl', 'capital', size=10.5)
    C('Nikápoly, 1396', 24.90, 43.70, 'b', 'battle', cls='small'); C('Várna, 1444', 27.91, 43.21, 'l', 'battle', cls='small')
    C('Nándorfehérvár, 1456', 20.46, 44.82, 'l', 'battle', cls='small'); C('Kenyérmező, 1479', 23.25, 45.85, 'l', 'battle', cls='small')
    return m


def felfedezesek():
    m = Map('foldrajzi-felfedezesek', (-132, -57, 160, 68), '+proj=natearth +lon_0=14 +datum=WGS84 +units=m', detail='50m')
    m.base()
    m.water()
    m.line([(-6.9, 37.2), (-15.5, 28.1), (-40, 26.5), (-60, 25.5), (-74.5, 24.1)], 'm-route a', arrow=True)
    m.line([(-70, 21), (-50, 33), (-27.2, 38.6), (-9.2, 38.7)], 'm-route a dash', arrow=True)
    m.line([(-9.2, 38.7), (-18, 15), (-10, -12), (5, -28), (18.4, -34.6), (22.1, -34.2)], 'm-route e', arrow=True)
    m.line([(-9.2, 38.4), (-23.5, 14.5), (-28, -10), (-15, -30), (18.6, -35.2), (32, -27), (40.7, -15.0), (40.1, -3.2), (58, 6), (75.78, 11.25)], 'm-route b', arrow=True)
    m.line([(-6.35, 36.6), (-17.0, 27.5), (-30, 0), (-43.2, -22.9), (-57, -36), (-67, -48), (-70.9, -53.3), (-80, -48), (-110, -30), (-131, -18)], 'm-route c', arrow=True)
    m.line([(158, 10), (144.8, 13.4), (123.9, 10.3), (127.4, 0.8), (115, -10), (90, -25), (40, -38), (17.5, -35.5), (-5, -10), (-20, 15), (-15, 30), (-6.5, 36.8)], 'm-route c', arrow=True)
    L = m.label
    L('Új Világ', -100, 42, 'big'); L('Dél-Amerika', -60, -12, 'country'); L('Európa', 15, 52, 'country'); L('Afrika', 20, 5, 'country')
    L('India', 78, 21, 'country'); L('Kína', 103, 34, 'country')
    L('Atlanti-óceán', -38, 8, 'sea'); L('Csendes-óceán', -110, -8, 'sea'); L('Indiai-óceán', 76, -15, 'sea')
    C = m.city
    C('San Salvador, 1492', -74.5, 24.1, 'l', 'star', cls='small'); C('Kalikut, 1498', 75.78, 11.25, 'l', 'star', cls='small')
    C('Jóreménység foka, 1488', 18.47, -34.36, 'b', 'star', cls='small'); C('Fülöp-szigetek, 1521', 123.9, 10.3, 't', 'star', cls='small')
    C('Lisszabon', -9.14, 38.72, 'tl', size=10)
    return m


def harom():
    m = Map('harom-reszre-szakadt-orszag', (14.6, 43.9, 26.9, 49.7), LAEA(47, 20.5))
    m.base(rivers=CARP_RIVERS)
    kb, h = hu_kingdom(True)
    border = [(15.4, 44.9), (15.9, 45.25), (16.5, 45.55), (16.95, 45.95), (17.4, 46.45), (17.8, 46.82), (18.2, 47.0), (18.5, 47.3), (18.7, 47.72),
              (19.2, 47.98), (19.8, 47.95), (20.25, 47.75), (20.75, 47.35), (21.2, 47.0), (21.5, 46.6), (21.75, 46.2), (22.1, 45.75), (22.0, 45.2), (22.4, 44.6)]
    ott = P(*border, (29, 44.6), (29, 39), (14, 39), (14, 44.0))
    transy = h['erdely'].union(A1('UA', 'Transcarpathia').intersection(P((23.0, 47.8), (24.7, 47.8), (24.7, 48.3), (23.0, 48.3)))).difference(ott)
    royal = kb.difference(ott).difference(transy)
    balkan = A0('SRB', 'BIH', 'BGR', 'MNE', 'KOS', 'MKD', 'ALB', 'GRC')
    m.region(royal, 'b'); m.region(ott.intersection(unary_union([kb, balkan])), 'd'); m.region(transy, 'c')
    m.water()
    m.outline(kb, 'm-old')
    L = m.label
    L('Királyi Magyarország\n(Habsburg-uralom)', 19.7, 48.65, 'country', size=11.5); L('Török hódoltság', 19.4, 46.45, 'country')
    L('Erdélyi\nFejedelemség', 24.2, 46.55, 'country', size=11.5); L('Horvátország', 15.9, 45.75, 'region'); L('Adriai-tenger', 15.0, 44.2, 'sea', size=10.5, rotate=-40, dx=12.2, dy=-8.5)
    C = m.city
    C('Pozsony', 17.11, 48.15, 'l', 'capital'); C('Buda, 1541', 19.04, 47.50, 'r', 'capital'); C('Gyulafehérvár', 23.58, 46.07, 'b', 'capital')
    C('Debrecen', 21.63, 47.53, 'r'); C('Sárospatak', 21.57, 48.32, 'r', size=10.5)
    C('Temesvár, 1552', 21.23, 45.75, 'b', 'battle', cls='small'); C('Mohács, 1526', 18.68, 45.99, 'r', 'battle', cls='small')
    C('Szigetvár, 1566', 17.80, 46.05, 'l', 'battle', cls='small'); C('Kőszeg, 1532', 16.54, 47.39, 'l', 'battle', cls='small'); C('Eger, 1552', 20.38, 47.90, 'r', 'battle', cls='small')
    return m


def szabadsagharc():
    m = Map('szabadsagharc-1848-49', (14.6, 44.6, 27.0, 49.4), LAEA(47, 20.8))
    m.base(rivers=CARP_RIVERS)
    kb, h = hu_kingdom(True)
    m.region(kb, 'f')
    m.water()
    m.outline(kb, 'm-old')
    m.line([(15.98, 45.81), (16.8, 46.4), (18.0, 46.95), (18.5, 47.2)], 'm-route a', arrow=True)
    m.line([(16.37, 48.21), (17.5, 47.95), (18.4, 47.7), (19.0, 47.52)], 'm-route a', arrow=True)
    m.line([(17.11, 48.15), (17.63, 47.69), (18.4, 47.6), (19.2, 47.3), (20.15, 46.25), (21.0, 45.8)], 'm-route a dash', arrow=True)
    m.line([(21.63, 47.53), (20.6, 47.6), (19.45, 47.55), (19.1, 47.78), (18.15, 47.75), (18.9, 47.52)], 'm-route b', arrow=True)
    m.line([(21.7, 49.4), (21.3, 48.75), (20.8, 48.1), (21.4, 47.6)], 'm-route d', arrow=True)
    m.line([(25.5, 47.6), (25.0, 46.9), (24.85, 46.3)], 'm-route d', arrow=True)
    L = m.label
    C = m.city
    C('Bécs', 16.37, 48.21, 'l', 'capital'); C('Zágráb', 15.98, 45.81, 'b'); C('Pozsony', 17.11, 48.15, 't', size=10.5); C('Komárom', 18.12, 47.76, 't', size=10.5)
    C('Debrecen – Függetlenségi\nnyilatkozat, 1849. ápr. 14.', 21.63, 47.53, 'r', 'capital', size=10.5)
    C('Temesvár, 1849. aug. 9.', 21.23, 45.75, 'b', 'battle', cls='small'); C('Segesvár,\n1849. júl. 31.', 24.79, 46.22, 'r', 'battle', cls='small', dy=-3.8); C('Kolozsvár', 23.60, 46.77, 't', size=10.5)
    C('Pákozd, 1848. szept. 29.', 18.55, 47.22, 'bl', 'battle', cls='small'); C('Schwechat, 1848', 16.47, 48.14, 'bl', 'battle', cls='small', dy=3.0)
    C('Kápolna, 1849. febr.', 20.24, 47.76, 'tr', 'battle', cls='small'); C('Isaszeg, 1849. ápr. 6.', 19.40, 47.53, 'br', 'battle', cls='small')
    C('Buda, 1849. máj. 21.', 19.04, 47.50, 'l', 'battle', cls='small'); C('Világos, 1849. aug. 13.', 21.66, 46.25, 'r', 'battle', cls='small')
    C('Arad (1849. okt. 6.)', 21.31, 46.18, 'bl', cls='small')
    L('Jelačić', 17.0, 46.5, 'note', size=10, rotate=-28); L('Haynau', 20.0, 46.65, 'note', size=10, rotate=58)
    return m


def monarchia_parts():
    kb, h = hu_kingdom(True)
    aus = unary_union([A0('AUT', 'CZE', 'SVN'), A1('PL', 'Lesser Poland', 'Subcarpathian'), A1('UA', "L'viv", "Ivano-Frankivs'k", "Ternopil'", 'Chernivtsi'),
                       A1('RO', 'Suceava'), A1('HR', 'Istarska', 'Zadarska', 'Šibensko-Kninska', 'Splitsko-Dalmatinska', 'Dubrovacko-Neretvanska'),
                       A1('IT', 'Trento', 'Bozen', 'Trieste', 'Gorizia')]).difference(kb)
    return kb, aus, A0('BIH')


def monarchia():
    m = Map('osztrak-magyar-monarchia', (8.5, 41.6, 28.4, 52.4), LAEA(47.5, 18))
    m.base(rivers=['Danube', 'Donau', 'Tisa', 'Sava', 'Drau', 'Mur', 'Vistula', 'Elbe', 'Vltava', 'Dniester', 'Prut', 'Mures', 'Olt', 'Morava', 'Váh', 'Inn'])
    kb, aus, bih = monarchia_parts()
    m.region(aus, 'a'); m.region(kb, 'b'); m.region(bih, 'c')
    m.water()
    mon = unary_union([kb, aus, bih])
    m.outline(mon, 'm-new')
    L = m.label
    L('Ausztria\n(osztrák tartományok)', 14.6, 47.45, 'country', size=11); L('Csehország', 15.3, 49.85, 'country', size=11, dx=7.8); L('Galícia', 22.6, 49.9, 'country', size=11)
    L('Bukovina', 25.7, 48.0, 'country', size=9.5); L('Dalmácia', 16.4, 43.6, 'country', size=9.5, rotate=-38); L('Magyarország', 20.2, 47.0, 'big')
    L('Horvát-\nSzlavónország', 16.8, 45.45, 'region', size=11); L('Erdély', 24.3, 46.5, 'region'); L('Bosznia-\nHercegovina', 17.9, 44.25, 'country', size=10)
    L('Német Birodalom', 11.6, 51.4, 'country', size=11); L('Olaszország', 11.8, 44.4, 'country', size=11); L('Szerbia', 21.0, 43.6, 'country', size=10.5, dx=25.9, dy=6.3)
    L('Románia', 26.5, 44.6, 'country', size=11); L('Orosz Birodalom', 25.3, 51.6, 'country', size=11); L('Svájc', 9.0, 46.85, 'country', size=9.5)
    L('Adriai-tenger', 14.5, 43.0, 'sea', size=10.5, rotate=-38)
    C = m.city
    C('Bécs', 16.37, 48.21, 'tl', 'capital'); C('Budapest', 19.04, 47.50, 'r', 'capital'); C('Prága', 14.42, 50.09, 'l', size=10.5); C('Pozsony', 17.11, 48.15, 'br', size=10)
    C('Fiume', 14.44, 45.33, 'b', size=10); C('Trieszt', 13.78, 45.65, 'l', size=10); C('Krakkó', 19.94, 50.06, 'l', size=10.5); C('Lemberg', 24.03, 49.84, 'r', size=10.5)
    C('Szarajevó, 1914', 18.41, 43.86, 'r', 'star', cls='small')
    return m


def vh1():
    m = Map('elso-vilaghaboru-frontok', (-10.5, 35.5, 42, 61), LAEA(50, 15), detail='50m')
    m.base()
    kb, aus, bih = monarchia_parts()
    prussia_pl = A1('PL', 'Greater Poland', 'Pomeranian', 'West Pomeranian', 'Silesian', 'Opole', 'Lower Silesian', 'Lubusz', 'Warmian-Masurian', 'Kuyavian-Pomeranian')
    de1914 = unary_union([A0('DEU', detail='50m'), prussia_pl, A1('RU', 'Kaliningrad'), A1('FR', 'Moselle', 'Bas-Rhin', 'Haute-Rhin')])
    central = unary_union([de1914, kb, aus, bih, A0('TUR', 'BGR', 'SYR', 'IRQ', detail='50m')])
    entente = unary_union([A0('FRA', 'GBR', 'ITA', 'SRB', 'MNE', 'BEL', 'PRT', 'GRC', 'RUS', 'BLR', 'LTU', 'LVA', 'EST', 'FIN', 'MDA', 'UKR', 'POL', 'ROU', 'KOS', 'MKD', 'IRL', detail='50m')]).difference(central)
    m.region(entente, 'b'); m.region(central, 'a')
    m.water()
    fronts = [
        [(2.75, 51.13), (2.88, 50.85), (2.78, 50.29), (3.0, 49.58), (3.32, 49.38), (4.03, 49.25), (5.38, 49.16), (5.54, 48.89), (6.06, 48.9), (7.0, 48.3), (7.2, 47.5)],
        [(24.1, 56.95), (26.5, 55.9), (26.8, 54.9), (26.0, 53.13), (26.1, 52.1), (25.3, 50.75), (25.15, 50.08), (25.6, 49.55), (25.0, 48.6), (25.6, 47.9)],
        [(10.5, 46.55), (10.6, 46.26), (11.1, 45.85), (11.5, 45.88), (12.0, 46.4), (13.0, 46.6), (13.58, 46.25), (13.62, 45.94), (13.55, 45.82)],
        [(19.6, 40.55), (20.8, 41.0), (21.33, 41.03), (22.73, 41.18), (23.6, 41.0), (23.9, 40.78)]]
    for f in fronts: m.line(f, 'm-front key', smooth=True)   # kiemelt: a frontvonalak
    L = m.label
    L('Német\nBirodalom', 10.3, 51.6, 'country'); L('Franciaország', 2.2, 46.9, 'country'); L('Nagy-Britannia', -1.8, 52.9, 'country', size=10.5)
    L('Orosz Birodalom', 33.0, 55.0, 'big'); L('Oszmán\nBirodalom', 34.0, 39.2, 'country'); L('Osztrák–Magyar\nMonarchia', 18.4, 47.9, 'country', size=11)
    L('Olaszország', 12.4, 42.5, 'country', size=10.5, rotate=0); L('Románia', 25.6, 44.75, 'country', size=10); L('Bulgária', 25.2, 42.6, 'country', size=10)
    L('Szerbia', 20.9, 43.7, 'country', size=9.5); L('Spanyol-\nország', -3.8, 40.2, 'country', size=11); L('Svájc', 8.0, 46.85, 'country', size=9, dx=8.0)
    L('Skandinávia', 15.2, 60.2, 'country', size=10.5)
    L('Nyugati front', 1.3, 49.85, 'note', size=11, anchor='end', key=True); L('Keleti front', 27.6, 53.6, 'note', size=11, anchor='start', key=True); L('Olasz front', 11.2, 45.4, 'note', size=10.5, anchor='end', key=True)
    L('Szaloniki front', 22.0, 40.4, 'note', size=10, key=True)
    L('Északi-tenger', 3.6, 56.0, 'sea', size=10.5); L('Földközi-tenger', 17.0, 35.9, 'sea', size=10.5); L('Fekete-tenger', 34.5, 43.3, 'sea', size=10.5)
    L('Balti-\ntenger', 19.0, 57.3, 'sea', size=10.5); L('Atlanti-óceán', -9.0, 45.5, 'sea', rotate=-70)
    C = m.city
    C('Doberdó', 13.55, 45.84, 'b', 'battle', cls='small'); C('Szarajevó, 1914', 18.41, 43.86, 'l', 'star', cls='small'); C('Przemyśl', 22.77, 49.78, 'r', 'battle', cls='small')
    C('Verdun', 5.38, 49.16, 'r', 'battle', cls='small')
    L('Otrantói-szoros', 19.0, 39.9, 'sea', size=9.5, dy=2.0)
    return m


def revizio_parts():
    h = hu_parts()
    felv = unary_union([h['felvidek'], h['karpatalja']]).intersection(
        P((16.9, 47.7), (17.3, 48.0), (17.7, 48.25), (18.3, 48.2), (18.7, 48.3), (19.3, 48.3), (19.6, 48.35), (20.2, 48.45), (20.7, 48.6), (21.2, 48.82), (21.6, 48.72),
          (22.1, 48.72), (22.35, 48.68), (22.8, 48.5), (22.9, 48.1), (22.0, 47.9), (19.0, 47.6), (17.0, 47.5)))
    karp = h['karpatalja'].difference(felv)
    nerd = h['erdely'].intersection(P((21.55, 46.95), (22.2, 46.85), (22.9, 46.72), (23.3, 46.67), (23.6, 46.68), (23.9, 46.63), (24.35, 46.42), (24.75, 46.33), (25.3, 46.15),
                                      (25.65, 45.92), (26.1, 45.83), (26.7, 45.95), (27.0, 48.5), (21.0, 48.5), (21.0, 47.0)))
    delv = unary_union([A1('RS', 'Severno-Backi', 'Zapadno-Backi', 'Južno-Backi'), A1('HR', 'Medimurska'), h['prekmurje'],
                        A1('HR', 'Osjecko-Baranjska').intersection(P((18.2, 45.6), (18.95, 45.6), (18.95, 46.0), (18.2, 46.0)))])
    return h, felv, karp, nerd, delv


def revizio():
    m = Map('revizio-1938-1941', (15.6, 44.9, 26.6, 49.5), LAEA(47, 20.5))
    m.base(rivers=CARP_RIVERS)
    h, felv, karp, nerd, delv = revizio_parts()
    m.region(h['hu'], 'e'); m.region(felv, 'a'); m.region(karp, 'b'); m.region(nerd, 'c'); m.region(delv, 'd')
    m.water()
    m.outline(h['hu'], 'm-new')
    m.outline(unary_union([h['hu'], felv, karp, nerd, delv]), 'm-old')
    L = m.label
    L('Magyarország', 19.3, 47.0, 'big')
    L('Felvidék déli sávja\n(1938)', 19.2, 48.55, 'region', size=11); L('Kárpátalja\n(1939)', 23.3, 48.45, 'region', size=11)
    L('Észak-Erdély\n(1940)', 24.1, 47.25, 'region', size=11.5); L('Délvidék\n(1941)', 19.6, 45.45, 'region', size=11); L('Muraköz,\nMuravidék (1941)', 16.3, 46.15, 'region', size=10.5)
    C = m.city
    C('Budapest', 19.04, 47.50, 'r', 'capital'); C('Kassa', 21.26, 48.72, 'r'); C('Ungvár', 22.30, 48.62, 'tr', size=10.5); C('Kolozsvár', 23.60, 46.77, 'b')
    C('Marosvásárhely', 24.56, 46.54, 'r', size=10.5); C('Újvidék', 19.84, 45.25, 'r', size=10.5); C('Szabadka', 19.67, 46.10, 'l', size=10.5); C('Komárom', 18.12, 47.76, 'tl', size=10.5)
    C('Nagyvárad', 21.92, 47.07, 'r', size=10.5)
    return m


def vh2():
    m = Map('masodik-vilaghaboru-europa', (-11, 35.5, 47, 66), LAEA(52, 17), detail='50m')
    m.base()
    h, felv, karp, nerd, delv = revizio_parts()
    hu42 = unary_union([h['hu'], felv, karp, nerd, delv])
    reich = unary_union([A0('DEU', 'AUT', 'CZE', 'LUX', detail='50m'), A1('PL', 'Greater Poland', 'Pomeranian', 'Silesian', 'Kuyavian-Pomeranian'),
                         A1('FR', 'Moselle', 'Bas-Rhin', 'Haute-Rhin'), A1('RU', 'Kaliningrad')])
    front = [(30.2, 60.0), (30.0, 59.75), (31.3, 58.4), (32.5, 57.6), (30.6, 56.3), (34.3, 56.25), (35.0, 55.4), (35.3, 54.2), (37.0, 52.8), (39.2, 51.7),
             (40.5, 50.2), (41.8, 49.5), (43.2, 49.1), (44.5, 48.7), (44.3, 46.3), (44.6, 43.7), (42.5, 43.4), (39.1, 44.1)]
    occ_ussr = unary_union([A0('RUS', 'UKR', 'BLR', 'LTU', 'LVA', 'EST', detail='50m')]).intersection(P(*front, (30, 44), (20, 44), (20, 62), (30.5, 62)))
    occ = unary_union([A0('POL', 'NLD', 'BEL', 'DNK', 'NOR', 'FRA', 'SRB', 'GRC', 'MNE', 'KOS', 'MKD', detail='50m'), occ_ussr]).difference(reich)
    axis = unary_union([A0('ITA', 'ALB', 'ROU', 'BGR', 'FIN', 'SVK', 'HRV', 'BIH', 'MDA', detail='50m'), hu42]).difference(reich)
    allies = A0('GBR', 'RUS', 'UKR', detail='50m').difference(occ_ussr).difference(reich)
    m.region(allies, 'b'); m.region(occ, 'd'); m.region(axis, 'c'); m.region(reich, 'a')
    m.water()
    m.line(front, 'm-front', smooth=True)
    L = m.label
    L('Német-\nország', 11.0, 51.0, 'country'); L('Nagy-\nBritannia', -1.8, 53.2, 'country', size=11); L('Szovjetunió', 40.5, 56.4, 'big')
    L('Magyar-\nország', 20.6, 47.35, 'country', size=10); L('Olasz-\nország', 12.6, 42.9, 'country', size=10.5); L('Románia', 25.6, 45.4, 'country', size=10)
    L('Finnország', 26.5, 63.0, 'country', size=10.5); L('Megszállt\nFranciaország', 2.3, 46.9, 'region', size=11); L('Spanyol-\nország', -3.8, 40.2, 'country', size=10.5)
    L('Svájc', 8.0, 46.85, 'country', size=8.5); L('Svéd-\nország', 15.5, 62.6, 'country', size=10.5); L('Törökország', 33.5, 39.2, 'country', size=11)
    L('Északi-tenger', 3.4, 56.0, 'sea', size=10.5); L('Földközi-tenger', 17.0, 35.9, 'sea', size=10.5); L('Fekete-tenger', 34.5, 43.3, 'sea', size=10.5)
    L('Atlanti-óceán', -9.3, 46.0, 'sea', rotate=-70, dx=-17.1, dy=26.7); L('Balti-\ntenger', 19.0, 57.3, 'sea', size=10)
    C = m.city
    C('Berlin', 13.40, 52.52, 'r', 'capital'); C('Varsó', 21.01, 52.23, 'r', size=10, opt=True); C('Auschwitz', 19.20, 50.03, 'b', 'star', cls='small')
    C('Moszkva', 37.62, 55.75, 'r', 'capital'); C('Leningrád', 30.31, 59.94, 'r', size=10.5); C('Sztálingrád', 44.52, 48.71, 'r', 'battle', cls='small')
    C('Kurszk', 36.19, 51.73, 'r', 'battle', cls='small'); C('Don-kanyar', 39.6, 50.3, 'b', 'battle', cls='small'); C('Danzig, 1939', 18.65, 54.35, 'tr', 'battle', cls='small')
    C('Normandia, 1944', -0.6, 49.3, 'tl', 'battle', cls='small')
    L('keleti front, 1942 vége', 41.6, 53.0, 'note', size=10)
    return m


def hataron():
    m = Map('hataron-tuli-magyarok', (14.9, 44.3, 27.0, 49.8), LAEA(47, 20.5))
    m.base(rivers=CARP_RIVERS, borders=True)
    h = hu_parts()
    m.region(h['hu'], 'e'); m.region(unary_union([h['felvidek'], h['karpatalja']]), 'a'); m.region(h['erdely'], 'b')
    m.region(unary_union([h['delvidek'], h['prekmurje'], A1('HR', 'Osjecko-Baranjska', 'Vukovarsko-Srijemska')]), 'c'); m.region(h['burgenland'], 'd')
    m.hatch(A1('RO', 'Harghita', 'Covasna').union(A1('RO', 'Mures').intersection(P((24.6, 46.2), (25.5, 46.2), (25.5, 47.0), (24.6, 47.0)))), 'b')
    m.water()
    m.outline(h['hu'], 'm-new')
    L = m.label
    L('Magyarország', 19.3, 47.05, 'big'); L('Szlovákia', 19.6, 48.9, 'country', size=11); L('Felvidék', 18.4, 48.3, 'region')
    L('Ukrajna', 24.8, 48.9, 'country', size=11); L('Kárpátalja', 23.3, 48.3, 'region'); L('Románia', 25.3, 45.4, 'country')
    L('Erdély, Partium', 23.4, 46.35, 'region'); L('Székelyföld', 25.6, 46.4, 'region', size=11.5); L('Szerbia', 20.8, 44.6, 'country', size=11)
    L('Vajdaság', 19.9, 45.55, 'region'); L('Muravidék', 16.2, 46.75, 'region', anchor='end'); L('Szlovénia', 15.2, 46.25, 'country', size=10, anchor='start')
    L('Drávaszög', 18.65, 45.75, 'region', size=10.5, anchor='end', dx=-4); L('Horvát-\nország', 16.6, 45.4, 'country', size=10.5)
    L('Burgenland', 16.45, 47.3, 'region', anchor='end', dx=-4); L('Ausztria', 15.6, 48.0, 'country', size=10.5)
    C = m.city
    C('Budapest', 19.04, 47.50, 'r', 'capital'); C('Pozsony', 17.11, 48.15, 'l'); C('Kassa', 21.26, 48.72, 'r'); C('Ungvár', 22.30, 48.62, 'tr', size=10.5)
    C('Kolozsvár', 23.60, 46.77, 'b', dx=-4.0); C('Nagyvárad', 21.92, 47.07, 'r', size=10.5); C('Temesvár', 21.23, 45.75, 'b'); C('Marosvásárhely', 24.56, 46.54, 't', size=10.5, dx=6.0)
    C('Szabadka', 19.67, 46.10, 'l', size=10.5); C('Újvidék', 19.84, 45.25, 'r', size=10.5)
    return m


def eu():
    m = Map('eu-bovules', (-11, 34.0, 36, 66), LAEA(52, 13), detail='50m')
    m.base()
    m.region(A0('BEL', 'FRA', 'DEU', 'ITA', 'LUX', 'NLD', detail='50m'), 'a')
    m.region(A0('DNK', 'IRL', 'GRC', 'ESP', 'PRT', 'AUT', 'SWE', 'FIN', detail='50m'), 'b')
    m.region(A0('GBR', detail='50m'), 'b ex')
    m.region(A0('CYP', 'CZE', 'EST', 'HUN', 'LVA', 'LTU', 'MLT', 'POL', 'SVK', 'SVN', detail='50m'), 'c')
    m.region(A0('BGR', 'ROU', 'HRV', detail='50m'), 'd')
    bl = []
    for p, g in layer('ne_50m_admin_0_countries'):
        pg = m.proj(g)
        if not pg.is_empty: bl.append(pg.boundary)
    m.add(f'<path class="m-bord" d="{m.d_line(unary_union(bl).intersection(m.land.buffer(-0.6)))}"/>')
    m.water()
    L = m.label
    L('Nagy-\nBritannia\n(1973–2020)', -1.9, 53.0, 'country', size=10); L('Magyar-\nország', 18.6, 47.3, 'country', size=9, dx=-14.6, dy=14.0); L('Német-\nország', 10.4, 51.0, 'country', size=11)
    L('Francia-\nország', 2.4, 46.8, 'country'); L('Olasz-\nország', 12.6, 42.9, 'country', size=10.5); L('Spanyol-\nország', -3.7, 40.2, 'country')
    L('Lengyel-\nország', 19.3, 52.2, 'country', size=11); L('Oroszország', 32.0, 57.5, 'country'); L('Ukrajna', 31.0, 49.2, 'country', size=11)
    L('Törökország', 32.0, 39.2, 'country', size=11); L('Norvégia', 9.0, 61.5, 'country', size=10.5); L('Svájc', 8.1, 46.8, 'country', size=8.5)
    L('Szerbia', 20.8, 43.9, 'country', size=8.5)
    L('Északi-tenger', 3.4, 56.0, 'sea', size=10.5); L('Földközi-tenger', 17.0, 35.4, 'sea', size=10.5); L('Fekete-tenger', 34.0, 43.3, 'sea', size=10.5)
    L('Atlanti-óceán', -9.3, 46.0, 'sea', rotate=-70); L('Balti-\ntenger', 19.0, 57.3, 'sea', size=10)
    C = m.city
    C('Brüsszel', 4.35, 50.85, 'l', 'capital', size=10.5); C('Budapest', 19.04, 47.50, 'r', 'capital', size=9.5)
    return m


SPECS = {'trianon': trianon, 'ketpolusu-europa': ketpolusu, 'gorog-perzsa-haboruk': gorog_perzsa, 'romai-birodalom': romai, 'arab-hoditas': arab,
         'honfoglalas-kalandozasok': honfoglalas, 'arpad-kori-magyarorszag': arpad, 'torokellenes-harcok-15-szazad': torok15, 'foldrajzi-felfedezesek': felfedezesek,
         'harom-reszre-szakadt-orszag': harom, 'szabadsagharc-1848-49': szabadsagharc, 'osztrak-magyar-monarchia': monarchia, 'elso-vilaghaboru-frontok': vh1,
         'revizio-1938-1941': revizio, 'masodik-vilaghaboru-europa': vh2, 'hataron-tuli-magyarok': hataron, 'eu-bovules': eu}

if __name__ == '__main__':
    ids = sys.argv[1:] or list(SPECS)
    for i in ids:
        m = SPECS[i](); meta = META[i]
        save(m, meta['cim'], meta['alt'])

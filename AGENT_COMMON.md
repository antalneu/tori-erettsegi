# Közös utasítás minden tartalom-ügynöknek

Projekt: magyar, középszintű TÖRTÉNELEM érettségi tanulóoldal (egyfájlos webalkalmazás). Minden szöveg MAGYARUL, diáknak (tegezve).

Kötelező olvasnivaló, mielőtt bármit írsz:
- `/home/claude/tort/SCHEMA.md` – közös szabályok és a fájlok sémája (a te szakaszodat pontosan kövesd).
- `/home/claude/tort/src/data/tematika.json` – témakörök, követelménypontok, LECKÉK (azonosítók – csak ezeket használd), lexika, vizsgaleírás.
- Hivatalos anyagok: `/home/claude/tort/pdf/` (kovetelmeny_2024.pdf, k_tort_<24maj|24okt|25maj|25okt|26maj|26okt>_fl.pdf és _ut.pdf). Szöveg: `pdftotext -layout <pdf> -`.
- `/home/claude/tort/src/data/feladatok-index.json` – a 96 hivatalos feladat listája (id, sorszám, oldalak, `kereso` = kinyert szöveg), hogy hivatkozhass rájuk.

Tényellenőrzés (szigorú):
- Évszám, név, esemény, törvény, szám csak hivatalos anyagból vagy WebSearch/WebFetch-csel ellenőrzött hiteles forrásból. A `forrasok`/`forras` mezőbe írd, honnan (pl. `kovetelmeny`, `K2612 ut 6. o.`, URL).
- Hatékonyan ellenőrizz: egy szócikk (pl. hu.wikipedia.org) több adatot is igazol; a kereséseket párhuzamosan indítsd.
- Amit nem tudtál ellenőrizni: ne írd bele, vagy vedd fel az `ellenorizetlen` tömbbe. Inkább kevesebb, de biztos adat.
- Kereskedelmi felkészítő oldalak (pl. tételgyűjtemények, magántanári oldalak, felkészítő cégek) szövegét/összefoglalóit ne használd és ne fogalmazd át szorosan; saját magyarázatot írj.
- Forrásszövegből csak közkincs vagy max. 15 szavas, hivatkozott idézet.

Technika:
- Csak a saját kimeneti fájlodat/fájljaidat írd. Ideiglenes fájl: `/tmp/<neved>/`.
- A végén Python-szkripttel ellenőrizd: érvényes JSON, a séma kötelező mezői megvannak, minden hivatkozott lecke-id létezik a tematika.json-ban, évszámok formátuma (Kr. e. 490; 1848–1849 nagykötőjellel).
- Ha elkészültél, futtasd: `python3 /home/claude/tort/scripts/validate.py 2>&1 | grep -i "<a te fájlod neve vagy lecke-id-id>"` és javítsd a rád vonatkozó hibákat (más ügynökök fájljai még hiányozhatnak – az nem a te hibád).
- Válaszodban röviden: mit írtál (darabszámok), milyen forrásokat használtál, mit NEM tudtál ellenőrizni (lista).

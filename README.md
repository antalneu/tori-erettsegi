# Töri érettségi – középszint

Tanulóoldal a középszintű történelem érettségihez: egyetlen, internet nélkül is működő HTML-oldal.

Élő változat (közös oldal a magyarral és az emelt matekkal): https://antalneu.github.io/magyar-erettsegi-kozepszint/tori/

- 44 lecke a követelmény minden pontjához (7 lépéses felépítés, mini-kvízek, ok–okozati láncok, 87 saját vázlatábra)
- „Ma” oldal napi tervvel, sorozattal, heti céllal és tanulási tervvel; az Ismétlés a közös oldalon témakörönként hivatalos feladatokat gyűjt PDF-be (a régi `#/gyakorlas/kartyak` cím átirányító oldal, a `leitner` kulcs megőrzött, de nem használt)
- a 2020 és 2026 közötti 14 hivatalos írásbeli feladatsor 215 feladata (eredeti feladatlapok és útmutatók; a 2020–2023-as sorokból kivettük azt a 9 feladatot, amelynek témája 2024 óta nem középszintű követelmény), leckékhez és témakörökhöz rendelve; mindegyikhez saját szavas kidolgozott megoldással (a hivatalos útmutató alapján, oldalszámos hivatkozással; a 2020–2023-as soroknál a 2024 előtti pontozás szerint). A feladatlista téma (lecke) szerint is csoportosítható.
- 180 perces próbaérettségi, esszéíró szószámlálóval, 14 mintaesszé, szóbeli tételvázlatok 15 perces gyakorlóval
- 17 saját rajzolású térkép (alap: Natural Earth, közkincs), idővonal, fogalomtár, személyek, keresés

## Felépítés

| Mappa / fájl | Tartalom |
| --- | --- |
| `src/index.html`, `src/app.js`, `src/styles.css` | az oldal sablonja, kódja és stílusa (keretrendszer nélkül) |
| `src/shared/` | a három tantárgy közös kódjának (`ers-core.js` + `.css`, `window.ERS`) **pontos másolata**; a forrás a magyar tároló `shared/` mappája, itt nem szerkesztendő |
| `src/data/` | leckék, kvízek, ábrák, fogalomtár, idővonal, feladatok és megoldások (JSON) |
| `src/maps/` | a térképek SVG-ben |
| `src/img/feladat/` | a hivatalos feladatlapok feladatonkénti kivágásai |
| `src/fonts/` | Geist (felület és olvasószöveg), Geist Mono, Literata (forrásszövegek) – SIL Open Font License |
| `pdf/` | a hivatalos feladatlapok és javítási-értékelési útmutatók (Oktatási Hivatal) |
| `scripts/build.py` | összeállítja az oldalt: `dist/site/` (az adat tartalomhash-es darabokban: `data/<darab>.<hash>.json`, betűk és képek külön fájlban) és `dist/offline/` (egyetlen fájl) |
| `scripts/validate.py` | adatellenőrzés (lefedettség, évszámok, pontszámok, sémák) |
| `scripts/smoke.py` | böngészős tesztek 320/390/1280 px-en, világos és sötét módban |
| `scripts/maps/` | térképrajzoló (Natural Earth + térképenkénti tartalom) |
| `TERKEP-PROMPT.md` | prompt a térképek újratervezéséhez a közös arculatra |

## A lecke szerkezete (letisztítva)

A megértés-szakasz fejezetei: **A lényeg** → Idővonal → **Okok és következmények** → Ábrákon → Térképen → Összefüggések → **Szereplők és fogalmak**.

- **A lényeg** a régi Bevezetés és „A korszak részletesen” egyben. Felülről lefelé: a korszak szövege (`jellemzes`, a kulcsmondatok kiemelve), a tanári tipp (a feltöltött tanári anyagból), „Ezt kell tudni” (évszámok, személyek, fogalmak; a nevek és a fogalmak a Szereplők és fogalmak fejezetre ugranak), helyszínek, „Így kérdezik az érettségin”, a Sárgakönyv-részletek „Bővebben” alatt összecsukva, végül összecsukva az előzmények és a kerettanterv. A `bevezeto.szoveg` nem jelenik meg, mert ugyanazt mondja, mint a jellemzés; a fejléc kiemelt mondata a `bevezeto.lenyeg`.
- **Okok és következmények** egyszer, egyetlen ábrán (`lxCause`): számozott okok egy gerincvonalon, mindegyik mellett „mi lett belőle”, alatta narancs csomópont, majd a hosszabb távú következmények. Ahol a mondat természetesen tagolódik (első tagmondat 100 karakteren belül), a fő gondolat félkövér, a magyarázat halványabb; az egytagú mondat sima szöveg marad. Az ábra fehér kártyán van, a következmények keretes, bal oldali sávos dobozokban. Ez a lecke egyetlen markáns eleme; a régi rövidített áttekintő ábra és a külön lista megszűnt.
- **Szereplők és fogalmak** egy fejezetben (két alcím).
- **Haladás:** a régi fejezetazonosítók (`korszak`, `reszletek` → `attekintes`; `szereplok` → `fogalmak`) a régi linkekben és a mentett pipákban is az új fejezetre mutatnak (`LX_ALIAS`, `lxSeen`).
- **Ábrák** (`abraBody`/`abrakHTML`): egységes kártya (fejléc a fajta jelével, törzs, szürke lábléc a magyarázattal, „Gondold végig” kérdéssel és forrással). A szerkezeti ábra valódi fa: szintenként dobozok, gyűjtővonal és szárak, a kapcsolat felirata a nyíl közepén (le/fel/mindkét irány), a csúcs kitöltve; mobilon a 3–4 dobozos szint egy szaggatott keretben egymás alá kerül. A folyamatábra idősáv (évszám | számozott csomópont | lépés), az utolsó csomópont kitöltve. Az összevetés oszloponként saját színnel (validált, színtévesztő-biztos sor: kék, narancs, zöld; a szín mellett mindig ott az oszlop neve), mobilon két oszlop egymás mellett marad, háromnál a cellák egymás alá kerülnek az oszlop nevével. Az adatábra egyszínű vékony sávok a nullától, az érték a sáv végén. A piramis lépcsős trapézokból áll. A címek nem válnak el.
- A `smoke.py` mind a 44 leckén ellenőrzi, hogy nincs külön Bevezetés/korszak/Szereplők fejezet, az ok–okozat pontosan egyszer szerepel, és a régi azonosítók átirányítanak.

## Sárgakönyv-kiegészítések

43 lecke kapott alcímes részleteket (kb. 360 pont; ma „A lényeg” fejezetben, „Bővebben” alatt összecsukva olvashatók): a feltöltött Sárgakönyv összefoglalóval összevetve azok a tények, amelyek a leckékből hiányoztak, saját megfogalmazásban, ellenőrizve. A Sárgakönyv észlelt hibái nem kerültek át (pl. Horvátország megszerzése 1091, nem 1081; Buda visszafoglalása 1849. május 21., nem 29.; jóvátétel 132 milliárd, nem millió aranymárka). A holokauszt-lecke már mindent tartalmazott.

## Használat

```bash
python3 scripts/build.py      # dist/site/index.html és dist/offline/tori-erettsegi-offline.html
python3 scripts/validate.py   # 0 hiba legyen
python3 scripts/smoke.py      # Playwright + Chrome kell hozzá
```

A térképek újrarajzolásához (`python3 scripts/maps/specs.py [térkép-id]`) a `shapely` és `pyproj` csomag,
valamint a Natural Earth GeoJSON-fájljai kellenek a `/home/claude/ne` mappában
(forrás: https://github.com/nvkelso/natural-earth-vector, `geojson/` mappa).

## Közös modul

A leckék fejezetenként jelennek meg („Kész, következő” gomb, „Teljes lecke egyben” kapcsoló), a hivatalos feladatoknál lépcsőzetes segítség van (feladatértelmezés → első támpont → részlépések → teljes megoldás), a Fogalomtár, a Személyek és a Követelmények kereshető, szűrhető, összecsukható. Ezek, a mentőfájl és az eligazítás a közös `ERS` modulból jönnek. A kártyás ismétlés megszűnt; a régi `tortkozep.v1.leitner` adat a mentésben megmarad, de a felület nem használja. A közös kulcsok leírása a magyar tároló `SCHEMA.md` 14. pontjában van.

## Közös oldal

A magyar és az emelt matek tanulóoldallal közös, egy címen elérhető változatot a magyar tároló `scripts/build-combined.mjs` szkriptje állítja össze ennek a tárolónak a `dist/site` mappájából. Ilyenkor a tantárgyváltó, a menü „Másik tantárgy” sorai és a lábléc ugyanazon a címen a magyar és a matek oldalra visznek; a listát a build a `window.__SITE__.subjects` objektumban adja át. A közös változatban az Ismétlés oldalról a három tárgy közös Ismétlésére (`../ismetles.html`) is el lehet jutni, ahol a kártyák keverve jönnek, és hivatalos feladatokból PDF-feladatsor is összeállítható. A közös változat telepíthető app is (ikon a kezdőképernyőn, internet nélkül is működik); ennek fájljait (manifest, service worker) szintén a magyar tároló építi.

A Szóbeli oldal tetején a **gyengeségtérkép** színes rácsban mutatja a 20 tételt. A szín az önértékelésből, a felelet-gyakorlóból, a tételhúzás-szimulátorból és a kapcsolódó leckék visszakérdezéseiből számolódik; részletek a `SCHEMA.md` 6. pontjában.

## Források és jogok

- A hivatalos feladatlapok és útmutatók az Oktatási Hivatal nyilvános dokumentumai, változatlan formában, hivatkozással.
- A tananyag, a megoldások, az ábrák és a térképek saját munka. A tényeket az OH történelem-tankönyveivel és nyilvános forrásokkal vetettük össze; a nem ellenőrizhető állítások listája a leckefájlok `ellenorizetlen` mezőjében van.
- Térképalap: Natural Earth (közkincs). A történelmi határok közelítők.

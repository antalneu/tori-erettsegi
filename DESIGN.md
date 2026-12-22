# Tervezési rendszer – érettségi (9. változat, „Együtt”)

A 8. változatot („Margó”) váltja. A diák 2026. december 22-én választotta: a „Film” (nagy képek, sötét) és a „Csend” (világos, nyugodt) irány közös változata. A Margót azért vetette el, mert sablonosnak és a régi oldalhoz túl hasonlónak látta; asztali gépen se legyen nagyítottnak érezhető, és könnyen lehessen belőle tanulni.

**Az egy szabály:** *a sötét részen döntesz vagy feladatot kapsz, a világos részen olvasol.* Ebből következik minden oldal felépítése. Sötét témában a világos rész is sötét (`#10171a`), a döntési sáv ennél is mélyebb (`#070b0d`), így a különbség megmarad.

**Világ:** festmények, metszetek és korabeli fotók a tananyagból: a segesvári csata, a Képes krónika, Dürer, Hokuszai, a Fortepan. A kép viszi a színt és a hangulatot, a felület csendes.

**Jel:** a szövegkiemelős sárga (`--hilite`) és a sárga jelzés ott, ahol tartasz (`--now`).

**Jellem:** higgadt, tágas, pontos.

## Felületek

| Felület | Felépítés |
|---|---|
| Kezdőoldal (portál) | teljes szélességű kép a folytatással, alatta a három tárgy képes csempéje, közös terv, telepítés és mentés |
| Ma | kép és a következő lecke → világos: „Ma három dolog vár” és mellette „Itt tartasz” → sötét: „Mit nézel át később?” |
| Tananyag | balra ragadós kép a nyitott témakörrel, jobbra lenyíló témakörök a leckékkel |
| Gyakorlás | sötét: „Mennyi időd van gyakorolni?” → világos: három képes csempe és sorok |
| Haladás | világos: „12 lecke kész a 47-ből”, leckénként egy szakaszból álló csíkok → sötét: „Ezt érdemes átnézni” → világos: a többi |
| Lecke | képes fej → balra a hat rész listája, jobbra az olvasószöveg, széles képernyőn oldaljegyzettel |
| Témakör | képes fej (`he`), alatta világos listák |
| Érettségi feladatok, próbák, szóbeli tételek | kettéosztva (`ls`): keskeny sötét rész balra (cím, mi ez, fő gomb), világos lista jobbra |
| Egy érettségi feladat | kettéosztva (`ts`): széles sötét rész a feladatlappal, világos rész a megoldással |
| Kézikönyv, keresés, beállítások, terv, vizsga, idővonal, kvíz, futó próba | világos olvasóoldal |

## Tokenek

Egy helyen élnek: `shared/ers-core.css`. Az alkalmazások nem definiálnak saját színt, betűméretet vagy árnyékot. A régi tokennevek (`--card`, `--accent`, `--muted` …) ezekre mutatnak, és a `.eg-dk`, `.eg-lt` sávokban újra kiértékelődnek; új kódban a lenti neveket írd.

### Színek

| Token | Szerep | Világos | Sötét |
|---|---|---|---|
| `--bg` | a lap | `#f4f7f7` | `#10171a`, döntési sávban és fejlécben `#070b0d` |
| `--raised` | panel, oldaljegyzet, vers, ábra | `#ffffff` | `#1a2327` |
| `--fill`, `--fill-2` | kitöltés, ráhúzás | `#e6edee`, `#d8e2e4` | `#222e33`, `#2f3d43` |
| `--ink`, `--ink-2`, `--ink-3` | szöveg, másodlagos, halvány | `#12282c`, `#3c5358`, `#4a6064` | `#eef2f2`, `#c5cecf`, `#a9b5b6` |
| `--line`, `--line-2` | elválasztó, gomb- és mezőkeret | 13 %, 45 % tinta | 15 %, 44 % |
| `--acc` | link, évszám, kijelölés, fókusz | `#0f6470` | `#e9c84a` |
| `--done`, `--now`, `--rest` | kész, itt tartasz, hátravan | `#0f6470`, `#e0a800`, halvány tinta | `#a9d6dc`, `#e0a800`, halvány |
| `--hilite`, `--hilite-ink` | szövegkiemelő | `#ffe48f`, `#12282c` | `#5b4a10`, `#ffffff` |
| `--ok`, `--bad`, `--warn` (`-soft`) | visszajelzés, mindig szóval vagy ikonnal együtt | | |

Tárgyankénti szín nincs: a tárgyat a képe különbözteti meg. A fő gomb világos részen tintaszínű, sötét részen fehér. Színátmenet csak képen van, a felirat olvashatóságáért.

### Betűk

- **Jost** 400 a címeknek (`--disp`), **Barlow** 400, 500, 600 minden másnak (`--sans`), **KaTeX** a képleteknek. Mindkettő az oldallal együtt töltődik (`assets/fonts/`, SIL OFL 1.1).
- **Méretek:** `--t-s` 15, `--t-b` 18, `--t-m` 24, `--t-l` 32, `--t-xl` 36–52 px. 12 px csak az alsó sáv felirata. Egy oldalon legfeljebb hat méret, a lecke szövegében négy. A `check-shared` teszt ellenőrzi.
- Nagybetűs, ritkított címke és szemöldökcím nincs. Mondatkezdő nagybetű a címekben is.
- Szövegsor legfeljebb 44em. Címeken `text-wrap: balance`.
- **Magyar tipográfia:** „…” és »…«, gondolatjel, tizedesvessző, nem törő szóköz a szám és a mértékegység között, tegezés.
- Az adatokat vessző választja el („1492–1815, 7 lecke, 40 érettségi feladat”), nem középpont. A képletek szorzójele természetesen marad.

### Tér, sarok, mozgás

- Legnagyobb szélesség 1240 px, balra zárva; oldalmargó `--g` (18 px telefonon). Sávok belső tere 68 px, telefonon 34 px.
- A kép sarka szögletes, a gombé kerek (99 px), panelé, mezőé és ábráé 10 px. Árnyék csak a felugró elemeken.
- A listákat hajszálvonal (`--line`) tagolja; kártyarács nincs.
- Mozgás: `cubic-bezier(.2,.7,.2,1)`, 150 ms; csempe ráhúzásakor a kép 2,5 %-ot nő. Görgetésre előtűnő elem és oldalváltó animáció nincs. `prefers-reduced-motion` alatt semmi nem mozog.

## Keret

- **Fejléc:** mindig sötét, 64 px (telefonon 56); képes fej fölött átlátszó, görgetéskor kap hátteret. Szóvédjegy, tárgyváltó, a négy fő menüpont (Ma, Tananyag, Gyakorlás, Haladás), keresés, beállítások. Telefonon a négy menüpont az alsó sávban van; összesen legfeljebb 8 navigációs vezérlő.
- A tárgyváltó ugyanarra az oldalra visz a másik tárgyban, ha van megfelelője.
- **Lábléc:** a képek forrása, a feladatlapok forrása, hol van a haladás.

## Lecke

Hat rész, mindig ebben a sorrendben, ami nincs, kimarad: Lényeg, Tananyag, Így csináld, Ellenőrizd magad, Érettségi feladatok, Kapcsolódik.

- **Váltás a részek között:** asztalon bal oldali ragadós lista, telefonon görgethető fülsor a kép alatt; az aktuális rész mindig ki van jelölve és látszik. Mellette előző és következő nyíl, számláló („2 / 6”).
- **Egy oldalon / Részenként:** kapcsoló az egész lecke egyben olvasásához. A választás megmarad.
- **Világos / sötét** a lecke eszközsorában is váltható. Telefonon az eszközsor a fő menü helyén, alul van.
- **Kiemelések:** kulcsmondat sárga alap, évszám `--acc` színű, név félkövér, fogalom aláhúzott. Külön ki-be kapcsolhatók; az „Átfutás” a többi szöveget elhalványítja.
- **Oldaljegyzet** (`.mg`): amit fejből kell tudni, vagy ahogy az érettségin kérdezik. 1200 px fölött a szöveg jobb oldalán, alatta a rész végén. Soha nincs benne olyan, ami nélkül a szöveg nem érthető.
- A lecke végén egy fő gomb: „Kész, tovább: …”. Az „Ellenőrizd magad” attól nem lesz kész, hogy átgörgeted.

## Közös oldalelemek

Az oldalak az `ERS.view` függvényeiből épülnek (`shared/ers-core.js`), a stílusuk `.eg-*`.

| Függvény | Mit ad |
|---|---|
| `hero`, `band`, `bt` | képes fej, sötét vagy világos sáv, gomb |
| `tiles`, `rows`, `stats` | képes csempék (telefonon a négyes csoport keskeny sor), hajszálvonalas sorok, név–érték lista csíkkal |
| `topics` | ragadós kép és lenyíló témakörök |
| `time` | időválasztó a Gyakorlás tetején |
| `prog`, `segs` | leckénként egy szakaszból álló haladáscsík |
| `wrap` | egy kész oldal kettéosztása sötét és világos részre (`ls`, `ts`, `he`) |
| `pic`, `credits` | kép két méretben, és a lap alján a képek forrása |

## Képek

Minden leckének saját képe van, a fájl neve a lecke azonosítója (`shared/img/<lecke>-800.webp` és `-1600.webp`). A témakörök és a csempék ezek közül választanak egyet.

- Tartalom: a lecke szerzője, korszaka, helyszíne vagy tárgya. Elvontabb témánál (nyelvtan, matek) hangulatban illő festmény vagy épület. A kép legyen önmagában is szép: szobor hátulról, poros műszer, gyenge fotó nem kerül be. Generált kép és 3D-tárgy nincs.
- Jog: csak közkincs vagy szabad licenc, a forrás a `shared/img/FORRASOK.md` táblában. Minden használt kép forrása kiíródik a lap alján, a licenc linkkel.
- Adat: `shared/img/kepek.json`, soronként forrásszöveg, a kivágás helye (`object-position`), és álló képnél `1`. A build megáll, ha egy leckének nincs képe.
- Fekvő kép kitölti a fejlécet. Álló kép (portré, torony, magas festmény) a jobb szélen ül, a szélesség 40%-án, hogy az arc ne vágódjon le; telefonon a szélesség 78%-án.
- A nagyobb méret csak igény szerint töltődik; internet nélkül a kisebb jelenik meg.
- A sötétítés a legvilágosabb képen is ≥ 4,5:1 kontrasztot ad a címnek, a leírásnak és a menünek. Az axe kép fölött nem mér, ezt külön kell ellenőrizni.
- Új képnél nézd meg a feliratot és a kivágást 390 és 1280 px-en is.

## Ikon

Az `É` három fehér sávja a három tantárgy, az ékezete a sárga kiemelővonás (`assets/icons/icon.svg`, a PNG-k ebből készülnek). Ugyanez a rajz van beágyazva lapikonként a három tárgy oldalába; ha változik, mindenhol cseréld.

## Szabályok

- Kontraszt ≥ 4,5:1 (szöveg), ≥ 3:1 (vonal, ikon); érintési célpont ≥ 44 px; látható fókusz; nincs vízszintes görgetés (a lecke fülsora és a széles táblázat kivétel). Az axe 0 hibát jelez 390 px sötétben és 1280 px világosban.
- A tárgyak Ma oldala telefonon legfeljebb 2,5 képernyő.
- Egy leckében minden tény egyszer szerepel. Kötelező anyag nem kerülhet csak lenyíló részbe.
- Nincs emoji, dekoratív ikon, ragyogás, jelvény, nyíl a gombon.
- A szöveg rövid, konkrét, tegező; a számok mellé kerül, mihez képest értendők.
- Sajátunkat nem nevezzük „hivatalosnak”; a szó csak az Oktatási Hivatal anyagaira áll.

# Prompt: a 17 történelmi térkép újratervezése az érettségi-platform arculatára

> Másold be ezt az egész szöveget annak a beszélgetésnek az elejére, amelyben a `tori-erettsegi` tároló megvan. A feladat csak a térképek **kinézete**: a történelmi tartalom, a feliratok szövege, az azonosítók és a funkciók maradnak.

---

## 1. A feladat

A töri tanulóoldal 17 saját rajzolású térképe (`src/maps/*.svg`, leírásuk: `src/data/terkepek.json`) tartalmilag rendben van, de vizuálisan egy korábbi, általános „atlasz” stílust követ: tompa vörösbarna–türkiz–okker–lila–zöld foltok, kemény fekete feliratok, egységes szürke háttér. Az oldal többi része közben átkerült a közös **érettségi-arculatra** (Truffle-ihletésű, letisztult). A térképek most kilógnak belőle.

**Cél:** a térképek legyenek az oldal szerves részei – ugyanaz a szín-, betű-, vonal- és felületi nyelv, mint a leckéken, kártyákon és ábrákon –, és közben **jobban olvashatók** legyenek: világos hierarchia, kevesebb vizuális zaj, színtévesztőknek is érthető jelölés, telefonon is.

Kinek szól: 17–18 éves diákoknak, akik a térképet tanulás közben (leckében), gyakorláskor (térképes feladat) és a vizsga előtt ismétlésként nézik, gyakran telefonon. Az érettségin a történelmi atlasz használható – a mi térképünk a megértést és a felismerést segíti, nem helyettesíti az atlaszt.

## 2. Az oldal arculata, amelyhez illeszkedni kell

Nézd meg a futó oldalt, mielőtt bármit rajzolsz: `python3 scripts/build.py`, majd nyisd meg a `dist/site/index.html`-t (pl. Playwrighttal), világos és sötét módban, 1280 és 390 px szélesen. Különösen: kezdőlap, egy lecke „Térképen” fejezete, `#/terkepek`, `#/terkepek/trianon`, `#/gyakorlas/terkep`.

Az arculat lényege (a tokenek a `src/styles.css` végén, a `/* UI-SUBJ-BEGIN */`, `/* UI-BEGIN */` és a `--p-*` palettablokkban vannak):

- **Felületek:** törtfehér oldal (`--bg: #f9fafb`), fehér kártyák 1 px-es, nagyon halvány szegéllyel (`--u-line`, fekete 8%), árnyék alig. A töri tantárgyi árnyalata a **ködös acélkék**: a kiemelt panelek mögötti színmező `radial-gradient(… #eaf1f3 → #cadbe2 → #92b4c5)`.
- **Paletta (jelentéses színek, nem dekoráció):** tinta `#262420`, narancs márkapont `#fc4c02` (csak a „most / ez a fontos” jelzésére), krém `#f2ebe2`, homok `#e8dccb` / dió `#5b4136`, köd `#e9ebed`, acél `#3e5a68` (lágy: `#e7eef1`), égkék `#2b6a7b` (lágy: `#e6f4f8`), mályva `#6d5776` (lágy: `#f1ecf4`), rózsa `#9b3b55` (lágy: `#faeff1`). Mindegyiknek van sötét módú párja ugyanott.
- **Betűk:** Geist (felület és feliratok), Geist Mono (évszámok, számok). Mindkettő be van ágyazva, offline is működik – új betűt ne hozz be.
- **Vonalak:** vékonyak és egyenletesek (1–1,5 px), lekerekített végű vonalak; a nyilak kicsik.
- **Lekerekítés:** kártyák 12–14 px, címkék 6–8 px, pirulák teljesen kerekek.
- **Sötét mód:** minden szín CSS-változóból jön, és mindháromféle beállításra működik (`[data-theme="dark"]`, a rendszer szerinti sötét mód és a világos).

## 3. Kötelező keretek (ezek nem változhatnak)

1. **Tartalom:** a térképek azonosítói, fájlnevei, címei, a feliratok szövege, a határok és útvonalak, a `jelmagyarazat`, a `figyelj` pontok és a `forras` maradnak. Ha egy felirat rossz helyen van vagy hibás, jelezd külön, de ne írd át csendben.
2. **Technika:** az SVG beágyazott (inline) marad, 800 egység széles `viewBox`-szal, szélesség nélkül. Szín **csak** CSS-változóból jöhet (`var(--map-…)`), az SVG-ben nem lehet beégetett hex szín. Új futásidejű függőség nem jöhet be.
3. **Osztálynevek:** a `src/styles.css` `.nmap .m-*` osztályait (`m-land`, `m-sea`, `m-riv`, `m-bord`, `m-reg.a…f`, `m-hatch`, `m-old`, `m-new`, `m-front`, `m-route`, `mk`, `m-pt`, `m-battle`, `m-star`, `m-lbl` + `country|big|region|sea|city|small|note|b|opt`) a JavaScript és a jelmagyarázat is használja. Átnevezni csak egységesen szabad, mindenhol (render.py, styles.css, app.js `legendSym()` és `fitMapLabels()`).
4. **Mobil feliratok:** keskeny kijelzőn az `app.js` `fitMapLabels()` felnagyítja a feliratokat, szétválasztja az ütközőket (az elforgatottakat valódi alakjukkal számolva). Ami így sem fér el, abból a `sea` és `opt` osztályú elmarad, a többi helyére számjelölő kerül, a név a térkép alatti listába. Az új stílus ezzel működjön együtt (a betűméretek az SVG-ben maradjanak `font-size` attribútumként, a `sea` / `opt` jelölés maradjon értelmes).
5. **Akadálymentesség:** a feliratok kontrasztja a saját hátterükkel (a glória/halo után) legalább 4,5 : 1. A területi színek egymástól és a szárazföldtől is jól váljanak el (legalább 3 : 1 a szomszédos kitöltések között, vagy minta). **Semmi ne csak színnel legyen megkülönböztetve:** a tartalmilag eltérő rétegekhez minta (sraffozás, pontozás), vonaltípus (folytonos, szaggatott, pontozott) vagy jel is tartozzon. A színtévesztés három fő típusára ellenőrizz (pl. szimulációval).
6. **Méret:** a 17 térkép együtt ne legyen számottevően nagyobb a mostaninál (a `dist/site/index.html` jelenleg kb. 4,4 MB). Ne legyenek beágyazott képek vagy domborzati raszterek.
7. **Újrarajzolás:** a térképeket a `scripts/maps/render.py` + `scripts/maps/specs.py` rajzolja Natural Earth alapból (`NE = /home/claude/ne`). Ha az alapadat nincs meg, ne generálj újra: szerkeszd az SVG-ket helyben, **és** vezesd át ugyanazt a `specs.py`-ba (`dx`, `dy`, `pos`, osztály), hogy egy későbbi újrarajzolás ne vigye el. A stílus nagy része úgyis CSS-ben van, nem az SVG-ben.

## 4. A tervezési irány: „Csendes atlaszlap”

Olyan legyen, mint egy jó, modern iskolai atlasz egy lapja, amelyet a platform tipográfusa tördelt: világos, levegős alap, kevés, de jelentéses szín, és egyetlen dolog, ami kiemelkedik – amit a lecke éppen tanít.

**Rétegek és színek (világos mód; a sötét párokat te határozd meg ugyanezzel a logikával):**

- **Tenger:** a töri acélkék színmezőjének legvilágosabb tónusa (`#e6eef1` körül), a part mentén alig érezhetően sötétebb sávval vagy finom radiális átmenettel (CSS-ből vagy SVG `defs` gradienssel – utóbbi is változóból vegye a színt).
- **Szárazföld:** meleg papír (`#f6f3ee` körül), hajszálvonalas partvonallal (`--map-coast`, kb. tinta 35%).
- **Folyók, tavak:** acélkék (`#7fa2b3` körül), 1 px, a nagy folyók 1,4 px. Folyónév dőlt, acélkék.
- **Mai/korabeli határok:** szaggatott hajszálvonal (szürke-barna, nem fekete).
- **Történelmi területek (`--map-a…e`):** a platform palettájából, lágy kitöltéssel (35–45% keverés a szárazfölddel) és a szín sötét változatával rajzolt 1 px-es körvonallal:
  - `a` → rózsa (`#9b3b55`; hódító, ellenséges, elcsatolt terület),
  - `b` → acél/égkék (`#3e5a68` / `#2b6a7b`; „mi” vagy a fő szereplő),
  - `c` → homok/okker (`#b58a3c` körül; harmadik fél, semleges),
  - `d` → mályva (`#6d5776`; szövetség, tömb),
  - `e` → olíva (`#6e7f3e` körül; további szereplő).
  A szerepeket térképenként a `jelmagyarazat` adja; ügyelj, hogy ugyanaz a szín ugyanazon a térképen ne jelentsen két dolgot. Ahol két réteg átfed (pl. megszállt + szövetséges), a második sraffozás legyen, ne harmadik kevert szín.
- **Kiemelés:** a narancs (`#fc4c02`) térképenként legfeljebb **egy** dolgot jelöljön: a lecke kulcseseményét (pl. a csata, a határvonal vagy az útvonal, amiről a lecke szól). Ha nincs ilyen egyértelmű elem, a narancs ne szerepeljen.
- **Útvonalak, frontok, nyilak:** 1,6–2 px, lekerekített végű vonal. Visszaút vagy tervezett mozgás szaggatott; a nyílhegy kicsi, nyitott vagy telt, de egységes minden térképen. A frontvonalak ne legyenek vastagabbak 2,4 px-nél.
- **Jelek:** főváros (gyűrű + pont), város (kis telt pont, papírszín körvonallal), csata (rózsaszínű ×, nem harsány piros), fontos állomás (kis csillag; a kulcsesemény narancs, a többi tinta vagy okker). Méretük képernyőn 6–9 px, minden térképen azonos.

**Feliratok (Geist, glóriával – `paint-order: stroke`, a glória a háttér színe):**

- **Országok, birodalmak:** csupa nagybetű, 600–700-as vastagság, 0,08 em betűköz, tinta 85%; a legnagyobb területé lehet 1–2 lépcsővel nagyobb.
- **Tájak, régiók:** dőlt, 500-as vastagság, tinta 70%.
- **Városok:** 500–600-as vastagság, tinta; a főváros 600–650.
- **Események** (csata, béke, évszámos állomás): a név Geist, az **évszám Geist Mono**, kisebb, tinta 70% (pl. „Mohács · 1526”). Ez egységesítse a mostani vegyes írásmódot (`Segesvár, 1849. júl. 31.`).
- **Vizek:** dőlt, acélkék, ritkított.
- **Betűméret-lépcső:** legfeljebb 5 fokozat; a legkisebb asztali nézetben is legalább 10 egység.

**Keret és környezet:**

- **Térképkártya:** a `.map-figure` és a `.mapfig` (lecke), a `#/terkepek/<id>` oldal és a bélyegképek (`.thumb`) a platform kártyastílusát kapják: 1 px-es halvány szegély (`--u-line`), 12–14 px lekerekítés, a kártyán belül a térkép, alatta a jelmagyarázat.
- **Jelmagyarázat** (`legendSym()` és `.legend`): kis, lekerekített (3 px) színminták vagy vonalminták, egy sorban szöveggel. A jelek pontosan olyanok legyenek, mint a térképen (ugyanaz a minta, szaggatás, vastagság). A cím (`.mf-t`) a platform kis címkéje: kisbetűs, ritkított, tompított szín.
- **Bélyegképek** (`#/terkepek` rács): ott a kis feliratok (`small`, `city`, `opt`) elmaradhatnak; a kártyán a térkép címe olvasható legyen.
- **„Mit figyelj meg?”** panel: illeszkedjen a lecke `lx-box` stílusához.
- **Számjelölők mobilon** (`.mnum`) és a térkép alatti számozott lista: a platform pirula/jelvény stílusa (tinta kör papírszínű számmal), a lista két oszlopban, ha elfér.

## 5. Munkamenet

1. **Felmérés:** készíts képet mind a 17 térképről (1280 és 390 px, világos és sötét mód), és írd le röviden, mi lóg ki az arculatból (szín, betű, vonal, zaj, olvashatóság).
2. **Két irány három mintán:** egy magyar regionális (pl. `trianon`), egy európai (pl. `ketpolusu-europa`) és egy világ- vagy tengeri térképen (pl. `foldrajzi-felfedezesek`) mutass két változatot (pl. „papír + acél” és „köd + homok”), mindkettőt világos és sötét módban. Indokold röviden, melyik miért jobb a tanuláshoz.
3. **Megvalósítás:** a választott irányt elsősorban **CSS-tokenekkel** (`--map-*` világos és sötét értékek) és a `.nmap .m-*` szabályokkal vidd végig. Az SVG-hez csak ott nyúlj, ahol a szerkezet megköveteli (pl. évszám külön `tspan`-ba Geist Monóval, sraffozás minta-definíció, egységes nyílhegy). Minden SVG-módosítást vezess át a `specs.py`-ba és a `render.py`-ba is.
4. **Jelmagyarázat és keret:** igazítsd a `legendSym()`-et és a `.legend`, `.map-figure`, `.mapfig`, `.thumb`, `.mnum`, `.map-nums` stílusát.
5. **Dokumentálás:** a `DESIGN.md`-be írd le a térképek stílusszabályait (tokenek, rétegek, betűlépcső, jelek), a `SCHEMA.md` 4. pontjába a változott SVG-szabályokat.

## 6. Ellenőrzés és átvételi feltételek

- **Feliratütközés:** asztali nézetben (1280 px) egyetlen felirat se fedjen másikat és ne lógjon ki a rajzból. 390 és 320 px-en a `fitMapLabels()` után se legyen látható átfedés (a forgatott feliratokat valódi alakjukkal mérd, ne tengelyirányú téglalappal). Térképenként sorold fel: hány felirat lett számjelölő, hány maradt el – ez ne nőjön számottevően a mostanihoz képest.
- **Kontraszt és színtévesztés:** minden felirat legalább 4,5 : 1 a glória után; a területi rétegek színtévesztés-szimulációban is megkülönböztethetők (minta vagy vonaltípus segít).
- **Sötét mód:** mindhárom beállításban (világos, sötét, rendszer szerinti) helyes, nincs „kiégett” vagy eltűnő réteg.
- **Tesztek:** `python3 scripts/validate.py` (0 hiba) és `python3 scripts/smoke.py` (0 hiba) lefut; a térképes gyakorló (`#/gyakorlas/terkep`) és a lecke „Térképen” fejezete működik.
- **Méret:** a `dist/site/index.html` legfeljebb néhány tíz KB-tal nagyobb.
- **Képek:** előtte–utána képsor mind a 17 térképről (1280 px világos + 390 px sötét).

## 7. Amit ne csinálj

- Ne legyen domborzat, árnyékolás, textúra, „régi pergamen” hatás, 3D vagy dekoratív keret.
- Ne legyen ötnél több kitöltőszín egy térképen; ne legyen harsány piros, zöld vagy kék.
- Ne változzanak a feliratok szövegei, a határok és az útvonalak.
- Ne kerüljön beégetett szín az SVG-be, és ne jöjjön be új betűtípus vagy könyvtár.

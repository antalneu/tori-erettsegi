# Tervezési rendszer – érettségi (7. változat, Truffle-ihletésű)

Elsődleges referencia: truffle.net/at. A tokenek a referencia valódi CSS-éből (Tailwind-témaváltozók) származnak; a márkát, a logót és a tartalmat nem vettük át. A magyar és a töri oldal ugyanazt a rendszert használja, csak a tantárgyi árnyalat különbözik.

## Színek
A paletta a fekete átlátszósági skálájára épül, fehér alapon (a fehérre számolt tömör értékekkel):

| Szerep | Truffle-token | Érték (világos) | Érték (sötét) |
|---|---|---|---|
| Háttér | `--color-bg` | `#ffffff` | `#000000` |
| Elsődleges szöveg | `--color-primary` | `#000000` | `#ffffff` |
| Másodlagos szöveg | `black-60` | `#666666` | `#999999` |
| Felület / szürke sáv | `grey-95`, `black-05` | `#f2f2f2` | `#1a1a1a` |
| Halvány felület | `black-03` | `#f7f7f7` | `#0d0d0d` |
| Hajszálvonal | `black-10` | `#e6e6e6` | `#262626` |
| Lista- és táblavonal | `black-30` | `#b3b3b3` | `#4d4d4d` |
| Elsődleges gomb | `black-80` → hover `black` | `#333333` → `#000000` | `#cccccc` → `#ffffff` |
| Másodlagos gomb | `black-07` → hover `black-15` | `#ededed` → `#d9d9d9` | `#202020` → `#404040` |
| Dokk (fejléc) | `button-bg-primary` | `rgba(0,0,0,.8)` + elmosás | `rgba(26,26,26,.86)` |

Tantárgyi árnyalat (csak felületen és apró jelzésen):
- **Irodalom**: krém felület `#f2ebe2` (Truffle `brand-cream`), narancs jel `#fc4c02` (Truffle `brand-orange`).
- **Történelem**: köd/acélkék felület `#e4ebef` (Truffle `brand-fog` és a halványkék termékpanel), palakék jel `#46708a`.

Visszajelzés-színek (helyes / hibás / figyelmeztetés) csak visszajelzésre.

## Betűk
- **Geist** (SIL OFL) – a Truffle ABC Diatype-jának legközelebbi szabad megfelelője; minden felületi és olvasószöveg, 400-as súly (kiemelés 500).
- **Literata** – kizárólag versek és irodalmi idézetek.
- Skála: oldalcím 28–36 px / 400 / −0,02em; szakaszcím 18 px (Truffle `body-1`); olvasószöveg 17 px / 1,65; törzs 16 px / 1,5; metaadat 13 px / 1,4 / +0,01em (Truffle `body-3`); gombcímke 12 px nagybetű, +0,07em (Truffle `button-label`).

## Elrendezés
- Margó 24 px, rácsköz 24 px, legnagyobb szélesség 1440 px; olvasóoszlop 680 px (Truffle `container-text`), általános oldalak 880 px.
- **Címke | tartalom szakasz** (`.split`): bal oldalt 18 px-es cím és rövid leírás, jobb oldalt hajszálvonalas sorok vagy specifikáció-lista – mint a Truffle „Tech specs” és „FAQ” részei. Váltakozó szürke sáv (`.band`).
- **Bevezető** (`.intro`): középre zárt, kis cím, tantárgyválasztó szegmentált kapcsoló.
- **Színpad** (`.stage`): halvány tantárgyi árnyalatú panel, benne a „folytasd” kártya lépés-pöttyökkel.
- Sarkok: gomb 4 px, panel 8–12 px, kapcsoló kerek.

## Komponensek
Dokk-fejléc (`.capsule`), teljes képernyős fehér menü, világos áttetsző alsó sáv szegmentált aktív elemmel, `.btn` (elsődleges / másodlagos / ghost), `.rows` / `.row`, `.spec`, `.faq`, `.chapter` (fejezet címke-oszloppal), `.dots`, `.switch`, `.progress` (2 px).

## Tanulási rendszer (leckeoldal, mindkét tantárgy)
Egy platform, két szakosodott tanulási élmény. A váz közös, a fejezetek tartalma tantárgyanként eltér.

**Közös váz.** Egy lecke egyetlen oldal, három szakaszban:
- **I. Megértés:** bevezetés, a tantárgyi fejezetek, fogalmak.
- **II. Alkalmazás:** módszer, kidolgozott példák, gyakori hibák.
- **III. Ismétlés:** összefoglalás (kulcsgondolatok), felidézés (aktív ismétlés kártyákkal), önellenőrzés.

Minden fejezet felépítése: sorszám, cím, egymondatos cél (`.lxc-h`), tartalom, a végén az ahhoz a lépéshez tartozó „Ellenőrizd magad” kérdések. A fejezettérkép (`.lx-map`) asztali nézetben bal oldalon áll, mobilon a fejléc alatt kinyitható sáv; a fejezet végére érve pipa kerül mellé. A fejlécben a haladássáv mutatja, hány fejezet van kész.

**Irodalom.**
- **Fejezetek:** kor és irányzat (korszakjelölő, kontextus) → szerző (szerzői adatlap, életút-idősáv és időrendi lista; több szerzőnél élettartam-sáv) → művek (művenként keletkezés, műfaj, téma, szerkezet és kompozíció, értelmezési kulcsok; összesítő cím–műfaj–év táblázat) → a művek szövege → témák és motívumok → értelmezés (vezérszavas szempontkártyák, memoriter-idézetek) → fogalmak és eszközök.
- **Alkalmazás és ismétlés:** elemzés lépésről lépésre, kapcsolódások és összevetés.
- **Nem irodalmi leckék:** nyelvtan és szövegalkotás ugyanezt a vázat kapja, tantárgyi fejezetek nélkül.

**Történelem.**
- **Fejezetek:** idővonal (korszakjelölő, arányos idősáv, időrendi lista, kulcsévszám kiemelve) → a korszak röviden → okok és következmények (ok → következmény lánc, hosszú távú következmények) → ábrákon (szerkezet, folyamat, összevetés) → térkép és atlasz → magyar és egyetemes összefüggések → szereplők → fogalmak.

**Haladás.**
- **Mentett lépések:** a 7 mentett lépés (0–6) változatlan. Egy lépés akkor teljesül, ha a hozzá tartozó utolsó fejezet végére értél.
- **Lecke kész:** irodalomban a „Kész” állapotgombbal, történelemben a „Lecke kész” gombbal.
- **Fejezetenkénti haladás:** irodalomban `mner1:learn` → `ch`, történelemben `tortkozep.v1.lessons` → `ch`.
- **Régi linkek:** a régi lépéslinkek (`#/tananyag/<lecke>/<lépés>`) a megfelelő fejezetre ugranak.

**Közös CSS.** A `/* LX-BEGIN */` … `/* LX-END */` blokk a két `styles.css`-ben betűre azonos. Előtte egy-egy sor `--lx-*` álnév köti az oldal saját tokenjeihez.

Komponensek:
- **Szerkezet:** `.lx-phase`, `.lxc`, `.lx-take`, `.lx-recall`/`.lx-rc`.
- **Idő:** `.lx-tl`, `.lx-axis`, `.lx-era`, `.lx-life`.
- **Kapcsolatok:** `.lx-flow`, `.lx-long`, `.lx-cmp`.
- **Szereplők és művek:** `.lx-people`, `.lx-works`/`.lx-work`, `.lx-wt`, `.lx-themes`.
- **Szövegszerkezet:** `.lx-leads`, `.lx-steps`, `.lx-defs`, `.lx-box`, `.lx-end`.

## Paletta (Truffle márka- és termékszínek)
A truffle.net/at stíluslapjának márkaszínei: krém `#f2ebe2`, köd `#e9ebed`, narancs `#fc4c02`, meleg fekete `#262420`. A termékfotók tónusai: homok, dió, mályva, acél, égkék és rózsa. Minden szín jelentést hordoz, mindkét tantárgyban ugyanazt (a `--p-*` tokenek a közös LX-blokkban vannak, világos és sötét változattal):
- **narancs:** érettségin ez kell, kulcsévszám, haladássáv, aktuális fejezet;
- **homok, dió:** jegyezd meg, okok, elemzési vázlat, szereplők csomópontjai;
- **mályva:** felidézés, önellenőrzés, idézet, gyakorlás;
- **égkék:** tipp;
- **rózsa:** gyakori hiba, valamint szerelem a kapcsolati ábrán;
- **acél:** következmény, kapcsolódás, szerkezeti lépések;
- **meleg fekete:** elsődleges gomb, kiemelt korszak, a főhős csomópontja.

## Felületi réteg (UI) – Truffle-alapú finomítás
Forrás: a truffle.net/at oldal böngészőben megnyitva, a stíluslapjából kiolvasott tokenekkel. Másodlagos minták: Linear (halványuló menü, éles 1 px keret), Fey (törtfehér oldal), Onepond (hajszálvonalas pirulagombok).

**Központi tokenek** (a `/* UI-BEGIN */` … `/* UI-END */` blokk betűre azonos a két `styles.css`-ben):
- **Gombok:** `--btn` (fekete 84% → 100%), `--btn2` (fekete 6% → 11%), `--ghost-hover`. Átlátszóságra épülnek, ezért színes háttéren is jók.
- **Vonalak és kitöltések:** `--u-line*`, `--u-fill-1…3`.
- **Árnyékok:** `--u-shadow-1`, `--u-shadow-2`, `--u-shadow-pop`.
- **Mozgás:** `--u-ease-in` (be: 250 ms, cubic-bezier(.16,1,.3,1)), `--u-ease-out` (ki: 300 ms, cubic-bezier(.22,1,.36,1)).
- **Sötét mód:** mindegyik tokennek van saját értéke.

A `/* UI-SUBJ-BEGIN */` sor adja a tantárgyi árnyalatot:
- **Oldalháttér:** törtfehér.
- **Derengés a lap tetején:** `--u-page-glow`.
- **Színmező a kiemelt panel mögött:** `--u-field`, irodalomban barack-rózsa, történelemben ködös acélkék.
- **A sötét sáv derengése:** `--u-band-glow`.

**Hátterek.** A Haladás blokk (`.band`) sötét szakasz, amelyben a szín-tokenek helyben vannak újradefiniálva. A „vizsga” blokk (`.band.tint`) tantárgyi színmezőt kap.

**Komponensek.**
- **Gombok:** egységes 8 px sarok, finom árnyék az elsődleges gombon, hajszálvonalas szellemgomb, lenyomáskor 0,97-es kicsinyítés.
- **Fenti sáv:** az aktív pont narancs pötty és kitöltött pirula; rámutatáskor a többi menüpont elhalványul; az ikongombokon súgócímke jelenik meg.
- **Alsó menü:** az aktív elem fehér pirulát és narancs ikont kap.
- **Kártyák:** fehérek, hajszálvonallal, rámutatáskor 2 px-et emelkednek.
- **Listasorok:** rámutatáskor kitöltés áttűnik be, a nyíl elmozdul.
- **Haladássáv:** 3 px, narancs, növekvő animációval.
- **Mezők:** rámutatáskor sötétedő keret, fókuszkor gyűrű.
- **Lenyílók:** csak nyitáskor animálnak, a tartalom azonnal fókuszálható.
- **Felugró elemek:** a párbeszédablak elmosott háttérrel és felugró animációval jelenik meg; az értesítés és a fogalom-magyarázat sötét, Truffle-szerű panel.

**Akadálymentesség.**
- **Fókusz:** jól látható fókuszkeret mindenhol.
- **Kontraszt:** az ellenőrzött tokenek hexa értékek maradtak.
- **Mozgáscsökkentés:** a `prefers-reduced-motion` minden animációt és áttűnést kikapcsol.

**Közös téma.** A világos/sötét/rendszer szerinti beállítás a két tantárgyban és a közös kezdőoldalon közös: a választás az `erettsegi:theme` kulcsba is bekerül, és a másik tantárgy betöltéskor ezt veszi át (a saját beállítását is frissítve). Külön, egymástól független oldalként futtatva is működik, ott egyszerűen nincs mit átvenni.

## Térképek – „Csendes atlaszlap”
A 17 vázlattérkép az oldal arculatát követi: papírszínű szárazföld, hűvös, halvány tenger, tompított tárgyszínek és **térképenként legfeljebb egy narancs kiemelés**. Két irányt próbáltunk ki három mintán (Trianon, kétpólusú Európa, földrajzi felfedezések; világos és sötét): **A „Papír + acél”** és B „Köd + homok”. Az A lett a végleges, mert a szárazföld és a tenger jobban elválik, a meleg papírszín illik az oldal krémes alapjához, az acélkék tárgyszín a Truffle semleges színeivel rokon, és sötét módban is tisztább.

**Tokenek** (`--map-*`, világos / sötét; a két sötét blokk azonos):

| Token | Világos | Sötét | Szerep |
|---|---|---|---|
| `--map-sea` / `--map-land` | `#e4ecef` / `#f7f4ef` | `#111a1e` / `#1c1b19` | tenger / szárazföld (papír) |
| `--map-coast`, `--map-line` | `#a8a29a`, `#a3988a` | `#4f4b45`, `#6c645a` | partvonal, mai határ (szaggatott) |
| `--map-text` / `--map-text-2` | `#2f2c28` / `#5c574f` | `#ece7df` / `#b8b0a5` | felirat / tájnév |
| `--map-river`, `--map-water-ink` | `#7fa2b3`, `#3f6b7b` | `#5f8c9f`, `#8db5c6` | folyó, víznév |
| `--map-halo` | `#f7f4ef` | `#1c1b19` | a feliratok papírszínű glóriája |
| `--map-a`…`e` | rózsa `#9b3b55`, acél `#3c6878`, okker `#a87f33`, mályva `#6d5776`, olíva `#6e7f3e` | `#d27b93`, `#86b3c6`, `#d6b264`, `#b39cc0`, `#a9b979` | tárgyszínek (terület, útvonal) |
| `--map-mix-a`…`e` | 36 / 30 / 40 / 46 / 30% | 24 / 38 / 30 / 28 / 22% | a terület kitöltése: tárgyszín ennyi %-a a papíron |
| `--map-key`, `--map-key-ink` | `#fc4c02`, `#a63300` | `#ff6a2b`, `#ff9a6b` | az egyetlen kiemelés vonala / felirata |
| `--map-bat` | `#a8405d` | `#e58ba3` | csatahely |

A keverési arányok **világosság-létrát** adnak (világosban a kitöltések L* értéke 72–83), így a szomszédos területek színtévesztéssel is elválnak; minden területnek teljes színű körvonala és a térképen saját felirata is van, tehát semmi sem csak színnel különül el.

**Rétegek és vonalak.** Tenger → szárazföld (0,7 px-es partvonal) → területek (kitöltés + 0,9 px körvonal) → folyók (1 px) → határok (régi: 1,5 px szaggatott, új: 2,1 px) → útvonalak (1,8 px, egységes nyílhegy) → frontok (2,2 px) → jelek → feliratok. A vonalvastagság képernyőpixelben értendő (`vector-effect:non-scaling-stroke`).

**Kiemelés.** A térkép kulcseleme `class="key"`-t kap (narancs, 2,2–2,4 px, vékony papírszegéllyel, hogy színes kitöltésen is elváljon), a hozzá tartozó jelmagyarázat-sor `"kiemel": true`-t. Jelenleg: Trianon – az 1920-as új határ; kétpólusú Európa – a vasfüggöny; honfoglalás – a honfoglalás útja; első világháború – a frontvonalak. A `validate.py` ellenőrzi, hogy térképenként legfeljebb egy fajta kiemelt elem van, és egyezik a jelmagyarázattal.

**Jelek.** Képernyőn 6–9 px, minden térképen azonos: város r = 3, főváros r = 3,6 belső ponttal, csata 8 egységes X, csillag 9 egység. Keskeny kijelzőn a `fitMapLabels()` felnagyítja őket (≈ 0,85/k-szorosra), és a saját feliratukat ugyanannyival kijjebb tolja.

**Feliratok.** Öt méretlépcső: 15 (nagy terület) / 13 (ország) / 12 (táj, víz) / 11 (város, megjegyzés) / 10 (kisebb hely, csata) egység – 10 alá nem megy. Ország: verzál, 650, 0,08 em ritkítás; táj: dőlt 500, `text-2`; város 600; víz: dőlt acélkék; az évszám (3–4 jegyű szám, tartomány, a „Kr. e.” utáni szám) külön `<tspan class="y">`-ban Geist Monóval – a „Kr. e.”, a zárójel és a hónap marad a felirat betűjével. Minden feliratnak 3 px-es papírszínű glóriája van (`paint-order:stroke`).

**Keret és jelmagyarázat.** A térkép, a számozott nevek és a jelmagyarázat egy 14 px-es sarkú kártyában áll; a minták a térkép jeleivel azonosak (3 px sarok, ugyanaz a keverés és körvonal, a kiemelt sor narancs). A térképlista előnézetein nincs felirat (ekkora méretben csak zaj). A „Mit figyelj meg?” `lx-box tint` doboz.

**Mobil.** Ha egy felirat így sem fér el, a víz- és mellékfeliratok (`sea`, `opt`) elmaradnak, a többi helyére számjelölő kerül (Geist Mono, a lista alatta két oszlopban). Ha a jelölő nem fér a helye mellé, vékony mutatóvonal köti oda (terület esetén kis ponttal a felirat helyén); zsúfolt helyen kisebb jelölőt kap.

**Buktató.** Az oldal általános osztályai (`.small`, `.opt`) az SVG-feliratokra is illeszkednének, és felülírnák a `font-size` attribútumot – ezért ezek a szabályok `:not(:where(text))` megszorítást kapnak.

**Ellenőrzés (utolsó mérés).** Feliratütközés 1280 px-en 0, 390 és 320 px-en 0 (elforgatott feliratok valódi alakjával); felirat × jel takarás 1280 px-en 0. Számozott / elrejtett felirat összesen 390 px-en 61 / 75, 320 px-en 110 / 131 (a csata- és helynevek most valóban skálázódnak – korábban a `.small` ütközés miatt mobilon ~6 px-esek voltak). Szövegkontraszt a glórián mindenhol ≥ 4,87:1; tárgyszín-körvonal a papíron ≥ 3,33:1; a kitöltések legkisebb CIEDE2000-eltérése protan/deutan/tritan szimulációval világosban 4,8, sötétben 5,3 (korábban 1,0 és 0,7). Méret: +8,8 KB.

## Mozgás
Truffle-görbék: `cubic-bezier(.22,1,.36,1)` és `(.16,1,.3,1)`. Rövid beúszás oldalváltáskor, görgetésre előtűnő szakaszok, finom hover-átmenetek, haladássáv-növekedés. `prefers-reduced-motion` mindent kikapcsol; alapállapotban minden látszik.

## Szabályok
Kontraszt ≥ 4,5:1, érintési célpont ≥ 44 px, nincs vízszintes görgetés – a füsttesztek ellenőrzik.

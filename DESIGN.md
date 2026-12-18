# Tervezési rendszer – érettségi (8. változat, „Feladatlap”)

A 7. változatot váltja (REDESIGN-PROMPT.md §7). A diák 2026. december 18-án a B irányt választotta; a minta és a döntés anyaga: `docs/redesign/directions/` (README, `b/`, összehasonlító képek a `compare/` mappában).

**Világ:** a vizsgaasztal. Meleg szürke asztal, rajta egyszerre egy fehér lap. Tágas, nagy betűs, sok levegővel. Ami a lapon belül kiemelendő (vers, idővonal, térkép, képlet ábrával, kidolgozott példa), az egy halvány szürke **lemezre** kerül.

**Jel:** a hivatalos érettségi feladatlapok kétcellás **pontdoboza**: bal cella az elérhető, jobb cella az elért érték. Ez az egyetlen haladásjelző: feladatsor, önellenőrzés („5 | 2 tudtad”), a lecke részei („6 | 2”), a tárgy leckéi („47 | 12”), próbaérettségi, Haladás. Csík, kör és százalék nincs.

**Jellem:** türelmes, pontos, nyugodt. Nem lelkesít, hanem megmutatja, mi a következő lépés.

## Felületek

| Felület | Mód | Siker |
|---|---|---|
| Kezdőoldal (portál) | Persuade-lite | Egy pillantással: mi ez, hol tartok, mi a következő lépés mindhárom tárgyból; egy koppintás a folytatásig. A legutóbbi tárgy nagy lapon, a másik kettő kisebben. Telepítés, mentés, Ismétlés PDF, névjegy a hajtás alatt. |
| Lecke | Read | Hat számozatlan rész, egy lapon. Telefonon 18 px-es törzs és egy „Tartalom” kapcsoló; asztalon ragadós vázlat a lap mellett. |
| Ma, Gyakorlás, Haladás, Kézikönyv | Operate | A folytatás az első képernyőn; listák, nem kártyarácsok; nincs ismétlődő összefoglaló. |

## Tokenek

Egy helyen élnek: `shared/ers-core.css` (`:root` és `[data-theme=dark]`). Az alkalmazások nem definiálnak saját színt, méretet vagy árnyékot.

### Színek

| Token | Szerep | Világos | Sötét |
|---|---|---|---|
| `--desk` | asztal (háttér) | `#f3f3f1` | `#0c0c0d` |
| `--sheet` | lap | `#ffffff` | `#19191a` |
| `--plate` | lemez a lapon belül | `#f6f6f4` | `#222224` |
| `--fill`, `--fill-2` | hover, szegmens háttér | `#ececea`, `#e4e4e1` | `#232325`, `#2c2c2f` |
| `--ink` | szöveg | `#111111` | `#f2f2f2` |
| `--ink-2` | másodlagos szöveg | `#4d4d4d` | `#b0b0b0` |
| `--ink-3` | halvány szöveg (≥ 4,5:1 asztalon, lapon és lemezen is) | `#6e6e6e` | `#8c8c8c` |
| `--line` | hajszálvonal | 8 % tinta | 9 % |
| `--line-2` | erősebb vonal (vezető, kapcsoló) | 18 % | 20 % |
| `--box` | pontdoboz kerete | 42 % | 45 % |
| `--mark` | kulcsmondat-kiemelő | `#fff3c4` | `#3a3320` |

**Tárgyszín** (`--acc`, `--acc-soft`): irodalom `#c2410c` / sötétben `#f08a55`; töri `#3f6a84` / `#8fb4cc`; matek `#1d6b57` / `#6ccaa9` (táblazöld; a régi `#2b5c76` túl közel volt a töri kékjéhez). `--acc-soft` a tárgyszín 8–12 %-a. A tárgyszín csak ezekre jó: fő gomb, kijelölt elem (vázlatsor, fő menüpont pontja, tárgyváltó pontja), haladás (pontdoboz „elért” cellája, kész pipa, kulcsdátum pontja). A fő gomb szövege világosban fehér, sötétben `#111`. A portál a tárgyak színét csak a saját lapjukon használja.

**Visszajelzés:** helyes, hibás és figyelem szín csak visszajelzésben, mindig ikonnal vagy szóval együtt. Színátmenet, ragyogás, színes árnyék és dekoratív üveg nincs. A fejléc és az alsó sáv elmosott háttere funkcionális (tartalom fut alatta), nem díszítés.

### Betűk

- **Geist** (UI és törzs, `--sans`), **Literata** (`--serif`: vers, irodalmi idézet, dőlt műcím), **KaTeX** (matek). Geist dőlt nincs; a böngésző sehol nem hamisíthat dőltet.
- **Méretek (6):** 12 (alsó sáv felirata, pontdoboz-jelmagyarázat), 14 (meta, címkék, másodlagos sorok), 18 (törzs, h3, gombok), 24 (h2, vers a lemezen), 32 (h1 telefonon, kiemelt portállap), 40 (h1 asztalon). Leckében a törzsben legfeljebb négy méret.
- **Vastagság:** 400 és 500; 600 csak ritka kiemelésre. Nagybetűs, ritkított címke és szemöldökcím nincs.
- Sorköz 1,6 (vers 1,5–1,6). Címeken `text-wrap: balance`, bekezdésen és listaelemen `pretty`. Sorhossz legfeljebb kb. 75 karakter.
- **Magyar tipográfia:** „…” és »…«, gondolatjel (–), tizedesvessző, nem törő szóköz a mértékegység és a szám között (45 perc, 4 pont, 137 nap), mondatkezdő nagybetű a címekben is, tegezés.

### Tér, sarkok, ikonok, mozgás

- 4 px-es rács. Margó: telefonon a lap 8 px-re a képernyő szélétől, belül 20 px; asztalon 24 px külső, 64 px belső margó. Cím fölött több hely, mint alatta (részek között 72 px, telefonon 56 px).
- Sarkok: lap 20 px, lemez 14–16 px, vezérlő 10–12 px, pontdoboz 6 px; beágyazott sarok = külső sarok − belső margó, legalább 6 px. Nem minden tabletta: csak a fő menü kijelölése és a keresőmező az.
- Ikonok: saját SVG-k, 24-es rács, 1,5-ös vonal, 18 px (alsó sávban 22 px), a szöveg színében. Emoji nincs a felületen (a forráskódban sem kulcsként).
- Mozgás: egy görbe, `cubic-bezier(.2,.7,.2,1)`, 150–200 ms, csak `transform` és `opacity`. Görgetésre előtűnő elem, oldalváltó animáció és ráhúzásra emelkedő kártya nincs (kivétel: a portál tárgylapjai 2 px-t emelkednek). `prefers-reduced-motion` alatt semmi nem mozog.

## Keret

- **Fejléc** (64 px asztalon, 56 px telefonon, az asztal színén): szóvédjegy („érettségi”, a portálra visz), tárgyváltó, a négy fő menüpont, keresés, beállítások.
  - Asztalon: a tárgyváltó szegmens (Magyar | Töri | Matek, a kijelöltben tárgyszínű pont), középen a fő menü (Ma, Tananyag, Gyakorlás, Haladás; a mostani kitöltött tabletta), jobbra a keresőmező és a beállítások. Fiók nincs.
  - Telefonon: szóvédjegy, tárgyváltó tabletta (pont, név, lefelé nyíl), keresés ikon, beállítások ikon. A fő menü az alsó sávban: négy elem, ikon és 12 px-es felirat; a mostaniban tárgyszínű ikon. Összesen legfeljebb 8 navigációs vezérlő.
  - A tárgyváltó ugyanarra az oldalra visz a másik tárgyban, ha van megfelelője (Ma → Ma, Haladás → Haladás), különben a tárgy Ma képernyőjére.
- **Kézikönyv** a beállításokból és a Haladás aljáról, nem fő menüpont.
- **Lábléc:** egy sor (névjegy, adatvédelem, mentés), nem navigáció.

## Lecke

Egy lap, hat számozatlan rész, mindig ebben a sorrendben; ami nincs, az kimarad.

1. **Lényeg:** 3–5 pont (kulcsmondat kiemelővel), alatta egy lemezen „Az érettségin.” (egy-két mondat), töriben a „Tanári tipp.”, és az „Előtte:” sor linkekkel. A lecke egyetlen összefoglalója.
2. **Tananyag:** tárgyanként saját forma (REDESIGN-PROMPT.md §5.3). Irodalom: kor és irányzat, a szerző pályaszakaszai (lemezeken), életrajzi évszámok egy „Bővebben” blokkban, a művek listája (cím, műfaj, év; a mű saját oldalára visz). Töri: elbeszélés kiemelt kulcsmondatokkal, időarányos idővonal lemezen, okok és következmények, térkép lemezen, szereplők és fogalmak egyszer. Matek: fogalmak és képletek (minden képlet egyszer), szemléltetés (ábra és képlet egy lemezen), mikor melyik módszer, bizonyítás lépéslétrával.
3. **Így csináld:** a módszer számozott lépései (kör alakú, lemezszínű számok), legfeljebb 3 kidolgozott példa lemezen, lépéslétrával; a csapda a példa alatt, bal oldali vonallal. Külön „Gyakori hibák” lista nincs.
4. **Ellenőrizd magad:** egy felidéző lista (kérdés → „Válasz” → „Tudtam / Még nem”), utána a régi kvíz- és feladatelemek. A rész címe mellett a pontdoboz („5 | 2 tudtad”).
5. **Érettségi feladatok:** sorok (cím, forrás: év, rész, feladat), jobbra pontdoboz (max | elért); a lista fölött egyszer „max | elért” jelmagyarázat. Csak a lecke saját feladatai (`tags[0]`). Alattuk „Ismétlés PDF ebből a leckéből”.
6. **Kapcsolódik:** lemezszínű címkék (lecke, szóbeli tétel). Nem kötelező.

A lap alján: „Kész, tovább: <következő lecke>” (fő gomb) és „Még tanulom” (csendes gomb).

**Vázlat:** asztalon a lap mellett az asztalon, ragadós: a lecke címe, hat sor (kész: tárgyszínű pipa; most: fehér, kiemelt sor; hátra: üres pont), alatta a pontdoboz („6 | 2 rész kész”). 1100 px alatt helyette a lap tetején egy „Tartalom” kapcsoló (lemez, kinyitva a hat sor).

## Komponensek

Mind a `shared/ers-core.css`-ben és a `shared/ers-core.js`-ben.

| Komponens | Leírás |
|---|---|
| Lap, lemez | `.sheet` (20 px, hajszálkeret árnyék nélkül), `.plate` (lemezszín, 16 px, belül 32 px / telefonon 20 px). Lapon lap nincs, lemezen lemez nincs. |
| Pontdoboz | `.pbox`: két cella, 30 px magas, cellánként ≥ 36 px, 1 px `--box` keret, táblázatos számok. Elért cella: tárgyszínű szám `--acc-soft` alapon; üresen üres. `role="img"` és kiírt `aria-label` („6 pontból 4”). |
| Rész | `section` + `h2`, mellette jobbra opcionális pontdoboz. |
| Felidéző kérdés | `details`: kérdés és „Válasz”; kinyitva lemezszín, válasz, „Tudtam / Még nem” (a „Tudtam” tárgyszínű kerettel jelöl). |
| Kidolgozott példa | lemez, feladat, lépéslétra, csapda. |
| Lépéslétra | egy vezérlő: „Következő lépés 2/3”. A lépések keretes dobozok; a súgó szövege egyszer szerepel, nem minden lépés alatt. |
| Hivatalos feladat sor | cím, forrás, pontdoboz; az egész sor link. |
| Kiemelés | `mark` (kulcsmondat), versben aláhúzásszerű kiemelés. |
| „Bővebben” blokk | `details`, lefelé nyíllal; csak Sárgakönyv-mélységű kiegészítéshez. |
| Gombok | fő (tárgyszín, 48 px), másodlagos (lemezszín, 44 px), csendes (szöveg, 40 px; telefonon 44 px). Gombon nincs nyíl, a felirat a műveletet nevezi meg. |
| Űrlapelemek | 44 px, 10 px sarok, `--line-2` keret, fókuszban 2 px tárgyszínű körvonal. |
| Üres, betöltő, hiba állapot | egy mondat: mi történt és mi a teendő; betöltésnél a tartalom helyén halvány lemez, pörgő ikon nincs. |
| Értesítés (toast), párbeszédablak | lap a lap fölött (az egyetlen kivétel), alul középen, 4 mp; a párbeszédablak `dialog`, a fókusz bent marad. |

**Tárgyi pillanatok** (itt van a gazdagság, minden más csendes):
- **Irodalom:** a vers Literatában, lemezen (24 px, telefonon 20 px), a kulcsszavak („még” – „már”) kiemelve, alatta a lépéslétrás elemzés. A meglévő szereplőtérkép („buboréktó”) lemezre kerül, a v8 tokenjeivel.
- **Töri:** az időarányos idővonal (a pont a valódi időpontnál, a felirat legalább 48 px-re az előzőtől, könyökös vezetővonallal; kulcsdátum tárgyszínű ponttal) és a térkép, mindkettő lemezen.
- **Matek:** a képlet és az ábrája egy lemezen, egymás mellett (telefonon egymás alatt).

## Szabályok

- Egy leckében minden tény egyszer szerepel; ami ismétlődne, az link.
- Kontraszt ≥ 4,5:1 (szöveg), ≥ 3:1 (vonal, ikon, pontdoboz kerete); érintési célpont ≥ 44 px telefonon; látható fókusz; nincs vízszintes görgetés. Az axe 0 hibát jelez 390 px sötétben és 1280 px világosban.
- Nincs kártyarács egyforma kártyákkal, kártya a kártyában, egyoldalú színes csík, jelvény és „Új” címke, „A · B · C” jellegű pontokkal elválasztott meta.
- A szöveg rövid, konkrét, tegező; felkiáltójel és töltelékszöveg nincs; a számok mellé kerül, mihez képest értendők („3 lecke van hátra a témakörből”).

# Tervezési rendszer – érettségi (8. változat, „Margó”)

A 7. változatot váltja (REDESIGN-PROMPT.md §7). A diák 2026. december 18-án előbb a B irányt („Feladatlap”) választotta, aznap az A irányra („Margó”) módosított; ez a végleges. A minta és a döntés anyaga: `docs/redesign/directions/` (README, `a/`, összehasonlító képek a `compare/` mappában).

**Világ:** egy jól szerkesztett tankönyvlap a diák ceruzás margójával. A lap fehér (sötétben majdnem fekete), a szerkezetet hajszálvonalak adják, kártya nincs. Ami a szöveghez tartozik, de nem a szöveg (évszám, szereplő, csapda, „Az érettségin”, „Tanári tipp”), az a **margóra** kerül, a sorral egy magasságba.

**Jel:** a margójegyzet hajszálvonalas vezetővel. Asztalon a hasábtól jobbra, egy 24 px-es vízszintes vonallal; telefonon a bekezdés alá hajtva, L alakú vezetővel. Máshol nem használjuk.

**Jellem:** türelmes, pontos, nyugodt. Nem lelkesít, hanem megmutatja, mi a következő lépés.

## Felületek

| Felület | Mód | Siker |
|---|---|---|
| Kezdőoldal (portál) | Persuade-lite | Egy telefonképernyőn: mi ez, és mindhárom tárgyból hol tartok, mi a következő lépés, „ma kb. N perc”. A tárgyak egy hajszálvonalas listában. Telepítés, mentés, Ismétlés PDF, névjegy a hajtás alatt. |
| Lecke | Read | Hat számozatlan rész egy hasábban. Asztalon ragadós vázlat balra, margó jobbra; telefonon „Tartalom” kapcsoló, a margó a bekezdés alatt. |
| Ma, Gyakorlás, Haladás, Kézikönyv | Operate | A folytatás az első képernyőn; listák hajszálvonallal, nem kártyarácsok; nincs ismétlődő összefoglaló. |

## Tokenek

Egy helyen élnek: `shared/ers-core.css` (`:root` és `[data-theme=dark]`). Az alkalmazások nem definiálnak saját színt, méretet vagy árnyékot. A régi tokennevek (`--card`, `--accent`, `--muted` …) a v8 értékekre mutatnak, hogy a régebbi nézetek is ezeket használják; új kódban a v8 neveket írd.

### Színek

| Token | Szerep | Világos | Sötét |
|---|---|---|---|
| `--bg` | a lap (háttér) | `#ffffff` | `#121212` |
| `--raised` | kiemelt felület (vers, ábra, térkép háttere) | `#fafafa` | `#1a1a1a` |
| `--fill`, `--fill-2` | kitöltés, hover | `#f4f4f4`, `#ebebeb` | `#1f1f1f`, `#2a2a2a` |
| `--ink` | szöveg | `#171717` | `#ececec` |
| `--ink-2` | másodlagos szöveg | `#525252` | `#a3a3a3` |
| `--ink-3` | halvány szöveg (≥ 4,5:1 a lapon és a kitöltésen is) | `#6b6b6b` | `#8a8a8a` |
| `--line` | hajszálvonal | 9 % tinta | 10 % |
| `--line-2` | erősebb vonal (vezető, gombkeret, mezőkeret) | 16 % | 18 % |
| `--hilite` | kulcsmondat-kiemelő | `#fff3c4` | `#3a3320` |

**Tárgyszín** (`--acc`, `--acc-soft`): irodalom `#c2410c` / sötétben `#f08a55`; töri `#3f6a84` / `#8fb4cc`; matek `#1d6b57` / `#6ccaa9` (táblazöld; a régi `#2b5c76` túl közel volt a töri kékjéhez). `--acc-soft` a tárgyszín 8–10 %-a. A tárgyszín csak ezekre jó: kijelölés (a fő menüpont alatti vonal, tárgyváltó pontja, vázlat mostani sora), haladás (csík, kész pipa), fókuszkeret. **A fő gomb tintafekete** (sötétben világos), nem tárgyszínű. A portál a tárgyak színét csak a saját soruk pontjában használja.

**Visszajelzés:** helyes, hibás és figyelem szín csak visszajelzésben, mindig ikonnal vagy szóval együtt. Színátmenet, ragyogás, árnyék (a felugró elemeké kivételével) és dekoratív üveg nincs. A fejléc és az alsó sáv elmosott háttere funkcionális (tartalom fut alatta), nem díszítés.

### Betűk

- **Geist** (UI és törzs, `--sans`), **Literata** (`--serif`: vers, irodalmi idézet, dőlt műcím), **KaTeX** (matek). Geist dőlt nincs; a böngésző sehol nem hamisíthat dőltet.
- **Méretek (5 + 1):** 12 (csak az alsó sáv felirata), 14 (meta, margó, címkék, másodlagos gombok), 17 (törzs, h3, fő gomb), 22 (h2), 28 telefonon / 32 asztalon (h1). Leckében a törzsben legfeljebb négy méret.
- **Vastagság:** 400 és 500. Nagybetűs, ritkított címke és szemöldökcím nincs.
- Sorköz 1,6 (vers 1,9). Címeken `text-wrap: balance`, bekezdésen és listaelemen `pretty`. Sorhossz legfeljebb kb. 75 karakter (a hasáb 640 px).
- **Magyar tipográfia:** „…” és »…«, gondolatjel (–), tizedesvessző, nem törő szóköz a mértékegység és a szám között (45 perc, 4 pont, 137 nap), mondatkezdő nagybetű a címekben is, tegezés.

### Tér, sarkok, ikonok, mozgás

- 4 px-es rács. Margó: 16 px telefonon, 56 px asztalon (1280-nál). A részeket hajszálvonal választja el, fölötte 64 px, alatta 24 px.
- Sarkok: vezérlők 8 px, térkép és ábra 12 px. Tabletta nincs.
- Ikonok: saját SVG-k, 24-es rács, 1,5-ös vonal, 18 px (alsó sávban 22 px), a szöveg színében. Emoji nincs a felületen (a forráskódban sem kulcsként).
- Mozgás: egy görbe, `cubic-bezier(.2,.7,.2,1)`, 150 ms, csak `transform` és `opacity`. Görgetésre előtűnő elem, oldalváltó animáció és ráhúzásra emelkedő elem nincs. `prefers-reduced-motion` alatt semmi nem mozog.

## Keret

- **Fejléc** (56 px asztalon, 52 px telefonon, a lap színén, alul hajszálvonal): szóvédjegy („érettségi”, a portálra visz), tárgyváltó, a négy fő menüpont, keresés, beállítások. Fiók nincs.
  - Asztalon: szóvédjegy, tárgyváltó (tárgyszínű pont, név, lefelé nyíl; lenyílik a három tárgy és „Minden tantárgy”), a fő menü (Ma, Tananyag, Gyakorlás, Haladás; a mostani 500-as vastagságú, alatta 2 px-es tárgyszínű vonal), jobbra a keresőmező (220 px, kitöltés) és a beállítások.
  - Telefonon: szóvédjegy, tárgyváltó, keresés ikon, beállítások ikon. A fő menü az alsó sávban: négy elem, ikon és 12 px-es felirat; a mostaniban tárgyszínű ikon. Összesen legfeljebb 8 navigációs vezérlő.
  - A tárgyváltó ugyanarra az oldalra visz a másik tárgyban, ha van megfelelője (Ma → Ma, Haladás → Haladás), különben a tárgy Ma képernyőjére.
- **Kézikönyv** (`#/kezikonyv`) a beállításokból és a Haladás aljáról, nem fő menüpont.
- **Lábléc:** egy sor (forrás, hol van a haladás, mentés), nem navigáció.

## Lecke

Egy hasáb, hat számozatlan rész, mindig ebben a sorrendben; ami nincs, az kimarad.

1. **Lényeg:** 3–5 pont rövid vonallal (kulcsmondat kiemelővel). A margón: „Az érettségin” (egy-két mondat), töriben „Tanári tipp”, és „Előtte” linkekkel. A lecke egyetlen összefoglalója.
2. **Tananyag:** tárgyanként saját forma (REDESIGN-PROMPT.md §5.3). Irodalom: kor és irányzat, a szerző pályaszakaszai táblázatban, a művek listája (cím, műfaj, év; a mű saját oldalára visz), életrajzi évszámok a margón. Töri: elbeszélés kiemelt kulcsmondatokkal, szereplők és évszámok a margón a sorukkal egy magasságban, időrendi táblázat, okok és következmények, térkép. Matek: fogalmak és képletek (minden képlet egyszer), ábra a margón, mikor melyik módszer, bizonyítás lépéslétrával.
3. **Így csináld:** a módszer számozott listája, legfeljebb 3 kidolgozott példa lépéslétrával; a csapda a margón. Külön „Gyakori hibák” lista nincs.
4. **Ellenőrizd magad:** egy lista: kérdés és „Válasz”; kinyitva a válasz és „Tudtam / Még nem”.
5. **Érettségi feladatok:** sorok (cím, forrás: év, rész, feladat; pont; állapot). Csak a lecke saját feladatai (`tags[0]`). Alattuk „Ismétlés PDF ebből a leckéből”.
6. **Kapcsolódik:** linkek (lecke, szóbeli tétel). Nem kötelező.

A hasáb alján: „Kész, tovább: <következő lecke>” (fő gomb) és „Még tanulom” (csendes gomb). Az utolsó résznél nincs „következő rész” gomb, így egyszerre csak egy fő gomb látszik. Az „Ellenőrizd magad” attól nem lesz kész, hogy átgörgeted.

**Elrendezés asztalon:** vázlat 208 · köz 36 · hasáb 640 · köz 36 · margó 232 (összesen 1152 px). 1200 px alatt a vázlat helyett „Tartalom” kapcsoló van a hasáb tetején, a margó pedig a rész végére kerül. A lecke lépésenként (részenként) nyílik; a „Teljes lecke egyben” kapcsolóval egy lapon olvasható.

**Vázlat:** ragadós; hat sor (kész: pipa; most: kitöltött sor). Külön számláló és csík nincs alatta.

## Komponensek

Mind a `shared/ers-core.css`-ben és a `shared/ers-core.js`-ben.

| Komponens | Leírás |
|---|---|
| Margójegyzet | `.mg`: 14 px, `--ink-2`; vezető: asztalon 24 px vízszintes `--line-2` vonal a hasáb felé, telefonon L alakú. A margón soha nincs olyan, ami nélkül a hasáb nem érthető. |
| Rész | `section` + `h2` (22 px), fölötte hajszálvonal. |
| Felidéző kérdés | `details`: kérdés és „Válasz”; kinyitva a válasz és „Tudtam / Még nem” (a „Tudtam” tárgyszínű pipával jelöl). |
| Kidolgozott példa | feladat, lépéslétra, a csapda a margón. |
| Lépéslétra | egy vezérlő: „Következő lépés 2/3”. A súgó szövege egyszer szerepel, nem minden lépés alatt. |
| Hivatalos feladat sor | cím, forrás, pont, állapot; az egész sor link, alatta hajszálvonal. |
| Haladás | vékony (2 px) tárgyszínű csík és kiírt szám („12 / 47 lecke kész”), kész pipa. Kör és százalék nincs. |
| Listák | `.kk`: linklista rövid magyarázattal; `.rows`: sorok hajszálvonallal, a sor végén finom nyíl (`.row-a`); `.lx-rc`: összecsukott lista darabszámmal; `.hal-n`: „Számokban” név–érték sorok; `.bar-row`: témakör, csík, szám. |
| Kiemelés | `mark` (kulcsmondat, `--hilite`), versben aláhúzásszerű kiemelés. |
| „Bővebben” blokk | `details`, lefelé nyíllal; csak Sárgakönyv-mélységű kiegészítéshez, kötelező anyag nem kerülhet bele. |
| Gombok | 8 px sarok. Fő: tinta alap, lap színű szöveg, 44 px, 17 px. Másodlagos: hajszálkeret (`--line-2`), 40 px (telefonon 44 px), 14 px. Csendes: csak szöveg. Gombon nincs nyíl, a felirat a műveletet nevezi meg. |
| Űrlapelemek | 44 px, 8 px sarok, `--line-2` keret, fókuszban 2 px tárgyszínű körvonal. |
| Üres, betöltő, hiba állapot | egy mondat: mi történt és mi a teendő; betöltésnél a tartalom helyén halvány kitöltés, pörgő ikon nincs. |
| Értesítés (toast), párbeszédablak | a lap fölött, enyhe árnyékkal (az egyetlen árnyék); a toast alul középen, 4 mp; a párbeszédablak `dialog`, a fókusz bent marad. |

**Közös viselkedés** (`shared/ers-core.js`): a Vissza gomb a nagyított képet zárja, nem az oldalt (`ERS.backCloses`); visszalépéskor a görgetés ott van, ahol hagytad; az Escape zárja a „Tartalom” kapcsolót; nyomtatáskor világos téma, és minden összecsukott rész kinyílik; a be nem töltött kép helyén szöveg mondja meg, mi hiányzik.

**Tárgyi pillanatok** (itt van a gazdagság, minden más csendes):
- **Irodalom:** a vers Literatában, `--raised` háttéren, a kulcsszavak („még” – „már”) kiemelve, a margón a verstani megjegyzés, alatta a lépéslétrás elemzés.
- **Töri:** az elbeszélés mellett a margón a szereplők és évszámok, a sorukkal egy magasságban; alatta az időrendi táblázat és a térkép.
- **Matek:** a képlet a hasábban, az ábrája a margón (telefonon a képlet alatt).

## Szabályok

- Egy leckében minden tény egyszer szerepel; ami ismétlődne, az a margóra vagy a Kapcsolódik részbe kerül, vagy link.
- A margón soha nincs olyan, ami nélkül a hasáb nem érthető (telefonon a margó a bekezdés alatt van).
- Kontraszt ≥ 4,5:1 (szöveg), ≥ 3:1 (vonal, ikon); érintési célpont ≥ 44 px telefonon; látható fókusz; nincs vízszintes görgetés. Az axe 0 hibát jelez 390 px sötétben és 1280 px világosban.
- Nincs kártyarács, kártya a kártyában, árnyék, színátmenet, emoji, egyoldalú színes csík, jelvény és „Új” címke, „A · B · C” jellegű pontokkal elválasztott meta.
- A szöveg rövid, konkrét, tegező; felkiáltójel és töltelékszöveg nincs; a számok mellé kerül, mihez képest értendők („3 lecke van hátra a témakörből”).

# Prompt: könnyebb eligazodás – egy téma feladatai legfeljebb két koppintásra

**Kinek:** magamnak (Claude Code), a `tori-erettsegi` és a `magyar-erettsegi-kozepszint` repóhoz, a közös oldallal együtt.
**Miért:** a tanuló szerint most „nehéz megtalálni sok mindent”, főleg egy adott téma feladatait. A tartalom megvan, csak túl mélyre került, és túl sok úton lehet (vagy nem lehet) odajutni.
**Elv:** nem új tartalom kell, hanem rövidebb utak. Minden témának legyen egy „otthona”, ahonnan minden elérhető, és ez az otthon legyen ott, ahol a tanuló amúgy is jár: a leckében, a Tananyagban, a Feladatoknál és a keresőben.

## 1. Kiinduló állapot (mérés: 2026. december 4.)

| | Töri | Magyar |
|---|---|---|
| Témakör-oldal | **nincs**, a Tananyagon csak horgony (`#/tananyag#tk-t1`) | van (`#/tananyag/tema/<id>`), benne „Hivatalos érettségi feladatok” |
| A lecke érettségi feladatai | a leckeoldal **95–98%-ánál**, az „Önellenőrzés” alján: asztalin kb. 24 000 px, mobilon kb. 34 000 px görgetés után | **98–99%-nál**: asztalin kb. 39 000 px, mobilon kb. 53 000 px után |
| A lecke tartalomjegyzékében | nincs külön „Érettségi feladatok” pont | nincs |
| Feladatok oldal első képernyője | 7 szűrőmező, alatta mind a 224 feladat feladatsoronként (kb. 19 600 px) | 3 gombsor és összecsukott szűrő, alatta mind a 255 feladat (kb. 22 000 px) |
| Gyakorlás oldal | **nincs link** a hivatalos feladatokhoz | egy link |
| Keresés témanévre | lapos lista, témakört nem indexel („ókor” → 30 vegyes találat) | lapos lista (legfeljebb 80), a típusok keverve |

## 2. Cél – ezt kell a végén igazolni

1. Bármely oldalról legfeljebb **2 koppintás** egy témakör vagy lecke összes hivatalos feladatáig, mindkét tantárgyban, mobilon is.
2. A leckeoldal **első képernyőjén** látszik, hány érettségi feladat tartozik a leckéhez (töri: ebből hány esszé), és egy koppintással odajutsz.
3. A Feladatok oldal szűrés nélkül **témaválasztóval** indul (témakör-kártyák darabszámmal és haladással), nem egy 20 000 px-es listával. Az összes feladat egy gombbal elérhető.
4. A keresés témanévre (ókor, Mohács, reformáció, Arany, ballada, retorika) **elöl „téma-találatot”** ad: a leckét vagy témakört, és közvetlen gombot a hozzá tartozó feladatokra.
5. A két oldal ugyanazokat a szavakat és ugyanazt a mintát használja.
6. Semmi nem vész el: minden régi link (`?temakor=`, `?lecke=`, `?topic=`, `?lesson=`, `?csop=`, `?szk=`, `?resz=` stb.) ugyanazt mutatja, mint eddig, és a meglévő szűrők megmaradnak.

## 3. Megoldás (ebben a sorrendben)

### A) Téma-hub: minden témakörnek egy otthona
- **Töri:** új oldal: `#/tananyag/tema/<témakör-id>`. Tartalma:
  - fejléc (sorszám, cím, haladás);
  - „Leckék”: állapottal, leckénként a feladatszámmal;
  - **„Érettségi feladatok ebből a témakörből”**: leckénként csoportosítva, állapotjelvénnyel, a „2023-ig érvényes” és a „2024-től nem kérik” jelöléssel;
  - főgomb: „Mind a N feladat a szűrőben” → `#/erettsegi?temakor=…&csop=tema`;
  - mellékgombok: esszék ebből a témakörből (esszéíró, szűrve), kártyák (kártyaismétlés, szűrve), témakör-felmérés.
- A Tananyag oldalon minden témakör-blokk címe és egy „N feladat” jelvény erre az oldalra mutat. A lecke morzsamenüjében a témakör erre linkel.
- **Magyar:** a meglévő témakör-oldalon a feladatlistát tedd feljebb (közvetlenül a leckék után), leckénként csoportosítva, főgombbal a szűrt listára. A Tananyag oldalon a témakörsoroknál legyen „N feladat” jelvény.

### B) Lecke: „Gyakorold” sáv a tetején
- A lecke fejlécében, az első képernyőn egy sáv legyen ezekkel:
  - „N érettségi feladat” (töri: „· ebből M esszé”): a lecke saját feladatszakaszához görget (`#erettsegi-feladatok`);
  - „A témakör összes feladata” (a téma-hubra visz);
  - „Kártyák” (szűrt gyakorlóhoz visz).
- A lecke oldalon belüli tartalomjegyzékébe kerüljön egy „Érettségi feladatok (N)” pont.
- Ha a leckéhez nincs hivatalos feladat, a sáv ezt mondja ki, és a témakör feladataira mutat.

### C) Feladatok oldal: témaválasztóval indul
- Ha nincs aktív szűrő, a bevezető alatt jelenjen meg a **„Melyik témát gyakorolnád?”** rács. Témakör-kártyák vannak benne (töri: 7; magyar: területenként a témakörök), mindegyiken a feladatszám, a sikerült/nem sikerült szám és egy link.
  - Ha van, felette egy „Legutóbb nézett téma” gyorsgomb (localStorage, try/catch).
- Alatta egy „Az összes feladat listája (N)” gomb legyen, ami a mostani teljes listát nyitja (`?mind=1`). Ha bármilyen szűrő vagy csoportosítás aktív, a lista azonnal látszik, ahogy eddig.
- Az aktív szűrők **chipként** jelenjenek meg a lista fölött. Egyenként × gombbal törölhetők, és legyen egy „Mind törlése” gomb is.

### D) Keresés: téma-találat elöl
- Töri: a témakörök is kerüljenek be az indexbe (`Témakör` típus).
- Ha a legjobb találat lecke vagy témakör, a lista fölött jelenjen meg egy **téma-kártya**:
  - cím;
  - „Lecke megnyitása” vagy „Témakör megnyitása” gomb;
  - „N érettségi feladat” gomb (a szűrt listára);
  - (töri) „M esszé” gomb.
- A magyar keresőben a találatok típus szerint csoportosítva jelenjenek meg, darabszámmal.

### E) Gyakorlás oldal
- Az első blokk legyen az „Érettségi feladatok témánként”: a Feladatok témaválasztójára mutat, és ha van, a legutóbb nézett témára is.

## 4. Korlátok
- Vanilla JS, a meglévő hash-útvonalak és URL-állapot maradnak; új könyvtár nem kell.
- A meglévő felületi nyelv marad (tokenek, kártyák, `.seg`, `.chips`, sötét mód), az oldalt nem tervezem újra.
- Akadálymentesség:
  - valódi linkek és gombok, `aria-current`;
  - a fókusz a szűrők változtatásakor is megmarad;
  - 44 px-es célterületek;
  - 390 px szélességen nincs vízszintes görgetés.
- A tartalomhoz (leckeszövegek, hivatalos feladatok, megoldások) nem nyúlok.
- Az offline (PWA) működés marad.

## 5. Ellenőrzés
- **Füsttesztek:** bővítem az új útvonalakkal (töri: `#/tananyag/tema/t1`, `#/erettsegi` témaválasztó, `#/erettsegi?mind=1`; magyar: ugyanígy). Mindkét repóban lefuttatom a teljes tesztsort: build, validate, check_official, smoke.
- **Playwright-mérés előtte/utána:** asztali és mobil nézetben, koppintásszámmal és görgetési távolsággal, öt forgatókönyvre:
  1. Töri: a Kezdőlapról az ókor érettségi feladataihoz.
  2. Töri: a mohácsi lecke tetejéről a lecke feladataihoz.
  3. Töri: keresés („Mohács”) → a téma feladatai.
  4. Magyar: a Kezdőlapról Arany János feladataihoz.
  5. Magyar: a lecke tetejéről a lecke feladataihoz.
- **Képernyőképek** (asztali és mobil): a téma-hubról, a lecke „Gyakorold” sávjáról, a Feladatok témaválasztójáról és a keresés téma-kártyájáról.
- **Közzététel:**
  - feltöltés a szokásos ágra mindkét repóban;
  - közös oldal (build-combined, check-pwa);
  - gh-pages és a közös link frissítése;
  - a végén rövid magyar összefoglaló a mért előtte/utána számokkal.

## 6. Eredmény – utómérés (2026. december 4., Playwright, asztali 1280×900 és mobil 390×844)

| Forgatókönyv | Előtte | Utána |
|---|---|---|
| 1. Töri: Kezdőlap → az ókor feladatai | Feladatok → 224 feladat egy listában (kb. 19 600 px), szűrővel | **2 koppintás** (Feladatok → „Ókor” kártya), görgetés nélkül, 7 témakör-kártya |
| 2. Töri: a mohácsi lecke teteje → a lecke feladatai | a lap 95–98%-ánál (24 000 / 34 000 px) | **1 koppintás**: a „Gyakorold” sáv a 420. / 503. px-en, az ugrás kinyitja a feladatlistát |
| 3. Töri: keresés „Mohács” | lapos, vegyes lista | elöl téma-kártya: „7 érettségi feladat”, „1 esszé”, „A témakör oldala” |
| 4. Magyar: Kezdőlap → Arany János feladatai | Feladatok → 255 feladat (kb. 22 000 px) | **2 koppintás** (Feladatok → „Arany János” lecke-chip), görgetés nélkül, 6 találat |
| 5. Magyar: lecke teteje → a lecke feladatai | 98–99%-nál (39 000 / 53 000 px) | **1 koppintás**: a sáv a 391. / 490. px-en, a cél nyitva és fókuszban |

Közben a magyar oldalon a fogalmazás is könnyebben elérhető lett: a hivatalos II. feladat oldalán a „Hogyan írd meg?” link az első képernyőn van (263. / 342. px), a mű adatlapján a „Mintadolgozat” gomb a táblázat alatt (görgetés nélkül vagy egy rövid görgetéssel), a keresőben külön „Mintadolgozatok” és „Fogalmazás-útmutatók” csoport jelenik meg.

Tesztek: build, validate (0 hiba), check_official (OK), smoke (minden rendben, 1017 adatoldal mindkét témában és három szélességen).

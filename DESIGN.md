# Tervezési rendszer – Érettségi

A magyar és a töri oldal egy termékcsalád: ugyanazok a tokenek, betűk, ikonok és komponensek. Ha az egyiken változtatsz egy alapértéken, vezesd át a másikon is.

## Elvek
- **Tipográfia a konténer helyett.** Listák hajszálvonalakkal tagolva, nem kártyarácsban; kártya csak ott, ahol egy egység valóban önálló (folytatás, áttekintés, feladat).
- **Egy kiemelőszín.** Tintakék (`--accent`) csak haladásjelzőn, linken, aktuális állapoton és fókuszon. Az elsődleges gomb majdnem fekete pirula.
- **Visszajelzés-színek csak visszajelzésre** (helyes/hibás, sikerült/nem sikerült).
- **Nincs emoji a felületen.** Egységes, 1.6-os vonalvastagságú SVG-ikonkészlet (`SVGP` / `SV()` az app.js-ben).
- **Rövid, visszafogott mozgás:** oldalváltáskor finom beúszás, haladássáv-növekedés, lenyíló felfedés; `prefers-reduced-motion` mindent kikapcsol.

## Tokenek (világos / sötét)
| Szerep | Világos | Sötét |
|---|---|---|
| Háttér | `#f8f7f4` | `#121211` |
| Felület (kártya) | `#ffffff` | `#191918` |
| Másodlagos felület | `#f0eee9` | `#1f1f1d` |
| Szöveg | `#1b1a18` | `#eeece7` |
| Másodlagos szöveg | `#46443f` | `#c9c6bf` |
| Halvány szöveg | `#68655f` | `#9d9991` |
| Hajszálvonal | `#e8e5df` | `#2a2927` |
| Kiemelés | `#3150c8` | `#95a8ff` |

Minden szövegpár legalább 4,5:1 kontrasztú (a füsttesztek ellenőrzik).

## Betűk
- **Inter** (változó vastagság) – felület, címek, olvasószöveg.
- **Literata** – csak irodalmi szöveg, forrásszöveg, idézet, mintaesszé.

Skála: h1 `clamp(2rem, …, 2.875rem)` / 650 / −0.034em; h2 1.375rem / 620; h3 1.0625rem / 600; törzs 1rem; olvasószöveg 1.0625rem, 1.72 sorköz, max. 68ch; metaadat 0.8125rem.

## Elrendezés
- Fejléc 60 px, áttetsző, elmosott háttér.
- Asztali nézet (≥ 980/1000 px): 232 px oldalmenü + max. 880 px tartalom; a magyar leckeoldalon 1360 px felett oldalsó tartalomjegyzék.
- Mobil: alsó fülsáv, 20 px oldalmargó, minden érintési célpont ≥ 44 px.

## Fő komponensek
`.resume` (folytatás), `.overview` + `.ring` (haladás), `.subjects` / `.subject` (területek, témakörök), `.rowlink` (lista sor nyíllal), `.quicklinks` (gyors elérés), `.sechead` (szakaszcím + link), `.btn` (+ `.secondary`/`.ghost` vagy `.primary`), `.badge`/`.chip`, `.notice`, `.callout`, `details` (hajszálvonalas lenyíló).

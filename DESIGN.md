# Tervezési rendszer – érettségi (6. változat)

Egy márka, két hangulat. A magyar és a töri oldal ugyanazt a vázat, mozgásnyelvet és komponenskészletet használja, de mindegyiknek saját palettája, címbetűje és légköre van. Ha egy közös elemen változtatsz, vezesd át a másik oldalon is.

## Közös váz
- **Lebegő kapszula-menü**: sötét, áttetsző, elmosott pirula a lap tetején (márkajel + fő menüpontok + keresés + téma + teljes képernyős menü). Mobilon alul lebegő fülsáv.
- **Teljes képernyős menü**: mélyszínű háttér, nagy címbetűs menüpontok, beúszó animációval; alján link a másik tantárgyra.
- **Márkajel**: kerek jel dőlt „é”-vel, mellette dőlt *érettségi* (Instrument Serif) és mono tantárgycímke.
- **Mono mikrocímkék** (Geist Mono, verzál, 0,12em ritkítás): rovatcímek, metaadatok, számok.
- **Gömbök**: lassan sodródó, elmosott színes körök a nyitóképek mögött; görgetéskor parallaxszal halványulnak (`animation-timeline: scroll()`, ahol támogatott).
- **Koncentrikus gyűrűk**: a haladás ábrája, egy gyűrű = egy terület / korszak (magyar: 3, töri: 7).
- **Papírtextúra**: finom zajréteg az egész oldalon.
- **Szerkesztőségi szerkezet**: konténerek helyett vastag felső vonal + hajszálvonalas sorok; mutatók (01, 02 …) csak valódi sorrendnél.
- **Mozgás**: oldalváltáskor beúszás, görgetésre előtűnő szakaszok (`.rv`), futó szalag, gyűrűk felrajzolódása. `prefers-reduced-motion` mindent kikapcsol; alapállapotban minden látszik.

## Irodalom – „Folyóirat”
| Szerep | Világos | Sötét |
|---|---|---|
| Papír | `#f4eee4` | `#14110e` |
| Szöveg | `#1e1a16` | `#f1e9dd` |
| Gránát (kiemelés) | `#8b2335` | `#ec9aa5` |
| Okker / zsálya | `#a8701c` / `#5f6e55` | `#e0ad5a` / `#a9b898` |
| Mélyszín (sávok) | `#2a1519` | `#241114` |

Címbetű: **Instrument Serif** (nagy, dőlt kiemelésekkel). Olvasószöveg: **Literata**. Felület: **Inter**.
Jellegzetes elemek: címlap napi memoriter-idézettel, futó szerzőszalag, római számos mai terv, tartalomjegyzék, iniciálé, sötét szerzőkártya.

## Történelem – „Archívum”
| Szerep | Világos | Sötét |
|---|---|---|
| Kő | `#ece8df` | `#0c1311` |
| Szöveg | `#121917` | `#ece6d8` |
| Múzeumzöld (kiemelés) | `#1d5a4c` | `#7fc8b0` |
| Borostyán / rozsda | `#c18a2c` / `#93402a` | `#e0ae5c` / `#d27a5f` |
| Mélyszín (nyitókép) | `#0f1d19` | `#08110e` |

Címbetű: **Archivo** keskeny (font-stretch 62–70%), verzál. Kiemelés: dőlt Instrument Serif. Dátumok: Geist Mono.
Jellegzetes elemek: sötét, filmes nyitókép rácsvonalakkal, évszám-szalag, hét korszak tárlatcímkékként, körvonalas évszámok a fejezetek élén, napló-számok.

## Szabályok
- Minden szövegpár legalább 4,5:1 kontrasztú (a füsttesztek ellenőrzik).
- Érintési célpont ≥ 44 px; nincs vízszintes görgetés.
- Az olvasószöveg legfeljebb ~66–68 karakter széles.
- Betűk: mind SIL Open Font License, beágyazva (internet nélkül is működik).

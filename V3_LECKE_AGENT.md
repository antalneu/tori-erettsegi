# v3 lecke-ügynök: tanári diák összevetése + javítás + visszakérdezések + atlasz

Projekt: /home/claude/tort (magyar középszintű történelem érettségi tanulóoldal). Minden szöveg MAGYARUL, diáknak, tegezve.
Előbb olvasd el: /home/claude/tort/AGENT_COMMON.md és SCHEMA.md 2. szakasz (lecke-séma). A leckéid a megadott `src/data/leckek-*.json` fájlban vannak.

## Bemenetek
- **A tanár PowerPoint-jainak kinyert szövege:** `/home/claude/tanar/txt/*.txt` (142 fájl, évfolyam/témakör/óra szerint elnevezve, pl. `11._évfolyam_5._..._5._Trianon.txt`). Válaszd ki a leckéidhez tartozókat (fájlnév alapján; `grep -l` is segít). Az „Emelt szint” mappák anyagai nem kötelezők középszinten – csak akkor vedd figyelembe, ha a követelmény középszintű pontja érinti.
- **Történelmi atlasz** (Oktatási Hivatal, az érettségin használható): tartalomjegyzék `src/data/atlasz.json` (`oldal` = az atlasz nyomtatott oldaljele, pl. "18b"); oldalképek belső ellenőrzéshez: `/home/claude/atlasz/png/p-NN.jpg`, ahol NN = nyomtatott oldalszám + 2 (pl. 18b → p-20.jpg). A Read eszközzel megnézheted.

## Feladat leckénként (egyenként, és mindegyiket azonnal mentsd!)
1. **Összevetés a tanár diáival.** Jegyezd fel:
   a) amit a tanár tanít/hangsúlyoz (és a követelmény középszintjén releváns), de a leckénkből hiányzik vagy gyenge (fogalom, személy, évszám, ok-okozat, összefüggés, térképi elem);
   b) ellentmondásokat (évszám, állítás) – döntsd el ellenőrzéssel: hivatalos anyagok (követelmény, útmutatók) > hiteles webforrás (en.wikipedia, britannica, egyetemi/múzeumi oldal). Ha a tanár diája téves, a leckénk marad (jelentsd!); ha a leckénk téves, javítsd;
   c) mit jelöl a tanár kifejezetten érettséginek (pl. „12 feladat, esszé, szóbeli”), és ez megjelenik-e nálunk.
2. **Javítsd a leckét** a fentiek alapján – SAJÁT szavaiddal. A tanár diáinak mondatait, felsorolásait, táblázatait, szerkezetét és képeit NEM másolhatod (a diák csak összevetésre szolgál). Új tényt csak ellenőrizve vegyél fel, a `forrasok` mezőbe írd a forrást. A hosszú bekezdéseket bontsd rövidebbekre (legfeljebb 3–4 mondat), a kulcsszavakat emeld ki **félkövérrel** – a tartalom ne vesszen el.
   A `onellenorzes.gyors` és `.feladatok` meglévő elemeinek `id`-ját NE változtasd és ne töröld őket (a diákok mentett haladása ezekhez kötődik); újat csak a tömb VÉGÉRE tehetsz új id-val (g6, g7… / f4…).
3. **Atlasz-hivatkozás:** adj a leckéhez `"atlasz": [{"oldal": "18b", "cim": "…"}]` mezőt az 1–4 legfontosabb atlasztérképpel (a `cim` pontosan az atlasz.json-ból). Ha a leckében térképi elemre hivatkozol, ellenőrizd az atlasz oldalképén (pl. melyik terület hova került).
4. **Visszakérdezések:** írd meg a `src/data/miniquiz/<lecke-id>.json` fájlt – minta: `src/data/miniquiz/vilaghaboruk-trianon.json` (pontosan ez a séma). 8–10 kérdés, a `lepes` 0–5 között elosztva (lépésenként 1–2; 0=Áttekintés, 1=Fogalmak, 2=Módszer, 3=Kidolgozott példák, 4=Gyakori hibák, 5=Összefoglalás), legalább 3 különböző típus (`valaszt`, `igazhamis`, `parosit`, `sorrend`, `hianyzo`); ha a leckében van ≥3 dátumozott esemény, legyen egy `sorrend` (az `elemek` időrendben, `ev` mezővel); legyen egy `parosit` is. Minden kérdés a lecke (már ellenőrzött) tartalmára épüljön; a rossz válaszlehetőségek legyenek hihetőek, de egyértelműen rosszak; ne legyen csapda vagy kétértelműség. A `magyarazat` 1–2 mondat, és mondja meg, miért jó a jó válasz (gyakori tévedésnél azt is, miért rossz a tipikus rossz válasz). A „Gyakori hibák” lépés kérdései a lecke `hibak` tartalmára épüljenek.
5. **Napló:** `/tmp/v3/<csoport>/log.md` – leckénként: mit adtál hozzá/javítottál, a tanárral való eltérések, ellenőrizetlen tételek.

## Ellenőrzés a végén
`python3 /home/claude/tort/scripts/validate.py` – a rád vonatkozó (leckéid, kvízfájljaid) hibák száma 0 legyen. A közös fájlokat (fogalomtar, szemelyek, idovonal) csak akkor módosítsd, ha egyértelmű hibát találsz – célzott Python-szkripttel (betölt → id javít → azonnal visszaír).

## Jelentés (tömören, magyarul)
Leckénként 2–4 sor: mi került be a tanár anyagai alapján, kvízkérdések száma; külön lista: **a tanár diáiban talált valószínű tévedések** (fájl + dia + mi a helyes + forrás) és **a leckénkben talált és javított hibák**; ellenőrizetlen tételek.

# Feladat: saját vázlatábrák a leckékhez (tankönyv alapján ellenőrizve)

Projekt: /home/claude/tort (középszintű történelem érettségi tanulóoldal). A leckék: src/data/leckek-*.json (a lecke `id`-ja alapján keresd meg), meta: src/data/tematika.json.
Segédanyag: az Oktatási Hivatal 9–12. évfolyamos történelem tankönyveinek szövege oldalanként:
/home/claude/tk/txt/tbNN_pPPP.txt (NN = 09, 10, 11, 12; PPP = PDF-oldalszám). Keresés: `grep -l "kulcsszó" /home/claude/tk/txt/tb11_*.txt`.
Ha egy oldal képét látnod kell: `python3 -I -c "import pymupdf;d=pymupdf.open('/mnt/user-data/uploads/OH-TOR11TB__teljes.pdf');d[PPP-1].get_pixmap(dpi=70).save('/tmp/x.png')"` majd Read /tmp/x.png. (Csak nézd meg, ne másold!)

## Szabályok (kötelező)
- A tankönyv ábráit, szövegét NEM másolhatod. A tankönyvet arra használod, hogy (1) lásd, milyen összefüggéseket érdemes ábrán megmutatni, (2) ellenőrizd a tényeket. Az ábra szerkezete és minden szövege a saját megfogalmazásod, egyszerűbb, mint a tankönyvé.
- Minden tény (évszám, név, szám, intézmény, jogkör) egyezzen a tankönyvvel ÉS a lecke szövegével. A `forras` mezőbe írd a tankönyvi oldalt, ahol ellenőrizted: pl. "OH-TOR11TB, 123. o. (PDF-oldal)". Ha a tankönyv és a lecke eltér, ne találgass: írd a jelentésedbe (lecke id, mi tér el, oldal), és az ábrába csak azt tedd, ami vitathatatlan.
- Ellenőrizetlen tényt nem írhatsz. Ha valamit nem találsz a tankönyvben, hagyd ki.
- Középszint: csak érettségin kérhető, lényeges tartalom. Rövid feliratok: `nev` ≤ 40 karakter, `leiras` ≤ 110 karakter.
- Magyar helyesírás, szép, közérthető szöveg 16–18 éveseknek.

## Mennyiség
Leckénként 1–2 ábra (ahol van értelmes szerkezet, kettő; különben egy). Ne ismételd a lecke meglévő „Mi miért történt?” ok–okozat láncát (`miert` mező) – az már van ábrán.

## Kimenet
Leckénként egy fájl: src/data/abrak/<lecke-id>.json (hozd létre a mappát, ha nincs). Minden lecke után azonnal ments (inkrementálisan), ne a végén egyszerre.

```json
{
  "lecke": "vilaghaboruk-trianon",
  "abrak": [
    {
      "id": "a1",
      "tipus": "szerkezet | piramis | folyamat | osszevetes | adat",
      "cim": "Az ábra címe (≤ 70 karakter)",
      "lepes": 1,
      "magyarazat": "1–2 mondat: mit mutat az ábra, mire figyelj.",
      "kerdes": "Egy gondolkodtató kérdés az ábráról (nem kötelező).",
      "forras": "OH-TOR11TB, 250–251. o. (PDF-oldal)",
      "...": "a típusnak megfelelő mezők, lásd lent"
    }
  ]
}
```
`lepes`: melyik leckelépésnél jelenjen meg (1 Áttekintés, 2 Fogalmak, 3 Módszer, 4 Kidolgozott példák, 6 Összefoglalás). Alapértelmezés 1.

### Típusok
1. **szerkezet** – államszervezet, intézményrendszer, hatalmi viszonyok. Felülről lefelé szintek, szintenként 1–4 doboz; két szint között egy összekötő felirat.
```json
"szintek": [ {"elemek": [{"nev": "Népgyűlés", "leiras": "minden felnőtt athéni férfi polgár"}]},
             {"elemek": [{"nev": "Ötszázak tanácsa"}, {"nev": "Sztratégoszok (10)"}]} ],
"kotok": [ {"felirat": "választja / sorsolja", "irany": "le"} ]
```
`kotok` hossza = `szintek` hossza − 1. `irany`: "le" | "fel" | "mindket". Opcionális doboz-mező: `"kiemel": true` (egy fő elem kiemelése).

2. **piramis** – társadalmi rétegek, hierarchia (felülről a legszűkebb réteg).
```json
"retegek": [ {"nev": "Király", "leiras": "..."}, {"nev": "Főpapok, bárók"}, {"nev": "Jobbágyok", "leiras": "..."} ]
```
3–6 réteg.

3. **folyamat** – időben egymást követő szakaszok, lépések (3–7 elem). Ne az idővonal ismétlése legyen, hanem szakaszolás vagy működési folyamat (pl. törvényalkotás menete, hadjárat szakaszai).
```json
"lepesek": [ {"ev": "1848. március 15.", "nev": "Pesti forradalom", "leiras": "..."} ]
```
`ev` nem kötelező.

4. **osszevetes** – két-három dolog összevetése szempontok szerint (pl. Athén–Spárta, kapitalista–szocialista gazdaság, Rákosi–Kádár).
```json
"oszlopok": ["Athén", "Spárta"],
"sorok": [ {"szempont": "Államforma", "ertekek": ["demokrácia", "oligarchia"]} ]
```
2–3 oszlop, 3–6 sor; `ertekek` hossza = `oszlopok` hossza.

5. **adat** – számadatok vízszintes oszlopdiagramja (pl. terület és népesség Trianon előtt/után). Csak tankönyvben szereplő, pontos számokkal!
```json
"egyseg": "ezer km²",
"adatok": [ {"nev": "Magyar Királyság (Horvátország nélkül)", "ertek": 282}, {"nev": "Trianon után", "ertek": 93} ]
```
2–8 adat, `ertek` szám.

## Leadás
A végén egy rövid jelentés (magyarul): hány lecke / ábra készült, a tankönyv és a lecke közti eltérések listája (lecke id, eltérés, tankönyvi oldal), és amit nem tudtál ellenőrizni. A meglévő leckefájlokat, kódot NE módosítsd.

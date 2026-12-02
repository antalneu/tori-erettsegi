# Adatséma – Történelem középszintű érettségi tanulóoldal

Minden tartalom MAGYARUL. Minden fájl UTF-8 JSON, a `src/data/` alatt. Minden ügynök CSAK a saját fájljait írja.

## Közös szabályok (mindenkire kötelező)

1. **Nincs ellenőrizetlen tény.** Évszám, személy, esemény, törvény, szám, pontszám, időtartam csak akkor kerülhet be, ha
   (a) szerepel a hivatalos anyagokban: `/home/claude/tort/pdf/kovetelmeny_2024.pdf` (részletes vizsgakövetelmény),
   `pdf/k_tort_*_fl.pdf` (feladatlapok), `pdf/k_tort_*_ut.pdf` (javítási útmutatók); szövegük: `pdftotext -layout`;
   vagy (b) WebSearch/WebFetch-csel megerősítetted hiteles forrásból (pl. hu.wikipedia.org, britannica.com, mek.oszk.hu,
   arcanum/rubicon cikkek, egyetemi/múzeumi oldalak, jogszabálytár). A forrást rögzítsd a `forrasok` mezőben.
   Ami nem ellenőrizhető: hagyd ki, vagy tedd az adott fájl `ellenorizetlen` tömbjébe (rövid leírással) – a döntést a végső jelentés listázza.
   Hatékonyság: egy kereséssel több adatot is ellenőrizz (pl. egy uralkodó Wikipédia-szócikke), a keresések legyenek párhuzamosak.
2. **Jogi szabályok.** Kereskedelmi tanulóplatformok (pl. tételgyűjtemény-oldalak, érettségi-felkészítő cégek) szövegét, ábráit,
   összefoglalóit NEM másolhatod és nem fogalmazhatod át szorosan. Forrásszövegből csak közkincs vagy max. 15 szavas, pontosan
   hivatkozott idézet. A javítási útmutató szövegét NE másold – a megoldásokat saját szavaiddal írd, a hivatalos részpontokkal.
   A feladatlapok szövegét NE gépeld be megjelenítésre (csak a `kereso` mezőbe, kereséshez).
3. **Stílus.** Diáknak szól (17–18 év), tegező, világos, tömör. Szövegmezőkben egyszerű jelölés használható:
   `**félkövér**`, `*dőlt*`, bekezdés = üres sor (`\n\n`), lista = sor eleji `- `. HTML nem.
4. **Évszám-formátum.** Szövegben: `1222`, `Kr. e. 490`, `1848–1849` (nagykötőjel –), `Kr. e. 27 – Kr. u. 14`.
   Gépi mezőben (`ev`, `veg`): egész szám, időszámításunk előtt negatív (Kr. e. 490 → -490). Évszázad: `ev` az első év (pl. Kr. e. 6. sz. → -600, `pontossag: "szazad"`).
5. **Azonosítók** kisbetűs, ékezet nélküli slugok (`[a-z0-9-]`). A leckeazonosítókat a `tematika.json` rögzíti – mást ne találj ki.

## 1. `tematika.json` – követelmény-ügynök
```json
{
  "forras": "Történelem részletes érettségi vizsgakövetelmény (közzétéve 2021.07.16., alkalmazandó 2022.01.01-től)",
  "kompetenciak": [{"id":"1.3","csoport":"Ismeretszerzés és forráshasználat","cim":"Forráselemzés","kozepszint":"..."}],
  "temakorok": [
    {"id":"t1","sorszam":1,"cim":"Az ókor","korszak":"okor",
     "temak":[{"id":"1.1","cim":"Politika","kozepszint":"Az athéni államszervezet és működése demokrácia virágkorában"}]}
  ],
  "leckek": [
    {"id":"okor-athen-demokracia","temakor":"t1","sorrend":1,"cim":"Az athéni demokrácia","kovetelmenyek":["1.1"],
     "korszak_ugynok":"okor-kozepkor","modszer_tipus":"forras"}
  ],
  "lexika": {"forras":"...","ellenorizve":true,
     "temakorok":{"t1":{"fogalmak":[],"szemelyek":[],"evszamok":[],"topografia":[]}}},
  "szobeli_temateruletek": ["Gazdaság, gazdaságpolitika, anyagi kultúra", "..."],
  "vizsgaleiras": {"kozep_irasbeli_perc":180, "...": "a követelményből"},
  "ellenorizetlen": []
}
```
- Minden középszintű követelménypont (`temak[].id`, a középszint oszlop nem üres) legalább egy leckéhez rendelve. 30–50 lecke.
- `korszak_ugynok` ∈ `okor-kozepkor`, `kora-ujkor`, `ujkor`, `vilaghaboruk`, `hideghaboru-jelenkor`.
- `modszer_tipus` ∈ `forras`, `terkep`, `tablazat`, `kep`, `rovid`, `esszé` helyett `esszé` NE – használd: `kifejtos`. Változatosan oszd el.
- `lexika`: a középszinten számon kérhető fogalmak/személyek/évszámok/topográfia a 2020-as kerettanterv szerint (ha elérhető), különben `ellenorizve:false` és magyarázat.

## 2. `leckek-<korszak_ugynok>.json` – korszak-ügynökök (tömb)
```json
[{
  "id":"okor-athen-demokracia",
  "attekintes":{"cel":"...","erettsegi":"Hol jön elő az érettségin (feladattípusok, hivatalos feladat példák)","elofeltetelek":["lecke-id"]},
  "jellemzes":"A korszak/téma jellemzése (1–2 bekezdés)",
  "miert":[{"ok":"...","okozat":"..."}],
  "kovetkezmenyek":["..."],
  "osszefuggesek":{"magyar":"...","egyetemes":"..."},
  "fogalmak":[{"nev":"népgyűlés","def":"..."}],
  "szemelyek":[{"nev":"Periklész","evek":"Kr. e. 5. sz.","szerep":"..."}],
  "evszamok":[{"ev":"Kr. e. 508","esemeny":"Kleiszthenész reformjai"}],
  "modszer":{"tipus":"forras","cim":"Hogyan elemezz szöveges forrást?","lepesek":["..."],"tipp":"..."},
  "peldak":[{"feladat":"saját, kitalált érettségi-szerű feladat (forrás: saját összefoglaló vagy közkincs rövid idézet)","lepesek":["..."],"megoldas":"..."}],
  "hibak":[{"hiba":"...","helyesen":"..."}],
  "osszefoglalas":["..."],
  "onellenorzes":{
    "gyors":[{"k":"kérdés","v":"válasz"}],
    "feladatok":[{"szint":"alap|kozepes|erettsegi","kerdes":"...","tippek":["...","..."],"megoldas":"..."}]
  },
  "forrasok":[{"allitas":"mire","hol":"kovetelmeny | K2612 ut 5. o. | https://..."}],
  "ellenorizetlen":[]
}]
```
- Lépések a 7 lépéses lecke-szerkezetre: Áttekintés → Fogalmak → Módszer → Kidolgozott példák → Gyakori hibák → Összefoglalás → Önellenőrzés.
- Mennyiség leckénként: 5–10 fogalom, 3–8 személy, 4–10 évszám, 3–6 ok-okozat, 2 kidolgozott példa, 3–5 hiba, 5–8 összefoglaló pont,
  5 gyors kérdés, 3 saját feladat (1 alap, 1 közepes, 1 érettségi szintű), mindegyikhez 2 tipp.
- A `feladatok` tömb SORRENDJE a mentett haladás kulcsa (`leckeid:index`) – később csak a végére fűzz.

## 3. `idovonal.json`, `fogalomtar.json`, `szemelyek.json` – idővonal-ügynök
```json
// idovonal.json
[{"id":"e-1222-aranybulla","ev":1222,"veg":null,"cimke":"1222","pontossag":"ev|szazad|evtized",
  "cim":"II. András kiadja az Aranybullát","temakor":"t2","tema":"politika|gazdasag|tarsadalom|vallas-kultura|haboru|nemzetkozi",
  "magyar":true,"lecke":"kozepkor-arpad-kor","kulcs":true,"forras":"kovetelmeny | https://..."}]
// fogalomtar.json
[{"id":"aranybulla","nev":"Aranybulla","def":"...","temakor":"t2","leckek":["..."],"forras":"..."}]
// szemelyek.json
[{"id":"ii-andras","nev":"II. András","evek":"ur. 1205–1235","szerep":"...","temakor":"t2","leckek":["..."],"forras":"..."}]
```
`kulcs:true` = a kerettantervi/követelménybeli kötelező évszám (ezek kerülnek az évszám-gyakorlóba és a kártyákba).

## 4. `terkepek.json` + `src/maps/*.svg` – térkép-ügynök
```json
[{"id":"romai-birodalom","cim":"A Római Birodalom legnagyobb kiterjedése","temakor":"t1","leckek":["..."],
  "svg":"maps/romai-birodalom.svg","alt":"rövid leírás képernyőolvasónak",
  "figyelj":["Mit figyelj meg? 1. pont","..."],"jelmagyarazat":[{"szin":"--map-a","cimke":"..."}],"forras":"..."}]
```
SVG: saját rajz (pl. Natural Earth közkincs partvonal + saját, közelítő történelmi határ-poligonok), `viewBox`, szélesség nélkül,
színek CSS-változókkal (`var(--map-land)`, `var(--map-sea)`, `var(--map-a)`…`var(--map-e)`, `var(--map-line)`, `var(--map-text)`), hogy sötét módban is működjön.

Feliratok: az asztali (800 egység széles) rajzon egyetlen felirat sem fedhet másikat, és nem lóghat ki a rajzból. Keskeny kijelzőn a `fitMapLabels()` felnagyítja a feliratokat, kis eltolással szétválasztja őket (az elforgatott folyó- és tengerneveket valódi, elforgatott alakjukkal számolva), ami így sem fér el: a víz- és mellékfeliratok elmaradnak, a többi helyére számjelölő kerül, a név pedig a térkép alatti számozott listába. A rajzból kilógó felirat is ütközésnek számít. Ha egy SVG-t kézzel javítasz, a `scripts/maps/specs.py` megfelelő hívását is igazítsd (`dx`, `dy`, `pos`), hogy újrarajzoláskor ne vesszen el.

## 5. `feladatok-megoldas-<kod>.json` – hivatalos-feladat ügynökök
A feladatlista és képek a `src/data/feladatok-index.json`-ban (a fő szál készíti: id, kod, sorszam, resz, oldalak, kepek, kereso).
Az ügynök kiegészítése:
```json
[{"id":"K2612-07","cim":"A kiegyezés (komplex tesztfeladat)","temakor":"t4","lecke":"ujkor-kiegyezes","altema":"4.4",
  "pont":4,"tipus":"forras|terkep|tablazat|kep|rovid|komplex|kifejtos-rovid|kifejtos-hosszu",
  "ut_oldalak":[5],
  "megoldas":[{"jel":"a)","valasz":"saját megfogalmazás","pont":1}],
  "kifejtos":{"vazlat":["..."],"szempontok":[{"szempont":"Tájékozódás térben és időben (T)","pont":2,"elemek":["saját szavakkal..."]}]},
  "tipp":"hol szoktak pontot veszíteni"}]
```

## 6. `szobeli.json` – szóbeli-ügynök (20–22 tétel, NEM hivatalos, a követelményből)
```json
{"megjegyzes":"...","tetelek":[{"id":"sz01","cim":"...","teruleta":"Nemzetközi konfliktusok és együttműködés","magyar":true,"1849_utan":false,
 "leckek":["..."],"vazlat":["..."],"fogalmak":["..."],"evszamok":["..."],"szemelyek":["..."],
 "forrastipusok":["szöveges forrás","térkép","..."],
 "idobeosztas":[{"perc":"0–1","mit":"..."}],  // 15 perces felelet
 "kerdesek":["tipikus kérdés"],"hibak":["tipikus hiba"]}]}
```

## 7. `gyakorlas.json`, `strategia.json` – feladattípus/stratégia-ügynök
Feladattípusonkénti gyakorló modulok (forráselemzés, térkép, táblázat/diagram, kép, rövid válasz, kifejtős/esszé) + esszésablon,
vázlatminta, javítókulcs-szempontok (az útmutató általános része alapján, saját szavakkal), tipikus pontvesztések, önértékelő checklist,
hibadiagnózis-kérdések; vizsgastratégia (időbeosztás, választás szabályai, mi ér pontot, szóbeli). Részletes séma az ügynök utasításában.

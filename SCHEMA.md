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
  "reszletek":[{"cim":"csoport címe","pontok":["kiegészítő tény **kiemeléssel**"]}],
  "forrasok":[{"allitas":"mire","hol":"kovetelmeny | K2612 ut 5. o. | https://..."}],
  "ellenorizetlen":[]
}]
```
- `reszletek` (nem kötelező): alcímes részletek, amelyek a Tananyag szakaszban, a `jellemzes` szövege után, „Bővebben” alatt összecsukva jelennek meg (a régi `/reszletek` és `/korszak` mélylink ide visz). A Sárgakönyv alapján kiegészített, saját szavakkal megírt, tankönyvi alapismerettel egyeztetett részletek; a Sárgakönyv hibáit a pontban dőlt zárójeles megjegyzés jelzi. Forrását a `forrasok` „Részletesebben fejezet …” eleme rögzíti.
- A tanár órai vázlataiból (a PPT-k pirossal kiemelt részeiből) származó, a leckéből hiányzó, ellenőrzött tények saját szavakkal a meglévő `reszletek` csoportokba kerülnek (témájuk szerint; ha egyik sem illik, új, tematikus csoportba) — külön „tanári” blokk nincs. A végére kerülhet a „Tanári tipp: erre figyelj az érettségin” csoport (`"tipus":"tipp"`, kiemelt dobozként jelenik meg). Forrásuk a `forrasok` `"hol":"tanari-ppt"` eleme; ahol a tanári vázlat téved, a helyes adat kerül a leckébe, az eltérés az `ellenorizetlen` listába.
- `jellemzes`: 1–2 **kulcsmondat** `==…==` jelöléssel – a lecke kiemelősávjának „Kulcsgondolatok” kategóriája (sárga aláhúzás). A jelölés nem vághat ketté `**…**` részt. Az évszámokat, a `szemelyek` neveit és a `fogalmak` kifejezéseit a felület magától emeli ki, ezeket nem kell jelölni.
- A lecke hat szakasza: Lényeg → Tananyag → Így csináld → Ellenőrizd magad → Érettségi feladatok → Kapcsolódik; a mezőtérkép a magyar tároló `docs/redesign/phase4/CONTRACT.md` fájljában. A mentett haladás a régi 7 lépés alakját őrzi. Ugyanaz a tény egy mezőben szerepeljen.
- Mennyiség leckénként: 5–10 fogalom, 3–8 személy, 4–10 évszám, 3–6 ok-okozat, 2 kidolgozott példa, 3–5 hiba, 3–5 összefoglaló pont,
  5 gyors kérdés, 3 saját feladat (1 alap, 1 közepes, 1 érettségi szintű), mindegyikhez 2 tipp.
- A `feladatok` tömb SORRENDJE a mentett haladás kulcsa (`leckeid:index`) – később csak a végére fűzz.

## 3. `idovonal.json`, `fogalomtar.json`, `szemelyek.json` – idővonal-ügynök
```json
// idovonal.json – év szerint rendezve; azonos éven belül a bejegyzések sorrendje az időrend (a validate.py ellenőrzi)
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
  "figyelj":["Mit figyelj meg? 1. pont","..."],
  "jelmagyarazat":[{"szin":"--map-a","cimke":"...","jel":"nyil|vonal|szaggatott|hatar-regi|hatar-uj|csata|csillag|kozpont|sraff|terulet-f|terulet-ex","kiemel":true}],"forras":"..."}]
```
SVG: saját rajz (pl. Natural Earth közkincs partvonal + saját, közelítő történelmi határ-poligonok), `viewBox` (800 egység széles), szélesség nélkül.
**Szín csak osztállyal / CSS-változóval** (`var(--map-*)`, lásd DESIGN.md „Térképek”), rögzített hex szín nem lehet – a `validate.py` hibát jelez rá. Osztályok: `m-sea`, `m-land`, `m-lake`, `m-riv`, `m-bord`, `m-reg a–e|f` (+`ex`), `m-hatch` + `pattern.hp`, `m-old`, `m-new`, `m-front` (+`curtain`), `m-route a–e` (+`dash`), `marker.mk`, `m-pt` (+`cap`), `m-pt-in`, `m-battle`, `m-star`, `m-lbl` + `big|country|region|sea|city|small|note` (+`b`, `opt`).
- `jel` hiányában a jelmagyarázat-minta területi kitöltés (`--map-mix-<betű>` keveréssel, mint a térképen).
- **Kiemelés:** térképenként legfeljebb egyféle elem kaphat `key` osztályt (narancs; útvonalnál a nyílhegy `mk key`), és pontosan a hozzá tartozó jelmagyarázat-sor kap `"kiemel": true`-t. A `validate.py` ellenőrzi.
- **Feliratméret:** öt lépcső – 15 / 13 / 12 / 11 / 10 egység (nagy terület / ország / táj, víz / város, megjegyzés / kisebb hely, csata). 10 alá nem megy.
- **Évszám:** a 3–4 jegyű szám, évszám-tartomány és a „Kr. e.” utáni szám `<tspan class="y">`-ba kerül (Geist Mono); a többsoros feliratok sorai `<tspan x dy>` elemek maradnak. A `render.py` `years()`/`tspans()` ugyanezt állítja elő.
- **Jelek:** város `r="3"`, főváros `r="3.6"` + belső `r="1.4"`, csata ±4 egységes X, csillag 9 egység.

Feliratok: az asztali (800 egység széles) rajzon egyetlen felirat sem fedhet másikat, és nem lóghat ki a rajzból. Keskeny kijelzőn a `fitMapLabels()` felnagyítja a feliratokat, kis eltolással szétválasztja őket (az elforgatott folyó- és tengerneveket valódi, elforgatott alakjukkal számolva), ami így sem fér el: a víz- és mellékfeliratok elmaradnak, a többi helyére számjelölő kerül, a név pedig a térkép alatti számozott listába. A rajzból kilógó felirat is ütközésnek számít. Pontjelet sem takarhat felirat. Ha a számjelölő nem fér a helye mellé, vékony mutatóvonal köti oda. Ha egy SVG-t kézzel javítasz, a `scripts/maps/specs.py` megfelelő hívását is igazítsd (`dx`, `dy`, `pos`, `key`), hogy újrarajzoláskor ne vesszen el.

## 5. `feladatok-megoldas-<kod>.json` – hivatalos-feladat ügynökök
A feladatlista és képek a `src/data/feladatok-index.json`-ban (a fő szál készíti a `scripts/crop_tasks.py`-jal: id, kod, sorszam, resz, oldalak, kepek, kereso).
14 feladatsor: 2020 május – 2026 október. A 2023-ig tartó sorok kódja a PDF-ben „K” nélkül áll (pl. 2212), az azonosítóban „K2212”. A `rend` 1 (2020 tavasz) … 14 (2026 ősz); az app a legújabbat mutatja elöl.

**2020–2023:** szerkezetük azonos a mostanival, de a 2023-ig érvényes követelményre készültek. 2026 decembere óta ezekhez is van saját kidolgozás (ugyanaz a forma, mint a 2024–2026-os soroknál, lásd lent); a `csak_besorolas` jelölés így már egyetlen feladatnál sem szerepel, de a validátor továbbra is kezeli. A régi besorolási forma:
```json
{"id":"K2212-15","cim":"A tatárjárás – hosszú esszé","temakor":"t2","lecke":"kozepkor-aranybulla-tatarjaras","leckek":["…"],"altema":"2.5",
 "tipus":"kifejtos-hosszu","pont":33,"ut_oldalak":[10,11],"hivatalos_cim":"Tatárjárás","csak_besorolas":true,
 "megj":"…"}
```
**Kihagyott feladatok:** ha egy régi feladat témája a 2024-től érvényes középszintű követelményben nincs (vagy csak emelt szintű), a feladat nem kerül az oldalra. A listájuk a `scripts/kihagyott-feladatok.json` (id → sor, rész, sorszám, pont, cím, ok); jelenleg 9 feladat 5 feladatsorból. A `crop_tasks.py` ezeket kihagyja az indexből, a `validate.py` a hiányukat elfogadja (a sorszámok a kihagyottakkal együtt 1–16, az I. rész pontösszege ennyivel kevesebb), és hibát jelez, ha egy feladat `"kivul":true` jelöléssel mégis az adatban maradna. Az app a hiányos feladatsorokat nem kínálja próbaérettséginek (`FULL_SET`, `PROBA_SETS`).
A `leckek` további leckék (a lecke oldalán és a szűrőben is megjelenik). `csak_besorolas` esetén a feladat oldalán a „Megoldás” helyett a hivatalos útmutató `ut_oldalak` oldalára mutató link áll, és az esszéíróban egyetlen összpontszám adható. A „Gyakran jön” jelölés: a lecke a feladatsorok legalább felében szerepelt (`setsForLesson`).

**Kidolgozott megoldás (mind a 14 feladatsor):**
Az ügynök kiegészítése:
```json
[{"id":"K2612-07","cim":"A kiegyezés (komplex tesztfeladat)","temakor":"t4","lecke":"ujkor-kiegyezes","altema":"4.4",
  "pont":4,"tipus":"forras|terkep|tablazat|kep|rovid|komplex|kifejtos-rovid|kifejtos-hosszu",
  "ut_oldalak":[5],
  "megoldas":[{"jel":"a)","valasz":"saját megfogalmazás","pont":1}],
  "kifejtos":{"vazlat":["..."],"szempontok":[{"szempont":"Tájékozódás térben és időben (T)","pont":2,"elemek":["saját szavakkal..."]}]},
  "tipp":"hol szoktak pontot veszíteni"}]
```

## 6. `szobeli.json` – az iskola kihirdetett szóbeli témakörei (20 tétel: 8 egyetemes + 12 magyar)
A tételcímek szó szerint az iskolai listából („Történelem – hirdethető témakörök”) származnak; a kidolgozás saját, nem hivatalos.
```json
{"megjegyzes":"...","temakorlista":"...","aranyok":{...},"forrasok":["..."],"ellenorizetlen":["..."],
 "tetelek":[{"id":"e1","sorszam":"E1","cim":"...","terulet":"Politikai intézmények, eszmék, ideológiák","magyar":false,"1849_utan":false,
 "leckek":["..."],"szempontok":["..."],"vazlat":["**Címke:** ..."],
 "kidolgozas":[{"cim":"Bevezetés","szoveg":"folyó szöveges mintafelelet (md), benne pontosan egy ==kulcsmondat=="}],
 "fogalmak":["..."],"evszamok":["..."],"szemelyek":["..."],
 "forrastipusok":["szöveges forrás","térkép","..."],
 "idobeosztas":[{"perc":"0–1","mit":"..."}],  // 15 perces felelet, az utolsó sor 15-tel végződik
 "kerdesek":["tipikus kérdés"],"hibak":["tipikus hiba"],"forrasok":["lecke: ..."],
 "szereplok":{"p":[["periklesz","Periklész","rövid szerep","(rövid név)"], ...],   // az első a központi szereplő, 3–9 fő
              "l":[["kimon","periklesz","konfliktus","ellenfele; részletek csak a listában"], ...]},
 "okokozat":{"esemeny":"Az első világháború","ido":"1914–1918",
   "okok":[["hosszu","gazdasagi","Német–angol versengés","magyarázat 30–320 karakter"], ...],   // hosszu → rovid → kivalto sorrendben, 4–7 elem
   "kov":[["rovid","katonai","Állóháború, anyagcsaták","magyarázat"], ...]},                    // rovid → hosszu sorrendben, 4–7 elem
 "szim_forras":{"tipus":"szöveg","cim":"... (saját átirat)","szoveg":"...","kerdes":"..."}}]}
```
A `szereplok` a tételoldal szereplőhálója (a magyar oldal buborékos ábrájának motorja). Kapcsolattípus: `csalad`, `szerelem` (házasság, élettárs), `konfliktus`, `szovetseg`, `hatalom` (alá-/fölérendeltség), `egyeb` (előd, utód, kortárs). A felirat a „kitől” szereplő szemszögéből szól; a „;” előtti rész (legfeljebb 70 karakter) kerül az ábrára, a teljes szöveg a listába. Minden szereplőnek elérhetőnek kell lennie a központi szereplőtől. Az `okokozat` a tételoldal ok–okozat ábrája: balra az okok (hosszú távú háttér, rövid távú előzmények, legfeljebb egy kiváltó ok), középen az esemény, jobbra a rövid és hosszú távú következmények; minden elem `[idő, terület, címke (≤ 48 karakter), magyarázat]`, a terület: `politikai`, `gazdasagi`, `tarsadalmi`, `nemzetkozi`, `katonai`, `technikai`, `eszmei`, `vallasi`, `kulturalis`. Mindkét oldalon kell hosszú és rövid távú elem. A buborékra kattintva nyílik a magyarázat; a „Takard le és mondd el” mód letakarja a címkéket, és számolja a felfedetteket. A `szim_forras` a tételhúzás-szimulátor (`#/szobeli/huzas`) szöveges forrása: rövid saját átirat vagy összefoglaló közismert forrásról; mellé a szimulátor a tétel leckéihez rendelt térképek egyikét és az atlaszlapokat adja. A szimulátor állapota a `tortkozep.v1.szim` kulcson: `{pool, len, hist:[{id,ts,ans,pont,max}], cur:{id,phase,ps,pl,map,notes,as,ae,chk}}`.
Azonosítók: `e1`–`e8` (egyetemes), `m1`–`m12` (magyar); a `sorszam` a lista számozása (E1…, M1…). A `kiegeszito: true` tételek külön blokkban jelennek meg (jelenleg nincs ilyen).

**Gyengeségtérkép** (a Szóbeli oldal tetején, tömören a Haladás oldalon). A közös motor az `app.js` `GY-BEGIN … GY-END` blokkja (a magyar oldallal azonos, a CSS az LX-blokk végén). Jelek tételenként, súlyozott átlaggal: önértékelés (`tortkozep.v1.rate`: `{ "<tétel-id>": { "v": "ok"|"mid"|"no", "ts": <ms> } }`, súly 1), felelet-gyakorló (`oral[id]`: `{ best, last, max, ts }`, a `last/max` 80%-a már teljes értékű, súly 1), tételhúzás-szimulátor (a legutóbbi `szim.hist` bejegyzés `pont/max`, súly 1,25), kapcsolódó leckék visszakérdezései (`quiz`, legalább 2 válasz, súly 0,5; ha csak ez van, legfeljebb sárga). Zöld ≥ 75%, sárga 45–75%, piros < 45%, szürke: nincs adat; 21 napnál régebbi utolsó jel: csíkos csempe. A `rate` kulcs a mentésben/visszatöltésben is szerepel (`KEYS`, `VALID`). A közös kezdőoldal az `erettsegi:gy:tori` összegzést olvassa (`{ v, ts, n, ok, mid, no, none, top: [{ n, t, h, lv }] }`).

## 7. `gyakorlas.json`, `strategia.json` – feladattípus/stratégia-ügynök
Feladattípusonkénti gyakorló modulok (forráselemzés, térkép, táblázat/diagram, kép, rövid válasz, kifejtős/esszé) + esszésablon,
vázlatminta, javítókulcs-szempontok (az útmutató általános része alapján, saját szavakkal), tipikus pontvesztések, önértékelő checklist,
hibadiagnózis-kérdések; vizsgastratégia (időbeosztás, választás szabályai, mi ér pontot, szóbeli). Részletes séma az ügynök utasításában.

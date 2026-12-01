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

## Mozgás
Truffle-görbék: `cubic-bezier(.22,1,.36,1)` és `(.16,1,.3,1)`. Rövid beúszás oldalváltáskor, görgetésre előtűnő szakaszok, finom hover-átmenetek, haladássáv-növekedés. `prefers-reduced-motion` mindent kikapcsol; alapállapotban minden látszik.

## Szabályok
Kontraszt ≥ 4,5:1, érintési célpont ≥ 44 px, nincs vízszintes görgetés – a füsttesztek ellenőrzik.

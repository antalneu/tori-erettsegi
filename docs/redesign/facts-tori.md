# Tényőrző napló: töri leckék (4. fázis, tartalom)

A 4. fázisban a 44 lecke (`src/data/leckek-*.json`) ismétléseit szűrtük ki a CONTRACT.md §2 mezőtérképe szerint. Leckénként minden törlés mellett ott áll, hol él tovább a tény; tény nem változott, csak ahol „javítás” sor és forrás szerepel.

Jelölések:

- „törölve (ismétlés): „…” → megmarad: <mező>”: a szöveg kikerült, a tény a megnevezett mezőben (mezőkben) megvan.
- „összevonva: …”: két egység egybeolvadt; a régi szöveg tényei az új egységben vannak.
- „áthelyezve: … → …”: a tény más mezőbe került.
- „rövidítve: régi → új”: ugyanaz a tény rövidebben, vagy a más mezőben meglévő rész nélkül.
- „javítás: régi → új, forrás: …”: igazolt hiba javítása.
- „kétes, nem nyúltam hozzá: …”: gyanús, de forrás nélkül nem javítottam.

Mezőnevek: `jellemzes` (Tananyag, elbeszélés), `evszamok` (Idővonal), `miert` / `kovetkezmenyek` (Okok és következmények), `fogalmak` / `szemelyek` (Szereplők és fogalmak), `reszletek` (Bővebben), `osszefoglalas` (Lényeg), `modszer` / `peldak` / `hibak` (Így csináld), `onellenorzes` (Ellenőrizd magad), `bevezeto.lenyeg` (Lényeg, kiemelt mondat).

Az `osszefoglalas` minden leckében 5 pontból áll (a `validate.py` 5-nél kevesebbre figyelmeztet; a 3–5-ös keret felső határa). Az `onellenorzes` elemeinek `id`-je, sorrendje és száma nem változott. A `bevezeto.evszamok / szemelyek / fogalmak` doboz nem jelenik meg, de a validátor megköveteli, ezért az adatban maradt.

Évszámok: az évszámLISTA csak az `evszamok` mezőben áll; az `osszefoglalas` és a `reszletek` nem sorolja fel újra az idővonal tételeit. A `jellemzes` és a `kovetkezmenyek` elbeszélésében viszont az évszámok a mondatokban maradnak, hogy a történet időrendben követhető legyen (a 2. körben a főszál kérésére minden ilyen évszámot visszaállítottam, és a hozzájuk tartozó „törölve [jellemzes]” sorok kikerültek a naplóból). Más leckére nem utalunk meta-mondattal („… a másik leckében szerepel”), mert a leckeszövegben nincs linkformátum: a más lecke anyagát jelentő pont törlődik, és a napló megnevezi, melyik leckében van meg.

A naplót a `p4-tori-tartalom/apply_all.py` írja a leckénkénti műveletlistákból; a régi és az új adat évszámait, dátumait, számait, kiemeléseit és tulajdonneveit egy ellenőrző szkript veti össze, és egyik kötegben sem tűnt el olyan, ami a leckében máshol nem maradt meg.

# 1. köteg: ókor és középkor I. (leckek-okor-kozepkor-1.json)

## okor-athen-demokracia

- összevonva: „Athén a Kr. e. 6–5. században jutott el az arisztokráciától a demokráciáig (Szolón Kr. e. 594, Kleiszthenész Kr. e. 508).” → osszefoglalas (1. pont; Szolón és Kleiszthenész évszáma: evszamok)
- összevonva: „A virágkor a Kr. e. 5. század közepe, Periklész kora.” → osszefoglalas (1. pont)
- összevonva: „Legfőbb szerv a népgyűlés; az ügyeket az ötszázak tanácsa készítette elő; ítélkezett az esküdtbíróság; a hadsereget a tíz választott sztratégosz vezette.” → osszefoglalas (2. pont)
- összevonva: „A tisztségek többségét sorsolták, a napidíj a szegényeknek is lehetővé tette a részvételt.” → osszefoglalas (3. pont)
- összevonva: „A cserépszavazással tíz évre száműzhették a zsarnokságra törőnek tartott polgárt.” → osszefoglalas (3. pont)
- összevonva: „Politikai joga csak a felnőtt athéni férfi polgároknak volt; nők, rabszolgák, idegenek kimaradtak.” → osszefoglalas (4. pont)
- összevonva: „A demokrácia a tengeri hatalomra és a déloszi szövetség jövedelmeire is támaszkodott.” → osszefoglalas (5. pont)
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- törölve (ismétlés): „**Szolón** (Kr. e. 594) eltörölte az adósrabszolgaságot, és a polgárokat vagyonuk szerint négy osztályba sorolta. A jogok és kötelességek a vagyontól függtek: ez a **timo…” → megmarad: reszletek (Szolón négy vagyoni osztálya), miert (adósrabszolgaság eltörlése), fogalmak (timokrácia, adósrabszolgaság), evszamok (Kr. e. 594)
- törölve (ismétlés): „Az **Areioszpagosz** tagja lett minden arkhón, miután letelt az egyéves hivatali ideje.” → megmarad: fogalmak (Areioszpagosz: a volt arkhónokból álló tanács)
- rövidítve: „A demokrácia virágkora a **Kr. e. 5. század**, Periklész kora. Bírálói szerint Periklész befolyása olyan nagy volt, hogy szinte egyedül irányította Athént.” → „Bírálói szerint Periklész befolyása olyan nagy volt, hogy szinte egyedül irányította Athént.”; a virágkor ideje: evszamok (Kr. e. 5. sz. közepe), szemelyek (Periklész)
- rövidítve: „A görög–perzsa háborúk fő csatái: **Kr. e. 490 Marathón** (Miltiadész), **Kr. e. 480 Szalamisz** (tengeri csata, Themisztoklész), **Kr. e. 479 Plataiai** – itt verték le…” → „A görög–perzsa háborúk fő csatái Marathón (Miltiadész) mellett: **Kr. e. 480 Szalamisz** (tengeri csata, Themisztoklész) és **Kr. e. 479 Plataiai** – itt verték le végleg…”; Marathón évszáma: evszamok (Kr. e. 490)
- törölve (ismétlés): hiba „„A sztratégoszokat is sorsolták.” → A sztratégoszokat választották, és újraválaszthatók voltak – ezért lehetett Periklész sokáig vezető.” → megmarad: modszer.tipp (választás vs. sorsolás), fogalmak (sztratégosz), hibak („Az ötszázak tanácsa választotta…”)

## okor-gorog-romai-epiteszet

- összevonva: „Görög építészet: oszlop és gerenda, lépcsős talapzat, oszlopsor, timpanon, harmónia és arányosság.” → osszefoglalas (1. pont; lépcsős talapzat, oszlopsor: jellemzes; timpanon: fogalmak)
- összevonva: „Három oszloprend: dór, ión, korinthoszi – az oszlopfőről ismerhető fel.” → osszefoglalas (1. pont)
- összevonva: „Görög példák: Akropolisz, Parthenón (dór), Erekhtheion (ión), színházak.” → osszefoglalas (2. pont)
- összevonva: „Római újítások: boltív, boltozat, kupola, beton → nagy belső terek és közhasznú építmények.” → osszefoglalas (3. pont)
- összevonva: „Római épülettípusok: amfiteátrum (Colosseum), Pantheon, bazilika, vízvezeték, fürdő, diadalív, fórum, utak.” → osszefoglalas (4. pont)
- összevonva: „A keresztény templomok a római bazilikát követték.” → osszefoglalas (4. pont)
- összevonva: „Pannóniai emlékek: Aquincum (amfiteátrumok, vízvezeték, fürdők), Savaria.” → osszefoglalas (5. pont)
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- rövidítve: „A **hellenizmus** Nagy Sándor hódításai után a görög, makedón és keleti kultúra keveredése volt. Központja **Alexandria**, híres világítótornya (Pharosz) a világ hét csod…” → „**Alexandria** híres világítótornya (Pharosz) a világ hét csodájának egyike volt.”; a hellenizmus meghatározása: fogalmak (hellenizmus, Alexandria); a Laokoón-csoport: jellemzes
- rövidítve: „A hunok (Attila, **451**: catalaunumi csata) és a germánok támadásai gyengítették a birodalmat; **476**-ban megszűnt a Nyugatrómai Birodalom, ehhez kötjük az ókor végét.” → „A hunok (Attila, **451**: catalaunumi csata) és a germánok támadásai gyengítették a Nyugatrómai Birodalmat.”; a birodalom bukása és az ókor vége: evszamok (Kr. u. 476)
- rövidítve: „**Pannónia** határát a Duna menti **limes** védte. Városai: Aquincum (Óbuda), Savaria (Szombathely), **Scarbantia** (Sopron), **Arrabona** (Győr), **Sopianae** (Pécs). A…” → „**Pannónia** határát a Duna menti **limes** védte. Városai: Aquincum (Óbuda), Savaria (Szombathely), **Scarbantia** (Sopron), **Arrabona** (Győr), **Sopianae** (Pécs).”; a romanizáció meghatározása szó szerint: fogalmak (romanizáció)
- rövidítve: „A római szórakozás helyszínei: a **Colosseum** (amfiteátrum, gladiátorjátékok) és a **Circus Maximus**, Róma legnagyobb kocsiversenypályája.” → „A Colosseum mellett a római szórakozás másik nagy helyszíne a **Circus Maximus**, Róma legnagyobb kocsiversenypályája.”; a Colosseum mint amfiteátrum, gladiátorjátékok: fogalmak (amfiteátrum, gladiátor), jellemzes
- törölve (ismétlés): hiba „A színház és az amfiteátrum összekeverése. → Görög színház: félkör alakú, domboldalban, drámák előadására. Római amfiteátrum: körbezárt, ellipszis alakú, szabadon álló, g…” → megmarad: modszer.lepesek 4. lépés (félkör alakú nézőtér domboldalban → görög színház; ellipszis, körbefutó nézőtér → amfiteátrum), fogalmak (amfiteátrum)
- kétes, nem nyúltam hozzá: az evszamok „Kr. e. 776 – az első feljegyzett olümpiai játékok” sorát az idovonal.json az okor-athen-demokracia leckéhez sorolja, de ott nincs az evszamok között, ezért itt marad (különben elveszne).

## okor-zsido-vallas-keresztenyseg

- összevonva: „A zsidó vallás monoteista: egy Isten, aki szövetséget kötött választott népével.” → osszefoglalas (1. pont)
- összevonva: „Ábrahám (ősatya), Mózes (Tízparancsolat), Dávid (Jeruzsálem), Salamon (templom); szent irat: Héber Biblia/Ószövetség.” → osszefoglalas (2. pont)
- összevonva: „A próféták a Messiást várták; a templom lerombolásai (Kr. e. 587, Kr. u. 70) után erősödött a diaszpóra.” → osszefoglalas (2. pont; a lerombolások évszáma: evszamok (Kr. e. 587, Kr. u. 70))
- összevonva: „A kereszténység a Kr. u. 1. században, Júdeában született; Jézus a szeretetet, a megbocsátást, Isten országát hirdette.” → osszefoglalas (3. pont)
- összevonva: „Péter és Pál apostol terjesztette a hitet; Pál a nem zsidók felé is megnyitotta a vallást.” → osszefoglalas (4. pont)
- összevonva: „Üldözések után 313-ban a milánói rendelet szabad vallásgyakorlást adott; 325: niceai zsinat; 380: államvallás.” → osszefoglalas (5. pont; 313, 325, 380: evszamok)
- összevonva: „Szent iratok: Biblia = Ószövetség + Újszövetség (evangéliumok, levelek).” → osszefoglalas (1. és 5. pont)
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- áthelyezve [jellemzes]: „a gyűlölet, az erőszak és a vagyonszerzés elutasítása, valamint a végítélet és a túlvilági élet hite.” → jellemzes: a reszletek „Jézus tanításai…” (tanári vázlat) pontjából a bosszúállás tilalma, a szenvedés vállalása és az üdvözülés (helyette: „a gyűlölet, a bosszúállás, az erőszak és a vagyonszerzés elutasítása, a szenvedés vállalása, valamint a végítélet, az üdvözülés és a túlvilági élet hite.”)
- törölve (ismétlés): „Jézus tanításai, amelyek a feladatokban folyton visszatérnek: a bosszúállás és az erőszak tilalma; a megbocsátás és a szenvedés vállalása; Isten és az ember (még az ellen…” → megmarad: jellemzes (Jézus tanításának lényege, az ellenség szeretete), Tanári tipp (Jézus tanításai visszatérő elemek)
- rövidítve: „A hagyomány szerint **Mózes** a Kr. e. 13. században vezette ki a zsidókat Egyiptomból; a Sínai-hegyen kapta meg a **Tízparancsolatot**, amelyet a frigyládában őriztek.” → „A hagyomány a kivonulást Egyiptomból a Kr. e. 13. századra teszi; a **Tízparancsolatot** a frigyládában őrizték.”; Mózes szerepe: jellemzes, szemelyek
- rövidítve: „Salamon halála után az ország kettévált (Izrael és Júdea). Júdeát az **Újbabiloni Birodalom** hódította meg, lakóinak nagy részét Mezopotámiába hurcolta (**babiloni fogsá…” → „A **babiloni fogság** idején Júdea lakóinak nagy részét Mezopotámiába hurcolták.”; a kettészakadás: jellemzes, evszamok (Kr. e. 11–10. sz.); az újbabiloni hódítás: jellemzes, evszamok (Kr. e. 587)
- rövidítve: „A zsidó vallás (**judaizmus**) szent iratai: a **Tóra** (Mózes öt könyve), a próféták könyvei és a **zsoltárok**. A próféták szerint az idegen istenek tisztelete bűnhődés…” → „A szent iratokhoz a Tórán és a próféták könyvein kívül a **zsoltárok** is hozzátartoznak. A próféták szerint az idegen istenek tisztelete bűnhődést hoz; a Jahvéhoz való v…”; judaizmus, Tóra: fogalmak
- rövidítve: „A legnagyobb **keresztényüldözést** Diocletianus császár indította (303-tól); Constantinus 313-ban a milánói rendelettel engedélyezte a keresztény vallás szabad gyakorlás…” → „A legnagyobb **keresztényüldözést** Diocletianus császár indította (303-tól).”; a milánói rendelet: evszamok (313), szemelyek (Constantinus), jellemzes
- rövidítve: „Jézus életének eseményeit szövegből vagy festményekről is fel kell ismerni: születés (**Szűz Mária**), utolsó vacsora, keresztre feszítés, feltámadás, mennybemenetel.” → „Jézus életének felismerendő eseményei: születés (**Szűz Mária**), utolsó vacsora, keresztre feszítés, feltámadás, mennybemenetel.”; a „szövegből vagy festményről felismerni” utasítás: Tanári tipp
- törölve (ismétlés): „A „**pálfordulás**”: a keresztényüldöző Saul a damaszkuszi úton megtért, és Pál apostolként a pogányok térítője lett.” → megmarad: fogalmak (pálfordulás), szemelyek (Szent Pál apostol)
- törölve (ismétlés): hiba „„A milánói rendelettel a kereszténység államvallás lett.” → 313-ban csak szabad vallásgyakorlást kapott; államvallás 380-ban, Theodosius alatt lett.” → megmarad: hibak („A nikaiai zsinat vagy Constantinus tette államvallássá…”: 313 szabad vallásgyakorlás, 380 Theodosius), evszamok
- törölve (ismétlés): hiba „Betlehem és Jeruzsálem összekeverése. → Betlehem: Jézus születése; Jeruzsálem: a templom, Jézus kereszthalála és az első keresztény közösség.” → megmarad: modszer.lepesek 3. lépés („Jézus halála” → Jeruzsálem; „születése” → Betlehem), szemelyek (Jézus)

## kozepkor-iszlam-arab-hoditas

- összevonva: „Mohamed (kb. 570–632) Mekkában született, 610-től kapott kinyilatkoztatásokat, egyistenhitet hirdetett.” → osszefoglalas (1. pont; kb. 570, 610, 632: evszamok, szemelyek (Mohamed))
- összevonva: „622: hidzsra Medinába – az iszlám időszámítás kezdete; 630: Mekka elfoglalása.” → osszefoglalas (1. pont; 622, 630: evszamok, fogalmak (hidzsra))
- összevonva: „A Korán az iszlám szent könyve; az iszlám épít a zsidó és keresztény hagyományra (Ábrahám).” → osszefoglalas (2. pont)
- összevonva: „Öt pillér: hitvallás, napi ötszöri ima, alamizsna, böjt (ramadán), zarándoklat Mekkába.” → osszefoglalas (3. pont)
- összevonva: „A kalifák vezetésével az arabok hatalmas birodalmat hódítottak (Szíria, Jeruzsálem, Egyiptom, Perzsia, Észak-Afrika, Ibéria).” → osszefoglalas (4. pont; a meghódított területek: modszer.lepesek, miert)
- összevonva: „Siker okai: Bizánc és Perzsia kimerülése, vallási lelkesedés, a meghódítottak megtűrése.” → osszefoglalas (4. pont)
- összevonva: „Megállítás: Konstantinápoly (717–718, Bizánc) és Poitiers (732, Martell Károly).” → osszefoglalas (5. pont; 717–718, 732: evszamok)
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- rövidítve: „A **Bizánci (Keletrómai) Birodalom** túlélte a Nyugatrómai Birodalom bukását: erős állam, fejlett pénzgazdálkodás és kereskedelem jellemezte. Fénykora **Justinianus** csá…” → „A **Bizánci (Keletrómai) Birodalom** túlélte a Nyugatrómai Birodalom bukását: erős állam, fejlett pénzgazdálkodás és kereskedelem jellemezte. Fénykora **Justinianus** csá…”; Konstantinápoly sikertelen arab ostroma: jellemzes, miert, evszamok (717–718)
- rövidítve: „A frankok királya, **Klodvig** az 5. század végén a római egyházhoz csatlakozott. Később az udvarnagyok (majordomusok) kezébe került a hatalom: közülük **Martell Károly**…” → „A frankok királya, **Klodvig** az 5. század végén a római egyházhoz csatlakozott. Később az udvarnagyok (majordomusok) kezébe került a hatalom; közéjük tartozott Martell…”; Poitiers 732: evszamok, szemelyek (Martell Károly), miert
- rövidítve: „Fia, **Kis Pippin** 751-ben a pápa támogatásával király lett, cserébe 756-ban földet adományozott az egyháznak – így jött létre a **Pápai Állam**.” → „Fia, **Kis Pippin** 751-ben a pápa támogatásával király lett.”; a Pápai Állam létrejötte más lecke anyaga: kozepkor-egyhaz-szerzetesseg (evszamok 756, fogalmak Pápai Állam, szemelyek Kis Pippin) – ott megvan
- rövidítve: „Az iszlám keresztény, zsidó és beduin hagyományokat ötvöz: a **Bibliát** is szent könyvnek tekinti, de elveti a Szentháromságot, Jézust pedig prófétának tartja. A hagyomá…” → „Az iszlám a zsidó és a keresztény mellett beduin hagyományokat is ötvöz, és a **Bibliát** is szent könyvnek tekinti.”; Szentháromság elvetése, Jézus mint próféta, Gábriel és a Korán: jellemzes, fogalmak (Korán)
- törölve (ismétlés): hiba „„A hidzsra Mohamed Mekkába vonulása.” → A hidzsra 622-ben a Mekkából Medinába költözés; Mekkát 630-ban foglalta el.” → megmarad: modszer.tipp (Mekka és Medina), fogalmak (hidzsra), evszamok (622, 630)
- törölve (ismétlés): hiba „„Az iszlám elutasítja Ábrahámot, Mózest és Jézust.” → Az iszlám prófétaként tiszteli őket; Mohamedet tartja az utolsó prófétának. Jézust viszont nem tartja Isten fiának.” → megmarad: hibak („Az iszlám nem ismeri el a korábbi vallásokat és prófétákat.”), jellemzes

## kozepkor-uradalom-es-varos

- összevonva: „Az uradalom két része: a majorság (földesúri föld, robottal művelve) és a jobbágytelkek.” → osszefoglalas (1. pont)
- összevonva: „A jobbágy kötelességei: robot, terményjáradék (később pénzjáradék), tized az egyháznak, ajándék; Magyarországon kilenced (1351) és kapuadó.” → osszefoglalas (2. pont; a kilenced éve: evszamok (1351), fogalmak (kilenced))
- összevonva: „A jobbágy jogai: földhasználat és annak öröklése, saját gazdaság, (sok helyen) szabad költözés; a földesúr védelmet adott és bíráskodott.” → osszefoglalas (2. pont; a földesúr védelme és bíráskodása: fogalmak (földesúr), modszer.lepesek)
- összevonva: „A 11–13. században a többlettermék és a kereskedelem fellendülése nyomán újjáéledtek a városok.” → osszefoglalas (3. pont; a 11–13. század: evszamok)
- összevonva: „Városi kiváltságok: önkormányzat, saját bíróság, vásártartási jog, egy összegben fizetett adó; „a városi levegő szabaddá tesz”.” → osszefoglalas (3. pont)
- összevonva: „A céhek az azonos mesterséget űzők szervezetei: minőség, árak, létszám szabályozása, kontárok üldözése, segélyezés.” → osszefoglalas (4. pont)
- összevonva: „Távolsági kereskedelem: levantei (Velence, Genova – keleti áruk) és Hanza (Lübeck – északi nyersanyagok).” → osszefoglalas (5. pont)
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- törölve (ismétlés): „Az uradalom három részből állt: a földesúr saját kezelésű **majorsága**, a **jobbágytelkek** és a közösen használt erdő, rét, legelő.” → megmarad: jellemzes (majorság, jobbágytelkek, közös használatú tó, legelő, erdő), fogalmak (uradalom, majorság)
- rövidítve: „A nehéz **fordítós eke**, a lovak **szügyhám**a és a háromnyomásos gazdálkodás növelte a termést; erdőirtással és mocsárlecsapolással új földeket törtek fel.” → „Erdőirtással és mocsárlecsapolással új földeket törtek fel; a nehéz **fordítós eke** a kemény talajt is mélyen feltörte.”; a szügyhám és a háromnyomásos gazdálkodás: jellemzes, fogalmak (nyomásos gazdálkodás); a „nehézeke” mondat a következő pontból ide olvadt
- törölve (ismétlés): „Gazdálkodás: a kora középkorban (5–11. sz.) az uradalmak **önellátók** voltak. A késő középkorban (12–15. sz.) a felesleget piacra vitték, így erősödött az árutermelés. A…” → megmarad: jellemzes (kora középkor: önellátó uradalom; 12–15. század: piacgazdaság), miert, reszletek (a nehéz eke az előző pontban)
- rövidítve: „Hűbériség: a király vagy egy nagyúr földet és kiváltságot adományozott, cserébe katonai szolgálatot és hivatalviselést várt. A kezdetben csak élethosszig vagy a szolgálat…” → „Hűbériség: a király vagy egy nagyúr földet és kiváltságot adományozott, cserébe katonai szolgálatot és hivatalviselést várt. A kezdetben csak élethosszig vagy a szolgálat…”; a hűbéreskü és a vazallus meghatározása: fogalmak (hűbéreskü, vazallus)
- rövidítve: „A városokat a gazdag kereskedőkből és iparosokból álló **patríciusok** vezették; a lakosság zöme a bérből élő városi szegénység (**plebejusok**) volt. A gyakori tűzvészek…” → „A városi házak többnyire fából épültek, ezért gyakoriak voltak a tűzvészek.”; patríciusok és plebs: jellemzes, fogalmak (patríciusok és plebs)
- törölve (ismétlés): „A céhek az azonos mesterséget űzők szervezetei: minőség, árak, létszám szabályozása, kontárok üldözése, segélyezés.” → megmarad: fogalmak (céh, kontár), osszefoglalas 4. pont (segélyezés), miert (létszámkorlátozás)
- törölve (ismétlés): „A **levantei kereskedelem** a Földközi-tenger keleti partjáról hozott luxuscikkeket (fűszer, selyem); fő haszonélvezői az itáliai városok, **Velence** és Genova voltak.” → megmarad: jellemzes (levantei kereskedelem: Velence, Genova, fűszer, selyem), osszefoglalas 5. pont
- törölve (ismétlés): hiba „A tized és a kilenced összekeverése. → A tized az egyháznak, a kilenced a földesúrnak járt.” → megmarad: modszer.lepesek 4. lépés (tized ≠ kilenced ≠ kapuadó), fogalmak (tized, kilenced)
- kétes, nem nyúltam hozzá: az evszamok „1351 – I. (Nagy) Lajos törvényei” sorát az idovonal.json a kozepkor-anjou-karoly leckéhez sorolja (ott is megvan); itt a kilenced és a szabad költözés miatt kontextusként marad.

## kozepkor-egyhaz-szerzetesseg

- összevonva: „Egyházi hierarchia: pápa – érsek (érsekség) – püspök (egyházmegye) – plébános (plébánia).” → osszefoglalas (1. pont)
- összevonva: „Az egyház anyagi alapja a birtokok és a tized; papjai cölibátusban élnek; övé az oktatás és az írásbeliség.” → osszefoglalas (1. pont)
- összevonva: „A szerzetesség alapja Szent Benedek regulája (bencések); reformok: Cluny (910), ciszterciek (1098).” → osszefoglalas (2. pont; 910, 1098: evszamok)
- összevonva: „A 13. századi kolduló rendek: ferencesek (Assisi Szent Ferenc) és domonkosok (eretnekek elleni prédikáció, inkvizíció, Aquinói Szent Tamás).” → osszefoglalas (3. pont)
- összevonva: „VII. Gergely reformjai és az invesztitúraharc a pápaság erejét növelték; 1054-ben a katolikus és az ortodox egyház szétvált.” → osszefoglalas (4. pont; 1054: evszamok)
- összevonva: „Magyarország: Pannonhalma (996, Géza), István – két érsekség (Esztergom, Kalocsa), tíz püspökség, tized, templom tíz falvanként.” → osszefoglalas (5. pont; 996: evszamok)
- összevonva: „Magyar vonatkozások: Szent Gellért, 1083-as szentté avatások, ciszterci apátságok (Zirc), pálos rend, Szent Margit, Szent Erzsébet.” → osszefoglalas (5. pont; az 1083-as szentté avatás: evszamok, szemelyek (VII. Gergely, I. László))
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- rövidítve: „Az **1054-es egyházszakadás** mögött hatalmi vetélkedés állt (a pápa és a konstantinápolyi pátriárka között), de a szertartások is különböztek: a görögkeleti (ortodox) hí…” → „Az **egyházszakadás** mögött hatalmi vetélkedés állt (a pápa és a konstantinápolyi pátriárka között), de a szertartások is különböztek: a görögkeleti (ortodox) hívek ková…”; az év: evszamok (1054)
- rövidítve: „Az invesztitúraharcban VII. Gergely kimondta, hogy a pápa leteheti a császárt. IV. Henrik ezért járult **Canossában** (1077) a pápa elé bűnbocsánatért.” → „Az invesztitúraharcban VII. Gergely kimondta, hogy a pápa leteheti a császárt. IV. Henrik ezért járult **Canossában** a pápa elé bűnbocsánatért.”; az év: evszamok (1077), szemelyek (VII. Gergely)
- törölve (ismétlés): „A **Dózsa György** vezette **1514-es** parasztháborút leverték; büntetésül a parasztokat **röghöz kötötték** (megtiltották a szabad költözést).” → megmarad: más lecke anyaga: koraujkor-mohacs-harom-reszre-szakadas (1514, Dózsa György, röghöz kötés) – ott megvan
- törölve (ismétlés): hiba „Az érsek és a püspök felcserélése. → Az érsek több egyházmegyét összefogó egyháztartomány (érsekség) vezetője, a püspök egy egyházmegyéé.” → megmarad: modszer.lepesek 2–3. lépés (pápa → érsek → püspök → plébános; tisztség vagy egység), fogalmak (érsek, püspök)

# 2. köteg: középkor II. (leckek-okor-kozepkor-2.json)

## kozepkor-epiteszeti-stilusok

- összevonva: „Román stílus (11–12. sz.): vastag fal, kis ablak, félköríves ív, zömök tornyok, bélletes kapu – pl. speyeri dóm, Ják, Lébény.” → osszefoglalas (1. pont; a 11–12. század: evszamok)
- összevonva: „Gótikus stílus (12. sz. közepétől, Saint-Denis 1140–1144): csúcsív, bordás keresztboltozat, támpillér és támív, nagy színes üvegablak, rózsaablak – pl. Notre-Dame, kölni…” → osszefoglalas (2. pont; Saint-Denis 1140–1144: evszamok, szemelyek (Suger apát))
- összevonva: „Reneszánsz (15. sz. eleje, Firenze): antik minta, szimmetria, oszloprendek, kupola – pl. firenzei dóm (Brunelleschi), Szent Péter-bazilika, Bakócz-kápolna, visegrádi palo…” → osszefoglalas (3. pont)
- összevonva: „A szerkezet magyarázza a formát: a román falak a boltozatot tartják, a gótikában a külső támrendszer.” → osszefoglalas (4. pont)
- összevonva: „Magyarország mindhárom stílust átvette; a reneszánsz Mátyás király (és Beatrix, 1476) révén Itálián kívül az elsők között jelent meg.” → osszefoglalas (5. pont; Beatrix, 1476: evszamok, miert)
- törölve (ismétlés): „Képfeladatnál: ív → falak és ablakok → külső tartószerkezet → összhatás → válasz két ismertetőjeggyel.” → megmarad: modszer.lepesek (ív → falak és ablakok → tartószerkezet → összhatás → két ismertetőjegy)
- összevonva: „A reneszánsz képzőművészetben (Leonardo, Michelangelo, Botticelli) az antik minta, a humanizmus, a természet és a térbeliség (perspektíva) ábrázolása a lényeg – ezt a köz…” → osszefoglalas (3. pont; humanizmus, perspektíva: fogalmak; összevetés a középkori festészettel: fogalmak (perspektíva))
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- törölve (ismétlés): hiba „Minden félköríves épületet románnak mondasz. → A félköríves ív a reneszánszban is visszatér. Ha antik oszloprendet, pilasztert, timpanont, kupolát és szigorú szimmetriát…” → megmarad: modszer.lepesek 5. lépés (a román és a reneszánsz megkülönböztetése), fogalmak (reneszánsz)
- törölve (ismétlés): hiba „A stílust csak megnevezed, indoklás nélkül. → Ha a feladat indoklást kér, mindig írj legalább egy konkrét, a képen látható ismertetőjegyet (pl. „csúcsíves ablakok”).” → megmarad: modszer.lepesek 6. lépés (válasz két ismertetőjeggyel és egy példával)

## kozepkor-honfoglalas-kalandozasok

- összevonva: „Vándorlás: őshaza (Urál-vidék, Magna Hungaria) → Levédia → Etelköz → Kárpát-medence; az első feljegyzett nyugati támadás 862-ből való.” → osszefoglalas (1. pont; 862: evszamok)
- összevonva: „Kiindulópont: Etelköz (Dnyeper–Dnyeszter vidéke); hét törzs + kabarok; kettős fejedelemség (kende, gyula).” → osszefoglalas (2. pont)
- összevonva: „Kiváltó ok: a magyar–bizánci szövetség miatt a bolgár Simeon a besenyőket uszította a magyarokra (895).” → osszefoglalas (3. pont; Simeon cár: szemelyek, miert; 895: evszamok)
- összevonva: „A honfoglalás menete: 895 beköltözés (hagyomány szerint a Vereckei-hágón) → 900 Pannónia → 907 pozsonyi csata.” → osszefoglalas (3. pont; 895, 900, 907: evszamok)
- összevonva: „Kalandozások: 899–970; célok: zsákmány, szövetség/zsold, adó; harcmodor: lovas íjászat, színlelt menekülés; legtöbbször német területek ellen.” → osszefoglalas (4. pont; 899–970: fogalmak (kalandozások), evszamok)
- összevonva: „Vége: 933 Merseburg, 955 Augsburg (Bulcsú, Lehel kivégzése), 970 Arkadiopolisz – a kudarcok után letelepedés és államalapítás.” → osszefoglalas (5. pont; 933, 955, 970: evszamok)
- összevonva: „Kulcsévszámok (kerettanterv): 895 a honfoglalás; 907 a pozsonyi csata.” → osszefoglalas (3. pont; 895, 907: evszamok)
- törölve (ismétlés): „Térképfeladatnál: jelmagyarázat → folyók, Kárpátok → forrás kulcsszavai → időrend.” → megmarad: modszer.lepesek (jelmagyarázat → folyók, Kárpátok → forrás kulcsszavai → időrend)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- törölve (ismétlés): hiba „Azt írod, hogy a honfoglalás egyetlen év (895) eseménye volt. → A honfoglalás folyamat: 895-ben indult, 900-ban Pannónia elfoglalásával folytatódott, és a 907-es pozsonyi…” → megmarad: modszer.lepesek 5. lépés (895 → 900 → 907), evszamok, fogalmak (honfoglalás)

## kozepkor-allamalapitas

- összevonva: „Előzmény: a kalandozások kudarca (955, 970) után csak keresztény királyságként maradhatott fenn a magyarság.” → osszefoglalas (1. pont; 955, 970: kozepkor-honfoglalas-kalandozasok evszamok, itt miert)
- összevonva: „Géza (kb. 972–997): béke a császárral (973 Quedlinburg), keresztség, hittérítők, riválisok félreállítása, István és Gizella házassága.” → osszefoglalas (2. pont; 972, 973, 997: evszamok)
- összevonva: „István: 997 Koppány legyőzése, 1000/1001 koronázás (pápai korona, III. Ottó támogatása), majd Gyula és Ajtony legyőzése.” → osszefoglalas (3. pont; 997, 1000/1001: evszamok)
- összevonva: „Egyház: két érsekség (Esztergom, Kalocsa), püspökségek, kolostorok, tized – az egyház a királyi hatalom támasza.” → osszefoglalas (4. pont)
- összevonva: „Világi igazgatás: nádor, ispánok vezette királyi vármegyék; gazdasági alap: a hatalmas királyi birtok.” → osszefoglalas (4. pont)
- összevonva: „Következmények: független keresztény királyság (1030–1031 Konrád visszaverése), tartós intézmények, de trónutódlási harcok István halála (1038) után.” → osszefoglalas (5. pont; 1030–1031, 1038: evszamok, kovetkezmenyek, szemelyek (István))
- törölve (ismétlés): „Kulcsévszám (kerettanterv): 997/1000–1038 István uralkodása (997-től fejedelem, 1000/1001-től király).” → megmarad: evszamok (997/1000–1038, 1000/1001), hibak („István 1000-ben lépett trónra”)
- összevonva: „Koppány igénye: szeniorátus és levirátus (Sarolta kézfogása); István: elsőszülöttségi öröklés, német lovagok segítsége. Székesfehérvár: István temetkezési helye és az Árp…” → osszefoglalas (3. pont; levirátus és Sarolta: fogalmak (levirátus), szemelyek (Sarolta); német lovagok: miert; Székesfehérvár: fogalmak (Székesfehérvári Szűz Mária-bazilika))
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- rövidítve: „Fiát, **Vajkot**, keresztségben **István** névre keresztelték; Géza halála előtt elérte, hogy az előkelők Istvánt fogadják el utódjának.” → „Fiát, **Vajkot**, a hagyomány szerint **Adalbert** prágai püspök keresztelte **István** névre; Géza halála előtt elérte, hogy az előkelők Istvánt fogadják el utódjának.”; összevonva a következő („A hagyomány szerint Vajkot Adalbert…”) ponttal
- törölve (ismétlés): „A hagyomány szerint Vajkot **Adalbert** prágai püspök keresztelte meg István névre.” → megmarad: reszletek (az előző pontba olvadt)
- rövidítve: „István **Székesfehérváron** bazilikát építtetett; ez lett a koronázások és sok király temetkezésének helye. A koronázás joga az **esztergomi érseket** illette.” → „A koronázás joga az **esztergomi érseket** illette.”; a székesfehérvári bazilika mint koronázó- és temetkezési hely: fogalmak (Székesfehérvári Szűz Mária-bazilika)
- rövidítve: „A koronát II. Szilveszter pápától **Asztrik** apát (később érsek) hozta. Istvánt 1000 karácsonyán (vagy 1001. január 1-jén) **Esztergomban** koronázták meg, a későbbi kor…” → „Istvánt **Esztergomban** koronázták meg.”; Asztrik és a korona: szemelyek (Asztrik); a koronázás napja: evszamok; Székesfehérvár: fogalmak
- rövidítve: „Az egyházat két **érsekség (Esztergom, Kalocsa)** és püspökségek irányították. István kolostorokat is alapított vagy támogatott (pl. **Pannonhalma** – ezt még Géza kezdte…” → „István kolostorokat is alapított vagy támogatott (pl. **Pannonhalma** – ezt még Géza kezdte –, Pécsvárad, Bakonybél).”; a két érsekség és a püspökségek: jellemzes, fogalmak (érsekség)
- rövidítve: „István külpolitikája a **béke megőrzésére** törekedett; ha kellett, fegyverrel védekezett: **1030-ban** visszaverte II. Konrád császár támadását, a magyar sereg Bécsig ny…” → „István külpolitikája a **béke megőrzésére** törekedett; ha kellett, fegyverrel védekezett: II. Konrád császár támadásakor a magyar sereg Bécsig nyomult.”; az év: evszamok (1030–1031)
- törölve (ismétlés): hiba „Összekevered a szeniorátust és az elsőszülöttségi öröklést. → Szeniorátus: a nemzetség legidősebb férfi tagja örököl (Koppány igénye). Elsőszülöttségi öröklés: az uralkod…” → megmarad: fogalmak (szeniorátus és elsőszülöttségi öröklés), hibak (Koppány lázadása)

## kozepkor-aranybulla-tatarjaras

- összevonva: „II. András (1205–1235) „új berendezkedése”: birtokadományok, pénzbeli jövedelmek → a szerviensek és bárók elégedetlensége.” → osszefoglalas (1. pont; 1205–1235: szemelyek (II. András))
- összevonva: „Kulcsévszám: 1222 az Aranybulla kiadása – személyes szabadság, adómentesség, külföldi hadjárat csak a király költségén, tisztségek nem örökíthetők, ellenállási záradék; h…” → osszefoglalas (2. pont; 1222: evszamok)
- összevonva: „IV. Béla (1235–1270) a tatárjárás előtt: birtokvisszavétel, királyi hatalom erősítése, kunok befogadása (1239) → bárók elégedetlensége, Kötöny halála, a kunok kivonulása.” → osszefoglalas (3. pont; 1235, 1239, 1270: evszamok)
- összevonva: „Kulcsévszám: 1241–1242 a tatárjárás; 1241. április 11. muhi csata (Sajó); jelentős népességpusztulás, főként az Alföldön.” → osszefoglalas (4. pont; 1241–1242, 1241. április 11., Sajó: evszamok, miert)
- összevonva: „Újjáépítés: kővárak (a földadomány feltétele), Buda vára, hospesek (városfejlődés), kunok visszahívása, leányai kiházasítása szövetségért – „második honalapító”.” → osszefoglalas (5. pont)
- összevonva: „Következmény: a várakkal és bandériumokkal rendelkező bárók megerősödtek → később tartományurak.” → osszefoglalas (5. pont)
- törölve (ismétlés): „Forráselemzésnél: ki írta, mikor, kinek az érdekében; tatárjárás előtti vagy utáni intézkedés?” → megmarad: modszer.lepesek (ki írta, kinek az érdekében; tatárjárás előtt vagy után)
- törölve (ismétlés): „Térképen: a tatár főerők az Orosz-kapun (Vereckei-hágó) törtek be, Muhinál győztek; Béla Pestről Dalmáciába (Trogir) menekült; 1242-ben a Balkán felé vonultak ki.” → megmarad: reszletek (térképpont)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- áthelyezve [fogalmak.12.def]: „Magyarországon III. Béla szervezte meg.” → fogalmak (kancellária): III. Béla uralkodási évei a törölt reszletek-pontból (helyette: „Magyarországon III. Béla (ur. 1172–1196) szervezte meg.”)
- törölve (ismétlés): „III. Béla (1172–1196) megalapította a **királyi kancelláriát**: ez a hivatal adta ki az okleveleket és intézte az írásbeli ügyeket.” → megmarad: fogalmak (kancellária: III. Béla, ur. 1172–1196, szervezte meg)
- rövidítve: „II. András nagy birtokadományai és költséges halicsi hadjáratai miatt a **várjobbágyok** és a **szerviensek** (királyi szolgák) helyzete romlott. A királynét, Gertrúdot 1…” → „Gertrúd királyné meggyilkolásáról szól Katona József *Bánk bán* című drámája.”; birtokadományok, halicsi hadjárat, szerviensek: jellemzes, miert; a gyilkosság: evszamok (1213), szemelyek (Gertrúd királyné)
- törölve (ismétlés): „IV. Béla vissza akarta venni az elajándékozott birtokokat, ez **ellenségessé tette a bárókat** – ezért sokan nem segítették a tatárok ellen.” → megmarad: miert (a birtokvisszavétel a bárókat ellene fordította, nem álltak ki mellette)
- rövidítve: „A tatárok **1242 tavaszán** váratlanul kivonultak; a lakosság jelentős része elpusztult vagy éhen halt.” → „A tatárok **1242 tavaszán**, váratlanul vonultak ki.”; a népességpusztulás és az éhínség: jellemzes, kovetkezmenyek
- törölve (ismétlés): „Az Árpád-ház férfiága **1301-ben III. Andrással** kihalt.” → megmarad: más lecke anyaga: kozepkor-anjou-karoly (evszamok 1301 – ott megvan)
- törölve (ismétlés): „IV. Béla a tatárok elől a dalmát tengerparti **Trau** (Trogir) várába menekült.” → megmarad: reszletek (a térképpontba olvadt: Trau/Trogir)
- rövidítve: „Térképen: a tatár főerők az Orosz-kapun (Vereckei-hágó) törtek be, Muhinál győztek; Béla Pestről Dalmáciába (Trogir) menekült; 1242-ben a Balkán felé vonultak ki.” → „Térképen: a tatár főerők az Orosz-kapun (Vereckei-hágó) törtek be, Muhinál győztek; Béla Pestről a dalmát tengerparti **Trau** (Trogir) várába menekült; a tatárok a Balká…”; összevonva a „Trau várába menekült” ponttal; a kivonulás éve: evszamok (1241–1242)
- törölve (ismétlés): hiba „Összekevered IV. Béla tatárjárás előtti és utáni politikáját. → Előtte: a királyi birtokok visszavétele, a királyi hatalom erősítése, kunok befogadása. Utána: földadomány…” → megmarad: modszer.lepesek 4. lépés (előtte: birtokvisszavétel, kunok; utána: várépítés, betelepítés), osszefoglalas 3. és 5. pont
- ellenőrizve (Sárgakönyv-hiba): Horvátország megszállása a reszletekben 1091 (helyes); a „(A Sárgakönyv itt 1081-et ír – ez elírás.)” megjegyzés marad.

## kozepkor-anjou-karoly

- törölve (ismétlés): „Kulcsévszámok: 1301 az Árpád-ház kihalása; 1308 I. Károly uralkodásának kezdete; 1335 a visegrádi királytalálkozó; 1351 I. (Nagy) Lajos törvényei.” → megmarad: evszamok (1301, 1308, 1335, 1351)
- összevonva: „Hatalomszerzés: trónharc (Vencel, Ottó), pápai támogatás (VIII. Bonifác), 1308 választás, 1310 koronázás a Szent Koronával.” → osszefoglalas (2. pont; 1308, 1310: evszamok)
- összevonva: „A tartományurak legyőzése: 1312 Rozgony (Abák), 1321 Csák Máté halála; támasz: városok, egyház, hű nemesek.” → osszefoglalas (3. pont; 1312, 1321: evszamok)
- összevonva: „Új arisztokrácia: honorbirtok, tisztséghez kötött hűség (Lackfi, Szécsi, Garai, Drugeth).” → osszefoglalas (3. pont)
- összevonva: „Gazdasági reformok – regálékra épülve: aranyforint (firenzei mintára), bányareform (1327, urbura harmada a földesúré), kapuadó (1336), harmincad.” → osszefoglalas (4. pont; 1327, 1336: evszamok)
- összevonva: „Visegrád: királyi székhely; 1335 királytalálkozó (cseh, lengyel, magyar király) – a cseh–lengyel ellentét rendezése, Bécset elkerülő kereskedelmi út.” → osszefoglalas (5. pont; Visegrád mint székhely: jellemzes; 1335: evszamok)
- összevonva: „Eredmény: erős királyi hatalom és kincstár, Magyarország jelentős közép-európai hatalom; örökös: I. (Nagy) Lajos.” → osszefoglalas (5. pont)
- törölve (ismétlés): „Házasságpolitika: lengyel feleség (Erzsébet), fia (András) eljegyzése a nápolyi örökösnővel (1333); a banderiális hadsereg a báró zászlaja alatt vonult.” → megmarad: jellemzes (házasságpolitika), szemelyek (Erzsébet királyné), evszamok (1333), fogalmak (bandérium)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- rövidítve: „Az **urbura** (bányabér) egy részéről a király lemondott a földesúr javára – így a földbirtokosok is érdekeltek lettek abban, hogy bányát nyissanak. A bányavárosok száma…” → „A bányavárosok száma a reform nyomán a **Felvidéken és Erdélyben** nőtt.”; az urbura megosztása és célja: fogalmak (urbura), miert
- rövidítve: „A **harmincad** a külkereskedelmi forgalom után fizetett vám volt; egyes városok polgárai kiváltságként mentességet kaptak alóla.” → „Egyes városok polgárai kiváltságként mentességet kaptak a harmincad alól.”; a harmincad meghatározása: fogalmak (harmincad)
- törölve (ismétlés): „A 14. századtól erősödtek a **mezővárosok**: kiváltságokkal (pl. vásártartás, egyösszegű adózás) rendelkező, de fallal nem védett, földesúri függésben maradt települések,…” → megmarad: fogalmak (mezőváros)
- rövidítve: „Az **1351-es törvények**: megerősítették az Aranybullát, kimondták az **„egy és ugyanazon nemesi szabadságot”** (a köznemesek jogilag egyenlők a bárókkal), bevezették az…” → „**I. (Nagy) Lajos törvényei**: megerősítették az Aranybullát, kimondták az **„egy és ugyanazon nemesi szabadságot”** (a köznemesek jogilag egyenlők a bárókkal), bevezetté…”; az év: evszamok (1351)
- törölve (ismétlés): hiba „Azt írod, hogy Károly a nemesség megadóztatásával növelte jövedelmeit. → A nemesség adómentes volt; a jövedelmek a regálékból és a jobbágyok (kapuadó), illetve a városok…” → megmarad: modszer.lepesek 5. lépés (hamis állítás: a nemesség adómentes volt; a jövedelem főként a regálékból)
- törölve (ismétlés): hiba „Azt írod, hogy a magyar familiáris rendszer ugyanaz, mint a nyugati hűbériség. → Hasonló, de nem azonos: a familiáris kapcsolat személyes, felmondható szolgálati viszony…” → megmarad: fogalmak (familiáris rendszer: hasonlít a hűbériségre, de nem azonos vele)

## kozepkor-hunyadiak-torokellenes-harcok

- törölve (ismétlés): „Kulcsévszámok (kerettanterv): 1396 a nikápolyi csata; 1443–1444 a hosszú hadjárat; 1444 a várnai csata; 1453 Konstantinápoly eleste; 1456 a nándorfehérvári diadal; 1458–1…” → megmarad: evszamok (1396, 1443–1444, 1444, 1453, 1456, 1458–1490)
- összevonva: „Zsigmond (1387–1437): Nikápoly (1396) után védekezés – szerb ütközőállam, déli végvárrendszer, Nándorfehérvár (1427).” → osszefoglalas (1. pont; 1387–1437: szemelyek (Zsigmond); 1396, 1427: evszamok)
- összevonva: „Hunyadi János: támadó stratégia, zsoldos sereg, szekérvár; 1442 győzelmek, hosszú hadjárat, Várna (1444), kormányzó (1446–1452), nándorfehérvári diadal (1456) – kb. 70 év…” → osszefoglalas (2. pont; 1442, 1444, 1456: evszamok; kormányzó 1446–1452: fogalmak (kormányzó), szemelyek (Hunyadi János))
- összevonva: „Mátyás külpolitikája: délen védekezés (Jajca, Szabács, Kenyérmező 1479), nyugaton terjeszkedés (cseh melléktartományok, osztrák tartományok, Bécs 1485).” → osszefoglalas (3. pont; Jajca, Szabács, Kenyérmező: jellemzes, evszamok (1479, 1485))
- összevonva: „Mátyás belpolitikája: központosítás, tehetséges köznemesek felemelése, 1467 adóreform (kincstári adó, koronavám), rendkívüli hadiadó; jövedelmek: kb. 200–250 ezerről köze…” → osszefoglalas (4. pont; 1467, kincstári adó, koronavám, jövedelmek: reszletek, evszamok)
- összevonva: „Kiadások: főként a fekete sereg és a háborúk; az adóterhek elégedetlenséget szültek (1467 erdélyi felkelés).” → osszefoglalas (4. pont; 1467 erdélyi felkelés: evszamok, miert)
- összevonva: „Reneszánsz udvar (Beatrix, Corvina, Buda, Visegrád); Mátyás halála (1490) után a központosítás eredményei elvesztek.” → osszefoglalas (5. pont; 1490: kovetkezmenyek)
- törölve (ismétlés): „Mátyás megválasztása (1458, Duna jege), a korona visszaváltása (1463, bécsújhelyi szerződés), Vitéz–Janus összeesküvés (1471), Corvin János mint tervezett örökös: ezek a…” → megmarad: szemelyek (Mátyás: 1458, Duna jege; III. Frigyes: 1463, bécsújhelyi szerződés; Vitéz János és Janus Pannonius: 1471; Corvin János), evszamok (1463, 1471)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- rövidítve [jellemzes]: „==Ez mintegy 70 évre megállította az oszmán előrenyomulást.==” → „==Hunyadi **nándorfehérvári diadala** II. Mehmed ellen mintegy 70 évre megállította az oszmán előrenyomulást.==”; javítás (szerkezeti): a kulcsmondat alanya („Ez”) egy korábbi rövidítéskor elveszett; a meglévő tényekből (bevezeto.lenyeg, miert, kovetkezmenyek, evszamok 1456) pótolva, új tény nélkül
- rövidítve: „Zsigmond **magyar király (1387)**, **cseh király (1419)** és **német-római császár (1433)** is volt.” → „Zsigmond 1419-ben lett **cseh király**.”; a magyar királyság és a császári cím (1433): szemelyek (Zsigmond)
- rövidítve: „Luxemburgi Zsigmond 1405-ben a **Garai–Cillei** bárói ligával szövetkezett, majd 1408-ban ennek megerősítésére megalapította a **Sárkányos Lovagrendet**.” → „Luxemburgi Zsigmond 1405-ben a **Garai–Cillei** bárói ligával szövetkezett; ennek megerősítésére jött létre a Sárkányos Lovagrend.”; az alapítás éve: evszamok (1408), szemelyek (Zsigmond)
- törölve (ismétlés) [reszletek.0.pontok.6]: „és 1395-ben **Óbudán** egyetemet alapított.” (helyette: „és **Óbudán** egyetemet alapított.”) → megmarad: evszamok (1395)
- rövidítve: „Zsigmond törökellenes védelme: déli végvárrendszer (központja Nándorfehérvár), ütközőállamok (Szerbia), és az 1397-es **temesvári országgyűlés** döntése a **telekkatonasá…” → „A temesvári országgyűlésen bevezetett **telekkatonaság** nem bizonyult elég hatékonynak.”; végvárrendszer, ütközőállam: jellemzes; a telekkatonaság tartalma: fogalmak (telekkatonaság), evszamok (1397)
- törölve (ismétlés): „A **szpáhik** szolgálati birtokot kaptak, amelyet nem örökíthettek – így a szultántól függtek.” → megmarad: fogalmak (szpáhi: a föld nem lett a tulajdona)
- rövidítve: „Nándorfehérvár után **Hunyadi László** megölette **Cillei Ulrikot**, a király nagybátyját; V. László ezért **1457-ben** lefejeztette Lászlót, Mátyást pedig fogságba vitte…” → „Nándorfehérvár után **Hunyadi László** megölette **Cillei Ulrikot**, a király nagybátyját; V. László ezért lefejeztette Lászlót, Mátyást pedig fogságba vitte.”; az év: evszamok (1457), szemelyek (Hunyadi László)
- rövidítve: „Hunyadi János **hosszú hadjáratának** (1443–44) célja **Drinápoly** (a török főváros) elérése volt. Nem jutott el odáig, de több győzelmet aratott.” → „Hunyadi János **hosszú hadjáratának** célja **Drinápoly** (a török főváros) elérése volt. Nem jutott el odáig, de több győzelmet aratott.”; az évek: evszamok (1443–1444)
- rövidítve: „Mátyás **központosított** monarchiája a tőle függő hivatalnokokra, a **köznemességre** és a városokra támaszkodott. Udvarának humanista történetírói **Antonio Bonfini** é…” → „A központosított monarchia a **köznemességre** és a városokra is támaszkodott; Mátyás udvarának Bonfini mellett másik humanista történetírója **Galeotto Marzio** volt.”; a központosított rendi monarchia: fogalmak; Bonfini: szemelyek
- rövidítve: „Mátyás belpolitikája: központosítás, tehetséges köznemesek felemelése, 1467 adóreform (kincstári adó, koronavám), rendkívüli hadiadó; jövedelmek: kb. 200–250 ezerről köze…” → „Mátyás jövedelmei a kincstári adó, a koronavám és a rendkívüli hadiadó nyomán kb. 200–250 ezerről közel 1 millió forintra nőttek.”; központosítás, köznemesek felemelése: osszefoglalas 4. pont, reszletek; az adóreform éve: evszamok (1467)
- törölve (ismétlés): hiba „Összekevered, hogy ki esett el Várnánál, és ki halt meg 1456 után. → Várnánál I. Ulászló király esett el (1444); Hunyadi János 1456-ban, a nándorfehérvári diadal után hal…” → megmarad: hibak („Azt írod, hogy a várnai csatában Hunyadi János halt meg.” – ugyanaz a tartalom)

# 3. köteg: kora újkor (leckek-kora-ujkor.json)

## koraujkor-felfedezesek-korai-kapitalizmus

- összevonva: „Ok: drága keleti áruk, nemesfémhiány, oszmán–arab közvetítő kereskedelem + új hajózási technika.” → osszefoglalas (1. pont)
- összevonva: „Új eszközök és feltételek: karavella, iránytű, asztrolábium, Tengerész Henrik hajózási vállalkozásai; 1453 (Konstantinápoly eleste) és az egységes Spanyolország (1492: Gr…” → osszefoglalas (1. pont; Tengerész Henrik: szemelyek; 1453, 1492 (Granada): evszamok)
- összevonva: „Portugálok kelet felé: Dias (1488), Vasco da Gama (1498, India). Spanyolok nyugat felé: Kolumbusz (1492, Amerika), Magellán–Elcano (1519–1522, Föld körüli út).” → osszefoglalas (2. pont; 1488, 1492, 1498, 1519–1522: evszamok)
- összevonva: „1492-től számítjuk az újkort; 1494 tordesillasi szerződés: spanyol–portugál érdekszféra-felosztás.” → osszefoglalas (2. pont; 1492 (az újkor kezdete), 1494: evszamok)
- összevonva: „Gyarmatosítás: azték és inka birodalom bukása, őslakosság pusztulása, afrikai rabszolga-kereskedelem.” → osszefoglalas (3. pont)
- összevonva: „Atlanti háromszög: Európa (iparcikk) – Afrika (rabszolgák) – Amerika (ültetvényi termékek: cukor, dohány, gyapot).” → osszefoglalas (3. pont)
- összevonva: „Világkereskedelem: a súlypont a Földközi-tengerről az Atlanti-óceánra kerül (Antwerpen, Amszterdam, London).” → osszefoglalas (4. pont)
- összevonva: „Árforradalom: amerikai ezüst → infláció → nyernek a vállalkozók, vesztenek a fix jövedelműek.” → osszefoglalas (4. pont)
- összevonva: „Nyugat-Európa: korai kapitalizmus – tőke, tőkés, bérmunkás, manufaktúra, bank, tőzsde, részvénytársaság, bekerítés.” → osszefoglalas (5. pont)
- összevonva: „Kelet-Közép-Európa (Magyarország is): majorság, robot, röghöz kötés – örökös jobbágyság.” → osszefoglalas (5. pont)
- osszefoglalas: 10 pont helyett 5 (Lényeg)
- összevonva: evszamok „1492 – Kolumbusz eléri Amerikát – Amerika felfedezése; a magyar periodizációban az újkor kezdete.” → „1492 – Kolumbusz eléri Amerikát – Amerika felfedezése; a magyar periodizációban az újkor kezdete. Ugyanebben az évben Granada eleste: a spanyol uralkodók befejezik a móro…”; az azonos évű két sor egy sorba vonva
- összevonva: evszamok „1492 – Granada eleste: a spanyol uralkodók befejezik a mórok kiűzését az Ibériai-félszigetről.” → evszamok (az előző 1492-es sorban)
- rövidítve: „A felfedezések után a kereskedelem súlypontja a Földközi-tengerről az Atlanti-óceán partjára került. Nyugat-Európa iparcikkeket adott Közép-Európának, onnan mezőgazdasági…” → „Nyugat-Európa iparcikkeket adott Közép-Európának, onnan mezőgazdasági termékeket kapott: ez a nemzetközi munkamegosztás.”; a súlypont áthelyeződése: jellemzes, kovetkezmenyek
- törölve (ismétlés): „**Bartolomeu Diaz** 1488-ban jutott el Afrika déli csücskéig, a **Jóreménység fokáig** – ezzel megnyílt a tengeri út India felé.” → megmarad: evszamok (1488, Jóreménység foka), szemelyek (Bartolomeu Dias)
- rövidítve: „**Magellán** útközben, a Fülöp-szigeteken a helyiekkel vívott harcban meghalt, de egyik hajója 1522-ben visszaért Spanyolországba – ez gyakorlatban igazolta, hogy a Föld…” → „**Magellán** expedíciójának hazatérése a gyakorlatban igazolta, hogy a Föld gömb alakú.”; Magellán halála a Fülöp-szigeteken: szemelyek, hibak; a hazatérés: evszamok (1519–1522)
- törölve (ismétlés): „A kapitalizmus = **piacgazdaság**: a piac (kereslet és kínálat) a gazdaság fő mozgatója, a hangsúly a termelésbe fektetett tőkén van.” → megmarad: fogalmak (piacgazdaság, kapitalizmus)
- törölve (ismétlés): hiba „„Az atlanti kereskedelmi háromszög Európa és Amerika között zajlott.” → A háromszög három csúcsa Európa, Afrika és Amerika: Afrika az ültetvények rabszolgamunka-forrása v…” → megmarad: fogalmak (atlanti kereskedelmi háromszög), osszefoglalas 3. pont
- kétes, nem nyúltam hozzá: az evszamok „1453 – Konstantinápoly eleste” sorát az idovonal.json a kozepkor-hunyadiak-torokellenes-harcok leckéhez sorolja (ott is megvan); itt a felfedezések okaként (miert) marad.

## koraujkor-reformacio-katolikus-megujulas

- összevonva: „Okok: egyházi visszaélések (búcsúcédula), könyvnyomtatás, a fejedelmek hatalmi és anyagi érdekei.” → osszefoglalas (1. pont)
- összevonva: „1517 Luther 95 tétele → evangélikus egyház: hit általi üdvözülés, Biblia tekintélye, anyanyelvű istentisztelet.” → osszefoglalas (2. pont; 1517: evszamok; a tanítás: fogalmak (evangélikus))
- összevonva: „Kálvin (Genf) → református egyház: predesztináció, presbiterek; VIII. Henrik (1534) → anglikán egyház.” → osszefoglalas (2. pont; predesztináció, presbiterek: fogalmak (református, presbitérium); 1534: evszamok)
- összevonva: „1555 augsburgi vallásbéke: a fejedelem dönt alattvalói vallásáról.” → osszefoglalas (2. pont; 1555: evszamok)
- összevonva: „Katolikus válasz: tridenti zsinat (1545–1563), jezsuiták (1540), Index, barokk művészet.” → osszefoglalas (3. pont; 1540, 1545–1563: evszamok)
- összevonva: „Franciaország: hugenották és katolikusok harca (1572 Szent Bertalan-éj), 1598 nantesi ediktum – korlátozott vallásszabadság.” → osszefoglalas (4. pont; 1572 Szent Bertalan-éj, 1598: evszamok, miert)
- összevonva: „Magyarország: gyors protestáns térnyerés Mohács után; Károli-Biblia (1590); erdélyi vallási türelem (1568).” → osszefoglalas (5. pont; 1568, 1590: evszamok)
- összevonva: „17. század: Pázmány Péter – katolikus megújulás, nagyszombati egyetem (1635), magyar irodalmi nyelv.” → osszefoglalas (5. pont; 1635: evszamok)
- összevonva: „1648 vesztfáliai békék: a vallásháborúk korának lezárása.” → osszefoglalas (4. pont; 1648: evszamok)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- rövidítve: „Az **anabaptisták** (újrakeresztelők) csak a felnőttkori keresztséget fogadták el. Az antitrinitáriusokat (unitáriusokat) szinte mindenütt üldözték, kivéve Lengyelországo…” → „Az antitrinitáriusokat (unitáriusokat) szinte mindenütt üldözték, kivéve Lengyelországot és Erdélyt.”; az anabaptisták meghatározása: fogalmak (anabaptizmus)
- rövidítve: „Az **evangélikus** (lutheránus) tanítás: hit általi üdvözülés, a Biblia az egyetlen tekintély, anyanyelvű istentisztelet. Elveti a búcsúcédulákat, az egyház gazdagságát é…” → „Az **evangélikus** tanítás elveti a búcsúcédulákat, az egyház gazdagságát és a pápa hatalmát; az egyházi birtokok világi kézbe kerülnek (szekularizáció).”; hit általi üdvözülés, Biblia, anyanyelvű istentisztelet: jellemzes, fogalmak (evangélikus, szekularizáció)
- rövidítve: „A **református** (kálvinista) tanítás: **predesztináció** (eleve elrendelés), dísztelen templomok, egyházi hierarchia nélkül; a gyülekezetet a választott **presbitérium**…” → „A **református** templomok dísztelenek, az egyházban nincs hierarchia; fontos az iskoláztatás és a dolgos, takarékos élet, és elismeri a zsarnokkal szembeni ellenállás jo…”; predesztináció, presbitérium: fogalmak (református, presbitérium)
- rövidítve: „Magyarországon **Dévai Bíró Mátyást** „magyar Lutherként” emlegették. **Sylvester János** 1541-ben Sárvár-Újszigeten kiadta az **Újtestamentum** első teljes magyar fordít…” → „Nyomdák alakultak (Sárvár, Sárospatak, Debrecen); Sylvester János Újtestamentuma Sárvár-Újszigeten jelent meg. A reformáció főleg Erdélyben, a hódoltságban, a Királyság k…”; Dévai Bíró Mátyás: szemelyek; Sylvester János és 1541: szemelyek, evszamok
- törölve (ismétlés): „Angliában **I. Erzsébet** (1558–1603) uralkodása alatt szilárdult meg az anglikán egyház.” → megmarad: szemelyek (I. Erzsébet: angol királynő 1558–1603, megszilárdította az anglikán egyházat)
- törölve (ismétlés): „1648 vesztfáliai békék: a vallásháborúk korának lezárása.” → megmarad: evszamok (1648), kovetkezmenyek
- törölve (ismétlés): hiba „„Az ellenreformáció és a katolikus megújulás ugyanaz.” → A katolikus megújulás az egyház belső reformja (tridenti zsinat, papképzés); az ellenreformáció a protestánsok vi…” → megmarad: fogalmak (ellenreformáció és katolikus megújulás), jellemzes
- kétes, nem nyúltam hozzá: az evszamok „1568 – tordai országgyűlés” sorát az idovonal.json a koraujkor-erdely leckéhez sorolja (ott is megvan); itt az unitárius vallás és a magyar reformáció kontextusaként marad.

## koraujkor-mohacs-harom-reszre-szakadas

- összevonva: „Jagelló-kor: II. Ulászló alatt gyenge királyi hatalom, 1505 rákosi végzés, 1514 Dózsa-felkelés, 1515 Habsburg–Jagelló házassági szerződés.” → osszefoglalas (1. pont; 1505 rákosi végzés, 1515 házassági szerződés: evszamok, fogalmak, miert)
- összevonva: „Előzmények: gyenge Jagelló-kori királyi hatalom, pártharcok, pénzhiány; 1521 Nándorfehérvár eleste.” → osszefoglalas (1. pont; 1521: evszamok)
- összevonva: „1526. augusztus 29. Mohács: Tomori Pál vezette kis magyar sereg veresége I. Szulejmántól; II. Lajos halála.” → osszefoglalas (2. pont; 1526. augusztus 29.: evszamok)
- összevonva: „Kettős királyválasztás 1526: Szapolyai János (Székesfehérvár) és I. Ferdinánd (Pozsony) → belháború.” → osszefoglalas (3. pont; 1526, Székesfehérvár, Pozsony: evszamok)
- összevonva: „1538 váradi béke; 1540 János halála, János Zsigmond születése.” → osszefoglalas (3. pont; 1538 váradi béke: evszamok; 1540, János Zsigmond: miert, szemelyek (Szapolyai János))
- összevonva: „1541 Buda eleste → három részre szakadás: királyi Magyarország, hódoltság, Erdélyi Fejedelemség.” → osszefoglalas (3. pont; 1541: evszamok)
- összevonva: „Várháborúk: Kőszeg 1532 (Jurisics), Eger 1552 (Dobó), Szigetvár 1566 (Zrínyi); 1568 drinápolyi béke.” → osszefoglalas (4. pont; 1532, 1552, 1566, 1568: evszamok)
- összevonva: „Következmény: végvárrendszer, elnéptelenedés, kettős adóztatás, Habsburg-uralom kezdete.” → osszefoglalas (5. pont)
- összevonva: „Királyi Magyarország: rendi dualizmus; Hódoltság: vilajet (pasa) – szandzsák (bég), szpáhi, haradzs; Erdély: török fennhatóság alatt belső önállósággal.” → osszefoglalas (5. pont; vilajet, szandzsák, haradzs: reszletek; szpáhi: fogalmak)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- rövidítve: „**Werbőczy István** 1514-ben elkészült **Hármaskönyvét** (*Tripartitum*) 1517-ben Bécsben nyomtatták ki. Bár törvényként sosem hirdették ki, a bíróságok szokásjogként egé…” → „**Werbőczy István** **Hármaskönyvét** (*Tripartitum*) 1517-ben Bécsben nyomtatták ki. Bár törvényként sosem hirdették ki, a bíróságok szokásjogként egészen **1848-ig** ha…”; az elkészülés éve: evszamok (1514), szemelyek (Werbőczy)
- törölve (ismétlés): „Az **iszlám** öt alappillére: a hitvallás (egy Isten, Allah, és prófétája, Mohamed), a napi ötszöri ima Mekka felé fordulva, az alamizsna, a böjt a ramadán hónapjában és…” → megmarad: más lecke anyaga: kozepkor-iszlam-arab-hoditas (fogalmak: az iszlám öt pillére) – ott megvan
- rövidítve: „**1552-ben** elesett **Temesvár** is: védője, **Losonczy István** szabad elvonulás ígéretére feladta, de a törökök megszegték a megállapodást, és őt is megölték.” → „**Temesvár** védője, **Losonczy István** szabad elvonulás ígéretére feladta a várat, de a törökök megszegték a megállapodást, és őt is megölték.”; Temesvár eleste 1552-ben: evszamok
- törölve (ismétlés): „A végvárak jó része egyszerű **palánkvár** volt: földdel töltött, fából és cölöpökből épített fal.” → megmarad: fogalmak (palánkvár)
- rövidítve: „A hódoltság közigazgatása: **vilajet** (élén a beglerbég vagy pasa), azon belül **szandzsák** (élén a bég). A nem muszlim alattvalók, a **ráják** fizették a **haradzsot**…” → „A hódoltság közigazgatása: **vilajet** (élén a beglerbég vagy pasa), azon belül **szandzsák** (élén a bég). A ráják fizették a **haradzsot** (állami fejadót).”; ráják, szpáhik, janicsárok: fogalmak
- törölve (ismétlés): hiba „„A Habsburgok a Magyar Királyságot abszolutista módon, a rendek nélkül kormányozták.” → Rendi dualizmus működött: a király és a rendek (országgyűlés, megyék) együtt kormá…” → megmarad: fogalmak (rendi dualizmus), osszefoglalas 5. pont

## koraujkor-erdely

- összevonva: „1541 után a keleti országrész János Zsigmondé; 1570 speyeri szerződés: erdélyi fejedelem; főváros Gyulafehérvár.” → osszefoglalas (1. pont; 1541, 1570 speyeri szerződés: evszamok, jellemzes)
- összevonva: „Török fennhatóság (adó, külpolitikai függés), de belső önállóság; része a Partium is.” → osszefoglalas (1. pont)
- összevonva: „Három rendi nemzet: magyar nemesség (vármegyék), székelyek (székek), szászok (Szászföld, városok).” → osszefoglalas (2. pont)
- összevonva: „Románok: Balkán felől betelepülők, jobbágyok/pásztorok, rendi jogok nélkül, ortodox (megtűrt) vallás.” → osszefoglalas (2. pont)
- összevonva: „1568 Torda: vallási türelem – négy bevett vallás (katolikus, evangélikus, református, unitárius).” → osszefoglalas (3. pont; 1568: evszamok)
- összevonva: „Felekezet és etnikum összefonódik: szász = evangélikus, magyar nemes = jórészt református/unitárius, székely = sokan katolikus, román = ortodox.” → osszefoglalas (4. pont)
- összevonva: „Aranykor: Bocskai (1604–1606, hajdúk, bécsi béke) és Bethlen Gábor (1613–1629); Apáczai Csere János.” → osszefoglalas (5. pont; 1604–1606, hajdúk, bécsi béke 1606, 1613–1629: evszamok, fogalmak (hajdúszabadság))
- összevonva: „1691 Diploma Leopoldinum: Erdély a Habsburgoké, belső autonómiával.” → osszefoglalas (5. pont; 1691: evszamok, fogalmak (Diploma Leopoldinum))
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- rövidítve: „A **hajdúk** eredetileg a nyugati piacokra hajtott marhák kísérői voltak – ezért viselhettek fegyvert. Bocskai **kollektív (közösségi) nemességet** adott nekik: adómentes…” → „A **hajdúk** eredetileg a nyugati piacokra hajtott marhák kísérői voltak – ezért viselhettek fegyvert.”; a kollektív kiváltság és az adómentesség: fogalmak (hajdúszabadság)
- rövidítve: „Külpolitikai célja az volt, hogy a Habsburgok ellen fellépve **egyesítse a Magyar Királyságot és Erdélyt**; ezért kapcsolódott be protestáns oldalon a harmincéves háborúb…” → „Bethlen külpolitikai célja a Magyar Királyság és Erdély egyesítése volt.”; a harmincéves háborúban protestáns oldalon: szemelyek (Bethlen Gábor)
- rövidítve: „Erdély rendjei, a „**három nemzet**”: a magyar nemesség, a székely előkelők (**lófők**) és a szász polgárság. Szövetségük a **kápolnai unióval** (1437) kezdődött a Budai…” → „A székely előkelőket **lófőknek** nevezték. A három nemzet szövetsége a **kápolnai unióval** kezdődött, a Budai Nagy Antal-féle parasztfelkelés idején.”; a három rendi nemzet és politikai joguk: jellemzes, fogalmak (rendi nemzet); 1437: evszamok
- rövidítve: „A **románok** nem alkottak rendet: nem volt saját területük (magyar vármegyékben és a szászok földjén éltek), sokan pásztorkodtak (juh, kecske), ortodox vallásúak voltak,…” → „A románoknak nem volt saját területük: a magyar vármegyékben és a szászok földjén éltek, sokan juhot, kecskét tartottak.”; rendi jogok hiánya, ortodox vallás: jellemzes, fogalmak (megtűrt vallás)
- törölve (ismétlés): „Az ellenreformáció vezéralakja, **Pázmány Péter** esztergomi érsek 1635-ben **Nagyszombatban** egyetemet alapított.” → megmarad: evszamok (1635, Nagyszombat), szemelyek (Pázmány Péter); bővebben: koraujkor-reformacio-katolikus-megujulas
- törölve (ismétlés): hiba „„Erdélyben minden vallás egyenjogú volt.” → Csak a négy bevett vallás volt egyenjogú; az ortodox hit csak megtűrt volt.” → megmarad: modszer.tipp (4 bevett vallás, az ortodox kívül maradt), fogalmak (bevett vallás, megtűrt vallás)
- törölve (ismétlés): hiba „„A három nemzet a magyarok, a németek és a románok.” → A három rendi nemzet a magyar nemesség, a székelyek és a szászok; a románok nem alkottak rendi nemzetet.” → megmarad: modszer.tipp (3 rendi nemzet; a románok kívül maradtak), fogalmak (rendi nemzet)

## koraujkor-rakoczi-ujranepesules

- összevonva: „Előzmények: vasvári béke (1664), Bécs ostroma (1683), Szent Liga (1684), Buda visszafoglalása (1686), második mohácsi csata és pozsonyi országgyűlés (1687), zentai győzel…” → osszefoglalas (1. pont; 1664, 1683, 1684, 1686, 1687, 1697, 1699: evszamok)
- összevonva: „Okok: Habsburg abszolutizmus, birtokvisszaszerzés díja, magas adók, katonai zsarolás, rekatolizáció.” → osszefoglalas (1. pont)
- összevonva: „1703: paraszti felkelés, élére II. Rákóczi Ferenc áll; francia támogatás (XIV. Lajos), spanyol örökösödési háború.” → osszefoglalas (2. pont; 1703: evszamok (1703–1711))
- összevonva: „1705 Szécsény: konföderáció, vezérlő fejedelem, szenátus; 1707 Ónod: Habsburg-trónfosztás.” → osszefoglalas (3. pont; 1705, 1707: evszamok)
- összevonva: „Bukás okai: külföldi segítség hiánya (Höchstädt 1704), pénzügyi összeomlás, társadalmi ellentétek, 1708 Trencsén.” → osszefoglalas (4. pont; Höchstädt 1704: miert; 1708 Trencsén: evszamok)
- összevonva: „1711 szatmári béke: amnesztia, rendi alkotmány megmarad – kompromisszum.” → osszefoglalas (4. pont; 1711: evszamok)
- összevonva: „Újranépesülés: belső vándorlás, spontán bevándorlás (szerbek, románok), szervezett betelepítés (svábok).” → osszefoglalas (5. pont)
- összevonva: „Eredmény: népesség többszörösére nő, a magyarság aránya a fele alá csökken – soknemzetiségű ország.” → osszefoglalas (5. pont)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- áthelyezve [fogalmak.12.def]: „bécsi bizottság (Kollonich bíboros irányította)” → a reszletekből áthelyezve a kezdés ideje (helyette: „bécsi bizottság (az 1680-as évek végétől működött, Kollonich bíboros irányította)”)
- rövidítve: „A visszafoglalt területek a bécsi **Udvari Kamara** irányítása alá kerültek. Az **Újszerzeményi Bizottság** (az 1680-as évek végétől) vizsgálta a birtokjogot. Aki nem tud…” → „A visszafoglalt területek a bécsi **Udvari Kamara** irányítása alá kerültek. Aki nem tudta okirattal igazolni birtokjogát, vagy nem fizetett, elveszíthette birtokát, és s…”; Újszerzeményi Bizottság, fegyverváltság (10%): fogalmak
- törölve (ismétlés): „Az 1687-es pozsonyi országgyűlésen a rendek elismerték a Habsburg-ház fiágának örökös királyságát, és lemondtak az Aranybulla **ellenállási záradékáról**.” → megmarad: miert (1687, pozsonyi országgyűlés), evszamok (1687), fogalmak (ellenállási jog feladása, ellenállási záradék)
- törölve (ismétlés): „Erdély a **Diploma Leopoldinummal** (1691) került Habsburg-uralom alá. A rendi jogokat és a négy bevett vallást elismerték, de az országot Bécsből irányították.” → megmarad: fogalmak (Diploma Leopoldinum), evszamok (1691); bővebben: koraujkor-erdely
- törölve (ismétlés): „Rákóczi számított **XIV. Lajos** támogatására, mert a francia királynak az volt az érdeke, hogy a magyar felkelés lekösse a Habsburg-erőket a spanyol örökösödési háború i…” → megmarad: miert (spanyol örökösödési háború, XIV. Lajos), szemelyek (XIV. Lajos)
- rövidítve: „Rákóczi 1703-ban Lengyelországból, **Kárpátalja** felől tért vissza. A család egyik központja **Sárospatak** volt, ahol az 1708-as országgyűlés felszabadította a katonásk…” → „Rákóczi **Kárpátalja** felől tért vissza az országba. A család egyik központja **Sárospatak** volt, ahol az 1708-as országgyűlés felszabadította a katonáskodó jobbágyokat…”; „1703-ban Lengyelországból”: reszletek (kiáltvány, Brezán)
- törölve (ismétlés): „Bukás okai: külföldi segítség hiánya (Höchstädt 1704), pénzügyi összeomlás, társadalmi ellentétek, 1708 Trencsén.” → megmarad: miert (Höchstädt 1704, pénzügyi összeomlás, társadalmi ellentétek), evszamok (1708), osszefoglalas 4. pont
- törölve (ismétlés): „A 18. századi betelepítés és bevándorlás után Magyarország **etnikailag heterogén** (soknemzetiségű) ország lett, a magyarság a lakosság felénél kisebb arányra esett viss…” → megmarad: jellemzes (kulcsmondat), fogalmak (etnikailag heterogén)
- törölve (ismétlés): „Eredmény: népesség többszörösére nő, a magyarság aránya a fele alá csökken – soknemzetiségű ország.” → megmarad: jellemzes (kulcsmondat), osszefoglalas 5. pont
- törölve (ismétlés): hiba „„A betelepítés és a betelepülés ugyanaz.” → Betelepítés = szervezett, ösztönzött (pl. svábok); betelepülés/bevándorlás = spontán (pl. szerbek, románok); ezenkívül belső v…” → megmarad: fogalmak (betelepítés és betelepülés, belső vándorlás)
- törölve (ismétlés): hiba „„A 18. században a magyarok száma csökkent.” → A magyarok száma nőtt, de arányuk csökkent, mert a bevándorlók és a nemzetiségek gyorsabban gyarapodtak.” → megmarad: modszer.tipp (szám és arány)
- javítás: jellemzes „A népesség 1720 és 1787 között több mint háromszorosára, kb. 8 millióra nőtt” → „A népesség a 18. század elejétől a század végéig több mint a kétszeresére nőtt, megközelítette a 10 milliót”, forrás: OH-TOR10TB tankönyv 107–108. o. (a lecke `kovetkezmenyek` mezője és ellenőrzési jegyzete már ezt az adatot követte; a két mező ellentmondott egymásnak)

## koraujkor-alkotmanyos-allamok-felvilagosodas

- összevonva: „Angol polgárháború: 1642 kitör, 1649 I. Károly kivégzése, köztársaság, Cromwell; 1660 a Stuartok visszatérnek.” → osszefoglalas (1. pont; 1642, 1649, köztársaság: evszamok, miert; Cromwell: szemelyek; 1660: reszletek (restauráció))
- összevonva: „Abszolutizmus (XIV. Lajos) ↔ Anglia: dicsőséges forradalom (1688), Jognyilatkozat (1689) → alkotmányos monarchia.” → osszefoglalas (1. pont; 1688, 1689: evszamok)
- összevonva: „Brit rendszer: kétkamarás parlament, cenzusos választójog, két párt, felelős kormány, miniszterelnök; a király uralkodik, de nem kormányoz.” → osszefoglalas (2. pont)
- összevonva: „Felvilágosodás: ész, természetes jogok, társadalmi szerződés (Locke, Rousseau), hatalmi ágak megosztása (Montesquieu 1748), népfelség (Rousseau 1762), szabad verseny (Ada…” → osszefoglalas (3. pont; 1748, 1762, 1776: evszamok, szemelyek)
- összevonva: „USA: 1776 Függetlenségi nyilatkozat, 1787 alkotmány; szövetségi elnöki köztársaság, Kongresszus (Szenátus + Képviselőház), Legfelsőbb Bíróság; első elnök Washington.” → osszefoglalas (4. pont; 1776, 1787: evszamok; Washington: szemelyek)
- összevonva: „1789 francia forradalom; augusztus 26. Emberi és polgári jogok nyilatkozata: jogegyenlőség, népfelség, hatalmi ágak megosztása, közteherviselés, szólás- és vallásszabadsá…” → osszefoglalas (5. pont; 1789, augusztus 26.: evszamok)
- összevonva: „Jakobinus diktatúra (1793–1794, Robespierre), Napóleon császársága (1804–1814/1815), Waterloo (1815), Szent Szövetség.” → osszefoglalas (5. pont; 1793–1794, 1804–1814/1815, 1815 Waterloo, Szent Szövetség: evszamok, kovetkezmenyek; Robespierre: szemelyek)
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- rövidítve: „Anglia és Skócia 1707-ben egyesült Nagy-Britanniává, 1801-ben pedig Írországgal is (Nagy-Britannia és Írország Egyesült Királysága).” → „1801-ben Nagy-Britannia Írországgal is egyesült (Nagy-Britannia és Írország Egyesült Királysága).”; Anglia és Skócia egyesülése (1707): evszamok
- törölve (ismétlés) [reszletek.1.pontok.3]: „Az 1787-es alkotmány szerint” (helyette: „Az alkotmány szerint”) → megmarad: evszamok (1787)
- törölve (ismétlés) [reszletek.1.pontok.4]: „Az amerikai alkotmány (1787) szerint” (helyette: „Az amerikai alkotmány szerint”) → megmarad: evszamok (1787)
- törölve (ismétlés) [reszletek.3.pontok.0]: „az államcsőd miatt **1789-ben** – 1614 óta először – hívta” (helyette: „az államcsőd miatt – 1614 óta először – hívta”) → megmarad: evszamok (1789), miert (1789, rendi gyűlés)
- törölve (ismétlés) [reszletek.3.pontok.4]: „Napóleon **1804-ben** császárrá koronázta magát; ugyanebben az évben jelent meg” (helyette: „Napóleon császárrá koronázásának évében jelent meg”) → megmarad: evszamok (1804–1814/1815)
- törölve (ismétlés): „A jakobinus diktatúra (Robespierre) bukása után a **Direktórium** (1795–1799) kormányzott. Napóleon 1799-ben államcsínnyel vette át a hatalmat, 1804-ben császár lett, 181…” → megmarad: evszamok (1795–1799, 1799, 1804–1814/1815), fogalmak (Direktórium), szemelyek (Robespierre, Napóleon)
- törölve (ismétlés): hiba „„Az alkotmányos monarchiában a király hozza a törvényeket.” → A törvényeket a parlament hozza; a király hozzájárulása formális, a kormány a parlamentnek felelős.” → megmarad: jellemzes (kulcsmondat), fogalmak (alkotmányos monarchia)
- törölve (ismétlés): hiba „„A 18. századi Angliában általános választójog volt.” → Cenzusos választójog volt: csak a vagyonos férfiak szavazhattak.” → megmarad: fogalmak (cenzus és általános választójog), osszefoglalas 2. pont
- kétes, nem nyúltam hozzá: Robespierre `evek` mezője „1793–1794” – az audit ezt élettartamként hibásnak jelölte (valós életévek 1758–1794), de a leckében a szemelyek `evek` mező a szereplés idejét jelöli (pl. Montesquieu „1748: …”), így ez nem ténybeli hiba.

## koraujkor-maria-terezia-ii-jozsef

- összevonva: „Háttér: szatmári béke (1711), Pragmatica Sanctio (1723), Habsburg–rendi kompromisszum.” → osszefoglalas (1. pont; 1711, 1723: jellemzes, evszamok)
- összevonva: „Mária Terézia (1740–1780): osztrák örökösödési háború, Szilézia elvesztése, 1741 a magyar rendek segítsége.” → osszefoglalas (2. pont; 1740–1780: evszamok, szemelyek; 1741: jellemzes)
- összevonva: „Felvilágosult abszolutizmus: felülről, rendeletekkel végrehajtott modernizáció az állam erősítéséért.” → osszefoglalas (3. pont)
- összevonva: „Mária Terézia reformjai: kettős vámhatár (1754), úrbéri rendelet (1767), Ratio Educationis (1777) – óvatosan, a rendekkel kompromisszumban.” → osszefoglalas (3. pont; 1754, 1767, 1777: evszamok, jellemzes)
- összevonva: „II. József (1780–1790): „kalapos király”; türelmi rendelet (1781), szerzetesrendek feloszlatása, nyelvrendelet (1784), népszámlálás, kerületek, jobbágyrendelet (1785).” → osszefoglalas (4. pont; 1780–1790, 1781, 1784, 1785: evszamok, jellemzes; népszámlálás: jellemzes)
- összevonva: „1790: rendeleteinek visszavonása – kivéve a türelmi, a jobbágy- és a lelkészségi rendeletet.” → osszefoglalas (4. pont; 1790 és a három kivétel (türelmi, jobbágy-, lelkészségi rendelet): jellemzes, miert, hibak)
- összevonva: „Hatás: a reformkor kérdéseinek (jobbágykérdés, nyelvkérdés, gazdasági függés) előkészítése.” → osszefoglalas (5. pont)
- osszefoglalas: 7 pont helyett 5 (Lényeg)
- összevonva: evszamok „1784 – A Horea-felkelés Erdélyben; ugyanebben az évben a nyelvrendelet.” → evszamok (1784 – a két azonos évű sor összevonva)
- összevonva: evszamok „1784 – Nyelvrendelet (német hivatalos nyelv).” → „1784 – Nyelvrendelet (német hivatalos nyelv); Horea-felkelés Erdélyben.”; a két 1784-es sor egy sorba olvadt; Horea-felkelés: miert
- áthelyezve [fogalmak.3.def]: „Mária Terézia 1767-es rendelete, amely országosan egységesen szabályozta a jobbágytelek” → a két azonos fogalom (úrbéri rendelet, Urbárium) egy meghatározásba olvadt (helyette: „Mária Terézia 1767-es rendelete (**Urbárium**), amely országosan egységesen szabályozta és maximálta a jobbágytelek”)
- törölve (ismétlés): fogalmak „Urbárium ⇒ Mária Terézia úrbéri rendelete (1767): egységesen szabályozta és maximálta a jobbágytelek nagyságát és a jobbágyterheket (robot, kilenced).” → megmarad: fogalmak (úrbéri rendelet – a név és a „maximálta” szó oda került)
- törölve (ismétlés) [reszletek.0.pontok.2]: „Az **úrbéri rendelet** (1767) egy” (helyette: „Az **úrbéri rendelet** egy”) → megmarad: evszamok (1767)
- rövidítve: „Az úrbéri rendelet (**Urbárium**, 1767) előzménye a jobbágyfelkelés veszélye volt. Maximálta a jobbágyterheket (robot, kilenced), és elkülönítette a majorsági és az úrbér…” → „Az úrbéri rendelet elkülönítette a majorsági és az úrbéres földet; hosszú távon a feudális viszonyokat rögzítette.”; előzménye (parasztmozgalmak, felkelésveszély): miert; a robot és a kilenced maximálása: fogalmak (úrbéri rendelet), miert; 1767: evszamok
- törölve (ismétlés) [reszletek.0.pontok.5]: „A **Ratio Educationis** (1777) egységes” (helyette: „A **Ratio Educationis** egységes”) → megmarad: evszamok (1777)
- törölve (ismétlés): „**Jobbágyrendelete** (1785) a szabad költözés mellett azt is lehetővé tette, hogy a jobbágyok szabadon **mesterséget tanuljanak**.” → megmarad: fogalmak (jobbágyrendelet: szabad költözés, tanulás, mesterség választása), evszamok (1785)
- rövidítve: „II. József **nyelvrendelete** (1784) a közigazgatás nyelvévé a latin helyett a németet tette. Érve az volt, hogy a latin **holt nyelv**: senki sem beszéli anyanyelveként.” → „II. József a nyelvrendeletet azzal indokolta, hogy a latin **holt nyelv**.”; a rendelet tartalma: fogalmak (nyelvrendelet), evszamok (1784); a holt nyelv meghatározása: fogalmak (holt nyelv)
- törölve (ismétlés): hiba „„II. József minden rendeletét visszavonta.” → Három kivétellel: a türelmi rendelet, a jobbágyrendelet és a lelkészségekről szóló rendelet érvényben maradt.” → megmarad: miert (a három kivétel), szemelyek (II. József), osszefoglalas 4. pont
- törölve (ismétlés): hiba „„II. József a magyar nyelvet tette hivatalossá.” → A nyelvrendelet (1784) a németet tette hivatalossá a latin helyett; éppen ez váltotta ki a magyar nyelv védelmének mozg…” → megmarad: fogalmak (nyelvrendelet), kovetkezmenyek (a magyar nyelv védelmének mozgalma)

# 4. köteg: újkor (leckek-ujkor.json)

## ujkor-uj-eszmek

- összevonva: „A 19. század három nagy eszméje: liberalizmus, nacionalizmus, konzervativizmus.” → osszefoglalas (1. pont)
- összevonva: „Liberalizmus: egyéni szabadság, szabadságjogok, jogegyenlőség, alkotmányosság, népképviselet, hatalmi ágak megosztása, szabad verseny.” → osszefoglalas (2. pont)
- összevonva: „Nacionalizmus: a nemzet a legfontosabb közösség; cél a nemzeti egység és önállóság, a nemzetállam.” → osszefoglalas (3. pont)
- összevonva: „Konzervativizmus: hagyomány, vallás, tekintély, fokozatosság; a forradalom elutasítása (Burke, Metternich).” → osszefoglalas (4. pont)
- összevonva: „A gazdasági liberalizmus megalapozója Adam Smith: szabad verseny, „láthatatlan kéz”.” → osszefoglalas (2. pont; „láthatatlan kéz”: fogalmak (gazdasági liberalizmus), szemelyek (Adam Smith))
- összevonva: „Az 1848-as forradalmak liberális és nemzeti célokat tűztek ki.” → osszefoglalas (5. pont; 1848: evszamok, jellemzes)
- összevonva: „Magyarországon a reformkor vezetői (Kossuth) liberális nacionalisták voltak; a politikai nemzet elve ütközött a nemzetiségek törekvéseivel.” → osszefoglalas (5. pont; Kossuth: jellemzes, szemelyek)
- összevonva: „Az eszmék három forradalmi hullámban ütköztek az 1815-ös renddel: 1820-as évek, 1830-as évek, 1848 („népek tavasza”: Párizs, Bécs, Pest).” → osszefoglalas (5. pont; 1815, 1820-as évek, 1830-as évek, 1848, Párizs–Bécs–Pest: evszamok, jellemzes)
- összevonva: „A nacionalizmus előbb kulturális téren jelent meg (nyelv, múlt, irodalom), majd politikai célt kapott: a nemzetállamot.” → osszefoglalas (3. pont)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- rövidítve: „A nacionalizmus két szinten jelent meg. **Kulturálisan**: a nemzeti nyelvért folyó küzdelem, a történelmi múlt kutatása, a hagyományok, népzene, néptánc, irodalom ápolása…” → „A nacionalizmus a kulturális szakasz után **politikai** célt kapott: az egységes, független nemzetállam megteremtését – ez közös cél volt a liberalizmussal.”; a kulturális szint (nyelv, múlt, hagyomány, zene, tánc, irodalom): fogalmak (kulturális nacionalizmus)
- rövidítve: „A konzervativizmus jelszava lehetne: „régiből, ami jó, megtartani, s egyszerre javítani”. Nem gyökeres változást, hanem lassú, fokozatos reformokat akart.” → „A konzervativizmus jelszava lehetne: „régiből, ami jó, megtartani, s egyszerre javítani”.”; a fokozatos reform elve: reszletek (előző pont), fogalmak (konzervativizmus)
- rövidítve: „A forradalmi hullámok: az **1820-as években** Spanyolország, Itália (Nápoly, Piemont) és Görögország (szabadságharc a török ellen); **1830-ban** a párizsi júliusi forrada…” → „A hullámok részletei: Itáliában Nápoly és Piemont mozdult meg, a görögök a török ellen vívtak szabadságharcot; Párizsban 1830-ban a júliusi forradalom győzött, Belgium pe…”; a hullámok sorrendje és helyszínei (1820-as évek, 1830-as évek, 1848; Spanyolország, lengyel felkelés): evszamok, jellemzes
- törölve (ismétlés): „A munkásság érdekeit képviselő **szocializmust** és **marxizmust** (Marx és Engels: *Kommunista kiáltvány*, 1848) a Polgári nemzetállam és marxizmus lecke tárgyalja.” → megmarad: más lecke anyaga: ujkor-polgari-nemzetallam-marxizmus (szocializmus, marxizmus, Kommunista kiáltvány, 1848) – ott megvan; a szocializmus mint vizsgaeszme: Tanári tipp
- törölve (ismétlés): hiba „A liberalizmust az általános választójoggal azonosítani. → A 19. századi liberálisok többsége vagyoni vagy műveltségi cenzushoz kötötte a választójogot; az általános vála…” → megmarad: fogalmak (demokrácia: a demokraták általános választójoga, a liberálisok cenzusa)
- törölve (ismétlés): hiba „A konzervativizmust minden változás elutasításának tekinteni. → A konzervatívok a forradalmat és a hirtelen változást utasították el, a fokozatos reformot elfogadták.” → megmarad: fogalmak (konzervativizmus: nem minden változást utasít el, a forradalmat elveti)

## ujkor-ipari-forradalom

- törölve (ismétlés): „Az ipari forradalom a kézi termelésről a gépi nagyiparra való áttérés.” → megmarad: jellemzes (kulcsmondat), fogalmak (ipari forradalom)
- összevonva: „Első hullám (kb. 1760-tól, Nagy-Britannia): textilipar (fonógép, szövőgép), Watt gőzgépe (1769), gyár, vasút (1825, 1830), gőzhajó.” → osszefoglalas (2. pont; kb. 1760, 1769, 1825, 1830: evszamok, jellemzes, fogalmak)
- összevonva: „Az első hullám okai Angliában: tőke, gyarmatok (gyapot, piac), munkaerő, szén és vas, kereskedelem.” → osszefoglalas (1. pont)
- összevonva: „Második hullám (19. sz. utolsó harmada–1914, USA és Németország): kutatás-fejlesztés, elektromosság, kőolaj, vegyipar, acél, robbanómotor, autó.” → osszefoglalas (3. pont; USA, Németország, 1914-ig: jellemzes)
- összevonva: „Edison (izzólámpa, 1879), Ford (T-modell 1908, futószalag 1913) – tömegtermelés.” → osszefoglalas (3. pont; Edison 1879, Ford 1908, 1913: evszamok, szemelyek)
- összevonva: „Magyarország: Ganz Ábrahám öntödéje (1844), Ganz gyár – transzformátor, Kandó Kálmán; a dualizmus korában gyors iparosodás.” → osszefoglalas (4. pont; 1844: evszamok)
- összevonva: „Következmények: urbanizáció, munkásság kialakulása, munkanélküliség, környezetszennyezés, monopóliumok, világgazdaság.” → osszefoglalas (5. pont)
- összevonva: „Az angliai kezdet feltételei: gyarmati nyersanyag és piac, bekerítések, manufaktúrák, 1689-es jognyilatkozat és alkotmányos monarchia.” → osszefoglalas (1. pont; 1689: evszamok, miert; manufaktúrák: miert (M6 bekerítések, gyarmatok))
- összevonva: „A második hullám új ágazatai: acél, robbanómotor, autó, elektromosság, vegyipar, telefon; magyar vonatkozás: Csonka–Bánki, Galamb, Puskás, Bláthy–Déri–Zipernowsky, Kandó.” → osszefoglalas (3. és 4. pont)
- összevonva: „A tőkekoncentráció monopóliumokhoz és pénztőkéhez vezetett, a szabad verseny helyét részben a nagyvállalatok vették át.” → osszefoglalas (5. pont)
- osszefoglalas: 10 pont helyett 5 (Lényeg)
- törölve (ismétlés): „Időrend: az **első ipari forradalom** a 18. század második felében Angliában indult (textilipar, gőzgép, vasút, gőzhajó), a **második** a 19. század második felében, főle…” → megmarad: jellemzes (két hullám: idő, hely, iparágak), modszer.lepesek (melyik hullám: textil–gőz–vasút → első; elektromosság–vegyipar–autó → második)
- törölve (ismétlés): „Második hullám (19. sz. utolsó harmada–1914, USA és Németország): kutatás-fejlesztés, elektromosság, kőolaj, vegyipar, acél, robbanómotor, autó.” → megmarad: jellemzes (második hullám: USA, Németország, kutatás-fejlesztés, elektromosság, kőolaj, vegyipar), osszefoglalas 3. pont
- törölve (ismétlés): „A második ipari forradalom végére a szabadversenyes kapitalizmust a **monopolkapitalizmus** váltotta fel: néhány óriásvállalat határozta meg a piacot és az árakat.” → megmarad: fogalmak (monopolkapitalizmus: néhány óriásvállalat uralja a piacot, korlátozza a szabad versenyt)
- áthelyezve [osszefuggesek.magyar]: „ (lásd a dualizmus kori gazdaságról szóló leckét)” → a más leckére utaló meta-hivatkozás kikerült; a mondat tartalma marad, részletesen: ujkor-dualizmus-gazdasag-tarsadalom

## ujkor-reformkor

- összevonva: „Reformkor: 1830–1848; nyitánya Széchenyi *Hitel* című műve (1830); az első reformországgyűlés 1832–1836, Pozsonyban.” → osszefoglalas (1. pont; 1830, 1830–1848, 1832–1836 Pozsony: evszamok, jellemzes)
- összevonva: „Fő kérdések: a magyar nyelv ügye (1844: magyar államnyelv), a jobbágykérdés (örökváltság, jobbágyfelszabadítás), a polgári alkotmányosság (közteherviselés, jogegyenlőség,…” → osszefoglalas (1. pont; 1844 államnyelv: evszamok, miert, kovetkezmenyek)
- összevonva: „A reformellenzék programja az érdekegyesítés: kiváltságok feladása, jogkiterjesztés.” → osszefoglalas (2. pont)
- összevonva: „Széchenyi: gazdasági modernizáció, fokozatosság, Béccsel egyetértésben (MTA, Lánchíd, gőzhajózás, Duna-szabályozás).” → osszefoglalas (3. pont)
- összevonva: „Kossuth: Pesti Hírlap, nyilvánosság, kötelező örökváltság állami kárpótlással, közteherviselés, iparfejlesztés, Védegylet (1844); a reformellenzék vezére lett.” → osszefoglalas (3. pont; Pesti Hírlap, 1844: evszamok, reszletek; a reformellenzék vezére: szemelyek (Kossuth))
- összevonva: „1847: Ellenzéki Párt és Ellenzéki nyilatkozat (Deák) – az 1848-as törvények előképe.” → osszefoglalas (4. pont; 1847: evszamok, kovetkezmenyek)
- összevonva: „A magyar nemzetállami törekvések (politikai nemzet) és a nemzetiségek érdekei között feszültség alakult ki.” → osszefoglalas (5. pont)
- összevonva: „A reformkor pártjai: a Konzervatív Párt (1846), az Ellenzéki Kör és Ellenzéki Nyilatkozat (1847), a centralisták és a Fiatal Magyarország.” → osszefoglalas (4. pont; 1846, 1847: evszamok, fogalmak (Konzervatív Párt, centralisták, Fiatal Magyarország))
- összevonva: „Gazdaság: gőzhajózás, Pest–Vác vasút (1846), bankok (Pesti Takarékpénztár 1840), gyáripar; kivitel: búza, szarvasmarha, bor.” → osszefoglalas (5. pont; Pest–Vác vasút 1846: evszamok; Pesti Takarékpénztár, kivitel: reszletek)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- összevonva: evszamok „1841 – Kossuth a Pesti Hírlap szerkesztője; Széchenyi–Kossuth vita (Kelet népe)” → „1841 – Széchenyi–Kossuth vita (Kelet népe).”; a Pesti Hírlap szerkesztése: az „1841–1844” sor (a két sor ugyanazt mondta)
- törölve (ismétlés) [reszletek.0.pontok.4]: „Pest–Vác vasút (1846), bankok” (helyette: „Pest–Vác vasút, bankok”) → megmarad: evszamok (1846)
- törölve (ismétlés) [reszletek.2.pontok.2]: „**Hitel** (1830), **Világ**” (helyette: „**Hitel**, **Világ**”) → megmarad: evszamok (1830)
- rövidítve: „**Széchenyi** tevékenysége: a pesti **kaszinó** (1827), lóversenyek, gőzhajózás, folyószabályozás, a Vaskapu hajózhatóvá tétele, a Lánchíd, az **Óbudai Hajógyár** kezdemé…” → „Széchenyi kezdeményezte a Vaskapu hajózhatóvá tételét és az **Óbudai Hajógyárat** is; főnemesként saját vagyonát is befektette. Programja a gazdaság felől érvelt, és a Ha…”; kaszinó: evszamok (1827), reszletek (Nemzeti Kaszinó); lóversenyek, gőzhajózás, Lánchíd: reszletek („Alkotásai közül” pont); folyószabályozás: szemelyek (Duna-szabályozás)
- rövidítve: „A *Hitel* (1830) szerint a fejlődés fő akadálya az ősiség és a hitelhiány. Széchenyi azt javasolta, hogy nem nemes is birtokolhasson földet (**jus proprietatis**, birtokb…” → „Széchenyi szerint a nemesi kiváltságok, köztük a vámmentesség, gátolták a jövedelmező gazdálkodást, ezért a nem nemesek birtokszerzését (**jus proprietatis**) is támogatt…”; a Hitel tétele (ősiség, hitelhiány): reszletek („Fő művei” pont), miert, fogalmak (ősiség); a birtokbírhatás joga: fogalmak (jus proprietatis); 1830: evszamok
- törölve (ismétlés) [reszletek.3.pontok.2]: „a **Pesti Hírlap** szerkesztője lett (1841) –” (helyette: „a **Pesti Hírlap** szerkesztője lett –”) → megmarad: evszamok (1841–1844)
- rövidítve: „**Kossuth** az 1832–36-os országgyűlésen a távollévő főrendek követeként vett részt, és **Országgyűlési Tudósításaival** lett ismert. **1841–1844** között a **Pesti Hírla…” → „**Kossuth** az 1832–36-os országgyűlésen a távollévő főrendek követeként vett részt, és **Országgyűlési Tudósításaival** lett ismert. A **Védegylet** tagjai 6 évre vállal…”; a Pesti Hírlap 1841–1844: evszamok, reszletek (előző pont); a Védegylet alapítása (1844) és a hazai ipar védelme: evszamok, fogalmak (Védegylet)
- törölve (ismétlés): hiba „A reformkor pártjai közül a Konzervatív Pártot Dessewffy Aurélhoz kötni. → Dessewffy Aurél 1842-ben meghalt; az 1846-os Konzervatív Párt vezetője öccse, Emil Dessewffy vo…” → megmarad: szemelyek (Dessewffy Emil: ne keverd testvérével, a korábban elhunyt Dessewffy Auréllal, 1808–1842), fogalmak (Konzervatív Párt, 1846)

## ujkor-1848-forradalom-aprilisi-torvenyek

- összevonva: „1848: európai forradalmak; március 13. Bécs – Metternich bukása; március 3. Kossuth felirati javaslata Pozsonyban.” → osszefoglalas (1. pont; március 3., március 13.: evszamok)
- összevonva: „1848. március 15.: a márciusi ifjak (Petőfi, Jókai, Vasvári) vér nélküli pesti forradalma; 12 pont és *Nemzeti dal* cenzúra nélkül; Táncsics kiszabadítása.” → osszefoglalas (1. pont; 1848. március 15.: evszamok)
- összevonva: „Március 17.: Batthyány Lajos az első felelős magyar kormány miniszterelnöke.” → osszefoglalas (3. pont; március 17.: evszamok, szemelyek)
- összevonva: „1848. április 11.: V. Ferdinánd szentesíti az áprilisi törvényeket.” → osszefoglalas (3. pont; 1848. április 11.: evszamok, fogalmak, szemelyek)
- összevonva: „Fő törvények: felelős kormány, évenkénti népképviseleti országgyűlés Pesten (cenzusos választójog), közteherviselés, jobbágyfelszabadítás állami kárpótlással, ősiség eltö…” → osszefoglalas (4. pont)
- összevonva: „Jelentőség: a rendiség megszűnt, létrejött a polgári, alkotmányos Magyarország – törvényes úton.” → osszefoglalas (4. pont)
- összevonva: „Rendezetlen maradt: a nemzetiségek helyzete, a hadügy és a pénzügy viszonya a birodalomhoz.” → osszefoglalas (5. pont)
- összevonva: „A 12 pontban polgári (sajtószabadság, jogegyenlőség, közteherviselés) és nemzeti (felelős minisztérium, unió, évenkénti országgyűlés) célok keverednek; a Batthyány-kormán…” → osszefoglalas (2. és 3. pont)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- törölve (ismétlés): „A forradalom és szabadságharc időkerete: **1848. március 15. – 1849. augusztus 13.** A szabadságharc Jellasics támadásával kezdődött (1848. szeptember 11.).” → megmarad: más lecke anyaga: ujkor-szabadsagharc (evszamok: 1848. szeptember 11. Jelačić támadása, 1849. augusztus 13. világosi fegyverletétel) – ott megvan; március 15.: evszamok
- törölve (ismétlés): hiba „Az áprilisi törvényeket tökéletesnek tekinteni. → Hiányosságaik: nem szabályozták pontosan Ausztria és Magyarország viszonyát (hadsereg, külképviselet), nem foglalkoztak…” → megmarad: reszletek (az áprilisi törvények hiányosságai), miert (nemzetiségek, közös ügyek), osszefoglalas 5. pont

## ujkor-szabadsagharc

- összevonva: „Okok: az udvar vissza akarta venni az áprilisi engedményeket; a nemzetiségek kollektív jogokat követeltek, a magyar vezetés a politikai nemzet elvét vallotta.” → osszefoglalas (1. pont)
- összevonva: „1848. szeptember 11.: Jelačić támadása; szeptember 29.: pákozdi győzelem; Kossuth vezetésével az OHB irányít.” → osszefoglalas (1. pont; 1848. szeptember 11., szeptember 29.: evszamok)
- összevonva: „Tél: Windisch-Grätz bevonul Pestre (1849. január 5.), a kormány Debrecenbe költözik; 1849. március 4.: olmützi alkotmány.” → osszefoglalas (2. pont; 1849. január 5., március 4.: evszamok)
- összevonva: „Tavaszi hadjárat (1849. április–május, Görgei): Isaszeg, Vác, Nagysalló, Komárom felmentése; május 21.: Buda visszafoglalása; Erdélyben Bem József győzelmei.” → osszefoglalas (2. pont; 1849. április–május, május 21., Isaszeg, Vác, Nagysalló, Komárom: evszamok, jellemzes)
- összevonva: „1849. április 14.: Függetlenségi nyilatkozat Debrecenben – a Habsburg-ház trónfosztása, Kossuth kormányzó-elnök.” → osszefoglalas (3. pont; 1849. április 14.: evszamok, fogalmak)
- összevonva: „Orosz beavatkozás (június, kb. 200 ezer katona) → Segesvár (július 31., Petőfi halála) → világosi fegyverletétel (augusztus 13.) → Komárom feladása (október eleje).” → osszefoglalas (4. pont; június, 200 ezer katona: jellemzes; július 31., augusztus 13., október eleje: evszamok, jellemzes)
- összevonva: „Megtorlás: 1849. október 6. – aradi vértanúk, Batthyány kivégzése Pesten; Haynau rémuralma; emigráció; neoabszolutizmus.” → osszefoglalas (5. pont; 1849. október 6.: evszamok, jellemzes)
- összevonva: „Katonai fordulók: Pákozd (1848. szept. 29.), Schwechat (okt. 30.), Kápolna (1849. febr. 26–27.), tavaszi hadjárat, Segesvár (júl. 31.), Temesvár (aug. 9.), Világos (aug.…” → osszefoglalas (4. pont; Pákozd, Schwechat, Kápolna, Segesvár, Temesvár, Világos dátumai: evszamok)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1849. január 5. – Görgei Váci kiáltványa (az osztrák hadsereg bevonulása Pestre január 4–5.)” → evszamok (a két január 5-i sor összevonva)
- összevonva: evszamok „1849. január 5. – Windisch-Grätz bevonul Pestre; a kormány és az országgyűlés Debrecenbe költözik” → „1849. január 5. – Windisch-Grätz bevonul Pestre (január 4–5.); a kormány és az országgyűlés Debrecenbe költözik; Görgei váci kiáltványa.”; a két azonos dátumú sor egy sorba olvadt
- törölve (ismétlés): „**1848 júliusában** az országgyűlés Kossuth kérésére **200 ezer fős** honvédsereg felállítását szavazta meg.” → megmarad: reszletek (következő pont: Kossuth javaslatára 200 ezer újonc), evszamok (1848. július 11.)
- törölve (ismétlés) [reszletek.0.pontok.2]: „200 ezer újonc kiállítását (július 11.).” (helyette: „200 ezer újonc kiállítását.”) → megmarad: evszamok (1848. július 11.)
- törölve (ismétlés) [reszletek.1.pontok.3]: „A **nemzetiségi törvény** (1849. július 28.) –” (helyette: „A **nemzetiségi törvény** –”) → megmarad: evszamok (1849. július 28.)
- törölve (ismétlés) [reszletek.1.pontok.5]: „Ferenc Józsefet (1848. december 2.) nem” (helyette: „Ferenc Józsefet nem”) → megmarad: evszamok (1848. december 2.)
- áthelyezve [fogalmak.6.def]: „Az uralkodóház uralkodói jogának megszüntetése;” → a reszletekből áthelyezve a „detronizáció” szó (helyette: „Az uralkodóház uralkodói jogának megszüntetése (detronizáció);”)
- törölve (ismétlés): „A Debrecenben ülésező országgyűlés 1849. április 14-én kimondta a Habsburg-ház **trónfosztását** (**detronizáció**), és kiadta a Függetlenségi nyilatkozatot.” → megmarad: miert (olmützi alkotmány → Függetlenségi nyilatkozat, trónfosztás), fogalmak (Függetlenségi nyilatkozat, trónfosztás – detronizáció), evszamok (1849. április 14.)
- törölve (ismétlés): „Az orosz beavatkozó sereget **Paszkevics** herceg, tábornagy vezette.” → megmarad: szemelyek (Ivan Paszkevics)
- törölve (ismétlés): hiba „Görgei az osztrákok előtt tette le a fegyvert. → Világosnál az orosz csapatok előtt tette le a fegyvert (1849. augusztus 13.).” → megmarad: szemelyek (Görgei Artúr, Ivan Paszkevics: az orosz csapatok előtt), evszamok (1849. augusztus 13.)
- ellenőrizve (Sárgakönyv-hiba): Buda visszafoglalása 1849. május 21. – az adat a leckében (jellemzes, evszamok) helyes, javítás nem kellett.

## ujkor-polgari-nemzetallam-marxizmus

- összevonva: „Polgári nemzetállam: alkotmány, hatalmi ágak megosztása, népképviselet, jogegyenlőség, szabadságjogok, az állam bővülő szerepe (oktatás, anyakönyvezés, közigazgatás, társ…” → osszefoglalas (1. pont)
- összevonva: „Németország: 1871. január 18-án egyesült porosz vezetéssel; Bismarck kancellár (1871–1890); szocialistaellenes törvény (1878) és társadalombiztosítás (1883–1889).” → osszefoglalas (2. és 5. pont; 1871. január 18., 1878, 1883–1889: evszamok; Bismarck kancellársága (1871–1890): szemelyek)
- összevonva: „USA: szövetségi köztársaság; 1861–1865 polgárháború Észak és Dél között; Lincoln; a rabszolgaság eltörlése; a Délen szegregáció maradt.” → osszefoglalas (3. pont; 1861–1865: evszamok; Lincoln: szemelyek)
- összevonva: „Magyarország: 1867 után alkotmányos monarchia, felelős kormány, cenzusos választójog, zsidó emancipáció (1867), népiskolai és nemzetiségi törvény (1868).” → osszefoglalas (3. pont; 1867: evszamok; 1868 (népiskolai és nemzetiségi törvény): az ujkor-kiegyezes-dualista-allam lecke evszamok sora)
- összevonva: „Meidzsi-restauráció (1868): Japán nyugati mintájú modernizációja.” → osszefoglalas (3. pont; 1868: evszamok)
- összevonva: „Marxizmus: *Kommunista kiáltvány* (1848, Marx és Engels) – osztályharc, magántulajdon megszüntetése, proletárdiktatúra, kommunizmus.” → osszefoglalas (4. pont; Kommunista kiáltvány 1848, Marx és Engels: jellemzes, evszamok, szemelyek)
- összevonva: „A munkásmozgalom irányzatai: szociáldemokrácia (reform), kommunizmus (forradalom), keresztényszocializmus (osztálybéke); eszközeik: szakszervezet, párt, sztrájk.” → osszefoglalas (5. pont)
- törölve (ismétlés): „Középszinten fontos adatok: Bismarck, III. Napóleon, Garibaldi, Mazzini, I. Vilmos; kis- és nagynémet egység, revans, emancipáció, gondoskodó állam; Solferino (1859), Kön…” → megmarad: szemelyek (Bismarck, III. Napóleon, Garibaldi, Mazzini, I. Vilmos), fogalmak (kis- és nagynémet egység, revans, emancipáció, gondoskodó állam), evszamok (Solferino 1859, Königgrätz 1866, Sedan 1870, 1871. január 18. Versailles), osszefoglalas 2. pont (Elzász–Lotaringia)
- összevonva: „A Német Császárságot 1871. január 18-án Versailles-ban kiáltották ki; Elzász–Lotaringia elvesztése a francia revansvágy forrása lett.” → osszefoglalas (2. pont; 1871. január 18., Versailles: evszamok, miert, Tanári tipp)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- összevonva (a két I. Vilmos-bejegyzés egy lett): [szemelyek.8.szerep] „Porosz király, 1871-től német császár; Bismarck kancellárral együtt vezette Németország egyesítését.” → „Porosz király, 1871. január 18-tól német császár; Bismarck kancellárral együtt vezette Németország egyesítését, ő nevezte ki és tartotta meg Bismarckot.”
- törölve (ismétlés): szemelyek „I. Vilmos ⇒ német császár 1871–1888 ⇒ Porosz király, 1871. január 18-tól német császár; ő nevezte ki és tartotta meg Bismarckot.” → megmarad: szemelyek (a másik I. Vilmos-bejegyzés: 1797–1888; a január 18-i dátum és Bismarck kinevezése oda került)
- törölve (ismétlés) [reszletek.0.pontok.0]: „A **solferinói csata** (1859) borzalmai” (helyette: „A **solferinói csata** borzalmai”) → megmarad: evszamok (1859)
- törölve (ismétlés) [reszletek.0.pontok.3]: „**1870-ben Sedannál** a poroszok” (helyette: „**Sedannál** a poroszok”) → megmarad: evszamok (1870)
- törölve (ismétlés) [reszletek.0.pontok.4]: „A **krími háborúban** (1853–1856) Oroszország” (helyette: „A **krími háborúban** Oroszország”) → megmarad: evszamok (1853–1856)
- rövidítve: „**Lincoln** 1860-as megválasztása után a déli államok kiváltak az Unióból, és 1861-ben kitört a háború. A Délnek jó tisztjei voltak, de Északnak több lakosa, fegyvere és…” → „A Délnek jó tisztjei voltak, de Északnak több lakosa, fegyvere és ipara volt; **Grant** tábornok 1865-ben megadásra kényszerítette a déli **Lee** tábornokot.”; Lincoln megválasztása, a déli államok kiválása, a háború kitörése: miert, evszamok (1861–1865)
- törölve (ismétlés): hiba „A kisnémet és a nagynémet egység összekeverése. → Kisnémet = Ausztria nélkül, porosz vezetéssel (ez valósult meg); nagynémet = Ausztriával, osztrák vezetéssel.” → megmarad: fogalmak (kisnémet és nagynémet egység)

## ujkor-kiegyezes-dualista-allam

- összevonva: „1849 után: katonai diktatúra, Bach-korszak (1851–1859), passzív ellenállás, emigráció.” → osszefoglalas (1. pont; 1851–1859: evszamok)
- összevonva: „Birodalmi okok: 1859-es itáliai és 1866-os königgrätzi vereség, pénzügyi válság; magyar okok: a passzív ellenállás eredménytelensége, nagyhatalmi fenyegetés, gazdasági ér…” → osszefoglalas (2. pont; 1859, 1866 Königgrätz: evszamok, jellemzes)
- összevonva: „Deák húsvéti cikke (1865. április 16., Pesti Napló) – jogfolytonosság, megegyezési szándék.” → osszefoglalas (2. pont; 1865. április 16., Pesti Napló: evszamok, fogalmak (húsvéti cikk))
- összevonva: „1867: kiegyezés, Osztrák–Magyar Monarchia; közös ügyek: külügy, hadügy és ezek pénzügye; delegációk; gazdasági kiegyezés tízévente.” → osszefoglalas (3. pont; 1867: evszamok)
- összevonva: „Ferenc József koronázása (1867. június 8.); első miniszterelnök Andrássy Gyula; 1868: horvát–magyar kiegyezés.” → osszefoglalas (3. pont; 1867. június 8., 1868: evszamok, jellemzes)
- összevonva: „Államszervezet: király széles jogkörrel, felelős kormány, kétkamarás országgyűlés, cenzusos választójog, nyílt szavazás.” → osszefoglalas (4. pont)
- összevonva: „Közjogi kérdés: 67-es kormánypárt (1875-től Szabadelvű Párt, Tisza Kálmán 1875–1890) kontra 48-as Függetlenségi Párt; Magyarországi Szociáldemokrata Párt.” → osszefoglalas (5. pont; 1875, 1875–1890: evszamok, szemelyek)
- összevonva: „A kiegyezés útján: Októberi diploma (1860), Februári pátens (1861), húsvéti cikk (1865), Königgrätz (1866), kiegyezés (1867). A gazdasági kiegyezést tízévente újra kellet…” → osszefoglalas (2. és 3. pont; 1860, 1861, 1865, 1866, 1867: evszamok)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1867 – A kiegyezés; Ferenc József koronázása (június 8.); Andrássy-kormány; Kossuth Kasszandra-levele” → „1867 – A kiegyezés; Ferenc József koronázása (június 8.); Andrássy-kormány”; a Kasszandra-levél: az „1867. május 22.” sor
- áthelyezve [fogalmak.5.def]: „döntött; felváltva Bécsben és Pesten ült össze.” → a két „delegáció” fogalom egy meghatározásba olvadt (helyette: „döntött (vitázni nem, csak szavazni lehetett); felváltva Bécsben és Pesten ült össze.”)
- törölve (ismétlés): fogalmak „delegáció ⇒ A két parlament 60–60 tagú küldöttsége, amely a közös ügyek költségvetését szavazta meg; vitázni nem, csak szavazni lehetett.” → megmarad: fogalmak (delegáció – a „csak szavazni lehetett” rész oda került)
- rövidítve: „A szabadságharc után Haynau irányította a **megtorlást** (1849–50). A Bach-korszakban (1851–1859) a központosított önkényuralmat a katonaság, a titkosrendőrség és a vidék…” → „A szabadságharc után Haynau irányította a **megtorlást** (1849–50). A központosított önkényuralmat a katonaság, a titkosrendőrség és a vidéki csendőrség (zsandárság) tart…”; a Bach-korszak (1851–1859): evszamok, jellemzes; a Bach-huszárok: fogalmak
- rövidítve: „A kiegyezés gazdasági része: **közös pénz és mértékrendszer**, **vámunió** (a belső vámok nélkül), amelyet tízévente újratárgyaltak.” → „A gazdasági kiegyezés része volt a közös **mértékrendszer** is; a vámunióban nem voltak belső vámok.”; vám- és pénzközösség, tízévenkénti újratárgyalás: kovetkezmenyek
- rövidítve: „A **krími háborúban** (1853–1856) Ausztria nem támogatta Oroszországot, így elvesztette fontos szövetségesét. Ezután jöttek a vereségek: **Solferino** (1859) és **Königgr…” → „A **Schmerling-provizórium** (1861–1865) idején ismét önkényuralom volt.”; krími háború: evszamok (1853–1856: Ausztria elveszíti orosz szövetségesét); Solferino (1859): reszletek, jellemzes; Königgrätz (1866): evszamok, jellemzes
- rövidítve: „A Függetlenségi Párt jelszava: „**Nem engedünk 48-ból!**”, vagyis az 1848-as önállóság helyreállítását követelték. Az ellenzék fő parlamenti eszköze az **obstrukció** vol…” → „A Függetlenségi Párt jelszava: „**Nem engedünk 48-ból!**”, vagyis az 1848-as önállóság helyreállítását követelték.”; az obstrukció meghatározása: reszletek (századfordulói pont), fogalmak (véderővita)
- törölve (ismétlés): „A **véderővita** (1889) a közös hadsereg ügyében tört ki. A nemzeti sérelmek miatt Tisza Kálmán 1890-ben lemondott.” → megmarad: fogalmak (véderővita), evszamok (1889), reszletek (Tisza Kálmán 1890-es lemondása)
- törölve (ismétlés): hiba „A delegációk a két ország közös parlamentje. → Közös parlament nem volt; a delegációk a két parlament által választott bizottságok, amelyek a közös ügyek költségvetéséről…” → megmarad: fogalmak (delegáció: a két parlament bizottsága, csak szavazott)
- törölve (ismétlés): hiba „Azt hinni, hogy a delegációk a két ország közös parlamentje. → A két parlament 60–60 tagú küldöttsége volt, amely csak szavazott a közös költségvetésről.” → megmarad: fogalmak (delegáció)

## ujkor-dualizmus-gazdasag-tarsadalom

- összevonva: „Gazdasági kiegyezés: vám- és pénzközösség Ausztriával, tízévente megújítva; a mezőgazdaság és a malomipar fellendült.” → osszefoglalas (1. pont)
- összevonva: „Állami gazdaságpolitika: vasútépítés és -államosítás (MÁV), Baross zónatarifája, Fiume kikötő, iparfejlesztés, Wekerle aranyvalutája (1892).” → osszefoglalas (1. pont; 1892: evszamok)
- összevonva: „Budapest egyesítése (1873), Millennium (1896) – Budapest a Monarchia második központja.” → osszefoglalas (2. pont; 1873, 1896: evszamok)
- összevonva: „Társadalom: népességrobbanás, urbanizáció, kivándorlás (Amerikába), dzsentri, nagypolgárság, munkásság, agrárszegénység; népoktatás (1868).” → osszefoglalas (3. pont; népiskolai törvény 1868: evszamok)
- összevonva: „Etnikai viszonyok: 1910-ben 54,5% magyar (Horvátország nélkül), mellette román, szlovák, német, szerb, ruszin, horvát; nemzetiségi törvény (1868) egyéni jogokkal; horvát…” → osszefoglalas (4. pont; 1910, 54,5%, Horvátország nélkül: evszamok, jellemzes; 1868: evszamok)
- összevonva: „Zsidóság: emancipáció (1867), recepció (1895); szerepük a polgárosodásban, asszimiláció; a század végén cionizmus.” → osszefoglalas (5. pont; 1867, 1895: evszamok)
- összevonva: „Cigányok/romák: a társadalom peremén, részben vándorló, részben letelepedett csoportokban, többnyire mélyszegénységben.” → osszefoglalas (3. pont; részben vándorló, részben letelepedett csoportok: reszletek)
- összevonva: „A dualizmus torlódó társadalma: az arisztokrácia, a dzsentri, a parasztság és az új polgárság, munkásság egymás mellett, merev rétegekben élt.” → osszefoglalas (3. pont)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1868 – Nemzetiségi törvény (Eötvös), népiskolai törvény, horvát–magyar kiegyezés” → evszamok (a két azonos 1868-as sor összevonva)
- összevonva: evszamok „1868 – A népiskolai törvény; a nemzetiségi törvény; a horvát–magyar kiegyezés” → „1868 – A népiskolai törvény; a nemzetiségi törvény (Eötvös); a horvát–magyar kiegyezés”; a két azonos sor egy sorba olvadt
- összevonva: evszamok „1873 – Buda, Pest és Óbuda egyesítése: Budapest” → evszamok („1873 – Budapest egyesítése (Pest, Buda, Óbuda)”)
- áthelyezve [fogalmak.6.def]: „a megyei és állami hivatalokban, a hadseregben keresett megélhetést,” → a két „dzsentri” fogalom egy meghatározásba olvadt (helyette: „a megyei és állami hivatalokban, értelmiségi pályákon, a hadseregben keresett megélhetést, az úri középosztály része lett,”)
- törölve (ismétlés): fogalmak „dzsentri ⇒ Elszegényedett, birtokát elvesztett nemesség; állami hivatalokba, értelmiségi pályákra ment, és az úri középosztály tagja lett.” → megmarad: fogalmak (dzsentri – az értelmiségi pályák és az úri középosztály oda került)
- rövidítve: „A fejlődés feltételei: a gazdasági kiegyezés (közös vámterület, biztos felvevőpiac a Monarchiában), az állami támogatás, az olcsó munkaerő, a külföldi tőke beáramlása és…” → „A fejlődés feltételei közé tartozott az olcsó munkaerő is; a valutareform aranyalapú pénze a **korona** lett.”; közös vámterület, biztos piac, állami támogatás, külföldi tőke: miert; a valutareform (1892): evszamok, jellemzes
- rövidítve: „Mezőgazdaság: a mocsarak **lecsapolása** és a folyószabályozás növelte a szántóterületet. Terjedt a **kukorica**, a burgonya és a cukorrépa, a termelés főleg a Monarchián…” → „A mocsarak **lecsapolása** is növelte a szántóterületet; terjedt a **kukorica** és a burgonya, a termelés főleg a Monarchián belüli exportra irányult.”; a folyószabályozás: reszletek (a Tisza szabályozása); a cukorrépa: reszletek (ipari növények)
- rövidítve: „A millenniumi Budapest: sugaras vasúthálózat (Keleti, Nyugati pályaudvar), új hidak (**Margit híd**, Ferenc József híd, **Erzsébet híd**), Vajdahunyad vára, **Halászbásty…” → „A millenniumi Budapest további jelképei: új hidak (**Margit híd**, Ferenc József híd, **Erzsébet híd**), **Halászbástya**, **Vígszínház**, **Szépművészeti Múzeum**, földa…”; Keleti és Nyugati pályaudvar, Vajdahunyad vára, Országház: reszletek (előző pont); a sugaras vasúthálózat: kovetkezmenyek (vasúthálózat Budapest központtal)
- törölve (ismétlés) [reszletek.2.pontok.4]: „A horvát–magyar kiegyezés (1868): Horvátország” (helyette: „A horvát–magyar kiegyezés értelmében Horvátország”) → megmarad: evszamok (1868)
- törölve (ismétlés): hiba „A dzsentrit az arisztokráciával azonosítani. → A dzsentri az elszegényedett, földjét vesztett köznemesség volt, amely hivatalnoki pályára ment; az arisztokrácia a nagybir…” → megmarad: fogalmak (dzsentri; az arisztokrácia nagybirtoka: hitbizomány), kovetkezmenyek (társadalmi rétegek)

# 5. köteg: világháborúk (leckek-vilaghaboruk.json)

## vilaghaboruk-elso-vilaghaboru

- összevonva: „1914 előtt két tömb állt szemben: hármas szövetség (1882) és antant (1894–1907); a háború kitörésében a gyarmati verseny, a revans és a balkáni feszültség is szerepet ját…” → osszefoglalas (1. pont; 1882, 1894–1907: evszamok)
- összevonva: „Közvetlen ok: a szarajevói merénylet (1914. június 28.); mélyebb okok: nagyhatalmi ellentétek, két szövetségi rendszer, fegyverkezés, nacionalizmus.” → osszefoglalas (1. pont; 1914. június 28.: evszamok)
- összevonva: „Hadviselő felek: antant (Nagy-Britannia, Franciaország, Oroszország, 1915-től Olaszország, 1916-tól Románia, 1917-től USA) – központi hatalmak (Németország, Monarchia, Os…” → osszefoglalas (2. pont; 1915, 1916, 1917: evszamok, fogalmak (antant))
- összevonva: „A villámháború kudarca után állóháború alakult ki; jellemzők: lövészárok, géppuska, szögesdrót, harci gáz, tank, repülő, tengeralattjáró.” → osszefoglalas (3. pont)
- összevonva: „Totális háború: tömeghadseregek, hadigazdaság, a hátország mozgósítása, propaganda, cenzúra, hadikölcsön.” → osszefoglalas (3. pont)
- összevonva: „Magyarország a Monarchia részeként harcolt a szerb, orosz, olasz (Doberdó) és román fronton; súlyos emberveszteség és otthoni nélkülözés.” → osszefoglalas (4. pont)
- összevonva: „1917: USA belépése és bolsevik hatalomátvétel; 1918 ősze: a központi hatalmak összeomlása, padovai (nov. 3.) és compiègne-i (nov. 11.) fegyverszünet.” → osszefoglalas (4. pont; 1917, padovai (november 3.) és compiègne-i (november 11.) fegyverszünet: evszamok)
- összevonva: „Következmények: négy birodalom bukása, új nemzetállamok, Párizs környéki békék, a Monarchia felbomlása, Magyarországon forradalmak és Trianon.” → osszefoglalas (5. pont)
- összevonva: „A versailles-i béke (1919): Elzász-Lotaringia Franciaországhoz, Saar-vidék 15 évre népszövetségi igazgatás alá, a Rajna-vidék demilitarizált, lengyel korridor, Anschluss-…” → osszefoglalas (5. pont; Saar-vidék, lengyel korridor, Anschluss-tilalom, 100 000 fő: reszletek; Elzász-Lotaringia és a Rajna-vidék: reszletek (a versailles-i béke pontjába áthelyezve); 1919: evszamok)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- rövidítve: „A versailles-i béke Németországgal (1919): a **Saar-vidék** 15 évre népszövetségi igazgatás alá került, szénbányái Franciaországé lettek; a **lengyel folyosó** a tengerhe…” → „A versailles-i béke Németországgal: **Elzász-Lotaringia** visszakerült Franciaországhoz, a **Rajna-vidéket** demilitarizálták; a **Saar-vidék** 15 évre népszövetségi igaz…”; az osszefoglalasból ide került Elzász-Lotaringia és a demilitarizált Rajna-vidék; 1919. június 28.: evszamok
- rövidítve: „A **három császár szövetsége** (1873) a Német Császárságot, az Osztrák–Magyar Monarchiát és az Orosz Birodalmat fogta össze. A balkáni osztrák–orosz ellentétek, főleg az…” → „A három császár szövetségét főleg az 1877–78-as orosz–török háború utáni balkáni ellentétek zilálták szét.”; a szövetség tagjai és éve: fogalmak (három császár szövetsége), evszamok (1873)
- törölve (ismétlés): „A **hármas szövetséghez** 1883-ban titokban **Románia** is csatlakozott, 1916-ban mégis az antant oldalán lépett háborúba.” → megmarad: evszamok (1883: Románia titokban csatlakozik; 1916. augusztus: Románia hadba lép), fogalmak (antant: Románia 1916)
- törölve (ismétlés): „**IV. Károly** (1916–1918) titokban **különbékét** próbált kötni az antanttal, de kísérlete kudarcot vallott.” → megmarad: szemelyek (IV. Károly: különbéke-kísérlet, sikertelenül)

## vilaghaboruk-forradalmak-1918-1920

- összevonva: „Előzmények: a háborús kimerülés, az ellenzék (Károlyi, MSZDP, polgári radikálisok) békét és demokráciát követelő programja és a nemzetiségi elszakadás 1918 októberében fo…” → osszefoglalas (1. pont; október 23., Magyar Nemzeti Tanács: evszamok, miert, fogalmak)
- összevonva: „1918. október 31.: őszirózsás forradalom, Károlyi Mihály kormánya; november 16.: népköztársaság.” → osszefoglalas (1. pont; 1918. október 31., november 16.: evszamok)
- összevonva: „A Károlyi-kormány reformokat ígért, de nem tudta megállítani a szomszédos államok előrenyomulását (belgrádi konvenció, Vix-jegyzék).” → osszefoglalas (2. pont; a lemondás: miert)
- összevonva: „1919. március 21. – augusztus 1.: Tanácsköztársaság (Kun Béla): proletárdiktatúra, államosítás, a föld társadalmasítása, beszolgáltatás, vörösterror (Lenin-fiúk, Szamuely…” → osszefoglalas (3. pont; 1919. március 21. – augusztus 1.: evszamok)
- összevonva: „Északi hadjárat (1919. június) katonai sikerei, majd a román támadás után a tanácskormány lemondott.” → osszefoglalas (3. pont; 1919. június: evszamok (június 16.), jellemzes)
- összevonva: „Ellenforradalom: Szeged, Nemzeti Hadsereg, Horthy Miklós fővezér; fehér különítményes megtorlások (fehérterror).” → osszefoglalas (4. pont)
- összevonva: „1920. január: nemzetgyűlési választások; 1920. március 1.: Horthy kormányzó – kezdődik a Horthy-korszak (1920–1944).” → osszefoglalas (5. pont; 1920. január, 1920. március 1.: evszamok; 1920–1944: kovetkezmenyek)
- összevonva: „A forradalmak bukása konzervatív, keresztény-nemzeti, kommunistaellenes rendszert hozott, miközben az ország a trianoni béke előtt gyengén és megosztottan állt.” → osszefoglalas (5. pont)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1918. november 13. – IV. Károly nyilatkozata (eckartsaui nyilatkozat): lemond az államügyek vitelében való részvételről – de nem mondott le formálisan a trónról” → evszamok (a két november 13-i sor egy sorba olvadt)
- összevonva: evszamok „1918. november 13. – a belgrádi katonai konvenció (fegyverszüneti egyezmény) aláírása” → „1918. november 13. – a belgrádi katonai konvenció (fegyverszüneti egyezmény) aláírása; IV. Károly eckartsaui nyilatkozata: lemond az államügyek vitelében való részvételrő…”; a két azonos dátumú sor egy sorba olvadt
- törölve (ismétlés) [reszletek.0.pontok.5]: „A **Vix-jegyzék** (1919. március 20.) semleges” (helyette: „A **Vix-jegyzék** semleges”) → megmarad: evszamok (1919. március 20.)
- törölve (ismétlés) [reszletek.0.pontok.7]: „Clemenceau **1919. június 13-i jegyzéke**:” (helyette: „Clemenceau **jegyzéke**:”) → megmarad: evszamok (1919. június 13.)
- törölve (ismétlés) [reszletek.1.pontok.0]: „és **november 16-án** Horthy Miklós bevonult” (helyette: „és Horthy Miklós bevonult”) → megmarad: evszamok (1919. november 16.)
- rövidítve: „A Tanácsköztársaság közigazgatása a **tanácsrendszer** volt: a helyi tanácsok a Forradalmi Kormányzótanácsnak voltak alárendelve, a hatalmi ágakat nem választották szét.…” → „A Tanácsköztársaság a földet nem osztotta ki, hanem állami gazdaságokat, szövetkezeteket szervezett.”; a tanácsrendszer és a hatalmi ágak egysége: fogalmak (tanácsrendszer, Forradalmi Kormányzótanács)

## vilaghaboruk-trianon

- összevonva: „A trianoni békediktátumot 1920. június 4-én írták alá Versailles-ban, a Nagy-Trianon-palotában; a magyar küldöttséget Apponyi Albert vezette.” → osszefoglalas (1. pont; 1920. június 4., Versailles, Nagy-Trianon-palota: evszamok, jellemzes)
- összevonva: „Magyarország elveszítette (Horvátország nélkül számolva) területének kb. kétharmadát és lakosságának több mint felét; a megmaradt ország kb. 93 ezer km², kb. 8 millió lak…” → osszefoglalas (2. pont; 93 ezer km², 8 millió lakos: jellemzes, reszletek)
- összevonva: „Több mint 3 millió magyar került határon túlra, sokan zárt tömbben, a határ mentén.” → osszefoglalas (2. pont)
- összevonva: „Elcsatolt területek: Felvidék és Kárpátalja → Csehszlovákia; Erdély → Románia; Délvidék → Szerb–Horvát–Szlovén Királyság; Burgenland → Ausztria.” → osszefoglalas (3. pont)
- összevonva: „Katonai korlátozás (35 000 fő), jóvátétel, nyersanyagvesztés, szétszakadt vasúthálózat és piacok.” → osszefoglalas (4. pont)
- összevonva: „Okai: vereség, a Monarchia felbomlása, a nemzetiségi kérdés, a szomszédok megszállása, az önrendelkezési elv következetlen alkalmazása, francia szövetségi politika.” → osszefoglalas (1. pont)
- összevonva: „Következmény: revíziós külpolitika, kisantant általi elszigeteltség, nemzeti trauma; egyetlen korrekció a soproni népszavazás (1921).” → osszefoglalas (5. pont; 1921: evszamok)
- összevonva: „Következmények röviden: népesség (menekültek, vagonlakók), gazdaság (nyersanyag, vasút, piac), katonaság (35 000 fő), politika (revízió, irredentizmus, kisantant).” → osszefoglalas (4. és 5. pont)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- törölve (ismétlés): „Katonai korlátozások: megszűnt az általános hadkötelezettség, a hadsereg legfeljebb 35 ezer zsoldosból állhatott, nehézfegyvert, harckocsit és katonai repülőgépet nem tar…” → megmarad: kovetkezmenyek (Katonai: 35 000 fős zsoldos hadsereg, nehézfegyverzet és légierő tilalma)
- rövidítve: „A határváltozások következményei. **Lakosság**: soknemzetiségű utódállamok jöttek létre, a határokat nem etnikai elv szerint húzták meg, színmagyar területeket is elcsato…” → „Etnikai következmény: Magyarország szinte egynemzetiségű **nemzetállammá** vált.”; a határok nem etnikai elv szerint, színmagyar területek elcsatolása: miert, jellemzes, kovetkezmenyek; nyersanyagok, piacok, közlekedés: kovetkezmenyek (Gazdasági)
- törölve (ismétlés): hiba „A kisantantot az antant részének tekinteni. → A kisantant Csehszlovákia, Románia és Jugoszlávia külön szövetsége volt a magyar revízió ellen (francia támogatással).” → megmarad: fogalmak (kisantant)
- ellenőrizve (Sárgakönyv-hiba): a versailles-i béke jóvátétele 132 milliárd aranymárka – a leckében (reszletek) helyesen szerepel, javítás nem kellett.

## vilaghaboruk-totalis-diktaturak

- összevonva: „Előzmények: az 1917-es bolsevik hatalomátvétel, a hadikommunizmus és a NEP (1921), az olasz fasizmus (1922, Mussolini), a világgazdasági válság (1929) és a New Deal (1933…” → osszefoglalas (1. és 5. pont; 1917, 1921 (hadikommunizmus, NEP), 1922 (Mussolini), 1929, 1933: evszamok, miert, fogalmak)
- összevonva: „A totális állam egy párt és egy ideológia nevében a társadalom egészét ellenőrzi: egypártrendszer, vezérkultusz, terror, propaganda, tömegszervezetek.” → osszefoglalas (1. pont)
- összevonva: „Németország: világválság és munkanélküliség → 1933. január 30. Hitler kancellár → felhatalmazási törvény, egypártrendszer, 1934-től Führer.” → osszefoglalas (2. pont; 1933. január 30., 1934: evszamok, miert)
- összevonva: „Náci ideológia: fajelmélet, antiszemitizmus (nürnbergi törvények 1935, kristályéjszaka 1938), élettér; gazdaság: közmunkák, fegyverkezés, önellátás, háborús felkészülés.” → osszefoglalas (2. pont; nürnbergi törvények 1935, kristályéjszaka 1938: evszamok, miert; önellátás, közmunkák: reszletek, kovetkezmenyek)
- összevonva: „Náci terjeszkedés 1938-ban: Anschluss (Ausztria), müncheni konferencia (Szudéta-vidék).” → osszefoglalas (3. pont; 1938: evszamok)
- összevonva: „Szovjetunió: 1917 bolsevik hatalomátvétel, 1922 a Szovjetunió létrejötte, Lenin halála után Sztálin diktatúrája.” → osszefoglalas (4. pont; 1917, 1922: evszamok)
- összevonva: „Szovjet gazdaság: ötéves tervek (1928-tól), tervgazdaság, nehézipari prioritás, kollektivizálás, kulákok üldözése, holodomor (1932–1933).” → osszefoglalas (4. pont; 1928, 1932–1933: evszamok, miert)
- összevonva: „Szovjet terror: nagy terror (1936–1938), koncepciós perek, GULAG; személyi kultusz.” → osszefoglalas (4. pont; 1936–1938: evszamok, miert)
- összevonva: „Ideológiájuk ellentétes, módszereik hasonlók; 1939-ben szövetséget kötöttek, 1941-től egymás ellen harcoltak.” → osszefoglalas (5. pont)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- összevonva: evszamok „1922 – a Szovjetunió létrejötte” → evszamok („1922. december – A Szovjetunió megalakulása”)
- összevonva: evszamok „1933 – Roosevelt hivatalba lép, a New Deal indul” → evszamok (a két 1933-as sor egy sorba olvadt)
- összevonva: evszamok „1933 – a náci hatalomátvétel (január 30.: Hitler kancellár; március 23.: felhatalmazási törvény)” → „1933 – a náci hatalomátvétel (január 30.: Hitler kancellár; március 23.: felhatalmazási törvény); az USA-ban Roosevelt hivatalba lép, a New Deal indul”; a két 1933-as sor egy sorba olvadt
- rövidítve: „A **Szovjetunió** 1922 decemberében alakult meg (oroszul rövidítve SZSZSZR, cirill betűkkel CCCP), és 1991-ig állt fenn.” → „A Szovjetunió rövidítése oroszul SZSZSZR (cirill betűkkel CCCP); az állam 1991-ig állt fenn.”; a megalakulás (1922. december): evszamok
- rövidítve: „Olaszország a háború után megkapta **Dél-Tirolt és az Isztriát**, de gyarmatokat nem – ez a „megcsonkított győzelem” élménye segítette Mussolinit. **1922-ben** a feketein…” → „Olaszország a háború után megkapta **Dél-Tirolt és az Isztriát**, de gyarmatokat nem – ez a „megcsonkított győzelem” élménye segítette Mussolinit.”; a menetelés Rómába és Mussolini kinevezése: evszamok (1922. október 28–30.), miert
- rövidítve: „Hitler terjeszkedése: 1935-ben a **Saar-vidék** népszavazással visszatért Németországhoz; 1936-ban létrejött a **Berlin–Róma tengely**; 1938-ban következett az Anschluss…” → „Csehország megszállásakor Szlovákia német bábállam lett.”; Saar-vidék (1935. január), Berlin–Róma tengely (1936. október), Anschluss és München (1938), Cseh–Morva Protektorátus (1939. március 15.): evszamok, kovetkezmenyek

## vilaghaboruk-konszolidacio-kulturpolitika

- összevonva: „Konszolidáció = a politikai és gazdasági helyzet megszilárdítása, főleg Bethlen István miniszterelnöksége (1921–1931) idején.” → osszefoglalas (1. pont; 1921–1931: evszamok, szemelyek)
- összevonva: „Politika: Egységes Párt (1922), szűkített választójog és vidéken nyílt szavazás, Bethlen–Peyer-paktum (1921), a szélsőségek visszaszorítása → korlátozott parlamentáris re…” → osszefoglalas (1. pont; 1921, 1922: evszamok)
- összevonva: „Gazdaság: Népszövetség (1922), népszövetségi kölcsön és Magyar Nemzeti Bank (1924), pengő (1927) → megszűnt az infláció, szerkezetváltás.” → osszefoglalas (2. pont; 1922, 1924, 1927: evszamok, jellemzes)
- összevonva: „Külpolitika: kitörés az elszigeteltségből, olasz–magyar barátsági szerződés (1927), a revízió előkészítése.” → osszefoglalas (2. pont; 1927: evszamok)
- összevonva: „Kultúrpolitika: Klebelsberg Kuno (1922–1931) – népiskolai program, tanyasi iskolák, egyetemek (a kolozsvári egyetem Szegedre költözött), Collegium Hungaricum, kultúrfölén…” → osszefoglalas (3. pont; 1922–1931: szemelyek)
- összevonva: „Árnyoldalak: numerus clausus (1920), szűk választójog, megoldatlan földkérdés.” → osszefoglalas (4. pont; 1920: evszamok)
- összevonva: „A világválság (1929-től) megrendítette a rendszert; Bethlen 1931-ben lemondott, Gömbös alatt jobbratolódás, a népi mozgalom és a nyilasok bírálták a rendszert.” → osszefoglalas (5. pont; 1929, 1931: evszamok, jellemzes)
- összevonva: „Az 1930-as években: Gömbös (1932–1936) korporatív terve és német–olasz közeledés; Darányi (1936–1938) Győri Programja; Imrédy (1938–1939) alatt az első zsidótörvény; 1938…” → osszefoglalas (5. pont; 1932–1936, 1936–1938, 1938–1939, 1938. november 2., korporatív terv: evszamok, fogalmak)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1921 – IV. Károly két sikertelen visszatérési kísérlete; a Habsburgok trónfosztása” → evszamok (a két 1921-es sor egy sorba olvadt)
- összevonva: evszamok „1921 – a Bethlen–Peyer-paktum” → „1921 – a Bethlen–Peyer-paktum; IV. Károly két sikertelen visszatérési kísérlete; a Habsburgok trónfosztása”; a két 1921-es sor egy sorba olvadt
- összevonva: evszamok „1927 – a pengő bevezetése; olasz–magyar barátsági szerződés” → „1927 – a pengő bevezetése”; az olasz–magyar barátsági szerződés: az „1927. április – Olasz–magyar örökbarátsági szerződés” sor (a kettő ugyanaz)
- törölve (ismétlés): „A kormánynak a **repatriáltakat** is el kellett helyeznie, vagyis az elcsatolt területekről menekülteket (a „vagonlakókat”).” → megmarad: fogalmak (repatriáltak, „vagonlakók”)
- rövidítve: „**Teleki Pál** első kormánya (1920–21): **Nagyatádi Szabó István** földreformja szerény földosztást hozott, a **numerus clausus** (1920) pedig az egyetemi felvételt a „né…” → „**Teleki Pál** első kormánya IV. Károly első visszatérési kísérlete (1921 tavasza) után lemondott.”; Nagyatádi földreformja: szemelyek (Nagyatádi Szabó István), reszletek (első pont); a numerus clausus (1920) és a „népfajok” aránya: evszamok, fogalmak (numerus clausus), szemelyek (Teleki Pál)
- törölve (ismétlés): „Az „**őrségváltás**” jelszava, főleg az 1930-as években, a zsidó származású értelmiség háttérbe szorítását és új, „keresztény-nemzeti” középosztállyal való felváltását hi…” → megmarad: fogalmak (őrségváltás)
- rövidítve: „Bethlen politikai konszolidációja: a **Bethlen–Peyer-paktum** (1921) szerint az **MSZDP** legálisan működhetett, de lemondott a vasutasok, postások, közalkalmazottak és m…” → „A Bethlen–Peyer-paktumban az MSZDP a postások és közalkalmazottak szervezéséről, valamint a kommunistákkal való kapcsolatról is lemondott.”; a paktum lényege (1921): fogalmak (Bethlen–Peyer-paktum), miert, evszamok; cenzusos választójog és nyílt szavazás: miert, fogalmak (cenzusos választójog, nyílt szavazás); korlátozott parlamentarizmus: fogalmak
- rövidítve: „Gazdasági konszolidáció: 1922-ben az ország belépett a **Népszövetségbe**, 1924-ben kb. 250 millió aranykorona értékű népszövetségi kölcsönt kapott. Szerkezetváltás indul…” → „A népszövetségi kölcsön kb. 250 millió aranykorona értékű volt. A szerkezetváltásban a konzervipar és a turizmus is fejlődött (pl. a **lillafüredi** Palotaszálló); az ors…”; Népszövetség (1922), kölcsön (1924): evszamok, miert; könnyűipar, textil- és villamosipar: kovetkezmenyek
- rövidítve: „Külpolitika: a kisantant és mögötte Franciaország szűkre szabta a mozgásteret. Az első áttörés az **olasz–magyar örökbarátsági szerződés** volt (1927).” → „A kisantant és mögötte Franciaország szűkre szabta Magyarország külpolitikai mozgásterét.”; az olasz–magyar örökbarátsági szerződés (1927) mint első áttörés: evszamok, kovetkezmenyek
- rövidítve: „Az 1930-as években: Gömbös Gyula **Nemzeti Munkaterve** (1932, 95 pontos, nagyrészt meg nem valósult program), Darányi Kálmán **győri programja** (1938 márciusa, egymilli…” → „Gömbös **Nemzeti Munkaterve** 95 pontos, nagyrészt meg nem valósult program volt.”; Nemzeti Munkaterv (1932. október), Győri Program (1938. március, egymilliárd pengő): evszamok, fogalmak (Győri Program)
- törölve (ismétlés): „A korszak eszméi: **irredentizmus** és revízió; Klebelsberg **neonacionalizmusa**, amely a nemzet felemelkedését a kultúrán és az oktatáson keresztül, a **kultúrfölény**…” → megmarad: fogalmak (neonacionalizmus, kultúrfölény, leventemozgalom), reszletek (levente pont), jellemzes (revíziós rendszer); az irredentizmus: vilaghaboruk-trianon (fogalmak) – más lecke anyaga, ott megvan

## vilaghaboruk-masodik-vilaghaboru

- összevonva: „Előzmények: náci terjeszkedés (1938: Anschluss, München), a megbékítési politika kudarca, Molotov–Ribbentrop-paktum (1939. augusztus 23.).” → osszefoglalas (1. pont; 1938, 1939. augusztus 23.: evszamok, jellemzes, miert)
- összevonva: „Kezdet: 1939. szeptember 1. – Lengyelország megtámadása; szeptember 3. – brit és francia hadüzenet; szeptember 17. – szovjet támadás.” → osszefoglalas (1. pont; 1939. szeptember 1., 3., 17.: evszamok, miert)
- összevonva: „Hadviselők: tengelyhatalmak (Németország, Olaszország, Japán és csatlósaik) – szövetségesek (Nagy-Britannia, 1941-től a Szovjetunió és az USA, Szabad Franciaország stb.).” → osszefoglalas (2. pont)
- összevonva: „Világháborúvá szélesedés 1941-ben: Szovjetunió megtámadása (június 22.), Pearl Harbor (december 7.).” → osszefoglalas (2. pont; június 22., december 7.: evszamok)
- összevonva: „Fordulópontok: Midway, El-Alamein (1942), Sztálingrád (1943. február), Kurszk (1943. július); második front: Normandia (1944. június 6.).” → osszefoglalas (3. pont; 1942, 1943. február, 1943. július, 1944. június 6.: evszamok, miert)
- összevonva: „Vége: Európában 1945. május 8–9., Ázsiában Hirosima (augusztus 6.) és Nagaszaki után 1945. szeptember 2.” → osszefoglalas (3. pont; 1945. május 8–9., augusztus 6., szeptember 2.: evszamok, jellemzes)
- összevonva: „Jellemzők: totális háború, háborús bűnök (népirtás, hadifoglyok, katyńi mészárlás), civil célpontok bombázása (Drezda, Hirosima), hátország mozgósítása, ellenállás és par…” → osszefoglalas (4. pont)
- összevonva: „Következmények: 50–70 millió halott, Németország felosztása, ENSZ, a hidegháború kezdete.” → osszefoglalas (5. pont)
- összevonva: „Konferenciák: Atlanti Charta (1941. augusztus) – Teherán (1943. nov.–dec., második front) – Jalta (1945. február) – Potsdam (1945. júl.–aug., megszállási zónák, Odera–Nei…” → osszefoglalas (5. pont; 1941. augusztus, 1943. nov.–dec., 1945. február, 1945. júl.–aug.: evszamok, fogalmak)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- rövidítve: „A háború ürügye: Hitler követelte **Danzig** (Gdańsk) szabad várost és a „lengyel folyosón” át vezető utat. Szeptember 1-jén Németország, szeptember 17-én a Szovjetunió t…” → „A háború ürügye: Hitler követelte **Danzig** (Gdańsk) szabad várost és a „lengyel folyosón” át vezető utat.”; a szeptember 1-jei és 17-i támadás, a titkos záradék: miert, evszamok
- rövidítve: „Előzmények: 1934-ben az ausztriai nemzetiszocialista puccs még kudarcot vallott. 1936-ban létrejött a **Berlin–Róma tengely**, 1938-ban következett az Anschluss és a münc…” → „Előzmény: 1934-ben az ausztriai nemzetiszocialista puccs még kudarcot vallott.”; Berlin–Róma tengely (1936. október), Anschluss és München (1938), Cseh–Morva Protektorátus (1939. március 15.): evszamok, miert; a megbékítési politika: jellemzes, miert
- törölve (ismétlés): „1941 decemberében a németeket **Moszkva** előtt megállították: a villámháború első nagy kudarca a keleti fronton.” → megmarad: evszamok (1941. december – a németek veresége Moszkva előtt)
- rövidítve: „A népirtás lépései: a zsidók összeírása, megbélyegzése **sárga csillaggal**, **gettókba** zárása, majd **deportálása** marhavagonokban a **koncentrációs** és **megsemmisí…” → „A megsemmisítő táborokban a munkaképtelennek ítélteket (betegeket, időseket, gyerekeket) azonnal gázkamrába küldték.”; a népirtás lépései (összeírás, sárga csillag, gettó, deportálás marhavagonokban, Auschwitz-Birkenau), a többségi társadalom és az embermentők: vilaghaboruk-holokauszt – más lecke anyaga, ott megvan; SS, Gestapo, gettó, táborok: fogalmak
- törölve (ismétlés): „A győztesek a legyőzött országokban **Szövetséges Ellenőrző Bizottságot (SZEB)** állítottak fel; Magyarországon a szovjet elnök szava volt a döntő.” → megmarad: fogalmak (Szövetséges Ellenőrző Bizottság: Magyarországon szovjet vezetéssel)
- törölve (ismétlés): hiba „„1939-ben a nyugati hatalmak megtámadták Németországot.” → Nagy-Britannia és Franciaország szeptember 3-án hadat üzent, de érdemben nem támadott („furcsa háború”).” → megmarad: fogalmak (furcsa háború), miert
- törölve (ismétlés): hiba „„Hitler megnyerte az angliai csatát.” → Az angliai csata (1940) német kudarc volt: a Luftwaffe nem szerzett légi fölényt, a partraszállást lefújták.” → megmarad: fogalmak (angliai csata), miert

## vilaghaboruk-magyarorszag-haboruban

- összevonva: „A revízió lépései: első bécsi döntés (1938. november 2.), Kárpátalja (1939. március), második bécsi döntés (1940. augusztus 30.), Délvidék (1941. április).” → osszefoglalas (1. pont; 1938. november 2., 1939. március, 1940. augusztus 30., 1941. április: evszamok)
- összevonva: „Ár: elköteleződés a tengely mellett (háromhatalmi egyezmény, 1940. november 20.), gazdasági függés, zsidótörvények.” → osszefoglalas (1. pont; 1940. november 20.: miert, fogalmak (tengelyhatalmak))
- összevonva: „Hadba sodródás: Teleki öngyilkossága (1941. április 3.), Kassa bombázása (június 26.), hadiállapot a Szovjetunióval (1941. június 27., Bárdossy).” → osszefoglalas (2. pont; 1941. április 3., június 26., 1941. június 27.: evszamok, miert)
- összevonva: „Háborús bűn: újvidéki vérengzés (1942. január); a 2. magyar hadsereg katasztrófája a Donnál (1943. január).” → osszefoglalas (2. pont; 1942. január, 1943. január: evszamok)
- összevonva: „Kállay hintapolitikája → német megszállás (1944. március 19.), Veesenmayer, Sztójay-kormány, deportálások.” → osszefoglalas (3. pont; 1944. március 19.: evszamok)
- összevonva: „Kiugrási kísérlet (1944. október 15.) kudarca → Szálasi nyilas diktatúrája, terror, totális háború.” → osszefoglalas (4. pont; 1944. október 15.: evszamok)
- összevonva: „Hadszíntérré vált ország: Budapest ostroma (1945. február 13-ig), Debreceni ideiglenes kormány (1944. december 22.), fegyverszünet (1945. január 20.), a háború vége 1945…” → osszefoglalas (5. pont; 1945. február 13., 1944. december 22., 1945. január 20., 1945. április: evszamok, kovetkezmenyek)
- összevonva: „Veszteségek: kb. 300 ezer katona és több mint 600 ezer civil; malenkij robot – kb. 200 ezer civil elhurcolása a Szovjetunióba.” → osszefoglalas (5. pont)
- összevonva: „1944: március 19. megszállás (Sztójay, Veesenmayer) – július eleje Horthy leállítja a deportálásokat – augusztus 29. Lakatos – október 15–16. kiugrási kísérlet kudarca, S…” → osszefoglalas (3. és 4. pont; március 19., július 6–7., augusztus 29., október 15–16.: evszamok)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- rövidítve [jellemzes]: „==Ezt 1938 és 1941 között részben elérte” → „==A trianoni határok revízióját Magyarország 1938 és 1941 között részben elérte”; szerkezeti javítás: a jellemzes első mondata „Ezt”-tel kezdődött, de előtte nem állt semmi; az alany (a revízió) a Lényegből és a miert mezőből került be, új tény nélkül
- törölve (ismétlés): „Amikor Németország 1939 szeptemberében megtámadta Lengyelországot, Teleki **megtagadta**, hogy a német csapatok a kassai vasútvonalon átvonuljanak, és befogadta a lengyel…” → megmarad: reszletek (Teleki politikája: fegyveres semlegesség, a német csapatok át nem engedése, lengyel menekültek)
- rövidítve: „A revízió lépései: az **első bécsi döntés** (1938. november 2.) a Felvidék déli sávját juttatta vissza; 1939 márciusában Magyarország megszállta **Kárpátalját**; a **máso…” → „A második bécsi döntés Észak-Erdélyt a **Székelyfölddel** együtt adta vissza (Teleki-kormány); 1941 áprilisában a **Bácska**, a **baranyai háromszög**, a **Muraköz** és a…”; a revízió lépései és dátumai: evszamok, fogalmak (bécsi döntések)
- törölve (ismétlés): „1940 decemberében Magyarország **örökbarátsági szerződést** kötött Jugoszláviával. Amikor Hitler 1941 áprilisában magyar részvételt követelt a jugoszláviai hadjáratban, T…” → megmarad: miert (örök barátsági szerződés Jugoszláviával, Teleki öngyilkossága 1941. április 3.), evszamok (1940. december 12., 1941. április)
- törölve (ismétlés) [reszletek.0.pontok.3]: „A Szovjetunió elleni háborúval (1941. június 27.) Horthy” (helyette: „A Szovjetunió elleni háborúval Horthy”) → megmarad: evszamok (1941. június 27.)
- rövidítve: „1944. március 19-én a **Margaréta-hadművelettel** a németek megszállták Magyarországot. A politikát Hitler megbízottja, **Edmund Veesenmayer** irányította. A **Gestapo**…” → „A **Gestapo** és **Adolf Eichmann** különítménye a magyar csendőrséggel és hivatalokkal együttműködve deportálta a vidéki zsidóságot.”; a megszállás (1944. március 19., Margarethe-hadművelet) és Veesenmayer: evszamok, miert, szemelyek
- törölve (ismétlés): „Moszkvában 1944. október 11-én aláírták az **előzetes fegyverszüneti egyezményt**, de Horthy október 15-i kiugrási kísérlete kudarcba fulladt.” → megmarad: evszamok (1944. október 11., 1944. október 15.)
- törölve (ismétlés): „Az embermentők közül kiemelkedik **Raoul Wallenberg** svéd diplomata, aki védleveleket adott ki, és védett házakat tartott fenn Budapesten.” → megmarad: szemelyek (Raoul Wallenberg: védlevelek, védett házak)
- áthelyezve [osszefuggesek.magyar]: „ (lásd: A holokauszt Európában és Magyarországon)” → a más leckére utaló meta-hivatkozás kikerült; a deportálás ténye a mondatban marad, részletesen: vilaghaboruk-holokauszt
- áthelyezve [reszletek.1.pontok.3]: „**málenkij robotra**” → helyesírás egységesítése: a leckében máshol „malenkij” (helyette: „**malenkij robotra**”)

## vilaghaboruk-holokauszt

- összevonva: „Holokauszt: az európai zsidóság náci Németország és szövetségesei által végrehajtott üldözése és kb. 6 millió ember meggyilkolása.” → osszefoglalas (1. pont; definíció: fogalmak (holokauszt), jellemzes)
- összevonva: „Folyamat: kirekesztés → jogfosztás → vagyonfosztás → megbélyegzés → gettó → deportálás → megsemmisítés.” → osszefoglalas (1. pont; modszer 2. lépés)
- összevonva: „Németország: nürnbergi törvények (1935), kristályéjszaka (1938), gettók és tömeges kivégzések, wannsee-i konferencia (1942. január 20.), haláltáborok (Auschwitz-Birkenau)…” → osszefoglalas (2. pont; 1935, 1938, 1942. január 20.: evszamok, miert)
- összevonva: „Magyarország: numerus clausus (1920), zsidótörvények (1938, 1939, 1941), munkaszolgálat, Kamenyec-Podolszkij (1941), Újvidék (1942).” → osszefoglalas (3. pont; 1920, 1938, 1939, 1941, 1942: evszamok, miert)
- összevonva: „A német megszállás (1944. március 19.) után német–magyar együttműködéssel gettósítás és deportálás: 1944. május 15. – július 9. között kb. 434–437 ezer ember, főleg Ausch…” → osszefoglalas (4. pont; 1944. március 19., május 15. – július 9.: evszamok, jellemzes)
- összevonva: „Horthy 1944. július 7-én leállíttatta a deportálásokat; a nyilas uralom alatt budapesti gettó és Duna-parti gyilkosságok.” → osszefoglalas (4. és 5. pont; 1944. július 7.: miert, hibak)
- összevonva: „A magyarországi holokauszt áldozatainak száma kb. 564 ezer; embermentők: Wallenberg, Lutz, Salkaházi Sára, Sztehlo Gábor, Apor Vilmos.” → osszefoglalas (5. pont; Apor Vilmos: szemelyek)
- törölve (ismétlés): „Emlékezz a segítőkre is: a Világ Igaza kitüntetettek között van Angelo Rotta, Salkaházi Sára, Sztehlo Gábor, Oskar Schindler; Szenes Hanna az ellenállás egyik jelképe.” → megmarad: szemelyek (Angelo Rotta, Salkaházi Sára, Sztehlo Gábor, Oskar Schindler, Szenes Hanna), fogalmak (Világ Igaza)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- rövidítve: „A nyilas uralom (1944. október 16-tól) eszméje, a **hungarizmus** mindenkit a „nemzetközösségnek” rendelt alá, és elvetette az egyéni jogokat. A vasútvonalak nagy része m…” → „A vasútvonalak nagy része a nyilas uralom idején már használhatatlan volt, ezért a nyilasok a budapesti zsidókat helyben gyilkolták.”; a hungarizmus fogalma: fogalmak; október 16.: evszamok (1944. november – 1945. január), miert; Duna-parti gyilkosságok: miert, evszamok
- törölve (ismétlés): „A háborús bűnök közé tartoztak a tömeges kivégzések is, például a lengyel tisztek lemészárlása **Katynban** (1940, a szovjet NKVD műve).” → megmarad: más lecke anyaga: vilaghaboruk-masodik-vilaghaboru, `hibak[2]` (az 5. fázis ellenőrzése után a dátummal, az elkövetővel és az áldozatokkal kiegészítve)
- törölve (ismétlés): „A budapesti embermentők között volt **Giorgio Perlasca** olasz kereskedő, aki spanyol diplomatának kiadva magát mentett zsidókat, és **Slachta Margit** szerzetesnő, akine…” → megmarad: szemelyek (Giorgio Perlasca, Slachta Margit)
- átnevezve: reszletek csoport „Nyilas uralom és háborús bűnök” → „A nyilas terror”
- átnevezve: reszletek csoport „Embermentők és a többségi társadalom” → „A többségi társadalom”

# 6. köteg: hidegháború és jelenkor (leckek-hideghaboru-jelenkor.json)

## hideghaboru-ketpolusu-vilag

- összevonva: „A hidegháború (kb. 1947–1991) az USA és a Szovjetunió vezette két tömb szembenállása volt közvetlen háború nélkül.” → osszefoglalas (1. pont; kb. 1947–1991: fogalmak (hidegháború), Lényeg)
- összevonva: „Kezdete 1947: Truman-doktrína és Marshall-terv; a kommunizmus feltartóztatása lett az amerikai politika célja.” → osszefoglalas (2. pont; 1947: evszamok, miert)
- összevonva: „A szovjet tömb szervezetei: KGST (1949, gazdasági), Varsói Szerződés (1955, katonai); a nyugati katonai szövetség a NATO (1949).” → osszefoglalas (2. pont; 1949, 1955: evszamok, fogalmak, kovetkezmenyek)
- összevonva: „A berlini blokád (1948–1949) után 1949-ben két német állam jött létre: a nyugati NSZK és a keleti NDK.” → osszefoglalas (2. pont; 1948–1949, 1949: evszamok, miert)
- összevonva: „A két világrend: nyugaton többpártrendszer, piacgazdaság, jogállam; keleten pártállam, tervgazdaság, diktatúra.” → osszefoglalas (3. pont)
- összevonva: „A szembenállás „forró” pontjai: Korea (1950–1953), Berlin (fal: 1961), Kuba (1962), Vietnam, Afganisztán.” → osszefoglalas (4. pont; 1950–1953, 1961, 1962: evszamok, kovetkezmenyek)
- összevonva: „Magyarország a szovjet tömb része volt (KGST, Varsói Szerződés), ez határozta meg 1945 utáni sorsát.” → osszefoglalas (3. pont; KGST, Varsói Szerződés: kovetkezmenyek)
- összevonva: „Sztálin halála (1953) után enyhülés és desztalinizáció indult, de a szovjet tömbben a lazulás 1956-ban lengyel és magyar elégedetlenséghez vezetett.” → osszefoglalas (5. pont; 1953, 1956: evszamok, miert)
- összevonva: „A helyi háborúk (Korea, Vietnam) és válságok (Szuez, Kuba) a két tömb ütközőpontjai voltak; az atomháborút a kölcsönös elrettentés tartotta vissza.” → osszefoglalas (1. és 4. pont)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- összevonva: evszamok „1948 – Izrael Állam megalapítása; a berlini blokád kezdete (1948–1949)” → „1948 – Izrael Állam megalapítása; a berlini blokád kezdete (1948–1949); a szovjet–jugoszláv szakítás”; az azonos évű két sor egy sorba vonva
- összevonva: evszamok „1948 – A szovjet–jugoszláv szakítás” → evszamok (az előző 1948-as sorban)
- összevonva: evszamok „1955 – A Varsói Szerződés létrehozása” → „1955 – A Varsói Szerződés létrehozása; az osztrák államszerződés (május 15.): Ausztria függetlensége, tilos az Anschluss”; az azonos évű két sor egy sorba vonva
- összevonva: evszamok „1955 – Az osztrák államszerződés (május 15.): Ausztria függetlensége, tilos az Anschluss” → evszamok (az előző 1955-ös sorban)
- rövidítve: „**Jugoszlávia** kivétel volt. **Tito** nem tűrte a szovjet irányítást, ezért **1948-ban** Sztálin szakított vele, és a keleti propaganda árulóként, az „imperialisták lánc…” → „A keleti propaganda Titót árulóként, az „imperialisták láncos kutyájaként” támadta; Jugoszlávia kommunista diktatúra maradt, de Moszkvától függetlenül.”; a szovjet–jugoszláv szakítás oka és éve: miert, szemelyek (Tito), evszamok (1948)
- törölve (ismétlés): „Az USA-ban a feketék egyenjogúságáért harcoló **polgárjogi mozgalmat** **Martin Luther King** vezette, erőszakmentes eszközökkel (1968-ban meggyilkolták).” → megmarad: szemelyek (Martin Luther King: polgárjogi mozgalom, erőszakmentesség, 1968)
- rövidítve: „A zsidó állam megteremtését célzó **cionizmus** megalapozója a pesti születésű **Herzl Tivadar** volt; Izrael állam 1948-ban jött létre, és arab szomszédaival sorozatos h…” → „A zsidó állam megteremtését célzó **cionizmus** megalapozója a pesti születésű **Herzl Tivadar** volt; Izrael arab szomszédaival sorozatos háborúkat vívott, az **1967-es…”; Izrael megalapítása (1948): evszamok, kovetkezmenyek
- törölve (ismétlés) [reszletek.1.pontok.1]: „miatt 1973-ban kivonult, a háború 1975-ben északi győzelemmel” (helyette: „miatt kivonult, a háború északi győzelemmel”) → megmarad: evszamok (1973 / 1975)
- áthelyezve [kovetkezmenyek.6]: „(Apollo–11)” → a hideghaboru-ketpolusu-vilag-felbomlasa reszletek-pontjából (űrverseny) áthozva, mert az űrverseny ennek a leckének az anyaga (helyette: „(Apollo–11, Neil Armstrong)”)

## hideghaboru-rakosi-diktatura

- összevonva: „1945-ben a Kisgazdapárt nyert, de a kommunisták szovjet támogatással, szalámitaktikával 1947–1949 között megszerezték a teljes hatalmat.” → osszefoglalas (1. pont; 1945, 1947–1949: evszamok, miert)
- összevonva: „Fordulópontok: Kovács Béla letartóztatása (1947), kékcédulás választás (1947), MDP (1948), népköztársasági alkotmány (1949).” → osszefoglalas (1. pont; 1947, 1948, 1949: evszamok, jellemzes)
- összevonva: „A pártállamban az MDP irányított mindent; az ÁVH terrorja, internálás, kitelepítések (Hortobágy, Budapest 1951), Recsk.” → osszefoglalas (2. pont; Budapest 1951, Hortobágy: kovetkezmenyek, fogalmak (kitelepítés, internálás))
- összevonva: „Koncepciós perek: Mindszenty (1949. február), Rajk (1949. szeptember); egyházüldözés: egyházi iskolák államosítása, szerzetesrendek feloszlatása.” → osszefoglalas (2. pont; 1949. február, szeptember: miert, evszamok)
- összevonva: „Gazdaság: államosítás, tervgazdaság, erőltetett nehézipari iparosítás (Sztálinváros), kollektivizálás, beszolgáltatás → hiány, jegyrendszer.” → osszefoglalas (3. pont)
- összevonva: „Propaganda és mindennapok: személyi kultusz, munkaverseny, kötelező lelkesedés; a sportsikerek (aranycsapat) a rendszer dicsőségét is szolgálták.” → osszefoglalas (4. pont)
- összevonva: „Sztálin halála után Nagy Imre (1953) enyhített; Rákosit 1956 júliusában menesztették – a feszültségek 1956 októberében robbantak ki.” → osszefoglalas (5. pont; 1953, 1956. július: evszamok, miert)
- összevonva: „A Rákosi-korszak hatalmi szerkezete: egypárt (MDP), személyi kultusz, a politikai rendőrség (ÁVH) terrorja; a gazdaságban erőltetett iparosítás és kollektivizálás a paras…” → osszefoglalas (2. és 3. pont)
- összevonva: „1953-ban Nagy Imre „új szakasza” enyhített a rendszeren, de 1955-ben leváltották; Rákosi 1956 júliusában bukott meg.” → osszefoglalas (5. pont; 1953, 1955, 1956. július 18.: evszamok, miert)
- osszefoglalas: 9 pont helyett 5 (Lényeg)
- összevonva: evszamok „1947 – A párizsi béke (lényegében a trianoni határok visszaállítása)” → „1947 – A párizsi béke (lényegében a trianoni határok visszaállítása); Kovács Béla letartóztatása (február 25.)”; az azonos évű két sor egy sorba vonva; a kékcédulás választásnak saját sora van (1947. augusztus 31.)
- összevonva: evszamok „1947 – Kovács Béla letartóztatása (február 25.); kékcédulás választás” → evszamok (az előző 1947-es sorban; kékcédulás választás: 1947. augusztus 31.)
- összevonva: evszamok „1948 – Az MDP megalakulása; a fordulat éve; Mindszenty letartóztatása (december 26.)” → „1948 – A fordulat éve; Mindszenty letartóztatása (december 26.)”; az MDP megalakulásának saját sora van (1948. június)
- a két azonos fogalom (személyi kultusz, személykultusz) egy meghatározásba olvadt: [fogalmak.16.def] „A vezető túlzó, isteníteni próbáló dicsőítése a propagandában. Rákosit „Sztálin legjobb magyar tanítványának” nevezték.” → „A vezető túlzó, isteníteni próbáló dicsőítése a propagandában (más néven **személykultusz**): képek, szobrok, ünnepségek, róla elnevezett intézmények. Rákosit „Sztálin le…”
- törölve (ismétlés): fogalmak „személykultusz ⇒ A diktátor emberfeletti, tévedhetetlen vezérként való dicsőítése a propagandában: képek, szobrok, ünnepségek, róla elnevezett intézmények.” → megmarad: fogalmak (személyi kultusz – a név és a jellemzők oda kerültek)
- a két azonos fogalom (koncepciós per, kirakatper) egy meghatározásba olvadt: [fogalmak.3.def] „Előre megírt forgatókönyv (koncepció) alapján, kicsikart vallomásokra épülő, koholt vádas politikai per (pl. Rajk-per, Mindszenty-per).” → „Előre megírt forgatókönyv (koncepció) szerint lefolytatott, kínzással kicsikart vallomásokra épülő, koholt vádas politikai per, más néven **kirakatper** (pl. Rajk-per, Mi…”
- törölve (ismétlés): fogalmak „kirakatper ⇒ Előre megírt forgatókönyv szerint lefolytatott, koholt vádakon alapuló politikai per, amelyben a vádlottakat kínzással vallomásra kényszerítik. Példa: a Rajk…” → megmarad: fogalmak (koncepciós per – a név, a kínzás és a példák oda kerültek)
- törölve (ismétlés): „**1948 júniusában** a kommunista és a szociáldemokrata párt egyesüléséből létrejött a **Magyar Dolgozók Pártja (MDP)** Rákosi vezetésével. Ez lett az **állampárt**: az eg…” → megmarad: jellemzes, evszamok (1948. június), fogalmak (állampárt)
- rövidítve: „A **szalámitaktika** eszközei a vezetők elleni lejárató kampány, a beépített emberek és a koholt vádak voltak. Az 1946 márciusában alakult **Baloldali Blokk** (MKP, SZDP,…” → „A **szalámitaktika** eszközei a vezetők elleni lejárató kampány, a beépített emberek és a koholt vádak voltak. A **Baloldali Blokk** kikényszerítette a jobboldali kisgazd…”; a Baloldali Blokk tagjai és alakulása (1946. március): fogalmak
- rövidítve: „A diktatúra eszközei: Rákosi **személykultusza**, állandó **ellenségkeresés** („kulák”, „klerikális reakció”, „imperialista ügynök”), az **ifjúság ideológiai átnevelése**…” → „A diktatúra eszköze volt az állandó **ellenségkeresés** („kulák”, „klerikális reakció”, „imperialista ügynök”) és az **ifjúság ideológiai átnevelése** (úttörőmozgalom, DI…”; személyi kultusz, teljes foglalkoztatottság: fogalmak

## hideghaboru-1956

- összevonva: „Okok: Rákosi-terror, gazdasági nyomor, nemzeti sérelmek, a desztalinizáció és a rendszer hitelvesztése.” → osszefoglalas (1. pont)
- összevonva: „Október 23.: diáktüntetés (16 pont, MEFESZ) → Sztálin-szobor ledöntése → harc a Rádiónál → fegyveres felkelés; a főbb helyszínek: Kossuth tér és Corvin köz (Budapest).” → osszefoglalas (2. pont; október 23.: evszamok, miert; helyszínek: reszletek, tanári tipp)
- összevonva: „A szovjet beavatkozás (október 24.) és a sortüzek (Kossuth tér, október 25.; Mosonmagyaróvár) radikalizálták a felkelést.” → osszefoglalas (2. pont; október 24., 25., Mosonmagyaróvár: evszamok, miert)
- összevonva: „Nagy Imre fordulata: október 28. tűzszünet, a forradalom elismerése; október 30. többpártrendszer; november 1. semlegesség, kilépés a Varsói Szerződésből.” → osszefoglalas (3. pont; október 28., 30., november 1.: evszamok, miert)
- összevonva: „November 4.: szovjet támadás, Kádár-kormány; a fegyveres ellenállás (Corvin köz, Csepel) és a munkástanácsok még hetekig küzdöttek.” → osszefoglalas (4. pont; november 4.: evszamok)
- összevonva: „Megtorlás: kb. 230 kivégzett – egyes összesítések, köztük a tankönyv, 300 felettit adnak – (Nagy Imre, Maléter Pál 1958. június 16.), sok tízezer elítélt, internálás; kb.…” → osszefoglalas (4. pont; kb. 230 kivégzett, sok tízezer elítélt, kb. 200 ezer menekült, 1958. június 16.: kovetkezmenyek, evszamok)
- összevonva: „1956 emléke a rendszerváltoztatás alapja: 1989. június 16. újratemetés, 1989. október 23. a köztársaság kikiáltása.” → osszefoglalas (5. pont; 1989. június 16., 1989. október 23.: evszamok, kovetkezmenyek)
- összevonva: „A forradalom előzményei: a XX. kongresszus (1956. február), a poznani felkelés (1956. június), Rákosi leváltása (július) és a diákság szerveződése (MEFESZ, 16 pont, októb…” → osszefoglalas (1. pont; 1956. február, június, július, október 22.: evszamok, miert)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1956. október 30. – A többpártrendszer bejelentése” → „1956. október 30. – A többpártrendszer bejelentése; a Köztársaság téri ostrom”; az azonos napú két sor egy sorba vonva
- összevonva: evszamok „1956. október 30. – A Köztársaság téri ostrom” → evszamok (az előző 1956. október 30-i sorban)
- áthelyezve [kovetkezmenyek.2]: „(a pontos szám forrásonként eltér)” → a szó szerint az összefoglalásban is szereplő reszletek-pontból (megtorlás) ez az egy többletadat ide került (helyette: „(a pontos szám forrásonként eltér, egyes összesítések – köztük a tankönyv – 300 felettit adnak)”)
- törölve (ismétlés): „Megtorlás: kb. 230 kivégzett – egyes összesítések, köztük a tankönyv, 300 felettit adnak – (Nagy Imre, Maléter Pál 1958. június 16.), sok tízezer elítélt, internálás; kb.…” → megmarad: kovetkezmenyek (kivégzettek, elítéltek, menekültek), evszamok (1958. június 16.)
- törölve (ismétlés): „Nemzetközi háttér: 1955-ben az **NSZK** a **NATO** tagja lett, erre válaszul alakult meg a **Varsói Szerződés**. 1956 februárjában az SZKP **XX. kongresszusán** **Hruscso…” → megmarad: evszamok, miert, szemelyek (XX. kongresszus, Hruscsov titkos beszéde); az NSZK NATO-tagsága és a Varsói Szerződés létrejötte: hideghaboru-ketpolusu-vilag – más lecke anyaga, ott megvan
- rövidítve: „1956 tavaszán hivatalosan is elismerték, hogy a **Rajk-per** koholt vádakon alapuló **kirakatper** volt. Júliusban Rákosit leváltották, utóda **Gerő Ernő** lett. **Rajk L…” → „1956 tavaszán hivatalosan is elismerték, hogy a **Rajk-per** koholt vádakon alapuló koncepciós per volt; a júliusban leváltott Rákosi utóda **Gerő Ernő** lett.”; Rajk újratemetése (1956. október 6.): evszamok, miert

## hideghaboru-kadar-korszak

- összevonva: „A Kádár-rendszer (1956–1989) a forradalom leverésével született; 1957–1958-ban kemény megtorlás (Nagy Imre kivégzése 1958).” → osszefoglalas (1. pont; 1956–1989, 1957, 1958: evszamok, miert)
- összevonva: „A pártállam pillérei: MSZMP, munkásőrség (1957), KISZ, szovjet csapatok; az elnyomás az 1960-as évektől „puhább” lett (amnesztia 1963).” → osszefoglalas (1. pont; 1957, 1963: evszamok, miert)
- összevonva: „Kádári alku: politikai hallgatás és 1956 elhallgatása fejében viszonylagos jólét és magánszféra – „aki nincs ellenünk, az velünk van”.” → osszefoglalas (2. pont)
- összevonva: „Téeszesítés 1959-től, háztáji; az új gazdasági mechanizmus (1968) korlátozott piaci elemeket hozott a tervgazdaságba.” → osszefoglalas (3. pont; 1959, 1968: evszamok, miert)
- összevonva: „Kultúrpolitika: „három T” (támogatott, tűrt, tiltott) – Aczél György.” → osszefoglalas (3. pont; Aczél György: szemelyek, fogalmak („három T”))
- összevonva: „Gulyáskommunizmus, de hiánygazdaság és nyugati hitelekből finanszírozott jólét → adósságspirál, IMF-tagság (1982).” → osszefoglalas (4. pont; 1982: evszamok, miert)
- összevonva: „Az 1980-as évek válsága, Gorbacsov reformjai és az ellenzék szerveződése (1987) vezettek Kádár bukásához (1988) és a rendszerváltoztatáshoz.” → osszefoglalas (5. pont; 1987, 1988: evszamok, miert)
- összevonva: „A válság jelei az 1980-as években: eladósodás, a reformellenzék és a demokratikus ellenzék megjelenése (lakiteleki találkozó 1987), Kádár leváltása (1988. május) – ez vez…” → osszefoglalas (5. pont; 1988. május: evszamok)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1973 – Az első olajválság; a reform visszafogása” → „1973 – Az első olajválság”; a reform visszafogásának saját sora van (1972–1978)
- összevonva: evszamok „1988 – Kádár János leváltása a párt éléről” → evszamok (1988. május 22. – Kádár lemond a főtitkári posztról, utóda Grósz Károly)
- törölve (ismétlés): „Nagy Imrével együtt **Maléter Pált** és **Gimes Miklóst** is kivégezték (1958).” → megmarad: evszamok (1958 – Nagy Imre és társainak kivégzése); Maléter Pál és Gimes Miklós kivégzése: hideghaboru-1956 – más lecke anyaga, ott megvan
- rövidítve: „Az **új gazdasági mechanizmus** (1968) fő kidolgozója **Nyers Rezső** volt, a bevezetéskor **Fock Jenő** volt a miniszterelnök. A merev tervutasítás helyett a vállalatok…” → „Az **új gazdasági mechanizmusban** a merev tervutasítás helyett a vállalatok és a téeszek nagyobb önállóságot kaptak, és reálisabb terveket készítettek; az ellátás javult…”; Nyers Rezső, Fock Jenő, Brezsnyev szerepe: szemelyek; 1968 és a visszafogás (1972–1978): evszamok, miert
- rövidítve: „Az **olajválságok** (1973, 1979) után a nyugati országok korszerűsítették gazdaságukat, a szocialista tömb azonban nem. Magyarország nyugati hitelekből tartotta fenn az é…” → „Az **olajválságok** (a második 1979-ben) után a nyugati országok korszerűsítették gazdaságukat, a szocialista tömb azonban nem: Magyarország a hitelekből fogyasztott, ahe…”; 1973: evszamok; nyugati hitelek, adósságspirál, IMF (1982): miert, fogalmak, evszamok
- rövidítve: „Társadalom: a **GYES** (gyermekgondozási segély, 1967) a gyermekvállalást ösztönözte, és bővült a bölcsőde- és óvodahálózat. Közben nőtt a válások, az **alkoholizmus** és…” → „Társadalom: a GYES mellett bővült a bölcsőde- és óvodahálózat. Közben nőtt a válások, az **alkoholizmus** és az **öngyilkosságok** száma, 1981-től pedig csökkent az orszá…”; a GYES meghatározása és éve: fogalmak, evszamok (1967)
- rövidítve: „A rendszer bukása (részletesen a Rendszerváltoztatás leckében): Kádárt 1988 májusában leváltották. 1989 januárjában **Pozsgay Imre** népfelkelésnek nevezte 1956-ot. **Jún…” → „A Legfelsőbb Bíróság azon a napon helyezte hatályon kívül Nagy Imréék ítéletét, amelyen Kádár János meghalt.”; a más leckére utaló meta-hivatkozás kikerült; Kádár leváltása, az újratemetés, a köztársaság kikiáltása: evszamok; Orbán Viktor beszéde: szemelyek; Pozsgay Imre „népfelkelés”-értékelése: hideghaboru-rendszervaltoztatas – más lecke anyaga, ott megvan

## hideghaboru-ketpolusu-vilag-felbomlasa

- összevonva: „Okok: a tervgazdaság kudarca, fegyverkezési verseny, afganisztáni háború, Gorbacsov reformjai és a beavatkozásról való lemondás.” → osszefoglalas (1. pont)
- összevonva: „Lengyelország: II. János Pál (1978), Szolidaritás (1980, Wałęsa), kerekasztal és választás (1989. június 4.).” → osszefoglalas (2. pont; 1978, 1980, 1989. június 4.: evszamok, miert, jellemzes)
- összevonva: „Magyarország: tárgyalásos átmenet, határnyitás (1989. szeptember 11.), a köztársaság kikiáltása (1989. október 23.).” → osszefoglalas (2. pont; 1989. szeptember 11.: miert; 1989. október 23.: hideghaboru-rendszervaltoztatas – más lecke anyaga, ott megvan)
- összevonva: „NDK: menekülthullám, tüntetések, a berlini fal megnyitása (1989. november 9.); Németország újraegyesítése 1990. október 3. (Helmut Kohl).” → osszefoglalas (3. pont; 1989. november 9., 1990. október 3.: evszamok, jellemzes)
- összevonva: „Csehszlovákia: bársonyos forradalom (Havel); Románia: véres felkelés, Ceaușescu kivégzése (1989. december 25.).” → osszefoglalas (2. pont; 1989. december 25.: szemelyek (Ceaușescu))
- összevonva: „1991: megszűnt a KGST és a Varsói Szerződés; augusztusi puccs, majd decemberben a Szovjetunió felbomlása (FÁK).” → osszefoglalas (4. pont; 1991: evszamok, miert)
- összevonva: „Következmény: véget ért a hidegháború; Közép-Európa a demokrácia, a piacgazdaság és a nyugati integráció útjára lépett.” → osszefoglalas (5. pont)
- összevonva: „A tömb repedései: az 1953-as, 1956-os, 1968-as és 1980-as lázadások, a kis hidegháború és a szovjet afganisztáni háború; a rendszerváltások 1989–1991-ben a Szovjetunió és…” → osszefoglalas (1. és 4. pont; a lázadások évei: reszletek)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- törölve (ismétlés): fogalmak „Független Államok Közössége (FÁK) ⇒ A Szovjetunió utódállamainak laza szövetsége, 1991 decemberében hozták létre.” → megmarad: fogalmak (a második, pontosabb FÁK-meghatározás: 1991. december 8.)
- rövidítve: „Hruscsov az SZKP **XX. kongresszusán** (1956) elítélte Sztálin személyi kultuszát, és meghirdette a **békés egymás mellett élést**. Reformjai miatt 1964-ben leváltották,…” → „Hruscsov a **békés egymás mellett élést** hirdette meg; reformjai miatt 1964-ben leváltották, utódja **Brezsnyev** lett.”; a XX. kongresszus (1956): hideghaboru-ketpolusu-vilag, hideghaboru-1956 – más lecke anyaga, ott megvan
- törölve (ismétlés): „Az űrversenyben a Szovjetunió vezetett: **1961-ben Jurij Gagarin** volt az első ember a világűrben; **1969-ben** viszont az amerikai **Neil Armstrong** lépett elsőként a…” → megmarad: más lecke anyaga: hideghaboru-ketpolusu-vilag – kovetkezmenyek (Gagarin 1961, Apollo–11 1969; Neil Armstrong neve oda került)
- rövidítve: „**Brezsnyev** korszaka (1964–1982) a „**pangás**” időszaka volt: a vezetés elutasította a reformokat, és részben visszatértek a sztálini vonások.” → „A Brezsnyev-korszakban részben visszatértek a sztálini vonások.”; pangás, Brezsnyev évei és a reformok elutasítása: fogalmak (pangás)
- rövidítve: „Lengyelországban **Gdańskban** 1970-ben véresen leverték a munkások sztrájkját. 1980-ban itt alakult meg a **Szolidaritás** független szakszervezet, vezetője **Lech Wałęs…” → „Lengyelországban **Gdańskban** 1970-ben véresen leverték a munkások sztrájkját; a Szolidaritás is itt alakult meg.”; a Szolidaritás (1980) és Lech Wałęsa: fogalmak, szemelyek, evszamok
- törölve (ismétlés): „**Kína** 1949-től **Mao Ce-tung** vezetésével kommunista állam lett, de az 1960-as évektől szembefordult a Szovjetunióval, így a keleti tábor sem volt egységes.” → megmarad: szemelyek (Mao Ce-tung: Kínai Népköztársaság 1949, szembefordulás a Szovjetunióval)
- törölve (ismétlés): „Az USA-ban **Martin Luther King** baptista lelkész erőszakmentes harcot vezetett a feketék jogaiért; merénylet áldozata lett (1968).” → megmarad: más lecke anyaga: hideghaboru-ketpolusu-vilag – szemelyek (Martin Luther King), ott megvan
- rövidítve: „Az **1973-as és 1979-es olajárrobbanás** világgazdasági válságot okozott. **1979-ben** Iránban **Khomeini ajatollah** vezetésével iszlám forradalom győzött.” → „**1979-ben** Iránban **Khomeini ajatollah** vezetésével iszlám forradalom győzött.”; az 1973-as és 1979-es olajválság: fogalmak (olajválság), evszamok (1973)
- rövidítve: „Az **olajválságok** (1973, 1979) idején az arab olajtermelő országok drasztikusan emelték az árakat. A nyugati országok takarékossággal és korszerűsítéssel alkalmazkodtak…” → „Az olajválságokhoz a nyugati országok takarékossággal és korszerűsítéssel alkalmazkodtak, a keleti tömbben viszont elmaradtak a reformok, és az országok eladósodtak.”; az áremelés és évei: fogalmak (olajválság)
- törölve (ismétlés): „A nyugati politikát az 1980-as években **Ronald Reagan** és **Margaret Thatcher** brit miniszterelnök kemény szovjetellenes, piacpárti irányvonala jellemezte. A hideghábo…” → megmarad: szemelyek (Ronald Reagan, Margaret Thatcher, id. George Bush – máltai csúcs, 1989)
- törölve (ismétlés): „**Csehszlovákia** 1993. január 1-jén békésen kettévált **Csehországra** és **Szlovákiára**.” → megmarad: evszamok (1993. január 1.)
- törölve (ismétlés) [reszletek.2.pontok.0]: „ A **délszláv háború** (1991–1995) volt a felbomlás legvéresebb része.” → megmarad: fogalmak (délszláv háborúk), evszamok (1991–1995)
- rövidítve: „A tömb repedései: az 1953-as, 1956-os, 1968-as és 1980-as lázadások, a kis hidegháború és a szovjet afganisztáni háború; a rendszerváltások 1989–1991-ben a Szovjetunió és…” → „A tömb repedései: az 1953-as, 1956-os, 1968-as és 1980-as lázadások, a kis hidegháború és a szovjet afganisztáni háború.”; a szó szerint az összefoglalásban is szereplő pontból a 1989–1991-es zárás kimaradt: osszefoglalas 2–4. pont, evszamok
- törölve (ismétlés) [reszletek.0.pontok.2]: „következett, 1985-től Gorbacsov.” (helyette: „következett, majd Gorbacsov.”) → megmarad: evszamok (1985), jellemzes

## hideghaboru-rendszervaltoztatas

- összevonva: „Előzmények: a Kádár-rendszer válsága, Gorbacsov reformjai; ellenzéki pártok: MDF (1987, Lakitelek), Fidesz és SZDSZ (1988).” → osszefoglalas (1. pont; 1987, 1988: evszamok, miert)
- összevonva: „1989: Pozsgay „népfelkelés”-kijelentése, Ellenzéki Kerekasztal, Nemzeti Kerekasztal (június 13. – szeptember 18.), Nagy Imre újratemetése (június 16.).” → osszefoglalas (1. és 2. pont; június 13. – szeptember 18., június 16.: evszamok, miert)
- összevonva: „1989. október 23.: a Magyar Köztársaság kikiáltása; az MSZMP-ből MSZP lett; megszűnt a munkásőrség.” → osszefoglalas (2. pont; 1989. október 23.: evszamok, miert)
- összevonva: „1990: első szabad választások (március 25., április 8.) – MDF-győzelem; Antall-kormány (MDF–FKgP–KDNP); Göncz Árpád köztársasági elnök.” → osszefoglalas (3. pont; március 25., április 8.: evszamok, miert)
- összevonva: „1991: a szovjet csapatok kivonulása, a KGST és a Varsói Szerződés megszűnése – a teljes szuverenitás visszanyerése.” → osszefoglalas (4. pont; 1991: evszamok, kovetkezmenyek)
- összevonva: „Gazdaság: piacgazdaság, privatizáció (bevételek csúcsa 1994–1998), kárpótlás (kárpótlási jegy), külföldi tőke, a külkereskedelem nyugatra fordulása.” → osszefoglalas (5. pont; a bevételek csúcsa (1994–1998): kovetkezmenyek; kárpótlási jegy: kovetkezmenyek, hibak)
- összevonva: „Nehézségek: infláció, munkanélküliség, üzembezárások, életszínvonal-csökkenés, növekvő társadalmi különbségek.” → osszefoglalas (5. pont)
- törölve (ismétlés): „A rendszerváltás utáni kormányok: Antall (1990–1993), Boross (1993–1994), Horn (1994–1998), Orbán (1998–2002), Medgyessy (2002–2004), Gyurcsány (2004–2009), Bajnai (2009–…” → megmarad: szemelyek (a miniszterelnökök évekkel), evszamok; Magyar Péter és a Bokros-csomag értékelése: reszletek
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- összevonva: evszamok „1990 – Az első szabad választások (március 25., április 8.); Antall-kormány (május 23.)” → „1990 – Az első szabad választások (március 25., április 8.)”; az Antall-kormány megalakulásának saját sora van (1990. május 23.)
- összevonva: evszamok „1991 – A szovjet csapatok kivonulása Magyarországról; a visegrádi együttműködés (február 15.)” → „1991 – A szovjet csapatok kivonulása Magyarországról”; a visegrádi együttműködésnek saját sora van (1991. február 15.)
- törölve (ismétlés): „Az olajválságok után felvett nyugati hiteleket nagyrészt az **életszínvonal fenntartására** költötték; később az új hitelekből már a régieket törlesztették (**adósságspir…” → megmarad: más lecke anyaga: hideghaboru-kadar-korszak – ott megvan (fogalmak: adósságspirál, miert); itt: miert (adósságspirál)
- törölve (ismétlés): „1988-ban Kádár Jánost leváltották a párt éléről, utóda **Grósz Károly** lett; a kormány élére **Németh Miklós** került.” → megmarad: evszamok (1988), miert, szemelyek (Németh Miklós); Grósz Károly: hideghaboru-kadar-korszak – más lecke anyaga, ott megvan
- rövidítve: „Nagy Imre és társai újratemetése (1989. június 16.) a **Hősök terén** volt. A köztársaságot **1989. október 23-án** a Parlament erkélyéről, a **Kossuth térre** kiáltották…” → „Nagy Imréék újratemetése a **Hősök terén** volt, a köztársaságot pedig a Parlament erkélyéről, a **Kossuth térre** kiáltották ki.”; a két dátum: evszamok (1989. június 16., 1989. október 23.)
- rövidítve: „A rendszerváltás utáni kormányok: Antall (1990–1993), Boross (1993–1994), Horn (1994–1998), Orbán (1998–2002), Medgyessy (2002–2004), Gyurcsány (2004–2009), Bajnai (2009–…” → „A 2026. áprilisi választás után, május 9-től **Magyar Péter** (Tisza Párt) lett a miniszterelnök; a Bokros-csomag a gazdasági stabilizáció egyik mérföldköve volt.”; a korábbi miniszterelnökök és éveik: szemelyek, evszamok; a Bokros-csomag (1995): fogalmak, evszamok
- törölve (ismétlés) [reszletek.1.pontok.6]: „népszavazást**” (1989. november 26.) az” (helyette: „népszavazást**” az”) → megmarad: evszamok (1989. november 26.)
- rövidítve: „Gazdasági következmények: a **KGST** felbomlásával (1991) a kivitel Nyugat felé fordult, és Németország lett a legfontosabb partner. A **privatizáció** sok visszaéléssel…” → „Gazdasági következmények: Németország lett a legfontosabb külkereskedelmi partner, a **privatizáció** sok visszaéléssel járt, a munkanélküliség főleg az idősebb és a képz…”; a KGST felbomlása, a nyugatra forduló kivitel, az infláció, a munkanélküliség és a külföldi tőke: miert, jellemzes, kovetkezmenyek

## jelenkor-alaptorveny-europai-unio

- összevonva: „Az Alaptörvényt 2011. április 18-án fogadták el, 2012. január 1-jén lépett hatályba; részei: Alapvetés, Szabadság és felelősség, Az állam. Azóta többször módosították.” → osszefoglalas (1. pont; 2011. április 18., 2012. január 1.: jellemzes, fogalmak, evszamok)
- összevonva: „Hatalmi ágak: törvényhozó – Országgyűlés (199 képviselő, négyévente választják); végrehajtó – Kormány (a miniszterelnököt az Országgyűlés választja); bírói – bíróságok, é…” → osszefoglalas (2. pont)
- összevonva: „Független szervek: köztársasági elnök (az Országgyűlés választja 5 évre), Alkotmánybíróság (15 tag), alapvető jogok biztosa, Állami Számvevőszék, ügyészség.” → osszefoglalas (2. pont)
- összevonva: „Sarkalatos törvény: a jelen lévő képviselők kétharmada kell hozzá; népszavazás: 200 000 aláírás esetén kötelező elrendelni.” → osszefoglalas (3. pont)
- összevonva: „Választási rendszer: vegyes, két szavazat (egyéni jelölt + lista), 106 egyéni és 93 listás mandátum, 5%-os küszöb, nemzetiségi listák; önkormányzati választás ötévente.” → osszefoglalas (3. pont)
- összevonva: „EU (27 tagállam): Európai Tanács (irány), EU Tanácsa és Európai Parlament (jogalkotás), Európai Bizottság (javaslat, végrehajtás, Brüsszel), EU Bírósága.” → osszefoglalas (4. pont)
- összevonva: „Integrációs évszámok: római szerződés 1957, maastrichti szerződés 1992, NATO 1999, EU 2004, schengeni övezet 2007.” → osszefoglalas (5. pont; 1957, 1992, 1999, 2004, 2007: evszamok)
- összevonva: „Az európai integráció lépései: Schuman-terv (1950) → ESZAK (1951) → EGK/Euratom (1957) → egyesítő szerződés (1967) → maastrichti szerződés (EU, 1992/1993) → euró (2002) →…” → osszefoglalas (5. pont; az integráció lépései évszámokkal: evszamok, fogalmak)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- törölve (ismétlés): „A nyugat-európai újjáépítést az amerikai **Marshall-segély** támogatta; a keleti blokk országainak Sztálin megtiltotta az elfogadását.” → megmarad: más lecke anyaga: hideghaboru-ketpolusu-vilag – ott megvan (fogalmak: Marshall-terv, miert)
- rövidítve: „Az uniós költségvetésből a **regionális** és **kohéziós** támogatások a fejletlenebb térségek felzárkózását segítik (pl. utak, környezetvédelem, munkahelyteremtés), a **k…” → „A regionális és kohéziós támogatásokból pl. utak, környezetvédelmi beruházások és munkahelyek létesülnek, a közös agrárpolitika a vidéki életforma megtartását is szolgálj…”; kohéziós és agrárpolitika, nettó befizető (Németország): fogalmak
- törölve (ismétlés): „Az **Európai Tanács** (a tagállamok állam- vagy kormányfői) az EU csúcsszerve, amely a fő politikai irányokat jelöli ki. Az **Európai Unió Tanácsa** (a szakminiszterek, t…” → megmarad: jellemzes, fogalmak (Európai Tanács, Európai Unió Tanácsa)
- rövidítve: „A Tanács gyakran **minősített többséggel** dönt: a tagállamok legalább 55%-ának (27-ből 15-nek) kell támogatnia a javaslatot, **és** ezeknek együtt az EU népességének leg…” → „A Tanács gyakran minősített többséggel dönt; 27 tagállam esetén ez legalább 15 ország támogatását jelenti.”; a szabály (55% és 65%): fogalmak (minősített többség)
- törölve (ismétlés): „Az európai integráció lépései: Schuman-terv (1950) → ESZAK (1951) → EGK/Euratom (1957) → egyesítő szerződés (1967) → maastrichti szerződés (EU, 1992/1993) → euró (2002) →…” → megmarad: evszamok (Schuman-terv 1950, ESZAK 1951, EGK 1957, egyesítő szerződés 1965/1967, maastrichti szerződés 1992, euró 2002, lisszaboni szerződés 2009), fogalmak (Euratom), hibak (Maastricht hatálybalépése 1993)

## jelenkor-nepesseg-nepmozgasok

- összevonva: „A világ népessége 1950 és 2022 között 2,5 milliárdról 8 milliárdra nőtt; a növekedés üteme az 1960-as években tetőzött, azóta lassul.” → osszefoglalas (1. pont; 1950: 2,5 milliárd, 2022: 8 milliárd: jellemzes, evszamok)
- összevonva: „Népességrobbanás Ázsiában és Afrikában (csökkenő halandóság, magas születésszám); öregedés és stagnálás/fogyás Európában (alacsony termékenység, hosszabb élettartam).” → osszefoglalas (1. pont)
- összevonva: „Magyarország: népességcsúcs 1980-ban (kb. 10,7 millió), természetes fogyás 1981 óta; 2022-es népszámlálás: 9 603 634 fő.” → osszefoglalas (2. pont; 1980 (kb. 10,7 millió), 1981, 2022 (9 603 634 fő): evszamok, jellemzes)
- összevonva: „Magyar demográfiai hullámok: Ratkó-korszak (abortusztilalom, gyermektelenségi adó; csúcs 1954), „Ratkó-unokák” az 1970-es években.” → osszefoglalas (2. pont; csúcs 1954: evszamok, miert)
- összevonva: „Népmozgások 1945 után: kitelepítések, lakosságcsere, Beneš-dekrétumok; 1956-os menekülthullám; az EU-csatlakozás (2004) után nyugatra irányuló munkaerő-migráció.” → osszefoglalas (3. pont; 1945, 1956, 2004: evszamok)
- összevonva: „A világban a migráció fő iránya a fejlődő országokból a fejlett országok felé mutat; kulcsfogalmak: multikulturalizmus, integráció, párhuzamos társadalom, globalizáció.” → osszefoglalas (4. pont; globalizáció: fogalmak)
- törölve (ismétlés): „Demográfiai adatok elemzésekor mindig nézd a mértékegységet, a fordulópontokat, és írj okot és következményt.” → megmarad: modszer (mértékegység, fordulópontok, ok és következmény) – módszertani tanács, nem tananyag-összefoglaló
- összevonva: „A 21. századi világ jellemzői: a globalizáció (multinacionális vállalatok, információs társadalom), a terrorizmus és az ebből fakadó háborúk (Afganisztán, Irak), az arab…” → osszefoglalas (5. pont)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- rövidítve: „Kínában **1949-ben** Mao Ce-tung vezetésével kommunista diktatúra épült ki. Halála után a párt megtartotta a politikai monopóliumát, de a gazdaságban **piaci elemeket** v…” → „Kínában Mao halála után a párt megtartotta a politikai monopóliumát, de a gazdaságban **piaci elemeket** vezetett be; az olcsó munkaerő sok külföldi befektetőt vonzott. *…”; a kínai kommunista hatalomátvétel (1949, Mao Ce-tung): hideghaboru-ketpolusu-vilag – más lecke anyaga, ott megvan

## jelenkor-hataron-tuli-magyarok-nemzetisegek

- összevonva: „A határon túli magyarok a szomszédos hét országban élnek; a legnagyobb közösség Romániában (Erdély), majd Szlovákiában, Szerbiában.” → osszefoglalas (1. pont)
- összevonva: „Létszámuk 2001 és 2022 között mindenhol csökkent: okai a természetes fogyás, a kivándorlás és az asszimiláció.” → osszefoglalas (1. pont; 2001–2022 közötti adatok: jellemzes, miert)
- összevonva: „Fő kérdések: anyanyelvű oktatás, nyelvhasználat, autonómiatörekvések (pl. Székelyföld); történelmi sérelmek: Beneš-dekrétumok, délvidéki megtorlások (Csúrog, Járek), falu…” → osszefoglalas (2. pont; 1990: evszamok, miert)
- összevonva: „Személyek: Esterházy János, Márton Áron, Tőkés László; Magyarország az Alaptörvény D) cikke alapján felelősséget visel értük; kettős állampolgárság 2011-től.” → osszefoglalas (3. pont; D) cikk, 2011: jellemzes, evszamok)
- összevonva: „Magyarországon 13 elismert nemzetiség él; az Alaptörvény szerint államalkotó tényezők, jogaikat a 2011. évi CLXXIX. törvény részletezi.” → osszefoglalas (4. pont; 2011. évi CLXXIX. törvény: jellemzes, evszamok)
- összevonva: „Nemzetiségi jogok: anyanyelvhasználat, nemzetiségi oktatás, helyi és országos nemzetiségi önkormányzatok, nemzetiségi lista és szószóló, diszkrimináció tilalma.” → osszefoglalas (4. pont)
- összevonva: „2022: a két legnépesebb nemzetiség a cigány (209 909 fő) és a német (142 551 fő); a cigányság az egyetlen anyaország nélküli nemzetiség.” → osszefoglalas (5. pont; 2022-es létszámok: jellemzes, evszamok)
- összevonva: „A csehszlovák–magyar lakosságcsere-egyezményt 1946. február 27-én írták alá; a magyarok számára kényszerkitelepítés is volt, a szlovákok önként mentek. Az RMDSZ 1989 végé…” → osszefoglalas (2. és 3. pont; 1946. február 27., 1989. december 25.: evszamok; a szlovákok önkéntes, a magyarok kényszerű áttelepülése: hibak)
- osszefoglalas: 8 pont helyett 5 (Lényeg)
- rövidítve: „Az 1947-es párizsi béke **nem tartalmazott kisebbségvédelmi** pontokat, ez is lehetővé tette a felvidéki magyarok jogfosztását. **Esterházy János** felvidéki politikus hi…” → „Az 1947-es párizsi béke **nem tartalmazott kisebbségvédelmi** pontokat, ez is lehetővé tette a felvidéki magyarok jogfosztását; Esterházy János hiába tiltakozott.”; Esterházy János elítélése és halála a börtönben: szemelyek
- rövidítve: „Csehszlovákiában a **reszlovakizáció** során (1946–1948) sok magyar szlováknak vallotta magát, hogy elkerülje a kitelepítést és a jogfosztást. A kitelepítetteknek ingóság…” → „A kitelepített felvidéki magyaroknak ingóságaik nagy részét hátra kellett hagyniuk.”; a reszlovakizáció (1946 után, a kitelepítés és a jogfosztás elkerülése): fogalmak

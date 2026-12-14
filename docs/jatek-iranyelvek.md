# Játék-irányelvek – F low poly, „Méz és olíva”

*Állapot: **Kristóf döntései** (2026-12-01, 12-05, 12-07) · a formákhoz Ági jóváhagyása még kell · készítette: Kristóf + Claude*

**A játékok arculatának a gazdája ez a tároló** (Kristóf döntése, 2026-12-07). A beeco Mozgókönyv
(https://claude.ai/artifact/8z2Bgk27dop6BuAndgfouH, „Irányelvek” fül) a műhely: ott próbálunk és ott születik a döntés,
a döntés pedig ide kerül. Ha a kettő eltér, a játékokra ez a fájl az irányadó, és az eltérést jelezd.

Ez a lap azt írja le, **hogyan nézzen ki és hogyan viselkedjen egy beeco 3D játék** az új, F stílusban. A kód és a pontos
számok helye: `docs/3d-vilag.md` 9. pont, `web/js/3d/f-stilus.js` (`F_STYLE`). A javaslatlapok: `docs/javaslatok/44-f-stilus-3d.md` (stílus),
`46-jatekfelulet-3d.md` (játékfelület), `47-mozgas-3d.md` (mozgás), `48-jatek-meres.md` (mérés).

## 0. Mi van kész, és mi nincs

| Rész | Állapot | Hol van |
|---|---|---|
| 3D stílus: forma, paletta, fény, csempe | eldöntve; a formákhoz Ági jóváhagyása kell | kód: `F_STYLE`, `F_MODELS`; ez a lap 1–6. |
| Tárgykészlet | 16 természeti és kerti tárgy, 15 háztartási gép; a régi tárgyak F-ben is megnézhetők | `web/js/3d/f-modellek.js`, `f-haztartas.js`, `web/modellek.html` |
| Állapot a tárgyon | szabály eldöntve; a kuka és a fa próbadarab, Ági jóváhagyása kell | ez a lap 7.; `F_MODELS.bin`, `F_MODELS.tree` |
| Mozgás 3D-ben | eldöntve (2026-12-07); a kód a készletben van, **javaslat** (47); játékban nem próbáltuk ki | ez a lap 8.; `F_MOTION` (`web/js/3d/f-motion.js`), `docs/mozgas.md`, `web/mozgas.html` |
| Játékfelület | elrendezés és bőr (B · Lapolt) eldöntve (2026-12-07); a váz és a Lapolt formái a készletben vannak, **javaslat** (46); Ági jóváhagyása kell | ez a lap 9.; `DS.hud` (`web/js/ds-hud.js`, `web/css/ds-hud.css`), `web/jatekfelulet.html` |
| Meglévő játékok | változatlanok: a B szint (`docs/rajzolas.md`) marad, amíg egy játékról külön döntés nincs. **Az első átálló: a Fenntartható otthonom** (Kristóf, 2026-12-07), kapcsoló mögött, egy mintaszelettel kezdve | ez a lap 11a. |
| Szoba és házbelső | elv eldöntve (2026-12-07): két réteg, séta marad F fénnyel; a számok **javaslatok**, a mintaszeleten mérjük | ez a lap 4a., 5. |
| Mérés | a módszer és az eszközök megvannak, **javaslat** (48); **valódi telefonon még nem futott**, referencia-telefon: HIÁNYZIK | `docs/jatek-meres.md`; `DS.meter` (`web/js/ds-meter.js`), `tools/game-audit.js`, `web/meres.html` |

![A 15 háztartási gép F stílusban, névvel](jatek-iranyelvek/gepek-15.webp)
*A 15 háztartási gép (`f-haztartas.js`). A természeti és kerti tárgyak az 1. pont képén vannak.*

## 1. Röviden: hét pont

1. **A zaj a baj, a low poly marad.** A régi tárgyak véletlenül gyűrt gömbök; az újakon a lapok nagyok és szabályosak.
2. **Nagy, szabályos lapok.** A henger 6–8 oldalú, a gömb 80 lapból áll, a kúp 7 oldalú. Ami sík, sík marad.
3. **Részekből épülő fa.** Hajló törzs, két-három ág, nagy lombtömbök három zöldben. Apró levélcsomó nincs.
4. **Méz és olíva, kevés színnel.** Ez az alappaletta mindenhez. Jelenetenként négy-öt színcsalád, átmenet és textúra nélkül.
5. **Az árnyalatot a fény adja.** Erős, meleg nap alacsonyabbról, hosszú, lilás árnyék. Ettől válnak szét a lapok.
6. **Egy csempe, egy gondolat.** Egy főszereplő, két kísérő, három apróság. A fű két közeli zöld, nagy foltokban.
7. **Az állapot a tárgyon látszik.** A teli kuka és a szomjas fa magán mutatja, mi van vele. Szám csak mellé kerül, matricán.

![Az F készlete: fenyő, lombos fa, szikla, bokor, farönk, fűcsomó, gomba, virág](jatek-iranyelvek/f-keszlet.webp)
*Az F készlet természeti tárgyai: nagy, szabályos lapok, kevés szín, erős fény.*

![Régi és új egymás mellett: kuka és mosógép B szinten, F-ben nézve, és az új F kuka](jatek-iranyelvek/regi-uj.webp)
*Régi és új. A régi tárgy F színekkel és fénnyel is megnézhető (`F_STYLE.reskin`), de az új tárgy kevesebb, nagyobb lapból áll.*

## 2. Színek

A paletta neve **Méz és olíva**. A pontos értékek gazdája a kód: `F_STYLE.BASE` (21 színszerep). A legfontosabbak:

| Szerep | Szín | Mire |
|---|---|---|
| Méz (`honey`) | `#FECF39` | kiemelés, gomb, virág |
| Krém (`cream`) | `#FFF8E7` | háttér; a világos tónust is ez adja |
| Fű (`grass`) | `#A8C64A` | talaj |
| Levél (`leaf`, `leafLight`) | `#7E9A3A`, `#C8D645` | lomb |
| Erdő, fenyő (`forest`, `pine`) | `#4A6426` | sötét lomb, fenyő |
| Törzs, föld, fa (`trunk`, `soil`, `wood`) | `#5D300F`, `#7A4A1F`, `#E0A53C` | fa, ágyás, deszka |
| Kő (`stone`) | `#EDE3C8` | szikla |
| Víz, ég (`water`, `sky`) | `#92DDEA`, `#D2FAFC` | víz, üveg, égbolt |
| Grafit (`graphite`) | `#4A4A4A` | út, fém, kerék |
| Piros, narancs (`red`, `orange`) | `#D9482B`, `#F58A1F` | ritka kiemelés |

![A Méz és olíva paletta szerepenként három tónusban, és a 60–30–10 arány](jatek-iranyelvek/szinek.webp)

- **Három tónus minden színből:** a fény a szín 40% krémmel, az árnyék a szín 35% árnyéktintával (`#3F3A5C`, kékeslila).
  Fekete vagy szürke árnyék nincs. Kódban: `'szerep:0…3'`.
- **Arány:** a kép 60%-a nyugodt alap (fű, krém, ég), 30%-a tárgyszín, 10%-a méz. A méz arra való, amire figyelni kell.
- **Egy tárgyon** legfeljebb három színcsalád, plusz a méz. Tárgyanként 4–6 lapos szín, textúra nélkül.
- **Évszak:** ősszel és télen ugyanez a paletta megy áthangolva. Csak a fű és a lomb színe változik, a fenyő olíva marad
  (`F_STYLE.withSeason('osz')`, `'tel'`).
- **Bekapcsolt tárgy** jelzőszíne az alappalettából jön, évszaktól függetlenül.

| Alap | Ősz | Tél |
|---|---|---|
| ![Erdei csempe az alappalettával](jatek-iranyelvek/f-csempe-erdo.webp) | ![Erdei csempe őszi színekkel](jatek-iranyelvek/evszak-osz.webp) | ![Erdei csempe téli színekkel](jatek-iranyelvek/evszak-tel.webp) |

*Ugyanaz a csempe három hangolásban: csak a fű és a lomb változik.*

## 3. Forma és háló

- **Alapformákból rakjuk össze:** hasáb, henger, kúp, lapolt gömb, tizenkét lapú tömb, hatszög-lap, esztergált forma.
  Egy elem egy alapforma.
- **Rögzített oldalszám:** henger 6–8, kúp 7, gömb 80 lap (apróságnál 20), esztergált forma 8 oldal. Így minden tárgy
  lapjai egyforma léptékűek.

  ![Oldalszámok: henger 8, kúp 7, gömb 80 lap, apró gömb 20 lap; a 40 oldalú henger és az 1 280 lapú gömb túl sima](jatek-iranyelvek/oldalszam.webp)
- **Lapos árnyalás mindenen.** A doboz éle le van törve (a méret kb. 5%-a), ez kapja el a fényt.
- **Szerves forma:** a lombtömböt és a sziklát elforgatjuk, lapítjuk vagy nyújtjuk. A pontjait nem mozgatjuk el véletlenszerűen.
- **Elemszám méret szerint:** apró tárgy 1–3 elem, közepes (kuka, ágyás) 4–10, nagy (fa, ház, jármű) 10–25.
  **Nyitható gép** (hűtő, sütő, mosógép): a belseje külön számít, kívül és belül is legfeljebb 25 elem; a háromszög-keret
  változatlan (Kristóf, 2026-12-07).
- **Háromszög-keret:** tárgyanként 8–2 000, a minta-jelenet legfeljebb 8 000 (a `tests/check-3d.js` méri). A B szint kerete
  (300–1 200) változatlan.
- **Zömök arányok:** a legvékonyabb elem a tárgy magasságának legalább 4%-a.
- **Sziluett-próba:** 64 képponton, egy színnel kitöltve is felismerhető legyen.
- **A részlet megépített geometria:** deszka, fogantyú, kerék külön elem. Ráfestett minta nincs.

![Fa, fenyő és szikla tömören és hálóban](jatek-iranyelvek/halo.webp)
*Három tárgy és a hálója: kevés, nagy, egyforma léptékű lap.*

![A minta-jelenet tömören és hálóban, és az alaplap](jatek-iranyelvek/jelenet-halo.webp)
*A minta-jelenet belefér a keretbe. Jobbra az alaplap, amire a csempe épül (4. pont).*

## 4. Csempe

- Egy főszereplő, két kísérő, legfeljebb három apróság. Ami ennél több, külön csempére kerül.
- Szórás: legfeljebb öt fűcsomó, kavics, gomba vagy virág. Ezek nem számítanak tárgynak.
- A felület legalább fele szabad. A fű két közeli zöldből áll, néhány nagy, lapos foltban. Háromszögekre tört, zajos fű nincs.
- A legmagasabb tárgy hátul áll, a főszereplő a középponttól kicsit előrébb.
- Az alaplap vastag, letört élű hatszög, alatta két földréteg és a lógó szikla: néhány nagy lapú, lefelé keskenyedő tömb.

![A csempe receptje felülről: 1 főszereplő, 2 kísérő, 3 apróság; ellenpélda nyolc tárggyal; és egy megépített csempe](jatek-iranyelvek/csempe-recept.webp)
*Balra a recept, középen az, amit kerülünk, jobbra egy megépített csempe.*

![Erdő-csempe: főszereplő a fa, kísérő a fenyő és a szikla](jatek-iranyelvek/f-csempe-erdo.webp)
*Erdő-csempe: a főszereplő a fa, a kísérő a fenyő és a szikla.*

## 4a. Szoba és házbelső

A csempe-recept kültérre szól. Egy berendezett szobában szó szerint alkalmazva üres szoba lenne, ezért a szoba **két rétegből** áll
(Kristóf döntése, 2026-12-07). Az elv eldöntött; a számok **javaslatok**, a mintaszeleten mérjük őket.

| Réteg | Mi tartozik bele | Szín | Szabály |
|---|---|---|---|
| **Díszlet** | fal, padló, ajtó, ablak, beépített bútor (pult, szekrény, ágy, asztal) | nyugodt alap: krém, kő, fa, zsálya, a saját tónusaikkal; **méz nincs rajta** | ez adja a kép kb. 60%-át; szobánként legfeljebb 3 színcsalád; nagy, sima lapok |
| **Játéktárgy** | ami kapcsolható vagy amivel a játékos dolgozik (hűtő, radiátor, csap) | tárgyszín (a 30%) | az állapota a tárgyon látszik (7. pont: `on`, szint, szín) |
| **Kiemelés** | amire épp figyelni kell (a küldetés tárgya vagy a legközelebbi jelölő) | méz (a 10%) | **egy szobában egyszerre egy** |
| **Apróság** | bögre, cserepes virág, kép, könyv: nem kapcsolható | a paletta színei | szobánként legfeljebb 3 |

- **Az anyagot a forma adja itt is:** a csempe és a parketta egyenként lerakott, nagy lapú blokk, fugával, két közeli tónusban.
  Ráfestett minta és fotós textúra nincs. (A régi „tapintható” blokk-szabály marad, F tónusokkal.)
- **Elemszám a 3. pont szerint:** bútor és nagy gép 4–10 elem, apróság 1–3. A háromszög-keret tárgyanként 8–2 000, nézetenként
  legfeljebb 100 rajzolási hívás és 150 000 háromszög (10. pont).
- **Hosszú díszletfelület modulokból:** a csempefal és a pultsor darabja legfeljebb kb. 2 egység (kb. 1 m) széles (mérve: 2,1 széles csempefal 892 háromszög, 20 lap); a hosszabb
  falat a játék több darabból rakja össze. Így minden darab a tárgyankénti elem- és háromszög-keretben marad (Kristóf, 2026-12-07).
- **Teli polcfal (kamra, éléskamra-fal):** a sok áru egy díszlet-tömbnek számít, nem apróságnak, így a „legfeljebb 3 apróság” szabály
  rá nem vonatkozik. Modulokból áll (legfeljebb kb. 2 egység), a színei a paletta tompított tónusai, méz nincs rajta, és a játéktárgyaknak
  szabad helyet hagy a deszkán (Kristóf, 2026-12-08: a kamra a konyhával összenyílik, helyén teli polcfal).
- **Tónus-lépcső (a tárgy elváljon a hátterétől):** a bútor és a nagy gép világossága legalább **15 L\*** egységgel térjen el
  a padlótól és a mögötte lévő faltól (CIE L\*, 0–100, a játékban mért képen). Krém bútor krém padlón összeolvad: ilyenkor a padló
  középtónusú fa vagy kő lesz, a fal marad a legvilágosabb, a szőnyeg legalább 10 egységgel eltér a rajta álló bútortól.
  A padlón álló bútor alatt talpárnyék van, de **felső korláttal** (legfeljebb 0,6 fedés), a lábas bútor (asztal, szék) alatt halványabban: a nagy, sötét folt tócsának hat. Körvonal nem kell hozzá (Mozgókönyv r23). Mérve az Otthon nappaliján: kanapé–padló 1 → 13,
  TV-szekrény–padló 2 → 14, fotel–padló 6 → 18 (Kristóf, 2026-12-08: „nehezen válnak el egymástól a tárgyak” → sötétebb padló és szőnyeg, erősebb talpárnyék).
- **Járhatóság:** a nagy bútor falhoz áll, nem a járás közepére; ajtó előtt és a jelölő előtt szabad hely marad.
- **Évszak és napszak:** a ház F palettája ugyanúgy hangolható (`withSeason`). Az éjszaka, a hőkamera és a tél nézet szabálya
  **nyitott**: a mintaszelet után döntünk róla.

## 5. Fény és kamera

- **Nap:** erős, meleg fehér, a kamera bal oldaláról, alacsonyabbról. Ettől hosszú a vetett árnyék.
- **Visszfény:** hűvös, lilás. Az árnyékos lap is színes marad.
- **Egy fénybeállítás van:** `F_STYLE.lights(THREE, scene, …)`. Minden jelenet ezt használja.
- **Kamera:** izometrikus, 41° elfordítva, 34° magasról; állóképen mindig ugyanaz.
- **Háttér:** egyszínű, a jelenet színeihez illő (krém, zsálya, sötét olíva). A háttér soha nem erősebb a jelenetnél.
- **Bejárható játékban** (ahol a játékos sétál, pl. a házban) a séta kamerája a játéké, és marad (Kristóf döntése, 2026-12-07).
  A fény ott is egyetlen `F_STYLE.lights` az egész világra. **Belül nincs külön lámpafény:** a bekapcsolt lámpát a tárgy maga
  mutatja (világító bura, színes jelzőfény). Ha a szoba így túl sötét, a közös fénybeállítás derítését emeljük, nem teszünk
  mellé pontfényt (javaslat, a mintaszeleten mérjük). A felülnézet (makett) és minden állókép az izometrikus kamerával készül.

![Fény és kamera felülről és oldalról, mellette az eredmény](jatek-iranyelvek/feny-kamera.webp)
*A számok a kódból: a nap a kamerától 75°-kal balra, 43° magasan áll (`F_STYLE`, `LIGHT`); a kamera 41° elfordítva, 34° magasról néz.*

## 6. Mit hova

| Elem | Mire való | Szabály |
|---|---|---|
| Szín | hangulat és anyag | A fenti paletta. A méz csak kiemelés. |
| Forma | felismerhetőség | Alapformák. A hatszög a beeco jele: csempe, tábla, jelvény. |
| Piktogram | helyek és kategóriák | A közös készletből. 3D tárgyra csak a hatszög-jel kerül. |
| Matrica | méh, cím, szám, jutalom | 2D, a 3D jelenet fölött. |
| Játék-UI | gomb, kártya, pontszám | Mindig 2D-ben a jelenet fölött, a B · Lapolt bőrben (9. pont). |
| Méh | házigazda | Csak a meglévő képekből, 2D matricaként. 3D méh nincs; a méhet nem rajzoljuk újra, mérges méh nincs. |
| Állapot | telítettség, szomjasság, fogyó készlet | A tárgyon látszik: szint, szín vagy forma mutatja (7. pont). |

![Egy játékképernyő betűkkel jelölve: mi melyik rétegbe tartozik](jatek-iranyelvek/mit-hova.webp)
*Egy képernyőn: mi 3D, mi 2D matrica, és mi a kezelőfelület. A kép minta, a számok rajta mintaadatok.*

### Go / No-go

![Négy fa: gyűrt gömb és sima gombóc (NO-GO), ágas fa és kúpokból rakott fenyő (GO)](jatek-iranyelvek/go-nogo-forma.webp)

| GO | NO-GO |
|---|---|
| Nagy, szabályos lapok; rögzített oldalszám. | Véletlenül gyűrt felület, apró, zajos lapok. |
| Ágas fa nagy lombtömbökkel; fenyő egymásra tett kúpokból. | Egyetlen gombóc lombkorona; sok apró levélcsomó. |
| Méz és olíva, jelenetenként négy-öt színcsalád. | Fakó, kimosott szín; sáros, szürkés árnyék. |
| Erős, meleg nap, hosszú, lilás árnyék; ugyanaz a fény mindenhol. | Háromszögekre tört, zajos fű. |
| Megépített részlet: deszka, fogantyú, kerék. | Sima, fényes „gyurma” felület. |
| Egy főszereplő csempénként, legfeljebb öt apróság szórásnak. | Hat-nyolc tárgy egy csempén. |
| Az állapot a tárgyon látszik; a méh lehet huncut. | Fotós textúra és tusvonal a 3D-n; új, átrajzolt vagy mérges méh. |
| A méh, a cím és a szám 2D matrica a 3D fölött. | Csupasz felirat a 3D jelenet fölött. |

## 7. Állapot a tárgyon

Az állapot a tárgyon látszik, nem külön sávon. Szám csak mellé kerül, matricán. Csak a paletta színeiből; új szín nincs hozzá.

- **Kuka:** szintcsík az elején. A tele kuka fedele nem csukódik le, és ami nem fér bele, mellé kerül
  (`F_MODELS.bin(K, { fill:0…1 })`).
- **Fa:** szomjasan kevesebb, kisebb, sárguló lomb, világos, száraz föld, lehullott levelek. Rendben: teljes lomb.
  Jól van: nagyobb lomb, termés, virág, sötét, nedves föld (`F_MODELS.tree(K, { mood:0…2 })`).
- **Kapcsolható gép:** `{ on:true }` a tárgyon mutatja, hogy megy (jelzőfény, kijelző).

![Kuka: üres, félig, tele](jatek-iranyelvek/allapot-kuka.webp)
*Kuka: üres, félig, tele.*

![Fa: szomjas, rendben, jól van](jatek-iranyelvek/allapot-fa.webp)
*Fa: szomjas, rendben, jól van.*

![Hősugárzó, asztali gép és elosztó kikapcsolva és bekapcsolva](jatek-iranyelvek/allapot-gep.webp)
*Kapcsolható gépek: a bekapcsolt állapotot a tárgy mutatja.*

## 8. Mozgás 3D-ben

Eldöntve 2026-12-07. A kód a készletben van: **`F_MOTION`** (`web/js/3d/f-motion.js`, javaslat 47), a számok az `F_MOTION.RULES`-ban.
**Játékban és telefonon még nem próbáltuk ki**; a számok kiindulópontok. Próbáld ki: `web/mozgas.html`. A 3D, a felület (2D) és a
hang közös táblázata: `docs/mozgas.md`.

| Helyzet | Szabály | Kiinduló érték |
|---|---|---|
| Koppintás | A tárgy válaszol, és a mozdulat jelent valamit: **pattan** = „értettem” (`mo.tap`), **billen** = „ez nem ide való” (`mo.tilt`), **ugrik** = siker (`mo.hop`). | pattan: legfeljebb 16% összenyomódás, 8% szélesedés · billen: kb. 11° kilengés · ugrik: 0,42 s a levegőben, érkezéskor 10% |
| Állapotváltás (megtelik, kinyílik) | **Rugósan** vált, kis túllendüléssel (`mo.to`). Léptetett váltás 3D-ben nincs. | 0,5 s lépésenként, kb. 7% túllendülés |
| Új tárgy megjelenése | **A növény kinő** (`mo.grow`), **a letett tárgy lehuppan** (`mo.drop`). Darabonként csak nagy pillanatnál épül fel valami. | kinő: 0,5 s · lehuppan: 0,32 s esés, érkezéskor 14% |
| Nyugalom | **Csak a főszereplő lélegzik** (`mo.breathe`), a többi tárgy áll. | a lombtömbök 4%-ot nőnek és húzódnak vissza, kb. 3,2 s-onként |

![A négy mozgásszabály rajzon: koppintás, állapotváltás, megjelenés, nyugalom](jatek-iranyelvek/mozgas.webp)
*Vázlat, nem képkocka a játékból. Élőben: `web/mozgas.html` (a készletben) és a Mozgókönyv „Irányelvek” füle.*

- A táblázat számai a képlet **beállításai** (`F_MOTION.RULES`). A rugó csillapítása miatt a szemmel látható csúcs kisebb:
  pattanásnál kb. 9,5% összenyomódás, billenésnél kb. 7°, az ugrás érkezésekor kb. 5%, lehuppanáskor kb. 8% (a `tests/check-motion.js` méri).
- Egy tárgyon egyszerre egy mozdulat fut; ha a játék áthelyezi a tárgyat, `mo.rest(obj)`; jelenet lebontásakor `mo.clear()`.
- A lapok nem gyűrődnek: az egész tárgy nyúlik.
- **Csökkentett mozgásnál minden áll**, a nyugalmi helyzet az alaphelyzet, és az állapot így is látszik a tárgyon.
- Végtelen hurok csak a főszereplőn. Minden más egyszer játszik le, és megáll.
- A méh lehet huncut: ha hibázol, körberepül, aztán a jó megoldáshoz száll.
- A tárgy a mozdulat végén pontosan az alaphelyzetébe tér vissza; a futtató (`mo.update(dt)`) megmondja, kell-e még rajzolni.
- Nincs benne: a méh mozgása (2D matrica, a `DS.motion` szerint) és a kamera. A hang és a rezgés párosítása a `docs/mozgas.md`
  táblázatában van, javaslatként.

## 9. Játékfelület a 3D játékokhoz

Az elrendezés és a bőr eldöntve 2026-12-07. A bőr a **B · Lapolt**: letört sarkok, hatszög a piktogram mögött.
**Ami koppintható** (Menü, fő gomb, a menü kis gombjai), vastag olíva körvonalat kap; **ami nem** (pont és idő, buborék,
visszajelzés, panel), vékonyat és halványat. A közös váz és a Lapolt formái a készletben vannak: **`DS.hud`** (`web/js/ds-hud.js`,
`web/css/ds-hud.css`, javaslat 46). Próbáld ki: `web/jatekfelulet.html` (mind a hat állapot, fektetett telefonon a „Teljes képernyő”
gombbal). Az alábbi képek a Mozgókönyv mintái, a számok rajtuk mintaadatok. (A korábbi A · Matrica választást Kristóf ugyanaznap felülírta.)

![A játékfelület kiosztása számokkal jelölve](jatek-iranyelvek/felulet-kiosztas.webp)

| Hely | Mi van ott |
|---|---|
| bal fent | Menü gomb |
| jobb fent | pont és idő, külön pasztillában |
| bal lent | a méh, buborékkal |
| jobb lent | a fő gomb |
| fent középen | visszajelzés |
| közép | a jelenet, szabadon |

A tíz szabály:

1. **Fent az állapot, lent a kéz.** Jobb fent a pont és az idő. Lent, a hüvelykujjnál a fő gomb. Középen a jelenet szabad.
2. **Egy Menü gomb, bal fent.** Szünet, hang, súgó, kilépés mind benne van. A nyitott menü megállítja a játékot; külön szünet gomb nincs.
3. **A szám pasztillában él** (`ds-chip`), piktogrammal. Egy piktogram egy dolgot jelent. A teli sáv mindig a jó irány.
4. **Az állapot a tárgyon látszik, az idő is:** a nap lemegy, a fény melegszik. Fentre csak a pont és az idő száma kerül.
5. **Szöveg csak lapkán.** A 3D fölé világos lapka kerül; csupasz felirat nincs. A legkisebb betű 12 képpont.
6. **Egy képernyő, egy mondat.** Ezt a méh mondja bal lent, buborékban. A visszajelzés legfeljebb három szó.
7. **Egy fő gomb képernyőnként.** Legalább 44 képpont, nagy érintőkijelzőn 52. Minden húzásnak van gombos párja.
   Ami koppintható, vastag olíva körvonalat kap; ami nem, vékonyat és halványat.
8. **A visszajelzés csomag:** hang, rezgés, méh, ikon és szín együtt. Hibánál „Majdnem!”: nincs piros, nincs mérges méh, és nem lép tovább magától.
9. **Elején és végén panel, fektetve két oszlopban.** Bevezető egyszer: a cél egy mondatban, legfeljebb három szabály. Kör vége: méh, csillag, egy mondat, legfeljebb három szám, egy nagy gomb, és hogy mit tanultál.
10. **Minden a kivágáson belül.** A legkeskenyebb próbaképernyő 375 képpont. A 3D játék telefonon fektetve fut.

![A hat állapot: bevezető, játék közben, jó válasz, Majdnem!, Menü, kör vége](jatek-iranyelvek/felulet-allapotok.webp)
*A hat állapot fektetett telefonon (812 × 375 képpont), a B · Lapolt bőrrel.*

Miből épül (a méretek a készlet mai elemeiből jönnek; a 3D játékokban a `ds-ghud-` elemek adják a Lapolt formát):

| Elem | 2D játékban (marad) | 3D játékban (Lapolt) | Méret |
|---|---|---|---|
| Menü gomb | `ds-btn-sm` piktogrammal (36 képpont magas) | `ds-cut is-tap ds-ghud-sm` | 44 képpont |
| Pont, idő | `ds-chip` | `ds-cut ds-ghud-chip` | 20 képpontos szám, 22 képpontos piktogram |
| Fő gomb | `ds-btn` | `ds-cut is-tap ds-ghud-btn` | 50 képpont |
| Méh és buborék | `ds-say`, `ds-bubble` | `ds-ghud-bee`, `ds-cut ds-ghud-bubble` | 64 képpontos méh, 14 képpontos szöveg |
| Visszajelzés | `ds-feedback`, jó és „próbáld újra” változat | `ds-cut ds-ghud-fb` (+ `is-retry`) | 24 képpontos felirat |
| Bevezető, Menü, Kör vége | `ds-panel`, eredmény-minta | `ds-cut ds-ghud-panel` | legfeljebb 343 képpont magas |

A játék nem a jelölést írja, hanem a vázat hívja: `DS.hud.mount(host, { … })`, majd `hud.score()`, `hud.time()`, `hud.say()`,
`hud.good()`, `hud.retry()`, `hud.intro()`, `hud.end()`. A részletek és a szélső esetek: `docs/javaslatok/46-jatekfelulet-3d.md`.

- **Ami új a készletben (javaslat 46):** a sarkok kiosztása mint közös váz, a lemenő nap mint időjelző (`ds-ghud-sky`), a
  fektetett, kétoszlopos panel, a 44 képpontos kis gomb, és a Lapolt bőr formái: a letört sarok (`ds-cut`), a hatszög a
  piktogram mögött (`ds-ghud-hex`) és a vékony, halvány körvonal (1,5 képpont, 35% olíva a papírszínen; a koppintható elemen
  3 képpont, olíva). Új token nincs. A Lapolt formáit Ágival még egyeztetni kell.
- **Javaslat, nem szabály:** ha van mozgató, a méh fölé kerül; az utolsó öt másodpercben vajszínű az idő pasztillája.
- **Teljesítmény:** a képpontsűrűség felső határa 2; 40 képkocka alatt a minőség automatikusan visszavesz. Hogyan mérd:
  `docs/jatek-meres.md` (9a. pont lent).
- A méretek forrása a készlet és a meglévő játékok kódja (felmérés: 2026-12-05). A fő számokat (44 és 52 képpont,
  12 képpont, 375 képpont, „Majdnem!”, három szó) a kódban ellenőriztük, a többit nem.

### 9b. Ha egy játéknak több kell, mint az öt hely

Kristóf döntése (2026-12-07): a négy sarok mindig a közös váz szerint marad. Ami ezen felül kell, az **közös elemként** kerül a
készletbe, nem a játék saját másolataként, hogy a következő játék is használhassa (javaslat 50).

| Igény | Hova | Példa (Fenntartható otthonom) |
|---|---|---|
| Nézetváltás, katalógus, beállítás | a Menübe, saját sorként | Makett és katalógus, Ökossági szint |
| Több adat egyszerre (grafikon, lista, sorrend) | **alsó lap**: lentről felcsúszó, Lapolt panel; nyitva a játék áll | Mérők, Sorrend, Lista |
| Állandó szám | jobb fent, pasztillában (pont helyett a játék saját száma) | ökossági szint |
| Tipp, útmutatás | bal lent, a méh buborékában | „Koppints egy jelölőre” |
| Helyzetfüggő teendő | jobb lent, a fő gomb | „Kikapcsolom” |

A lapot a **jobb fenti pasztilla** nyitja: ha a játék saját állandó számát mutatja (Otthon: „Hagyományos · 1 028 658 Ft/év”), a pasztilla
koppintható, vastag olíva körvonallal; ugyanezt egy Menü-sor is nyitja. Külön alsó sáv nincs (Kristóf, 2026-12-08).

## 9a. Mérés: megfelel-e az arculatnak, és elég gyors-e

Minden játékot ugyanúgy mérünk, két számmal: **arculat-megfelelés** és **teljesítmény**. A módszer, a keretek és a telefonos
menet: **`docs/jatek-meres.md`** (javaslat 48).

| Hol | Mivel | Mit ad |
|---|---|---|
| Weben, gépen (fejlesztés közben, CI-ben) | `node tools/game-audit.js <játék mappa>` (kell hozzá `meter.config.json`) | arculat: betűméret, érintési méret, kilógás, egy fő gomb, kontraszt, nyers szín; teljesítmény: betöltés, képkockaidő, rajzolási hívás, háromszög |
| Telefonon (a valódi mérce) | a játék címe után `?meter=1` (`DS.meter`; a játékba egyszer be kell kötni a `js/ds-meter.js`-t), előtte egyszer a `web/meres.html` mérőlap | képkocka/s, a lassú képkockák aránya, a telefon alapszintje (1, 7, 19 sziget) |

- A keretek közül **szabály**, ami ebben a lapban és a `docs/3d-vilag.md`-ben már szerepel (12 és 44 képpont, 375 képpont,
  képpontsűrűség legfeljebb 2). A 40 képkocka/s mint bukási határ a „40 alatt visszavesz” szabályból levezetett **javaslat**; a többi
  küszöb is javaslat, amíg telefonon nem mértük. A háromszög-keretet a `tests/check-3d.js` ellenőrzi, a mérő csak kiírja a számot.
- **HIÁNYZIK:** a referencia-telefonok (melyik gyenge és melyik átlagos készüléken mérünk), és az első valódi mérés.
- A mérő nem küld adatot sehova: az eredményt a képernyőn mutatja, és kimásolható.

## 10. Jó gyakorlatok

**three.js jelenet**
- Egy fény vet árnyékot, az árnyékdoboza szorosan a jelenet körül.
- Kevés rajzolási hívás: az azonos anyagú részeket összevonjuk, az ismétlődő tárgy példányosítva megy. Keret nézetenként:
  legfeljebb 100 hívás és 150 000 háromszög.
- Csak akkor rajzolunk, ha változik valami. Álló jelenetnél nem fut a képkocka-hurok.
- Ami lekerül a képről, annak a geometriáját és az anyagát is elengedjük.
- A tiszta fehér kiég a fényben, helyette tört fehér kell.
- A lépték tárgycsoportonként a `docs/3d-vilag.md` szerint; a háztartási gépeknél 1 egység ≈ 0,5 m. A talp y = 0.

**Játéktervezés** (részletek: `docs/jatektervezes.md`)
- 30 másodperc alatt érthető; a játékos az első fél percben már csinál valamit.
- A rendszer tanítson: a játékos belenyúl, és látja, mi változott.
- Mobilos mozdulatok: koppintás, húzás, lerakás. A mérce a 375 képpont széles telefon.
- Szám csak hiteles forrással. Ahol nincs igazolt szám, ott ne legyen szám.

## 11. Így frissíts egy játékot F-re

**Új játék 3D-ben:** `node ~/CLAUDE/beeco-jatek-kit/tools/uj-jatek.js <mappa> "<név>" "<egy mondat>" --3d`. A projekt egy működő
kezdőjátékkal indul („Keresd meg!”): F stílusú sziget, közös váz, mozgás, bekötött mérő. Ezt írd át a saját játékodra
(`docs/javaslatok/49-3d-kezdojatek.md`). A névben ne legyen számjegy.

Egy meglévő játék csak külön döntés után vált stílust. Ha megvan a döntés:

1. Hozd be a közös fájlokat: `node ~/CLAUDE/beeco-jatek-kit/tools/kit-sync.js .` (a `web/js/3d/` mappa része a készletnek).
2. Töltsd be sorban: `art.js`, `model-kit.js`, `3d/f-stilus.js`, `3d/f-modellek.js`, és ha kell, `3d/f-haztartas.js`.
3. A tárgyakat az `F_STYLE.K` készlettel építsd (`F_MODELS.<név>(F_STYLE.K, opts)`); a régi tárgy előnézete F-ben:
   `F_STYLE.reskin(…)`. Új tárgy: `docs/3d-vilag.md` 9. pont.
4. A fényt egyszer állítsd be: `F_STYLE.lights(THREE, scene, …)`. Saját fényt ne tegyél mellé.
5. Csempénként tartsd az 1 + 2 + 3 arányt, és nézd át a Go / No-go listát.
6. Az állapotot a tárgyon mutasd (7. pont); a mozgást a 8. pont szerint az `F_MOTION`-nel add hozzá (`3d/f-motion.js`):
   egy futtató jelenetenként (`F_MOTION.create()`), a rajzoló hurokban `mo.update(dt)`. Csökkentett mozgásnál magától áll.
7. A kezelőfelületet a közös vázzal építsd: `css/ds-hud.css`, `js/ds-hud.js`, majd `DS.hud.mount(host, { … })` (9. pont).
   Saját másolatot ne építs; ha valami hiányzik a vázból, javaslatlap kell.
8. Ellenőrzés: `node tests/check-3d.js`, `node tools/game-audit.js .` (arculat és teljesítmény, 9a. pont), képernyőképek
   375 képpont szélesen és fektetve, és mérés valódi telefonon (`?meter=1`).

Nézd meg élőben: `web/modellek.html` („Stílus” váltó, F minta-jelenet).

### 11a. Nagy, élő játék átállítása (menetrend)

Kristóf döntései (2026-12-07), először a Fenntartható otthonomnál. A lépések a `beeco-jatektervezes` kapuit követik.

1. **Kapcsoló mögött épül:** az új stílus a `?stilus=f` címen látszik. Élesben a régi marad, amíg az egész játék át nem állt,
   és Kristóf ki nem mondja, hogy mehet. Vegyes stílusú élő játék nincs.
2. **Előbb a szabály, aztán az építés.** Ha egy helyzetre nincs szabály (pl. szoba, belső fény), előbb egy rövid szabály kerül
   ide, javaslatként, és Kristóf jóváhagyja.
3. **Mintaszelet:** először egyetlen hely (egy szoba vagy egy kertrész) épül meg kész minőségben, a közös felülettel, a
   mozgással és a méréssel. Ez a vertical slice kapuja: Kristóf `TOVÁBB` / `FORDULAT` / `ELENGEDJÜK` ítélete nélkül nincs folytatás.
4. **Helyenként haladunk.** Minden helynél: régi és új képpár ugyanabból a nézőpontból, mérés (`game-audit`, háromszög,
   rajzolási hívás), majd Kristóf jóváhagyása. A döntés a játék döntésnaplójába kerül.
5. **Ami hiányzik a készletből, a készletbe kerül:** új F tárgy a `3d/f-*.js` fájlokba (nem a játékba), új felületi elem
   javaslatlappal. A játék csak hívja őket.
6. **A régi őr cseréje:** a játék saját arculat-őre (az Otthonban a `check-okoshaz-arculat.js` a Mozgókönyv régi, pasztell
   szabályaival) átáll a készlet ellenőrzéseire (`check-3d`, `game-audit`). A régi őr a régi stílust védi, amíg az él.
7. **Kidolgozottság:** a játék A/B/C szintezője (ha van) a 3. pont elemszámaihoz igazodik: apróság 1–3, közepes 4–10,
   nagy 10–25 elem.
8. **Élesítés egyben**, a teljes ellenőrzés után (8. lépés fent), Kristóf kifejezett engedélyével.

![A modell-galéria az F minta-jelenettel és a Stílus váltóval](jatek-iranyelvek/galeria.webp)

**A képek forrása:** a tárgyak és a háló a készlet galériájából készült képernyőképek (`web/modellek.html`, F stílus); a
játékfelület, az állapot- és az évszak-képek a Mozgókönyv mintái; a paletta, az oldalszám, a csempe, a fény és a mozgás
ábrája ehhez a laphoz rajzolt vázlat a kód számaiból. Ha a kód változik, a képet is frissíteni kell.

## 12. Ami még nyitott

- **Ágira vár:** a formák jóváhagyása (fa, szintcsík, hervadt lomb), és a tizenkét közös design-alapkő (2D és 3D együtt;
  a Mozgókönyvben van, jóváhagyás után kerül ide).
- **Javaslat állapotban (2026-12-07):** a játékfelület váza és a Lapolt formái (46), a mozgáskészlet (47), a mérés (48).
  Kód van, de valódi játékban egyik sem futott még.
- **Mérés:** valódi telefonon még nem futott; a referencia-telefonok és a javasolt keretek jóváhagyása hiányzik.
- **Nyitott kérdés:** a 2D játékok maradnak-e a lekerekített formánál (most igen, a `ds-` elemek változatlanok).
- **Otthon-átállás:** a mintaszelet (konyha) és a nappali TOVÁBB, 2026-12-08; a kert, az épületek és az utca TOVÁBB, 2026-12-09; a két szomszédtelek (közösségi kert, csomagolásmentes bolt), az MME-hű odúk/etetők a fürdő, a 45°-os tető, a feleakkora előkert, a padlás és a pince, majd a teli padlás és pince (szelektív sarokkal) TOVÁBB, 2026-12-10; az alsó lap és a pasztilla (50) a játékban él. A szoba-recept számai (4a.) és a belső derítés (5.) a konyhán jóváhagyott képpel, a többi helyen helyenként mérjük; az éjszaka-,
  hőkamera- és tél-nézet szabálya nincs meg.
- **Rendrakás:** a mai játékokban kétféle végpanel, értesítő és „nagyobb betűk” kapcsoló él, és több stíluslapon van
  12 képpontnál kisebb betű. Külön feladat, csak kérésre.

## 13. Döntésnapló

| Dátum | Döntés (Kristóf) |
|---|---|
| 2026-12-01 | A low poly marad, de rendezetten: nagy, szabályos lapok, ágas fa, telített szín, erős fény (F változat). |
| 2026-12-05 | F finomítva: fű két közeli zöldben, a csempe alatt marad a szikla, nagy lombtömbök; 1 főszereplő, 2 kísérő, 3 apróság. Méz és olíva az alap mindenhez; Ősz és Tél ebből áthangolva. Elsőnek az „állapot a tárgyon” szabály. A méh lehet huncut, mérges méh nincs. |
| 2026-12-07 | Játékfelület: pont és idő jobb fent; a Menü állítja meg a játékot; az időt a jelenet is mutatja; a méh bal lent, buborékkal. |
| 2026-12-07 | A bőr a B · Lapolt (felülírja az aznapi A · Matrica választást); ami nem koppintható, vékony, halvány körvonalat kap. |
| 2026-12-07 | Mozgás: pattan, billen, ugrik jelentéssel; rugós állapotváltás; a növény kinő, a tárgy lehuppan; csak a főszereplő lélegzik. |
| 2026-12-07 | A játékok arculatának a gazdája ez a tároló. |
| 2026-12-07 | Kód kell a játékfelülethez és a mozgáshoz, hogy egységes legyen; mérési módszer telefonra és webre, hogy minden játék arculat-megfelelése és teljesítménye mérve legyen. Ági később hagyja jóvá. |
| 2026-12-07 | Elsőnek a Fenntartható otthonom áll át F-re, egy mintaszelettel kezdve; előbb a szabály, aztán az építés. |
| 2026-12-07 | Szoba: két réteg (nyugodt díszlet, színes játéktárgy, szobánként egy méz-kiemelés). Bejárható játékban a séta marad, egy F fénnyel, belső lámpafény nélkül. |
| 2026-12-07 | A közös váz négy sarka marad; a játék többlete (alsó lap, saját menüsor) közös elemként kerül a készletbe. Az átállás kapcsoló mögött épül, és egyben megy élesre. |
| 2026-12-07 | A szabályokat (4a., 5., 9b., 11a.) elfogadta. Mintaszelet: a konyha. A bejárható játék is csak fektetve fut telefonon (nincs kivétel a 10. szabály alól). |
| 2026-12-07 | Az F hűtő (`F_MODELS.fridge`, `3d/f-konyha.js`) a nagy háztartási gépek mintája: TOVÁBB. Az Otthonban zöld. Nyitható gépnél a belső rész külön számít az elemszámban. |
| 2026-12-07 | A konyha 15 F-tárgya (`3d/f-konyha*.js`): TOVÁBB. Csempefal és pultsor modulokból (4a.); az asztal és a szék a játék mostani méretével marad, a beépítéskor a jelenetben nézzük újra. |
| 2026-12-08 | Az Otthonban a kamra összenyílik a konyhával (csak az F változatban, amíg a váltásról nincs döntés); a helyén teli polcfal kajával és konyhai eszközökkel (`F_MODELS.shelfWall`). |
| 2026-12-08 | Az alsó lapot a jobb fenti, koppintható pasztilla nyitja (és egy Menü-sor); a négy sarok marad, külön alsó sáv nincs (9b.). |
| 2026-12-08 | Az Otthon F mintaszelete (konyha + kamra, közös játékfelület: Menü, pasztilla, alsó lap, méh-tipp): **TOVÁBB** (vertical slice kapu, 11a. 3.). Gépi mérés: az F 3–4%-kal könnyebb a réginél, de a ház mindkét stílusban túllépi a 10. pont keretét (külön gyártási feladat). Az élmény NEM ÉRTÉKELT: telefonos mérés és külső kipróbálók az élesítés előtt. Jelentés: a játék `docs/okoshaz-f-mintaszelet.md`. |
| 2026-12-08 | Következő hely: a nappali. A 12 F-tárgy (`3d/f-nappali-*.js`) elkészült; színpár „B”: zsálya kanapé, krém fotel (F_MODELS.SOFA_SAGE, CHAIR_CREAM) – a díszlet nyugodt, a TV, a termosztát és a villanyóra válik ki. |
| 2026-12-08 | Az Otthon F nappalija a játékban (`?stilus=f`): **TOVÁBB** (képpár + gépi mérés, 11a. 4.). Az F itt is kb. 4%-kal könnyebb; a nappali fala krém, padlója világos (a barna parketta ütközött a zsálya kanapéval). |
| 2026-12-08 | Tónus-lépcső (4a.): a bútor ≥ 15 L\*-gal váljon el a padlótól és a faltól; a nappali padlója középtónusú tölgy (`#988265`), a szőnyeg mélyebb zsálya, az F szobákban erősebb talpárnyék. A számot minden helynél mérjük. |
| 2026-12-09 | Az Otthon F kertje (hátsó kert + előkert, `?stilus=f`): **TOVÁBB** (képpár négy nézetből, mobil, évszakok; 11a. 4.). 46 új kerti F-tárgy (`3d/f-kert-*.js`, katalógus: `3d/katalogus-f-kert.js`): gyümölcs- és árnyékfák évszakkal, sövény, rét, ágyás, tó, itató, rovarhotel, madarak, kerti bútor, fatároló, burkolat, lefolyó. Kint a tónus-lépcső fordított: a fű a világos alap (mért L\* ≈ 80), a tárgyak ≥ 15-tel sötétebbek (56–64). A levendula lila színe a palettán kívül van (JAVASLAT). |
| 2026-12-09 | Az Otthon F épületei (`?stilus=f`): **TOVÁBB** (képpár, egy finomító kör után). Hat új F-tárgy (`3d/f-epulet.js`, `f-epulet2.js`, katalógus: `3d/katalogus-f-epulet.js`): szomszéd ház (nyereg/konty, zsalugáterrel), panelház, beálló, kémény, napelem-mező, homlokzat-folt (repedt: nedvességsáv a fal alján, szigetelt: sima). A saját ház fala krém (L\* 92), a teteje terrakotta (43), a lábazata kő (67). A ház felé néző szomszédfal vakfal (lefolyócső, szellőzőrács). |
| 2026-12-09 | Az Otthon F utcája (`?stilus=f`): **TOVÁBB**. Hét új F-tárgy (`3d/f-utca.js`, `f-utca2.js`, katalógus: `3d/katalogus-f-utca.js`): autó (szedán/ferdehátú, a karosszéria ≥ 15 L\*-gal elválik az úttól), utcai fa évszakkal, lámpaoszlop (be/ki), villanyoszlop, léckerítés (≤ 20 m darabokban), kapupillér, járdaszegély; `F_MODELS.streetTones`: út L\* 38, járda 61, felfestés 96. A játékban F-es füstteszt is van (`tools/smoke-f.js`): a régi stílus tesztjei az F ágat nem fedik le. |
| 2026-12-10 | Az Otthon F szomszédtelkei (`?stilus=f`): **TOVÁBB**. Új F-családok: `3d/f-kozkert.js`, `f-kozkert2.js` (permakultúrás közösségi kert: kulcslyukas és mandalaágy, dombágyás, fűszerspirál, övárok, tó, komposzt, gilisztakomposztáló, szerszámkamra, közös asztal, hirdetőtábla; katalógus `katalogus-f-kozkert.js`), `f-bolt.js`, `f-bolt2.js` (utcafronti csomagolásmentes bolt: héj, silósor, mérleg, üvegpolc, utántöltő, ládák, visszaváltós rekesz, `packagedGoods` a hagyományos fokozathoz; katalógus `katalogus-f-bolt.js`), `f-madar.js`, `f-madar2.js` (MME-odútípusok A–D a hiteles méretekkel, etetők, itató; katalógus `katalogus-f-madar.js`). Valódi bolt neve, logója nincs a modellekben. Ismert adósság: a közkert és a bolt modelljei 1 egység = 1 m léptékűek (a játék ×2-vel teszi be), a többi F-modell játéklépték; később egységesítendő. |
| 2026-12-10 | Az Otthon F fürdője (`?stilus=f`): **TOVÁBB**. Új F-tárgyak: `3d/f-furdo-butor.js`, `f-furdo-diszlet.js`, `f-furdo-gepek.js` (kád vízszinttel, zuhanyzó, WC régi/kétgombos tartállyal, mosdópult csappal, tükör, törölközőtartó, szennyeskosár, fali polc, nedves törlőkendős doboz, penészfolt; katalógus a `katalogus.js` F háztartás csoportjában). Színpár: `F_MODELS.BATH_A` (zsálya csempe) – a játékban a csempe a tónus-lépcső miatt mélyebb, szürkés zsálya (`#78846A`), a padló kő (`#6E695E`). |
| 2026-12-08 | Otthon konyha: sötétebb kőpadló (asztal–padló 1 → 18 L\*); a talpárnyéknak felső korlátja van, az asztal és a szék alatt halványabb (Kristóf). |
| 2026-12-10 | Az Otthon F padlása és pincéje (`?stilus=f`): **TOVÁBB**. A sátortető F alatt 45° (Kristóf: itthon ilyenek a házak; a napelem erre kerül), a kontyolt szomszéd ház is (`neighbourHouse` új `pitch` opciója: a fal marad, a gerinc a lejtésből jön). Új F-családok: `3d/f-padlas.js`, `f-padlas2.js`, `f-padlas3.js` (szarufa-váz, födémszigetelés, feljáró, tetőablak, inverter, dobozok, bőrönd, karácsonyi doboz, ruhaállvány, polc, szánkó, játékláda, szekrény, égő, lomkupac; katalógus `katalogus-f-padlas.js`), `f-pince.js`, `f-pince2.js`, `f-pince3.js` (kazánház, mosókonyha, tároló; katalógus `katalogus-f-pince.js`). Mind játéklépték (1 egység ≈ 0,5 m). Nyitott: a padláson a szekrény–padló tónuslépcső kb. 2 L\* (cél 15). |
| 2026-12-10 | Teli padlás és pince az Otthon F-ben: **TOVÁBB**. Új F-modellek, mind játéklépték (1 egység ≈ 0,5 m): `3d/f-padlas4.js`, `f-padlas5.js`, `f-padlas6.js` (15 padlási holmi: szőnyeg, képkeretek, kiságy, etetőszék, hintaló, kerékpár `wall` opcióval, síléc, kempingholmi, varrógép, könyv-/lemezláda, doboztévé, letakart bútor, szabóbaba, babakocsi; katalógus `katalogus-f-padlas.js`), `f-pince4.js`, `f-pince5.js` (barkácspad, szerszámfal, létra, kerti szerszámok, gumitorony, festékesdobozok, borospolc, hordó, demizson, szódásrekesz, befőttes polc; `katalogus-f-pince.js`), `f-pince6.js`, `f-pince7.js` (szelektív sarok `sorted` kapcsolóval – a kukaszínek a Szelektálj! `GAME_DATA.bins` színei; falióra, biztosítéktábla, poroltó, lefolyó, vödör + felmosó, vasalódeszka; új katalógus `katalogus-f-pince2.js`). Tanulság: a fali tárgy origója a talp közepe, ezért a játékban a befoglaló doboz hátlapját kell a falsíkhoz illeszteni; a nem ütköző díszlet `solid:false`, különben a RezsiNav láthatatlan oszlopot csinál belőle. |
| 2026-12-11 | Az Otthon F földszintje (háló, gyerekszoba, előszoba, díszlet): **TOVÁBB**. Új F-családok, mind játéklépték: `3d/f-halo.js`, `f-halo2.js` (franciaágy, éjjeliszekrény, komód, ruhásszekrény; dió), `f-gyerek.js`–`f-gyerek3.js` (gyerekágy, kiságy, polc, íróasztal, forgószék, laptop, játékláda, földgömb; világos tölgy), `f-eloszoba.js` (fogas, cipős szekrény, tükör), `f-lakas-diszlet.js`, `f-lakas-diszlet2.js` (16 díszlet-apróság + strandlabda); katalógus `katalogus-f-halo.js`, `-gyerek.js`, `-lakas-diszlet.js`. **Mozgó tárgy (rig):** `XRig(K,o)` → `{ body, parts:[{ id, model, pivot, kind:'rot'|'slide'|'spin'|'wobble', axis, to, dur }] }`; nyugalomban body + parts = a sima modell (`F_MODELS.assembleRig`); a nagy gépek rigjei: `3d/f-mozgo.js`. **Önteszt:** `node tools/f-onteszt.js [--csoport X] [--terkep <json>] [--md|--json]` – minden tárgyra 100 pontos érték (hatékonyság, szín, forma, önmetszés, illeszkedés, kontraszt, DS), ≥ 90 kész, 75–89 csiszolható, < 75 javítandó, tárgyankénti javaslattal; a teljes katalógus 250 tárgy, átlag 96. JAVASLAT (jóváhagyásra vár): új F-tárgy csak ≥ 90 ponttal kerüljön be. |
| 2026-12-11 | Színhangolás az Otthon F-ben: **„C: teljes hangolás”** (Kristóf). Tanulság a készletnek: az F-paletta és az F-fény már meleg – a játék régi szűrője vagy meleg fedőrétege fölötte „sárga fátylat” ad (a szobák egyszínűvé válnak). F alatt ezért nincs fedőréteg és telítés-szűrő. Közös hangolási szabály a tárgyszínekre (a játékban `okoshaz-f-szin.js`): a telítettség 28 fölött 0,55-szörösen nő tovább, a barnák (45–95°) a 72°-os tölgy felé húzódnak 35%-kal, a hideg szürke telítettsége 40%-ra csökken, a világosság nem változik. Szobánként halványan eltérő falszín (L\* 88–92). JAVASLAT (jóváhagyásra vár): a szabályt a `F_STYLE` palettájába és az F-modellek színeibe kell vinni, hogy minden F-játék ezt kapja. |
| 2026-12-11 | Kiemelés és jutalom az Otthon F-ben: **TOVÁBB** (Kristóf). Tanulságok a készletnek: (1) a játékos figyelmét EGY méz körvonal vezeti (fókuszban lévő, megoldatlan tárgy; lélegzik, csökkentett mozgásnál áll) – rajzi kontúr továbbra sincs; (2) a tárgyra koppintás nyit, de a kezelőelemek elsőbbsége kötelező; (3) választás után a kártya bezárul, és a játékos LÁTJA a következményt (csere, felszálló szám, lepörgő számláló, dicséret az összeggel élő régióban); (4) új közös segéd: `DS.motion.still()` – kevesebb mozgás kérése (a `reduced` nevet a régi modulok már kérdezik, ezért nem azt kapta). |
| 2026-12-11 | Közösségi kert (Otthon F) váza: **TOVÁBB** (Kristóf) – négy zóna egy ösvénnyel, virágsáv a zónahatárokon (a beporzók útja), MME-odúk déli tájolással. Tanulság: a fokozatfüggő tárgyak (élőhely, tó) láthatatlan ütközője ne vessen árnyékot (`arnyek:false`). |
| 2026-12-11 | Pergola (`f-kozkert3.js`): **TOVÁBB** (Kristóf, „dúsabb, tágasabb” kör után). Tanulság: dús lomb a 2000-es F-kereten belül kevesebb, de nagyobb, egymásba érő lapos foltból jön ki, nem sok apróból; a bejárható építménynél az ütköző csak az oszlop. |
| 2026-12-11 | Kerti állatok (`f-kert-allatok.js`): **TOVÁBB** (Kristóf). Tanulság: az állat a játékos döntésére érkezzen (élőhely → madár, sün; tó → béka), ne díszletként álljon; a valós méretű kis állatot a játék 2–3,5×-re nagyítja, hogy látsszon; sok egyforma kis repülő InstancedMesh-ben, egy hívással. |
| 2026-12-11 | A csomagolásmentes bolt berendezése (Otthon F): **TOVÁBB** (Kristóf jóváhagyta a tervet). Új: `3d/f-bolt3.js` (`basketStand`, `jarSwapShelf`, `spiceRack`, `gondola` konyha/fürdő) és `f-bolt4.js` (`householdShelf`, `breadRack`, `dairyFridge`, `sectionBoard`); a `bulkSilos` új `fills` opciót kapott (visszafelé kompatibilis). Tanulság: a játékban a `glass:1` lap a mögötte lévő árut elfedi (a hűtőpult üvegajtója ezért kimaradt, a kis fűszeres üvegcsék telt színes testek), a falra tett egységek hátlapját az oldalak közé kell illeszteni (különben z-harc). |
| 2026-12-11 | Kertészkedő szomszédok (`f-szomszed.js`, Anna és Feri bácsi): **TOVÁBB** (Kristóf). Tanulság: a szereplő 3D-ben is a Mozgókönyv-készletből jön, nem új figura; a 2D-hez hű szem (fehér + fekete pupilla) és a South Park-arány (rövid láb) adja a felismerhetőséget; a rózsaszín (HX.pink) a figurák jóváhagyott színe, a paletta-önteszt ezért vonhat le; a mozgó kar + kellék egy pivot-csoportban, a többi egy háló. |
| 2026-12-11 | F bolt 5 (`f-bolt5.js`: flourBins, liquidShelf, giftShelf, homeIsland; `gift` piktogram a sectionBoardon): **TOVÁBB** (Kristóf). Tanulság: a teljes kínálat 3D-ben formával különböztet (liszt kupac + lapát ≠ tészta csövek ≠ kockacukor), nem felirattal; az új bútor ne kerüljön meglévő játéktárgy-modell mögé – az állapot-modellek helyét is nézni kell (képen, mindkét fokozatban). |
| 2026-12-12 | F bolt 6 (`f-bolt6.js`: `F_MODELS.productPair` – 6 termék öko/szokásos/both, + `F_MODELS.bolt.prod` élethűbb polcrészletek a flourBins, liquidShelf, homeIsland, gondola bath modellben): **TOVÁBB** (Kristóf). Tanulság: „élethű” = valós méret és sziluett (penne-vágás, csatos kengyel, buborékcsomag), nem textúra; a polcmodellek a 2000-es plafon közelében vannak, további részlet csak más elhagyásával; a f-bolt6.js-t mindenhol az f-bolt5.js mellé kell tölteni. |
| 2026-12-12 | F bolt 6 bővítés (`productPair` + kulacs, szalveta, kehely, zsak, szappan; `f-bolt3.js` gondola: textilszalvéták a felső tálcán, 1616 → 1784 △): **TOVÁBB** (Kristóf). Tanulság: a játék tényadata a beeco belső eszközéből jön (Kaptár szerkeszt, játék olvas – build-időben, nyilvános csak olvasható végponton), nem a játékba épített második admin; szám csak ellenőrzött forrásnál látszik, a becslés nem kerül a játékos elé. |
| 2026-12-12 | F bolt 6: `F_MODELS.streetBoard` (járdára kitett, kétoldalas krétás A-tábla, szöveg nélküli piktogram: `pin` alap + a sectionBoard-piktogramok; 440 △), katalógus `f-bolt-utcatabla`: **TOVÁBB** (Kristóf). Tanulság: a koppintható táblán a fókusz-jel a tábla FÖLÖTT üljön (a lap különben eltakarja); a valódi nevek a kártyára kerülnek, a 3D-ben nincs felirat. |
| 2026-12-14 | F bolt: a `picto` segéd (`f-bolt3.js`) új `bolt` kindje – krém krétás villám, 3 lapos síkidom, letört élek, szöveg nélkül; a `sectionBoard` (92 háromszög) és a `streetBoard` (244) is ismeri; katalógus +1 („Villám”). Első használat: az Otthon előszobájában az Energia-menet indítótáblája. Visszafelé kompatibilis, a régi kindek változatlanok. |

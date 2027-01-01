# Visszatérő hibák a 3D játékvilágban – szabály és ellenőrzés

Ezek a hibák a Méhesd két kerületének próbáján jöttek elő (Kristóf, 2026-12-30), és nem egyszeriek: ugyanaz a fajta hiba több helyen is megjelent.
Minden új helyszín, tárgy, küldetés és felületi elem **építése közben** tartsd be őket, és **átadás előtt** ellenőrizd.
A skillek erre a lapra mutatnak: `beeco-jatek` (építés, ellenőrzés), `beeco-jatektervezes` (terv).

Két kérdés minden új darabnál: **„Hol fordul elő ugyanez máshol?”** (javításkor az összes helyet javítsd) és **„Megnéztem nagyban, képen?”**

**Szavak:** *gépi őr* = kis program, amely minden módosítás után magától ellenőrzi a szabályt · *találati terület* = ahová kattintva a játék válaszol ·
*generált fájl* = amit program állít elő egy másik fájlból · *egység* = a 3D-világ mértéke, nagyjából egy méter.
Az „Így ellenőrizd” oszlop azt mondja meg, **mit kell** ellenőrizni; hogy a projektben van-e már rá gépi őr, azt a projekt tesztjei döntik el.

## A. Tér és tárgyak

| # | Szabály | Így ellenőrizd | Ahogy előjött |
|---|---|---|---|
| A1 | **A tárgy a helyén áll.** Kellék nem kerül az úttestre vagy a járda közepére (kivétel: jármű, útburkolati jel, az éppen futó feladat tárgya). Minden tárgy alja a talajlap tetején van, nem süllyed és nem lebeg. A helyet és a magasságot a pálya adatából számold, ne kézzel írd be. | Gépi őr: a tárgy alaprajza nem metszi az úttestet; a tárgy alja és az alatta lévő lap teteje közti különbség −0,02 és 0,03 egység között van (kivétel: gyökeres növény, oszlop, ami falon lóg vagy asztalon áll). **Az őr a pálya minden állapotát nézi**, a küldetések és vásárlások után megjelenő tárgyakkal együtt. | Bringatároló az úttesten; bringa a feljáró betonjában; a járdán lebegő zacskók. A hibás tárgyak többsége csak a küldetés után jelent meg. |
| A2 | **Két tárgy nem lóg egymásba.** A tartó és a tartott tárgy csak ott ér össze, ahol a valóságban is (kampó és felni). A burkolat nem lóg falba vagy gyepre. | Gépi őr: a párba tett tárgyak alakja nem metszi egymást. Képen közelről. | A tároló váza átment a bringák kerekén. |
| A3 | **Kevés ismétlés.** Azonos kellékből 10 egységen belül legfeljebb három; sok egyforma helyett egy összevont elem készüljön. Kivétel, névvel felsorolva: növény, kerítés, lámpa. A gyártott tárgy (bringa, láda, kuka) mindenhol ugyanakkora; a növény mérete változhat. | Gépi őr: darabszám típusonként és sugárban; a gyártott tárgyak méretaránya mindenhol azonos. | Hat tároló és húsz bringa; tizenegy postaláda egy ház előtt; bringa háromféle méretben. |
| A4 | **Az épülethez illő kellék.** Társasházhoz társasházi megoldás (postaláda-fal a bejáratnál), családi házhoz családi. | Terv-átnézés; képen. | Családi házas postaládák a társasház előtt. |
| A5 | **A kellék nem mond ellent a helynek.** Amit egy hely tanít, azt a díszlete sem cáfolhatja. | Helyszínenkénti tiltólista (gépi őr); terv-átnézés. | Csomagok a csomagolásmentes bolt előtt. |
| A6 | **Ami a valóságban összeér, itt is összeér.** Csatorna, ejtőcső és tetőszél; láb és talaj; kampó és tárgy. | Gépi őr: a csatlakozási pontok távolsága tűrésen belül. Képen közelről. | Az ejtőcsövek fél egységre a csatornától, könyök nélkül. |
| A7 | **Kint és bent egy adatból.** A bejárható épület ablakai és ajtói ugyanabból a forrásból jönnek kintre és bentre. Méretet, nyílást, csatlakozási pontot a modell adatából vegyél; kézzel beírt szám csak őrteszttel maradhat. A bevonatnak (szigetelés, burkolat) vastagsága van, és a nyílásokhoz, keretekhez igazodik: nem ráragasztott lap. | Gépi őr: a belső nyílások listája egyezik a külső falakéval. Képen: a nyílást nem takarja el fa, autó, beálló. | Bent ablak, kintről nem látszik; a szigetelés kézzel írt, hibás nyílásméretekkel, vékony lapként a falon. |
| A8 | **Az állapotnak saját képe van.** A szomjas fa nem téli fa, a piszkos nem törött. Az állapotot a tárgy és a környezete (föld, tócsa) együtt mutatja, az előtte és az utána ugyanannak a tárgynak látszik. | Gépi őr: tiltott helyettesítések (például téli modell nyári világban). Képen: előtte–utána pár. | A „szomjas fa” egy kopasz téli fa volt. |
| A9 | **Nagyban megnézve.** Minden új vagy megváltozott modellt közelről, képen meg kell nézni átadás előtt, telefonméretben is. Ami közelről csúnya, az nincs kész. | `tools/jatek-foto.js` közeli kamerával; a kép bekerül az átadóba. | Szigetelt ház, kiszáradt fa, útjelző tábla. |
| A10 | **Semmi nem marad ki némán.** Ha az építő kód egy alkatrészt nem tud megrajzolni (ismeretlen anyag, hiányzó modell), az hiba, nem csendes kihagyás. | Gépi őr: az építés kihagyási naplója üres. | Ablak üvege és függönye figyelmeztetés nélkül maradt ki. |

## B. Kattintás, jelölők, visszajelzés

| # | Szabály | Így ellenőrizd | Ahogy előjött |
|---|---|---|---|
| B1 | **Ami kattinthatónak látszik, az kattintható.** A tárgy maga is indítja a feladatát (ajtó, kilincs, kuka, kanna), akkor is, ha a jelölője éppen rejtve van (például az első percben vagy közelről). | Gépi őr: minden feladat-tárgynak van találati területe. Böngészős próba új játékkal és félkész mentéssel: a tárgy közepére kattintva a saját feladata nyílik (egér és ujj, több távolságból); fal mögötti tárgy és üres talaj nem indít semmit. | A kilincsre, a kukára, a kannára kattintva semmi nem történt. |
| B2 | **Ami a jelölőből látszik, az mind kattintható, minden távolságból;** ami rejtett, az nem. A kattintható terület legalább a teljes rajz, és legalább 44 × 44 képpont. A jelölő a saját tárgya fölött ül, a helye a tárgy adatából jön. Két jelölő közt legalább ujjnyi (44 képpont) hely van. | Gépi őr: a jelölő és a tárgya közti távolság határon belül; a találati sugár nem kisebb a rajzoltnál. Böngészős próba több távolságból. | A jelölő nagyobbik része „süket” volt; a jelölő a levegőben, a tárgy mellett lebegett; két jelölő egymást takarta. |
| B3 | **Válasz a rámutatásra és a koppintásra.** Egérrel rámutatva: név, kiemelés, kéz alakú mutató. Érintésnél ugyanez már lenyomáskor látszik, a feladat elengedéskor indul; nem kell kétszer koppintani. Tab billentyűvel is ugyanez. A kiemelés ideiglenes jelzés, a projektben jóváhagyott formában; állandó rajzolt kontúr nem kerül a tárgyra. Egyszerre egy tárgy kapja, és csak feladatos tárgy. A lassabb vagy kicsit elmozduló kattintás is számít. A felület gombjai is válaszolnak a rámutatásra. | Böngészős próba egérrel, érintéssel és billentyűzettel. | „Nem tudom, mi van”: semmi nem jelezte, mire lehet kattintani. |
| B4 | **Minden válasz ötös csomag:** szín, ikon, hang, rezgés és méh együtt. A `dsFeedback` csak a hangot, a rezgést és a méhet adja; a színt és az ikont a `ds-feedback` elem, 3D-ben a `hud.good()` / `hud.retry()`. A projektben egy közös függvény hívja mindet. A jó és a rossz válasz hangja és képe különbözik. Rossz válasznál gondolkodó méh és „Majdnem!” jár; mérges méh nincs. | Gépi őr: minden válasz-ág a közös visszajelzőt hívja. Képen: jó és rossz válasznál is látszik mind, a méhet nem takarja semmi. | A kvízkártyán a válasz után nem volt se szín, se méh; másutt ugyanaz a hang szólt találatnál és tévedésnél. |

## C. Felület és szöveg

| # | Szabály | Így ellenőrizd | Ahogy előjött |
|---|---|---|---|
| C1 | **Egy fogalom, egy szó.** Ha egy fogalom neve megváltozik, ugyanabban a körben változik az adat, a másik nyelv szótára és a teszt is, a régi szó pedig tiltólistára kerül. | Gépi őr: tiltott szavak a játékos elé kerülő szövegekben. | A számláló már „ökofitying” volt, a mondatok még „rügyet” írtak. |
| C2 | **Egy dologra egy vezérlő.** A fő gombok számáról és helyéről Kristóf dönt; amíg nincs más döntés, a `docs/jatek-iranyelvek.md` kiosztása él (egy Menü gomb, bal fent). A számláló azon az elemen áll, amelyhez tartozik. Új elem előtt nézd meg, mi van már a képernyőn. | Képen, telefonméretben: hány gomb van a sarkokban, és mit nyit. | Két gomb két külön lappal, a számláló egy harmadik helyen. |
| C3 | **A tábla piktogram és rövid felirat.** Piktogram csak a design systemből (`web/js/pics.js`), saját rajz nincs; a betű a játék címbetűje (Lalezar), nem vonásokból rakott vagy rendszerbetű. Gyalogos szemmagasságra méretezd, és csak oda mutasson, ahová el lehet jutni. | Képen, a játékos szemmagasságából. | Vonásokból rajzolt, nagy betűs, piktogram nélküli útjelzők. |
| C4 | **Ami összetartozik, együtt változik.** Tárgy cseréjekor vagy áthelyezésekor a jelölő, az állóhely, a hozzá kötött kártya, feladat és teszt is változik. | Keresés a tárgy nevére az adatban és a tesztekben a csere előtt. | Egy tároló áthelyezése érintett egy kártyát, egy apróságot és egy tesztet is. |

## D. Feladatok és munkamenet

| # | Szabály | Így ellenőrizd | Ahogy előjött |
|---|---|---|---|
| D1 | **A feladat azt csináltatja, amit tanít.** Van benne döntés, és a jó meg a rossz választásnak látható következménye van. Egyetlen gombnyomás nem feladat. Kivétel: a tervben apróságnak jelölt, jóváhagyott, egykoppintásos meglepetés, ahol rontani nem lehet; ez nem taníthat olyat, amihez a rossz választást is látni kell. | Terv-átnézés: „mit dönt el a játékos, és mit lát utána?” Próbajáték. | Kocsibeálló egy koppintással, pedig a rossz burkolat következményét kellett volna látni; létrás küldetés három egyforma lépéssel, történet nélkül. |
| D2 | **Generált fájlt a forrásában javíts.** Ha a pályaadat generált, a javítás helye a forrás és a generátor, különben a következő építés visszaírja a hibát. | A projekt őrtesztje (a generált fájl egyezik a forrásból építettel). | – |
| D3 | **Közös fájl javítása mindenhol számít.** Ha egy fájlt több játék használ, a javítást a másik játékban is ellenőrizd, és a gazdájától kérj hozzá engedélyt. | Keresés: ki tölti még be a fájlt; próba mindkét helyen. | A mintaház külseje az önálló otthon-játékban is megjelenik. |

## Hogyan kerül be a munkába

- **Tervezéskor** (`beeco-jatektervezes`): a D1, az A4, az A5, a C1 és a C2 már a játéktervben eldől. A szótár a tervben él.
- **Építéskor** (`beeco-jatek`): az A és a B szabályok. Új tárgy helyét és magasságát adatból számold, a feladat-tárgy kapjon találati területet.
- **Átadás előtt:** ha a projektben van visszatérő-hiba őr (`tests/check-*-recurring.js`), futtasd. Ha nincs, vagy egy szabályt nem fed le, nézd végig kézzel. Nézd meg képen az új és a megváltozott modelleket (A9), és az átadóban írd le, mit **nem** néztél meg.
- **Ha új fajta hiba jön elő:** vedd fel ide egy sorral (szabály, ellenőrzés, példa), és ahol lehet, írj hozzá gépi őrt. Az őr ismert hibákat listázó alapja csak csökkenhet: aki kijavít egy hibát, törli a sorát.

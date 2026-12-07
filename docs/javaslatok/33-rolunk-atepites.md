# Javaslat 33 – Rólunk oldal átépítése: kérdés-vezérelt szerkezet, egy számforrás, sajtóoldal

*Állapot: **javaslat** · készítette: Claude (Kristóf kérésére) · dátum: 2026-11-12*
*(Jóváhagyás után: **jóváhagyva** – lent a Döntés részben.)*

## 1. Igény
- Hol kell: a beeco.hu `/rolunk` oldala (és vele a `/hatasunk`, `/csapatunk`, `/kapcsolat` kapcsolódó pontjai).
- Kristóf kérése (2026-11-12): perszónák és random látogatók szemével nézzük meg az oldalt, mit érteni és mit nem, és hogyan kell egyszerűsíteni, hogy a látogató könnyen megtalálja, amit keres.
- Mit old meg a látogatónak (egy mondat): az első képernyőn megérti, mi a beeco, és egy kattintással a saját céljához jut (app, céges ajánlat, önkéntesség, sajtó, kérdés, csapat).
- Mit használunk ma helyette: egy hosszú, bemutatkozás-sorrendű oldal (hero, vízió/misszió/küldetés, hat „Mit csinálunk” kártya, három érték, négyéves idővonal, számsáv, hat „Fedezd fel” kártya), a célok a lap alján vagy csak a menüben érhetők el.

### A teszt, amire a javaslat épül
Szintetikus perszóna-teszt, 8 perszóna, 15 futás, 7 feladat (feladatkönyvtár: `research/personas/scenarios/rolunk.json`). **Hatékonysági index: 64** (ideiglenes súlyokkal, első mérés). A leleteket független Opus-ellenőr vetette össze a képernyőképekkel és az oldal forrásával; a súlyosságok az ő korrekciójával szerepelnek. A teszt irányt mutat, valódi látogatót nem helyettesít: a P0/P1 leleteket Clarity-adattal is erősítsük meg.

| # | Lelet | Súly | Honnan |
|---|---|---|---|
| 1 | A sütiablak mobilon az első képernyő felét–kétharmadát takarja, a hero és a „Töltsd le” gomb elvész | P2 | 3 perszóna, mobil képernyőképek |
| 2 | A hero nem mondja ki, mit csinál az app konkrétan és miben más, mint egy tippes app vagy egy egyesület; a „raj”, „zöld 2050” belső szakszó | P2 (a teszt P1-nek írta) | 5 perszóna |
| 3 | A számok ellentmondanak: Rólunk **31 000+** zöld pont és **400+** program/hó, Hatásunk **23 000+** és **100+**; a Rólunk oldal önmagának is ellentmond (menü és „Események” blokk: 100+) | P1 | az oldal forrása, 3 perszóna |
| 4 | A számoknak (letöltés, értékelés, zöld pont) nincs dátuma és forrása a Rólunk oldalon; forrás csak a Hatásunk lábjegyzetében van | P2 | 3 perszóna |
| 5 | Sajtónak nincs külön név vagy cím, nincs letölthető sajtókép- vagy sajtóanyag-oldal; a Hatásunk „Írj nekünk” linkje az önkormányzati oldalra visz | P1 (újságíró-perszóna) | 2 perszóna |
| 6 | A Kapcsolat csak a Rólunk lenyílóban és a láblécben van; nagyításnál a lenyíló levágva nyílik | P2 (a teszt P0-nak írta) | 1 perszóna + forrás |
| 7 | A hero-ban nincs „Csatlakozz” gomb; a Csatlakozz oldalon az „Érdekel!” nem tölti elő a rajt és a feladatot, a szerepleírások sablonosak, nem mondják meg, mit kap érte a jelentkező | P2 | 3 perszóna |
| 8 | A QR (`utm_campaign=csicsergosz`) a Rólunk oldalra visz, nem a kampányoldalra | P1 (QR-járókelő) | 1 perszóna |
| 9 | A „ki áll mögötte” kérdésre az oldalról 5–6 görgetés és egy kattintás kell; a cégforma és a cégadat nehezen található | P2/P3 | 2 perszóna |
| 10 | A fejlécben két felirat nélküli ikongomb (térkép-tű, hamburger); a `cookie_consent_update` esemény kétszer fut le | P3 | 3 perszóna, napló |

## 2. Mire épül (meglévő anyagok – docs/komponensek.md 1. fejezet)
- **Web DS elemek, változtatás nélkül:** `ds-szekcio`, `ds-burok`, `ds-szalag`, `ds-cim1/2/3`, `ds-lead`, `ds-kartya`, `ds-harom`, `ds-negy`, `ds-fotosor-*`; Webflow-komponensek: `DS · Szakmai partnerek`, `DS · Csatlakozz a rajhoz`, `NAVBAR_OT_AJTO`, `LABLEC_ZARO`.
- **A DS-ben megvan, a Webflow-ba még nem vittük át** (a weboldal.md 2. szerint ilyenkor átvitel, nem új elem): `bc-stats` (számblokk) + `bc-source`, `bc-tl` (idővonal), `bc-badge`.
- **Új elem két helyen kell** (ezért ez a javaslatlap):
  1. **Választó** (`DS · Választó`): 6 kattintható csempe, kép + cím + alcím. Alapja a Madárkisokos `cs-ki-valaszto` mintája (kampány-DS, Kristóf által látott és jóváhagyott forma); a Web DS-ben `ds-kartya`-alapú, `ds-valaszto-*` osztályokkal.
  2. **Számok** (`DS · Számok`): Webflow-komponens, amely a `bc-stats`-ra épül, és minden számhoz kötelező forrás- és dátummezőt kér. Egy helyen szerkesztjük, és a Rólunk, Hatásunk és főoldal is ezt használja, így nem tud két oldalon két érték élni.
- Szint: organizmus (mindkettő).
- Új oldal, nem új elem: `/sajto` (a meglévő elemekből).

## 3. Változatok
| | A – kérdés-vezérelt átépítés | B – csak gyors javítások | C – hub + aloldalak |
|---|---|---|---|
| Lényeg | Új szerkezet: hero, választó, 4 „mit csinálunk”, számok, bizalom, záró; új `/sajto` | A szerkezet marad; hero-szöveg, sütisáv, QR, menü, számok javítva | A Rólunk csak hub (4 kártya), minden tartalom külön aloldalra |
| Hatás a leletekre | 1–10 mind kezelve | 1, 3, 4, 6, 8, 10; a 2, 5, 7, 9 csak részben | 2, 5, 7, 9 jó; 3, 4 külön kell |
| Előny | Egy kattintás a célig; rövidebb oldal; egy számforrás | Gyors, nem kell új elem | Tiszta, de nagy átszervezés |
| Hátrány | Két új DS-elem + új oldal; Levi tartalmi döntései kellenek | A látogató továbbra is bemutatkozást olvas a válasz helyett | Több oldal, SEO- és navigációs kockázat; a kérdés ugyanúgy a hubra vár |
**Javaslat: A, de a B gyors javításai előbb és külön mennek** (nem várnak az új elemekre; lásd 7.). Mert a tesztben a leggyakoribb baj nem hiányzó tartalom, hanem az, hogy a válasz a lap alján van.

## 4. A javasolt szerkezet (A változat)
A szöveg mind **javaslat** (`beeco-szovegezo` szerint: lakossági regiszter, tegező; Levi szerkeszti, Kristóf hagyja jóvá). Szám csak forrással kerül ki.

| # | Szekció | Melyik kérdésre felel | Tartalom | DS-elem |
|---|---|---|---|---|
| 1 | **Hero** | Mi ez, nekem szól, mit tegyek? | Szalagcím: „Egy raj, egy cél: a zöld 2050”. H1: „Magyar zöld életmód app és közösség”. Lead: „Lábnyomkalkulátor, zöld térkép, események és kuponok egy appban, mellette kampányok, amikben közösen csinálunk valamit: fákat öntözünk, madarakat segítünk.” Elsődleges gomb: „Töltsd le ingyen”. Másodlagos: szöveges link „Nézd meg az utunkat ›”. Alatta bizalmi sor: díj, értékelés, letöltés, mind dátummal és forrással. | `ds-szalag`, `ds-cim1`, `ds-lead`, gomb, `bc-badge` |
| 2 | **Miért jöttél?** (választó) | Hol találom, amit keresek? | 6 csempe, lent | `DS · Választó` (új) |
| 3 | **Mit csinálunk** (4 kártya) | Mit csinálnak pontosan? | Az app · Kampányok · Események és workshopok · Tudás (beecopedia). Kártyánként egy mondat, egy forrásolt szám, egy link. A vízió/misszió/küldetés három doboza egyetlen mondatba kerül a szekció alá. | `ds-negy`, `ds-kartya` |
| 4 | **Miben hiszünk** | Milyenek ők? | A három érték (Közösség, Edukáció, Hitelesség) egy sorban, a Hitelesség mellett link az egyik forráslapra | `ds-harom` |
| 5 | **Ennyit tettünk** | Hihetek a számoknak? | Hat szám, mind forrással és dátummal, egy közös komponensből | `DS · Számok` (új) |
| 6 | **Kik vagyunk** | Ki áll mögötte? | Alapítók nevei (a /csapatunkon már nyilvánosak), „23 ember, 9 raj”, csoportfotó (fotósor), díjak, szakmai partnerek, cégadat az Impresszumra mutató linkkel | `ds-fotosor-*`, `DS · Szakmai partnerek` |
| 7 | **Az utunk röviden** | Mióta, merre tartanak? | 4–5 mérföldkő (2022 ősz ötlet · 2023 indulás · 2025 ONE Digitális Díj · 2026 Önkéntes Vízadás 1 millió+ liter · jövő: külföld), link a /tortenetunk-ra | `bc-tl` |
| 8 | **Zárás** | Mi a következő lépés? | Három kártya: Csatlakozz · Kapcsolat · Sajtó; alatta hírlevél és a `DS · Csatlakozz a rajhoz` | `ds-harom` |

Az idővonal a Rólunk oldalon rövid marad (2022 ősz – 2026 és „Hová tartunk”, fotók nélkül), a negyedéves, fotós változat a /tortenetunk oldalon él.

### 4.1 A választó hat csempéje
| Csempe | Alcím | Cél |
|---|---|---|
| Használnám az appot | Mit tud, hogyan töltsd le | `/letoltes` |
| Céggel vagy településsel keresem őket | Szolgáltatások, ajánlatkérés | `/szolgaltatas/cegeknek` |
| Önkéntes lennék | Szerepek, jelentkezés | `/csatlakozz` |
| Újságíróként keresek valamit | Számok, képek, sajtókapcsolat | `/sajto` (új) |
| Kik vagytok? | Csapat és történet | `#kik-vagyunk` |
| Kérdésem van | Írj nekünk | `/kapcsolat` |

### 4.2 Az új `/sajto` oldal
- Külön sajtókapcsolat (szerepkör szerinti cím, nem személyes; lásd 8.).
- „A beeco három mondatban” (magyarul, angolul), idézhető számok forrással és dátummal (a `DS · Számokból`), díjak, partnerek.
- Letölthető logók és sajtófotók, mellettük a felhasználási feltétel. Csak olyan kép kerülhet fel, amelynek a jogtulajdonosa a beeco vagy jóváhagyta.
- Tartalom: Levitől és Kristófnak kell (ami nincs meg, `hiányzik` marad).

## 5. Állapotok és szélső esetek (a tesztlapra kerülnek – docs/komponensek.md 3.4)
- **Választó:** hosszú felirat (két sor) · 6/5/4 csempe · kép nélküli csempe (alt nélküli díszkép nem lehet, ezért tartalék ikon) · telefonon egy oszlop, tableten kettő, asztalon három · csak `<a>`, soha `div`.
- **Számok:** hiányzó forrás vagy dátum = a szám nem jelenik meg (a komponens kiszürkült hibaüzenetet ad a Designerben) · `+` jel és ezres tagolás egységesen („25 000+”) · egy számnak két értéke nem lehet · frissítés dátuma látszik.
- **Hero:** sütisáv nyitva és zárva mobilon (375 px) is látszik a H1 és a gomb · lassú hálózat: a szöveg a kép nélkül is teljes.
- **Sajtóoldal:** nincs még sajtókép (üres állapot: „Kérj képet: …”) · letöltés nem működik (hibaüzenet).

## 6. API (Webflow-osztályok és propok)
```
DS · Választó      props: 6 × { cím (szöveg), alcím (szöveg), link, kép (+ alt) }
  osztályok: ds-valaszto (3 / 2 / 1 oszlop), ds-valaszto-elem, ds-valaszto-kep, ds-valaszto-cim, ds-valaszto-al

DS · Számok        props: 6 × { érték, címke, forrás (szöveg), forrás link, dátum }
  osztályok: bc-stats / bc-stat (átvitel a DS-ből), bc-source a forráshoz
```
Mérés: `rolunk_valaszto_klikk` (paraméter: `cel`), a meglévő oldal-előtagú GA4-eseménynév-szabály szerint.

## 7. A gyors javítások (külön, nem várnak a jóváhagyásra)
Ezek nem új elemek, és az átépítéstől függetlenül hasznosak. Felelős és az érintett rendszer mellettük.
| Javítás | Hol | Megjegyzés |
|---|---|---|
| Sütisáv mobilon vékony alsó sáv | CookieYes-beállítás | Levi/süti-felelős; a `cookie_consent_update` kettős futását is ott kell megnézni |
| A QR célpontja a kampányoldal | a QR forrása (plakát, nyomtatvány) | ellenőrizni, hová mutat ma; csak a célpont módosul |
| A két ikongombnak `aria-label` | `NAVBAR_OT_AJTO` komponens | egy komponens-változtatás, minden oldalra hat |
| A Kapcsolat a menü első szintjén | `NAVBAR_OT_AJTO` | döntést igényel (lásd 8. D3) |
| A Rólunk lenyíló ne vágódjon le nagyításnál | `NAVBAR_OT_AJTO` | |
| A számok egyeztetése és javítása a Rólunk és a Hatásunk oldalon | tartalom | Levi (lásd 8.); előzetesen a Hatásunk oldal forrásolt értékei a hitelesek |

Más oldalakat érintő, de a tesztből kiderült leletek (nem ennek a javaslatnak a tárgya, külön feladatként): a Madárraj csomagjai csak „Egyedi ajánlat” (ár vagy ársáv nélkül); a Csatlakozz oldal „Érdekel!” gombja nem tölti elő a rajt és a feladatot, a szerepleírások sablonosak és hiányzik belőlük, mit kap érte a jelentkező.

## 8. Nyitott kérdések és döntések
**Levinek (tartalom, ténygyűjtés):**
- Mi a helyes érték: zöld pont 31 000+ vagy 23 000+; zöld program havonta 400+ vagy 100+? Mi számít „zöld pontnak” és „zöld programnak”? Az „1 200+ résztvevő a programjainkon” definíciója?
- Letöltésszám és értékelés: dátum és forrás (App Store Connect, Google Play Console), a Google Play 4,2 is megjelenjen-e a Rólunk oldalon.
- A „miben vagyunk mások” mondat: a teszt szerint a látogató ezt hiányolja; a javaslat csak a funkcióra épít (az app mellett közös kampányok), a megkülönböztető állítást Levi fogalmazza meg, forrással.
- Sajtóanyag: három mondatos bemutatkozás, jóváhagyott sajtófotók.

**Kristóf (döntés):** lent a 9. pontban.

## 9. Döntés (Kristóf tölti ki)
- Dátum: 2026-11-12 (chatben)
- Választott változat: **A** („A változat, mehet az átépítés”).
- D1. Új elemek (`DS · Választó`, `DS · Számok`): az A változat része, jóváhagyva.
- D2. Új `/sajto` oldal: az A változat része, jóváhagyva (a tartalma Levitől és Kristóftól függ; ami nincs meg, `hiányzik`).
- D3. A Kapcsolat a fejléc első szintjén legyen-e: **nem** (2026-11-13, Kristóf: „elég alul, de a menüben benne lehet úgyis a lenyílóban”). Marad a Rólunk lenyílóban és a láblécben.
- D4. Külön, szerepkör szerinti e-mail-cím: **nem** (2026-11-13, Kristóf: „elég kristófé”). A sajtóoldal a Kapcsolat oldalra mutat, külön cím nincs.
- Számok: Kristóf (2026-11-13): a valós számok az üzleti tervben vannak (v3.4, 2026-11-02). Ezek kerültek a `DS · Számok` komponensbe.
- Megjegyzés: az építés piszkozatként, a stagingen; élesre csak Kristóf kifejezett engedélyével kerül.

## 10. Menet és siker (A változat jóváhagyása után)
1. Gyors javítások (7.) és Levi egyeztetése a számokról: párhuzamosan, nem kell hozzá új elem.
2. `DS · Választó` és `DS · Számok`: tesztlap a szélső esetekkel (`check-komponensek`), kiadás a szokott menet szerint.
3. Az új oldal **piszkozatként** épül, a stagingen; az élő `/rolunk` addig változatlan marad.
4. Ellenőrzés a stagingen: minőségkapu (mobil + asztal), a perszóna-teszt ismétlése ugyanazzal a feladatkönyvtárral, `beeco-weboldal-audit` kapu.
5. **Éles csere csak Kristóf kifejezett engedélyével.**

Siker: a Hatékonysági index a mostani 64-ről legalább 80-ra; mind a 15 futásban legalább „részben” a 5 másodperces teszt; a kapcsolat- és sajtófeladat sikeres; a két oldalon nincs ellentmondó szám (ezt egy egyszerű szövegellenőrző teszt is figyelje a `check-weboldal`-ban).

## 11. Megvalósítás állapota (2026-11-13, csak staging)
- **Építve:** `/rolunk-v3` (piszkozat-oldal, az élő `/rolunk` érintetlen) és `/sajto` (új). Mindkettő a stagingen, linkelve sehonnan; a Web DS meglévő `ds-` osztályaival, plusz az új `ds-valaszto`, `ds-valaszto-elem`, `ds-valaszto-kep`, `ds-valaszto-al` osztályokkal (hover, fókusz, átmenet beállítva).
- **Még nem Webflow-komponens:** a `DS · Választó` és a `DS · Számok` egyelőre natív elemekből áll az oldalakon. A komponensesítés (propok, egy forrás a Rólunk, Hatásunk és főoldalnak) következő lépés, a Hatásunk oldal számainak egyeztetésével együtt.
- **Számok:** a Rólunk v3 és a /sajto a Hatásunk oldal értékeit használja (25 000+ letöltés, 23 000+ zöld pont, 100+ program/hó, forrásokkal); Levi megerősítése kell, a dátum még hiányzik.
- **Nem érintett a javaslat szerint:** `NAVBAR_OT_AJTO` (D3 még nyitott), e-mail-cím a sajtóoldalon (D4 még nyitott).
- **A DS-repóban még hátravan:** a két elem tesztlapja és a `check-komponensek` szabály, a `docs/web-ds.md` bejegyzés, a Hatásunk oldal számainak átállítása a közös forrásra.
- **Éles csere** csak Kristóf kifejezett engedélyével: a v3 az élő `/rolunk` helyére kerülne (átirányítás vagy slug-csere), a `/sajto` új oldalként.
- **Újramérés (2026-11-13, ugyanaz a 15 futás a `/rolunk-v3` piszkozaton, `rolunk-v3.json`):** a Hatékonysági index **64 → 70**. A 80-as cél még nincs meg. Javult: az 5 másodperces teszt (a járókelő már érti, hogy ingyenes app és közösség), a „kik állnak mögötte” és a csatlakozás útja a választóból. Maradt: a hero nem mondja ki a különbséget a tippes apptól (Levi mondata kell), a fejléc két felirat nélküli ikongombja (`NAVBAR_OT_AJTO`), a sajtó csak a Kapcsolat oldalon és a /sajto csempén át érhető el (D3), nagyításnál a menü levágva nyílik, a Csatlakozz oldal „Érdekel!” gombja, és az Önkéntes Vízadás/letöltés számok mérési dátuma és módszertana hiányzik.
- **Mérés:** az `rolunk_valaszto_klikk` GA4-esemény még nincs bekötve (a `Tag manager` komponens eseménytérképébe kell).

## 12. Második kör (2026-11-13, csak staging)
- **Komponensek kész:** `DS · Számok` (14 prop: 6 érték + felirat, források, link felirata és célja; az alapértékek az üzleti terv számai) és `DS · Választó` (18 prop: 6 csempe × cím, alcím, link; a piktogramok fixek; a `rolunk_valaszto_klikk` GA4-esemény a komponensben). A `DS · Számok` példánya a `/rolunk-v3`, a `/sajto` és a `/hatasunk` oldalon áll, egy helyen szerkeszthető.
- **Számok az üzleti terv szerint:** 25 000+ **regisztrált felhasználó** (a terv szerint a 25 000 a regisztráció; a letöltés 35 000, store-export nélkül, „igazolandó”, ezért kifelé nem szerepel), 1 millió+ liter víz, 33 000+ locsolás, 2 200+ önkéntes, 7 500+ öntözött fiatal fa, 15 önkormányzat (Vízadás 2026 záró közlemény). A „zöld pont” (23 000+/31 000+), a „zöld program havonta” és a „szakmai partner” szám **nincs az üzleti tervben**, ezért kikerült a számsávból.
- **Gyors javítás:** a `NAVBAR_OT_AJTO` hamburger-gombja `aria-label="Menü"`, a „Most fut” link `aria-label="Most fut: CsicsergŐsz kampány"`. A nagyítás alatti menü-levágás nem hiba: a lista (≤ 991 px) már `overflow-y: auto`, 200%-os nagyításnál is görgethető (kipróbálva).
- **Még a régi címkével élő oldalak** (nem módosítottam őket): főoldal, `/letoltes`, `/csatlakozz`, `/szolgaltatas/cegeknek`, `/szolgaltatas/beeco-at-work`, `/szolgaltatas/partner`, `/rolunk` („25 000+ letöltés”, ezek közül néhány „23 000+ zöld pont”, „35+ partner”, „100+ esemény”). Javaslat: a számsávjukat a `DS · Számok`-ra cserélni, vagy a címkét „regisztrált felhasználó”-ra javítani.
- **Nem tőlem:** a sütisáv mobilon (CookieYes-beállítás), a QR célpontja (a nyomtatvány forrása), a „miben vagyunk mások” hero-mondat (Kristóf írja).


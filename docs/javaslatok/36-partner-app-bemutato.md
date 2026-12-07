# Javaslat 36 – Partneroldal app-bemutató: telefonos hero-képsor, vízszintes zigzag-idővonal, görgetéses „1 nap” animáció, sziget-hírlevél

*Állapot: **jóváhagyásra vár** (Kristóf kérésére készült, 2026-11-15; stagingen próbálható: `/szolgaltatas/partner`) · készítette: Claude.*

## 1. Igény (Kristóf)
- A Partner-oldalon a **friss mockupok** (amelyek az App Store-képernyőkben is vannak) szerepeljenek.
- Az app bemutatása **vízszintesen görgethető**, egy vízszintes vonalon: egyszer fent a telefonkép és alul az írás, utána fordítva, és így tovább.
- A hero is **képcsúszka**, partner-szolgáltatásokkal.
- Értékajánlat: térkép, kuponok sokasága, edukáció és tanulási út, eseménynaptár, játékosítás, bónuszként a zöld üzleti közösség.
- A „Mit kap a bolt?” az app-szekcióba kerüljön, csak a partner szemével.
- Görgetésre induló, app-szerű animáció: 1 nap alatt együttműködés → rábólint → partnerfelület → kitölti → fent van → támogató anyagok → online szerződés → kész → indul a kommunikáció (hírlevél 7 000, social poszt, appon belüli értesítés 10 000 embernek, plakát, betekintés a zöld partneri közösségbe).
- Kompakt, „sziget” jellegű B2B-hírlevélblokk (a 35. javaslat módosítása).

## 2. Új vagy módosított elemek (Webflow-osztályok)
| Elem | Osztályok | Mire való |
|---|---|---|
| Telefonos hero-dia | `ds-kep-telefon`, `ds-kep-telefon-szeles` (a `ds-foto-kep` módosítói) | Áttetsző telefonkép fehér kártyán, a felirat alatt (hero-Fotósor) |
| Vízszintes zigzag-idővonal | `ds-ido-sor` (a `ds-fotosor-sor` módosítója), `ds-ido-elem-1`, `ds-ido-fent`, `ds-ido-lent`, `ds-ido-jel`, `ds-ido-szam-1`, `ds-ido-tel` | Egy vonalon váltakozva: telefon fent / szöveg lent, majd szöveg fent / telefon lent; natív görgetés, `DS · Fotósor vezérlő` nyilakkal |
| Sziget | `ds-sziget` (a `ds-burok` módosítója) | A `DS · B2B feliratkozás` keretes, legfeljebb 980 px széles „szigete” |
| Lapos űrlapdoboz | `ds-lapos` (a `ds-urlap-doboz` módosítója), `ds-kompakt` (a `ds-urlap` módosítója) | A szigeten belül nincs dupla kártya, sűrűbb mezőköz |
| Görgetéses „1 nap” animáció | beágyazott kód (`.nap*`, egy HtmlEmbed) | Ragadós telefon + 9 lépés; csökkentett mozgásnál és JS nélkül sima lista |

**Megjegyzés:** a `ds-ido`, `ds-ido-elem`, `ds-ido-szam` nevek a 29. javaslat idővonalához (`ds-ido-*`) már foglaltak voltak, ezért a zigzag két osztálya `-1` utótagot kapott. Új közös névre átnevezés jóváhagyás után (mellékhatás nélkül: csak ezen az oldalon használatos).


## 2/b. Későbbi kör (2026-11-15, Kristóf kérésére)
- **Hírlevél-sáv (`DS · B2B feliratkozás`, a 35. javaslat módosítása):** a komponens gyökere `div` lett (nem önálló szekció), és mind a 15 oldalon az előtte álló tartalmi szekció része (a szekció főtartalma után, a domb előtt). Új/módosított osztályok: `ds-sziget-hely`, `ds-gombhely` (a `ds-mezo ds-mezo-teljes` módosítója: a gomb az e-mail mező mellé kerül), `ds-kompakt`. Magasság: kb. 600 px → kb. 320 px asztalon. Szöveg: „Érdekelnek az újdonságaink?” (megszólító kérdés; a B2B-személytelenség szabálya alól Kristóf kérésére kivétel).
- **Workshop oldal:** hero-képcsúszka (`ds-fotosor-hero`, 4 kép) és a témaválasztó csúszka (`ds-muhely-dia`, `ds-muhely-szoveg`, `ds-muhely-foto`): egy dia = bal oldalt a téma leírása és „Ajánlatkérés” gomb, jobb oldalt kép. A méhviaszos kendő és a natúr tisztítószer témához nincs saját fotó, ideiglenesen általános műhelyfotó áll (**kell két valódi fotó**).

## 3. A görgetéses animáció működése
- Magas (≈ 580 vh) tároló, benne ragadós (`position: sticky`) két oszlop: bal oldalt a lépéslista, jobb oldalt egy telefonkeret; a görgetés arányából számolt aktív lépés váltja a telefonképernyőt (áttűnés ≤ 250 ms).
- Mobilon a telefon felül, alatta csak az aktív lépés szövege látszik (a többi képernyőolvasónak továbbra is elérhető).
- Csökkentett mozgásnál (`prefers-reduced-motion`) vagy JS nélkül a 9 lépés sima, egymás alatti lista, a telefon rejtve.
- A telefonban látható képernyők **szemléltető rajzok**, nem valódi PartnerApp-képernyők. Valódi PartnerApp-kép nincs a könyvtárban; ha van, a rajzokat érdemes cserélni.

## 4. Nyitott, tisztázandó
- **Edukáció és tanulási út:** nincs róla külön app-képernyőkép; ideiglenesen a lábnyomteszt-képernyő áll mellette. Kell egy valódi „Tanulás” képernyő.
- **Zöld üzleti közösség:** nincs app-képernyő (a „Rajok” a lakossági közösség); a méhecske-raj illusztráció áll a helyén.
- **Eseménynaptár a boltnak:** a szöveg csak annyit állít, hogy a naptár a közösség programjaihoz köti a boltot; hogy a bolt saját eseményt is felvehet-e, Leviék megerősítése kell.
- **Számok:** 7 000 hírlevél-címzett és 10 000 appfelhasználó (appon belüli értesítés) Kristóf adata; a „Elérés: beeco belső adat.” sor forrásmegjelölés, a pontos dátum és az adat megerősítése kell. „Akár egy nap” az indulásra szintén Kristóf állítása.
- Hírlevél (Sender) bekötése: a 35. javaslat nyitott pontja.

## 5. Döntés (Kristóf tölti ki)
- Dátum: · Jóváhagyva / módosítás:

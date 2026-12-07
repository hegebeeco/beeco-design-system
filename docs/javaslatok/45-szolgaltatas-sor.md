# Javaslat 45 – Szolgáltatás-sor: képcsúszka + leírás egymás mellett

*Állapot: **javaslat** · készítette: Claude (Opus) · dátum: 2026-12-04*

## 1. Igény
- Hol kell: Zöld marketing szolgáltatásoldal (`/szolgaltatas/zold-marketing`), „Szolgáltatások egyenként” szekció; később bármely szolgáltatásoldal, ahol több szolgáltatást kell egyenként, képpel bemutatni.
- Mit old meg: a látogató egy pillantással látja a szolgáltatást és a hozzá tartozó valódi munkáinkat (fotó, plakát, képernyő), és egy kattintással ajánlatot kér rá.
- Kristóf kérése (2026-12-04): „a szekció egyik oldala kép slider, a másik oldala a szolgáltatásunkat mutatja be.”
- Ma helyette: háromkártyás „Mit kap a márka?” blokk kép nélkül, illetve a Javaslat 30 képcsúszkája külön szekcióban.

## 2. Mire épül
- DS-elemek, változatlanul: a hero-képsor (Javaslat 34: `ds-fotosor ds-fotosor-hero`, `ds-fotosor-sor`, `figure.ds-foto` + `figcaption.ds-foto-felirat`, `DS · Fotósor vezérlő`, a `beecoFotosor` szkript), szalag (`ds-szalag`), cím (`ds-cim3`), szöveg (`ds-szoveg`), pipás lista (`ds-csomag-lista`, `ds-csomag-elem`, `ds-csomag-pipa`), szöveglink (`ds-szoveglink`), Szekciófej komponens.
- Új, kis osztályok (csak elrendezés, új szín, árnyék vagy betű nélkül):
  - `ds-szolgsor`: kéthasábos sor (kép | szöveg), telefonon egymás alatt, a csúszka felül.
  - `ds-szolgsor-szoveg`: a szöveghasáb (szalag, cím, bevezető, 3 pont, „Ajánlatkérés ›” link).
  - `ds-fotosor-jobb`: a csúszkát a jobb oldalra teszi, így a sorok váltakoznak.
  - `ds-szolgsorok`: a sorok közti függőleges köz.
- Szint: organizmus.

## 3. Változatok
| | A – váltakozó oldal (megépítve) | B – a kép mindig balra | C – fülek (egy sor, 9 fül) |
|---|---|---|---|
| Előny | ritmusos, hosszú listánál sem unalmas | egyszerűbb, könnyebb végigfutni | rövid oldal |
| Hátrány | 9 sor hosszú oldal | monoton | a szolgáltatások nagy része rejtve marad |

**Javaslat: A.** Kilenc szolgáltatásnál a váltakozás tartja meg a figyelmet, telefonon pedig úgyis egymás alá kerül minden.

## 4. Állapotok
- Csúszka: a Javaslat 34 szerint (nyilak, pöttyök, érintéssel görgethető, billentyűzettel fókuszálható régió).
- Link: alap · rámutatás · fókusz.

## 5. Szélső esetek
- 2–4 kép soronként (a hírlevélnél álló borítók 4:3-ra vágva: a borító teteje levághat. Ha zavaró, `object-position: top` mehet rá).
- Hosszú cím („UX/UI tervezés, felülvizsgálat, csiszolás”) 320 px-en tördelődik, nem lóg ki.

## 6. API (Webflow)
```
div.ds-szolgsor#szolg-<kulcs>
  div.ds-fotosor.ds-fotosor-hero[.ds-fotosor-jobb]   ← páratlan sorokon jobbra
    div.ds-fotosor-sor.ds-fotosor-sor-hero[role=region][tabindex=0][aria-label]
      figure.ds-foto.ds-fotosor-elem > img.ds-foto-kep + figcaption.ds-foto-felirat
    DS · Fotósor vezérlő
  div.ds-szolgsor-szoveg
    p.ds-szalag · h3.ds-cim3 · p.ds-szoveg · ul.ds-csomag-lista · a.ds-szoveglink[data-b2b-cta=szolg-<kulcs>]
```

## 7. Hozzáférhetőség
- Minden képnek leíró alt szövege van, a felirat külön.
- A pipa `aria-hidden`.
- A címszint h3 a szekció h2-je alatt.
- A csúszka régiójának neve: „<szolgáltatás>: képek (vízszintesen görgethető)”.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Választott változat: …
- Megjegyzés / módosítás: …

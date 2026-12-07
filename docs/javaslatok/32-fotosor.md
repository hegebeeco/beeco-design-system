# Javaslat 32 – Fotósor: egységes, görgethető képsor a weboldalra

*Állapot: **jóváhagyva** (A, 2026-11-05) · készítette: Claude · dátum: 2026-11-05*
*(A 31-es szám a görgetéses történetnek (Javaslat 31) van fenntartva.)*

## 1. Igény
- Hol kell: a beeco.hu szolgáltatásoldalainak „Képekben” szekciója (beeco@work, Önkormányzatoknak, Locsolóraj, Madárraj, Zöld programok, Zöld marketing, Kiajánló), később program-, kampány- és Rólunk-oldalak.
- Mit old meg: a fotók ugyanúgy néznek ki, mint az oldal többi fotója, egyszerre több látszik belőlük, és telefonon ujjal lapozhatók.
- Mit használnak ma helyette: a Javaslat 30 natív Webflow Sliderét (`ds-kepsor`). Kristóf értékelése 2026-11-05: „borzasztó”. Okai:
  - egyetlen óriási kép vékony kerettel;
  - Webflow-alapértelmezésű fehér nyilak és szürke pöttyök;
  - a többi fotótól eltérő nyelv;
  - asztalon 1148 px széles kép, ezért nagy fájl kell hozzá.

## 2. Mire épül
- **DS-elemek, változatlanul:**
  - `ds-foto`: 3 px fekete keret, 18/6 px ferde sarok, 6 px kemény árnyék;
  - `ds-foto-kep`;
  - `ds-foto-felirat`: fekete címke;
  - a „Programok képekben” és a hero fotómintája.
- **Gombok:** a `ds-gomb` arányai és árnyéka (14/4 px sarok, 3 px árnyék), ikonos változatban.
- **Kivált:** a `ds-kepsor` Slidert (az osztály marad, a visszafelé kompatibilitás miatt nem töröljük).
- **Szint:** organizmus (sor + közös vezérlő-komponens).

## 3. Változatok
Prototípus: https://claude.ai/artifact/QKhS1KXxbGonDLxoQX8bnd

| | A · Fotósor | B · Kiemelt kép + bélyegek |
|---|---|---|
| Felépítés | Asztalon 3 kártya egymás mellett (táblagépen 2, telefonon 1 + a következő széle), alatta nyilak, számláló, haladássáv | Egy nagy kép mellette rövid szöveggel, alatta kis választóképek |
| Előny | A meglévő fotómintát ismétli; kis képfájl elég (≈ 360 px-es kártya); szkript nélkül is görgethető | Képenként szöveg is elfér |
| Hátrány | Képenként csak rövid címke fér el | Minden képhez szöveg kell; szkript nélkül csak az első kép látszik; nagyobb képfájl |

**Javaslat: A**, mert ugyanazt a nyelvet beszéli, mint a többi fotó, könnyebb fenntartani, és bárhová betehető. Kristóf 2026-11-05-én a továbblépést kérte. A végleges jóváhagyás a 8. pontba kerül.

## 4. Felépítés és osztályok (Webflow)
```
div.ds-fotosor
  div.ds-fotosor-sor            aria-label="… (vízszintesen görgethető)"
    figure.ds-foto.ds-fotosor-elem   (3–12 db)
      img.ds-foto-kep           (leíró alt)
      figcaption.ds-foto-felirat  (rövid címke, elhagyható)
  [DS · Fotósor vezérlő]        komponens: gombok, számláló, haladássáv
```
| Osztály | Mit csinál |
|---|---|
| `ds-fotosor-sor` | rács egy sorban, 3 / 2 / 1 oszlop (asztal / táblagép / telefon 84 %), `scroll-snap-type: x mandatory`, rejtett görgetősáv |
| `ds-foto.ds-fotosor-elem` | 4:3 arány, `scroll-snap-align: start`, váltakozó dőlés (−1° / +0,6°) |
| `ds-fotosor-gomb` (+ `is-fo`, `is-tiltott`) | 48 × 48 px ikongomb, 2 px keret, 3 px árnyék; lenyomva elcsúszik és az árnyék eltűnik; fő gomb mézszínű; tiltva halvány |
| `ds-fotosor-szamlalo` | „1–3 / 6”, Lalezar, táblázatos számjegyek, `aria-live="polite"` |
| `ds-fotosor-csik` / `ds-fotosor-tolt` | haladássáv |

**Szkript:** a `beecoFotosor` (site-szkript, 1,6 kB, a láblécben).
- A `.ds-fotosor` dobozokat keresi meg, ahol nincs ilyen, nem csinál semmit.
- A nyilak egy „oldalnyit” lapoznak: annyi képet, ahány látszik.
- Frissíti a számlálót és a sávot, a sor elején és végén tiltja a gombot.
- Ha 3 vagy kevesebb kép van (és mind látszik), a vezérlőt elrejti.
- Csökkentett mozgásnál nem animál, a görgetés azonnali.

## 5. Állapotok és szélső esetek
- **Alap, rámutatás, fókusz, lenyomva, tiltott:**
  - rámutatáskor a gomb halvány mézszínű;
  - fókuszban 3 px fekete körvonalat kap;
  - lenyomva elcsúszik, és az árnyéka eltűnik;
  - tiltva halvány, és nem kattintható.
- **3 vagy kevesebb kép:** a vezérlő eltűnik, a sor statikus.
- **Szkript nélkül:** ujjal, görgetővel és billentyűzettel lapozható. A számláló ilyenkor a kiinduló „1–3 / N” szöveget mutatja.
- **Álló és fekvő fotó vegyesen:** a kártya 4:3-as, a kép kitölti, a széle levágódhat. Fontos tartalom ne a kép szélén legyen.
- **Hosszú címke:** a címke legfeljebb a kártya szélességéig tart. Egy-három szó legyen.
- **Képméret:** a kártya legfeljebb kb. 370 px széles, ezért a képet 700 px szélesre kell feltölteni WebP/AVIF formátumban.

## 6. Hozzáférhetőség
- **A sor:** `role="region"` és `tabindex="0"`, ezért billentyűzettel elérhető, és a nyíl billentyűkkel görgethető. Az `aria-label` mondja meg, miről szól a sor, és hogy vízszintesen görgethető.
- **A gombok:** valódi `<button type="button">` elemek, „Előző képek” és „Következő képek” névvel. Az `aria-disabled` jelzi a sor elejét és végét. Méretük 48 × 48 px.
- **A képek:** minden kép leíró alt szöveget kap. A címke rövid látható felirat, nem helyettesíti az alt szöveget.
- **Mozgás:** UI-visszajelzés 160–240 ms, `ease-out`. Automatikus lapozás nincs.

## 7. Bevezetés (staging, 2026-11-05)
- **Csere:** a hét szolgáltatásoldalon a Slider helyére a Fotósor került, ugyanazokkal a képekkel és alt szövegekkel, új rövid címkékkel. A régi Slider törölve.
- **Közös komponens:** `DS · Fotósor vezérlő` (DS csoport). A változás minden példányon egyszerre jelenik meg.
- **Ellenőrzés:**
  - 1440 és 390 px-en mind a hét oldalon: lapozás, számláló, kilógás, helykitöltő szöveg;
  - prototípus 320 px-en is;
  - a teljes audit-v4 újramérés.
- **Nyitott:**
  - a Partner-oldal képsora a görgetéses történet (Javaslat 31) után dől el;
  - a Fotósor teljes szekcióként (`DS · Fotósor` slottal) még nem komponens, mert a képek oldalanként mások.

## 8. Döntés (Kristóf tölti ki)
- Dátum: 2026-11-05
- Választott változat: A · Fotósor
- Megjegyzés / módosítás: „nagyon tetszik a kép slider” (Kristóf, a stagingen kipróbált változat alapján). Más oldalakon is használható.

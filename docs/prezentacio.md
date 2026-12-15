# A beeco prezentációs sablonja (PPT DS)

*Kristóf kérése és döntései, 2026-12-15: a PowerPoint-sablon a DS-repóból **generálódik** (egy forrás: a tokenek);
a márkabetűket (Lalezar, Open Sans) használja, a betűfájlok és a telepítési leírás a repóban vannak; elrendezések: alap,
adat és szám, kép és méh, sötét változat; csak PowerPointra optimalizálva (Google Slides nem cél).*

## 1. Egy mondatban

A `dist/ppt/beeco-sablon.potx` a beeco PowerPoint-sablonja: a téma színei és betűi a DS tokenjei, a 16 diaelrendezés a
Brand Book 16:9-es diasablonját (`brandbook/sablonok/dia.html`) követi, a mintadiák jegyzeteiben ott a szabály.
Ha egy token változik, `npm run build` újraépíti, és a `npm test` szól, ha elfelejtetted.

## 2. Fájlok

| Fájl | Mi | Ki szerkeszti |
|---|---|---|
| `dist/ppt/beeco-sablon.potx` | a sablon (téma, 16 elrendezés, 15 mintadia jegyzetekkel) | **generált** – `node tools/ppt-build.js`, kézzel SOHA |
| `dist/ppt/OLVASS.md` | rövid telepítési és használati leírás a sablon mellé | generált |
| `tools/ppt-build.js` | az építő: elrendezések, mintadiák, utómunka | kézzel |
| `tests/check-ppt.js` | az őr: téma = tokenek, csak DS-szín és -betű, ≥ 15 pt, magyar nyelv, elrendezések | kézzel |
| `web/assets/fonts/*.ttf` + `OFL-*.txt` | a telepítendő betűk (Lalezar, Open Sans 400/600/700 + dőlt) és licencük | külső (SIL OFL 1.1) |

Parancsok: `npm run ppt` (épít + ellenőriz), `node tools/ppt-build.js --check` (friss-e; a `npm test` része).

## 3. Betűk telepítése

A PowerPointban nincs benne a Lalezar és az Open Sans. Egyszer, minden gépen telepíteni kell (Windows: a hat `.ttf`
kijelölése → jobb gomb → *Telepítés*; Mac: dupla kattintás → *Betűtípus telepítése*), utána újra kell indítani a
PowerPointot. Ahol nincs telepítve, ott a PowerPoint más betűt tesz a helyére, és a szöveg elcsúszhat.

**Külső partnernek** a diát PDF-ben küldd, vagy kapcsold be a beágyazást (*Fájl → Beállítások → Mentés → Betűtípusok
beágyazása a fájlba*). Mindkét betű licence engedi a beágyazást (`fsType = 0`).

## 4. Az elrendezések

| # | Elrendezés | Mire | Helyőrzők (név) |
|---|---|---|---|
| 1 | Üres | bármi, háttérszín: `bg` | – |
| 2 | Cím | nyitódia | `felcim` (mézes címke), `cim`, `alcim`, `eloado`, `datum` |
| 3 | Fejezet | fejezetelválasztó mézes háttéren | `szam`, `cim`, `alcim` |
| 4 | Tartalom + kiemelés | a fő tartalomdia: ≤ 4 pont + mézes kártya | `cim`, `pontok`, `kiemeles_cim`, `kiemeles` |
| 5 | Csak cím | saját ábra, folyamat, kártyák | `cim` |
| 6 | Két hasáb | összehasonlítás | `cim`, `bal_cim`, `bal`, `jobb_cim`, `jobb` |
| 7 | Nagy számok | ≤ 3 adat, forrással | `cim`, `szam1…3`, `szam1_mi…szam3_mi`, `forras` |
| 8 | Grafikon + magyarázat | egy grafikon, egy üzenet | `cim`, `grafikon`, `mit_latunk`, `magyarazat`, `forras` |
| 9 | Táblázat | ≤ 6–7 sor | `cim`, `tablazat`, `forras` |
| 10 | Kép + szöveg | kép a jobb félen, kifutóan | `kep`, `cim`, `szoveg` |
| 11 | Teljes kép | hangulat, fejezetkezdés | `kep`, `cim`, `szoveg` |
| 12 | Méhes kiemelés | egy mondat, idézet, tipp | `kiemeles`, `ki_mondta` |
| 13 | Zárás | köszönet, elérhetőség, egy teendő; a logó alatt a záró fotó | `foto`, `cim`, `szoveg`, `cta` (mézes gomb) |
| 14–16 | Cím / Fejezet / Zárás – sötét | sötét terem, esti esemény | mint a világosnál |

A helyőrzők neve stabil (a PowerPoint *Kijelölés* ablaktábláján is ezt látod): egy későbbi generátor erre hivatkozhat.
**Név nem változik és nem törlődik** – ugyanaz a szabály, mint a tokeneknél; új elrendezés csak bővítés.

## 5. Szabályok a diákon (a DS szabályai, diára fordítva)

1. **Egy dia, egy gondolat.** Tartalomdián legfeljebb négy pont; ami nem fér, az új dia.
2. **Betű:** Lalezar csak cím, szám és gomb; minden más Open Sans. Lalezar soha nem félkövér (egy vastagsága van).
3. **Méret:** a DS betűskálája pontban (token px × 1,25): 15 · 17,5 · 20 · 25 · 32,5 · 42,5 · 57,5 pt. **15 pt alatt nincs szöveg**
   (a 12 px-es DS-minimum diára fordítva).
4. **Szín:** a méz az egyetlen hangsúlyszín; szöveg a mézen mindig fekete. Csak a téma színei (a színválasztó felső sora).
   A grafikonok maguktól a DS adatszíneit kapják (méz, levél, víz, rózsa, parázs, olíva).
5. **Árnyék:** kiemelt elem (mézes kiemelő kártya, gomb, idézet-kártya) kemény, átlós árnyékot kap; információs doboz
   (adatkártya, táblázat) puhát – mint a termékbőrön (`docs/termek-arculat.md` 6/A).
6. **Szám csak forrással.** A `Nagy számok`, `Grafikon` és `Táblázat` elrendezésben külön `forras` helyőrző van.
   Fenntarthatósági állítás (CO2, megtakarítás, hatás) csak ellenőrizhető, forrással alátámasztott adattal; ha nincs adat,
   ne találj ki számot.
7. **Kevés méh:** a deckben csak a **szuperhős** (`bee-inbox-motivation`, Hős méh) és a **sima méh** (`bee-simple`)
   szerepel; babaméh és más méh nem. A mérges méh tiltott. Az építő más méhet nem enged be (`ENGEDETT_MEHEK`).
8. **Szöveg és megszólítás:** magyarul, barátságosan, kioktatás nélkül. **Intézményi anyagban** (önkormányzat, cég,
   befektető, sajtó, B2B) **magázunk**, **közösségi anyagban tegezünk**. A szlogen: „Beezz a rajban!” (angolul:
   „Join the swarm.”). A sablon nyelve magyar, így a helyesírás-ellenőrzés is.
9. **Partner és nyilvánosság:** a márkagrafika (logó, méhek) külső partner anyagában csak a beeco jóváhagyásával;
   magánszemély elérhetősége csak az ő engedélyével kerülhet diára.
10. **Szögletes konténerek:** minden doboz, kártya, címke és gomb szögletes – nincs lekerekített sarok, kör vagy kerek
   pirula (a `check-ppt` csak téglalapot és vonalat enged a sablonban).
11. **Záródia:** a logó alatt **mindig** a záró fotó van (a méhjelmezes biciklis felvonulás képe), a `foto` képhelyőrzőbe.
   A fotó nincs a nyilvános sablonban: a csapat közös mappájából kerül a deckbe.
12. **Telefonos képernyő:** sima képernyőkép, telefonkeret (mockup) nélkül.
13. **Sales-deck:** tartalmas és önmagában is érthető legyen – az is értse, aki előadó nélkül lapozza át.

## 6. Hogyan készül (fejlesztőknek)

* **Mérték:** a dia 13,333 × 7,5 hüvelyk = **768 × 432 tervezési pont**. Egy tervezési pont 1,25 pt: a betű pontban =
  token px × 1,25; a térköz hüvelykben = token px / 57,6; a keret (2 px → 2,5 pt) és az árnyék (4 px → 5 pt eltolás)
  ugyanígy. A Brand Book `dia.html` 600 pont széles lapon készül; itt ugyanaz a rend, 768 ponton – több hely a tartalomnak.
* **Forrás:** `tokens/core.json` (paletta, betűk, betűskála, térköz, adatszínek), `tokens/theme-termek.json`
  (szín-szerepek világos/sötét, sarok, keret, árnyék, puha árnyék), `grafika/katalogus.json` (a logó és a méhek id
  alapján – kivezetendő vagy tiltott rajzot az építő nem enged).
* **Eszköz:** `pptxgenjs` írja a diákat; az utómunka (JSZip) teszi rá, amit a pptxgenjs nem tud: a téma színei és betűi,
  a mester felsorolásjele (méz négyzet), a helyőrzők neve, típusa (kép, táblázat), igazítása, belső margója és kicsinyítése, a mézes címke,
  a magyar nyelv, a `.potx` tartalomtípus, az egyszer tárolt logó, a mintadiák öröklése. A kép WebP-ből PNG lesz (`sharp`),
  mert a régebbi PowerPoint nem ismeri a WebP-t.
* **Determinisztikus:** rögzített dátum és azonosítók – ugyanabból a forrásból bájtra ugyanaz a fájl, így a git csak
  valódi változást mutat. A `--check` az XML-részeket hasonlítja (a PNG-tömörítés gépenként eltérhet).
* **Változtatás:** token → `npm run build` (a `ppt-build` is fut) → `npm test`. Elrendezés → `tools/ppt-build.js`
  `elrendezesek()` + a `tests/check-ppt.js` listája + ez a táblázat.

## 7. Korlátok, nyitott kérdések

* A méhek forrásképe 320 px széles (`web/assets/brand/`); a dián 2–3 hüvelyken nagy vetítőn kissé lágy. A nagy felbontású
  mesterek a Figmából jönnek (grafikai katalógus, 4. lépés) – utána az építő automatikusan azokat használhatja.
* A címke (felcím, CTA) a PowerPointban szerkesztéskor igazodik a szöveg hosszához; megnyitáskor a mintaszélességgel áll.
* A Brand Book HTML-diasablonja (`brandbook/sablonok/dia.html`) még lekerekített kártyát és pirulát használ; a PowerPoint-sablon
  már a szögletes szabályt követi. Az összehangolás külön lépés (Kristóf döntése kell).
* A sablon Google Slidesra nincs optimalizálva (Kristóf döntése: csak PowerPoint).
* Letöltés a Brand Bookból: még nincs bekötve (a `docs-site/brand/sablonok.json` oldalra egy letöltőgomb kellene).

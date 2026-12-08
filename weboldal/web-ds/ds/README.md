# Web DS – fő forrás (2026-12-08)

Kristóf kérése: a beeco.hu design systeme a GitHubon éljen, főleg Webflow-natív anyagból, és legyen teljes.
Menet: **GitHub (ez a mappa) → Kézikönyv-artifact (átnézés) → Webflow (tesztcím; élesre csak Kristóf igenjével)**.

| Fájl | Mi van benne |
|---|---|
| `elemek.json` | Atomok, molekulák, keretelemek mindkét családban (`ds-` aloldalak, `fo-` főoldal) és mind a 49 Webflow-komponens, Webflow-forrással és állapottal |
| `szekciok.json` | 53 mintaszekció (az /en angol oldal kilenc szekciójával): mire való, Webflow-forrás, háttér, viselkedés asztalon / tableten / mobilon |
| `kepek/` | A szekciók képe három nézetben (`<szekció>-asztal|tablet|mobil.webp`), minden elem képe (`elem-<id>.webp`, az elem `kep` mezője szerint: `valaszto` vagy `nincs` + ok) és a készletrészek képe (`kit-<kép>.webp`), a tesztcímről. Magánszemélyt (név, arc) mutató szekció képe pixelezett (`kep.takar: true`), mert a repó nyilvános |
| `egyszerusites.json` | A saját előtagú készletek (cs-, ov-, /en, af-) egyszerűsítési terve: készletrészenként melyik közös elem vagy szekció váltja ki, kell-e új közös elem (`uj_kell`). Javaslat, Kristóf jóváhagyására vár; a `helyette` azonosítót az `epit.py --check` ellenőrzi |
| `osztalyterkep.json` | Melyik élő osztály (ds-, fo-, af-, cs-, ov-, fs-, bc-) melyik elemhez vagy szekcióhoz tartozik: pontos név, előtag (`minta*`), az elem/szekció leírásában szereplő név, végül a legközelebbi ős (keret nélkül) |
| `hatterek.json` | Szekcióhátterek, Webflow-változók, domb, háttérszabályok (H1–H6) |
| `mozgas.json` | Mozgásszabályok (M1–M7), minden animáció csökkentett mozgású viselkedéssel, betöltési állapotok |
| `seo.json` | SEO-írás, oldaltípusok, JSON-LD minták, AISEO, megosztókép (OG) |
| `sablonok.json` | Oldalsablonok; a `ds-` sorrend az `organisms.py`-ból, a főoldalé mérésből |
| `meres.json` | Generált: a mért oldalak szekciósora, háttere, magassága és a gépi jelzők |
| `../leltar/hasznalat.json` | Generált (`teszt/osztalyhasznalat.cjs`): a tesztcím ~80 közzétett oldalán élő család-osztályok, példányszám, oldalak, gazda |
| `../leltar/` | A Webflow-leltár (változók, stílusok, komponensek, oldalak, assetek, interakciók) és a repó-leltár, 2026-12-08 |

Állapotok: **hivatalos** (szabályból vagy élő, jóváhagyott elemből, forrással), **eltérés** (él, de szabálynak ellentmond:
döntés kell), **javaslat** (jóváhagyásra vár), **régi** (az oldal újrahúzásakor cserélődik). Új elem csak javaslatlappal.

```sh
# 1. szekcióképek a tesztcímről (Playwright)
node weboldal/web-ds/teszt/szekciokep.cjs fooldal=/ letoltes=/app/letoltes work=/szolgaltatas/beeco-at-work \
  hatasunk=/rolunk/hatasunk beecopedia=/beecopedia madarraj=/szolgaltatas/madarraj partner=/szolgaltatas/partner --ki /tmp/szkep
# 2. WebP-k és meres.json (cwebp kell)
python3 weboldal/web-ds/ds/epit.py --kepek /tmp/szkep
# 2/b. elemképek (az elemek.json kep.valaszto szerint) és készletképek (egyszerusites.json)
node weboldal/web-ds/teszt/elemkep.cjs --ki /tmp/elemkep && python3 weboldal/web-ds/ds/epit.py --elemkepek /tmp/elemkep
node weboldal/web-ds/teszt/kitkep.cjs --ki /tmp/kitkep && python3 weboldal/web-ds/ds/epit.py --kitkepek /tmp/kitkep
# 3. osztályhasználat a teljes tesztcímről (aloldalak, gyűjteményenként két tétel)
node weboldal/web-ds/teszt/osztalyhasznalat.cjs
# 4. ellenőrzés (az npm test része: tests/check-web-ds.js): gazdátlan élő osztály = hiba
python3 weboldal/web-ds/ds/epit.py --check
# 5. a Kézikönyv Web DS fülének új része (HTML-töredék, nem commitoljuk)
python3 weboldal/web-ds/ds/epit.py --nezet /tmp/web-ds-nezet.html
```

A leltár újrafelvétele: a Webflow MCP-vel csak olvasva (a `leltar/OLVASS.md` írja le a forrásokat és a korlátokat).

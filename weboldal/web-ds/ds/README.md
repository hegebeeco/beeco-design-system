# Web DS – fő forrás (2026-12-08)

Kristóf kérése: a beeco.hu design systeme a GitHubon éljen, főleg Webflow-natív anyagból, és legyen teljes.
Menet: **GitHub (ez a mappa) → Kézikönyv-artifact (átnézés) → Webflow (tesztcím; élesre csak Kristóf igenjével)**.

| Fájl | Mi van benne |
|---|---|
| `elemek.json` | Atomok, molekulák, keretelemek mindkét családban (`ds-` aloldalak, `fo-` főoldal) és mind a 49 Webflow-komponens, Webflow-forrással és állapottal |
| `szekciok.json` | 35 mintaszekció: mire való, Webflow-forrás, háttér, viselkedés asztalon / tableten / mobilon |
| `kepek/` | A szekciók képe három nézetben (`<szekció>-asztal|tablet|mobil.webp`), a tesztcímről |
| `hatterek.json` | Szekcióhátterek, Webflow-változók, domb, háttérszabályok (H1–H6) |
| `mozgas.json` | Mozgásszabályok (M1–M7), minden animáció csökkentett mozgású viselkedéssel, betöltési állapotok |
| `seo.json` | SEO-írás, oldaltípusok, JSON-LD minták, AISEO, megosztókép (OG) |
| `sablonok.json` | Oldalsablonok; a `ds-` sorrend az `organisms.py`-ból, a főoldalé mérésből |
| `meres.json` | Generált: a mért oldalak szekciósora, háttere, magassága és a gépi jelzők |
| `../leltar/` | A Webflow-leltár (változók, stílusok, komponensek, oldalak, assetek, interakciók) és a repó-leltár, 2026-12-08 |

Állapotok: **hivatalos** (szabályból vagy élő, jóváhagyott elemből, forrással), **eltérés** (él, de szabálynak ellentmond:
döntés kell), **javaslat** (jóváhagyásra vár), **régi** (az oldal újrahúzásakor cserélődik). Új elem csak javaslatlappal.

```sh
# 1. szekcióképek a tesztcímről (Playwright)
node weboldal/web-ds/teszt/szekciokep.cjs fooldal=/ letoltes=/app/letoltes work=/szolgaltatas/beeco-at-work \
  hatasunk=/rolunk/hatasunk beecopedia=/beecopedia madarraj=/szolgaltatas/madarraj partner=/szolgaltatas/partner --ki /tmp/szkep
# 2. WebP-k és meres.json (cwebp kell)
python3 weboldal/web-ds/ds/epit.py --kepek /tmp/szkep
# 3. ellenőrzés (az npm test része: tests/check-web-ds.js)
python3 weboldal/web-ds/ds/epit.py --check
# 4. a Kézikönyv Web DS fülének új része (HTML-töredék, nem commitoljuk)
python3 weboldal/web-ds/ds/epit.py --nezet /tmp/web-ds-nezet.html
```

A leltár újrafelvétele: a Webflow MCP-vel csak olvasva (a `leltar/OLVASS.md` írja le a forrásokat és a korlátokat).

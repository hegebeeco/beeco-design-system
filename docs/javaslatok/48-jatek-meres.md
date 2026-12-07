# Javaslat 48 – Játék-mérés: DS megfelelés és teljesítmény, ugyanúgy minden játékon

*Állapot: **javaslat** · készítette: Kristóf kérésére + Claude · dátum: 2026-12-07*
*(Jóváhagyás után: **jóváhagyva** – lent a Döntés részben.)*
*A módszer leírása: `docs/jatek-meres.md`. Csak kiegészítés: a meglévő fájlok és a játékok semmit nem változnak.*

## 1. Igény
- Hol kell: minden beeco webjáték (kiadás előtt), és a kit maga (a Mérőlap).
- Mit old meg: két játék, két verzió és két telefon ugyanazzal a mércével hasonlítható össze: egy **DS megfelelés** és egy **Teljesítmény** pontszám, 0–100.
- Mit használnak ma helyette: nincs közös mérés. A `tools/smoke.js` csak azt nézi, hogy elindul-e a játék; a `tools/model-check.js` a modellek keretét; a `tests/check-arculat.js` a kit saját CSS-ét.

## 2. Mire épül (meglévő anyagok)
- `tools/headless.js` (Chrome-keresés) és a `tools/jatek-foto.js` DevTools-megoldása – új függőség nincs.
- `sablon/smoke.config.json` mintája a projektenkénti `meter.config.json`-hoz.
- `DS` (`web/js/ds.js`), `ds-` elemek és tokenek, `qrHTML`/`qrFill` (`web/js/qr.js`), `F_MODELS.sampleTile` (`web/js/3d/f-modellek.js`).
- Szint: eszköz + egy oldal (nem új komponens). Új fájlok: `web/js/ds-meter.js`, `tools/game-audit.js`, `web/meres.html`, `tests/check-meter.js`, `docs/jatek-meres.md`.

## 3. Változatok
| | A – webes + telefonos mérés (ez készült el) | B – csak webes | C – csak telefonos, kézzel |
|---|---|---|---|
| Előny | a szabályok automatikusan, a sebesség valódi készüléken; közös számok | semmi kézi munka | valódi sebesség |
| Hátrány | két módszert kell karbantartani; a telefonos mérés kézi | a fej nélküli szám nem telefonszám | a szabályokat nem fogja meg, nehéz összevetni |

**Javaslat:** A, mert a webes mérés a változást és a szabálysértést, a telefonos az igazi sebességet mutatja; egyik sem pótolja a másikat.

## 4. Állapotok
A Mérőlap és a panel: alap · fut a mérés (kis csík) · kész (jó / elfogadható / nem megfelelő) · hiba (nincs képkocka-adat, a lap háttérbe került).
Az eszköz kilépési kódja: 0 (nincs hiba), 2 (van „hiba” szintű találat), 1 (az eszköz nem futott, vagy a mérés nem jutott végig: a lap nem lett kész, a játék nem indult).

## 5. Szélső esetek
- A mérő **nem hív hálózatot**, nem kezel tokent; az eredmény az eszközön marad (megjelenik, másolható, megosztható, QR). A QR-könyvtárat a meglévő `qr.js` tölti be, csak a „QR” gombra.
- Szoftveres GL-ben a képkocka-alapú „hiba” csak figyelmeztetés: a fej nélküli szám nem telefonszám.
- 3D, kép vagy színátmenet fölötti szöveg kontrasztját nem méri (kiírja, hogy kihagyta).
- A `?meter=1` csak ott működik, ahol a játék betölti a `js/ds-meter.js`-t; a sablonban még nincs benne (bekötés: `docs/jatek-meres.md` 3.). A futó mérés nem szakítható meg.
- A háromszög-keretből (8–2000, 8000) és az 52 képpontos nagy kijelzős méretből a mérő nem ítél; a 40 képkocka/s mint bukás a szabályból levezetett javaslat.
- Hiányzó mérés nem lesz kitalált nulla: ami nem mérhető, az `null`, és a jelentés is így írja.

## 6. API
```js
DS.meter.BUDGET            // küszöbök, forrással (szabály / JAVASLAT / HIÁNYZIK)
DS.meter.stats(deltasMs)   // { fps, low, p95, long, longShare, frames, seconds }
DS.meter.verdict(result)   // { grade, score, perfScore, dsScore, findings }
DS.meter.watch(renderer); DS.meter.mark('ready');
await DS.meter.run({ seconds:20, warmup:2 });  DS.meter.audit(root);  DS.meter.panel();   // vagy ?meter=1
```
```
node tools/game-audit.js [projekt-mappa] [--config meter.config.json] [--out <mappa>] [--json] [--gpu] [--cpu 4] [--seconds 10]
```

## 7. Hozzáférhetőség
A panel és a Mérőlap `ds-` elemekből áll, a gombok legalább 44 px-esek, 375 px-en és fektetve (812×375) is olvashatók; az eredmény szövegesen is megvan (nem csak szín). A mérés közben a panel kis csíkká húzódik, a játékot nem takarja.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Választott változat: …
- Megjegyzés / módosítás: …

**Nyitott – jóváhagyásra vár:** a JAVASLAT jelölésű küszöbök (50 fps „jó”, p95 33 ms, hosszú képkockák 1%, betöltés 4 s, letöltés 3 MB); a „mobilon 30 fps” (`tools/model-check.js`) és a 40 fps szabály közti eltérés feloldása.
**Nyitott – hiányzik:** referencia-telefonok (javaslat: egy iPhone és egy középkategóriás Android); az egész játék-jelenet háromszög- és rajzolási hívás-kerete (az első telefonos mérés adja meg); hol tároljuk a mérési eredményeket; a CI-be kötés.

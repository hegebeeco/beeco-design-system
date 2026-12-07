# Játék-mérés – hogyan mérjük meg minden beeco játékot ugyanúgy

*Állapot: **javaslat** (docs/javaslatok/48-jatek-meres.md). A módszer elkészült, a küszöbök többsége még jóváhagyásra vár – lásd a 4. fejezetet.*

## 1. Mit mérünk, és miért

Két pontszámot adunk minden játékra, 0–100 között:

| Pontszám | Mit mond | Honnan jön |
|---|---|---|
| **DS megfelelés** | Betartja-e a játék a játékfelület szabályait (12 px-es betű, 44 px-es gomb, egy fő gomb, nincs kilógás, nincs nyers szín…) | a lapon mért találatokból és a fájlok átvizsgálásából |
| **Teljesítmény** | Gördülékeny-e, gyorsan betölt-e | képkocka/s, lassú képkockák, betöltési idő, letöltött adat |

A cél nem a jegy, hanem hogy két verziót, két játékot és két telefont **ugyanazzal a mércével** lehessen összevetni.
A pontszám képlete egyszerű (a számokat a `DS.meter.BUDGET` adja):

- **Teljesítmény = 100 − büntetések.** Képkocka/s: 50 fölött 0 pont levonás; 40–50 között 0–20 pont; 40 alatt 20–60 pont.
  Lassú képkockák (p95) 33 ms fölött legfeljebb 20 pont; a hosszú képkockák 1% fölötti aránya legfeljebb 20 pont;
  4 másodperc fölötti betöltés és 3 MB fölötti letöltés legfeljebb 10–10 pont. Jobb mérés sosem ad kevesebb pontot.
- **DS megfelelés = 100 − szabályonként.** Minden „hiba” szintű szabálysértés 5 pont (egy szabályra legfeljebb 20);
  minden „figyelmeztetés” 2 pont (legfeljebb 8). Pl. 30 hibás gomb csak 20 pontot von le, így egy rossz szabály nem nullázza a többit.
- **Besorolás:** *nem megfelelő*, ha van „hiba”; *jó*, ha nincs egy figyelmeztetés sem; különben *elfogadható*.

Két mérés van, mert a kettő mást mutat: a **webes mérés** (automatikus, a gépen) a szabályokat és a verziók közti változást fogja meg;
a **telefonos mérés** (kézi, valódi készüléken) az igazi sebességet.

## 2. A webes mérés

Futtatás a projekt gyökeréből (a kit saját mappájából is):

```
node tools/game-audit.js [projekt-mappa] [--config meter.config.json] [--out <mappa>] [--json] [--gpu] [--cpu 4] [--seconds 10]
```

Amit ellenőriz, oldalanként és képernyőméretenként (alap: 812×375 fektetve és 375×667 állva):

| Ellenőrzés | Mit jelent |
|---|---|
| Konzol- és hálózati hibák | el nem kapott JS-kivétel, `console.error`, 404-es vagy sikertelen kérés → **hiba** |
| API-hívás | a játék nem hívhat API-t és nem kezel tokent: idegen eredetre menő XHR/fetch/WebSocket → **hiba** |
| 12 px alatti szöveg | minden látható szöveg betűmérete |
| Kicsi koppintható elem | `button`, `a[href]`, `[role=button]`, `input`, `select` legalább 44×44 px (a mondatba ágyazott link kivétel) |
| Túlcsordulás, kilógás | vízszintes görgetősáv; a képernyőből kilógó elem |
| Több fő gomb | egy képernyőn (nyitott párbeszédnél annak belsejében) legfeljebb egy fő gomb: `.ds-btn`, ami nem `.is-secondary`, vagy a 3D játékok vázában `.ds-ghud-btn` |
| Végtelen animáció | „kevesebb mozgás” kérésnél is fut-e végtelen CSS-animáció (az eszköz külön be is kapcsolja a kérést) |
| Éles vászon | a vászon pixelszáma a megjelenített méret több mint 2-szerese |
| Kontraszt | a szöveg és a háttere WCAG AA (4,5:1; nagy szövegnél 3:1) – csak ahol a szín a stílusból kiolvasható; 3D vászon, kép vagy színátmenet fölötti szöveget **kihagyja és kiírja**, hogy kihagyta; a letiltott elem mentes |
| Képkocka-mérés | a `DS.meter.run()` a beállított CPU-lassítás alatt: medián képkocka/s, p95, hosszú képkockák |
| Betöltés, letöltés | a „ready” feltételig eltelt idő, az átvitt bájtok, a kérések száma és hogy a „ready” után indult-e még kérés |
| Statikus átvizsgálás | a projekt **saját** fájljai (a `web/` alatt minden, ami nem kit-fájl a `KIT-FILES.json` „sync” listája szerint): nyers szín a `tokens.css`-en kívül, 12 px alatti `font-size`, `ease-in`, `outline:none` `:focus-visible` nélkül; a `ds-` osztályok aránya (csak jelentés, nincs küszöb) |

**Beállítás:** a projekt gyökerében egy `meter.config.json` (a `smoke.config.json` mintájára):

```json
{ "cpu": 4, "dpr": 2, "touch": true,
  "pages": [ { "name": "Játék", "url": "/index.html?meter=0", "viewports": [[812,375],[375,667]],
      "ready": "typeof jatekStart === 'function'", "start": "jatekStart()", "renderer": "window.renderer",
      "steps": [ {"wait": 500}, {"click": "#startBtn"} ], "seconds": 10 } ] }
```

- `ready` – JS-kifejezés, ami igaz, ha a játék játszható; `start` – JS, ami elindítja; `steps` – `js`, `click` (valódi egérkattintás), `wait`, `shot`.
- `renderer` – JS-kifejezés a Three.js rendererre, ha a háromszög- és hívásszámot is mérni akarjuk (különben csak a képkockákat látjuk).
  Ha a játék maga hívja a `DS.meter.watch(renderer)`-t, ez nem kell.
- `cpu` – a CPU lassítása (4 ≈ közepes Android; ez becslés, nem mérés).

**Kimenet:** rövid magyar összefoglaló két pontszámmal és a küszöbönkénti „rendben / figyelmeztetés / hiba” sorokkal; `--json` a teljes jelentést adja,
`--out <mappa>` lemezre írja (`report.json`, `summary.txt`, képernyőképek). `--out` nélkül **semmit nem ír a lemezre**.
**Kilépési kód:** 2, ha van „hiba” szintű találat; 0, ha nincs; 1, ha az eszköz nem tudott lefutni, vagy egy oldal mérése nem fejeződött be.

**Mikor fut:** minden játék **kiadása előtt**, kézzel (`node tools/game-audit.js`). A CI-ba **még nincs bekötve**; ha bekötjük, a `smoke.js` mellé,
ugyanazzal a Chrome-kereséssel kerülhet.

**Fontos:** a fej nélküli számok (szoftveres GL, hacsak nincs `--gpu`) **verziók összehasonlítására** valók, **nem telefonszámok**.
Ezért szoftveres módban a képkocka-alapú „hiba” csak figyelmeztetés; a pontszám ettől még a mért számokból épül.

## 3. A telefonos mérés – lépésről lépésre

Kell: a telefon, Wi-Fi és a játék elérhető címe. A telefon saját böngészőjében mérj, ne számítógépen.

1. **Készítsd elő a telefont.** Töltöttség 50% felett; nem energiatakarékos mód; a többi alkalmazás bezárva; a kijelző fényereje fixre állítva (ne legyen automatikus);
   3D játéknál tartsd **fektetve**; Wi-Fi. Értesítések kikapcsolva.
2. **Alapmérés a Mérőlapon.** Nyisd meg a `meres.html`-t, írd be a telefon típusát (pl. „iPhone 13”; a böngésző már nem mondja meg pontosan),
   nyomd meg a **Mérés indítása** gombot, és ne érj a telefonhoz (kb. 15 mp). Ez a készülék alapszintje.
3. **Hűtési szünet:** 2 perc, a telefon legyen hűvös, mielőtt a játékot méred.
4. **A játék mérése.** Nyisd meg a játékot a címe után `?meter=1`-gyel. Megjelenik egy kis **Mérés** gomb (ha nem, a játékba még nincs bekötve a mérő: lásd lent, „Bekötés”). Indítsd el a játékot, juss a mérendő jelenetbe,
   majd nyomd meg a **Mérés** gombot, a **Mérés indítása** gombot, és játssz **ugyanazt a forgatókönyvet**, mint minden körben (pl. az első kör első 20 másodperce, ugyanazokkal a mozdulatokkal).
   Közben a panel kis csíkká zsugorodik, nem takarja a játékot.
5. **Háromszor ugyanaz.** Ismételd meg a mérést háromszor ugyanazzal a forgatókönyvvel; **két mérés között 2 perc hűtési szünet**.
6. **Vedd a mediánt** (a három közül a középső értéket, nem az átlagot), mind a képkocka/s-ra, mind a p95-re.
7. **Küldd el az eredményt:** **Másolás** (JSON a vágólapra), **Megosztás** (a telefon megosztó lapja) vagy **QR** (rövid összefoglaló; a teljes eredményt másold ki). A mérő nem küld sehova semmit; az eredmény az eszközön marad, amíg te el nem küldöd.
8. **Töltsd ki az eredmény-táblát** (lásd az 5. fejezetet).

**Bekötés (fejlesztői lépés, játékonként egyszer):** a `?meter=1` csak akkor működik, ha a játék betölti a `js/ds-meter.js`-t. A sablonban és a mai játékokban **még nincs benne**. Elég egy sor az `index.html` végén, ami csak kérésre tölti be:
`<script>if(/[?&]meter=1/.test(location.search)) document.write('<script src="js/ds-meter.js"><\/script>')</script>`, és a 3D játékban egyszer `if(window.DS && DS.meter) DS.meter.watch(renderer)`.
A mérés nem szakítható meg: a beállított idő (alapból 20 mp) végén áll le.

**Referencia-telefonok:** `HIÁNYZIK: referencia-telefonok (javaslat: egy iPhone és egy középkategóriás Android)`.

## 4. Küszöbök és forrásuk

A küszöbök egy helyen vannak, a `DS.meter.BUDGET` objektumban (befagyasztva; a `tests/check-meter.js` ellenőrzi).
**Szabály** = már leírt szabály; **JAVASLAT** = jóváhagyásra vár – egyiket sem szabad szabályként idézni.

| Mérőszám | Küszöb | Forrás |
|---|---|---|
| Legkisebb betű | 12 px | **szabály** – `docs/jatek-iranyelvek.md` 9. (5. pont) |
| Koppintható elem | legalább 44×44 px | **szabály** – `docs/jatek-iranyelvek.md` 9. (7. pont). A nagy érintőkijelzős 52 px is szabály, de **a mérő nem ellenőrzi** |
| Legkeskenyebb képernyő | 375 px | **szabály** – `docs/jatek-iranyelvek.md` 9. (10. pont); a webes mérés alap képernyőmérete innen jön |
| Képpontsűrűség | legfeljebb 2 | **szabály** – `docs/jatek-iranyelvek.md` 9. |
| Medián képkocka/s – bukás | 40 alatt | **szabályból levezetve** – `docs/jatek-iranyelvek.md` 9.: „40 képkocka alatt a minőség automatikusan visszavesz”. A szabály a visszavételről szól; hogy a mérésben ez a bukás határa, az **JAVASLAT** |
| Medián képkocka/s – jó | 50 vagy több (40–50: elfogadható) | **JAVASLAT – jóváhagyásra vár** |
| p95 képkocka-idő | legfeljebb 33 ms | **JAVASLAT – jóváhagyásra vár** |
| Hosszú képkockák (> 50 ms) | legfeljebb 1% | **JAVASLAT – jóváhagyásra vár** |
| Tárgy háromszögszáma | 8–2000 | **szabály** – `web/js/3d/f-stilus.js` `F_STYLE.RULES.tris`. **A mérő nem ítél belőle** (tájékoztató); a készlet tárgyait a `tests/check-3d.js` ellenőrzi |
| Minta-jelenet háromszögszáma | legfeljebb 8000 | **szabály** – `web/js/3d/f-stilus.js` `F_STYLE.RULES.tris.sceneMax`. A mérő nem ítél belőle; a Mérőlap kiírja a saját szigetére |
| Egész játék-jelenet háromszög- és rajzolási hívás-kerete | nincs | `HIÁNYZIK: az első telefonos mérés adja meg` – az eszköz kiírja a számot, de nem ítél |
| Betöltés a játszhatóságig | legfeljebb 4000 ms | **JAVASLAT – ideiglenes, jóváhagyásra vár** |
| Letöltött adat | legfeljebb 3000 KB | **JAVASLAT – ideiglenes, jóváhagyásra vár** |

Megjegyzés: a `tools/model-check.js` saját döntésként „mobilon 30 fps”-t említ; az ettől független, leírt szabály a 40 képkocka/s.
A két szám közti eltérést nem oldottuk fel – a jóváhagyás része.

## 5. A jelentés formátuma

### 5.1. A webes jelentés (`report.json`)

```
{ tool:"game-audit", schema:1, date, project, kitVersion,
  headless:{ chrome, gl, cpu, dpr, touch, notPhone:true, note },
  scores:{ ds, perf },  counts:{ hiba, figyelmeztetes },  exit:0|1|2,
  findings:[ { scope, id, level:"hiba"|"figyelmeztetes", text } ],
  static:{ files:[…], findings:[ { rule, level, file, line, text } ], classShare:{ dsClasses, ownClasses, modifierClasses, dsSharePct, topOwn:[…], note } },
  pages:[ { name, url, viewport:[w,h],
      load:{ readyMs, loadEventMs, bytes, requests, requestsAfterReady, lateRequests:[…] },
      errors:[…], consoleErrors:[…], failedRequests:[ { url, status } ], external:[ { url, type } ], apiCalls:[…],
      checks:[ { id, label, value, limit, cmp, unit, pass:true|false|null, level, source } ],
      verdict:{ grade:"jo"|"elfogadhato"|"nem", score, perfScore, dsScore, findings:[…] },
      audit:{ reducedMotion, viewport, counts, skipped:[ { rule, reason, count } ], totals:{ szabály:db }, findings:[ { rule, level, el, value, limit } ] },
      run:{ …a telefonos eredmény (lásd lent)… } } ] }
```

Az összesített **Teljesítmény** az oldalak közül a legrosszabb, a **DS megfelelés** az összes oldal és a statikus átvizsgálás találataiból számolódik.

### 5.2. A telefonos eredmény (a panel „Másolás” gombja; `DS.meter.run()` kimenete)

```
{ v:1, tool:"ds-meter", kit, date, page:{ path, title },
  device:{ os, osVersion, browser, browserVersion, model, summary, label, screen:{w,h}, dpr, cores, memoryGB, touchPoints },
  viewport:{ w, h, dpr, orientation },
  frame:{ fps, low, p95, long, longShare, frames, seconds },  longTasks:{ count, totalMs },
  render:{ calls:{median,max}, triangles:{median,max}, geometries, textures, pixelRatio, canvas:{w,h,cssW,cssH}, gpu } | null,
  load:{ domMs, loadMs, fcpMs, readyMs },  resources:{ count, transferKB },  heap:{ usedMB, limitMB } | null,
  reducedMotion, interrupted, run:{ seconds, warmup },
  audit:{ … }, verdict:{ grade, score, perfScore, dsScore, findings:[…] }, compact:"beeco-meres v1|…" }
```

A Mérőlap ehhez hozzáteszi: `steps:[ { islands, shadows, triangles, calls, fps, low, p95, long, frames } ]` és `benchmark:{ name, v, warmupFrames, stepSeconds, islandTris, plan }`.

### 5.3. Kitöltött eredmény-tábla (minta – a cellák nem valódi mérések)

| Eszköz | Mérés | Képkocka/s (medián) | p95 (ms) | Hosszú képkocka | Háromszög | Hívás | Játszható (ms) | Teljesítmény | DS megfelelés |
|---|---|---|---|---|---|---|---|---|---|
| MINTA telefon | Mérőlap, 19 sziget | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | – |
| MINTA telefon | Játék, 1. kör | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA |
| MINTA telefon | Játék, 2. kör | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA |
| MINTA telefon | Játék, 3. kör | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA |
| MINTA telefon | **Medián** | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA | MINTA |

Hol tároljuk a kitöltött táblákat és a JSON-eredményeket: **nyitott kérdés** (nincs eldöntve).

## 6. Amit a módszer nem tud megmondani

- **A fej nélküli mérés nem telefon.** Szoftveres GL-lel és CPU-lassítással a számok csak verziók összehasonlítására jók; a lassítás szorzója becslés.
- **Hőmérséklet.** A telefon melegedve visszaveszi a sebességét; ezért kell a hűtési szünet és a három mérés. Egy hosszú játék végi sebességét a 20 másodperces mérés nem mutatja.
- **Korlátozott képfrissítés.** Energiatakarékos módban a telefon, háttérben futó lapon a böngésző visszafogja a képfrissítést (jellemzően 30 képkocka/s-ra). Ilyenkor a könnyű és a nehéz jelenet ugyanannyit megy: a Mérőlap ezt kiírja, és új mérést kér. A játék mérésénél ezt neked kell észrevenned (az alapmérésből).
- **Egy készülék nem az összes készülék.** A referencia-telefonok kiválasztásáig a telefonos számok csak az adott telefonról szólnak.
- **Kontraszt a 3D fölött nincs mérve.** A vászon, kép vagy színátmenet fölötti szöveg kontrasztját az eszköz kihagyja (és kiírja); ezt szemmel kell nézni.
- **Rajzolási hívás és háromszög:** a `renderer.info` számai a fő menetet mutatják; a Mérőlapon az árnyéktérkép menete nem látszott bennük (a 19 sziget árnyékkal és nélküle ugyanannyit mutatott). Más rendszerben ez eltérhet.
- **A kilógás-ellenőrzés** a képernyőn kívülre csúsztatott, de látható elemet (pl. oldalról beúszó panel) is jelezheti; a találatot meg kell nézni.
- **A márka-illeszkedést ember dönti el.** A mérés a szabályokat nézi (méret, szín-token, kontraszt), de azt nem, hogy a játék *a beeco hangján* szól-e; ehhez továbbra is kell szemmel való átnézés.
- **Nincs felhasználói mérés.** Nem mondja meg, érthető-e a játék; erre a perszóna-teszt és az emberi próba való.

## 7. Fájlok

| Fájl | Mire való |
|---|---|
| `web/js/ds-meter.js` | `DS.meter`: keret, képkocka-számolás, ítélet, renderer-figyelés, audit, panel (`?meter=1`) |
| `tools/game-audit.js` | a webes mérés (fej nélküli Chrome) |
| `web/meres.html` | a Mérőlap: rögzített F stílusú alapmérés |
| `tests/check-meter.js` | a tiszta rész próbája böngésző nélkül |

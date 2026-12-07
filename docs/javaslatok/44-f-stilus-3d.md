# Javaslat 44 – F stílus: low poly, „Méz és olíva” (választható 3D-megjelenés a B szint mellé)

*Állapot: **javaslat** · készítette: Kristóf + Claude · dátum: 2026-12-05*
*(Jóváhagyás után: **jóváhagyva** – lent a Döntés részben.)*
*Az irányelvek képekkel, a játékok frissítéséhez: `docs/jatek-iranyelvek.md`.*

## 1. Igény
- Hol kell: az új játékok és a mozgóképek 3D világa (a beeco Mozgókönyv „Irányelvek” fülén eldöntött irány, 2026-12-05).
- Mit old meg: a játék, a videó és az infografika ugyanúgy néz ki; a tárgyak kevés, nagy lapból állnak, ezért gyorsan
  készülnek és olcsón rajzolódnak ki telefonon.
- Mit használnak ma helyette: a B szintet (`docs/rajzolas.md` 2.: letört él, 12–16 oldalú kör, 3 fokozatú rajzfilm-árnyalás,
  `ART.MAT` színek). **A B szint marad**, a meglévő játékokon semmi nem változik.

## 2. Mire épül
- `MODEL` (`web/js/art/model-kit.js`) – változatlan; az F a saját készletén (`F_STYLE.K`) át hívja.
- `ART.MAT`, `DS.world` – változatlan; az F a saját, kisebb palettáját hozza (21 színszerep).
- Új fájlok: `web/js/3d/f-stilus.js` (`F_STYLE`), `web/js/3d/f-modellek.js` (`F_MODELS`), `web/js/3d/f-haztartas.js` (az `F_MODELS`-t bővíti
  15 háztartási géppel: porszívó, robotporszívó, vasaló, hajszárító, hősugárzó, páramentesítő, kenyérpirító, turmixgép, forrólevegős sütő,
  szódagép, asztali gép monitorral, nyomtató, játékkonzol, kapcsolós elosztó, okoskonnektor; 1 egység ≈ 0,5 m; `{ on:true }` = bekapcsolva).
  Új token, `ds-` osztály nincs.

## 3. Változatok
| | A – külön, választható stílus (ez készült el) | B – a B szint átírása F-re | C – csak a Mozgókönyvben marad |
|---|---|---|---|
| Előny | semmi nem törik; a két stílus egymás mellett nézhető; játékonként dönthetünk | egy stílus van | nincs munka a készleten |
| Hátrány | két stílust kell karbantartani, amíg a régi játékok élnek | 158 modell és 5 játék változna egyszerre | a játékok nem érik el a stílust |

**Javaslat:** A, mert visszafelé kompatibilis, és a galériában (`web/modellek.html`, „Stílus” váltó) bármelyik meglévő
tárgy megnézhető F-ben, mielőtt egy játékot átállítanánk.

## 4. A szabály számokban (`F_STYLE.RULES`, `F_STYLE.LIGHT`)
- **Forma:** henger és forgástest legfeljebb 8 oldal, kúp 7, gömb = szabályos, 80 lapú ikoszaéder (apróságnál 20 lap).
  A lapok nagyok és szabályosak; a formát nem gyűrjük, hanem elforgatjuk és lapítjuk.
- **Szín:** „Méz és olíva” paletta; az Ősz és a Tél csak a füvet és a lombot hangolja át, a fenyő olíva marad.
- **Fény:** egyetlen beállítás – alacsony, meleg nap a kamerától balra, lilás visszfény, puha árnyék. Anyag: matt, lapos árnyalás.
- **Csempe:** 1 főszereplő, 2 kísérő, 3 apróság, a többi szórás; a fű két közeli zöld, néhány nagy foltban.
- **Állapot a tárgyon:** a fa lombja (szomjas / rendben / jól van) és a kuka szintcsíkja mutatja az állapotot, nem külön felirat.
- **Keret:** tárgyanként 8–2 000 háromszög, minta-jelenet legfeljebb 8 000 (`tests/check-3d.js` méri).

## 5. Szélső esetek
- Meglévő (B) tárgy F-ben: `F_STYLE.reskin(() => …)` – az oldalszám és a paletta vált, a forma nem; ez előnézet, nem új modell.
- A tartalom-szín (pl. a kuka kékje) megmarad, ha nincs hozzá közeli ismert forrásszín.
- Üveg (`glass:*`) áttetsző marad. A felhő ne vessen árnyékot (`toThree(THREE, { castShadow:false })`).
- Telefonos teljesítmény: még nincs mérve valódi készüléken (a Mozgókönyv „Telefonos mérés” gombja méri).

## 6. API
```js
const m = F_MODELS.tree(F_STYLE.K, { mood: 2, season: 'osz' });   // saját F tárgy
scene.add(m.toThree(THREE));                                       // F anyag, árnyékkal
F_STYLE.lights(THREE, scene, { radius: 10, cameraAz: 41 });        // egyszer, a jelenethez
const old = F_STYLE.reskin(() => SZ_MODELS.bin(MODEL, 'papir', MODEL.hexOf('blue:1')));   // meglévő tárgy F-ben
const p = F_MODELS.bin(F_STYLE.K, { fill: 0.5, parts: true });     // mozgatható részek: body, lid, level, over + pivots
```
Tárgyak: `tile, tree, pine, bush, seedling, tuft, flower, mushroom, rock, log, cloud, bed, can, compost, bin, sampleTile`.

## 7. Hozzáférhetőség
A 3D vászon mellett a játék szövege és gombjai továbbra is a `ds-` elemek (kontraszt, 44 px). Az állapotot a forma is
mutatja (lógó lomb, nyitott fedél, kilógó tartalom), nem csak a szín.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Választott változat: …
- Megjegyzés / módosítás: …

**Nyitott:** Ági jóváhagyása a formákra (később); a mozgás szabálya (koppintás, állapotváltás, megjelenés, nyugalmi mozgás)
megbeszélés alatt; telefonos mérés.

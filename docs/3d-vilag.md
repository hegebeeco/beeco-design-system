# 3D készlet és világ – modellek + háttér bármelyik beeco-játékhoz

> Mi ez? A Szelektálj!, a Hűtő-mester, az Ökos-rejtély és a Matricaház **kódból épített 3D tárgyai** (B szint),
> plusz a játék **C szintű háttere** (ég, felhők, lebegő szigetek, fű, rét) önálló, paraméterezhető modulként.
> Nincs GLB-fájl és nincs betöltő: minden tárgy néhány sor JavaScript, ami a böngészőben épül fel – kicsi, gyors, és
> a színei a design systemből jönnek.
> Élő bemutató: **`web/modellek.html`** (galéria) és **`web/vilag.html`** (háttér kapcsolókkal).

## 1. Mi van benne?

| Fájl | Globális név | Mit ad |
|---|---|---|
| `web/js/3d/szelektalj-modellek.js` | `SZ_MODELS` | kuka (4 valódi forma: kerekes, gyűjtődoboz, olajos hordó, üvegharang), léckerítés, almafa, bokor, magaságyás, kandeláber, futószalag, válogatógép, csarnoklámpa, cső, csónak |
| `web/js/3d/huto-modellek.js` | `HUTO_MODELS` (+ `.DIM`) | hűtő fagyasztóval, hűtőajtó, polcrendszer, konyhapult, fal szekrényekkel és ablakkal |
| `web/js/3d/rezsi-modellek.js` | `RZ_MODELS` | hűtő (régi/új), mosó- és szárítógép, mosogatógép, kazán, gázóra, villanyóra-szekrény, radiátor, termosztát, kád, WC, zuhany, esővízgyűjtő, tömlődob, vízóra – **részeket** ad vissza (`{ body, heat, … }`) |
| `web/js/3d/otthon-modellek.js` | `OT`, `OT_MODELS` | a hatszögletű fa ház fala, váza, asztala, tábla-állványa, jelvény-érme |
| `web/js/vilag/vilag-modellek.js` | `VILAG_MODELS` | felhő, lebegő méhsejt-sziget, szélkerék, házikó, madárraj, a sziget földrétegei, egyszerű fa és bokor |
| `web/js/vilag/vilag-fold.js` | `VILAG_FOLD` | füves textúra (nyírás-csíkok, virágok, lóhere), füves sík, hatszögletű sziget, virágos rét |
| `web/js/vilag/vilag.js` | `beecoVilag()` | az egész háttér egy hívással (lásd 3.) |
| `web/js/3d/f-stilus.js` | `F_STYLE` | **F stílus (javaslat):** low poly készlet, „Méz és olíva” paletta, anyag, fény, meglévő tárgy átöltöztetése (lásd 9.) |
| `web/js/3d/f-modellek.js` | `F_MODELS` | az F saját tárgyai: csempe, lombos fa, fenyő, bokor, apróságok, szikla, farönk, felhő, magaságyás, kanna, komposztáló, kuka, minta-sziget |
| `web/js/3d/f-haztartas.js` | `F_MODELS` (bővíti) | 15 háztartási gép F-ben, 1 egység ≈ 0,5 m: porszívó, robotporszívó, vasaló, hajszárító, hősugárzó, páramentesítő, kenyérpirító, turmixgép, forrólevegős sütő, szódagép, asztali gép monitorral, nyomtató, játékkonzol, kapcsolós elosztó, okoskonnektor; `{ on:true }` = bekapcsolva |
| `web/js/3d/katalogus.js` | `MODEL_CATALOG` | minden modell listája alap méretekkel és a **másolható hívással** – ebből dolgozik a galéria és a teszt |
| `web/js/3d/orbit.js` | `beecoOrbit()` | kis körbeforgató kamera (egér, ujj, görgő, billentyű), külső könyvtár nélkül |

A négy modell-fájl a játék (`beeco-szelektalj/web/js/*-modellek.js`) másolata **változatlan névvel és aláírással**, így
a játék később a kit példányát töltheti be. Két eltérés: a `szelektalj-modellek.js` Node-ban a kitben is megtalálja a
`ds.js`-t, és az `otthon-modellek.js` tábla-állványa B szintre került (letört élű lábak, talpak – a méretek azonosak).

## 2. Egy tárgy a játékodba

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="js/ds.js"></script>
<script src="js/art/art.js"></script>
<script src="js/art/model-kit.js"></script>
<script src="js/3d/szelektalj-modellek.js"></script>
```
```js
const m = SZ_MODELS.bin(MODEL, 'papir', MODEL.hexOf('blue:1'));          // a hívást a galériából másold
const g = m.toThree(THREE, { material: hex => new THREE.MeshToonMaterial({ color: hex, gradientMap: GRAD }) });
scene.add(g);
// részekre bomló modell (Ökos-rejtély): const p = RZ_MODELS.washer(MODEL, 1.2, 1.6, 1.2, false); scene.add(p.body.toThree(THREE, …));
```
Több egyforma tárgy (pl. 12 fa) → egy modellbe vond: `const T = MODEL.model(); T.merge(fa, { t:[x, 0, z] })…` – így
színenként egyetlen rajzolási hívás lesz, ez kell a mobilos 30 kép/mp-hez.
Üveg áttetszőn: a `material(hex, szín)` második paramétere a színnév – `szín.startsWith('glass')` → `transparent:true, opacity:0.5`.

## 3. A háttér (világ) egy hívással

```html
<!-- a 2. pont szkriptjei után -->
<script src="js/3d/szelektalj-modellek.js"></script>   <!-- nem kötelező: ha itt van, a réten almafák nőnek -->
<script src="js/vilag/vilag-modellek.js"></script>
<script src="js/vilag/vilag-fold.js"></script>
<script src="js/vilag/vilag.js"></script>
```
```js
renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true;   // mint a játékokban
const V = beecoVilag(THREE, scene, { island: true, meadow: { inner: 7 } });
// a képkocka-ciklusban:
V.tick(dt, camera);            // felhők sodródnak, madarak repülnek, szélkerék forog, a nap a kamera felé fordul, minőség-őr mér
V.setTime('alkony');           // 'nap' | 'alkony' | 'este' – ég, köd, fények (csak palettaszínek)
V.setQuality('B');             // 'B' | 'C' – kézi váltás (a minőség-őrt is kikapcsolja: quality:'B' vagy 'C' az opciókban)
V.dispose();                   // mindent eltávolít és felszabadít (pálya-váltáskor)
```

**Opciók** (mind elhagyható): `quality` `'auto'` (alap: C + minőség-őr) | `'B'` | `'C'` · `onQuality(q, fps)` ·
`sky` · `sun` · `clouds` (db, alap 14) · `islands` (lebegő szigetek) · `birds` · `ground` (füves sík – alapból akkor, ha
nincs sziget) · `groundSize` · `island` (`true` vagy `{ R, x, z }`) · `meadow` (`true` vagy `{ inner, outer, trees,
bushes, tufts, flowers, free(x, z) }` – a `free` a játéktér szabadon hagyandó részét adja meg) · `lights` (a
`DS.light.outdoor` nap- és égbolt-fénye; kapcsold ki, ha a játéknak saját fénye van) · `shadowBox` · `fog` · `time` ·
`seed` (más mag = más, de ismételhető elrendezés) · `skyR` (az égbolt sugara; a kamera `far` értéke ennél nagyobb legyen).

**Visszaad:** `root`, `groups` (`sky`, `sun`, `clouds`, `islands`, `birds`, `lights`, `ground`, `island`, `meadow`),
`lights.{hemi, sun}`, `setQuality`, `setTime`, `tick`, `dispose`, és a közös segédek: `toon(szín)`, `model3(modell, árnyék)`
(modell → Three-csoport a világ cel-árnyalásával), `extra(obj)` (saját C-ráadás felvétele).

**Minőség-szintek** (`docs/rajzolas.md` 4.):
* **B** – ég (háromsávos, mézes horizont), nap, 3D felhők, 3 lebegő sziget, füves talaj / sziget, fák és bokrok.
* **C** – B + madárraj, szélkerék, házikó, még 2 sziget, nap-udvar, 3D fűszálak, kövek, virágok.
* **Minőség-őr** (`quality:'auto'`): 2 mp bemelegedés után 5 mp-ig méri a képfrissítést; 40 kép/mp alatt B-re vált.
  A rejtett lap vagy szünet (fél mp-nél hosszabb kihagyás) újraindítja a mérést.

## 4. B szint – emlékeztető (`docs/rajzolas.md` 2.)

* **300–1 200 háromszög** tárgyanként (a teszt 50 alatt és 2 000 felett hibát ad, a sávon kívül figyelmeztet).
* Fő test **letört élekkel** (`chamferBox`), körök **12–16 szegmensből**, jellegzetes részletek külön elemként.
* **4–6 lapos szín** az `ART.MAT` palettából (`'steel:1'`), textúra nincs; tartalom-szín (kuka) is palettából: `MODEL.hexOf('blue:1')`.
* Valódi méret, **Y fel, +Z = eleje, talp y = 0** (a Hűtő-mester tárgyai kivételek: az elejük −Z, a fal síkja z = 0).
* Fény-tanulság: a tiszta fehér a cel-fényben kiég → test `white:2`, kiemelés `white:1`, világos tárgyon sötét keret.
* A világban csak `DS.world`, `DS.light`, `ART.MAT` szín – a teszt a nyers hex színt kiszűri.
* Az **F stílus** (9. pont) külön, választható megjelenés: ott a kör legfeljebb 8 oldalú, és a paletta más. A B szint szabályai nem változtak.

## 5. Új modell felvétele

1. A builder a megfelelő `web/js/3d/…-modellek.js` fájlba (vagy új fájlba ugyanazzal a mintával: `(K, …) => modell`).
2. Egy tétel a `web/js/3d/katalogus.js`-be: `id`, `group`, `name`, `desc`, `variants: [ v('címke', 'MÁSOLHATÓ HÍVÁS', () => …) ]`.
3. `node tests/check-3d.js` – megépíti, számol, és ellenőrzi, hogy a másolható hívás ugyanazt adja.
4. Nézd meg a galériában (`web/modellek.html#az-id`), ≤ 3 javító kör.

## 6. Ellenőrzés

* `node tests/check-3d.js` – minden modell és változat: háromszögszám, NaN-mentes csúcsok, színek, a hívás egyezése;
  a `vilag` fájlok szintaxisa, hossza (≤ 200 sor) és a nyers színek tilalma.
* Böngésző ablak nélkül: `node tools/jatek-foto.js cfg.json` (`"path":"/modellek.html#rz-washer/1"` vagy `"/vilag.html"`);
  a lapok `window.GALERIA.show(id, változat)` és `window.VILAG_DEMO` segédet adnak a képernyőképhez.

## 7. Ismert korlátok

* A játék beállítása (sRGB kimenet + nyers palettaszín) a sima színű felületeket erős napfényben kivilágosítja (a méz-sziget
  oldala, a fehér gépek). Ez a játék jelenlegi kinézete – a galéria szándékosan ugyanígy mutatja; csak a galéria saját
  kis szigete kap lineáris színt.
* A `szelektalj-modellek.js` (217 sor) és a `rezsi-modellek.js` (247 sor) 200 sor fölött van – a játék eredetijével
  együtt érdemes kettébontani (pl. kukák / pálya-tárgyak; konyha-fürdő / gépészet).
* Néhány kis tárgy (termosztát, vízóra, érme, lámpa, házikó) a B-sáv alatt van – kicsik, ez rendben van, de a teszt jelzi.


## 8. Közösségi Kaptár – a közösség 3D otthona (`beecoKaptar`)

A beeco Kaptár platform (önkéntes-közösség) és a beeco.hu közös 3D jelenete. **Adatból épül**: nincs külön, kézzel
táplált tartalom – a rajok, a tagok, az útiterv, az események és a köszönetek ugyanazok, mint a 2D felületen.
Élő bemutató mintaadattal: **`web/kaptar3d.html`**.

```html
<!-- three r128 · ds · art · model-kit · vilag (3 fájl) · kaptar-modellek · kozosseg-modellek · kaptar-jelenet · orbit -->
```
```js
const KP = beecoKaptar(THREE, scene, adat, { quality:'auto', time:'nap', mozgas:!csokkentettMozgas });
KP.tick(dt, camera);                                   // képkockánként (a világot is lépteti)
const sel = KP.pick(ndcX, ndcY, camera);               // koppintás → { tipus, id, cim, adat, hol:[x,y,z] } vagy null
KP.kiemel(sel);                                        // fénygyűrű a kijelölt alá
KP.lista                                               // minden kijelölhető tárgy – a 2D tartalék-listához, ugyanabban a sorrendben
KP.frissit(ujAdat); KP.dispose();
```
`adat = { rajok:[{ id, nev, tagok:[{ id, nev }], egeszseg:0..1|null, sajat }], jovo:[{ id, cim, allapot:'kesz'|'most'|'jon' }],
esemenyek:[…], koszonetek:[…], viccek:[…], retro:{ cim }|null }` – minden mező elhagyható.

**Elrendezés:** középen a jövő tornya (emeletenként egy mérföldkő), gyűrűben a rajsejtek ajtóval befelé (a raj egészsége a
sejt alatti gyűrű színe ÉS jel a táblán: ● jó, ◆ figyelni, ▲ segítség kell), a tagok méhei a sejt fölött (rajonként ≤ 8),
kint az eseménykút, a vicc- és a köszönőfal, balra a kikötő (havi retró), elöl a kapu. A rét csak a peremen nő, és szabadon
hagyja a kaput és a kikötőt.

**Hozzáférhetőség (kötelező a beépítéskor):** a vászon mellett mindig legyen 2D lista ugyanazokkal a tárgyakkal (`KP.lista`),
billentyűzettel elérhető gombokkal; csökkentett mozgásnál `mozgas:false` és ne forogjon a kamera magától; WebGL nélkül
csak a lista jelenjen meg.

**Termék-projektben (Vite):** a fájlok a csomagban vannak (`@beeco/design-system/web/js/...`). A `three` r128-at a projekt
adja (`npm i three@0.128.0`, `window.THREE`), a szkripteket `?url` importtal, sorban töltse be (saját domainről – a CSP így
nem kell lazítani). Példa: a Kaptár `src/components/kaptar3d/`.


## 9. F stílus – low poly, „Méz és olíva” (JAVASLAT, `docs/javaslatok/44-f-stilus-3d.md`)

Választható megjelenés a B szint mellé: kevés, nagy, szabályos lap, egyetlen fénybeállítás, kis paletta. **Aki nem hívja,
nem kapja** – a `MODEL`, az `ART.MAT`, a `DS.world` és a meglévő játékok változatlanok. Nézd meg: `web/modellek.html#f-sample`,
a „Stílus” váltóval bármelyik régi tárgy is megnézhető F-ben. **Az irányelvek képekkel** (szín, forma, csempe, fény, állapot,
mozgás, játékfelület, és hogyan frissíts egy játékot F-re): `docs/jatek-iranyelvek.md`.

```html
<!-- three r128 · art · model-kit · (ds – csak az átöltöztetéshez) · 3d/f-stilus · 3d/f-modellek · (3d/f-haztartas – a háztartási gépekhez) -->
```
```js
const K = F_STYLE.K;                                       // ugyanaz az API, mint a MODEL, F szabályokkal
scene.add(F_MODELS.tile(K).toThree(THREE));                // a toThree alapból az F anyagot adja, árnyékkal
scene.add(F_MODELS.tree(K, { mood:2 }).toThree(THREE));    // mood: 0 szomjas · 1 rendben · 2 jól van
const rig = F_STYLE.lights(THREE, scene, { radius:10, cameraAz:41 });   // egyszer; rig.aim(közép, sugár, kameraIrány°) újraigazít
F_STYLE.reskin(() => SZ_MODELS.bin(MODEL, 'papir', MODEL.hexOf('blue:1')));   // meglévő tárgy F-ben (előnézet)
F_STYLE.withSeason('osz')                                  // készlet őszi lombbal ('tel' is van); vagy tárgyanként { season:'osz' }
```

| Szabály | Érték (`F_STYLE.RULES`, `F_STYLE.LIGHT`) |
|---|---|
| Henger, forgástest | legfeljebb **8 oldal**; kúp **7**; tórusz csöve 5 |
| Gömb | szabályos ikoszaéder: **80 lap**, apróságnál 20 – elforgatva és lapítva, soha nem gyűrve |
| Paletta | 21 színszerep (`F_STYLE.BASE`); az Ősz és a Tél csak a füvet és a lombot hangolja, a fenyő olíva marad |
| Tónus | `'szerep:0…3'`: 0 világos (krém felé), 1 alap, 2 árnyék, 3 mély (az árnyék lilás tinta felé megy, nem fekete felé) |
| Fény | meleg nap 0,76 a kamerától 75°-kal balra, 43° magasan; ég–talaj visszfény 0,24; derítés 0,1 |
| Anyag | `MeshStandardMaterial`, matt, lapos árnyalás, 8% saját szín |
| Csempe | 1 főszereplő · 2 kísérő · 3 apróság · szórás (`F_MODELS.sampleTile`) |
| Keret | tárgy 8–2 000 △, minta-jelenet ≤ 8 000 △ (a teszt méri; az apróság is lehet tárgy) |

**Állapot a tárgyon:** a fa lombja és a kuka szintcsíkja mutatja az állapotot. Mozgatáshoz kérd a részeket:
`F_MODELS.bin(K, { fill:0.5, parts:true })` → `{ body, lid, level, over, pivots }`. A részek a saját forgáspontjukhoz mérve
épülnek: tedd a csoportot a `pivots[név]` helyre, és ott forgasd (fedél: X körül) vagy méretezd (szintcsík: Y mentén).

**Új F tárgy:** builder a `3d/f-modellek.js`-be (`function nev(K, o)`), a színek a `pal(K, o)` szerepeiből; a katalógusban
`style:'F'` (jelenetnél `scene:true`). Ha a fájl betelt (≤ 200 sor), új fájl bővítse az `F_MODELS`-t, mint a `3d/f-haztartas.js`
(a közös segédek: `F_MODELS.shape`; a `f-modellek.js` után töltsd be). Ismétlődő részek (küllős kerék, peremes cserép alátéttel, hajtott levél): `3d/f-parts.js` → `F_MODELS.shape.spokeWheel / plantPot / leaf`; rögtön a `f-modellek.js` után töltsd be, és hívás közben érd el (`FM.shape.leaf`), ne betöltéskor. Kapcsolható tárgynál `opts.on` mutassa az állapotot a tárgyon. **Nyitott:** a mozgás szabálya az irányelvekben eldőlt (2026-12-07: pattan/billen/ugrik jelentéssel, rugós állapotváltás, a növény kinő, a tárgy lehuppan, csak a főszereplő lélegzik), de a készletben még nincs kódja; Ági jóváhagyása; mérés valódi telefonon.


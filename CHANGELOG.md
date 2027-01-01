# A beeco design system változásai (régi neve: beeco-jatek-kit)

A kit verziószáma a `VERSION` fájlban van, **szemantikus verziózással** (FŐ.MELLÉK.JAVÍTÁS):

* **JAVÍTÁS** (1.0.**1**) – hibajavítás, új matrica/piktogram, szövegjavítás a szabálykönyvekben; semmi nem változik, amire egy játék épít.
* **MELLÉK** (1.**1**.0) – új lehetőség (új eszköz, új `ds-` elem, új token), ami a meglévő játékokat nem érinti.
* **FŐ** (**2**.0.0) – olyan változás, ami miatt a játékokban is módosítani kell (átnevezés, törlés, más viselkedés). Ezt kerüljük
  (lásd `CLAUDE.md`: csak bővítünk), és ha mégis kell, itt írjuk le, mit kell a játékokban átírni.

**Kiadás menete:** a lenti „Készül” rész tételei kerülnek az új verzió alá → `VERSION` átírása → commit + push a kitben →
a játékokban `node ~/CLAUDE/beeco-jatek-kit/tools/kit-sync.js .` (ez beírja a projekt `KIT-VERZIO` fájljába az új verziót).
Hol tart egy játék? `node ~/CLAUDE/beeco-jatek-kit/tools/kit-sync.js <projekt> --check` – kiírja a projekt és a kit verzióját.

## Készül

* **Új szabálylap: `docs/visszatero-hibak.md`** – a 3D játékvilág visszatérő hibái 21 szabályban (tér és tárgyak, kattintás és visszajelzés, felület és szöveg, feladatok),
  mindegyikhez ellenőrzés és valódi példa (Kristóf próbája, 2026-12-30). Közös fájl, a `kit-sync` viszi a játékokba; a `beeco-jatek` és a `beeco-jatektervezes`
  skill a rövid változatát tartalmazza.
* **Javítás:** a telefonos teljes menüben 375 px alatt kisebb az ikon melletti köz, így a hosszú menüpontnév (pl. „Nyereményjátékok”)
  linuxos betűrajzzal sem törik szó közben.
* **Játékok, `web/sw.js`:** a JS és a CSS is „hálózat előbb” (4 mp türelem, net nélkül a tárból), `cache:'no-cache'` kéréssel.
  Addig kiadás után az első megnyitás régi programot futtathatott az új adatokkal. A hatás a javítást követő kiadástól látszik,
  mert az első még a régi `sw.js`-sel indul. Nagyon lassú neten egy betöltés legfeljebb kb. 4 mp-cel később indulhat.
* **Új őr:** `tests/check-sw-release.js` (közös fájl, a `kit-sync` viszi a játékokba).
* **Offline mód: a Three.js helyi példánya** (`js/lib/three.min.js`) felkerül az offline-listára (`tools/sw-lista.js`); a cdnjs-es példányt csak az a játék tölti
  le előre, amelynek nincs helyi példánya, és ahol van, ott a `web/sw.js` a külső helyett is azt adja (rendezvényen, ahol van Wi-Fi, de nincs internet, a játék
  nem várhat a cdnjs-re). Az őr ezt is nézi. A gyorstár működése, ára és korlátai: `docs/offline-es-ci.md`.
  * **Szinkron után a játékban:** `node tools/sw-lista.js`. Több játékban saját kihagyás állt a `tools/sw-lista.js`-ben: szinkron előtt át kell tenni a projekt
    `tools/sw-lista.config.json` fájljába (`skipPrefix`).
* **Játékokban született javítások visszahozva a közösbe** (a játékok viselkedése nem változik, csak a szinkron nem írja felül őket):
  * `web/sw.js`: a tárból vett válasz blobból épül (szemétgyűjtéskor nem szakad meg a betöltés), és 5xx szerverhibánál a tárolt példány jön. Új próba: `tools/sw-gc-check.js`.
  * `web/js/bevezeto.js`: a bevezető csak bezárás után számít látottnak.
  * `web/js/art/art.js`: `ART.style.line / edge / shadowColor` (F bőr), megadás nélkül a kép változatlan. `web/js/3d/f-stilus.js`: `opts.known`, `isGlass`.
  * `tools/smoke.js`, `tools/jatek-foto.js`, `tools/headless.js`: nem marad árva Chrome, az új oldalt várja meg, Linux/CI-n is elindul.
  * `tests/check-i18n.js`: a játékfelület (`ds-hud.js`) `T('…')` kulcsait is nézi.
* **`kit-sync`: projekt-kivételek.** A projekt `KIT-KIVETEL.json` fájljában felsorolt közös fájlt a szinkron nem írja felül.

## 1.65.0 – 2026-12-23

* **Telefonos menü, tömör listakártya, tömör oldalfej** (Javaslat 54, jóváhagyva 2026-12-23; MELLÉK, csak bővítés, alapból kikapcsolva): `AppShell drawer="full"` (teljes szélességű, kétoszlopos menü), `NavItem.count` / `countLabel` (számláló), `DataTable cards="compact"` + `meta.cardCell`, `meta.card: 'line' | 'footer'`, `PageHeader` / `ListPage phone="compact"` (a leírás ⓘ súgóban), `.bc-hide-phone`.

## 1.64.1 – 2026-12-22

* **`tailwind-merge`: a keretvastagság nem vész el** (JAVÍTÁS): a `@beeco/design-system/tailwind-merge` ismeri a preset `hair` és `base` vastagságát a `border`, `border-x/y/s/e/t/r/b/l` és `divide-x/y` osztályokon. Eddig színnek vette, ezért a `cn('border-t-base border-accent')` eredménye `border-accent` volt. A nevek a tokenekből jönnek. Teszt: `tests/check-twmerge.js` (a valódi `tailwind-merge` csomaggal). A kerülőutak (`border-t-[length:var(--bc-bw-base)]`) visszacserélhetők.
* **Registry `dialog` és `alert-dialog`: bezárás után visszatér a fókusz** (JAVÍTÁS): az állapotból, trigger nélkül nyitott ablak után a fókusz a lap elejére esett. Most a nyitó elemre tér vissza, `autoFocus` mezővel és menüpontból (almenüből is) nyitva is. A trigger, a hívó `onCloseAutoFocus`-a és az app saját fókusza elsőbbséget élvez. Korlát: a Safari egérkattintásra nem ad fókuszt a gombnak, ott az állapotból nyitott ablaknál a hívó adja meg a célt (`registry/README.md`). Új hook a DS-ben: `useDialogReturnFocus`. A projektekben a két elemet a DS-emelés után újra kell telepíteni. Almenüből nyitva a DS saját React-ablakai is a legkülső menü nyitógombjára térnek vissza. Teszt: `registry-dialog` tesztlap (14 forgatókönyv), amely a registry valódi forrását futtatja és típusellenőrzi.
* **Registry-leírás** (JAVÍTÁS, csak szöveg): miért üres az `alert-dialog` `registryDependencies` mezője (`registry/README.md`).
* Új fejlesztői függőségek a tesztekhez (a projektekbe nem települnek): `tailwind-merge`, `class-variance-authority`, `@radix-ui/react-alert-dialog`.

## 1.64.0 – 2026-12-21

* **`@beeco` shadcn-registry: +3 elem** (Javaslat 53, 3. lépés, Kristóf, 2026-12-21; MELLÉK, csak bővítés): `tooltip` (`bc-tooltip`), `checkbox` (DS-atom kinézet, `IcOk` pipa, 44 px érintés), `alert-dialog` (`bc-scrim`, a gombok a registry `button` változatai – azt előbb telepítsd). Az őr import-listája engedi a `@/components/ui/button`-t. Összesen 8 elem.
* **Kevesebb doboz** (Kristóf kérése, 2026-12-17; Javaslat 52, A változat jóváhagyva 2026-12-21; MELLÉK, a kinézet változik): a nem kattintható tartalmat alapból térköz és halvány vonal tagolja, nem keret. Új: `.bc-card.is-bare`, `.bc-section-head`, `.bc-stats.is-flat`; a `.bc-divided` vonala 1 px. A FormSection, InfoCard, ChartCard, DetailPage, Dashboard és ListPage alapból keret nélküli; a régi kinézet a `framed` prop (FormSection, InfoCard, ChartCard). Szabály: `docs/termek-arculat.md` 6/B. A keret nélküli grafikonban a „Hogyan olvasd?” és az „Adattábla” fölött nincs külön vonal. A munkafelület (AppShell) méhsejt- és évszakmintája halványabb, mert a szöveg most közvetlenül rajta áll. Mérés: új „Doboz” (P3) lelet. **Frissítéskor nézd át** azokat az oldalakat, ahol ezek a sablonok egymás mellett vagy kártyában állnak.

## 1.63.0 – 2026-12-21

* **`@beeco` shadcn-registry – 5 elem** (Javaslat 53, 2. lépés, Kristóf: „Mehet a 2. lépés”, 2026-12-21; MELLÉK, csak bővítés): `registry.json` + `registry/beeco/` → `dist/r/<elem>.json` (`tools/registry-build.js`, a `build` és a `test` része). Elemek: `button` (shadcn- és beeco-nevek: default/primary, destructive, outline/secondary, ghost, **link** = tinta aláhúzás, `size` default/md, sm, lg, icon), `input` (`bc-input`), `dialog` (bezáró gomb neve a `@/lib/ui-labels`-ből), `select`, `tabs`. Mind a meglévő `bc-` elemekre épül, új kinézet nincs. Őr: `tests/check-registry.js` (import-lista, függőségek, Animate UI tilalom, ismert DS-osztályok és ikonok, nincs beégetett felirat). Telepítés egy projektbe: `npx shadcn@4.24.1 add ./node_modules/@beeco/design-system/dist/r/button.json` (feltétel: `components.json` `cssVariables: true`, `@/` import-alias és `@/lib/utils` `cn` a beeco tailwind-merge beállítással). A shadcn/ui MIT-szövege: `registry/LICENSE-shadcn.md` (a `dist/r/` mellé is).
* **shadcn-híd és mozgás-preset – próba** (Javaslat 53, Kristóf: „Mehet a próba”, 2026-12-21; MELLÉK, csak bővítés, opt-in): `@beeco/design-system/css/shadcn.css` (a shadcn/ui CSS-változói a beeco-szerepekre, `--radius` = `--bc-r-m`, `--chart-1..5` = adatpaletta), `@beeco/design-system/tailwind-shadcn` (Tailwind 3-as preset a beeco preset után: `bg-primary`, `text-muted-foreground`, `border-input`, `ring-ring`…), `@beeco/design-system/motion` (`beecoMotion`: a `--bc-t-*`/`--bc-ease-*` másodpercben, túllövés nélküli rugó, `reducedMotion: 'user'`, Animate UI-tempó 0,67). Névütközés: a shadcn `accent` is a méz marad (a beeco-név nem változhat), csak az `accent-foreground` új. A meglévő fogyasztókat nem érinti, amíg nem importálják.
* **Egyszínű logó méz háttérre** (Kristóf döntése, 2026-12-14; Javaslat 51; MELLÉK): új fájlok a `web/assets/brand/` alatt: `logo-egyszinu.svg` (vektoros mester) és `logo-egyszinu.webp` (512 × 313, a `logo.webp`-vel azonos vászon). A Brand Book *Logó*, *Letöltések* és *Partnerarculat* oldala, a social- és a partnercsomag is a három változatot adja. Új katalógus-tétel: `logo-mono`. A témával magától váltó logóelem nem változott.

## 1.62.0 – 2026-12-15

* **PPT-sablon a Brand Bookban + megszólítás csatornánként + CI-karbantartás** (2026-12-15, Kristóf kérése; MELLÉK): (1) a Brand Book *Social- és irodai sablonok* oldalán új „Prezentáció (PowerPoint)” rész letöltéssel, a *Letöltések* oldalon „Prezentáció” csoport (`beeco-sablon.potx`, `OLVASS.md`), a „Betűk” alatt az Open Sans TTF-ek is (a Brand Book a `web/assets` kívüli fájlt a tükörbe teszi – `tools/docs/gen.js`); (2) a *Hang és személyiség* oldal szabálya: közösségi csatornán tegezünk, intézményin (önkormányzat, cég, befektető, sajtó, B2B) magázunk (Kristóf döntése), a sablonok ellenőrzőlistája is ezt mondja; (3) GitHub Actions a Node 24-es főverziókra (`checkout@v5`, `setup-node@v5`, `cache@v5`, `upload-artifact@v6`), a CI Node 20 → 22 (a Node 20 támogatása lejárt).
* **Két DS-repó, szinkronban** (2026-12-15, Kristóf döntése; MELLÉK, csak dokumentáció): ami az app, az a Flutter DS-ben (`hegebeeco/beeco-ds-flutter`), minden más ebben a nyilvános repóban; a Flutter DS a tokeneket a legfrissebb kiadásból szinkronizálja, a lemaradást az ottani `tokens-sync` CI-őr jelzi. Leírás: `docs/rendszer.md` „Hol mit találsz”.
* **Hivatkozások a megszűnt Netlify-oldalakra** (2026-12-15; JAVÍTÁS, csak szöveg): a `beeco-brandbook` és a `beeco-design-system` Netlify-oldal megszűnt (szándékos törlés). A `CONTRIBUTING.md` a repóban lévő forrásra mutat (`docs-site/ds/`), a `docs/allapot-es-fejlesztesek.md`, a `CLAUDE.md`, a `netlify.toml` és a `netlify.docs-ds.toml` fejléce, valamint a `beeco-ds` skill jelzi a megszűnést. A konfigok és az építő (`tools/docs*`) változatlanok: az oldalak a repóból újraépíthetők (`npm run docs:build`).
* **PowerPoint-sablon (PPT DS)** (2026-12-15, Kristóf kérése: „csináljuk meg a beeco PPT DS-t a repóból”; MELLÉK, csak bővítés): új generált kimenet, `dist/ppt/beeco-sablon.potx` – a téma színei és betűi a tokenekből (tinta, felület, háttér, sötét háttér + a 6 első kategória-adatszín; Lalezar cím, Open Sans szöveg), 16 diaelrendezés (Üres, Cím, Fejezet, Tartalom + kiemelés, Csak cím, Két hasáb, Nagy számok, Grafikon + magyarázat, Táblázat, Kép + szöveg, Teljes kép, Méhes kiemelés, Zárás; a cím-, fejezet- és zárólap sötétben is), 15 mintadia a szabályokkal a jegyzetekben. Építő: `tools/ppt-build.js` (`npm run build` része, `--check` a `npm test`-ben; determinisztikus kimenet); őr: `tests/check-ppt.js` (téma = tokenek, csak DS-szín és -betű, ≥ 15 pt, magyar nyelv, elrendezések). A logó és a méhek a grafikai katalógusból jönnek (csak aktív, nem tiltott rajz). Telepíthető betűk: `web/assets/fonts/OpenSans-{Regular,Italic,SemiBold,Bold,BoldItalic}.ttf` + `OFL-*.txt` (a Lalezar TTF már megvolt). Leírás: `docs/prezentacio.md`, `dist/ppt/OLVASS.md`. Új fejlesztői függőség: `pptxgenjs`, `jszip`, `sharp`.
* **PPT DS: a deck-szabályok átvezetése** (2026-12-15, Kristóf szabályai alapján; MELLÉK): minden konténer szögletes (kártya, adatkártya, fejezetszám-doboz, felcím- és CTA-címke; a `check-ppt` csak téglalapot és vonalat enged); kevés méh: csak a szuperhős (`bee-inbox-motivation`) és a sima méh (`bee-simple`), az építő mást nem enged (`ENGEDETT_MEHEK`); a Zárás (világos és sötét) új rendje: a logó alatt a záró fotó képhelyőrzője (`foto`, a `check-ppt` őrzi), jobbra köszönet, elérhetőség, CTA – méh nélkül; megszólítás: intézményi anyagban magázás, közösségiben tegezés (jegyzetek, `docs/prezentacio.md`). Javítás: a kép- és táblázat-helyőrzők típusa (`pic`, `tbl`) mostantól bekerül a fájlba (a pptxgenjs kihagyta).
* **Brand Book diasablon szögletesre** (2026-12-15, Kristóf kérése; MELLÉK): a `brandbook/sablonok/dia.html` diáin a felcím, a kártya, a CTA, a fotó- és helyjelölő doboz és a felsorolásjel szögletes (`sablon.css`, csak a `.sb-dia` alatt – a poszt- és plakátsablonok nem változnak); a mintaszöveg a megszólítási szabályt követi.
* **Betűlicencek a letölthető sablon-csomagokban** (JAVÍTÁS): a Brand Book két ZIP-je (`beeco-sablonok.zip`, `beeco-partner-csomag.zip`) a betűkkel együtt az `OFL-Lalezar.txt` és az `OFL-OpenSans.txt` fájlt is viszi (`tools/docs/gen.js`); az OLVASS-EL betűsora a TTF-ekhez igazítva. Kinézet, token és API nem változik.

## 1.61.0 – 2026-12-08

* **Weboldal-szerepek + reszponzív tipó** (2026-10-30, Kristóf kérése: a weboldal a DS-ből dolgozzon, egységes és mobile first; MELLÉK): (1) hat új termékbőr-szerep a weboldalnak – `surface-deep`, `surface-deeper`, `on-deep`, `line-deep`, `accent-ink`, `surface-paper` (világos + sötét, kontrasztpárokkal; a Dartban nem kötelezők, így a meglévő `BeecoRoles(...)` nem törik); egy új primitív: `honey-ink` (#8A6A00, mézszínű szöveg világos alapon 4,8:1, a `honey-deep` 2,1:1 volt); (2) a 13 eddig csak-Webflow változó rendezve: 2 szerep ugyanazon a néven (`bc-accent-ink`) vagy új néven, a többi alias (`aliasok` a `webflow-valtozok.json`-ban); (3) `typeScale`: 10 reszponzív betűméret-lépcső mobile first (`--bc-type-*`, telefon az alap, @media min-width sm/md/lg), a Webflow „Tipográfia” kollekció mai értékeiből rögzítve (vizuális változás nincs), `tipografia` a `webflow-valtozok.json`-ban; (4) `tests/check-weboldal.js`: alias- és tipó-őr (felfelé nem csökkenhet, törzs ≥ 16 px telefonon). Törés nincs: semmi nem lett átnevezve vagy törölve.

## 1.60.0 – 2026-12-07

**3D kezdőjáték a sablonban (Javaslat 49, állapot: javaslat).** MELLÉK, csak bővítés: a 2D sablon és a meglévő hívások nem változnak.

* **Új játék 3D-ben:** `node tools/uj-jatek.js <mappa> "<név>" "<leírás>" --3d` – a `sablon-3d/` réteg kerül a projektbe: „Keresd meg!” mintajáték F stílusú szigeten, `DS.hud` kerettel, `F_MOTION` mozgással, bekötött telefonos mérővel (`?meter=1`) és `meter.config.json`-nal.
* **`DS.hud`:** a Menüben választható „Beállítások” gomb (`menu.onSettings`); a váz a rajta kívüli ablak fókuszát nem viszi el; `hud.refresh()` – a nyitott Menü újraolvassa a hang állapotát.
* **`tools/uj-jatek.js`:** ha a névben számjegy vagy % van, illetve a névben vagy a leírásban egyenes idézőjel, aposztróf vagy fordított perjel, előre megáll (eddig félúton állt meg, vagy hibás kódot írt).
* **A kezdőjáték 3D nélkül:** ha a WebGL nem indul el, üres lap helyett üzenet jelenik meg.
* **`KIT-FILES.json`** a közös fájlok között: a projektbe is átkerül, így a `tools/game-audit.js` ott is meg tudja különböztetni a készlet és a játék saját fájljait. A `kit-sync.js --vissza` ezt a fájlt nem írja vissza a kitbe.
* **Teszt:** `tests/check-starter3d.js`; a `tests/check-hud.js` a „Beállítások” gombot is nézi.

**Játéktervezési folyamat: új `beeco-jatektervezes` skill (dokumentáció, nincs token- vagy API-változás).** Kilenc fázis kapukkal (brief → koncepció → játékterv → prototípus → vertical slice → gyártás → játékteszt → kiadás → utóélet), szigorúsági szintek és sablonok (`.claude/skills/beeco-jatektervezes/`). A `beeco-jatek` skill és a `docs/jatektervezes.md` erre mutat; a sablon `docs/jatekterv.md`-je és új `docs/dontesek.md`-je a kapudöntéseket rögzíti.

## 1.59.0 – 2026-12-07

**Web DS szabályai a fő ágon (dokumentáció, nincs token- vagy API-változás).** A beeco.hu webes DS-e eddig csak a `web-tokenek-tipo` ágon élt:
* `docs/web-ds.md` (v2-es szabálykönyv: atomok → molekulák → organizmusok → sablonok, Webflow-komponensek azonosítóval) és a frissített `docs/weboldal.md`.
* Javaslatlapok: 29, 30, 32–43 és az új 45 (`45-szolgaltatas-sor.md`; a munkaágon 44-es volt, de a 44-es szám a fő ágon már a 3D F stílusé). A `docs/javaslatok/README.md` táblázata és a következő szabad szám (46) frissítve.
* `weboldal/web-ds/` (`ds-lint.cjs` R1–R12, `organisms.py`, katalógus, migrációs tervek, fehér piktogramok) és a közös webes fájlok: `weboldal/kozos/regi-oldalak-ds.css`, `csuszka-potty.js`, `kepnezo/`, `logosor/`.

**Játékfelület, mozgás és mérés a 3D játékokhoz (Javaslat 46, 47, 48; állapot: javaslat, Ági jóváhagyása később).** MELLÉK, csak bővítés: a meglévő `ds-` elemek, a `DS.motion`, az `F_STYLE`, az `F_MODELS` és a játékok változatlanok; név nem tűnt el, új token nincs.

* **Játékfelület (46):** `web/css/ds-hud.css` + `web/js/ds-hud.js` (`DS.hud`): közös váz öt hellyel (Menü bal fent, pont és idő jobb fent, méh buborékkal bal lent, fő gomb jobb lent, visszajelzés fent középen), hat állapot (bevezető, játék, jó válasz, „Majdnem!”, Menü, kör vége), és a „Lapolt” bőr formái: letört sarok (`ds-cut`), hatszög a piktogram mögött (`ds-ghud-hex`), vastag olíva körvonal a koppintható elemen (`is-tap`), vékony, halvány a többin. Az idő a jeleneten is látszik (`ds-ghud-sky`). Az osztályok előtagja `ds-ghud-`, mert a `ds-hud` a 2D képernyő-váz meglévő sora (az érintetlen). Bemutató: `web/jatekfelulet.html` (fektetett telefonon `?full=1`). Teszt: `tests/check-hud.js`.
* **Mozgáskészlet (47):** `web/js/3d/f-motion.js` (`F_MOTION`): pattan, billen, ugrik, rugós állapotváltás, kinő, lehuppan, lélegzik; a számok az `F_MOTION.RULES`-ban; „Kevesebb mozgás” mellett minden áll. Egy táblázatban a 3D, a felület (2D, `DS.motion`) és a hang párosítása: `docs/mozgas.md`. Bemutató: `web/mozgas.html`. Teszt: `tests/check-motion.js`.
* **Mérés (48):** `web/js/ds-meter.js` (`DS.meter`, a játék címe után `?meter=1`), `tools/game-audit.js` (böngészős mérés gépen: arculat-megfelelés és teljesítmény, két pontszám), `web/meres.html` (mérőlap: a telefon alapszintje 1, 7 és 19 szigettel). Módszer, keretek és telefonos menet: `docs/jatek-meres.md`. Teszt: `tests/check-meter.js`. A mérő nem küld adatot sehova.
* **Irányelvek:** a `docs/jatek-iranyelvek.md` 0., 8., 9., 11., 12., 13. pontja frissült, új 9a. pont a mérésről; a kalauz (`web/kit.html`) három új csempét kapott. Mind a `KIT-FILES.json` „sync” listáján.
* **Nyitott:** Ági jóváhagyása (Lapolt formák, mozgás); egyik sem futott még valódi játékban és valódi telefonon; a referencia-telefonok és a javasolt keretek jóváhagyása HIÁNYZIK.

## 1.58.0 – 2026-12-07

**F stílus: low poly, „Méz és olíva” – választható 3D-megjelenés a B szint mellé (Javaslat 44, `docs/javaslatok/44-f-stilus-3d.md`, állapot: javaslat).** MELLÉK, csak bővítés: a `MODEL`, az `ART.MAT`, a `DS.world` és a meglévő modellek változatlanok; név nem tűnt el.

* **Új fájlok:** `web/js/3d/f-stilus.js` (`F_STYLE`: paletta évszakokkal, szabály-számok, anyag, fény, F készlet `F_STYLE.K`, meglévő tárgy átöltöztetése `F_STYLE.reskin`) és `web/js/3d/f-modellek.js` (`F_MODELS`: csempe, lombos fa három állapottal, fenyő, bokor, palánta, fűcsomó, virág, gomba, szikla, farönk, felhő, magaságyás, locsolókanna, komposztáló, kuka szintcsíkkal és nyitható fedéllel, minta-sziget).
* **F háztartás:** `web/js/3d/f-haztartas.js` 15 háztartási géppel bővíti az `F_MODELS`-t (lépték: 1 egység ≈ 0,5 m): porszívó, robotporszívó, vasaló, hajszárító, hősugárzó, páramentesítő, kenyérpirító, turmixgép, forrólevegős sütő, szódagép, asztali gép monitorral, nyomtató, játékkonzol, kapcsolós elosztó, okoskonnektor. Az állapot a tárgyon látszik: `{ on:true }` → izzó fűtőszál, világító képernyő, jelzőfény, átbillent kapcsoló. A közös segédek az `F_MODELS.shape` alatt érhetők el (nem builder).
* **Katalógus és galéria:** két új csoport: „F low poly (Méz és olíva)” (9 tétel, 32 változat) és „F háztartás (Méz és olíva)” (15 tétel, 32 változat); a `web/modellek.html` „Stílus” váltóval bármelyik meglévő tárgyat megmutatja F-ben (`#id/változat/F`).
* **Teszt:** a `tests/check-3d.js` az F tételeket az F kerettel méri (8–2 000 △, minta-jelenet ≤ 8 000 △); a B tételek kerete változatlan.
* **Játék-irányelvek:** új `docs/jatek-iranyelvek.md` (képek: `docs/jatek-iranyelvek/`): a 3D játékok kinézetének és viselkedésének irányelvei egy helyen, minden szabálynál képpel: szín, forma, csempe, fény és kamera, állapot a tárgyon, mozgás, játékfelület, és hogyan frissíts egy játékot F-re. A játékok arculatának gazdája ez a tároló (Kristóf, 2026-12-07). A mozgáshoz és a játékfelület vázához kód még nincs. Mindkettő a `KIT-FILES.json` „sync” listáján.
* **Dokumentáció:** `docs/3d-vilag.md` 9. pont, `docs/javaslatok/44-f-stilus-3d.md`. Nyitott: Ági jóváhagyása, a mozgás szabálya, mérés valódi telefonon.

* **Három hibajavítás az öKomApp perszóna-tesztjéből** (2026-11-21; JAVÍTÁS, visszafelé kompatibilis – token, `bc-`/`ds-` osztály, export, prop nem változott, `api-check` zöld): (1) **Drawer + Modal rétegsorrend** (`termek/css/bc-reteg.css`): az oldalpanel (`.bc-drawer`, függönye `.bc-scrim.is-drawer`) a `--bc-z-modal` (55) szinten ült, az ablakok függönye (`.bc-scrim`, `--bc-z-overlay`, 50) alatta – a panel részletlapjáról nyitott Modal (és a mentetlen panel bezárásakor a „Elveted a módosításokat?” ConfirmDialog) a panel MÖGÉ került, láthatatlanul. Mostantól a panel és a függönye a `--bc-z-drawer` (40) szinten ül, ahogy a `bc-reteg.css` fejléce is leírta (`drawer < overlay < modal`): az ablak mindig a panel fölött van. A `--bc-z-modal` a teljes képernyős nézőké (Lightbox, StageDialog) marad. Az öKomApp kerülőútja (`.bc-scrim:has(> .bc-modal) { z-index: 60; }`) kivehető. (2) **LocationPicker „Jelenlegi helyem” StrictMode alatt** (`useGeolocation`): a lebontáskor `false`-ra állított „él” jelzőt a felépítés nem állította vissza, így a React StrictMode (fejlesztői mód) kétszeres hatás-futtatása után minden válasz elveszett, és a gomb „Keresem a helyed…” állapotban ragadt (élesben, ahol a hatás egyszer fut, működött). A hatás most felépítéskor `true`-ra állítja. (3) **Combobox opciók neve** (`role="option"`): az opcióknak kimondott neve (`aria-label`) van, a látható felirat – a találat-kiemelés (`<mark>`) szétvágja a szöveget, és nem minden akadálymentességi fa (képernyőolvasó, böngészőügynök) rakta össze megbízhatóan a tartalomból; az „+ Új: „…”” opció neve „Új: „…””. **Tesztek:** `reteg-ablak` (az ablak és a kérdés a panel fölött van – `elementFromPoint`, a Radix `pointer-events` átlátszóságát kikapcsolva; előbb piros, javítás után zöld), `kieg2-hely` (StrictMode: a „Jelenlegi helyem” nem ragad), `valaszto` (minden opciónak neve van, és az a látható felirat). **Új tesztkeret-lehetőség:** a tesztlap első sora `// react-build: dev-react` → fejlesztői React-tel épül (`tools/react-build.js`), mert a StrictMode kétszeres hatás-futtatása csak fejlesztői módban él – a termelési építésű tesztlapok az ilyen hibát nem látták (a `kieg2-hely` lap kapja, őr-próbával: ha a hatás nem fut kétszer, a teszt elbukik).
* **A fenti két hibaosztály többi előfordulása** (2026-11-21; JAVÍTÁS, kompatibilis, ugyanazon az ágon): (1) **StrictMode – a lebontáskor átállított „él” jelző**: a PrizeDrawReveal sorsolása ugyanígy elhasalt fejlesztői módban (a felfedés az első lépésnél kilépett, nem lett nyertes; élesben működött) – a hatás felépítéskor most visszaállítja a jelzőt; a teszt (`kieg2-sorsolas`) előbb piros volt (8 eset bukott), javítással zöld. (2) **StrictMode – `useCountUp`** (a Dashboard számai): a „csak első alkalommal pörög” jelző az első futásnál elfogyott, a StrictMode újrafuttatása már azonnal a végértéket adta, a felpörgés fejlesztői módban nem látszott; most a bemenet (érték, hossz) az alap, és az újrafelépítés újraindítja a pörgést (érték- vagy hosszváltás után továbbra is azonnali). Teszt: `sablon-iranyitopult` (fejlesztői React-es lap, őr-próbával). (3) **StrictMode – MonthCalendar**: az „első futás” jelzője miatt fejlesztői módban betöltéskor feleslegesen szólt az `onMonthChange` (élesben nem); most az utolsó hónapot jegyzi, és csak tényleges hónapváltásnál szól. Teszt: `media-naptar` (betöltéskor 0 hívás, PageDown után 1, PageUp után 2; előbb piros). (4) **CommandPalette sorainak neve**: a sor neve a címke (`aria-label`), a leírás („Partner”, „POI”) `aria-describedby`-ban; a név eddig a kiemelés (`<mark>`) által szétvágott tartalomból állt össze. Teszt: `reteg-paletta`. **Átvilágítás:** `node tools/react-build.js --dev-react` MINDEN tesztlapot fejlesztői React-tel épít (nem a commitolt állapot – utána `npm run build`); így lefuttatva a teljes `check-komponensek` 467/468 volt – az egyetlen bukás a fenti `useCountUp`, fejlesztői figyelmeztetés (konzolhiba) nem volt. A közös őr-próba (`HatasSzamlalo`) a `_keret.tsx`-ben van; fejlesztői Reacttel épülnek: `kieg2-hely`, `kieg2-sorsolas`, `sablon-iranyitopult`, `media-naptar`.
* **Landing oldal (`index.html`): sötét/világos váltó** (2026-11-21; MELLÉK, csak a bemutató-oldal – komponens, token, osztály nem változott): a fejlécben gomb vált világos és sötét mód között (alapból a rendszert követi, `data-theme="auto"`; felirat és piktogram azt mutatja, amire vált – a `termek/bemutato.html` gombjának mintája, a DS téma-váltójának jelölésével). A logó a DS `.bc-logo` elemére váltott (`<img>` helyett), így sötétben a fekete „be” és a csápok krémszínűek (`logo-sotet.webp`) – eddig sötét módban a „be” alig látszott. Ellenőrizve: világos/sötét, billentyűzet (Tab + Enter), 320 / 390 / 1280 px, kilógás és konzolhiba nincs; a minőségkapu mérése előtte–utána azonos (a `file://` mérés fetch-hibái a lap `lista.json` / `tokens.json` betöltéséből jönnek, http-n nincsenek).
* **Veszély-gomb kontrasztja** (`.bc-btn.is-danger`, Kristóf jóváhagyta 2026-10-26; JAVÍTÁS): a gomb szövege a „mézen lévő szöveg” szerepet (`--bc-on-accent`) használta a piros hátteren; a játékbőrben az olíva szöveg 2,77 : 1 kontrasztot adott (AA: 4,5 : 1). Mostantól `--bc-black` (4,67 : 1 a játékbőrben). A termékbőrben `on-accent` eddig is fekete volt, ott a megjelenés változatlan.
* **Brand Book / docs-motor – 9 kisebb javítás** (Kristóf jóváhagyta, 2026-10-26; csak `tools/docs/**`, termék-komponens és token nem változott; a meglévő tartalom-JSON-ok változatlanul épülnek): (A) mobilon (< 1200 px) az „Ezen az oldalon” nyíl-jelzéssel nyitható és a fejléc alatt ragadós (a fejléc valódi magasságát a `docs.js` méri); (B) a színcsempén a HEX-kód a Brand Bookban is látszik, a másolás gomb „Másolva” felirata + `aria-live` ~1,5 mp-ig; (C) a `korrigalando` blokk látható felirata „Helyőrző szöveg” (a JSON-típus neve marad), az egymás utáni azonos jelvény 4. és további példánya kisebb, kontúros (`bb-jelveny-ism`); (D) a kereső tételenként legfeljebb 4000 karaktert indexel (volt ~160 + táblázatcellák), az oldal-bevezető (a „Röviden” blokkal) is kereshető, minden oldal alján „Vissza a tetejére”; (E) két opcionális oldal-mező: `felelos` (szöveg) és `jovahagyva` (ÉÉÉÉ-HH-NN) az oldalfej meta-sorában – nélkülük a kimenet változatlan; (F) a táblázatok burka `.bb-tabla-burok`: a görgethető régió (tabindex=0, role=region, aria-label a címből) szélén halványodó árnyék jelzi, merre van még tartalom; (G) közös logósor (`.bb-cobrand`): a távolság ≥ a logó magasságának fele (98 px → 49 px), az elválasztó két oldalán is; keskeny dobozban (container query) a vonal vízszintes, a partner-logó új sorba kerül, a két logó látható magassága egyforma; (H) `logo` generátor: sötét háttéren a színes logó fehér hatszög-jelvényben – újrahasználható `.bb-logo-jelveny` osztály (`--bb-jelveny-logo`, `--bb-jelveny-arany`, `--bb-jelveny-hatter`); (I) a hatszög orientációja a `--bb-hatszog-csucsos` változóval váltható (0 = lapos tetejű alap, 1 = csúcsos). Teszt: `tests/docs-check.js` (táblázat-régió, „Vissza a tetejére”, a régi „Korrigálandó” felirat tiltása).
* **Grafikai katalógus** (Javaslat 28, `grafika/`): `katalogus.json` 108 tétellel (84 app-méh, 5 szerepes méh, GaBee, 16 madár, 2 logó) – egy rajz = egy `id`, a régi nevek (DS-fájl, app-asset, Flutter-DS, backend profilkép-érték, sprite, infografika) aliasok; a mobilapp 77 profilkép-értéke (backend-szerződés) befagyasztva: `grafika/api-kulcsok.json`; őr: `tests/check-grafika.js` (feloldja a `tokens/hangnem.json` szerepeit és tiltott képeit, és az infografika figuráit, ha a generátor a repóban van). `package.json` licenc: `SEE LICENSE IN LICENSE`. Fájl nem mozdult, nem nevezett át semmit.
* **LICENSE:** a tároló nyilvánosan olvasható, a márkagrafika (méhek, logó, madarak, illusztrációk) minden joga a beeco-é; a `CLAUDE.md` ehhez igazítva.
* **Web DS – natív Webflow-blokkok** (`docs/web-ds.md`, `weboldal/web-ds/`): a beeco.hu új oldalainak (Főoldal Szuperhős, Rólunk, Csapatunk, Hatásunk, /en, Cégeknek és településeknek) 133 `ds-` osztálya egy katalógusban (`KATALOGUS.md`, `katalogus.json`, önálló `ds-blokkok.css`), generálva a `katalogus.py`-val (`--check` mód). Webflow-komponensek és propjaik (NAVBAR_OT_AJTO Egyszerű variáns + nyelvi és EN gomb propok, LABLEC_ZARO, DS · Szakmai partnerek, DS · Csatlakozz a rajhoz), oldal-azonosítók, buktatók, döntésre váró pontok (`ds-` és `bc-` átfedés, hat csak-Webflow változó).
* **B2B-generátor** (`weboldal/b2b/gen_b2b.py`, `szamok.json`): új blokkok `ds-csomag` (Belépő / Mag / Partnerség), `ds-lepesek`, `ds-eset`, `ds-jelentes` (Hatásjelentés-minta), natív ajánlatkérő űrlap (`ds-urlap`); egyetlen számforrás gépi ellenőrzéssel. Első oldal: Cégeknek és településeknek (hub).
* **Web Summit:** angol /en oldal (E szekciók), egyoldalas PDF (`weboldal/websummit/`).
* **13 új B2B- és esemény-aloldal** (statikus, natív, `weboldal/b2b/oldalak.py`): Önkormányzatoknak, beeco@work, Locsolóraj, Madárraj, Zöld programok, Partnerprogram, Zöld marketing; Klímafreskó, 3D zöld játékok, Kézműves workshop, Zöld kvíz és ÖkoMuki, Csere-bere, Előadás/filmklub/kerekasztal. Oldalanként SEO-cím, leírás és JSON-LD (Service, FAQPage, BreadcrumbList). Új komponensek: `DS · Ajánlatkérés`, `DS · Céges ajánlatok`.
* **Tesztek** (`weboldal/web-ds/teszt/`): `gombteszt.cjs` (horgony, előzmény, linkek; Chromium + WebKit, asztal + mobil), `oldalkep.cjs` (képernyőkép, kilógás, törött kép, JS-hiba), `szovegdiff.cjs` (élő szöveg ↔ generátor).
* A generátorok a repóból futnak: a kép- és logólista `weboldal/web-ds/adat/` alá került (eddig ideiglenes fájlokból olvastak).

## 1.57.0 – 2026-10-16

**DataTable: a „Kényelmes / Sűrű” kapcsoló alapból nincs, az alapsűrűség „sűrű”** (Kristóf kérése 2026-10-16: sehol nincs sűrűség-kapcsoló, a táblák mindig sűrűek). MELLÉK a Kristóf-féle döntés szerint, de **alapérték-változás** – a fogyasztóknál ezt kell tudni:

* `densityToggle` alapértéke **`false`** (eddig `true`): a kapcsoló csak kifejezett `densityToggle` (`densityToggle={true}`) mellett jelenik meg. Aki eddig `densityToggle={false}`-t írt, annak nincs teendője (a prop marad, hatástalanul).
* `defaultDensity` alapértéke **`'dense'`** (eddig `'comfortable'`): a nem vezérelt tábla sűrűn indul. Kényelmes kezdőnézet: `defaultDensity="comfortable"` (érdemes kapcsolóval együtt).
* **Mit érint:** minden `DataTable`, amelyik eddig nem adta meg ezt a két propot – megszűnik a kapcsoló, és sűrű lesz. A vezérelt `density` / `onDensityChange` változatlan. Név nem tűnt el, nem változott (`api-check` zöld).
* Teszt: az `adat-tabla` tesztlap – alapból sűrű; kapcsoló kifejezett `densityToggle` mellett vált (Kényelmes ↔ Sűrű); kártyába ágyazott `bare` tábla kapcsoló nélkül, sűrűn. Dokumentáció: a komponens leírása (mikor / mikor ne), állapotok, alapértékek.

## 1.56.0 – 2026-10-16 – Mobil visszaírás, 2. kör (Javaslat 27, 1.56 kiegészítés): 13 további közös ikon

**A közös ikonkészlet 42-ről 55-re bővül** (C-27 B, `docs/javaslatok/27-mobil-visszairas.md` „1.56 kiegészítés”). MELLÉK, csak bővítés: nincs átnevezés, nincs törlés, nincs értékváltozás (`api-check` zöld). A mobil csomag (`beeco_ds`) az 1.55.0 óta 13 ikonnal bővült; ezek mennek vissza a közös készletbe, karakterre azonos rajzzal.

* **10 új vonalas ikon** (`Ic*` a `@beeco/design-system/react`-ben + SVG a `termek/ikonok/` mappában): `IcArrowUp`, `IcArrowDown` (trend), `IcMinus`, `IcHome`, `IcLock`, `IcFlag`, `IcWifiOff`, `IcLayers`, `IcCompass`, `IcLocate`.
* **3 új kétszínű piktogram:** `IcBee`, `IcNectar`, `IcStarFilled`. Fekete (`currentColor`) vonal, méz (`--bc-accent`) és papír (`--bc-surface`) kitöltés; az SVG-fájlban `data-pictogram="true"` a gyökéren és `fill="honey"` / `fill="paper"` szerepnév (a Flutter-csomag és a tervezőprogramok így olvassák), a React-komponensben a szerep CSS-változója. Ugyanabban a mappában és jegyzékben élnek (`ikonok.json`, `"tipus": "piktogram"`), mert a termékbőrnek eddig nem volt kétszínű piktogram-helye (a `web/js/pics.js` a játékbőr készlete, más névtér).
* **Őr:** a `tests/check-ikonok.js` a piktogramot is ellenőrzi (fejléc + `data-pictogram`, csak `honey` / `paper` kitöltés, SVG ↔ `Ic*` karakterre azonos a szerep-megfeleltetéssel).
* **Dokumentáció:** Javaslat 27 „1.56 kiegészítés”, Ikonok oldal (55 tag, „Kétszínű piktogramok a közös készletben”), Piktogram-elem leírása, `docs/AI.md` újragenerálva.

## 1.55.0 – 2026-10-15 – Mobil visszaírás (Javaslat 27): közös ikonkészlet (42), halvány méz, bronz rangszín, mobil puha árnyék, sötét állapot-skála

**Mobil visszaírás (Javaslat 27, `docs/javaslatok/27-mobil-visszairas.md`)** – Kristóf döntése 2026-10-15 (C-27 B, C-6 B, C-3 A, adatszínek). MELLÉK, csak bővítés: nincs átnevezés, nincs törlés, nincs értékváltozás (`api-check` zöld). A mobil app (Flutter, privát `beeco_ds` csomag) ezeket a `dist/dart/beeco_tokens.dart` szinkronjával veszi át.

* **Közös ikonkészlet – 42 ikon webre és mobilra** (C-27 B): 24-es rács, 2,2 px vonal, `currentColor`. Az első tíz (`IcSave` … `IcRight`) már megvolt; **32 új `Ic*` komponens** a `@beeco/design-system/react`-ben (`IcSearch`, `IcBell`, `IcMap`, `IcCalendar`, `IcCamera`, `IcChevronUp/Down/Left/Right`, `IcClear`, `IcClock`, `IcError`, `IcExternalLink`, `IcEyeOff`, `IcFavorite`, `IcFilter`, `IcImage`, `IcLocation`, `IcMail`, `IcMenu`, `IcMore`, `IcPhone`, `IcRefresh`, `IcSettings`, `IcShare`, `IcSort`, `IcStar`, `IcUpload`, `IcUser`, `IcWarning`, `IcWeb`, `IcBookmark`), és mind a 42 **SVG-fájlként** a `termek/ikonok/` mappában (`@beeco/design-system/ikonok/<név>.svg`, jegyzék: `ikonok.json`). Márkalogó nincs benne. Új őr: `tests/check-ikonok.js` (az SVG és az `Ic*` rajza karakterre egyezik).
* **Halvány méz** (C-6 B, a 4. sárga): új primitívek `honey-soft` `#FEE79C` és `honey-night` `#5C4A12`; új szerep **`accent-soft`** (világos `honey-soft`, sötét `honey-night`) – CSS `--bc-accent-soft`, SCSS `bc.$bc-accent-soft`, Tailwind `bg-accent-soft`, Dart `BeecoRoles.accentSoft` (a `focus-on-accent`-hoz hasonlóan nem kötelező paraméter, alapértéke `honeySoft` – a meglévő `BeecoRoles(...)` példányok nem törnek). Kontraszt (új párok a `check-tokens.js`-ben): `ink` rajta 17,1 : 1 / 8,1 : 1.
* **Bronz rangszín:** új primitív `rank-bronze` `#EFC2A6` (ranglista 3. hely; fekete jel rajta 12,9 : 1).
* **Mobil puha árnyék** (C-3 A): `shadowSoftMobile` – eltolás 2 / 2, elmosás 10, 40 % a `shadow` szerepből. CSS `--bc-shadow-soft-mobile`, SCSS `bc.shadow(soft-mobile)`, Tailwind `shadow-soft-mobile` (a tailwind-merge kiegészítés is ismeri), Dart `BeecoTokens.shadowSoftMobile` + `shadowSoftMobileBlur` + `shadowSoftMobileAlpha`, `dist/tokens.json` `shadowSoftMobile`. A weben a `shadow-soft` marad.
* **Állapot-skála sötét párja:** `--bc-data-allapot-dark-1…5` (lime · levélzöld · méz · parázs · pipacs) és `--bc-data-allapot-cb-dark-1…5` (égkék · … · parázs, színtévesztő-barát); a két vég emelt, így mind az 5 fok ≥ 3 : 1 a sötét `surface`-en. A meglévő `--bc-data-allapot-*` és a sötét mód **nem változik** – a váltás a fogyasztó döntése. Új ellenőrzés a `check-tokens.js`-ben.
* **Dokumentáció:** Javaslat 27, `docs/adatskala.md`, `docs/termek-arculat.md` (szerepek), Ikonok, Forma, Szín és Adatvizualizáció oldal; a Brand Book színlistája és a `docs/AI.md` újragenerálva.

**Korábban, a 2026-10-08 utáni dokumentációs hullámokból:**

* **Dokumentációs oldal – élő, kipróbálható komponensek** (MELLÉK): a komponensoldalon jobbra rögzített „Kipróbálom” panel (a tesztlap a komponens saját szakaszára ugrik, a téma követi az oldalt), balra rögzített fülek és szakaszgombok.
* **Futtatható JSX-példa** minden komponensnél, az `api/api.json`-ból generálva (`tools/docs/jsx-pelda.js`); a teljes példákat a `tests/check-jsx-peldak.js` lefordítja a csomag típusaival.
* **Komponens-galéria** előnézettel a Komponensek áttekintőn és a kategóriaoldalakon; a kereső a táblázatok celláit és a magyar/angol szinonimákat is indexeli (`brandbook/elemek/szinonimak.json`).
* **Új közreműködők:** „Első nap” oldal, `CONTRIBUTING.md`, PR- és issue-sablonok; az `llms.txt` bekerül a csomagba és a dokumentációs oldal gyökerébe (a `docs/ai-munkamod.md` és a `docs/komponensek.md` is a csomagba kerül).
* **CI:** egy PR-push egyszer fut (ágon csak `pull_request`, `main`-en `push`), új push megszakítja az előzőt, a komponens-önteszt három részre osztva (`--shard=i/n`, `npm run test:alap` + `test:komponens`).
* **ds-lint (2. hullám):** 8 új szabály (`named-color`, `motion-raw`, `font-weight-off`, `z-raw`, `tw-missing`, `tw-arbitrary`, `div-onclick`, `img-no-alt`). A régi racsni-fájl nem bukik tőlük: csak tájékoztat, amíg a projekt `npx beeco-ds-lint --update`-tel fel nem veszi őket. Saját teszt: `tests/check-ds-lint.js`.
* **API-őr:** a tokenek ÉRTÉKVÁLTOZÁSÁT is figyeli (`dist/tokens.json` az előző címkéhez képest); ha változott, a CHANGELOG mostani szakaszában kell egy ⚠ sor, különben bukik (az 1.54.0 sötét `danger`/`ink-muted` változása így nem mehetne ki szó nélkül).
* **Szabály-szinkron teszt** (`tests/check-szabaly-szinkron.js`): az érintési méret és a mozgás-idők a szabálykönyvekben és a dokumentációban egyezzenek a tokenekkel.
* **Dokumentáció:** a komponensoldalon „Dokumentáció: teljes / hiányos (N)” jelvény (a „Stabil” a kiadási kort jelzi, ez a teljességet); az érintési méret hiánya csak kezelhető elemnél számít hiánynak. A Jóváhagyott szabály dobozain nincs jelvény, csak a kivételeken (Jóváhagyásra vár, Korrigálandó, Hiányzik, Tilos).
* **Fogyasztó-sablonok:** `docs/fogyaszto-sablonok/` (Renovate-beállítás, ds-lint CI-lépés); a Telepítés oldalon „Automatikus frissítés”.
* Brand Book: „A márka 60 másodpercben”, „Másolható szövegek” (kattintásra másolható, forrással), Lalezar TTF a Letöltésekben (tervezőprogramba), a betűletöltés a teljes `latin` WOFF2-re mutat, „Nyomdai kimenet” hiányzik-jelzés.
* Brand Book: „Röviden” doboz, Szótár, sorszám a menüben az önkéntes úton, a színkódok lenyitható „Mérnököknek” sorban.

## 1.54.0 – 2026-10-08 – Szabály-feloldások (Javaslat 26): egységes árnyék-, sarok-, mozgás- és gombszabály, sötét módú kontrasztjavítás, új tokenek
Döntés: Claude, Kristóf megbízásából, 2026-10-08 (`docs/javaslatok/26-szabaly-feloldasok.md` 6.). Nincs átnevezés, nincs törlés (`api-check` zöld).

> **⚠ Figyelem – minden terméket érint (admin, partner, web, app):** a **sötét módú `danger` és `ink-muted` értéke megváltozik** (Kristóf jóváhagyta).
> A hibaszín és a helykitöltő/tiltott szöveg sötétben világosabb lesz. A sötét módot képernyőképpel érdemes átnézni (hibasáv, törlés gomb, hibás mező, helykitöltő a kiemelt kártyán).
> Flutter (Bence): a `dist/dart/beeco_tokens.dart` `BeecoRoles.dark` értékei is változnak.

**Tokenérték-változások (régi → új, mért kontraszt a WCAG 2.x képletével):**

| Mód | Szerep | Régi | Új | Miért |
|---|---|---|---|---|
| sötét | `danger` | `red` `#DB3A34` | **`poppy` `#EF6A60`** (új primitív) | ikon/keret a `surface`-en 2,47 → **3,65 : 1**, a `bg`-n 3,47 → **5,13 : 1** (küszöb 3 : 1); fekete szöveg rajta (törlés gomb) 4,67 → 6,90; a `danger-bg`-n 2,04 → 3,01. A meglévő pirosas primitívek foglaltak: `ember` = warning, `blossom` = highlight. |
| sötét | `ink-muted` | `night-line` `#B6C4A3` | **`silver` `#C6C6C6`** (meglévő) | a `surface-accent`-en 4,42 → **4,76 : 1** (küszöb 4,5); `surface`-en 6,04 → 6,51, `bg`-n 8,48 → 9,13; az `ink-soft` (`sage`) továbbra is világosabb, a hierarchia marad. |
| világos | – | – | – | **nem változik** (a `danger` és az `ink-muted` itt már megfelelt: 4,50 / 4,25 és 4,89 : 1) |

**Új (additív) tokenek:**
* Primitív: `poppy` `#EF6A60` (pipacs) – 39 primitív.
* Szerep: `focus-on-accent` (világos `focus` kék, sötét `black`) – a **befelé** futó fókuszgyűrű színe méz hátterű elemen (kijelölt fül, szegmens, szakaszváltó): a sötét `focus` (égkék) a mézen 1,04 : 1 lenne, a fekete 14,20 : 1; világosban a kép nem változik (4,16 : 1). Dartban nem kötelező paraméter (alapértéke a világos szín), így a saját `BeecoRoles(...)` példány nem törik.
* Mozgás: `--bc-t-decor` 600 ms (dekoratív: konfetti, csík-ciklus), `--bc-t-hero` 900 ms (hős-/belépő mozgás, mézsejt-töltő ciklus) – csak animációban.
* Betűköz: `--bc-ls-normal` 0, `--bc-ls-display` .01em (a címsoroké). Szövegstílus: `--bc-text-{display, heading-1…4, body, body-s, label, caption}` (font-rövidítés) + `-ls`; Tailwind `text-heading-1` … (a családot a `font-display`/`font-body` adja), SCSS `@include bc.text(heading-1)`, Dart `BeecoText.heading1`.
* Fókuszgyűrű: `--bc-focus-w` 3 px, `--bc-focus-offset` 2 px (SCSS `@include bc.focus-ring`, Tailwind `outline-offset-focus`, Dart `focusW`/`focusOffset`).
* Ikonméret: `--bc-icon-s/m/l` 16 / 20 / 24 px (Tailwind `w-icon-m`, `size-icon-m`; Dart `iconM`).
* Állapot: `--bc-hover-mix` 88 %, `--bc-disabled-opacity` .55 (Tailwind `opacity-disabled`; a hover-keverés Tailwindben nem fejezhető ki).
* Töréspont (ajánlás új kódhoz): `sm` 600 · `md` 900 · `lg` 1200 px – **CSS-változó nincs** (`@media`-ban nem működik); SCSS `bc.bp(md)`, Tailwind `bc-sm:` / `bc-md:` / `bc-lg:` (a Tailwind saját `sm/md/lg`-je nem változik), Dart `bpMd`, `tokens.json` `breakpoint`. A mai CSS-töréspontok egységesítése külön feladat.
* `dist/tokens.json` új kulcsai: `letterSpacing`, `focusRing`, `icon`, `state`, `breakpoint`, `textStyle` (a régiek változatlanok). Webflow-változó egyikből sem lesz (lásd a `_readme`-ket).

**Szabályok egy helyen (dokumentum):**
* **Árnyék:** kattintható és kiemelt elem → kemény, átlós; nem kattintható információs doboz (kártya, panel, statisztika, táblázat) → puha `shadow-soft`. A `termek-arculat.md` 1., 3., 7., a `DESIGN.md`, a `rendszer.md` és az `AI.md` már nem mondja, hogy „puha árnyék nincs”.
* **Sarok:** hivatalos skála 2 · 4 · 8 · 12 px + kapszula (`DESIGN.md`, `termek-arculat.md` 3.).
* **Betűvastagság:** hivatalos 400 / 600 / 700; az app 500/800-as értéke eltérés (a Flutter-átállásnál rendeződik).
* **Mozgás:** UI-visszajelzés ≤ 300 ms; fiók 400 ms; belépő/dekoratív ≤ 900 ms, csökkentett mozgásnál ki.
* **Gombszabály:** egyetlen forrás a `docs/termek-arculat.md` 6/A (bekerült az „egy méz fő gomb képernyőnként” is); a többi hivatkozik.
* **Fókusz:** a gyűrű kifelé fut (`outline-offset ≥ 2px`); befelé csak a görgető sor / csempe / térkép 11 felsorolt helyén, méz háttéren `focus-on-accent` színnel.
* **`line-soft`:** csak díszítő elválasztó; vezérlő határa `line` (kivétel: tiltott állapot).
* Játékbőr forrása: döntés – a `core.json` + `theme-jatek.json` lesz a forrás, a `web/css/tokens.css` generált (**1.55-ös teendő**, most nincs kódváltozás).
* `docs/javaslatok/README.md` (új): a javaslatlapok indexe, a kettőzött 10/11/12 jelölve, a következő szám: 27.
* `docs/rendszer.md`: telepítési példa `#v1.54.0`, töréspont-sor a tényleges CSS szerint (420 / 520 / 600 / 640 / 767–768 / 900 / 992 / 1200 px).

**CSS (`termek/css`) – a kinézet ugyanaz, kivéve a jelölt pontokat:**
* `bc-motion.css`: a 10 nyers időérték tokenre cserélve (400 → `t-slow`, 600 → `t-decor`, 900 → `t-hero`, 240 / 180 / 30 ms → a `t-fast` 2 / 1,5 / ¼-e, 150 / 300 ms → a `t-hero` ⅙ / ⅓-a) – a kiszámolt idő azonos.
* Fókuszgyűrű 32 helyen `var(--bc-focus-w)` / `var(--bc-focus-offset)` (pixel-azonos); `.bc-btn` rámutatás `var(--bc-hover-mix)`; `.bc-switch:disabled` `var(--bc-disabled-opacity)`; címsor `var(--bc-fw-regular)` / `var(--bc-ls-display)` – mind pixel-azonos.
* **Változik:** sötét módban a kijelölt fül / szegmens / szakaszváltó befelé futó fókuszgyűrűje fekete (volt: égkék, a mézen láthatatlan).
* **Változik:** `.bc-legend-btn`, `.bc-tl-toggle`, `.bc-crumb-more` kerete `line-soft` → `line` (gomb határa ≥ 3 : 1); a `.bc-legend-btn` rámutatáskor a hátterét színezi (eddig a keretét).
* **Javítás:** `.bc-tab:hover` nem írja felül a NavTabs mostani oldalának mézét (`aria-current="page"`); forgatókönyv: `reteg-nav`.
* Webflow-kimenet (`dist/weboldal/beeco-web*.css`): a `--bc-t-*` idők ms-literálra oldódnak (a Webflow-ban nincs ms-változó; eddig a `var(--_beeco-ds---bc-t-*)` nem létező változóra mutatott). Élesbe csak Kristóf engedélyével kerül.

**Őrök (`tests/check-tokens.js`):** új kötelező kontrasztpárok mindkét módban: `danger`/`surface` és `danger`/`bg` (3 : 1), `ink-muted`/`surface-accent` (4,5 : 1), `focus-on-accent`/`accent` (3 : 1) – 44 pár. Új szabályok: nyers időérték a `bc-motion.css`-ben; `t-decor`/`t-hero` átmenetben; befelé futó fókuszgyűrű a listán kívül; méz hátterű befelé futó gyűrű `focus-on-accent` nélkül; `line-soft` vezérlő határaként.

## 1.53.0 – 2026-10-07 – AI-munkamód: verziómentes dist, API-őr, AI-index, stabil tesztek, egy-komponenses kör
Fogyasztóknak **semmi teendő** (nincs törő változás; az `api-check` a v1.52.1-hez mérve zöld). Részletek: `docs/ai-munkamod.md`.
* **Verziómentes generált fájlok:** a `dist/` (CSS, SCSS, Tailwind, Dart, React, tesztlapok, weboldal) és a `react/src/meh/hangnem.gen.ts` fejlécében már nincs verziószám; a verzió egyetlen generált helye a `dist/tokens.json` `version` mezője. Egy verzióemelés így **417 helyett 5 fájlt** érint (`VERSION`, `package.json`, `package-lock.json`, `dist/tokens.json`, `CHANGELOG.md`). A `dist/weboldal/webflow-valtozok.json` és `paletta.json` `version` mezője megszűnt (senki nem olvasta). Egyszeri átállás: a `dist/react/reszek/` közös darabjai új hash-t kaptak.
* **Determinisztikus build:** rendezett tesztlap-sorrend (Linuxon a `readdir` nem rendez); változatlan forrásból újraépítve a diff nulla. A `react-build --check` mostantól a `dist/react/types` frissességét is nézi; az `npm test` a `webflow-build --check`-et is.
* **API-őr:** `node tools/api-check.js` + `api/api.json` (React-exportok és propok, `bc-`/`is-`/játék-osztályok, tokenek, játék-JS globális nevek). A CI a legutóbbi `v*` címkéhez méri: eltűnő név/prop vagy új kötelező prop csak FŐ verzióval.
* **Kiadás:** `tools/kiadas.js X.Y.Z` és az Actions „Kiadás” workflow (verzió → build → `npm test` → commit → címke). Feature-ágon nincs verzióemelés; a CHANGELOG „## Készül” szakasza lesz a kiadás.
* **AI-index:** `docs/AI.md` (generált, `tools/ai-index.js`, CI-ben `--check`): 149 komponens egy-egy sorban, tokenek, CSS-elemek, szabályok, tesztek; `llms.txt` a gyökérben; a `beeco-ds` skill: először az AI.md, a `dist/`-et nem kell megnyitni. A csomag `files` listája bővült: `docs/AI.md`, `api/api.json`.
* **`.gitattributes`:** a `dist/` `linguist-generated`, a nagy JS-kimenet `-diff` (kisebb PR-diff, kevesebb token).
* **Stabil layout-tesztek:** a `check-komponensek` mérés előtt megvárja a betűket és két képkockát (`stabil()`); az `utvonal` forgatókönyv megvárja a középre gördítést; a `kieg2-sorsolas` bővebb várakozási korlátot kap (a tényleges időt továbbra is a komponens méri és az állítás azon fut).
* **Egy-komponenses kör:** `npm run check:egy -- <tesztlap | Komponens>` (csak az érintett tesztlap építése + teszt 2 nézetben, ~9–20 s); `react-build --csak <lap>`.
* **Repó-higiénia:** `tests/check-repo.js` – kifelé mutató / abszolút szimlink, követett `node_modules`, verzió a generált fejlécben → hiba.

## 1.52.1 – 2026-10-07 – Záró javítócsomag: önálló link (`bc-link.is-standalone`)
* **`.bc-link.is-standalone`** (`termek/css/bc-web.css`): a saját sorban álló navigációs link (nem mondat közben) érintésre is elég nagy (`min-height: var(--bc-tap)`, `inline-flex`). A mondatba agyazott link WCAG 2.5.8 szerint kivétel, továbbra is sima `bc-link`. Bemutato: `termek/bemutato.html` „Önálló link”. (A #4-es PR átvezetése 1.52-re.)
* **Fájlellenőrzés (WEBP/WebP kis-/nagybetű):** már a main-ben van (4c5195d, 1.52 előtt); a #5-os PR forrásváltozása és tesztje (`media-kepek.test.mjs`) azonos, ezért nem kellett újra átvenni.
* `.gitignore`: `node_modules/` → `node_modules` (perjel nélkül, így a szimbolikus linket is kihagyja; a #14-es PR-ból kimaradt rész).
* `VERSION`, `package.json` 1.52.1; `dist` újragenerálva.

## 1.52.0 – 2026-10-07 – Csapat-egészség (kerék, jelzőkártya, retró) + SegmentedControl 44 px + dist újragenerálva
Jóváhagyta Kristóf 2026-10-07 (a Kaptár F5 „Beeco-kerék és retró” jelöltjei, beeco-hr `f5-kerek-retro`). Újrahasznosítható: Kaptár, partner-értékelés, admin-irányítópult, ÖKOS JÖVŐ.
* **Új csoport: 06e – Csapat-egészség** (`react/src/csapat/`, export a `@beeco/design-system/react`-ből; minden felirat magyar alapértékű, `labels`-szel felülírható):
  * `KerekRadar` (organizmus): `tengelyek` (`kulcs`, `nev`; 3–12), `sorozatok` (1–2: `kulcs`, `nev`, `ertekek`: kulcs → szám | null), `cim`, `kijelolt` + `onValaszt`, `max` (10), `tizedes` (1), `jelzes` (táblázat-oszlop, pl. lámpa), `nezet`/`onNezet` (kerék ↔ táblázat), `lista` (a rajz melletti lista), `tolt`, `uresTeendo`, `labels`. Valódi pixelben rajzol (a felirat nem torzul), a tengelycímkék gombok (egy Tab-megálló, nyilak, Home/End, Enter/Szóköz, egér), a kijelölt tengely és küllő kiemelve; a 2. sorozat szaggatott + más pont-alak (nem csak szín); jelmagyarázat; hiányzó érték = „nincs adat” (a rajzon kimarad, nem nulla); hosszú címke tördelve (≤ 3 sor, „…”); 2 vagy 13+ tengelynél magától táblázat; üres és töltés állapot. Színek: a `bc-s1`/`bc-s2` adatpaletta (színtévesztő-mód: `data-cb`). Segédek: `radarPont`, `radarPoligon`, `tengelySzog`, `cimkeIgazitas`, `cimkeTordeles`.
  * `JelzoKartya` (organizmus): `cim`, `leiras`, `cimSzint`, vezérelt `ertek` (`jelzes`: zold · sarga · piros, `irany`: elore · helyben · hatra, `szovegek`: kulcs → szöveg) + `onValtozas`, `irany` (be/ki), `szovegMezok` (alap: a 3 Kaptár-kérdés, `false` = nincs; súgó kötelező), `szovegNyitva`, `hiba`, `kotelezo`, `disabled`, `labels`. Három nagy választás piktogrammal + szöveggel, natív rádiócsoportok (nyilak), fókuszkeret a kártyán, 44 px, hiba `aria-invalid` + `aria-describedby`.
  * `RetroVaszon` (organizmus): `zonak` (kész keretek: `RETRO_KERETEK.vitorlas` / `['4l']` / `ssc`, vagy saját), `cetlik` (`id`, `zona`, `szoveg`, `anonim`, `szerzo`, `sajat`), `onUj` (`false` = sikertelen, az űrlap nyitva marad), `onMozgat`, `onSzerkeszt`, `onTorol`, `moderator`, `csakOlvashato`, `tolt`, `maxHossz` (280), `cimSzint`, `nagy` (kivetítő), `labels`. Zónánként „Cetli ide” (név nélkül is), saját cetli szerkesztése/törlése, áthelyezés húzással (pointer-események: egér ÉS érintés, Esc = mégse) és billentyűzettel (a cetli „Áthelyezés” választója), élő régió bejelentéssel; telefonon a zónák egymás alatt.
* `termek/css/bc-csapat.css` (új, a `bc-all.css` végén). **Aki a DS CSS-fájljait egyenként importálja (Kaptár), vegye fel a `bc-csapat.css`-t** (a grafikon-színekhez a `bc-adat.css` is kell, a táblázathoz a `bc-data.css`).
* Tesztlapok: `kerek-radar`, `jelzo-kartya`, `retro-vaszon` (+ `.test.mjs` forgatókönyvek: 14 + 10 + 14 eset); katalógus: 06e; brand book: három új organizmus-kártya.
* **Javítás – SegmentedControl 44 px:** a szegmensek asztalon 40 px magasak voltak (a minőségkapu mérte, 44 px alatti érintési felület). Most minden nézetben `min-height: var(--bc-tap)` (44 px); a `vezerlok` forgatókönyv asztalon és telefonon is méri.
* **Rendrakás – dist újragenerálva:** `VERSION`, `package.json` „version” (és a `package-lock.json` fejléce) 1.52.0; teljes `npm run build`, így minden generált fájl fejléce 1.52.0, a `dist/react` közös darabjai új hash-sel (külön commit: „dist ujrageneralva 1.52.0-ra”). A generált fejlécek a `VERSION` fájlt olvassák (`tools/tokens-build.js`, `tools/react-build.js`) – a `package.json` verzióját mostantól ugyanarra emeljük, hogy a kettő ne térjen el; verzióváltás után mindig teljes `npm run build`, különben a `--check` (és az `npm test`) elbukik.

## 1.51.0 – 2026-10-07 – Utvonal: szakasztérkép + egy következő lépés
Jóváhagyta Kristóf 2026-10-07 (a Kaptár „Az utad” jelöltje, beeco-hr `docs/IRANYOK.md` C5). Újrahasznosítható: Kaptár, partner-onboarding, beeco.hu „így csatlakozz”.
* `react/src/ut/Utvonal.tsx` (új, organizmus, export: `Utvonal`, `hataridoSzoveg`, `UTVONAL_LABELS_HU` + típusok): `szakaszok` (`kulcs`, `cim`, `allapot`: kesz · most · jon · kihagyva, `datum`, `leiras`), EGY `kovetkezo` lépés (`szoveg`, `cta`, `href` vagy `onClick` – az egyetlen fő gomb), `segito` (`null` = még nincs, kíméletes szöveg), `hatarido` (`ora`, negatív = lejárt → figyelmeztető jelvény + megnyugtató mondat), `tomor` (vízszintes térkép irányítópultra) vagy alapból függőleges idővonal (mögötted dátummal, most, ami jön), `children` (pl. `Progress` a mostani szakaszhoz), `renderLink` (router), `labels` (más nyelv), `cimSzint`.
* Hozzáférhetőség: `<ol>`, a mostani szakasz `aria-current="step"`, az állapot szövegesen is (tömörben képernyőolvasónak, teljesben látható jelvény), 44 px gomb és segítő-link, a görgető doboz fókuszálható régió.
* `termek/css/bc-utvonal.css` (új, a `bc-all.css` végén): a tömör térkép a `bc-steps` pirulákra épül, és a SAJÁT dobozában görget (`position: relative` – a `.bc-sr` sem szökik ki az oldalból), a mostani szakasz középre gördül; hosszú cím 2 sorban `…`-val. **Aki a DS CSS-fájljait egyenként importálja (Kaptár), vegye fel a `bc-utvonal.css`-t.**
* Tesztlap: `termek/tesztlapok/utvonal.html` + `utvonal.test.mjs` (13 forgatókönyv: üres, végigért, késő határidő, hiányzó segítő, nagyon hosszú címek, 14 szakasz, telefonon nincs kilógás, billentyűzet, angol feliratok); katalógus: 06d.
* A `dist/react` csak az új modullal bővült (a fejléc-verzió a meglévő fájlokban marad – a teljes újragenerálás külön feladat).

## 1.50.0 – 2026-10-07 – Közösségi Kaptár 3D
* `js/3d/kozosseg-modellek.js` (új, `KZ_MODELS`): rajsejt (nyitott hatszög-ház egy rajnak), a jövő tornya (emeletenként egy mérföldkő), eseménykút, közösségi fal (vicc / köszönő), kikötő vitorlással, kapu, hatszög-alap – B szint, 1 egység ≈ 1 m; a katalógusban („Közösségi Kaptár”), a `modellek.html`-ben és a `check-3d`-ben is.
* `js/3d/kaptar-jelenet.js` (új, `beecoKaptar(THREE, scene, adat, opts)`): a közösség 3D otthona ADATBÓL – a `beecoVilag` szigetén középen a torony, gyűrűben a rajsejtek (egészség = gyűrű színe + jel a táblán), a tagok méhei, kint kút, falak, kikötő, kapu; `pick` (koppintás), `kiemel`, `lista` (2D tartalékhoz), `frissit`, `dispose`, `mozgas` (csökkentett mozgás). Leírás: `docs/3d-vilag.md` 8.
* `kaptar3d.html` (új): élő bemutató mintaadattal.
* `package.json` `files`: a 3D futtatókörnyezet fájljai (ds, art, model-kit, vilag, orbit, kaptar-, kozosseg-modellek, kaptar-jelenet) bekerülnek a csomagba, így a termék-projektek (Kaptár, beeco.hu) is betölthetik.

## 1.49.5 – 2026-10-06 – Élő birtok: változatos kellékek
* `js/3d/birtok-kellekek.js` (új): két új szemétkupac-változat, szétesett raklap, „friss föld” (a kitakarított mező jutalomképe) és füves folt (3 változat) – 284–592 háromszög, kódból; a katalógusban, a `modellek.html`-ben és a `check-3d`-ben is.

## 1.49.4 – 2026-10-06 – a Menü a bevezető fölött, néma fotózás
* `css/bevezeto.css`: a „Hogyan játssz?” kártya a játékmenü ALATT, és a Menü gomb sávja alatt kezdődik – így nyitott kártyánál is ki lehet kapcsolni a hangot, teljes képernyőre váltani (a játékban a menü rétege `--z-scene + 6`).
* `tools/jatek-foto.js`: `--mute-audio` – fejlesztés közben a fej nélküli böngésző is néma.

## 1.49.3 – 2026-10-06 – Nagyi kardigánja
* `art/art-kozlekedes.js`: a Nem gáz a pedál Nagyi-matricáján a kardigán méz-sárga (a szereplők felsőjéhez igazítva – szereplő-biblia SZB-05, beeco-szelektalj).

## 1.49.2 – 2026-10-06 – bevezető cél nélkül
* `bevezeto.js`: a „Hogyan játssz?” kártya „A cél:” sora csak akkor jelenik meg, ha van `cel` (a közös súgó ezt a kártyát használja, és néha cél nélkül hívja).

## 1.49.1 – 2026-10-06 – két új piktogram
* `pics.js`: `seta` (sétáló alak – bejárás belső nézetben; eddig a „szem” helyettesítette) és `ho` (hópehely – tél; eddig matrica állt a vezérlőn).

## 1.49.0 – 2026-10-06 – lusta matricák, ikon-szótár, betöltés-mérés
A beeco-szelektalj betöltés-méréséből: közepes Androidon a menüig 11,9 → 4,1 mp.
* **`web/js/art/art.js` – lusta matrica-könyvtárak:**
  - Új: `ART.later('név', function(){ … ART.add(…) … })`. A böngészőben a rajz csak az első matricája kérésekor számolódik ki (artIcon, ART.has, ART.draw…).
  - Hogy melyik név vagy emoji melyik könyvtárban van, a `web/js/art/art-index.js` mondja meg (`ART.index`), ezt az új `tools/art-index.js` generálja (`--check`: csak ellenőriz).
  - Ha egy oldal nem tölti be az indexet, az első ismeretlen kérésnél minden könyvtár lefut, mint régen. Node-ban a `later` azonnal fut.
  - Az `ART.names()` mindent betölt. Új: `ART.need`, `ART.needAll`.
  - **Minden `art-*.js` fájl** (az `art-pecset.js` kivételével) így épül. Új matrica után: `node tools/art-index.js`.
* **Új piktogramok:** `pont` (méz-hatszög – a pontszám jele, a csillag ezentúl csak a minősítés) és `cel` (céltábla). Ikon-szótár: a beeco-szelektalj `docs/ikon-szotar.md`.
* **`bevezeto.js`:** „A cél:” előtt céltábla a csillag helyett.
* **`tools/jatek-foto.js`, új kapcsolók:**
  - `init`: kód a lap szkriptjei előtt (időmérés);
  - `net`: hálózat-lassítás `{ latency, down, up }`;
  - `profile`: CPU-profil a betöltésről, fájlonként és függvényenként.
  - Betöltést `gpu:true`-val mérj, mert a szoftveres 3D 15–20 mp-et torzít.
* Új matrica-fájl a kitben: `art-huto-datum.js` (Hűtő-mester dátumkártyák).

## 1.48.2 – 2026-10-06 – Kaptár-kapu: sikeres jelentkezés mérése
* **`kk.js`** – `kapu_jelentkezes_siker` esemény, amikor a Webflow megjeleníti a sikerüzenetet (raj, UTM-forrás); a sikerüzenet fókuszt kap.
* **`kk.css`** – mobilon az „Írtak rólunk” logók egy görgethető sorban; a sikerüzenet lépéslistája.

## 1.48.1 – 2026-10-06 – javítás: Kaptár-kapu, minőségkapu
* **`kk.js`** – az API-n át betett Webflow-képek a 800 px-es változatra váltanak, ha az létezik (próbabetöltés után; a díjfotó 887 kB → 82 kB).
* **`kk.css`** – a másodlagos gombok és a belépés- és forráslinkek 44 px magasak.
* **`review-szabalyok.json`** – az elsődleges CTA a hero „Csatlakozom” gombja.

## 1.48.0 – 2026-10-06 – Méhesd-kertváros a 2D háttérben, hangminták helye az offline listában, átnevezések
A beeco-szelektalj átvilágításának 3. köréből (Kristóf döntései, 2026-10-06).
* `web/js/hatter2d/varos.js`: a 2D város **Méhesd kertvárosa** lett (kis nyeregtetős házak kerttel, kerítéssel, templomtorony;
  szmogos változat: szürke házak, kéményfüst, autók · zöld: napelem, fák, bicikliút, szélkerék) a panelváros helyett –
  „a kertváros mindenhol”. Új: `beecoHatter2D.varosFest(ctx, W, H, o)` – egy már beállított vászonra fest. Az API többi része változatlan.
* `tools/sw-lista.js`: az `.m4a` hangfájlok is bekerülnek az offline listába (CC0 hangminták); `tools/jatek-foto.js`: m4a/ogg típus.
* `web/js/profil.js`, `web/js/i18n/en-kit.js`: a „2075” játék új neve „Vágd a zöld jövőt!” (rövid név: „Zöld jövő”) a közös profilban és a küldetésben.
* `docs/offline-es-ci.md`: **Netlify-élesítés csak Kristóf kérésére** (2026-10-05): a push csak ellenőriz, élesíteni kézzel (workflow_dispatch) lehet.

## 1.48.0 – 2026-10-06 – Kaptár-kapu v2: tömör Csatlakozz oldal, méhecskés navigáció, feladatok a rajokban
Mellékverzió (WEB, 2026-10-06; a felhasználó visszajelzése alapján: rövidebb oldal, kevesebb blokk, HR-szempontú űrlap).
* **`kk.js` (v2)** – méhecskés oldalnavigáció (szaggatott vonal, hatszögek, a méhecske az aktuális szakaszhoz repül; a szakaszokat
  azonosító alapján is megtalálja); képnézegető-vezérlés (`data-kk-galeria`); a feladatok a raj-lenyílókba kerülnek, kereső- és
  szűrősáv, „Legjobban itt kell a segítség” sor (max. 3); CMS-mód (`data-kk-cms="feladat"`); jelentkezési űrlap: legördülők
  feltöltése, UTM és oldal rejtett mezőkbe, előtöltés feladatból és szerepkártyából, akadálymentes hozzájárulás-feliratok;
  mérés: `kapu_kereses`, `kapu_szures`, `kapu_feladat_valasztas`, `kapu_szerep_erdekel`, `kapu_galeria`, `kapu_mehnav`,
  `kapu_jelentkezes_kuldes`. Kikerült: számláló, raj-választó, szintek, ranglista, helyi csapatok, vízszintes menü.
* **`kk.css` (v2)** – tömörítés (szekciótérközök, három kártyás vízió, logósávok, kompakt lépések), feladatkártyák, űrlap,
  navigáció; csökkentett mozgásnál nincs repülés.
* **`kapu-minta.json`** – a weboldal raj-lenyílóinak nevei, kiemelt jelölés, 11 mintafeladat.

## 1.47.1 – 2026-10-06 – javítás: Kaptár-kapu, minőségkapu
* **`kk.css`** – a számcímkék zöldje sötétebb (fehér felirat kontrasztja 3,9 → 7,1), a forráslink olvasható, a site
  gombjai a szekciókban 44 px magasak, a nem kattintható értékcsempe nem mutat kéz-kurzort.
* **`review-szabalyok.json`** – a címke zöldje és a Webflow-slider pöttye a palettán.

## 1.47.0 – 2026-10-06 – Kaptár-kapu: a hub a site meglévő blokkjaiból, belső menü, Kaptár-rajnevek
Mellékverzió (WEB, 2026-10-06; a felhasználó visszajelzése: hiányzott a vízió és a bemutatkozás, a design nem a site-é).
* **`kk.js`** – belső menü (`data-kk-lapnav`): a site fejléce alá tapad, az aktuális szakasz `aria-current`; a raj-választó a
  Kaptár valódi rajneveit ajánlja (Szoftver, Tartalom, Design, Fenntarthatóság, Biznisz); az adatforrás bármelyik gyökéren
  megadható (`data-kk-forras`); **CMS-mód**: ha az oldalon Webflow CMS-feladatkártyák vannak (`data-kk-cms="feladat"`),
  a modul azokat szűri, azokból tölti az űrlapot és a raj-választót, és nem jelöli mintaadatnak.
* **`kk.css`** – belső menü, horgony-eltolás a fejléc + menü magasságával, a /rolunk vízióblokkjának piktogramja mobilon.
* **`kapu-minta.json`** – a mintaadat a Kaptár rajneveit használja. **`kapu-adat-szerzodes.md`** – átmenet ideiglenes Webflow
  CMS-sel („Önkéntes feladatok” gyűjtemény). **`README.md`** – az oldal felépítése a meglévő komponensekből.

## 1.46.3 – 2026-10-06 – javítás: Kaptár-kapu, szekció-bevezetők középre
* **`kk.css`** – a szekciók bevezető szövege középre igazodik, 760 px-es sorhosszal (a Webflow a `MAIN_TEXT` osztályt kisbetűvel, `main_text`-ként adja ki).

## 1.46.2 – 2026-10-06 – javítás: Kaptár-kapu, második minőségkapu-kör
* **`kk.css`** – a kenyérmorzsa és a site elsődleges gombjai az oldalon 44 px magasak; az oldal képei nem kapnak kemény árnyékot.
* **`review-szabalyok.json`** – a kenyérmorzsa akadálymentes zöldje a palettán; megjegyzés: a termékbőr tintája #000.

## 1.46.1 – 2026-10-06 – javítás: Kaptár-kapu akadálymentesség (minőségkapu)
* **`kk.js`** – a site „diplomamunka” harmonikája (`gyik_item`) billentyűzettel is nyitható (`role=button`, `aria-expanded`).
* **`kk.css`** – a hero kenyérmorzsája olvasható (kontraszt 2,7 → 5,6), a másodlagos gomb és az űrlapmezők 44 px magasak,
  az űrlap melletti kép nem kap kemény árnyékot (árnyék = nyomható), a hero gombjai középre igazodnak.
* **`review-szabalyok.json`** – az animáció-ellenőrzés a modul valódi jelölőjére figyel.

## 1.46.0 – 2026-10-06 – Kaptár-kapu: élő oldalmodul a Csatlakozz oldalhoz

Mellékverzió (WEB, 2026-10-06) – csak új fájlok és egy új dokumentációs fejezet.

* **`weboldal/csatlakozz/kk.js` + `kk.css`** – hat blokk egy JSON-forrásból (`data-kk`): felpörgő számok, nyitott feladatok
  szűrővel (raj, online/helyben, kézzel/vibe-code), 3 kérdéses raj-választó, Kaptár-szintek és rajpont-bolt, havi ranglista
  (csak hozzájárulással), helyi csapatok városonként. Minden választás kitölti a meglévő Webflow-űrlap terület-mezőjét.
  Pótolja a duplikált oldalról hiányzó „Nyitott méhsejtek” harmonika-interakciót (akadálymentesen), és a szerepkártyák
  „Érdekel!” gombja is előtölti az űrlapot. Mérés `gtag`-gel, ablakszintű figyelővel (9 esemény).
* **`kapu-minta.json`** – jelölt mintaadat; **`kapu-adat-szerzodes.md`** – az élő végpont (Netlify function + `security definer`
  RPC), a Kaptár-mezők megfeleltetése és a szükséges Kaptár-változások; **`review-szabalyok.json`** – mintaadat = P1.
* **`docs/weboldal.md`** – új 10. fejezet: élő oldalmodulok.

## 1.45.1 – 2026-10-06 – javítás: Raj modul színöröklés, helyfoglalás, verziósáv
* **`cs-raj.css`** – a modul szövegei a site elem-szintű stílusa miatt feketék lettek (`li`, `span`): most öröklik a kampány tintáját.
  Betöltés alatt a blokkok helyet foglalnak (asztalon és mobilon külön), így nincs elrendezés-ugrás (CLS 0,106 → 0).
  A 15 px-es szövegek 16 px-esek (kevesebb méretlépcső).
* A kampányoldal a **`@1.45` verziósávra** hivatkozik a jsDelivr-en (README, `head.html`, `footer.html`, mintaadat-cím),
  így a javítóverziók kódcsere nélkül kijutnak.

## 1.45.0 – 2026-10-06 – Raj modul a CsicsergŐsz kampánytémához: közösségi számláló, közös cél, kerületi verseny, fotófal

Mellékverzió (WEB; Kristóf kérte, 2026-10-06) – csak új fájlok.

* **`weboldal/kampany-csicsergosz/cs-raj.js` + `cs-raj.css`** – négy blokk egy JSON-forrásból (`data-cs-raj`): felpörgő
  számláló, közös cél haladásjelzővel és szponzorral, kerületi verseny sematikus méhsejt-térképpel és ranglistával
  (billentyűzettel kezelhető, mérve), fotófal. Tokenekre épül, csökkentett mozgásnál nem animál.
* **`raj-minta.json`** – jelölt mintaadat (`"minta": true` → „Mintaadat” címke az oldalon); **`raj-adat-szerzodes.md`** – az élő
  végpont leírása (mezők, frissítés, CORS, adatvédelem, fotó-hozzájárulás).
* **`review-szabalyok.json`** – mintaadat az oldalon = P1 (élesítés előtt élő adat kell); a térkép két méz-tónusa a palettában.

## 1.44.0 – 2026-10-05 – Kampánytéma a weboldal-rétegben: CsicsergŐsz (tokenek, mozgáskészlet, mérés, ellenőrzés)

Mellékverzió (WEB; Kristóf kérte, 2026-10-05) – csak új fájlok és dokumentáció, semmi nem változott nevet.

* **`weboldal/kampany-csicsergosz/`** – az őszi madárkampány arculata újrahasználható formában: a Webflow „Csicsergosz”
  változógyűjtemény exportja (`tokens.json`: 10 szín, 12 szerep, 2 betű, 14 méret, 8 szám), oldal-CSS (ferde szekcióél,
  kampánygomb, díszítők), **mozgáskészlet** (`data-cs-anim="fel|pop|level|sav|rajzol"`, `data-cs-gyerekek`, `data-cs-szamlal`;
  egyszer játszik, csökkentett mozgásnál áttűnés, JS nélkül 2,5 mp után minden látszik), **mérés** (Levi 7 eseménye,
  `gtag`-gel), beilleszthető `head.html`/`footer.html`, és a kampány ellenőrzési szabályai (`review-szabalyok.json`).
  jsDelivr-ről is betölthető (README).
* **`docs/weboldal.md`** – új 9. fejezet (kampánytémák), és hat új tanult Webflow-korlát a 3. fejezetben: alt nem írható
  API-n, `box-shadow` + `var()`, időzítés szám-változóval, aszinkron publikálás és draft, Trustindex-kattintás, GA4 GTM nélkül.

## 1.43.1 – 2026-10-05 – javítás: lépés-módban az utolsó lépésre lépés nem küldi be az űrlapot
* **EditPage `steps`** – az utolsó előtti lépésen a „Tovább” kattintása közben a React ugyanazt a `<button>`-t használta újra
  `type="submit"`-tel (Mentés), így a böngésző még ugyanabban a kattintásban beküldte az űrlapot: az utolsó lépésre lépve
  mentett (az adminban így jött létre egy partner kétszer). Most a két gomb külön kulcsot és típust kap. 1.42.0 óta élő hiba.
  Tesztlap: `sablon-lepesek` (új forgatókönyv).

## 1.43.0 – 2026-10-05 – A Javaslat 20 bekötésének finomításai (Javaslat 21): lépésjelző másolásnál, nyomtatható eszközsor, kikapcsolható kupon-sorok, oszlopfejléc-súgó

Mellékverzió (ADMINAPP; Kristóf jóváhagyta, 2026-10-05) – minden új lehetőség opcionális, semmi nem változott nevet. Javaslatlap: `docs/javaslatok/21-admin-bekotes-finomitasok.md`.

* **EditPage `steps` – következetes lépésjelző:** pipa (kész) csak a ténylegesen látott és hibátlan lépésen (a `validate` szerint); a még nem
  látott lépés „hátravan” (szám) – `allReachable` mellett is, ott kattintható marad. Eddig másolásnál a nem látott köztes lépések pipát
  kaptak, az utolsó számot. A látott, de azóta hibássá vált lépés sem kap pipát.
* **Dashboard `printable` / `usePrintFrame` – az eszközsor szövege papírra kerül:** nyomtatáskor a `.bc-sablon-toolbar`-ból csak a vezérlők
  (mező, gomb, szegmens-választó, kereső, kapcsoló) tűnnek el, a szöveg (pl. „Időszak: …”) marad; a csak vezérlős eszközsor egészében
  rejtve (mint eddig). Új segédosztály: **`.bc-print-show`** – csak papíron látszik (képernyőn rejtve). `.bc-sablon-toolbar > p` margó nélkül.
* **PreviewCard kupon:** `validity={false}` – nincs érvényesség-sor (kártyán és a részletek adatsorában sem; pl. kuponsablon, amit az
  időzítés tesz érvényessé); `descriptionRow={false}` – nincs leírás-sor. **`notes={false}`** (minden változat) – a keret alatti
  levágás-jelzés nem jelenik meg (ha a projekt maga mondja el), a levágott szöveg szaggatott jelölése marad.
* **DataTable `columnDef.meta.help`** – oszlopfejléc-súgó: ⓘ (`HelpButton`, 44 px, képernyőolvasónak „<oszlop> – súgó”) a fejléc mellett;
  rendezhető oszlopnál a rendezés-gombtól külön gomb, nem rendez; a mézen a fejléc színét veszi. CSS: `.bc-dt-head`.
* **Gépi mérés (`tools/komp/oldal-meres.js` → `dist/meres/oldal-meres.js`, a projektek e2e-je is ezt tölti):** az „Árnyék” szabály kihagyja a
  szándékosan lapos felületeket – kártyanézetű és `bare` (kártyába ágyazott) tábla, a DetailPage összegzésének csempéi
  (`.bc-sablon-summary-block`), és minden árnyék nélküli felület, ami egy másik árnyékos dobozba (kártya, ablak, buborék, fiók, tábla)
  van ágyazva („nincs kártya a kártyában”); a gombot továbbra is méri. Eddig ezek hamis P2-leletet adtak (az admin részletoldalain is).
* Tesztlapok: bővítve `sablon-lepesek` (másolat: hátravan + kattintható, kiürített lépés), `sablon-iranyitopult` (szöveg papíron,
  `.bc-print-show`, `?allapot=csakvezerlo`), `kieg-elonezet` (kupon `validity` / `descriptionRow` / `notes`), `adat-tabla` (`tabla-sugo`).

## 1.42.1 – 2026-10-05 – a React-csomag modulonként épül (kisebb első betöltés a projektekben)
* **`dist/react/` modulonként** (`tools/react-build.js`: minden forrásfájl belépési pont + közös darabok `dist/react/reszek/`,
  esbuild `splitting`). Eddig az egész DS egyetlen fájl volt, így a projekt buildje (Vite/Rollup) minden használt DS-elemet a
  belépő-csomagba tett – akkor is, ha csak egy lusta oldal használta. Most minden elem abba a csomagba kerül, ahol használják.
  Az admin belépő-csomagja így 279 → 213 kB (gzip). Az import ugyanaz (`@beeco/design-system/react`), semmi nem változik a
  projektekben. A `--check` a régi / fölösleges fájlt is jelzi.

## 1.42.0 – 2026-10-05 – Admin UX-elemek (Javaslat 20): lépésenkénti szerkesztő, kereső-paletta, sorbeli kapcsoló, bővített előnézet, saját naptár-fajták, nyomtatás

Mellékverzió (ADMINAPP; Kristóf jóváhagyta, 2026-10-05) – minden új lehetőség opcionális, semmi nem változott nevet. Javaslatlap: `docs/javaslatok/20-admin-ux-elemek.md`.

* **EditPage `steps`** – lépés-mód: egyszerre egy lépés, felül kattintható lépésjelző, a gombsorban Vissza / Tovább, az utolsó lépésen Mentés
  (kiváltja az admin `:has()`-os gombrejtését). A „Tovább” csak a lépés mezőit ellenőrzi (a `validate` a lépés `fields`-ére szűrve), Enter a
  szövegmezőben = Tovább; lépésváltáskor a fókusz a lépés címére, hibánál az első hibás mezőre; a hibaösszesítő linkje a mező lépésére vált
  (`ErrorSummary onJump`); mentéskori (szerver) hiba egy korábbi lépésben → odaugrik, a fókusz az összesítőn. `children(ctx)` → `ctx.step`.
  Típusok: `EditStep`, `EditStepsConfig`.
* **EditPage `saveShortcut`** – ⌘S / Ctrl+S ment (nyitott ablak mögött nem; lépés-módban a köztes lépésen figyelmeztet és a „Tovább”-ra teszi a fókuszt).
* **Stepper `onSelect`** – a bejárt lépés (`Step.reachable`, alap: kész / hibás) gomb: 44 px érintési felület, a látható pirula nem nő
  (`.bc-steps-btn`); a mostani `aria-current="step"`. **IcLeft / IcRight** – nyíl-piktogramok (Vissza / Tovább, előző / következő).
* **CommandPalette** (új organizmus) – ⌘K / Ctrl+K kereső-paletta a DS Modalra (Radix Dialog) építve: csoportosított találatok, combobox +
  listbox (`aria-activedescendant`), ↑/↓ körbe (tiltott sort kihagyja), Ctrl/⌘+Home/End, Enter / ⌘-Enter (új lap), kiemelés (`<mark>`),
  töltés / hiba újrapróbálással / nincs találat / túl rövid tipp; `commandHotkeyLabel()`, `useCommandHotkey()`. CSS: `.bc-cmdk-*`.
* **SwitchInput** (új atom) – kapcsoló címke-sor és súgó nélkül (aria-label), `size="sm"` táblázatsorba: kisebb sín, 44×44 px érintés,
  a sort nem nyújtja; `onText`/`offText` állapot-szöveg, `busy`. CSS: `.bc-switch.is-sm`, `.bc-switch-inline`, `.bc-switch-state`.
* **PreviewCard** – új változatok: `edukacio`, `esemeny`; `view="detail"` (részletek: teljes szöveg sortörésekkel, adatsor, a telefon képernyője
  görget – billentyűzettel is); `aspect` (képarány), `emptyImageText`; kupon: `subtitle`, `terms`, `code`, `price`, `buttonText`, `featured`;
  értesítés: `sendAt`. **Clamp** nyilvános (`onCut`).
* **MonthCalendar `kindDefs`** – a projekt saját tartalomfajtái (címke, szerepszín: info / warning / success / danger / neutral, piktogram);
  a beépítettek is felülírhatók. Generikus típus (`CalEvent<K>`), a `kindDefs` nélküli hívás típusa változatlan. Új exportok: `CalKindDef`,
  `CalTone`, `CAL_KINDS`, `kindLabel`, `kindTone`.
* **Dashboard `printable`** / **`usePrintFrame()`** – nyomtatáskor (PDF) a keret, a menü és a vezérlők rejtve (`.bc-print-page`,
  `.bc-print-hide`), a kártyák nem törnek ketté, a lap mindig világos témában megy papírra (utána visszaáll).
* **`useShellNav()`** nyilvános – `closeNav`, `openNav`, `navOpen`, `narrow`, `collapsed`, `inShell` (pl. a telefonos fiókban álló kereső-gomb előbb bezárja a fiókot).
* Tesztlapok: új `sablon-lepesek`, `vezerlok-tomor`, `reteg-paletta`; bővítve `kieg-elonezet`, `media-naptar`, `sablon-iranyitopult`.

## 1.41.2 – 2026-10-05 – javítás: tömör AppShell telefonon egyoszlopos
* **AppShell `density="compact"`** – 900 px alatt a `.bc-shell.is-compact` rácsa (224 px + 1fr, erősebb szelektor) felülírta az
  egyoszlopos elrendezést: telefonon a teljes felület 224 px széles volt, a képernyő jobb oldala üres. A keskeny nézet szabálya
  most a tömör változatra is vonatkozik (1.38.0 óta élő hiba). Tesztlap: `reteg-vaz-tomor` (a tartalom telefonon a teljes szélességet kapja).

## 1.41.1 – 2026-10-05 – új piktogram: `filter` (szűrés)
* `web/js/pics.js`: `pic('filter')` – tölcsér, méz kitöltéssel; a beeco-szelektalj új főmenüjének „Szűrés” gombjához
  (a szűrők egy gomb mögé kerültek, hogy az első képernyőn játék látsszon).

## 1.41.0 – 2026-10-05 – Admin UI-tisztítás (Javaslat 19): lapos összegző csempék, Tag, tábla alapsűrűség és keret nélküli változat, szakaszcím
* **DetailPage összegzés** – a benne álló StatTile-ok laposak (nincs keret/árnyék a kártyán belül), a csempéket vonal választja el.
* **Tag** (új atom) – tulajdonság-jelvény (típus, kategória, címke, „Kiemelt”), semleges `.bc-badge.is-tag`; állapothoz továbbra is StatusBadge.
* **DataTable `defaultDensity`** – kezdő sűrűség vezérlés nélkül (pl. admin: `'dense'`); **`bare`** – keret és árnyék nélkül, kártyába ágyazva.
* **`.bc-section-title`** – szakaszcím kártya nélkül, a kártyacímmel azonos megjelenéssel.
* Tesztlapok: `sablon-reszletek`, `adat-mutato`, `adat-tabla`.

## 1.40.0 – 2026-10-05 – Admin UI-kiegészítések (Javaslat 18): szöveges StatTile, FilePicker, LocationPicker mezőnevek, üres eszközsáv
* **StatTile `text`** – szöveges érték (pl. „Frissítésre vár”) a szám helyett, tördelhető (`.bc-stat-value.is-text`); nincs „—” és delta.
* **FilePicker** (új molekula, `react/src/media`) – egy fájl kiválasztása feltöltés NÉLKÜL: drop-zóna, a DS tartalom-alapú ellenőrzése
  (típus, méret), fájlkártya névvel és mérettel, „Másik fájl”, nagy-fájl figyelmeztetés (`warnSizeMB`), `busy` állapot. A feltöltést a projekt
  indítja. Exportálva: `FilePicker`, `fileSizeText`.
* **LocationPicker `latName` / `lngName`** – a koordináta-mezők `name`-je (a hibaösszesítő a mezőre ugorhat).
* **DataTable** – kártyanézetes táblán, ha az eszközsávban csak a (széles nézetben rejtett) Rendezés-választó van, a sáv széles nézetben nem
  foglal helyet (admin KE-31: ~60–90 px üres sáv a szűrők alatt).
* Tesztlapok: `media-import` (fájlválasztó), `adat-mutato` (szöveges érték), `kieg2-hely` (mezőnevek), `adat-tabla` (eszközsáv).

## 1.39.1 – 2026-10-05 – javítás: a becenév a kör végén nem vágódik le
* `web/css/ds-game.css`: a `dsResultHTML` ranglista-sorában a becenév (`.ds-result-nick b`) két sorba törik „…” helyett
  (a beeco-szelektalj átvilágításának csiszoló köre: telefonon a hosszabb generált becenév csonka volt).

## 1.39.0 – 2026-10-05 – játékbőr: „Hogyan játssz?” bevezető, ügyességi próba (mechanika 5), tesztelői tanulságok
A beeco-szelektalj 16 játékának első nagy tesztköre (2026-10-03) után a játékokban bevált közös elemek és elvek.
* **Bevezető** – `web/js/bevezeto.js` + `web/css/bevezeto.css` (új, `sync`): `bevezetoMutat({ jatek, cim, cel, szabalyok, utana,
  kenyszer })`, `bevezetoZar()`, `bevezetoNyitva()`, `bevezetoGombHTML(attr)`. A játék első indulásakor „Hogyan játssz?”: cél egy
  mondatban + legfeljebb 3 szabály + „Kezdjük!”; játékonként egyszer (`beeco_coach_bev_<játék>` – a „Bemutatók újra” is visszahozza),
  a „?” gomb bármikor. Önálló (saját szöveg-escape), a pics.js, ds.js, i18n.js után. Leírás: `docs/arculat.md` 4. (Bevezető sor).
* **Mechanika 5 – ügyességi próba** – `web/js/mech/proba-logika.js` + `proba-ui.js`, `.mp-` osztályok a `mech.css`-ben:
  `MechProba.mount(el, { feladat, zona, sebesseg, korok, onKesz })`; csak logika: `MechProba.create()` (pos, talal, lejart).
  „Kevesebb mozgás” mellett lassabb; `korok` kör után magától sikertelen. Bemutató: `mechanikak.html` #proba; teszt: `check-mech` (+3).
* **Elvek** – `docs/jatektervezes.md`: „Tesztelői tanulságok” (belépés, változatosság, tempó, érthetőség, képernyő).
* Angol szótár: `Most!`, `Sikerült!`, `Most nem jött össze.`, `Hogyan játssz?`, `A cél:`, `Kezdjük!`.

## 1.38.0 – 2026-10-03 – tömör oldalsáv (Javaslat 17)

Mellékverzió (PARTNERAPP; Kristóf kérése) – opcionális, alapból semmi nem változik.

* **`AppShell density="compact"`:** keskenyebb sáv (224 px, becsukva 72 px), `fs-s` betű, 18 px ikon, kisebb csoport- és tételköz; **egérrel 36 px-es menüpontok, érintőképernyőn a 44 px-es érintési felület marad**. A telefonos fiók (portál) is tömör. Menücsoportokkal (`NavGroup.label`) 12 menüpont + 3 csoportcím 1280×800-on görgetés nélkül elfér. Tesztlap: `reteg-vaz-tomor`.

## 1.37.0 – 2026-10-03 – tördelődő nézetváltó, tailwind-merge kiegészítés (Javaslat 16)

Mellékverzió (PARTNERAPP; Kristóf jóváhagyta) – minden új lehetőség opcionális, a meglévő használat nem változik.

* **`SegmentedControl wrap` / `.bc-seg.is-wrap`:** sok elemnél több sorba tördelődik (teljes szélesség), nem rejtetten görget – a jobb szélső elemek nem maradnak észrevétlenek; tördelve sincs dupla keret. Tesztlap: `vezerlok` → „Sok elem, tördelődő (wrap)”.
* **`@beeco/design-system/tailwind-merge`** (`dist/tailwind/twmerge.mjs` + típus): a tailwind-merge kiegészítése a preset neveivel (betűméret, -vastagság, -család, árnyék, sarok, réteg, `min-h/w-tap`), ugyanabból a tokenforrásból, mint a preset. Nélküle `cn('text-s', 'text-ink')`-ből csendben eltűnik egyik osztály, és a `z-modal` nem írható felül. **A `rounded-l` kimarad** (Tailwindben a bal oldali sarkok osztálya is – kétértelmű).

## 1.36.1 – 2026-10-03

* **Kártya-szerepek (meta.card) – fejlécsor:** ha van címszerep, a telefonos kártya első sora jelölő · cím · jelvény · lenyitó egy sorban, alatta a fő adatok teljes szélességben (eddig a lenyitó külön sorban állt a cím fölött, a jelvény a fő adatok között). Az admin Partnerek listáján mérve: kártyánként ~25%-kal rövidebb.

## 1.36.0 – 2026-10-03 – listák hatékonysága (Javaslat 15)

Mellékverzió – a Javaslat 15 bővítése az admin UX-átvilágításából (ClickUp `869fb6yq0`). Minden új lehetőség **opcionális**: meta / prop nélkül a mai viselkedés marad (a partner app változtatás nélkül frissíthet).

* **DataTable – oszlopprioritás (`meta.priority: 1 | 2 | 3`):** szűk helyen előbb a 3-as, majd a 2-es oszlop a sor „Részletek” lenyitójába kerül (a lenyitó magától megjelenik) – 1280 px-en sincs vízszintes görgetés a sorműveletekért. A rejtett oszlopok tartalma billentyűzettel és képernyőolvasóval is elérhető.
* **DataTable – jobbra rögzített oszlop (`meta.pinEnd`):** pl. a sorműveletek széles táblán is mindig látszanak; a DOM-sorrendben a sor végén maradnak.
* **DataTable – kártya-szerepek (`meta.card: 'title' | 'badge' | 'main' | 'detail'`):** telefonos kártyán a cím fejlécként (címke nélkül), a jelvény mellette, a `detail` oszlopok a „Részletek” lenyitóban – rövidebb kártyák.
* **Tömeges sáv telefonon:** 600 px alatti tárolóban alul rögzített, egysoros sáv (a műveletek vízszintesen görgethetők), görgetéskor sem tűnik el; a lista alján helyet hagy.
* **FilterBar – másodlagos szűrők (`filters[].secondary`):** széles helyen a „További szűrők (N)” lenyitóba kerülnek; aktív szűrő nélkül a találatszám a kereső sorában áll (nem nyit külön sort).
* **AppShell:** 820 px alatti ablakmagasságnál tömörebb menü (a 44 px-es érintési felület marad); az aktív menüpont betöltéskor és oldalváltáskor látható helyre görgetődik (a Tab-bejárást nem bántja – az ugrólink marad az első).
* **MapPanel – `listLabel`:** a „Térkép | Lista” váltó lista-felirata állítható (pl. „A nézet POI-i”), ha az oldalnak saját „Lista” nézete is van.
* **Hiba – fájlellenőrzés:** a sérült `.webp` is „nem tudjuk beolvasni” üzenetet kap (a kiterjesztés és a típusnév kis-/nagybetűtől függetlenül egyezik).
* Tesztlapok: `adat-tabla` (prioritás szűk/széles, kártya-szerepek, telefonos tömeges sáv), `adat-szuro` (másodlagos szűrők), `kieg3-mukodes` (listLabel), `media-kepek` (sérült webp).

## 1.35.0 – 2026-10-03 – játékbőr: a játékok új matricái és 3D modelljei a DS-ben

Kristóf kérése (2026-10-03): a játékokban élő design system legyen fent a DS-repóban, és innen frissüljenek a játékok.
A játékokban azóta készült közös elemek visszakerültek ide (MELLÉK: csak bővítés, a meglévő játékokat nem érinti).

* **Új matricák (B szint):** `art-huto-fagy.js` (Hűtő-mester fagyasztó: jégkrém, fagyasztott zöldség és málna, halrúd, jégkocka,
  mirelit pizza), `art-kaptar.js` (Méhpilóta), `art-birtok.js` (Élő birtok).
* **Új 3D modellek (kódból, B szint):** `3d/kaptar-modellek.js`, `3d/kaptar-viragok.js` (Méhpilóta: kaptár, háziméh, virágok),
  `3d/birtok-modellek.js`, `3d/birtok-novenyek.js` (Élő birtok: telek-elemek, ágyások, 16 vetemény 4 növekedési szakasszal,
  meggyfa, málnasor) – a `katalogus.js`, a `modellek.html` és a `tests/check-3d.js` ismeri őket.
* **`arculat.html`:** a matricagaléria mind a 618 matricát mutatja (14 eddig hiányzó könyvtár: történelem, Élő lánc
  4 élőhelye, bolygó, rendelő, fagyasztó, Méhpilóta, Élő birtok, extra2).

## 1.34.2 – 2026-10-03

Javító verzió – a Javaslat 15 (listák hatékonysága) apró HIBA-i, az admin UX-átvilágításából (ClickUp `869fb6yq0`). A bővítés (táblázat-prioritás, tömeges sáv, lista-eszközsáv, menü) az 1.35.0-ban jön.

* **Hiba – SortSelect:** ha a táblázatban nincs rendezhető oszlop, a rendezés-választó nem jelenik meg (eddig egyetlen „Nincs rendezés” opcióval állt ott).
* **Hiba – gombfelirat „…”:** a Lalezar a kipontozást (U+2026) egyetlen pontként rajzolta („Mentés…” → „Mentés.”); a jelre tartalék betű kerül.
* **Hiba – SelectField:** tiltott mezőn a kapott `placeholder` látszik (pl. „Előbb a kategóriát válaszd ki”), nem „Nincs választható elem”.
* **Hiba – VideoUpload / VideoPlayer:** nem önellentmondó a hibaszöveg („MP4 – csak MP4 lehet”): ha a kiterjesztés engedett, de a tartalom nem olvasható, „nem tudjuk beolvasni” + teendő (`checkFiles` új `unreadable` opciója).
* **Hiba – fájlellenőrzés:** az átnevezett más formátum (pl. iPhone HEIC `.jpg`-ként, MOV `.mp4`-ként) „rossz formátum (HEIC)” üzenetet kap, nem „olvashatatlan”.

## 1.34.1 – 2026-10-02

* **Hiba – AppShell telefonos fiók + ShellAccount menü:** ha a fiókmenü egy pontja ablakot nyitott (pl. „Hibajelentés”), a kihúzható fiók nyitva maradt, és modálisként magánál tartotta a fókuszt – az új ablak mezőibe nem lehetett írni. Új `ShellNavContext` (`useShellNav().closeNav()`): a ShellAccount menüpontja választáskor bezárja a fiókot. Keret nélkül nem csinál semmit. A partner-app e2e-tesztje találta (PARTNERAPP).

## 1.34.0 – weboldal: mozgás, személyiség és marketing-elemek

**Mozgás (Javaslat 11).** A méhecske nem tapéta, hanem szereplő: akkor mozdul, amikor történik
valami. Végtelen mozgás nincs, ezt a `bc-motion.css` már kimondta.
- `bc-web-erkezes` (a hero méhecskéje egyszer repül be), `bc-web-zum` (a gazdátlan `bc-buzz`
  keyframe végre szerepet kap), `bc-sticker`, `bc-web-in`, `bc-figure.is-framed` és `.is-tilt`.
- `tools/webflow-build.js` → `dist/weboldal/beeco-web.css`, `beeco-web.min.css` és
  `beeco-web-oldal.min.css`: a Webflow egyedi kód mezőjébe beilleszthető blokkok, a DS saját
  CSS-éből generálva, a változónevek automatikus átírásával. Az oldal-profil 2,8 kB.
- HIBAJAVÍTÁS a generátorban: a blokkdaraboló a záró kapcsos zárójel mentén vágott, ami
  kettévágta a @media és @keyframes blokkokat. Most zárójel-számlálással dolgozik.

**Marketing-elemek (Javaslat 12).** A beeco.hu valódi tartalomból való újraépítése után
27 sor saját CSS maradt a fej-kódban; ez a lista lett az elemkészlet:
- `bc-sec.is-ruled` és `bc-ruled` (szekció-elválasztó), `bc-hero` (+ `is-even`, `is-mirrored`),
  `bc-stores` és `bc-store` (+ `is-accent`), `bc-rating` (+ `-stars`, `-text`, `-sub`),
  `bc-price` (+ `is-lg`, `bc-price-old`, `bc-price-note`), `bc-howto` (+ `is-row`).
- A `bc-howto` a `bc-steps` MELLÉ kerül, nem helyette: az kompakt folyamatjelző, ez marketing-lista.
- `termek/bemutato.html` új „Weboldal” szakasz: mind látszik élőben.

**Tesztelés.** `docs/weboldal.md` 5/b: minden oldalfejlesztéshez kötelező e2e és egységteszt
(működés, teljesítmény, láthatóság, takarás, eltartás, billentyűzet, szerkezet, szöveghelyesség,
SEO, mozgás, biztonság, WCAG 2.2 AA), és `.github/workflows/weboldal.yml` éjszakai őrjárat.

## 1.33.1 – 2026-10-02

* **Hiba – AppShell telefonos fiók + UnsavedChangesGuard:** ha egy kitöltött űrlapról a ☰ menü linkjével navigáltak el, az őr megállította a kattintást, így a fiók nyitva maradt, és modális rétegként letakarta (kattinthatatlanná, felolvasónak láthatatlanná tette) a „Nem mentett változásaid vannak” ablakot. A fiók most a menüben lévő linkre koppintáskor mindig bezár (dokumentum-szintű figyelő). A partner-app e2e-tesztje találta (PARTNERAPP).

## 1.33.0 – webes réteg (Webflow) és a nyilvános weboldal elemei

A beeco.hu a termékbőrt kapja, de Webflow-ban készül, ezért nem tud `npm install`-lal DS-t húzni.
Új réteg, ami a bemenetet generálja és a kimenetet méri.

- `tools/webflow-build.js` → `dist/weboldal/webflow-valtozok.json` (57 változó, világos + sötét)
  és `paletta.json`. A nevek a DS saját CSS-ét követik (`bc-r-*`, `bc-sp-*`, `bc-fs-*`, `bc-tap`).
- `termek/css/bc-web.css`: a nyilvános weboldal elemei, csak tokenekből. Tartalomszélesség és
  szekció-ritmus (`bc-wrap`, `bc-sec` + 4 változat), marketing-tipográfia (`bc-display`, `bc-title`,
  `bc-subtitle`, `bc-lead`, `bc-body`, `bc-eyebrow`), rács (`bc-grid-2/3`), és a bizalmi elemek:
  `bc-link` (mindig aláhúzva, WCAG 1.4.1), `bc-quote`, `bc-logos`, `bc-figure` (rögzített képarány,
  CLS ellen), `bc-source` (a „szám csak forrással” szabály látható alakja).
- `docs/weboldal.md`: token→Webflow-változó megfeleltetés, osztálynevek, a kötés pontos alakja,
  a Webflow API tanult korlátai, publikálási szabály, menetrend.
- `tools/web-ellenor.js`: az élő oldal átvizsgálása 4 nézetben (Playwright + axe-core) – működés,
  kilógás, 44 px, fókusz, kontraszt, DS-en kívüli szín/sarok/árnyék/betű, szerkezet, SEO, linkek.
- `tools/web-osztalyleltar.js`: a definiált és a ténylegesen használt osztályok összevetése.
- `tools/web/oldal-meres-web.js`, `tests/check-weboldal.js` (az `npm test` része),
  `.github/workflows/weboldal.yml` éjszakai őrjárat.
- Javaslat 10 jóváhagyva (`docs/javaslatok/10-weboldal-elemek.md`).

## 1.32.0 – 2026-10-02

**Vonalgrafikon: állapot-paletta, sorozat-kapcsoló, végcímke csak ha kifér** (Javaslat 14, a partner-appból – PARTNERAPP).
* `ChartData.palette: 'allapot'` → a sorozatok a `--bc-data-allapot-1…5` színeket kapják (színtévesztő-módban az `-cb` párt); a kártya, a rajz és a jelmagyarázat egyformán (`.bc-pal-allapot`).
* `ChartCard seriesToggle` (LineChart-tal): a jelmagyarázat elemei kapcsológombok (`aria-pressed`, érintőn 44 px); a kikapcsolt sorozat színe/alakja a helyén marad, az adattáblában megmarad; a tengely a látható sorozatokhoz igazodik. `ChartSeries.hidden`.
* **Hiba:** a `LineChart` végcímkéje görgethetővé szélesítette a rajzot, ha 30 nap + címke nem fért el (a címke a látható részen kívülre került) → a végcímke csak akkor jelenik meg, ha görgetés nélkül kifér; különben a felső jelmagyarázat elég. `Frame padRight(narrow, spare)`.
* Kapcsoló-szabályok (review után): az utolsó látható sorozat nem kapcsolható ki; a kikapcsolt sorozat hiánya nem rajzol „nincs adat” sávot; adatcsere után a kikapcsolás nem ragad be; kapcsoláskor nem ugrik a rajz (a címke-hely az összes sorozatból). A `HBarChart` is kapja a palettát.
* Tesztlap: `adat-grafikon` → „graf-allapot”.

## 1.31.0 – 2026-10-02
Javaslat 13 – működést javító elemek (Kristóf jóváhagyta 2026-10-02). Tesztlap: `kieg3-mukodes` (8 forgatókönyv).
- Új: **useListState** + **listStatus** + **clampPage** – lista-állapot a címsorban (router-független adapter), az állapot-döntés egy helyen (isPending-szabály, üres vs. nincs találat).
- Új: **MapPanel** – egységes térkép-keret a meglévő `.bc-map` öltözettel: jelmagyarázat-hely, töltés / hiba / üres, „Térkép | Lista” váltó (a lista linkes – billentyűzet, képernyőolvasó).
- Új: **StageDialog** – teljes képernyős bemutató-réteg (fókuszcsapda, Esc, fókusz vissza; `closable={false}` folyamat közben; `announce` élő bejelentés; opcionális teljes képernyő).
- Új: **ScheduleField** + **scheduleIssues** – Azonnal / Időzítve, elhagyható vég; múltbeli kezdés és a kezdés előtti vég jelzése.
- Új: **StatusBadge** – állapotjelvény hangnem + piktogram + felirat (nem csak szín).
- Új: **notify.undo** – visszafordítható művelet „Visszavonás” gombbal (10 mp).
- Új: **useDraft** + **DraftNotice** + **EditPage `draft`** – piszkozat az eszközön, visszaállítás-ajánlat, sikeres mentés után törlődik.
- Javítás: **DataTable** kliensoldali lapozásnál szűkülő adat után az utolsó létező lapra lép (eddig üres lap maradt).
- Javítás: `.bc-map` – a később betöltődő Leaflet CSS sem írja felül (betű, buborék, forrásjelölés átlátszatlan, bezáró gomb és nagyító 44 px, DS-gomb a buborékban).
- Mérő: **fagyasztás** (alap: be) – átmenet/animáció nélkül mér (a megállt átmenet álkontrasztot adott); a `color(srgb …)` színt is helyesen olvassa.

## 1.30.0 – 2026-10-02
- **smoke.js**: az időkorlát a projekt `smoke.config.json`-jából állítható (`limitPerc`, `limitPercOffline`; alapból 6 / 12 perc). A beeco-szelektalj 25+ játékkal online + offline + kioszk-futásban már nem fért bele a 12 percbe.

## 1.29.0 – 2026-10-02
- Új: **„állapot” adatskála** (Javaslat 12): `--bc-data-allapot-1…5` (levél → méz → piros) és színtévesztő-barát párja `--bc-data-allapot-cb-1…5` (kék → narancs); a fekete jel minden fokozaton ≥ 4,5:1 (`check-tokens` ellenőrzi). Tesztlap: `adat-mutato` „Állapot-skála”. Az első fogyasztó a partner-app öntözési szomjúság-skálája.

## 1.28.0 – 2026-10-02
- **ListPage**: új `noResultsText` beállítás a „nincs találat” állapot magyarázatához. Eddig mindig a méhecske keresési tippje jelent meg („Próbáld rövidebben, vagy ékezet nélkül.”) – kereső nélküli, csak szűrős listán (pl. hónapválasztó) ez félrevezető volt. Tesztlap: `sablon-lista` („Szűrésre nincs találat”).

## 1.27.1 – 2026-10-02
- Javítás: érintős eszközön a táblázat-cellák linkje a magasság mellett **szélességben** is legalább 44 px (a nagyon rövid név, pl. „vds” eddig 22 px széles célfelület volt). Tesztlap: `adat-tabla` („Rövid nevű link a cellában”).

## 1.27.0 – 2026-10-02
- Új: **évszakos díszítés** a méhsejt-háttéren (Javaslat 11): `.bc-honeycomb[data-evszak]` (virág · nap · levél · hópehely, maszkként, a tartalom alatt) és `AppShell season="auto"`; `evszak(date)` segéd. Tesztlap: `tema`.
- Javítás (mérés): az oldalmérő (`bcMeres`) a mező vizsgálatánál kihagyja a rejtett belső mezőt (pl. a Radix jelölőnégyzet `aria-hidden` „bubble” inputját) – eddig téves „mezőnek nincs címkéje” P1-et adott; a `role="checkbox"` is vezérlőnek számít.

## 1.26.1 – 2026-10-02
- Javítás: a **Logo** (`.bc-logo`) kifejezett szélességet kap a magasságból (`--_h` × 512/313). Oszlopos flex- vagy grid-tárolóban (pl. belépő kártya) eddig kinyúlt teljes szélességre, és a kép középre ugrott a balra igazított szöveg fölött. Tesztlap: `tema` („Logó oszlopos flex-tárolóban”).

## 1.26.0 – 2026-10-02
- **MonthCalendar**: új `kinds` beállítás – mely tartalomfajták szerepeljenek a jelmagyarázatban és a szűrőben (alap: mind a három). Így olyan naptár is épülhet rá, ahol csak két fajta van (pl. a partner adatlapján: esemény + kupon-időzítés), üres jelmagyarázat-tétel nélkül. A „minden fajta ki van kapcsolva” üzenet is ehhez igazodik. Tesztlap: `media-naptar` („Csak két fajta”).

## 1.25.0 – 2026-10-02
- Új: **sötét módú logó** (`web/assets/brand/logo-sotet.webp` – a meglévő logóból, csak az átlátszó háttér melletti fekete részek krémszínűek) és **`Logo`** React-elem / `.bc-logo` CSS, amely a témával magától vált (Javaslat 10).
- Új: **méhsejt-háttér** – `.bc-honeycomb` (CSS-maszk a méz szerep színéből, a tartalom alatt, nyomtatásban rejtve) és `AppShell pattern="honeycomb"`; a partner-app mintájából, az admin is használhatja. Tesztlap: `tema`.
- Új token: **`z.behind` = −1** (`--bc-z-behind`, Tailwind `z-behind`) – díszítő réteg a tartalom mögött.

## 1.24.1 – 2026-10-02
- Javítás: érintős eszközön a táblázat-cellák linkjei (pl. a sor címe, telefonos kártyanézetben is) legalább 44 px magas célfelületet kapnak (eddig a szövegsor magassága, ~21 px).

## 1.24.0 – 2026-10-02
- Új export: **FieldInput** és **useFieldContext** (+ `FieldCtx` típus) – saját mező (pl. natív fájlválasztó) bekötése a `Field` címkéjéhez, súgójához és hibájához (id, aria-describedby, aria-invalid). Eddig csak belül volt elérhető.

## 1.23.0 – 2026-10-01
- Új: **téma-váltó** (Javaslat 09, a partner-app sötét módjából): `ThemeProvider`, `useTheme`, `ThemeToggle` (ikongomb / háromállású: Világos · Sötét · Rendszer szerint), `themeInitScript()` a villanásmentes induláshoz. A `<html>` `data-theme` + `.dark` jelzőit írja, a választást megjegyzi, a rendszer és más fül váltását követi. Tesztlap: `tema`.
- Új: **felülírható feliratok** kétnyelvű apphoz – `AppShell labels` (menü nyitása/zárása, kinyitás/becsukás), `ShellAccount menuLabel` + `loadingLabel`, `HelpButton srLabel`. Az alapérték magyar, a meglévő fogyasztóknak nem változik semmi. Tesztlap: `reteg-vaz-felirat`.

## 1.22.0 – 2026-10-01
- Új: **InfoCard** + **InfoGrid** (`.bc-info`, `.bc-info-grid`) – címke–érték adatlap a részletoldalak Áttekintés fülére; üres érték helyett „nincs megadva”, a sortörés megmarad, a hosszú szó tördelődik. Tesztlap: adat-mutato.

## 1.21.1 – 2026-10-01
- Javítás: a SectionSwitch a tartalom szélességéhez tördel (konténer-lekérdezés), nem a képernyőéhez – oldalmenü mellett nem lóg ki.

## 1.21.0 – 2026-10-01
- Új: **SectionSwitch** (nagyválasztó, `.bc-secsw`) – egy szakasz 2–5 fő nézete közti linkes váltó az oldal tetején középen, a cím fölött; telefonon 2 oszlopos rács. Első használat: admin Naptár (naptár · események · havi kampányok · speciális napok).

## Elmaradt tétel (1.20.x idejéből, a 1.20.3 előtt; a „Készül” szakasz mostantól a fájl elején van)

* **`[WEB]` weboldal-réteg** (JAVÍTÁS, a játékokat nem érinti): `docs/weboldal.md`: a tokenek megfeleltetése a beeco.hu
  Webflow-osztályaira, a csak weboldalon használt minták listája `[WEB]` jellel; hivatkozás az `arculat.md` 2. és új 12. pontjában és a README-ben.

## 1.20.3 – 2026-10-01
* A csak piktogramos gomb jele: `.bc-btn.is-icon` (a Button felirat nélkül magától kapja) – az aria-label alapú felismerés a szöveges másológombra is hatott.

## 1.20.2 – 2026-10-01
* Javítás: az 1.20.1 „csak piktogramos gomb” szabálya a szöveges gombokra is hatott (a felirat szövegcsomópont); most csak `aria-label`-es, egyetlen svg-t tartalmazó gombra.

## 1.20.1 – 2026-10-01
* Javítás: csak piktogramos `.bc-btn`-en nincs optikai betű-korrekció (a piktogram középen ül).
* Mérés: a `<video>`/`<audio>`/`<canvas>` tartalék-szövegét nem vizsgálja (nem látszik).

## 1.20.0 – 2026-10-01 – árnyék-szabály, kattintható kártya, lapozó, zöld jelölő (Kristóf kérése)
* **Új token: `--bc-shadow-soft`** (nagy, halvány, elmosott) – a nem kattintható dobozok (kártya, statisztika, táblázat, mentés-sáv) ezt kapják; a kattinthatók maradnak kemény árnyékkal.
* **Kattintható kártya:** `.bc-card.is-link` + `.bc-card-link` – az egész kártya kattintható, rámutatásra emelkedik, fókuszkeret a kártyán.
* **`.bc-divided`:** csoportok közti elválasztó vonal.
* **Lapozó:** első és utolsó lap gomb, „1. oldal / N” kiírás.
* **Jelölőnégyzet:** bejelölve erdőzöld, fehér pipa; a pipa háttérkép (Safari/Firefox-ban nem csúszik ki).
* **Oldalfej:** a leírás nem korlátozott 65 karakterre – kitölti a cím-sávot.

## 1.19.2 – 2026-10-01
* Javítás: a nézetváltó (SegmentedControl) a szűrősorban is alulra igazodik (1.19.0-ban felülre került).

## 1.19.1 – 2026-10-01
* Javítás: a bejelölt jelölőnégyzet szabálya a méz háttér mellé kiírja az on-accent színt (a check-tokens szabálya).

## 1.19.0 – 2026-10-01 – jelölőnégyzet, súgó, árnyékok, tartalomszélességű szűrők (Kristóf kérése)
* **CheckboxInput** (új atom) és márkázott jelölőnégyzet mindenhol (Checkbox, táblázat-sor): fekete keret, méz + pipa, részleges „–”, tiltott, hibás.
* **Súgó (ⓘ):** háttér és körvonal nélkül; rámutatásra is nyílik (250 ms), a buborékon tartva nyitva marad, kattintásra rögzül.
* **Árnyékok:** csendes kártya, galéria-csempe, aktív fül, aktuális lap, bejelölt jelölő kemény árnyékot kap; az üres/hibás lista-állapot és az irányítópult-értesítés kártyája nem lapos többé. Gépi „Árnyék” mérés.
* **Szűrők és nézetváltó** tartalomszélességűek (hug).
* Tesztlap: `mezok` (+2 forgatókönyv: jelölő-állapotok, rámutatásos súgó).

## 1.18.1 – 2026-10-01
* A gépi mérés a csomagban is: `dist/meres/oldal-meres.js` (`window.bcMeres({ w, touch })`) – a projektek (admin, partner) saját oldalain is futtatható.

## 1.18.0 – 2026-10-01 – gombok: piktogram-szabály és igazítás (Kristóf szabálya)
* **Közös piktogramok:** `IcSave`, `IcTrash`, `IcNew`, `IcInfo`, `IcEdit`, `IcOpen`, `IcX`, `IcOk`.
* **EditPage** mentés-gombja és a **ConfirmDialog** megerősítő gombja alapból piktogramot kap (`submitIcon`, `confirmIcon` felülírja); a „kész” pipa is piktogram.
* **Igazítás (javítás):** a piktogram nem az alapvonalon ül (blokk-elem), a Lalezar-feliratot optikailag középre toljuk (0,085 em) – a nézetváltó piktogramja 2 px-szel, a gombfeliratok 1,7 px-szel voltak elcsúszva.
* **Gépi mérés** minden tesztlapon (`tools/komp/oldal-meres.js`): piktogram–betű középvonal, szövegmező belső margója, mező-sorok alja egy vonalban, piktogram a mentés/törlés/új/szerkesztés/info gombokon, név és súgó-buborék a csak-piktogramos gombon.
* Szabály: `docs/termek-arculat.md` 6/A, `docs/komponensek.md` 3.4/b. Tesztlapok gombjai a szabály szerint.

## 1.17.1 – 2026-10-01
* **Javítás – AppShell:** hosszú márkanévnél a becsukó gomb 44 px alá zsugorodott és a feliratra csúszott; most a márka vágódik. Tesztlap: hosszú márkanév + gombméret-ellenőrzés.

## 1.17.0 – 2026-10-01 – Javaslat 08: becsukható oldalsáv, felhasználó a sáv alján, fejléc nélküli váz
* **AppShell:** `collapsible` + `collapseKey` (ikon-sáv, az eszköz megjegyzi), `account` (a sáv alja, a telefonos fiókban is), `brandCompact`; `topbar` nélkül asztalon nincs fejléc.
* **ShellAccount** (új molekula): avatar, név, szerep, menü (kijelentkezés).
* Tesztlap: `reteg-vaz` (+4 forgatókönyv). Javaslatlap: `docs/javaslatok/08-becsukhato-sav.md`.

## 1.16.1 – 2026-10-01
* **Javítás – sablon gombsor (EditPage), keskeny kijelzőn:** hosszú gombfeliratnál („Partner létrehozása”) a gombok balra kilógtak a sávból; most a felirat tördel. Tesztlap: `sablon-szerkeszto` (`?allapot=hosszu` hosszú mentés-felirattal). Az admin Új partner oldala hozta elő.

## 1.16.0 – 2026-10-01 – Javaslat 07: vágás feltöltés előtt, csak olvasható képleírás
* **ImageUploader `crop`:** rögzített képarányú vágás minden fájlnál, feltöltés előtt (`CropDialog`, sorban: „1/2”, kihagyható). Új export: `CropDialog`, `cropToFile`, `UploadCrop`.
* **`altEditable={false}`** (ImageUploader, Gallery): ha a backend nem tárolja a leírást, a projekt adja az alt-ot. Ilyenkor nincs menüpont és „Leírás kell” jelzés.
* Tesztlap: `media-kepek` (+2 eset, +2 forgatókönyv). Javaslatlap: `docs/javaslatok/07-kepfeltoltes-admin.md`.

## 1.15.1 – 2026-10-01
* **Javítás – TagPicker, Combobox:** ha az `onCreate` elutasít, nincs kezeletlen hiba. A megszakítás (`AbortError`, pl. a projekt saját ablakában Mégse) csendes, és a beírt név megmarad. Más hibánál az üzenet a mező alatt jelenik meg. Új segéd: `createError`. Tesztlap: `valaszto` (+2 forgatókönyv). Az admin partner-címkéi hozták elő.

## 1.15.0 – 2026-10-01 – a teljes komponenskészlet (02–06), méhecske-szereplők, mozgás, sprite-ok
Kristóf jóváhagyásai: 02, 03, 04 és 05 javaslat Claude javaslata szerint; „mehetnek a maradék komponensek”; a mozgás bővítése a neo-brutalista és méhecskés irányhoz; méhecske-sprite (kódból + SpriteCook a nehézre; Lottie + sprite-lap + WebP; 6 szereplő); angol szöveg csak kérésre.
* **02 – Adat és grafikon:** DataTable (TanStack: rendezés, kijelölés + tömeges sáv, kinyitható sor, oszlopméretezés, lapozás 10/25/100, sűrűség, kártyanézet telefonon), FilterBar (keskenyen „Szűrők (N)” panel), StatTile, ChartCard (3/B: cím, egység, időszak, súgó, „Hogyan olvasd?”, adattábla, forrás) + saját SVG-grafikonok (oszlop, vonal, csoportos, halmozott, sparkline, hőskála) – minden adatjel kontúrral, színtévesztő mód.
* **03 – Rétegek és navigáció:** Modal, ConfirmDialog, TypeToConfirm, Drawer (saját URL), TooltipIconButton, DropdownMenu, RowActions, Tabs, NavTabs, Accordion, PageHeader, Breadcrumbs, usePageTitle, AppShell (900 px alatt fiók-menü), **saját értesítés-rendszer** (`notify.*` + `<Toaster/>` – a javaslat a react-toastify mögé tette volna; Claude saját megoldást kért, hogy a partner is használhassa; az API ugyanaz).
* **04 – Média és speciális:** ImageUploader + Gallery (borító, sorrend húzással és menüből, kötelező alt), Lightbox, ImageCropper (react-easy-crop burok), Stepper, VideoUpload, FileImport + ImportResult (Excel, „B” átmeneti változat), térkép-jelölők és -vezérlők Leaflethez (függőség nélkül), MapLegend, HeatScale, MonthCalendar, OpeningHoursEditor, Avatar.
* **05 – Méhecske, mozgás, szöveg:** Bee, BeeMoment, **szövegkészlet** (`tokens/hangnem.json`: 15 pillanat, 12 szereplő – szóvicc mindig sima jelentéssel), `say()`; mozgás: Stagger, useCountUp, celebrate (hatszög-konfetti), shake, HexLoader, ProgressBar, Button „mentve-pipa”; CSS: pecsét, kártya-emelés, rázás, fül-jelző, mézsejt-töltő, csíkos haladásjelző, figyelem-zümmögés (`bc-motion.css`).
* **Méhecske-sprite-ok** (`tools/meh-sprite/`, `dist/meh/`, `docs/meh-sprite.md`): 6 szereplő kódból animálva a meglévő méhecskéből (szárny/test szétválasztás), Lottie 14–23 KB (mobilapp), sprite-lap 1×/2×/3× WebP, animált WebP; `BeeSprite` komponens; véges ismétlés, csökkentett mozgásnál áll. SpriteCook skillek telepítve – a használatához Kristóf beállítása kell.
* **06a – Kiegészítők:** PhoneField, CopyButton, DownloadButton, Slider, RangeSlider, UnsavedChangesGuard + useUnsavedChanges, OfflineBanner, ErrorPage, NotFoundPage, ForbiddenPage, SessionExpired, Timeline, PreviewCard (partner, kupon, értesítés – „így látszik az appban”), AudienceBuilder, CompareMerge, ReviewQueue.
* **06b:** LocationPicker (térkép kívülről, címkereső, koordináták), PrizeDrawReveal, VideoPlayer, VideoEmbed (kattintásig semmi nem megy a YouTube-ra), VideoPreview.
* **06c – Oldalsablonok:** ListPage, DetailPage, EditPage (hibaösszesítő, nem mentett változások, mentve-pipa + méh), Dashboard.
* **Új tokenek:** z-index skála (`--bc-z-*`); a nyers z-index tiltva.
* **Javítások (az önteszt fogta meg):** a tooltip programozott fókuszra nem nyílik, és nem halmozódik; a fülsor rejtett szövege nem tolja ki az oldalt telefonon; a rádiócsoportnak van hozzáférhető neve (legend a helyén); tiltott ikongomb halvány; a keresős legördülőnek szerveroldali módja (`filter={false}`, `onQueryChange`, `minChars`); a `useCountUp` nem késik egy képkockát; két `.bc-progress` ütközés feloldva; a SearchBox keresési régiónak neve van; a mérő a beállított nézet-szélességhez mér (mobil emulációnál rejtve maradt a kilógás).
* **Ellenőrzés:** a tesztlapok is típusellenőrzést kapnak; a TanStack és a react-easy-crop külső függőség (nem kerül kétszer a projektbe); katalógus: `docs/komponens-katalogus.md` (`tools/katalogus.py`).

## 1.14.1 – 2026-10-01
* Javítás (a CI-önteszt fogta meg Linuxon): a túl hosszú beillesztés „levágtam” jelzését a beillesztés utáni input-esemény néha letörölte – most időzítéstől független.
* Forgatókönyv: a súgó bezárása utáni fókusz-visszaadást megvárja (egy képkockával később történik) – 5× egymás után stabil.

## 1.14.0 – 2026-10-01 – React-komponensek (Javaslat 01 – Űrlap, jóváhagyva: 1A, 2A, 3A, 4A, 5A) + gépi önteszt
* **React-réteg** (`@beeco/design-system/react`, forrás `react/src/`, kimenet `dist/react/` – `tools/react-build.js`, esbuild): Field (címke + súgó ⓘ + tartomány + élő számláló + hiba/jelzés), HelpButton, Button, IconButton, TextField, TextArea (pl. 213/255), NumberField (magyar formátum, betű/2. tizedesjel/fölös mínusz tiltva, határra igazítás kilépéskor + jelzés; `clamp="input"`), SelectField, Checkbox, RadioGroup, Switch, SearchBox, SegmentedControl (3A), Combobox (1A: egyes/többes, új elem, ékezet nélküli keresés, 1000+ opció, „+N”, max.), TagPicker (4A: felhő ≤ 20, fölötte legördülő), DatePicker + DateRangePicker (2A: gépelhető, hétfő, tiltott napok, időpont, UTC-segédek), FormSection, FormActions. Viselkedés: Radix Popover (MIT).
* **Új CSS:** `termek/css/bc-field.css` (súgó gomb, lebegő réteg, tartomány + számláló, kereső, nézetváltó, címkefelhő), `bc-picker.css` (legördülő, lista, naptár).
* **Kötelező mező-részek és grafikon-részek, bővített önteszt-kör** (`docs/komponensek.md` 3/A, 3/B, 3/C – Kristóf kérése).
* **Gépi önteszt:** `tests/check-komponensek.js` – 5 tesztlap × 8 nézet × világos/sötét: forgatókönyvek (35), konzolhiba, kilógás, 44 px, kontraszt, 3/A, látható fókusz, axe-core (WCAG 2.2 AA), csökkentett mozgás, hosszú feladatok. Eredmény: 35/35, 0 lelet. CI: Playwright Chromium.
* **HIBAJAVÍTÁS (az 1.12–1.13-ban is!):** a `--bc-focus` szerep önmagára hivatkozott → a böngésző eldobta, **a billentyűzetes fókuszkeret sehol nem látszott**. Javítva a generátorban; a `check-tokens` mostantól megfogja az önhivatkozást. A fogyasztó projektekben (admin) verzió-emelés kell.
* Javaslatok jóváhagyásra: **02 – Adat és grafikon**, **03 – Rétegek és navigáció**, **04 – Média és speciális** (`javaslatok/`, `docs/javaslatok/`).
* A lenyíló rétegek a látható területen belül maradnak (görgethetően).

## 1.13.1 – 2026-10-01 – komponens-szabálykönyv, javaslatok, GitHub Pages
* **`docs/komponensek.md`** (Kristóf kérése): meglévőből dolgozz (keresési sorrend), atomic szintek (token → atom → molekula → organizmus → sablon → oldal), **kötelező öntesztek minden beviteli mezőre és grafikonra** (működés, 8 nézet × világos/sötét, UX/UI-szabályok, szélső esetek katalógusa), Definition of Done, közös definiálás javaslatlappal és Kristóf jóváhagyásával.
* Javaslat-sablon: `docs/javaslatok/_sablon.md`; **Javaslat 01 – Űrlap** (`docs/javaslatok/01-urlap.md`, makettek: `javaslatok/01-urlap.html`) – jóváhagyásra vár.
* GitHub Pages kezdőlap (`index.html`, `.nojekyll`); a repó publikus (Kristóf döntése).
* `beeco-ds` skill, `CLAUDE.md`, `docs/rendszer.md`, `docs/termek-arculat.md`: hivatkozás a komponens-szabályokra.

## 1.13.0 – 2026-10-01 – SCSS-kimenet bővítése (az admin átállásából)
* `dist/scss/_beeco.scss`: minden skálaelem egyedi változóként is (`$bc-fw-bold`, `$bc-bw-hair`, `$bc-lh-normal`, `$bc-sp-4`, `$bc-shadow-m` …), új függvények: `fw()`, `bw()`.
* `$bc-hex-<primitív>` és `$bc-hex-role-<szerep>`: fordítási idejű hex-értékek **csak** SCSS-színfüggvényhez (`rgba($x, .3)`) és régi kód áthidalásához – sötét módban nem váltanak, új kódban a `var()`-os szerep a helyes.

## 1.12.0 – 2026-10-01 – egységes beeco design system
A kit a **teljes beeco-márka design systeme** lett (repó: `hegebeeco/beeco-design-system`). Kristóf döntései: közös atomok + két bőr
(a termékek az app neo-brutalista vonalát követik fekete tintával, a játékok maradnak a Méhsejt-dioramánál), egy forrás → generált
kimenetek, sötét mód tokenszinten, sorrend: DS → admin → partner. **A játékokban semmi nem változik.**
* **Egy forrás:** `tokens/core.json` (38 primitív szín, betű, skála, térköz, mozgás, adatskálák), `tokens/theme-termek.json` (28 szín-szerep világos + sötét, sarok, keret, kemény árnyék, kötelező kontraszt-párok), `tokens/theme-jatek.json` (a `tokens.css` tükre).
* **Generált kimenetek** (`tools/tokens-build.js` → `dist/`): `beeco-tokens.css` (`--bc-*`), `beeco-fonts.css`, `scss/_beeco.scss`, `tailwind/preset.cjs` (a Tailwind alap-palettája ki), `dart/beeco_tokens.dart`, `tokens.json`.
* **Termékbőr elemei** (`termek/css/bc-*.css`): gomb, ikongomb, űrlap (mező, legördülő, mértékegység, jelölő, kapcsoló, rács), kártya, oldalfej, fülek, felugró ablak, címke, sáv, értesítés, töltés, üres állapot, táblázat, statisztika, lapozó, alkalmazás-váz. Élő bemutató: `termek/bemutato.html` (minőségkapu: 0 P0/P1, világos + sötét, 320–1280 px).
* **Ellenőrzések:** `tests/check-tokens.js` (dist friss, kontraszt mindkét módban, párosság a játékokkal, `bc-` szabályok: nyers szín, nem létező token, `ease-in`, nyers betűméret, lassú átmenet, méz háttér szövegszíne) · `tools/ds-lint.js` / `npx beeco-ds-lint` a termék-projektekhez, racsnival.
* **Szabálykönyvek:** `docs/rendszer.md`, `docs/termek-arculat.md`, `docs/app-atallas.md` (Bencének), `DESIGN.md`; skill: `beeco-ds`.
* **Csomag:** `package.json` (`@beeco/design-system`, git-függőségként: `github:hegebeeco/beeco-design-system#v1.12.0`), CI: `.github/workflows/check.yml`.

## 1.11.0 – 2026-09-29
* **Új matricák (B szint):** 19 Hűtő-mester étel (`art-huto-b.js`: főtt rizs, füstölt lazac, tiramisu, pulykamell, hamburgerhús, pácolt csirke, paprika, szőlő, csemegekukorica, spenót, cukkini, majonéz, savanyúság, salátaöntet, liszt, sütőtök, batáta, éretlen avokádó, görögdinnye + `f_konzerv`) és 8 Greenwashing-tárgy (`art-gw-e.js`: halrudacska, kerti pad, vízforraló, ágynemű, polárpulóver, hajbalzsam, papírtányér, autógumi); bemutató: `kit.html`, `arculat.html`; `docs/rajzolas.md` frissítve.

## 1.10.1 – 2026-09-29
* **Javítás:** `arculat.html` – a rács oszlopa nem lehet szélesebb a helynél (`minmax(min(var(--min), 100%), 1fr)`); 320 px-en a Mozgás rész 36 px-t kilógott (minőségkapu P1).

## 1.10.0 – 2026-09-29
* **Mozgás 2.0 (Emil Kowalski + taste-design + Impeccable DS-review):** új tokenek `--ease-out`, `--ease-in-out`, `--ease-drawer`, `--t-press`; nyomás-visszajelzés minden gombon, hover csak egérrel, alsó lap javítások (visszaugrás, pöccintés, súrlódás, második ujj); színes oldalcsík helyett színminta; kontraszt a méz felületen; eredménypanel: látható mérőszám-feliratok, csendes app-banner, `nextLabel`.
* **Új: játékérzet-modul** `web/js/ds-juice.js` – `DS.motion.stagger` (sorban érkezés), `.chain` (láncreakció emelkedő hanggal, Promise), `.swipe` (döntés-kártya kirepül), `.meter` (`.ds-meter` animált váltása + változás-jel), `.celebrate` (nagy pillanat); hangok `dsSound('swipe' | 'whoosh' | 'chain')`; `ds-anim-swipe` a `ds-motion.css`-ben. Betöltés a `ds-ext.js` után. Bemutató: `arculat.html` → Mozgás. Mind megáll a „Kevesebb mozgás” mellett.
* **Matricák és 3D:** Élő lánc (4 élőhely), A mi bolygónk (+2050 képeslapok), Digitális rendelő matricái; Tanösvény és Csillagvizsgáló 3D épület; `katalogus.js`, `orbit.js` frissítés.
* A beeco-szelektalj játékvilágban használva: 6 játék játékérzet-átdolgozása, Méhesd-kör, nehézség-kapcsoló (játék-szintű, nem kit).

## 1.9.1 – 2026-09-23
* **Javítás (fontos):** a `tokens.css`-ben a „Nagyobb betűk” blokk tévedésből a `:root` közepére került, és kiütötte a sarok-, térköz- és árnyék-tokeneket – emiatt minden doboz szögletes lett. A blokk a fájl végére került, és a `check-arculat` mostantól ellenőrzi, hogy a lényeges tokenek a `:root`-ban vannak.
* **Betöltés:** az offline mód service workere a betöltés után **8 másodperccel** regisztrál (`offline.js`), így a ~6 MB-os előtöltés nem veszi el a sávot az első játéktól. A `sw-lista.js` kihagyja a Three.js helyi tartalékát (csak akkor kell, ha a CDN tiltva van – használatkor kerül a tárba).

## 1.9.0 – 2026-09-23
* **Akadálymentesség:** „Nagyobb betűk” az egész felületre (`tokens.css` → `html.nagy-betuk` méret-tokenek).
* **Új matricák** (`web/js/art/art-extra2.js`, B szint): `pizza` (🍕), `alma` (🍎), `karacsonyfa` (🎄), `hervadt_virag` (🥀), `fogaskerek` (⚙️), `muzeum` (🏛️).
* **`check-i18n`:** a `product` mező csak az `impact.json`-ban számít azonosítónak – máshol fordítható (a Greenwashing terméknevei).
* `docs/nyelvek.md`: fordítási állapot és a visszatérő buktatók (beégetett szöveg → előbb `tr()`, csak utána szótár).

## 1.8.2 – 2026-09-23
* Kioszk (`js/keret/kioszk.js`): a látogató után MINDEN haladás törlődik (rekordok és helyi ranglisták is) – eddig ezek bent maradtak, és a következő látogató az előző eredményeit látta.

## 1.8.1 – 2026-09-22
* Új matricák (`art-tortenelem.js`, B szint, magyar történetekhez): `tuzok`, `golya`, `gat` (árvízvédelmi töltés), `nadas`, `voros_iszap`, `szennyviz_medence`.

## 1.8.0 – 2026-09-22
* Új matricák (`web/js/art/art-tortenelem.js`, B szint, történelmi képregényhez): `gozgep`, `szencsille`, `olajkut`, `olajhordo`, `mutragyazsak`, `tehen`, `balna`, `sas`, `kukorica`, `olajpalma`, `benzinkut`, `halott_fa`, `gyarkemeny`, `lancfuresz`, `varrogep`, `tabla_tuntetes`. Először a „Nagyi mesél” (Helytörténeti Múzeum) játékban.
* Új 3D városi modell: `museum` (`varos-kozpont.js`, oszlopos homlokzat, B szint), a katalógusban is.
* Javítás: a kör vége panel ranglista-sora keskeny kijelzőn nem lóg ki (`.ds-result-lb` rács: `minmax(0, 1fr)`).

## 1.7.0 – 2026-09-22
* Új matricák (`web/js/art/art-kozlekedes.js`, B szint): `e_bringa`, `telekocsi`, `berlet` (🎫), `esernyo` (☔), `esoruha`, `esos_felho`, `viharfelho` (⛈️), `iskola` (🏫), `rendelo` (🏥, zöld kereszt), `aktataska` (💼), `nagyi` (👵), `bakancs` (🥾), `jeges_ut`. Galéria: `arculat.html` → Közlekedés. Először a „Nem gáz a pedál” játékban.

## 1.6.1 – 2026-09-22
* `ds-game.css`: kör vége ranglista – becenév-csipesz (`.ds-result-nick`), üzenet-sor (`.ds-result-lb-note`), a saját sor kiemelése (`li.is-me`). A globális ranglistához (generált becenév, Supabase).

## 1.6.0 – 2026-09-22
* Új 3D város-elemek (`web/js/3d/varos-kozpont.js`, B szint, a `VAROS_MODELS`-be): `townHall` (városháza), `library` (könyvtár), `busStop` (buszmegálló busszal, `{bus:false}`), `market` (piaccsarnok), `recyclingYard` (hulladékudvar 5 konténerrel), `solarRoof({w,d})` (napelem-mező), `bikeLane({len})` (bringaút), `windTurbine` (szélkerék: `{ body, blades, hub }` – a lapát a `hub` pont körül, a Z tengely mentén forog). Katalógus + galéria (`modellek.html`) + `check-3d`. Először a Szelektálj! „Méhesd 2050” városi hubjában.

## 1.5.2 – 2026-09-22
* `i18n.js`: minden nyelvválasztó magától működik (közös kattintás-figyelő – a menü fejlécében nem volt kezelő), és váltáskor az URL `?lang=` paramétere törlődik (különben a link nyelve felülírta a választást).

## 1.5.1 – 2026-09-22
* `orbit.js` (dioráma-kamera): érintésnél ~10 px holtzóna (a koppintás nem billenti el a nézetet), nagy kijelzőn lassabb forgatás – táblagép-teszt után.

## 1.5.0 – 2026-09-21 (Méhesd: város és poszméh)
* **Város-modellek** (`web/js/3d/varos-modellek.js`, `VAROS_MODELS`, B szint): házsor, panelház, iskola, templom, bolt, parkoló,
  út, patak (külön vízfelszínnel), híd, vasúti töltés, temető, gyümölcsös, park, zöldfolyosó-szakaszok hosszra nyújtva
  (virágsáv, sövény, fasor – évszakosan), kaszált rét, élőhely-pont talapzat (`node({ kind })`, álnevekkel).
* **Poszméh** (`varos-poszmeh.js`): királynő és dolgozó csapkodó szárny-részekkel, fészek (rágcsálójárat fűcsomóban), permetezés-jelzés.
* Galéria: új „Méhesd” csoport (39 változat).

## 1.4.0 – 2026-09-21 (kerti 3D készlet)
* **Élő kert modellek** (`web/js/3d/elokert-modellek.js` + `elokert-allatok.js`, `EK_MODELS`, B szint, 43 változat a galériában):
  fa 3 fázisban és 4 évszakban, őshonos sövény, virágos rét, évelőágyás, veteményes (évszakosan), kerti tó és madáritató
  (külön vízfelszín-résszel), esővízgyűjtő, komposztláda, rovarhotel, pad, térkő, ház, terasz, kiskapu, kerítés; állatok:
  vadméh, pillangó, madár, denevér (csapkodó szárny-részekkel), katica, sün, béka, gyík.
* `check-i18n`: a `source2`/`source3` forráscímet sem veti össze.

## 1.3.2 – 2026-09-21
* `check-i18n`: az ezres elválasztót (85 000 ↔ 85,000) nem jelzi eltérő számnak, és a változatlanul hagyott szöveget (pl. eredeti nyelvű forráscím) nem veti össze.

## 1.3.1 – 2026-09-21
* Döntéskártya: új `onLean(oldal, 0–1, kártya)` visszahívás húzás közben – pl. a mérőkön előre mutatható, merre mozdulnak (az „Egy ökos polgármester élete” használja).

## 1.3.0 – 2026-09-18 (nyelvek)
* **Kétnyelvű felület (magyar / angol):** `web/js/i18n.js` – `tr('magyar szöveg')` (a magyar a kulcs, hiányzó fordításnál
  a magyar jelenik meg), szótárak `web/js/i18n/en-*.js`, angol tartalom `web/data/en/*.json` (azonos szerkezet),
  `I18N.fetchJSON`, `data-i18n`, nyelvválasztó `I18N.selectorHTML()`; nyelv: `?lang=en` > mentett választás > böngésző.
  Ellenőrzés: `tests/check-i18n.js` (hiányzó fordítás, eltérő szám/azonosító az angol tartalomban). Szabályok: `docs/nyelvek.md`.
* A közös modulok fordíthatók: kör vége, kioszk, beállítások (**új Nyelv sor**), közös profil (küldetések, jelvények),
  szereplők neve, ds-ext felolvasott szövegei, mechanikák üzenetei; angol szótár: `web/js/i18n/en-kit.js`.
  A `ds.js`-ben tartalék `tr()` – az i18n.js nélkül minden magyarul megy tovább.
* **5 új szerepes méhecske** (`web/assets/brand/roles/`): polgármester, élő kert, ételmentő, beporzó, körforgó –
  az eredeti méhecske + kódból rajzolt kellékek (`tools/meh-szerepek/`, `docs/meh-szerepek.md`).

## 1.2.1 – 2026-09-18
* A 2D hátterek bemutató-oldala (hatterek.html) sem kerül az offline fájllistába.

## 1.2.0 – 2026-09-18 (design system 1.2)
* **10 új `ds-` elem** (`web/css/ds-ext.css`, `web/js/ds-ext.js`, bemutató: `arculat.html` → Új elemek): változásjelző
  (`dsDeltaHTML`, `DS.delta.show`, `dsMeterHTML` szellem-szakasszal), profil-ábra (`dsProfileHTML` radar/sávok), forrás-sor és
  feltételezés-címke (`dsSourceHTML`, `dsAssumeHTML`), első lépés tanító (`DS.coach`), visszaszámláló gyűrű (`DS.ring`),
  csúszka (`dsRangeHTML`), magyarázó buborék (`DS.tip`), alsó lap (`DS.sheet`), képernyő-váz (`.ds-screen`), nagy betű mód (`DS.big`).
* **19 új piktogram** (79 összesen): up, down, plus, minus, undo, hand, alert, eye, city, road, recycle, ring, chart, sheet,
  swipe, grid, network, flow, source.
* **Adatskála-tokenek** (hőtérkép, élőhely): egyirányú és kétirányú skála + színtévesztő-barát változat (`.ds-cb`),
  `DS.scale` – `docs/adatskala.md`; a rács-modul hőtérképe erre állt át (color-mix nélkül).
* **8 új szereplő** (kitalált városlakók: polgármester, boltos, diák, nyugdíjas, kertész, buszsofőr, orvos, tanár) + új
  haj-, fejfedő- és ruha-részlet opciók a `szereplok.js`-ben.
* **Áramlás-mozgás** (`web/js/aramlas.js`, `DS_FLOW`): pöttyök SVG-vonalon és vásznon; a vonal-modulban opcionális.
* **2D háttér-jelenetek** (`web/js/hatter2d/`: város ma/2075 jövő-mérővel, konyha, kert, méhsejt-minta) – bemutató: `web/hatterek.html`.
* **Keret:** a beállítások között „Nagyobb betűk” és „Színtévesztő-barát színek”.
* **Sablon:** a mintajáték változásjelzővel, tanítóval és profil-ábrával.

## 1.1.1 – 2026-09-18
* A kalauz fejlesztői oldalai (kit.html, keret.html, modellek.html, vilag.html, mechanikak.html) nem kerülnek az offline fájllistába.

## 1.1.0 – 2026-09-18

### Új
* **Tartalom ⇄ táblázat (CSV) eszköz, bármelyik játékhoz** – `tools/tartalom.js`. A beeco csapat Excelben vagy Google
  Táblázatban szerkesztheti a szövegeket: `export` → szerkesztés → `import --dry` (próba) → `import`. Hogy mi szerkeszthető,
  azt a projekt `tartalom.config.json` fájlja írja le (JSON-fájl, tömb, id, szerkeszthető / csak olvasható / kötelező mezők,
  max. hossz, lehetséges értékek, link- és forrásmezők, új sor felvétele). A JSON-ban csak a megváltozott értékek bájtjai
  cserélődnek (kicsi git-diff), írás előtt önellenőrzés; magyar Excel-barát CSV (UTF-8 BOM, `;`), képlet-védelem,
  ütközés-védelem (ellenőrző kód). Útmutató: `docs/tartalom-szerkesztes.md`. (Alapja a Szelektálj! projekt saját eszköze.)
* **Forrásjegyzék + forrás-ellenőrzés** („szám csak forrással”) – `web/data/forrasok.json` a sablonban,
  `tools/forras.js` + `tests/check-forras.js`: minden számot tartalmazó szövegnek forrás kell (a jegyzékből vagy http(s) link),
  a jegyzék elemei hiánytalanok, a régi forrásra figyelmeztet; a CI minden élesítés előtt futtatja. Szabály: `docs/forrasok.md`.
* **Kit-verzió:** `VERSION` + ez a `CHANGELOG.md`; a `tools/kit-sync.js` frissítés után `KIT-VERZIO` fájlt ír a projektbe
  (verzió, kit-commit, dátum), a `--check` kiírja, melyik verzión van a projekt. Az `uj-jatek.js` is beírja.
* **Sablon:** `tartalom.config.json` (a mintajáték kártyái, értékei, profiljai + a forrásjegyzék); az `uj-jatek.js`
  `{{AZONOSITO}}` helyőrzőt is kitölt (a mappanévből: kisbetű, ékezet nélkül, „beeco-” nélkül; 4. paraméterrel felülírható).

* **Közös játékkeret** (`web/js/keret/`, `web/css/keret.css`, leírás: `docs/keret.md`): kör vége panel (`keretEredmeny`),
  beállítások (`keretBeallitasok`: hang, zene, rezgés, kevesebb mozgás, vezérlés), kifelé menő csatorna + névtelen mérés
  (`beecoBridge`), általános kioszk-mód (`keretKioszk`, `?kioszk=1`). A sablon már ezt használja (fogaskerék, kör vége, kioszk).
* **Közös játékosprofil („beeco playground”)** – `web/js/profil.js` (`beecoProfil`): album, napi küldetés + sorozat, jelvények
  minden játékon át, a Szelektálj! mentési formátumával. A **központ** (közös cím, alútvonalak, Netlify-proxy): `docs/kozos-profil.md`.
* **3D világ-készlet:** a játékok kódból épített modelljei a kitben (`web/js/3d/`: Szelektálj!, Hűtő-mester, Ökos-rejtély ház,
  Fenntartható otthon – 42 tárgy, 50 változat, katalógus), `beecoVilag()` egy hívással: ég, nap, felhők, lebegő méhsejt-szigetek,
  madarak, fű, hatszög-sziget, rét, napszakok, B/C minőség őrrel (`web/js/vilag/`). Galéria: `web/modellek.html`, bemutató:
  `web/vilag.html`, leírás: `docs/3d-vilag.md`, teszt: `tests/check-3d.js`.
* **Játék-mechanika modulok** (`web/js/mech/`, `web/css/mech.css`): húzós döntéskártya késleltetett következményekkel,
  rácsos lerakás szomszédsági hatásokkal és hőtérképpel, vonalhúzás pontok között (kritikus pontok, elszigetelődés),
  húzd-és-kombináld időzítővel és frissességgel. Bemutató: `web/mechanikak.html`, leírás: `docs/mechanikak.md`, teszt: `tests/check-mech.js`.
* **Hang és szereplők:** `web/js/hang.js` (`beecoHang`: háttérzene, némítás, rezgés; a DS-hangok is ezen mennek),
  `web/js/szereplok.js` (a Zöldi család SVG-szereplői + méhecske, bővíthető).
* **Kalauz 2.0:** `web/kit.html` – kereshető áttekintés mindenről (adat: `web/kit-tartalom.json`, `node tools/kit-index.js`),
  `web/keret.html` – a keret élő bemutatója.

## 1.0.0 – 2026-09-18 (első kiadás, commit `9003e52`)

A beeco webjátékok közös alapja, a Szelektálj! projektből kiemelve.

* **Design system („Méhsejt-diorama”)** – tokenek (`web/css/tokens.css` + `web/js/ds.js`), `ds-` elemek (`ds.css`),
  játék-minták (`ds-game.css`: buborék, csillag, eredmény-panel, jelvény…), mozgás-készlet (`ds-motion.css`, `DS.motion`),
  piktogramok (`web/js/pics.js`), saját betűk (Lalezar + Open Sans, `web/assets/fonts/`), élő kalauz (`web/arculat.html`).
* **Méhecskék és márkaképek** (`web/assets/brand/`, belső használatra).
* **374 B szintű matrica kódból + 3D modell-készlet** (`web/js/art/`: `art.js`, `model-kit.js`, `art-*.js`),
  képcsere kódmódosítás nélkül (`web/data/art-override.json`).
* **QR-kód és offline mód** – `web/js/qr.js`, `web/js/offline.js`, `web/sw.js`, fájllista: `tools/sw-lista.js`.
* **Eszközök** – ablak nélküli böngészős ellenőrzés (`tools/jatek-foto.js`, `tools/headless.js`), konfigurálható
  smoke-teszt (`tools/smoke.js` + `smoke.config.json`), matrica-render/ív/PNG/prompt/import (`tools/art-*`),
  3D-ellenőrzés és modell-néző (`tools/model-check.js`, `tools/modell-kit.js`, `tools/modell-nezo.html`).
* **Szabálykönyvek** – arculat, rajzolási mérce (B szint), grafika-spec, promptolás (+ források), offline + CI,
  játéktervezési elvek (`docs/`).
* **Claude-skillek** – `beeco-arculat`, `beeco-jatek` (`.claude/skills/`).
* **Tesztek** – `tests/check-arculat.js` (tokenek, kontraszt, racsni: `tests/arculat-baseline.json`), `tests/check-art.js`.
* **Új játék sablon** (`sablon/`) – futó mintajáték (döntés-kártyák + rendszerértékek + profil), tartalom-teszt, CI
  (GitHub Actions: tesztek, offline fájllista, smoke-teszt, Netlify-élesítés), offline mód, `CLAUDE.md`.
* **Terjesztés** – `tools/uj-jatek.js` (új projekt a sablonból), `tools/kit-sync.js` (kit ⇄ projekt szinkron, `--check`,
  `--vissza`), leltár: `KIT-FILES.json`.

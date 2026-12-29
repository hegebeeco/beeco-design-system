# A beeco design system felépítése

*Kristóf döntései, 2026-10-01: egy közös design system a teljes beeco-márkához; közös atomok, két bőr;
egy forrás, generált kimenetek; sötét mód tokenszinten; sorrend: DS-repó → admin → partner (→ app: Bence).*

## Hol mit találsz – csatornánként

**Két repó, szinkronban** (Kristóf döntése, 2026-12-15): *ami az app, az a Flutter DS-ben él* (`hegebeeco/beeco-ds-flutter`,
privát: Flutter-elemek, téma, képernyősablonok, DS-labor), *minden más ebben a nyilvános repóban*. A kettőt a tokenek kötik
össze: a Flutter DS a színeket, betűket és térközöket mindig ennek a repónak a legfrissebb kiadásából veszi
(`tool/sync_tokens.dart`), és az ottani `tokens-sync` CI-őr piros, ha lemaradt. Új kiadás után tehát a Flutter DS-ben is
le kell futtatni a szinkront (ez Bencével együtt megy).

**Egy forrás, sok kimenet.** Minden csatorna ugyanazokból a tokenekből (`tokens/`) kapja a színt, a betűt és a méretet.
A repóban csak a *közös arculat* él; az egyes termékek kódja és a konkrét anyagok tartalma a saját helyén marad
(lásd a táblázat alatt). Így egy színváltozás egy helyen történik, és a build minden csatornába átviszi.

| Csatorna | Mit kap a DS-ből | Hol van a repóban | Ki használja | Leírás |
|---|---|---|---|---|
| **Mobilapp (Flutter)** | színek, szerepek világos/sötét, betű, térköz | `dist/dart/beeco_tokens.dart` (generált) → a Flutter DS (`hegebeeco/beeco-ds-flutter`) szinkronnal veszi át; az app elemei ott élnek | Bence – a Flutter DS-csomagon át | `docs/app-atallas.md`, a Flutter DS README-je |
| **Admin, partner-felület** | tokenek + kész elemek (gomb, űrlap, kártya, táblázat…) | `dist/scss`, `dist/tailwind`, `dist/css`, `dist/react` (generált), `termek/css/` | fejlesztők – git-függőség címkével | `docs/komponensek.md`, 4. fejezet |
| **Weboldal (beeco.hu, Webflow)** | Webflow-változók, engedett paletta | `dist/weboldal/` (generált), `weboldal/` (oldalankénti CSS/JS) | Kristóf a Webflow Designerben, Claude a Webflow MCP-vel | `docs/weboldal.md`, `docs/web-ds.md` |
| **Prezentáció (PowerPoint)** | téma, 16 elrendezés, mintadiák, betűk | `dist/ppt/` (generált: `tools/ppt-build.js`), betűk: `web/assets/fonts/` | az egész csapat – sales-, partner-, befektetői deck | `docs/prezentacio.md` |
| **Közösségi média és iroda** | kitölthető HTML-sablonok: poszt 1:1 és 4:5, story 9:16, LinkedIn, plakát A4, e-mail-aláírás, névjegy, 16:9 dia | `brandbook/sablonok/` | marketing, csapat – a Brand Bookból nyitva, PDF/PNG-be mentve; gépi kitöltés: `node tools/sablon.js` (kitölt, ellenőriz, pontos méretű PNG/PDF; őr: `tests/check-sablonok.js`) | Brand Book: *Social- és irodai sablonok* (`docs-site/brand/sablonok.json`), példák: `brandbook/sablonok/peldak/` |
| **Partneri anyagok** | partneri plakát, poszt, ajtómatrica, egyoldalas összefoglaló (közös logóval) | `brandbook/sablonok/partner-*.html` | partnerkapcsolat – külső partnernek csak a beeco jóváhagyásával | Brand Book: *Partneri gyorscsomag* |
| **Webjátékok** | játékbőr (Méhsejt-diorama), matricák, 3D készlet, sablon | `web/`, `sablon/` (+ `KIT-FILES.json`) | a játék-repók, `kit-sync` másolja | `docs/arculat.md` |
| **Grafikák (méhek, logó, madarak)** | egy rajz = egy `id`, státusz, szerep, fájl | `grafika/katalogus.json`, `web/assets/brand/` | minden csatorna innen választ (a PPT-építő is) | új rajz előbb a Figmában, aztán ide |
| **Brand Book és DS-oldal** | a szabályok és a fenti anyagok bemutatása | `docs-site/brand/`, `docs-site/ds/` | csapat, partnerek (a Brand Book jelszóval védett) | `npm run docs:build` |

**Ami NEM ide tartozik (hogy ne keveredjen össze):**
* **A termékek kódja** – a Flutter app, az admin, a partner-felület a saját repójában él; a DS-ből csak a tokeneket és az elemeket veszi át.
* **Az app Flutter-elemei** – a `hegebeeco/beeco-ds-flutter` repóban (ide csak a közös tokenek tartoznak).
* **A weboldal tartalma** – a szöveg és az oldalak a Webflow-ban vannak; itt csak a stílus és az ellenőrzés.
* **Konkrét deckek, posztok, ajánlatok** – a kész anyag a csapat Drive-jába kerül, nem ide. A repó nyilvános: árak, partnerajánlatok,
  befektetői és pénzügyi adatok, magánszemély elérhetősége soha nem kerülhet bele.
* **Személyes fotók** (pl. a záródia fotója) – a csapat közös mappájában; a sablonban csak a helyük van.

Új csatorna (pl. Google Slides, Canva) = új sor ebben a táblázatban + saját kimenet a `dist/`-ben vagy a `brandbook/sablonok/`-ban, saját ellenőrzéssel.

## 1. Egy mondatban

Minden beeco-felület – játék, mobilapp, admin, partner-felület, web – **ugyanazokból az atomokból** épül (színek, betűk,
térköz, időzítés), de két **bőrben** jelenik meg: a játékok játékosabbak, a termékek visszafogottabbak és sűrűbbek.

```
                    tokens/core.json  ← KÖZÖS ATOMOK (egy forrás)
                   /                \
   tokens/theme-jatek.json      tokens/theme-termek.json
   JÁTÉKBŐR – Méhsejt-diorama   TERMÉKBŐR – neo-brutalista (az app vonala)
   olíva tinta, puha árnyék,    fekete tinta, kemény átlós árnyék,
   kapszula-gomb, 3 px keret    8 px sarok, 2 px keret, sűrűbb elrendezés
          |                            |
   web/css/tokens.css + ds-*.css   dist/ (generált) + termek/css/bc-*.css
   → a webjátékok (kit-sync)       → admin (SCSS) · partner (Tailwind) · web (CSS) · app (Dart)
```

## 2. Mi közös és mi nem

| | Közös atom (core) | Játékbőr | Termékbőr |
|---|---|---|---|
| Színpaletta | méz, olíva, levél, krém, rózsa, … (38 primitív) | olíva tinta és vonal | **fekete** tinta és vonal |
| Betű | Lalezar (cím, szám, gomb) + Open Sans (szöveg) | ← | ← |
| Betűskála | 12 · 14 · 16 · 20 · 26 · 34 · 46 px | ← | ← |
| Térköz | 4 px rács: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 | ← | ← |
| Időzítés | 120 ms nyomás · 200 ms alap · 400 ms fiók · 600 / 900 ms dekoratív / hős (csak animáció) · `ease-out` görbe; UI-visszajelzés ≤ 300 ms | ← | ← |
| Érintés | min. 44 px | ← | ← (sűrű admin-gomb asztalon 36 px, érintésnél 44) |
| Adatskálák | sorrendi, kétirányú, színtévesztő-barát, kategória | ← | ← |
| Sarok | – | 12 · 18 · 24 · 32 · kapszula | 2 · 4 · **8** · 12 · kapszula |
| Keret | – | 3 px | 1 px (hajszál) · 2 px (alap) |
| Árnyék | – | puha, függőleges (kemény átlós: SOHA) | kattintható és kiemelt elemen kemény, átlós, elmosás nélkül: 2 · 4 · 6 px; nem kattintható információs dobozon (kártya, panel, statisztika, táblázat) puha `shadow-soft` (`docs/termek-arculat.md` 6/A) |
| Sötét mód | – | éjszakai jelenetek (`ds-dark`) | minden szerepnek van sötét párja |
| Töréspont | – | 700 px (alsó lap), fekvő + ≤ 500 px magas kijelző (képernyő-váz) – `docs/arculat.md` | ajánlás új kódhoz: `sm` 600 · `md` 900 (fiók ↔ oldalsáv) · `lg` 1200 px (token: SCSS, Tailwind `bc-*`, Dart); a `termek/css` ma: 420 · 520 · 600 · 640 · 767/768 · 900 · 992 · 1200 px |

## 3. A repó térképe (`hegebeeco/beeco-design-system`, helyben: `~/CLAUDE/beeco-jatek-kit`)

| Mappa / fájl | Mi | Ki szerkeszti |
|---|---|---|
| `tokens/core.json` | közös atomok | kézzel, CHANGELOG-bejegyzéssel |
| `tokens/theme-termek.json` | termékbőr: szín-szerepek (világos + sötét), sarok, keret, árnyék, **kötelező kontraszt-párok** | kézzel |
| `tokens/theme-jatek.json` | a játékbőr tükre (ma még a forrás a `web/css/tokens.css`; döntés 2026-10-08, Javaslat 26: a forrás a `core.json` + `theme-jatek.json` lesz, a `tokens.css` generált – 1.55-ös teendő) | kézzel, a teszt összeveti |
| `dist/` | **generált** kimenetek: `css/beeco-tokens.css`, `css/beeco-fonts.css`, `scss/_beeco.scss`, `tailwind/preset.cjs`, `dart/beeco_tokens.dart`, `tokens.json` | `node tools/tokens-build.js` – kézzel SOHA |
| `termek/css/bc-*.css` | termékbőr elemei (gomb, űrlap, kártya, ablak, táblázat, jelzés, váz) | kézzel, csak tokenekkel |
| `termek/bemutato.html` | élő bemutató (világos/sötét) | |
| `web/` | játékbőr + játékeszközök (lásd `docs/arculat.md`) | |
| `dist/weboldal/` | **generált**: `webflow-valtozok.json` (a Webflow „beeco DS” kollekció), `paletta.json` (mit szabad az élő oldalon) | `node tools/webflow-build.js` – kézzel SOHA |
| `dist/ppt/` | **generált**: `beeco-sablon.potx` (PowerPoint-sablon: téma, 16 elrendezés, mintadiák), `OLVASS.md` – leírás: `docs/prezentacio.md` | `node tools/ppt-build.js` – kézzel SOHA |
| `docs/weboldal.md` | a webes réteg: token→Webflow-változó, osztálynevek, Webflow-korlátok, gépi ellenőrzés | kézzel |
| `tools/web-ellenor.js` | az **élő** weboldal átvizsgálása (Playwright + axe-core) | |
| `tools/ds-lint.js` | ellenőrző a fogyasztó projektekhez (racsni) | |
| `tests/check-tokens.js` | a DS saját őre | |

## 4. Hogyan jut el a projektekhez

**Webjátékok:** változatlanul a `kit-sync` másol (`docs/offline-es-ci.md`, `KIT-FILES.json`).

**React-appok (admin, partner, web):** verziózott **git-függőség** – nincs npm-regisztráció, nincs költség:
```bash
npm install github:hegebeeco/beeco-design-system#v1.54.0
```
- CSS: `import '@beeco/design-system/termek.css'` (tokenek + betűk + minden elem)
- SCSS (admin): `@use '@beeco/design-system/dist/scss/beeco' as bc;` → `bc.$bc-ink`, `bc.sp(4)`, `bc.r(m)`
- Tailwind (partner): `presets: [require('@beeco/design-system/tailwind')]` – a Tailwind saját palettája **kikapcsol**,
  csak beeco-szín létezik (`bg-accent`, `text-ink`, `border-line`, `shadow-m`, `rounded-m`, `font-display`).
- Frissítés: új verziónál a `#v1.x.y` címke átírása és `npm install` (a mostani verzió: `VERSION`; a fenti példa az 1.54.0-ra mutat).

**Weboldal (Webflow):** nem tud `npm install`-t, ezért a tokenek Webflow-változóként élnek.
`node tools/webflow-build.js` → `dist/weboldal/webflow-valtozok.json` → a Webflow MCP ebből viszi fel őket.
Az élő oldal minőségét a `node tools/web-ellenor.js <URL>` méri. Részletek: `docs/weboldal.md`.

**Prezentáció (PowerPoint):** `node tools/ppt-build.js` → `dist/ppt/beeco-sablon.potx` (a betűk: `web/assets/fonts/*.ttf`).
Telepítés, elrendezések, szabályok: `docs/prezentacio.md`.

**Flutter app (Bence):** a `dist/dart/beeco_tokens.dart` bemásolva (`BeecoPalette`, `BeecoRoles.light/dark`, `BeecoTokens`).
Átállási útmutató: `docs/app-atallas.md`.

## 5. Ellenőrzések – mi őrzi a rendszert

| Hol | Parancs | Mit fog meg |
|---|---|---|
| DS-repó | `npm test` (CI minden pushnál) | elavult `dist/`; kontraszt minden kötelező páron világosban és sötétben; eltérés a játékok `tokens.css`-étől; nyers szín / nem létező token / `ease-in` / nyers betűméret / túl lassú átmenet / méz háttér rossz szövegszínnel a `bc-` elemekben; plusz a játékbőr teljes tesztkészlete |
| Játék-projekt | `node tests/check-arculat.js` | a Méhsejt-diorama szabályai (racsni) |
| Termék-projekt | `npx beeco-ds-lint` | nyers szín, Tailwind alap-paletta, idegen betű, nyers betűméret, 12 px alatti szöveg, nyers sarok és árnyék, `ease-in`, eltüntetett fókusz – **racsni**: a mostani adósság fel van írva, új fájl tisztán indul, egyik szám sem nőhet |
| Bármely felület, kész előtt | `minosegkapu` skill | kontraszt, 44 px, billentyűzet, kilógás, mozgás, képernyőképek (mobil + széles, világos + sötét) |

## 6. Új anyag menete (minden projektben)

1. **Skill betöltése:** termék → `beeco-ds`; játék → `beeco-arculat` (+ `beeco-jatek`). A `minosegkapu` az elején és a végén.
2. **Előbb a meglévő:** van-e rá `bc-` / `ds-` elem? Ha van, azt használd; ha a projektben van rá komponens (pl. `BeecoButton`), az a `bc-` elemre épüljön.
3. **Csak tokenek:** szín, méret, sarok, árnyék, időzítés `var(--bc-…)` / Tailwind-osztály / `bc.$…` – nyers érték tilos.
4. **Minden állapot:** töltés, üres, hiba, siker, tiltott – a `bc-` elemekben megvan, ne hagyd ki.
5. **Ellenőrzés:** `npx beeco-ds-lint` zöld (vagy javult → `--update`), `minosegkapu` jelentés.
6. **Új elem kell?** Állj meg: javaslatlap (`docs/javaslatok/`) → Kristóf jóváhagyja → a DS-be kerül tesztlappal. Szabályok, öntesztek, szélső esetek: **`docs/komponensek.md`**.

## 7. Változtatás a DS-ben

- **Név soha nem változik és nem törlődik** (token, szerep, osztály) – csak új jön. Ha egy érték változik (pl. más zöld), az minden terméket érint: Kristóf döntése kell.
- Menet (1.53.0 óta, részletek: `docs/ai-munkamod.md`): forrás (`tokens/*.json`, `react/`, `termek/css`) → `npm run build` → munka közben `npm run check:egy -- <lap>`, a végén `npm test` → `CHANGELOG.md` „## Készül” → PR (verzióemelés nélkül) → merge → **kiadás**: Actions „Kiadás” workflow (verzió bemenettel) vagy helyben `node tools/kiadas.js 1.x.y` + `npm test` + commit + `git tag v1.x.y && git push origin main v1.x.y` → a projektekben verzió-emelés.
- **Törő változás elleni őr:** `node tools/api-check.js` (CI): az `api/api.json` pillanatképet a legutóbbi címkéhez méri; eltűnő export/prop/osztály/token/globális név csak FŐ verzióval mehet.
- Ügynököknek: `docs/AI.md` (generált index) – a `dist/`-et nem kell megnyitni.
- Új szín csak indokolva (CHANGELOG): előbb nézd meg, fedi-e egy meglévő primitív.

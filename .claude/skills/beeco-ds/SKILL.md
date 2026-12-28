---
name: beeco-ds
description: A beeco egységes design systeme (hegebeeco/beeco-design-system). Használd MINDEN beeco-felületen, ami nem webjáték – admin (beeco-admin), partner-felület (beeco-partner), web, Flutter app specifikáció, HTML-proto, artifact beeco-arculattal –, és amikor a design system tokenjeit, elemeit, ellenőrzéseit kell bővíteni. Webjátékhoz a beeco-arculat skill kell (ez eldönti, melyik bőr).
---

# beeco design system – így dolgozz

A DS-repó: `~/CLAUDE/beeco-jatek-kit` (GitHub: `hegebeeco/beeco-design-system`). Felépítés: `docs/rendszer.md`.
**Közös atomok** (`tokens/core.json`) → **két bőr**:
- **Termékbőr** (app, admin, partner, web): neo-brutalista, fekete tinta, kemény átlós árnyék, 8 px sarok.
  Szabálykönyv: `docs/termek-arculat.md` · elemek: `termek/css/bc-*.css` · bemutató: `termek/bemutato.html`.
- **Játékbőr** (webjátékok): Méhsejt-diorama → **a `beeco-arculat` skillt töltsd be**, ne ezt kövesd.

## 0. Gyors út (kevés token) – ELŐSZÖR EZT
1. **Olvasd el a `docs/AI.md`-t** (a DS-repóban `docs/AI.md`; fogyasztó projektben `node_modules/@beeco/design-system/docs/AI.md`): minden React-komponens egy sorban (import, fő propok, `.bc-` osztály, mire), tokenek, CSS-elemek, top 10 szabály. Ha kell, onnan nyisd meg a megnevezett forrásfájlt – mást ne.
2. **A `dist/`-et ne nyisd meg** (generált, nagy); a propokat az AI.md vagy a `react/src/<fájl>.tsx` adja, a teljes felületet az `api/api.json`.
3. DS-munka közben **csak az egy-komponenses kör**: `npm run check:egy -- <tesztlap | Komponens>` (~15–25 s). A teljes `npm run build && npm test` **egyszer, a végén**.
4. Feature-ágon **ne emelj verziót** (kiadás: `node tools/kiadas.js X.Y.Z` vagy az Actions „Kiadás” workflow). Írd a `CHANGELOG.md` „## Készül” szakaszába, mi változott. Részletek: `docs/ai-munkamod.md`.

## 1. Mielőtt hozzányúlsz
0. **Meglévőből dolgozz** (`docs/komponensek.md` 1.): DS React-komponens → `bc-` CSS-elem → projekt-komponens → tokenekből. **Új elem, változat vagy szabály csak Kristóf jóváhagyásával, javaslatlapon** (`docs/javaslatok/_sablon.md`) – ha kellene, állj meg és javasolj, ne építsd meg „ideiglenesen”.
1. Melyik bőr? Játék → `beeco-arculat`. Minden más → ez a skill.
2. Olvasd el a `docs/termek-arculat.md` releváns részét (2. szerepek, 6. elemek, 7. tilos).
3. Nézd meg, van-e már rá `bc-` elem vagy projekt-komponens – **előbb a meglévőt használd**.
4. `minosegkapu` skill a munka elején (szabályok) és a végén (kapu).

## 1/b. Mi van készen
Index: **`docs/AI.md`** (először ezt); katalógus: `docs/komponens-katalogus.md` (űrlap, adat és grafikon, rétegek, média, méhecske és mozgás, kiegészítők, oldalsablonok). Méhecske-szereplők, szóviccek: `tokens/hangnem.json` + `docs/javaslatok/05-meh.md`; sprite-ok: `docs/meh-sprite.md`. Szöveg csak magyarul (angol csak kérésre).
**Social- és irodai anyag** (poszt, story, LinkedIn, dia, plakát, névjegy): ne rögtönözz – `node tools/sablon.js mezok <id>` adja a vázat, a kitöltött JSON-ból `node tools/sablon.js <fájl>` rajzol pontos méretű PNG-t/PDF-et, és ellenőriz (kilógás, platform-sáv, kontraszt, engedett méh, maradt mintaszöveg). `-HIBAS` fájlt nem adunk ki. Példák: `brandbook/sablonok/peldak/`.

## 2. Szabályok (nem alkudható)
- **Csak tokenek / szerepek:** CSS `var(--bc-ink)`, SCSS `bc.$bc-ink` / `bc.sp(4)`, Tailwind `text-ink bg-accent shadow-m rounded-m`,
  Dart `BeecoRoles.light.ink`. Nyers szín, nyers px betűméret/sarok/árnyék: tilos. A Tailwind alap-palettája (`gray-100`) nem létezik.
- **Szöveg a mézen mindig `on-accent`** (sötét módban is fekete).
- **Árnyék:** kattintható és kiemelt elemen kemény, átlós, elmosás nélkül (`shadow-s/m/l`); nem kattintható információs dobozon (kártya, statisztika, táblázat) `shadow-soft` (`docs/termek-arculat.md` 6/A, DESIGN.md).
- **Betű:** Lalezar csak cím/szám/gomb, Open Sans minden más; 12 px alatt nincs szöveg; vastagság 400/600/700.
- **Mozgás:** UI-visszajelzés ≤ 300 ms, `ease-out`; fiók 400 ms; belépő/dekoratív ≤ 900 ms, csökkentett mozgásnál ki (`--bc-t-*` tokenek); `ease-in` tilos; hover csak `(hover:hover) and (pointer:fine)`. A számok forrása: `docs/AI.md` 6. szabály.
- **Hozzáférhetőség:** 44 px érintés, látható fókusz (`:focus-visible`), ikongombon `aria-label`, ablak natív `<dialog>` vagy fókuszcsapda + Esc,
  hibánál `aria-invalid` + `aria-describedby`, kattintható elem `<a>`/`<button>` (nem `div`).
- **Gombok (6/A):** kompakt helyen (sor, eszközsáv, kártya-fejléc, csempe) mentés/törlés/új/info/szerkesztés csak piktogram `TooltipIconButton`-nal; az oldal fő gombja, az űrlap Mentése és a törlés megerősítése szöveg + piktogram. Szöveges gombon is piktogram (`IcSave`, `IcTrash`, `IcNew`, `IcEdit`, `IcOpen`, `IcInfo`). Piktogram és betű függőlegesen középen; mező-sorok alulra igazítva.
- **Árnyék, jelölő, súgó (6/A):** felület és gomb kemény árnyékkal (lapos csak: mező, szellem/tiltott/lenyomott gomb, `is-flat`); jelölőnégyzet csak DS-atommal (`CheckboxInput`); súgó (ⓘ) háttér/keret nélkül, rámutatásra is nyílik; szűrő és nézetváltó tartalomszélességű.
- **Állapotok:** töltés, üres, hiba, siker, tiltott – mind legyen meg.
- **Szöveg:** tegeződő, rövid; a hiba mondja meg a következő lépést; szám csak valós adatból vagy forrással.

## 3. Öntesztek – kötelező minden beviteli mezőre és grafikonra
Tesztlap (`termek/tesztlapok/<komponens>.html`) minden állapottal és a szélső esetekkel (`docs/komponensek.md` 3.4: üres, max. hossz, 0, negatív, tizedesvessző, 1000+ opció, nincs adat, kiugró érték, hiba, töltés…), gépi futtatás: `tests/check-komponensek.js` (8 nézet × világos/sötét: működés, kilógás, 44 px, kontraszt, billentyűzet, konzolhiba). Atomic szint: egy szint csak alatta lévőkből épül.

## 4. Ellenőrzés, mielőtt „kész”
- Termék-projektben: `npx beeco-ds-lint` → „nem romlott” (javult? `npx beeco-ds-lint --update`).
- DS-repóban: munka közben `npm run check:egy -- <lap>`; a végén egyszer `npm run build && npm test` (dist + AI.md + api friss, API-őr: eltűnő név/prop = hiba, kontraszt világos+sötét, párosság a játékokkal, `bc-` elemek szabályai).
- `minosegkapu`: mérés mobil + széles, világos + sötét; a képeket nézd meg.

## 5. A DS bővítése
- Token: `tokens/*.json` → `npm run build` → `npm test`. Név **soha** nem változik és nem törlődik (a `node tools/api-check.js` megfogja).
- Új elem: ha ≥ 2 projektnek kell → `termek/css/` (+ bemutató + ha kell, teszt-szabály); különben a projektben, tokenekből.
- Kiadás: a „## Készül” szakasz a CHANGELOG-ban → Actions „Kiadás” (verzió bemenettel: emel, épít, tesztel, commitol, címkéz) vagy helyben `node tools/kiadas.js 1.x.y` → `npm test` → commit → `git tag v1.x.y && git push origin main v1.x.y` → a projektekben a `#v…` emelése.
- Értékváltozás (pl. más zöld) minden terméket érint → Kristóf döntése kell.

## 6. Beépítés egy projektbe
```bash
npm install github:hegebeeco/beeco-design-system#v<VERSION>   # a mostani címke: a repó VERSION fájlja; a telepítés leírása: docs-site/ds/telepites.json
npx beeco-ds-lint --init        # racsni: a mostani állapot felírva
```
CSS: `import '@beeco/design-system/termek.css'` · SCSS: `@use '@beeco/design-system/dist/scss/beeco' as bc;` ·
Tailwind: `presets: [require('@beeco/design-system/tailwind')]` · Flutter: `docs/app-atallas.md`.

# @beeco shadcn-registry (Javaslat 53)

A DS elemei shadcn/ui API-val, a projektbe másolható formában. A kinézet nagyrészt a `bc-` osztályokból jön, ezért egy DS-frissítés a már bemásolt elemeket is követi; kivétel az ablak és a megerősítő ablak tartalma, a legördülő gombja és a jelölőnégyzet, amelyek Tailwind-szerepekből (keret, sarok, árnyék) rakják össze a kinézetet – ezeket újratelepítéssel kell frissíteni.

- **Forrás:** `registry/beeco/ui/*.tsx`, `registry/beeco/lib/ui-labels.ts`, az index: `registry.json`.
- **Elemek (8):** `button`, `input`, `dialog`, `select`, `tabs` (1.63.0), `tooltip`, `checkbox`, `alert-dialog` (1.64.0). Az `alert-dialog` a `button` elemre épül: azt előbb telepítsd. A `badge` nincs benne, mert a projektek állapotnevei (pl. aktív, közelgő) eltérnek.
- **Kimenet:** `dist/r/<elem>.json`. Előállítja a `node tools/registry-build.js` (a `npm run build` része), az őr a `tests/check-registry.js`.
- **Telepítés egy projektbe** (a projektben rögzített DS-verzióból, hálózat nélkül):
  `npx shadcn@4.24.1 add ./node_modules/@beeco/design-system/dist/r/button.json`
- **Feltétel a projektben:** `components.json` `"cssVariables": true`-val (különben a shadcn a `border` mellé saját színt ír), `@/` import-alias (tsconfig + bundler), `@/lib/utils` `cn` a `@beeco/design-system/tailwind-merge` beállítással, a beeco Tailwind-preset és a `termek.css`.
- **Feliratok:** a `@/lib/ui-labels.ts` a projekté (pl. i18n). Az `add --overwrite` visszaírja, utána állítsd vissza.
- **Miért üres az `alert-dialog` `registryDependencies` mezője**, ha a `button`-t importálja: szándékos döntés. A shadcn a puszta `button` nevet a **saját** gombjának veszi (nem a miénknek), így az `add` a nyers shadcn-gombot hozná. Ezért marad a kézi sorrend: előbb `button.json`, utána `alert-dialog.json`. A shadcn leírása szerint már van relatív cím is (`./button.json`); ezt a rögzített 4.24.1-gyel nem próbáltuk.
- **Fókusz bezárás után** (`dialog`, `alert-dialog`): oda tér vissza, ahonnan az ablak nyílt – állapotból (trigger nélkül), `autoFocus` mezővel és menüpontból nyitva is. A logika a DS-ben van (`useDialogReturnFocus`), így a DS-frissítés a bemásolt elemet is javítja. Elsőbbsége van a triggernek, a hívó `onCloseAutoFocus`-ának (`preventDefault()` után nem lépünk) és annak, ha az app már máshová tette a fókuszt. Ha a nyitó elem a művelettel eltűnik (pl. törölt sor), a célt a hívó adja meg az `onCloseAutoFocus`-ban. Két korlát: (1) a Safari egérkattintásra nem ad fókuszt a gombnak, ezért ott az állapotból, egérrel nyitott ablaknál nincs mit megjegyezni – ha ez számít, a hívó a gomb `ref`-jére fókuszáljon az `onCloseAutoFocus`-ban (triggerrel és billentyűzettel nyitva rendben van); (2) `modal={false}` ablaknál a kívülre kattintás után is a nyitó elem kap fókuszt, és a lap odagördülhet. Teszt: `registry-dialog` tesztlap.
- **Forrásmegjelölés:** az importok után álljon (a fájl eleji kommentet az `add` levágja).
- **Tilos:** Animate UI vagy Motion kód (licenc: MIT + Commons Clause, a DS publikus); `@beeco/design-system` a `dependencies` listában.

- **Licenc:** az API és a szerkezet a shadcn/ui-ból jön (MIT) – a teljes szöveg: `LICENSE-shadcn.md` (a `dist/r/` mellett is). A beeco-kinézet és a DS a beeco tulajdona (`LICENSE`).

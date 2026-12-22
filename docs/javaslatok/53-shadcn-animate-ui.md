# Javaslat 53 – shadcn-kompatibilis beeco és Animate UI mozgás

*Állapot: **1–2. lépés kiadva (1.63.0), a 3. lépés DS-része az 1.64.0-ban** (Kristóf, 2026-12-21: „Mehet a próba”, „Mehet a 2. lépés”, „Mehet a DS-kiadás”, „a javaslataid elfogadom”) · készítette: Claude (partner-app munkamenet) · dátum: 2026-12-17, frissítve 2026-12-21*
*Kérés: Kristóf, 2026-12-17 – a partner- és az admin-DS-hez használjuk és „beecosítsuk” a shadcn/ui-t, keressünk hasonló neobrutalista DS-t kapcsolódáshoz, inspirációhoz; az animációkhoz az Animate UI-t, szintén neobrutalista és beeco-alapra finomítva.*

## Röviden (döntéshez)
1. **A DS ma is Radix-alapú**, és a shadcn-katalógus nagy részét már lefedi (Button, Dialog, Combobox, CommandPalette, DatePicker, Calendar, Drawer, Toaster, Tabs, Accordion, DataTable, ChartCard). A shadcn ezért nem pótlás, hanem **közös nyelv**: API, tokennevek, terjesztési mód.
2. **A partner `components/ui` mappája már shadcn-szerkezetű** (Radix + `cva` + `tailwind-merge`). Az **admin nem használ Tailwindet** (Bootstrap, PrimeFlex, Headless UI maradvány, mellette 184 DS-import) → az admin a DS React-csomagon keresztül kapja meg, nem shadcn-CLI-vel.
3. **Javaslat (A):** a DS marad az egyetlen forrás; kap egy **shadcn-tokenhidat**, egy **`@beeco` shadcn-registryt** és shadcn-nevű változat-aliasokat. Nem írunk újra semmit, és nem kell Tailwind-váltás.
4. **Animate UI:** a mozgást a Radix-alapokra teszi. Licence **„MIT + Commons Clause”**: az appjainkban szabadon használható, de az elemek kódját nem adhatjuk tovább. Ezért **nem másoljuk a publikus DS-be**; az appok függőségként telepítik, a DS csak a beeco-mozgáspresetet adja.
5. **Méret (a próbában mérve):** az Animate UI a teljes Motion-komponenst használja (nem a `LazyMotion` + `m` párost), ezért egy őt használó oldal kb. 45–57 kB gzip mozgáskódot hoz. Lustán betöltött oldalon elfér; a keretben (menü, ablak, értesítés) a 350 kB-os induló korlátot túllépné – ott a DS CSS-mozgása marad.
6. **Neobrutalista rokonok:** mindegyik MIT; inspirációnak és mintának használjuk őket, futásidőben nem függünk tőlük (lásd a táblát).
7. **Ami biztosan beeco marad:** 8 px sarok, Lalezar a címen, számon és gombon, méz fő gomb `on-accent` szöveggel, kemény árnyék csak kattinthatón, keret nélküli szakaszok (Javaslat 52), 44 px, ≤ 300 ms ease-out, magyar feliratok.

**Kristóf döntött:** ~~1. lépés~~, ~~2. lépés~~, ~~DS-kiadás (1.63.0)~~ és a 3. lépés jóváhagyva (2026-12-21); az admin átállása külön munkamenetben.

<details><summary>Változatok</summary>

| | A – shadcn-kompatibilis beeco (javasolt) | B – teljes áttérés shadcn-forrásra | C – kész neobrutalista könyvtár átfestése |
|---|---|---|---|
| Mi | tokenhíd + `@beeco` registry + aliasok; a DS-elemek maradnak | `shadcn init` a partnerben, elemek a shadcn kódjából, DS React kivezetve; az admin Tailwindet kap | neobrutalism.dev vagy BoldKit átvétele, beeco-színekkel |
| Előny | egy forrás; minden shadcn-minta (v0, 21st.dev, blokkok) beeco-kinézetben; a Claude a registryből dolgozik; nincs Tailwind-váltás | „tiszta” shadcn-kód, közösségi frissítések | gyors, sok kész elem, Figma-készlet |
| Hátrány | a vékony shadcn-réteget karban kell tartani | hónapokig két rendszer; 197 DS React-fájl és tesztlap újraírása; az admin Bootstrap/PrimeFlex-cseréje | Tailwind v4 kell; 0 px sarok, 3 px keret, nagybetű → a beeco-arculat elvész; idegen kód |

</details>

<details><summary>Hogyan nézne ki az A (technika)</summary>

- **Tokenhíd** (`termek/shadcn.css` + `registry:theme` elem): a shadcn változói a beeco-szerepekre képezve, világos és sötét módban – `--background`→`--bc-bg`, `--foreground`→`--bc-ink`, `--card`/`--popover`→`--bc-surface`, `--primary`→`--bc-accent` + `--primary-foreground`→`--bc-on-accent`, `--destructive`→`--bc-danger`, `--border`/`--input`→`--bc-line`, `--ring`→`--bc-focus`, `--radius`→8 px, `--chart-1..5`→a DS adatpalettája, `--sidebar-*`→az AppShell színei. Így egy idegen shadcn-elem is méz-tinta-krém lesz.
- **Neobrutalista kiegészítés:** a meglévő keret- és árnyéktokenek (`--bc-shadow-s/m/l` x/y eltolással), a gomb lenyomása már ma is az árnyék irányába mozdul (`bc-controls.css`).
- **`@beeco` registry** a DS-repóban: `registry.json` → `shadcn build` → statikus JSON (a DS publikus, ez is az lehet). Elemei vékony shadcn-API-jú fájlok a DS-elemek fölött (`variant`, `size`, `asChild`, `data-slot`), nem második kinézet. Partner: `components.json` + `"@beeco": "<url>/r/{name}.json"`, utána `npx shadcn@latest add @beeco/button`.
- **Aliasok (csak bővítés, név nem tűnik el):** Button `variant` – `default`=`primary`, `destructive`=`danger`, `outline`=`secondary`, `ghost`, `link` (új); `size` – `default`=`md`, `icon`=IconButton.
- **Tailwind:** a shadcn dokumentációja szerint a v4-re váltás a meglévő v3-as appokat nem töri, a CLI v3-ban is ad elemet. A v4-váltás külön döntés, nem feltétele az A-nak.

</details>

<details><summary>Animate UI beecosítva</summary>

- **Mit ad:** a Radix-alapú elemek mozgása (lenyíló, fülek csúszó jelölője, ablak, menü, súgó, jelölőnégyzet „pipa-rajz”). Saját állítása szerint rugó és rövid, erős ease-out, a kilépés gyorsabb a belépésnél, csökkentett mozgást mindenhol tiszteletben tart. Telepítés: `npm install @animate-ui/react motion`, majd a CLI a `components.json`-ból megtalálja az elemeket.
- **beeco-preset** (a DS adja, kódját nem): `AnimateUIProvider` tempó a `--bc-t-*` tokenekhez igazítva (UI ≤ 300 ms), rugó túllövés nélkül (kemény, „papír” hatás), `MotionConfig reducedMotion="user"`, a pipa-rajz a DS pipájával.
- **Szabály:** egy elemnek egy mozgásforrása legyen – ahol a DS-ben CSS-mozgás van (`bc-motion.css`), ott vagy az marad, vagy az Animate UI; párhuzamosan nem.
- **Méret:** `LazyMotion` + `m`, a `domAnimation` (kb. +24 kB) csak az első mozgásnál töltődik; a `check:size` dönt.
- **Licenc:** a LICENSE.md szövegét nem tudtam megnyitni (404), a README alapján írtam. Mielőtt bármi a publikus DS-be kerül, a licencszöveget el kell olvasni.

</details>

<details><summary>Neobrutalista rokonok (megnyitva 2026-12-17)</summary>

| Rendszer | Licenc, alap | Mit vegyünk át |
|---|---|---|
| [neobrutalism.dev](https://neobrutalism.dev/) ([GitHub](https://github.com/ekmas/neobrutalism-components)) | MIT · shadcn-registry · Base UI · Tailwind v4 · 64 elem · ingyenes Figma-készlet · ~5,7 ezer csillag | a stílus-registry mintája (palettánként egy `init <url>`), a Figma-készlet felépítése |
| [BoldKit](https://github.com/ANIBIT14/boldkit) | MIT · `@boldkit` névtér · Radix · React 19 · Tailwind v4 · 70+ elem | a névtér-beállítás, grafikonok és díszítő formák |
| [RetroUI](https://github.com/neobrutalism/neobrutalism) | MIT (GitHub; a régi Logging-Studio/RetroUI cím ide vezet) · a dokumentációs oldal 404-et adott | csak ötlet; a Figma-készletet és a fizetős Pro-t nem ellenőriztem |
| [BrutxUI](https://github.com/dev-snake/brutxui) | MIT · Radix · 29 elem · kis közösség | a keretvastagság és az árnyék-eltolás tokenként (`--brutal-border-width`, `--brutal-shadow-offset`) |
| [Animate UI](https://animate-ui.com/docs) ([GitHub](https://github.com/imskyleen/animate-ui)) | MIT + Commons Clause · Radix / Base UI / React Aria · Motion · ~5,4 ezer csillag | a mozgás, a beeco-presettel |

MIT-kódrészlet átvételekor a fájl elején forrásmegjelölés.
</details>

<details><summary>Lépések, ha az A mehet</summary>

1. **Próba (kicsi):** tokenhíd + tesztlap: a shadcn eredeti Button, Card, Dialog, Tabs forrása beeco-tokenekkel a mostani DS-elemek mellett; Animate UI fülek és lenyíló beeco-presettel; méretmérés a partner `check:size`-zal. Világos/sötét, 390 px, csökkentett mozgás.
2. `@beeco` registry 5 elemmel (Button, TextField, Dialog, Select, Tabs), a partner `components.json`-ja, egy oldal átállítva.
3. A többi elem; az admin a DS React-frissítéssel kapja.
4. Külön döntés: Tailwind v4 a partnerben; Tailwind az adminban (Bootstrap/PrimeFlex kivezetése).

Modell: terv és licenc Opus, a próba és az elemek Sonnet, gépies átállítás Haiku.
</details>

## A próba eredménye (2026-12-21)
Hol: partner `shadcn-animate-ui-trial` ág, `/proba/shadcn` (belépés nélkül, nem kerül be a partnerappba); DS `shadcn-animate-ui` ág. Csak helyben, semmi nincs feltöltve.

1. **Tokenhíd kész** (`css/shadcn.css`, `tailwind-shadcn` preset, `motion` preset – mind a tokenekből generálva, opt-in, a meglévő fogyasztókat nem érinti). Buktató, amit a próba fogott meg: a második presetnek `presets: []` kell, különben a Tailwind alapbeállítása felülírja a beeco-színeket.
2. **Az eredeti shadcn-kód a híddal beeco-*színű*, de nem beeco-*kinézetű*:** puha, keret és kemény árnyék nélküli gombok, Open Sans a gombon. A `text-primary` (link-változat) méz szöveg krém háttéren – olvashatatlan. A dialógus `bg-black/80` háttere nem jelenik meg (a beeco preset szándékosan nem ismer nyers színt). → A registry-elemeket beecosítani kell; a nyers shadcn-kód nem tehető be változatlanul.
3. **A shadcn-hívás + DS-kinézet (a registry-elem alakja) működik:** ugyanaz a `variant`/`size`/`asChild`, alatta `bc-btn`/`bc-card` – világos/sötét, 390 px rendben.
4. **Animate UI (fülek, lenyíló) beeco-tempóval:** fül csúszása 165 ms (0,3 px túllövés), lenyíló 216 ms; csökkentett mozgásnál azonnali. Licenc elolvasva (MIT + Commons Clause): termékben szabad, az elemek eredeti formában nem adhatók tovább, a szerzői megjegyzés marad → a DS-be nem kerül.
5. **Méret:** induló JS 308 → 309 kB; a próbaoldal saját darabja 54 kB gzip (Motion + Animate UI + Radix). Külön tanulság: a csomagok telepítésekor az ismétlődő Radix-példányok összevonása (dedupe) önmagában 331 → 308 kB-ot hozott ugyanazon a commiton.
6. **Ellenőrizve:** tsc 0, lint 0, build, méretkorlát, konzolhiba 0, kilógás 0 (1280/390, világos/sötét), ablak: fókusz bent, Esc zár. **Nem futott:** e2e (a próba nem termékfunkció), független validátor/reviewer (a 2. lépésnél kötelező), valódi telefon.

**Javaslat a 2. lépéshez:** registry-elemek a 3. pont alakjában (shadcn-hívás, DS-kinézet); Animate UI csak lusta oldalakon, a keretben a DS CSS-mozgása; a Radix-dedupe külön, gyors nyereségként.

## A 2. lépés eredménye (2026-12-21)
Hol: DS `shadcn-animate-ui` ág (`registry.json`, `registry/beeco/`, `dist/r/`, `tools/registry-build.js`, `tests/check-registry.js`); partner `shadcn-registry` ág. Csak helyben.

1. **5 elem a registryben:** `button`, `input`, `dialog`, `select`, `tabs`. A partner meglévő, már beeco-kinézetű `components/ui` elemeiből készültek, shadcn-nevekkel bővítve (gomb: `default`, `outline`, `link` – tinta aláhúzás, 44 px –, `size="icon"`). Új kinézet nincs; az ikonok a DS-éi.
2. **Eltérés a tervtől, szabály miatt:** „egy oldal átállítva” nem párhuzamos `components/beeco` réteg lett (a partner szabálya tiltja ugyanazon elem második változatát), hanem: a partner 5 eleme helyben, változatlan API-val a registryből jön, és a Beváltás oldal kézzel írt mezője az új `Input`-ot kapta (ugyanilyen kézzel írt mező még 30 van – a 3. lépés).
3. **Telepítés hálózat nélkül:** `npx shadcn@4.24.1 add ./node_modules/@beeco/design-system/dist/r/<elem>.json` – a projektben rögzített DS-verzióból. A `components.json` `registries` sablonja helyi útvonalat nem fogad el (a shadcn saját címe elé fűzi).
4. **Amit a shadcn parancs csinál, és kezeltük:** levágja a fájl eleji kommentet (a forrásmegjelölés ezért az importok után áll; az őr figyeli); `cssVariables: false` mellett saját színt ír a `border` mellé (ezért `true`); `@/` import-alias kell (a partnerben tsconfig + Vite). A `package.json`-hoz és a lockfile-hoz nem nyúlt.
5. **Feliratok:** az ablak bezáró gombjának neve a projekt `lib/ui-labels.ts`-éből jön (a partnerben i18n). Az `add --overwrite` ezt visszaírja – a partner `CLAUDE.md`-je leírja.
6. **Sorrend a beolvasztáshoz:** a partner a DS `v1.62.0`-t rögzíti, abban még nincs `dist/r`. Előbb a DS-kiadás (a registry benne), utána a partner verzióemelése (`package.json` + lockfile), és ekkor a bájtra egyezést a `node_modules`-ból újra kell ellenőrizni.
7. **Licenc:** a shadcn/ui MIT-szövege a `registry/LICENSE-shadcn.md`-ben és a `dist/r/` mellett. Az őr (`check-registry`) csak szintaxist néz – típust a fogyasztó projekt `tsc`-je ellenőriz.
8. **Ellenőrizve:** DS `check-registry` (import-lista, függőségek, Animate UI tilalom, ismert osztályok és ikonok, nincs beégetett felirat; elültetett hibákkal kipróbálva), partner unit, tsc, lint, build, méret (331/350 kB, változatlan), e2e – a számok a partner változásnaplójában és az átadásban.

## A 3. lépés (2026-12-21, Kristóf: „mehet a maradék is és a javaslataid elfogadom”)
1. **DS:** a registry 3 új eleme: `tooltip`, `checkbox` (DS `IcOk` pipa), `alert-dialog` (a `button`-ra épül, az import-lista ezért engedi a `@/components/ui/button`-t). A `badge` kimaradt: a partner változatnevei állapotnevek, nem shadcn-nevek.
2. **Partner:** a 28 kézzel írt `bc-input` mező és a `FormInput` is a közös `Input`-ot használja; a 3 új elem is a registryből jön.
3. **Admin:** külön munkamenetben, ugyanebből a kiadásból (a partner-munkamenet felajánlja).

## Javítások a 3. lépés után (2026-12-22, a CHANGELOG „Készül” szakaszában)
1. **`tailwind-merge`:** a `border-*` és `divide-*` osztályok `hair` és `base` vastagsága a szín mellett is megmarad.
2. **Fókusz:** a `dialog` és az `alert-dialog` bezárás után trigger nélkül is a nyitó elemre viszi vissza a fókuszt (`useDialogReturnFocus`). Kipróbálva a DS (react-dialog 1.1.23) és a partner (1.3.6) Radix-családjával.
3. **`registryDependencies`:** az `alert-dialog`-nál szándékosan üres; az ok a `registry/README.md`-ben.
4. A `button`, `dialog` és `alert-dialog` forrását a `registry-dialog` tesztlap már típusellenőrzi is; a többi 5 elemét továbbra is a fogyasztó projekt `tsc`-je.

## Szélső esetek (tesztlapon)
sötét mód · 390 px · csökkentett mozgás · hosszú magyar felirat · tiltott és töltő gomb · billentyűzet (Esc, Tab) · lassú gép (mozgás nem akadhat)

## Hozzáférhetőség
A Radix-alapok változatlanok; a 44 px, a látható fókusz és a képernyőolvasó-nevek a shadcn-rétegben is kötelezők; a mozgás csökkentett módban áttűnés vagy semmi.

## Döntés (Kristóf tölti ki)
- Dátum: 2026-12-21
- Választott változat: A (a DS marad az egyetlen forrás, shadcn-tokenhíd, `@beeco` registry)
- Megjegyzés / módosítás: lépésenként jóváhagyva (próba, 2. lépés, kiadás, 3. lépés); Animate UI csak lusta oldalon, a DS-be nem kerül.

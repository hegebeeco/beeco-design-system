# Javaslat 53 – shadcn-kompatibilis beeco és Animate UI mozgás

*Állapot: **A változat 1. lépése (próba) jóváhagyva** (Kristóf, 2026-12-21: „Mehet a próba”), a próba kész, a 2. lépés döntésre vár · készítette: Claude (partner-app munkamenet) · dátum: 2026-12-17, frissítve 2026-12-21*
*Kérés: Kristóf, 2026-12-17 – a partner- és az admin-DS-hez használjuk és „beecosítsuk” a shadcn/ui-t, keressünk hasonló neobrutalista DS-t kapcsolódáshoz, inspirációhoz; az animációkhoz az Animate UI-t, szintén neobrutalista és beeco-alapra finomítva.*

## Röviden (döntéshez)
1. **A DS ma is Radix-alapú**, és a shadcn-katalógus nagy részét már lefedi (Button, Dialog, Combobox, CommandPalette, DatePicker, Calendar, Drawer, Toaster, Tabs, Accordion, DataTable, ChartCard). A shadcn ezért nem pótlás, hanem **közös nyelv**: API, tokennevek, terjesztési mód.
2. **A partner `components/ui` mappája már shadcn-szerkezetű** (Radix + `cva` + `tailwind-merge`). Az **admin nem használ Tailwindet** (Bootstrap, PrimeFlex, Headless UI maradvány, mellette 184 DS-import) → az admin a DS React-csomagon keresztül kapja meg, nem shadcn-CLI-vel.
3. **Javaslat (A):** a DS marad az egyetlen forrás; kap egy **shadcn-tokenhidat**, egy **`@beeco` shadcn-registryt** és shadcn-nevű változat-aliasokat. Nem írunk újra semmit, és nem kell Tailwind-váltás.
4. **Animate UI:** a mozgást a Radix-alapokra teszi. Licence **„MIT + Commons Clause”**: az appjainkban szabadon használható, de az elemek kódját nem adhatjuk tovább. Ezért **nem másoljuk a publikus DS-be**; az appok függőségként telepítik, a DS csak a beeco-mozgáspresetet adja.
5. **Méret (a próbában mérve):** az Animate UI a teljes Motion-komponenst használja (nem a `LazyMotion` + `m` párost), ezért egy őt használó oldal kb. 45–57 kB gzip mozgáskódot hoz. Lustán betöltött oldalon elfér; a keretben (menü, ablak, értesítés) a 350 kB-os induló korlátot túllépné – ott a DS CSS-mozgása marad.
6. **Neobrutalista rokonok:** mindegyik MIT; inspirációnak és mintának használjuk őket, futásidőben nem függünk tőlük (lásd a táblát).
7. **Ami biztosan beeco marad:** 8 px sarok, Lalezar a címen, számon és gombon, méz fő gomb `on-accent` szöveggel, kemény árnyék csak kattinthatón, keret nélküli szakaszok (Javaslat 52), 44 px, ≤ 300 ms ease-out, magyar feliratok.

**Kristóf dönt:** ~~A változat + az 1. lépés (próba)~~ – jóváhagyva 2026-12-21, kész (lásd „A próba eredménye”). Most: mehet-e a 2. lépés (`@beeco` registry 5 elemmel, egy partner-oldal átállítva)?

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

## Szélső esetek (tesztlapon)
sötét mód · 390 px · csökkentett mozgás · hosszú magyar felirat · tiltott és töltő gomb · billentyűzet (Esc, Tab) · lassú gép (mozgás nem akadhat)

## Hozzáférhetőség
A Radix-alapok változatlanok; a 44 px, a látható fókusz és a képernyőolvasó-nevek a shadcn-rétegben is kötelezők; a mozgás csökkentett módban áttűnés vagy semmi.

## Döntés (Kristóf tölti ki)
- Dátum: …
- Választott változat: …
- Megjegyzés / módosítás: …

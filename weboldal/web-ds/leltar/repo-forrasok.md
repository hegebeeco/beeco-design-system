# Web DS leltár: mi van már a repóban (2026-12-08)

Forrás: a `web-ds-teljes` ág (olvasás; semmi nem módosult a leltáron kívül). Útvonalak a repó gyökeréből.

## Összkép (a legnagyobb hiányok elöl)
1. **AISEO-ból gyakorlatilag nincs semmi** a weboldalra: az egyetlen `llms.txt` a design system repóé (ügynököknek), nem a beeco.hu-é. Nincs válasz-első szabály, AI-barát GYIK-szabály, robots/AI-bot döntés. Egyedül a `tenyek.json` (jóváhagyott tények) és a JSON-LD (FAQPage/Service/BreadcrumbList) hasznosítható alapnak.
2. **Betöltési állapot a weben nincs:** a pörgő, csontváz, mézsejt-töltő, `aria-busy` gomb csak a termékbőrben él (`termek/css/bc-feedback.css`, `bc-motion.css`, `bc-controls.css`), a Web DS katalógusban és a Webflow-ban nem.
3. **Megosztókép:** csak szabály-morzsák (1200×630 JPG, `beeco-og-<oldal>.jpg`) és egy kézi, játékos OG-kép; nincs sablon, generátor, méret- és biztonságiterület-szabály, a `tools/og-kep.html` (amire a `web/arculat.html` hivatkozik) nincs a repóban.
4. **Tokenek a weben szétesnek:** a Webflow-változók (65) csak szín + tipó-méret; térköz, árnyék, mozgás, z-index, szekció-térköz, töréspont nem változó. A `fo-` család saját, kemény színeket és `cqi`-s tipót használ, a `ds-` fix px-es `@media`-t, a Webflow-tipó 4 módú lépcsőt: három párhuzamos rendszer.
5. **Reszponzív:** három töréspont-készlet él egymás mellett (Webflow 991/767/479, DS 600/900/1200, `fo-` konténer 1000/760); tablet-specifikus szabály és tablet-kép alig van (a `szekciokep.cjs` új, még nincs commitolva).
6. **Minta-szekciók/sablonok:** 9 organizmus-függvény és 4 ellenőrzött sablon van, de nincs szekció-galéria képekkel (3 nézetben), a katalógus (136 `ds-` osztály) csak a 18 B2B/Rólunk oldalból generált, a `fo-` család (152 szelektor) és a kampányok kívül esnek rajta.

## 1. Tokenek és változók
**Fájlok**
- `tokens/core.json`: közös atomok (szín-primitívek, `font`, `fontSize`, `space`, `duration`, `easing`, `z`, `tap`).
- `tokens/theme-termek.json`: a web bőre (szerepek világos/sötét/kontraszt, `radius`, `border`, `shadow`, `shadowSoft`, `breakpoint`, `state`, `typeScale`). A játékbőr (`theme-jatek.json`) a weben nem érvényes.
- `tools/webflow-build.js` (196 sor) → `dist/weboldal/webflow-valtozok.json` (kollekció „beeco DS”, módok: Base mode + Sötét; 65 változó, 12 alias, külön „Tipográfia” kollekció), `paletta.json` (43 szín), `beeco-web.min.css` (mozgás/méhsejt, fejkód ~10 000 karakter korláttal), `beeco-web-oldal.min.css`.
- `docs/weboldal.md` 1. fejezet: névszabály (`bc-` + ASCII), szerepek, aliasok, tipó-táblázat.

**Már megvan**
- Szín-szerepek: `bc-bg #FFF8E7`, `bc-surface #FFF`, `bc-surface-2 #F0F3EC`, `bc-ink #000`, `bc-ink-soft #505050`, `bc-ink-muted #676767`, `bc-accent #FECF39`, `bc-accent-ink #8A6A00`, `bc-surface-deep` (olíva #2F371E), `bc-surface-deeper #1F2615`, `bc-on-deep`, `bc-line-deep`, `bc-surface-paper`, `bc-surface-accent` (vaj #FEEEBB), `bc-success/danger/warning/info*`, `bc-focus`, `bc-scrim`; mindnek sötét párja.
- Tipó (Webflow „Tipográfia”, mobile first, 4 mód Mobil/Mobil fekvő/Tablet/Base): `cim-xl` 36/40/48/64, `cim-l` 30/36/40/48, `cim-m` 24/28/30/32, `cim-s` 20/22/22/24, `szoveg-l` 16/18/18/20, `szoveg-cikk`, `szoveg-m` 16, `szoveg-s` 14, `szoveg-xs` 12, `ikon` 22–26. Fix `bc-text-xs…3xl` 12–46. Betű: Lalezar (cím, szám, gomb, címke), Open Sans (minden más).
- Sarok `bc-radius-xs/s/m/l/pill` = 2/4/8/12/999 (webes szabály: kattintható 4 px, díszítő 0). Keret `bc-border-hair/base` 1/2 px. Árnyék kemény `s/m/l` = 2/4/6 px (Webflow-ban csak x/y eltolás-változó), lágy `shadowSoft` y8 blur28 9 %. Térköz `bc-space-1…8` = 4…64. Tap ≥ 44 px.
- Mozgás (core): `fast 120, base 200, slow 400, press 120, decor 600, hero 900` ms; easing `out cubic-bezier(.23,1,.32,1)`, `in-out`, `drawer`, `bounce`. Z-index (core): `behind -1, sticky 10, header 20, drawer 40, overlay 50, modal 55, popover 70, toast 80, tooltip 90`.
- Töréspont (theme): `sm 600 / md 900 / lg 1200`, de CSS-változó nincs belőle (@media-ban a var() nem működik).
- Webes szekció-térköz: csak az osztályban (`ds-szekcio` 96 px, ≤991: 72, ≤767: 56; `ds-burok` max 1200, oldalt 24/16).

**Hiányzik:** Webflow-változó a térközhöz (szekció-térköz 96/72/56, `bc-space-*` nincs bent), árnyékhoz, mozgásidőhöz/easinghez és z-indexhez; a `ds-cim1/2` (48→40, 36→31 px, fix) ellentmond a „Tipográfia” 36/40/48/64 lépcsőnek; a `fo-` család hardkódolt színeket használ (`#E3ECCD`, `#B3261E`, vaj, olíva), saját `clamp(…cqi)` tipót; nincs egyetlen „web token-térkép” (token → Webflow-változó → `ds-`/`fo-` használat); a KATALOGUS 13 változót mutat a 65 helyett (elavult a változó-szakasz); a hat csak-Webflow szín-alias még nem takarított; sötét mód a weben nincs használatban (a Sötét mód csak változó-szinten létezik).

## 2. Atomok, molekulák, organizmusok, sablonok
**Fájlok**
- `docs/web-ds.md` 3–6. fejezet (atomok, molekulák, organizmusok, sablonok), 9. fejezet (Webflow-komponensek azonosítókkal).
- `weboldal/web-ds/organisms.py` (180 sor; `python3 … --demo`): `hero, feature_row, card_grid, steps, cms_list, app_cta, faq, gallery, section_head`, `page()` (domb-szín számítás), `check_page()`; `TEMPLATES`: `hub, landing, guide, service`; `COMPONENTS` = 15 Webflow-komponens azonosítója.
- `weboldal/web-ds/katalogus.py/.json`, `KATALOGUS.md` (generált, 280 sor), `ds-blokkok.css` (generált, 23 sor): 136 `ds-` osztály, 13 változó, 18 oldal; családok: szekció és keret, tipográfia, gomb és chip, kártyák és utak, fotó, idővonal, számok, logók/sajtó/idézet, díjak, emberek és rajok, csomagok, lépések és eset, hatásjelentés, űrlap.
- `weboldal/fooldal-2026-11/` (`prototipus.html` 1090 sor, `fo.css` 505, `fo-extra.css` 25, `fo.js` 268, `szekciok.json` 14 szekció, `nativ.json` 79 natív stílus/530 deklaráció, `stilusok.json`, `epit.py`, `nativ.py`): a `fo-` család (kb. 152 szelektor); 14 szekció: hero, most-fut, kov, megertes, cselekves, jutalom, osszegzes, szamok, velemenyek, kozosseg, merre, beebolt, partnerek, letoltes. Hivatalosan DS (J43).
- `weboldal/kozos/` (navigáció, logósor, képnéző, horgony, csúszka-pötty, nativizáló) és kampány-családok: `cs-`, `ov-`, `fs-`, `rl-`.

**Már megvan**
- Atomok (13): címek `ds-cim1–3`, `ds-lead`, `ds-szoveg`, `ds-forras`, `ds-szalag`, `ds-kiemel`, `ds-gomb`/`ds-masod`, `ds-szoveglink`, `ds-chip`, címkék (`ds-ut-ar`, `ds-ido-ho`), `ds-foto*`, `ds-kartya-piko`, `ds-logo`, `ds-mezo/cimke/bemenet`.
- Molekulák (9): szekciófej, gombsor, chipsor, kártya, kattintható kártya (`ds-ut/cikk/tovabb-kartya`), lépés, GYIK-elem, fotósor, űrlapmező.
- Webflow-komponens-azonosítóval (26 sor a táblában, pl. `DS · Szekciófej` 96a96302…, `DS · Gomb` ef6762a3…, `DS · Nyitó` 9b682fa3…, `DS · Domb` ad993b5e… 6 variáns, `DS · GYIK`, `DS · App letöltés`, `DS · Kártya/Kártyarács`, `DS · Lépések`, `DS · Fotósor(+vezérlő)`, `DS · Cikk-kártya`, `DS · Appképernyő`, `DS · Velük dolgoztunk`, `DS · Számok`, `DS · Választó`, `DS · Utak`, `DS · Ajánlatkérés`, `NAVBAR_OT_AJTO`, `LABLEC_ZARO`, `DOWNLOAD_BLOCK`, `Tag manager`).
- Komponens-azonosító NINCS: `fo-` család (osztályok + whtml), chip, szekció, `AppLépés` (`fs-u-*` osztályminta), kampányosztályok (`cs-`, `ov-`).
- Javaslat 40 szerint hátravan: Logósor-összevonás, térköz-komponensek kivezetése; 14 használaton kívüli komponens már törölve.

**Hiányzik:** `ds-`/`bc-` kettősség feloldása (átfedő név-pár táblázat a 13. fejezetben, döntésre vár); a `fo-` osztályok katalógusa és a `ds-` megfelelőik; közös előtag-döntés a játék-kit `ds-chip`/`ds-lead` ütközése miatt; komponens a táblázat (`bc-table`), tab, harmonika (`bc-acc`), kenyérmorzsa-állapotok, értesítés (`bc-alert`), üres állapot (`bc-empty`), progress, badge számára (a DS-ben megvannak, a Webflow-ba nem vitték át); `AppLépés` komponenssé tétele; a komponensek propjainak/variánsainak egyetlen gépi forrása (jelenleg prózai táblázat + `COMPONENTS` dict).

## 3. Hátterek (szekciószín, domb, minta, sötét)
**Fájlok:** `docs/web-ds.md` R4 + „Háttér” + „Fotó” sor; `weboldal/web-ds/ds-blokkok.css` (`ds-hatter-*`); `organisms.py` (`BACKGROUNDS`, `DIVIDER_VARIANT`); `termek/css/bc-marka.css` (`bc-honeycomb` méhsejt-maszk, évszakos díszítés); `termek/css/bc-web.css` 161. sor; `weboldal/fooldal-2026-11/fo.css` (`.fo-domb`, `--h`/`--kov`); `weboldal/web-ds/mentes-2026-11-25-mockup-hatszog.json`.

**Már megvan**
- Háttér-osztályok: krém (alap `bc-bg`), `ds-hatter-feher`, `ds-hatter-zold` (#F0F3EC), `ds-hatter-vaj` (#FEEEBB), `ds-hatter-sotet` (#2F371E, szöveg #D3DDBB).
- Szabály: fehér, krém, halványzöld váltakozik; vaj csak a nyitóban; sötét oldalanként legfeljebb egyszer; oldalanként max 3 nyugodt háttér. `fo-` főoldal (2026-11-25, 3. kör): csak fehér, #F0F3EC, sötétzöld (számok), vaj (záró).
- Domb (R4): két eltérő hátterű szekció között mindig, a KÖVETKEZŐ szekció színével; azonos háttér közé nem. Komponens `DS · Domb` (Krém, Fehér, Halványzöld, Vaj, Zöld, Sötét), mindig árnyékkal: `0 -6px 14px -4px`, 16 % (sötétnél 30 %). `page()` automatikusan számolja a variánst. `fo-domb`: `border-radius:50% 50% 0 0/100% 100% 0 0`, szín a `--kov` változóból. Kampány-dombok (`cs-domb`, Vízadás `::after`) igazítása nyitott.
- Minták: `bc-honeycomb` (maszkolt méhsejt, `--_op`), évszakos díszítés (11 kB, a fejkódból kihagyva); a weben 2026-11-25 óta a sejt-háttér és a fehér hatszög KI van vezetve (`ds-sejt`, `ds-flekk`, `ds-appkepernyo::before` rejtve), nincs kockás háttér. Ragasztócsík a `ds-foto`-n.

**Hiányzik:** háttér-token (a szekciószínek nyers hexek a `ds-blokkok.css`-ben/`fo.css`-ben, nem változó-kötésűek mindenhol); gépi szabály a szekciósorrendre (`ds-lint` R4 csak a domb meglétét/színét nézi, a „max 3 háttér”, „vaj csak nyitóban”, „sötét max 1” nincs mérve); dombforma-variánsok (nincs ívmagasság-token; mobil/tablet dombméret); sötét szekció tartalmi szabályai (kontraszt, szalag-variáns csak prózában); textúra/minta-készlet jóváhagyott listája (a méhsejt weben jelenleg kivezetett); háttérkép/fotó-háttér szabály (szövegtakarás).

## 4. Animációk
**Fájlok:** `termek/css/bc-motion.css` + `bc-web.css` (web-only: `bc-web-erkezes`, `bc-web-zum`, `bc-web-in`, `bc-sticker`); `weboldal/fooldal-2026-11/fo.css`, `fo.js`; `docs/javaslatok/11-weboldal-mozgas.md`, `47-mozgas-3d.md`; `docs/web-ds.md` „Mozgás” szabály és Appképernyő sor; `weboldal/kozos/csuszka-potty.js`, `kepnezo/`, `logosor/`; `docs/mozgas.md`.

**Már megvan**
- Elv (J11): a méh szereplő, nem tapéta; végtelen mozgás nincs; képernyőn egyszerre egy mozgó dolog; humor a szövegben. Szabály: visszajelzés ≤ 300 ms `ease-out`, nincs automatikusan mozgó nyitó (kivétel: a főoldali hero-váltó időzítővel + szünet gomb), csökkentett mozgásnál a végállapot látszik. Hover: 3D gomb/csempe benyomódik (`translate` = árnyékeltolás, árnyék 0); nagy árnyék 4→5 px emelés, lenyomva 1 px.
- DS keyframe-ek (`bc-motion.css`, 10): `bc-buzz, rise, cheer, tick, stamp, shake, hex, hexfill, stripes, spin/shimmer` (utóbbi kettő a feedback-ben); web: `bc-web-in` 8 px / 340 ms / 60 ms lépcső.
- `fo.css` 14 keyframe: `biccent, billen, gordul, halad, kiemel, korbe, le, lebeg, nezobe, pikobe, pulzal, rajzol, szambe, uszik`; 4 `prefers-reduced-motion` blokk; `(hover:hover) and (pointer:fine)` kapuk a hoverre.
- `fo.js`: IntersectionObserver beúszás (`fo-rv` → `fo-rv-be`, csökkentett mozgásnál nincs), számláló (900 ms, ease-out köbös, rAF, `tabular-nums`), hero-váltás `setInterval`-lel + szünet gomb (`#szunet`, `#kszunet`), `matchMedia` csökkentett mozgás-ellenőrzés.
- `DS · Appképernyő`: 3 képernyő áttűnés 12 s-os körrel / 0,6 s, szünet gomb (44 px, `aria-pressed`), csökkentett mozgásnál rejtve/első kép áll. Fotósor görgetés + `beecoFotosor` script. `AppLépés`: Webflow IX3 görgetés (sor oldalról, út kitelik).
- Mérés: audit P2 „csökkentett mozgásnál futó végtelen animáció”, P1 „görgetés után is rejtve maradt animált elem”.

**Hiányzik:** web-mozgás token-készlet Webflow-változóként (idő, easing) és közös keyframe-lista, amit a `fo-` is használ (14 saját + 10 DS név, átfedések); `ds-blokkok.css`-ben 0 reduced-motion blokk; mozgás-katalógus a Web DS-ben (belépő, hover, számláló, görgetés-beúszás, váltó, szünet-szabály egy helyen); `ds-lint` mozgás-szabály (nincs R-azonosító a mozgásra); egységes beúszás komponens (`bc-web-in` vs `fo-rv` két név); csúszka/karusszel DS-komponens szabályai (autoplay-határ, szünet, billentyű); számláló DS-komponens (csak `fo.js`-ben él, a `DS · Számok` statikus).

## 5. Betöltési animációk és állapotok
**Fájlok:** `termek/css/bc-feedback.css` (`bc-spinner` 24/40 px, `bc-skeleton` shimmer 1.4 s), `bc-motion.css` (`bc-hexload` 3 hatszög, `bc-progress` csíkos, `is-moving`), `bc-controls.css` (`.bc-btn[aria-busy=true]` pörgő a gombon), `bc-adat.css` (`bc-dt-bar` frissítés-sáv, skeleton sorok), `bc-sablon.css`, `bc-reteg.css`; `tokens/hangnem.json` („töltés” szövegpillanat); `termek/css/bc-web.css` 87. sor (képarány előre foglalva a CLS ellen).

**Már megvan:** a fenti termékbőr-elemek (reuse-képes CSS, de Webflow-ban/`ds-` katalógusban nincs). Weben: lusta képek, LCP-kép `loading=eager`+`fetchpriority=high`, előre lefoglalt képarány, hero-előtöltés (`<link rel=preload>`); a főoldal `teszt.html`-je csak helyettesítőt használ.

**Hiányzik:** preloader/oldalbetöltés-szabály (jelenleg: nincs, és a „nincs automatikus mozgás” elv ellene szól: döntés kell); webes skeleton/placeholder a CMS-listákhoz (kupon, esemény, blog), képhez (blur/szín-placeholder), térképhez és beágyazásokhoz; űrlap-küldés állapotai (küldés, siker, hiba; Webflow `w-form-done/fail` szövegei, angol alapüzenet a hu oldalon P2 lelet); gomb `aria-busy` állapot a `ds-gomb`-on; üres-állapot és hiba-állapot a CMS-listában; hexload/spinner átvétele a Web DS-be hozzáférhető (reduced-motion, `role=status`) változatban; mérés (audit nem pontoz töltő-állapotot, csak LCP/CLS).

## 6. Reszponzív
**Fájlok:** `weboldal/web-ds/ds-blokkok.css` (`@media`), `weboldal/fooldal-2026-11/fo.css` (`@container`), `docs/weboldal.md` (tipó, töréspont), `docs/javaslatok/23-mobil-mintak.md`, `27-mobil-visszairas.md`; tesztek: `weboldal/web-ds/teszt/oldalkep.cjs` (asztal 1440 + mobil 390, kilógás, törött kép, JS-hiba), `szekciokep.cjs` (ÚJ, nem commitolt: szekciónként 1440/768/390 PNG + jelzők), `gombteszt.cjs`; audit nézetméret-mátrix 320–1920 + kontaktlap (`.claude/skills/beeco-weboldal-audit`); `tools/persona-test/` (perszóna-teszt böngészőben).

**Már megvan**
- Webflow töréspontok (a `ds-` osztályokon): ≤991 (tablet), ≤767 (mobil), ≤479 (kis mobil); pl. `ds-szekcio` 96→72→56 px, `ds-harom/ketto/negy` 3→1 / 2→1 / 4→2, `ds-szamsav` 2→1 oszlop ≤479, `ds-logosor` 4→3→2, `ds-csomagok` 1 oszlop ≤991, `ds-burok` oldalt 16 px ≤767.
- DS töréspontok `sm 600 / md 900 / lg 1200` (token), tipó 4 lépcsőben (Mobil, Mobil fekvő, Tablet, Base).
- `fo-` család: `container-type:inline-size` a `.fo`-n; `@container (max-width:1000px)` (2–3 oszlop, banner, lánc oszlopba) és `(max-width:760px)` (egy oszlop, `fo-fotok` 2 oszlop, bolt-kártya rejtve, logósor csak 3 logó); `clamp(…, N cqi, …)` címek/számok; mobil-specifikus: `fo-apro` (csak ≤760 látszik), `fo-egygomb` (mobilos egygombos letöltés az eszköz áruházába, `fo.js` 54. sor), három lépés körből listává, telefonon a kártyaárnyék elmarad.
- Szabály: érintési felület ≥ 44 px, szövegillesztés 320 px-en ≥ 16 karakter/sor, törzs ≥ 16 px mobilon, semmi < 12 px, kép sosem nagyobb a saját méreténél, vízszintes kilógás P1.

**Hiányzik:** EGY töréspont-rendszer (három él egymás mellett; a Webflow töréspontjai nem állíthatók); a `fo-` konténer-lekérdezések kimenete DS-szabályként (a Webflow-natív stílusok nem tudnak `@container`-t, ezért embedben élnek); szekciónkénti tablet-viselkedés leírása (a `ds-` szabályok szinte csak „1 oszlopra esik” logikájúak); tablet- és mobil-képek a Web DS-ben (csak szekciokep.cjs, kimenet nincs a repóban, a „weboldal/web-ds/ds/kepek/” mappa még nem létezik); fekvő mobil, 320 px szélső eset, nagy asztal (≥1440) szabálya; kép-méretező szabály (srcset/sizes mintaértékek); `ds-lint` nem mér töréspontonként.

## 7. SEO
**Fájlok:** `docs/web-ds.md` 6. fejezet (sablon-szabály) + 12. fejezet (irány); `docs/weboldal.md` 5/b (e2e); `tools/web-ellenor.js`; `weboldal/web-ds/teszt/ds-lint.cjs` (R7 kép: méret, `alt`, torzulás); `.claude/skills/beeco-weboldal-audit/reference/pontozas.md` (SEO 10 %), `scripts/audit.mjs` (`seo.*` szabályok), `nav-analyze.py` (árva oldal, belső link), `lib-inputs.mjs` (Search Console); generátorok: `weboldal/b2b/gen_b2b.py` + `ki/*-meta.json`, `weboldal/kampany-vizadas-2026/gen_vizadas.py`; `.claude/skills/beeco-szovegezo/reference/csatornak.md`.

**Már megvan**
- DS-szabály: oldalanként 1 H1, SEO-cím ≤ 60, leírás ≤ 155 karakter, JSON-LD (FAQPage, BreadcrumbList, szolgáltatásnál Service), morzsa a nyitóban; „Tartalom-szövegező” csatornatábla: title 50–60 + „| beeco”, description 120–155, igével. Témafürt (hub → aloldal → CMS-elem) belső linkekkel; `alt` mindenhol (díszkép `alt=""`, linkben álló kép = a link célja).
- Audit-pontozás (SEO): 4xx/5xx P0, noindex P0, title hiány P1 / hossza nem 30–65 P3, description hiány P1 / nem 70–160 P3, canonical hiány/eltérés, og:image (P1) / og:title / og:description, `html lang`, JSON-LD hiány/hibás, BreadcrumbList aloldalon, hreflang az /en-en; `--search` (CTR, pozíció, 0 megjelenés), árva oldal, belső link-lánc, H1 > 70 karakter, címsor-ugrás, általános gombfelirat.
- JSON-LD típusok a repóban: Organization, Service (`serviceType B2B`, `areaServed`), FAQPage, BreadcrumbList (B2B-oldalak `ki/*-meta.json`; Vízadás: Organization + FAQPage). Írás: csak `bulk_update_pages_schema_markup` mentődik, visszaolvasás kötelező.

**Hiányzik:** a DS (≤60/≤155) és az audit (30–65/70–160) határai eltérnek: egy közös érték kell; `ds-lint` nem méri a címet/leírást/canonicalt (csak az audit); MobileApplication, Article/BlogPosting, Event, Product/Offer, HowTo, Organization+WebSite (főoldal), sameAs sémák sehol sincsenek szabályba írva; JSON-LD generálás sablon-szinten csak B2B-nek (a lakossági oldalaknak és CMS-sablonoknak nincs sablon); belső link-szabály számokkal (hub→aloldal minimum, horgonyszöveg-minta); URL-/slug-szabály; kép-fájlnév és `alt`-minta (hossz, tiltott „kép”); CMS-sablonok SEO-mező szabálya (kupon, esemény, hulladék-kisokos); kereszt-nyelvi (hu/en) hreflang-szabály a DS-ben; Core Web Vitals célértékek a DS-ben (csak az auditban: LCP 2,5 s).

## 8. AISEO / generatív keresők
**Fájlok (releváns, de nem erre készült):** `llms.txt` (gyökér; a design system repóé, ügynököknek: `docs/AI.md`, `api/api.json`), `docs/AI.md` + `tools/ai-index.js` (generált belső index); `.claude/skills/beeco-weboldal-audit/reference/tenyek.json` (16 jóváhagyott tény: csapat 23 fő, 9 raj, Vízadás 2026 számai, 25 000+ letöltés, 35+ kuponpartner, díjak, hírlevél; ellentmondás-kereső a `--consistency` kapcsolóhoz); GYIK-szabály R5 (`ds-gyik`, FAQPage JSON-LD); `beeco-szovegezo` GYIK-minta (a válasz az első szóval felel: „Nem.”, „Igen.”).

**Nincs meg:** nincs `llms.txt` a beeco.hu-ra; nincs `robots.txt`/AI-crawler (GPTBot, ClaudeBot, PerplexityBot) döntés; nincs „válasz-első bekezdés” szabály; nincs entitás-/tényoldal („Mi a beeco?” egy kanonikus helyen, `sameAs`, Organization-séma); nincs idézhető-szám szabály (forrás + dátum a számnál: `ds-forras` van, de AI-célra nincs megfogalmazva); nincs AI-láthatóság mérés (nincs márkaemlítés-/idézettség-mérés, a `--search` csak Search Console); a `tenyek.json` az auditot szolgálja, nem tényoldalt generál.

**Hiányzik:** az egész AISEO réteg. Kiindulópontnak elég: `tenyek.json` → tényoldal + Organization JSON-LD, GYIK-szabály kiterjesztése (kérdés a felhasználó szavaival, válasz 1–3 mondat, első szó felel), válasz-első bekezdés a H2 alatt, `llms.txt` a beeco.hu-ra, AI-botok engedélyezése/tiltása (Kristóf döntése), mérés.

## 9. Megosztóképek (OG)
**Fájlok:** `weboldal/b2b/atdolgozas-2026-10-30.md` 28. sor (szabály-morzsa); `web/assets/brand/og-kep.png` (1200×630, a játékok hat méhe méhsejtben; csak a játék-kit megosztáshoz) + `web/arculat.html` 389–393. sor (hivatkozik `tools/og-kep.html`-re és `tools/ikon.html`-re, DE ezek NINCSENEK a repóban); `.claude/skills/beeco-weboldal-audit/reference/kezi-lista.md` 45. sor (kézi ellenőrzés: szép előnézet Messenger/Facebook/LinkedIn); audit `seo.og-*` szabályok.

**Már megvan:** méret 1200×630; formátum JPG/PNG (nem AVIF/WebP, mert a Facebook/LinkedIn nem mindig mutatja); név `beeco-og-<oldal>.jpg` a Webflow-eszközök között; alapeljárás: a hero-fotóból középre vágva; a Madárraj márkás kártya (krém háttér, Lalezar, az app madártérképe) és a hub-kártya a helyén; az audit pontoz: og:image P1, og:title/description P2. A B2B OG-kártyák forrása (Blender/HTML-renderelő) NINCS a repóban, csak a feltöltött fájlok a Webflow-ban.

**Hiányzik:** OG-sablon (elrendezés: logó-hely, címsor Lalezar ≤ 2 sor, biztonsági terület a Facebook/LinkedIn/WhatsApp vágásaihoz, háttér-/szín-variánsok szekciószínekből); generátor (HTML → PNG Playwrighttal oldalmeta-adatokból: cím + kategória + piktogram); méret- és fájlméret-határ (≤ 300 kB), `og:image:alt`, `twitter:card` szabály; oldaltípus-szintű alapkép (lakossági, B2B, kampány, CMS-sablon: kupon/esemény dinamikus OG); a `og-kep.html`/`ikon.html` forrás pótlása; előnézet-teszt a `ds-lint`/auditban (méret, elérhetőség, 200-as válasz, tényleges 1200×630).

## 10. Mintaszekciók és oldalsablonok
**Fájlok:** `weboldal/web-ds/organisms.py` (`--demo`, `check_page`), `docs/web-ds.md` 5–7. fejezet, `KATALOGUS.md`, `weboldal/b2b/oldalak.py` + `gen_b2b.py` (sales- és eseménysablon), `weboldal/rolunk/gen_ds.py`, `weboldal/kampany-*/gen_*.py`, `weboldal/fooldal-2026-11/epit.py`; `brandbook/` és `docs-site/ds/` (a DS dokumentációs oldalai: főleg termékbőr); tesztoldalak a stagingen: `beeco-weboldal.webflow.io` (18 oldal listája a KATALOGUS.md-ben + `/beecopedia`, `/app/kuponok`, `/fooldal-uj`, `/en`).

**Már megvan:** 9 organizmus-függvény + `page()` (domb-számítás) + `check_page()` (kötelező elemek és sorrend); sablonok: `hub` (nyitó → tartalomsorok → app-CTA → GYIK), `landing` (nyitó → lépések → CMS-lista → app-CTA → GYIK), `guide`, `service` (… → Ajánlatkérés); nem ellenőrzött sablon-leírás: kampány, főoldal; egy-oldal-útja 8 lépésben (generátor → `ki/<oldal>.json` → `data_whtml_builder` max 5 akció/hívás → változó-kötés → fejkód → teszt-publikálás → `ds-lint` + audit → élesítés Kristóf igenjével); `szekciok.json` a főoldal 14 szekciójára; `ds-lint` 12 szabály (R1–R12) 72 oldalon (386 eltérés, 18 oldal 0).

**Hiányzik:** szekció-galéria (mintaszekció + 3 nézet + kód + mikor használd) a Web DS-ben; a lakossági sablon-család (főoldal, kampány, CMS-sablonok: kupon, esemény, blog, recept, hulladék-kisokos) ellenőrzött sablonja `check_page`-ben; új szekciótípusok jóváhagyás-listája (javaslatlap kell); minta-oldalak egy „Web DS tesztoldal” alatt, ahol minden komponens minden változata látszik; a v2 (J39) és J41–43 jóváhagyásai még részben függőben; `fo-` szekciók → `ds-` organizmus-megfeleltetés (a „főoldal fs- → ds-” lépés nyitott).

## 11. Szöveg a DS-ben (beeco-szovegezo)
**Fájlok:** `.claude/skills/beeco-szovegezo/SKILL.md`, `reference/csatornak.md` (hosszok táblája), `mintak.md`, `tiltolista.md`, `scripts/szoveg-ellenor.mjs` (az audit M06 bizonyítéka; `--b2b` kapcsoló); `tokens/hangnem.json` (app-pillanatok); `docs/web-ds.md` R3, R8, R12, „Szövegillesztés”.

**Már megvan**
- Hossz: hero-cím (H1) 2–7 szó, ige vagy kérdés, kettőspont és jelszópár nélkül; lead 1–2 mondat ≤ 30 szó, ne ismételje a címet; kártya cím 1–4 szó + szöveg ≤ 2 mondat (ne kezdődjenek azonos szóval); **CTA-gomb 1–4 szó** (lakossági ige E/2: „Töltsd le az appot”; B2B főnév: „Ajánlatkérés”, „Bemutató kérése”, „Időpont egyeztetése”; gombon nincs szóvicc); app-gomb 1–3 szó; **szekció-szemöldök (címke) 1–3 szó**, nem a cím ismétlése, szekciónként egy (R12); GYIK kérdés ≤ 10 szó, válasz 1–3 mondat, első szóval felel; SEO title 50–60, description 120–155; törzs 6–15 szó/mondat; szóvicc lakossági 1/10, B2B 4/100 (gombon, hibán soha).
- DS-szabályok: egy fő gomb/szekció (R3); `ds-kiemel` csak > 30 karakteres címben, címenként egyszer (R8); chip/címke/gomb legalább 16 karakter férjen egy sorba 320 px-en (kisebb betű → két sor → rövidebb szöveg); forrássor minden szám mellett (`ds-forras`); két regiszter: lakossági tegező, B2B személytelen; tét csak kimaradásként (max 1 mondat).
- Audit-szabályok: általános gombfelirat („Kattints ide”, „Tovább”, „Részletek”) −3; azonos felirat eltérő célra −4; mondathossz átlag > 20 szó; gondolatjel „—” tilos; tiltólista-elírás; ismétlődő szó/bekezdés; szám forrás nélkül.

**Hiányzik:** komponensenkénti szövegmező-táblázat a Web DS-ben (pl. `DS · Gomb` Felirat ≤ 4 szó, `DS · Szekciófej` Címke ≤ 3 szó / Cím 2–7 / Bevezető ≤ 30 szó, `DS · Kártya` Cím ≤ 4 szó, `DS · Lépések`, `DS · Számok` felirat, chip 1–3 szó, morzsa, GYIK-kérdés), prop-szintű karakterkorlát a Webflow-komponenseken; üres-, hiba-, siker- és töltés-szöveg a weben (az app-pillanatok csak az `hangnem.json`-ban); űrlap-mikroszöveg (címke, hibaüzenet, helyőrző) webes szabálya; alt-szöveg minta; a `szoveg-ellenor.mjs` nem fut a DS-lintben (szöveghossz-határ gépi mérése komponensenként); a sötét-szekció szöveg- és címkeszabály szövegoldala.

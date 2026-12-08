# beeco.hu Webflow-leltár (csak olvasás)

Dátum: 2026-12-08. Site: Beeco weboldal (`648ebb1f9ae84f3d530e2f2d`), staging: https://beeco-weboldal.webflow.io

Források: Webflow MCP (`data_variable_tool`, `data_pages_tool`, `data_component_tool`, `data_assets_tool`, `data_interactions_tool`, `data_scripts_tool`, `data_fonts_tool`, `data_forms_tool`, `data_sites_tool`), a publikált staging CSS (`beeco-weboldal.webflow.shared.a4a046eb4.min.css`), 89 publikált staging oldal HTML-je, `robots.txt`, `sitemap.xml`. Webflow-ban semmi nem változott.

## Fájlok
`valtozok.json`, `stilusok.json`, `komponensek.json`, `oldalak.json`, `assetek.json`, `interakciok.json`, `egyeb.json`

## Számok
- **Változók:** 188, 5 kollekció: default 38, Tipográfia 10 (módok: Alap, Tablet, Mobil fekvő, Mobil), beeco DS 77 (módok: Alap, Sötét), Csicsergosz 46, Vizadas 17.
- **Osztályok:** 3457. `ds-` 415, `fo-` 140, `bc-` 35, `w-` 343, `cs-` 258, `fs-` 243, `ov-` 18, `af-` 6, egyéb 1999 (régi sablon- és kampányelőtagok: `div`, `cs2`, `h26`, `uui`, `kk`, `brix`…).
- **Töréspontok a CSS-ben:** tablet ≤991, mobil fekvő ≤767, mobil ≤479, ≥1440, ≥1920 (+ ≥1280 öt szabály).
- **@keyframes:** 1 (`spin`, lightbox). A Webflow CSS-ben 0 `prefers-reduced-motion` szabály; ilyen csak a site head egyedi `<style>`-jában van.
- **Komponensek:** 49 (Web DS 26, MARKETING 10, NAVIGÁCIÓ 6, ÉPÍTŐELEM 4, ANALITIKA 1, csoport nélkül 2). Példány nélküli: 8 (pl. NAVBAR_MEGA, NAVBAR_REGI_BACKUP, DS · Céges ajánlatok).
- **Legsűrűbben használt:** DS · Domb 309, DS · Szekciófej 148, DOWNLOAD_BLOCK 93, LABLEC_ZARO 72, NAVBAR_OT_AJTO 71, DS · Kártya 62.
- **Oldalak:** 96 (7 draft, 17 CMS-sablon).
- **Asset:** 1146 a siteon, 1100 beolvasva, 51 mappa.
- **Interakció:** 3 (IX3). **Regisztrált script:** 29, ebből 14 site-szinten alkalmazva (footer).
- **Fontok:** Open Sans (változó 300–800, normál + dőlt), Lalezar 400.
- **Űrlap:** 154 példány, 11 különböző (Ajánlatkérés, B2B_FELIRATKOZAS, Csatlakozz jelentkezés, Kapcsolat…).

## Oldalak: hiányzó SEO és OG
- Leírás nélkül: 16 oldal, főleg CMS-sablonok és rendszeroldalak (`/alkategoria`, `/honapok`, `/csapattagok`, `/hashtags`, `/blog-kategoria`, `/sku`, bejelentkezés és jelszó oldalak, `/401`, `/404`, `/search`, `/paypal-checkout`).
- SEO cím nélkül: 14 (ugyanez a kör + `/access-denied`).
- OG kép nélkül: 25. Köztük éles tartalmi oldalak is: `/app/funkciok`, `/app/qr`, `/kampanyok/csicsergosz-app`, `/ds-stilustar`, `/zold-terkep`, `/szolgaltatasok`.
- noindex: 20 oldal (deeplinkek, `/en`, `/app/qr`, fiók/pénztár oldalak, két kampányoldal, `/szolgaltatas/partner-oldal`).
- JSON-LD nélkül a stagingen: 38 a 89 vizsgált oldalból. A site footer-szkriptje GYIK- és hulladékoldalakon futásidőben ad hozzá sémát, ez nem látszik a Webflow beállításaiban.
- Nem pontosan 1 H1: 29 oldal (zömmel CMS-sablonok és rendszeroldalak).

## Assetek (fájlnév-alapú csoportosítás), alt nélkül
- fotó/egyéb kép 307/601
- illusztráció/méh 46/135
- appképernyő/mockup 83/117
- piktogram 33/72
- OG/megosztókép 26/49
- logó 28/48
- egyéb SVG 39/40
- dokumentum/hang 22/22
- háttér/minta/textúra 15/16

Az „alt nélkül” lehet tudatos díszkép (`alt=""`) is. Az appképernyő és a piktogram csoport hiányzó alt szövegeit érdemes átnézni.

## Animációk és betöltés
- Preloader, Lottie, háttérvideó nincs.
- Lazy loading 55 oldalon.
- YouTube csak kattintásra tölt (homlokzat a head kódban).
- Clarity, Sender és a hírlevél-popup késleltetve töltődik.
- A mozgás a DS CSS-ében és a pinnelt jsDelivr-szkriptekben él: `fo.js @889e91a7`, `ov.js`, `cs-*.js`. A Csicsergosz kollekcióban `cs-ido-*` időzítések vannak.

## Hiányzik / nem olvasható
- **Asset:** a legrégebbi 46 asset (offset 1100–1145) nem lett mentve. A méretek px-ben nem olvashatók, sok friss asset bájtmérete 0. A csoportosítás heurisztika.
- **CMS-sablonok:** a SEO/OG mezőkötések nem olvashatók (a pages tool csak a végső értéket adja). A gyűjtemények mezői nincsenek leltározva.
- **Komponensek:** nincs oldalankénti használati lista, csak példányszám. Az alapértelmezett link- és képértékek kihagyva.
- **Stílusok:** a Webflow Style panel (kombinált osztályok, változókötések) nem olvasható. A CSS-elemzés a publikált állapotot adja. `w-` és egyéb osztályoknál csak töréspont/állapot-összegzés van, a teljes szabály a CSS-fájlban.
- **Mozgás:** a régi IX2 interakciók nem olvashatók. A `prefers-reduced-motion` szabályok az embedekben vannak, nem a shared CSS-ben.
- **Oldalszintű egyedi kód:** csak a főoldalé lett lekérve. A többi a staging HTML jsDelivr-hivatkozásaiból készült.
- **301-es átirányítások:** a darabszám és a lista nem olvasható.
- **JSON-LD:** a Webflow oldalbeállításokban lévő séma teljes tartalma nem lett lekérve, a típusok a staging HTML-ből származnak.
- **Személyes adat:** a csapatfotók fájlnevei `[kihagyva: személyes adat]`, az űrlapok címzettjei nincsenek olvasva.

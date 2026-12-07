# Javaslat 37 – Görgetéses váltó szekció (bal oldalt leírás, jobb oldalt átfade-elő kép) és a hírlevél-méh

*Állapot: **jóváhagyásra vár** (Kristóf kérésére készült, 2026-11-15; stagingen próbálható: `/szolgaltatas/3d-zold-jatekok`, `/szolgaltatas/beeco-at-work`, `/szolgaltatas/locsoloraj`) · készítette: Claude.*

## 1. Igény (Kristóf)
- A 3D játékok és a beeco@work oldalon: lefelé görgetve a jobb oldali kép áttűnik, a bal oldalon a tartalom leírja a következő játékot / lépést.
- A B2B hírlevél legyen kiemeltebb: fekete háttér, világos tartalom, és egy mozgó méhecske, ami a kattintásra buzdít.

## 2. Új elemek (Webflow-osztályok)
| Elem | Osztályok | Mire való |
|---|---|---|
| Görgetéses váltó | `jt` (3D oldal), `bw` (beeco@work); belső részek: `*-sticky`, `*-lista`, `*-lepes`, `*-cimke`, `*-cim`, `*-szoveg`, `*-kepek`, `*-kep`, `*-kep-img`, `*-szaml` | Magas tároló + ragadós kétoszlopos rács; a görgetés arányából számolt aktív lépés váltja a bal oldali kártyát és a jobb oldali képet (áttűnés ≤ 300 ms). A vezérlő kód egy HtmlEmbed. |
| Fekete hírlevél-sziget | `ds-sziget` (új színek), `ds-szoveg-vilagos`, `ds-cimke-vilagos`, `ds-jelolo-vilagos`, `ds-forras-vilagos`, `ds-szoveglink-sziget` | A `DS · B2B feliratkozás` minden oldalon fekete alapon világos szöveggel. |
| Hírlevél-méh | `ds-sziget-meh` + egy kis HtmlEmbed a komponensben | Díszkép (alt=""), a futárméh animált WebP-je (végtelen ismétlés) finoman repül a gomb felett; csökkentett mozgásnál rejtett. |

## 3. Működés és szabályok
- **Mobilon** a kép felül ragad, alatta az aktív lépés szövege és egy „2 / 6” számláló látszik.
- **Csökkentett mozgásnál vagy JS nélkül** a lépések sima, egymás alatti lista, a képek egymás alatt.
- Egy oldalon több váltó is lehet (a szkript minden `.bw` elemet külön kezel); a vezérlő kódot csak egyszer kell az oldalra tenni.
- A képernyőképekhez minden esetben leíró alt szöveg kell; a beeco@work vezetői nézetén a képek **terveket / minta adatot** mutatnak, ezt az oldalon jelezzük.

## 4. Nyitott
- Közös nevet kapjon-e a `jt` és a `bw` (jelenleg két oldal, két előtag).
- Komponensbe tegyük-e (a szöveg és kép oldalanként más, ezért most nem).
- A beeco@work vezetői nézete: „partnerfelület” vagy „PartnerApp” legyen a neve az oldalon?

## 5. Döntés (Kristóf tölti ki)
- Dátum: · Jóváhagyva / módosítás:

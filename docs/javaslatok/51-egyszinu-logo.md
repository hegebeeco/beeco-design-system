# Javaslat 51 – Egyszínű logó méz háttérre

*Állapot: **jóváhagyva** · készítette: Claude (mozgókép-műhely munkamenet) · dátum: 2026-12-15*
*Jóváhagyás: Kristóf, 2026-12-14 – méz háttérre egyszínű logó kell: kitöltött betűk, a méhecskéből csak a folt.*
*(Az 50-es szám foglalt: a #46-os PR használja.)*

## 1. Igény
- **Hol kell:** méz hátterű social posztok, plakátok, matricák, záródiák.
- **Mit old meg:** a színes logó „eco” felirata és a méhecske foltja mézszínű, ezért méz háttéren eltűnik.
- **Mit használtak eddig:** CSS-szűrővel feketére színezett logót vagy fehér dobozt. Az elsőt a logószabály tiltja.

## 2. Mire épül
- A hivatalos vektoros logó (Figma-export) részeiből áll: a „be” és az „eco” kitöltött körvonala, valamint a méhecske foltja. Semmi nincs újrarajzolva.
- A vonalrajz (csíkok, csápok vonala, lábak) kimarad.

## 3. Fájlok
| Fájl | Mire |
|---|---|
| `web/assets/brand/logo-egyszinu.svg` | vektoros mester: nyomda, nagy felület, web |
| `web/assets/brand/logo-egyszinu.webp` | 512 × 313 px, ugyanaz a vászon és elhelyezés, mint a `logo.webp`: egy az egyben cserélhető |

## 4. Szabály
Krém és fehér háttérre a `logo.webp`, sötétre a `logo-sotet.webp`, mézre a `logo-egyszinu` való. Védőtér és legkisebb méret: mint a többinél.

## 5. Hozzáférhetőség
Fekete a mézen (`honey`): 14,2 : 1.

## 6. Amit ez a lap nem dönt el
- **Zsálya háttér:** nincs rá szabály. A mozgókép-műhely posztsablonjai itt is az egyszínűt használják.
- **`.bc-logo` / `Logo`:** csak a témát követi, méz háttérre nem vált. Új osztály vagy prop külön javaslat lenne.
- **Flutter DS:** a fájl oda még nem került át.
- **Sötét háttér a Brand Bookban:** a Logó oldal mintaképe a fehér hatszög-jelvényt mutatja (2026-10-26), a szövege a `logo-sotet.webp`-et. Ezt a lap nem változtatja meg.

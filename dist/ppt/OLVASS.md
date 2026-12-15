# beeco prezentációs sablon (PowerPoint)

> GENERÁLT (`node tools/ppt-build.js`) – ne szerkeszd kézzel. Forrás: `tokens/*.json`, `grafika/katalogus.json`, `web/assets/fonts/`.
> Részletes leírás és szabályok: [`docs/prezentacio.md`](../../docs/prezentacio.md).

## 1. Betűk telepítése (egyszer, minden gépen)

A sablon a beeco két betűjét használja: **Lalezar** (cím, szám, gomb) és **Open Sans** (minden más szöveg).
Mindkettő ingyenes (SIL Open Font License 1.1). A fájlok: [`web/assets/fonts/`](../../web/assets/fonts/)

| Fájl | Mire |
|---|---|
| `Lalezar-Regular.ttf` | címek, számok, gombok |
| `OpenSans-Regular.ttf`, `OpenSans-Italic.ttf` | szöveg |
| `OpenSans-SemiBold.ttf` | félkövér kiemelés |
| `OpenSans-Bold.ttf`, `OpenSans-BoldItalic.ttf` | félkövér szöveg |

* **Windows:** jelöld ki a hat `.ttf` fájlt → jobb gomb → **Telepítés mindenki számára** (vagy **Telepítés**). Utána indítsd újra a PowerPointot.
* **Mac:** kattints duplán a fájlokra → **Betűtípus telepítése** (Font Book). Utána indítsd újra a PowerPointot.
* Ha valakinél nincs telepítve, a PowerPoint más betűt tesz a helyére, és elcsúszhat a szöveg.
  **Külső partnernek** küldött diát ezért PDF-ben küldj, vagy mentés előtt kapcsold be: *Fájl → Beállítások → Mentés →
  Betűtípusok beágyazása a fájlba* (a két betű engedi a beágyazást).

## 2. A sablon használata

* Nyisd meg a `beeco-sablon.potx`-et (dupla kattintás): a PowerPoint egy **új, névtelen** bemutatót nyit belőle – a sablon nem íródik felül.
* A mintadiák megmutatják az elrendezéseket; a jegyzetekben (Nézet → Jegyzetek) ott a szabály. Ami nem kell, töröld.
* Új dia: **Kezdőlap → Új dia** → válassz elrendezést. Elrendezés cseréje: **Kezdőlap → Elrendezés**.
* Állandó sablonnak: mentsd a `.potx`-et a *Dokumentumok → Egyéni Office-sablonok* mappába – utána a *Fájl → Új → Személyes* alatt is ott lesz.

## 3. A legfontosabb szabályok

* Minden doboz, kártya és gomb **szögletes** (nincs lekerekített sarok, kör).
* **Kevés méh:** csak a szuperhős és a sima méh (a sablonban már benne vannak); babaméh és más méh nem.
* **Záródia:** a logó alatt mindig a záró fotó (méhjelmezes biciklis felvonulás) – a helyőrző ikonjával szúrd be.
* **Megszólítás:** intézményi anyagban (önkormányzat, cég, befektető, sajtó, B2B) magázunk, közösségi anyagban tegezünk.
* Telefonos képernyő: sima képernyőkép, keret nélkül. Sales-deck: tartalmas, előadó nélkül is érthető.
* Szám és fenntarthatósági állítás csak forrással.

## 4. Az elrendezések (16)

1. Üres
2. Cím
3. Fejezet
4. Tartalom + kiemelés
5. Csak cím
6. Két hasáb
7. Nagy számok
8. Grafikon + magyarázat
9. Táblázat
10. Kép + szöveg
11. Teljes kép
12. Méhes kiemelés
13. Zárás
14. Cím – sötét
15. Fejezet – sötét
16. Zárás – sötét

## 5. Színek (a téma színei – a PowerPoint színválasztójában a felső sor)

| Hely | Szín | Hex |
|---|---|---|
| Szöveg/háttér – sötét 1 | black (tinta) | `#000000` |
| Szöveg/háttér – világos 1 | white (felület) | `#FFFFFF` |
| Szöveg/háttér – sötét 2 | night (sötét háttér) | `#1F2615` |
| Szöveg/háttér – világos 2 | cream (háttér) | `#FFF8E7` |
| Kiemelés 1 | honey | `#FECF39` |
| Kiemelés 2 | leaf | `#6E8947` |
| Kiemelés 3 | water | `#0083E4` |
| Kiemelés 4 | blossom | `#F5B4C7` |
| Kiemelés 5 | ember | `#EA580C` |
| Kiemelés 6 | olive-soft | `#596B39` |

A kiemelés-színek a DS adatszínei, ebben a sorrendben – a grafikonok maguktól ezeket kapják.
Szöveg a mézen mindig fekete. A méz az egyetlen hangsúlyszín: ne színezz vele szöveget.

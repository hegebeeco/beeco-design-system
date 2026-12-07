# Javaslat 47 – Mozgáskészlet: 3D tárgyak mozgása, egy szabály a 2D-vel

*Állapot: **javaslat** · készítette: Claude · dátum: 2026-12-07*
*(Jóváhagyás után: **jóváhagyva** – lent a Döntés részben.)*
*A szabályok Kristóf döntései 2026-12-07 (`docs/jatek-iranyelvek.md` 8.). Ági jóváhagyása később jön. Ez csak kiegészítés: a meglévő fájlokon és játékokon semmi nem változik.*

## 1. Igény
- Hol kell: az új 3D játékok (F stílus). A szabály eldőlt, **kód nem volt hozzá**.
- Mit old meg: minden játékban ugyanúgy mozog a tárgy: a koppintás, a rossz hely, a siker és az állapotváltás is ugyanazt jelenti.
- Mit használnak ma helyette: semmit; a 2D mozgás a `ds-motion.css` és a `DS.motion` (`ds.js`, `ds-juice.js`).

## 2. Mire épül
- `F_STYLE`, `F_MODELS` (`bin` és `tree` részekkel, `{ parts:true }`) – változatlan.
- 2D: `ds-motion.css`, `DS.motion`, `dsSound`, `dsHaptic` – változatlan; a „Kevesebb mozgás” ugyanaz a jelzés.
- Új fájlok: `web/js/3d/f-motion.js` (`F_MOTION`, legfeljebb 200 sor), `web/mozgas.html` (bemutató), `tests/check-motion.js`, `docs/mozgas.md`. Új token, `ds-` osztály nincs.
- Szint: szabály + segédkód.

## 3. Változatok
| | A – külön segédkód, egy futtató jelenetenként (ez készült el) | B – a tárgyak maguk tudnak mozogni | C – csak leírás |
|---|---|---|---|
| Előny | nem függ a THREE-től; a játék render-ciklusa dönt; a teszt böngésző nélkül fut | kevesebb hívás a játékban | nincs kód |
| Hátrány | a játéknak hívnia kell az `update(dt)`-t | a modellkészletbe kerülne mozgás; nehezebb tesztelni | minden játék másképp írja meg |

**Javaslat:** A, mert a modellek változatlanok maradnak, és a mozgás egy helyen hangolható.

## 4. A szabály számokban (`F_MOTION.RULES`)
- A számok a képlet **beállításai**; a rugó csillapítása miatt a szemmel látható csúcs kisebb (a teszt ezt méri).
- Pattan: beállítás 16% összenyomódás és 8% szélesedés, látható kb. 9,5% és 5%. Billen: beállítás 0,2 rad (kb. 11°), látható kb. 7°. Ugrik: 0,42 s a levegőben, érkezéskor beállítás 10%, látható kb. 5%.
- Állapotváltás: rugós, 0,5 s lépésenként, kb. 7% túllendülés. Kinő: 0,5 s. Lehuppan: 0,32 s esés, érkezéskor beállítás 14%, látható kb. 8%.
- Lélegzés: ±4%, kb. 3,2 s; csak a főszereplő, az egyetlen végtelen hurok.
- **A számok kiindulópontok: játékban nem próbáltuk ki, telefonon nem mértük.**

## 5. Állapotok és szélső esetek
- Csökkentett mozgás: minden áll, az állapot látszik (az egyszeri mozdulat kimarad, az állapotváltás a végértékre ugrik, a megjelenő tárgy nyugalomban áll).
- Újraindítás ugyanazon a tárgyon: előbb az alaphelyzet. A régi Promise is teljesül.
- Nem 1 alap-léptékű tárgy (pl. kicsinyített kenyérpirító) pontosan visszaáll.
- A lapok nem gyűrődnek: csak egész tárgy vagy rész-csoport mozog.
- Igény szerinti rajzolás: az `update(dt)` igaz, amíg valami mozog (a lélegzés is).
- A fa lombja egy modell, ezért egy csoportként lélegzik; külön lombtömbök lélegeztetéséhez a builder szétbontása kellene.

## 6. API
```js
const mo = F_MOTION.create();
mo.tap(obj); mo.tilt(obj); mo.hop(obj, { height });
mo.to(setter, from, to, { time }); mo.grow(obj); mo.drop(obj, { height });
const stop = mo.breathe(parts, { amount, period });
if(mo.update(dt)) renderer.render(scene, camera);
```

## 7. Hozzáférhetőség
A „Kevesebb mozgás” és a rendszerbeállítás mindent leállít. A jelentést nem csak a mozdulat hordozza: az állapot a tárgyon is látszik. A bemutató gombjai legalább 44 px magasak.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Választott változat: …
- Megjegyzés / módosítás: …

**Nyitott:** Ági jóváhagyása; kipróbálás valódi játékban; mérés telefonon; hang és rezgés összekötése a mozdulatokkal (ma csak javasolt párosítás).

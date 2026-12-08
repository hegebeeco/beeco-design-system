# Javaslat 50 – Alsó lap és saját menüsor a 3D játékfelülethez

*Állapot: **javaslat** · készítette: Kristóf + Claude · dátum: 2026-12-07*
*(Jóváhagyás után: **jóváhagyva** – lent a Döntés részben.)*
*Az elvet Kristóf eldöntötte 2026-12-07-én (`docs/jatek-iranyelvek.md` 9b.): a négy sarok a közös váz szerint marad, a többlet
közös elemként kerül a készletbe. Kód még nincs; a Fenntartható otthonom mintaszeletével készül el. Csak kiegészítés: a meglévő
`DS.hud` hívások nem változnak.*

## 1. Igény
- Hol kell: a Fenntartható otthonom (és minden olyan 3D játék, amelyik egyszerre több adatot mutat, vagy nézetet vált).
- Mit old meg: grafikon, lista vagy sorrend a jelenet takarása nélkül, és a játék saját kapcsolói (pl. Makett) ugyanott, ahol a többi beállítás.
- Mit használnak ma helyette: az Otthon saját alsó lapja (`okoshaz-sheet.js`, `okoshaz-poly.css`) és a menübe kódból beszúrt sor
  (`okoshaz-nezetkapcs.js`). Ezek a közös vázon kívül élnek.

## 2. Mire épül
- `DS.hud` (javaslat 46) és a `menu.onSettings` (javaslat 49); Lapolt forma: `ds-cut`, `ds-ghud-panel`, `ds-ghud-hex`.
- Tokenek: csak a meglévők. Új token nincs.
- Szint: elem (alsó lap) + a váz bővítése (menüsor).

## 3. Változatok
| | A – közös alsó lap + `menu.items` (javasolt) | B – csak a menüsor közös, a lap játékonként | C – minden a Menüben, lap nincs |
|---|---|---|---|
| Előny | egy forma minden játékban; a következő játék készen kapja | kevesebb munka most | nincs új elem |
| Hátrány | most kell megírni és tesztelni | a lap minden játékban más lesz | grafikon és lista nem fér el a menüpanelen |

**Javaslat:** A, Kristóf döntése szerint.

## 4. Állapotok
- **Alsó lap:** csukva (nem látszik) · nyitva (a fektetett képernyő alsó 40%-a; telefonon a játék csak fektetve fut) · lapfülek (legfeljebb 5) ·
  üres fül (egy mondat, mi kerül ide) · töltés · hiba. Nyitva a játék áll (ugyanaz a szünet, mint a Menünél: `onPause`, `onResume`).
- **Menüsor:** alap · bekapcsolt (kapcsoló-sornál) · letiltva.

## 5. Szélső esetek
- Hosszú lista: a lap tartalma görög, a fejléce és a fülek állva maradnak.
- Kivágás (notch): a lap a biztonságos területen belül marad.
- Esc vagy a fejléc lefelé húzása csukja; csukás után a fókusz a nyitó gombra kerül vissza.
- A lap és a Menü egyszerre nem lehet nyitva: a lap nyitása becsukja a Menüt.
- Kevesebb mozgás: a lap csúszás nélkül, áttűnéssel jelenik meg.
- Alacsony, fektetett telefon (375 képpont magas): a 40% kb. 150 képpont, ezért a lap legalább 220 képpont magas (javasolt szám, a mintaszeleten mérjük), ha kell, a jelenet fölé nyúlik.
- Álló telefon: a váz „fordítsd el” lapkája takar mindent, a lap is áll (Kristóf, 2026-12-07: a bejárható játék is csak fektetve fut).

## 6. API (terv)
```js
const hud = DS.hud.mount(host, {
  menu: { onPause(){}, onResume(){}, items: [
    { id:'makett', label:'Makett és katalógus', toggle:true, on:false, onTap(on){} },
  ] },
});
const sheet = hud.sheet({ title:'Ökossági szint', tabs:[{ id:'merok', label:'Mérők', render(el){} }], onClose(){} });
sheet.open('merok'); sheet.close();
```
Osztályok (terv): `ds-ghud-sheet`, `ds-ghud-sheet-head`, `ds-ghud-tabs`; a teszt őrzi, hogy ne ütközzenek meglévő névvel.

## 7. Hozzáférhetőség
A lap `role="dialog"`, `aria-modal`, a fülek `role="tablist"`; billentyűzettel bejárható; a kapcsoló-sor `aria-pressed`;
a koppintható elemek legalább 44 képpontosak; a kontraszt AA.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Döntés: …

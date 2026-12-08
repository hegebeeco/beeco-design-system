# Javaslat 50 – Alsó lap és saját menüsor a 3D játékfelülethez

*Állapot: **javaslat** · készítette: Kristóf + Claude · dátum: 2026-12-07*
*(Jóváhagyás után: **jóváhagyva** – lent a Döntés részben.)*
*Az elvet Kristóf eldöntötte 2026-12-07-én (`docs/jatek-iranyelvek.md` 9b.): a négy sarok a közös váz szerint marad, a többlet
közös elemként kerül a készletbe. Kód 2026-12-08-tól van (lent: Megvalósítás), a Fenntartható otthonom mintaszeletével próbáljuk. Csak kiegészítés: a meglévő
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

## 6. API (terv; a megvalósult alak lent, 7a.)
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

## 7a. Megvalósítás (2026-12-08, állapot: javaslat – a Döntést Kristóf tölti ki)
**Kristóf döntése a nyitóról (2026-12-08):** a lapot a **jobb fenti, koppintható pasztilla** nyitja; alsó fogantyú vagy sáv nincs, a négy sarok marad. A lapot a Menü egy `menu.items` sora is nyithatja (a játék dolga).

| Fájl | Mi |
|---|---|
| `web/js/ds-hud.js` | `menu.items`, `hud.item()`, `stat` + `hud.stat()`, `hud.sheet()` bekötése, `hud.sheetOpen`; a szünet egy helyen (`sync`) számol a lapra is |
| `web/js/ds-hud-sheet.js` | a lap (`hud.sheet`): fülek, állapotok, húzás, fókusz |
| `web/css/ds-hud.css` | a menüsor és a stat pasztilla stílusa |
| `web/css/ds-hud-sheet.css` | a lap stílusa (csak a meglévő tokenek) |
| `web/jatekfelulet-lap.html` | tesztlap: 3 és 5 fül, hosszú lista, üres fül, töltés, hiba, egy fül, négy képernyőméret, „Kevesebb mozgás” |
| `tests/check-hud.js`, `tests/check-hud-lap.js` | egységteszt (böngésző nélkül) és böngészős ellenőrzés (valódi egér és billentyűzet) |

```js
const hud = DS.hud.mount(host, {
  stat:{ icon:'star', label:'Ökossági szint', value:'Hagyományos · 1 028 658 Ft/év', onTap(){ sheet.open('merok'); } },   // jobb fent; onTap nélkül nem koppintható
  menu:{ onPause(){}, onResume(){}, items:[
    { id:'makett', label:'Makett és katalógus', icon:'home', toggle:true, on:false, onTap(on){} },   // on: az ÚJ állapot (sima soré: undefined)
    { id:'okossag', label:'Ökossági szint', icon:'star', onTap(){ sheet.open('merok'); } },
  ] } });
hud.item('makett', { on:true, disabled:false, label:'…' });   // → igaz, ha van ilyen sor
hud.stat({ value:'Zöld · 900 000 Ft/év' });                    // → igaz, ha van stat pasztilla
const sheet = hud.sheet({ title:'Ökossági szint', tabs:[{ id:'merok', label:'Mérők', render(el){ /* vagy Promise */ }, empty:'Itt jelennek meg a mérők.' }], onOpen(){}, onClose(){} });
sheet.open('merok'); sheet.close(); sheet.tab('sorrend'); sheet.refresh(); sheet.destroy(); sheet.el; sheet.isOpen; hud.sheetOpen;
```
- **Pasztilla:** koppintható = `<button>` (`ds-cut is-tap ds-ghud-chip ds-ghud-stat`), legalább 44 képpont, `aria-expanded` a lap állapotára; csukás után a fókusz ide tér vissza. A hosszú érték a pasztillán belül elvész (…), a teljes szöveg az `aria-label`-ben van.
- **Lap:** `role="dialog"` `aria-modal`; a mögötte lévő váz `inert`, a háttér koppintása nem zár (zár: Esc, bezáró gomb, a fejléc lefelé húzása – 64 képpont, vagy rövid, gyors pöccintés). Legfeljebb 5 fül (több: figyelmeztetés a konzolon, a többlet kimarad); egy fülnél nincs fülsor. A fülsor nyílbillentyűvel, Home / End-del járható, a Tab a lapon belül marad.
- **Állapotok:** a `render(el)` Promise-t is adhat (töltés alatt „Töltés…”, `role="status"`); hiba (dobás vagy elutasítás) → „Nem sikerült betölteni.” + Újra gomb (`role="alert"`, halvány rózsa, nincs piros); üres: a `render` `false`-t ad, vagy semmit nem ír az elembe → a fül `empty` mondata. A fül minden megjelenéskor újrarajzolódik; a késve érkező válasz eldobódik.
- **Szünet:** a lap nyitása `onPause`-t kér, csukása `onResume`-ot – ugyanabból a `sync()`-ből, mint a Menü és az álló telefon, tehát együtt is egy pár. Menü ↔ lap váltáskor nincs közbülső `onResume`. A bevezető és a kör vége becsukja a lapot (onResume nélkül, mint a Menünél), és alattuk a lap nem nyílik (`open()` → hamis); a `hud.close()` is zárja.
- **Méret:** a váz 40%-a, de legalább 220 képpont, legfeljebb 760 széles, a kivágáson belül; a jelenet fölé nyúlhat. Mozgás: alulról csúszik be 200 ms-ig (`--ease-drawer`); „Kevesebb mozgás” mellett csúszás nélkül, 120 ms-os áttűnés.
- **Menü:** a saját sorok a Folytatás alatt, a beépített gombok előtt, egy oszlopban; a hosszú lista görög (ehhez a `.ds-ghud-center` egy sora a váz magassága lett: a panel `max-height:100%`-a ezt méri). Kapcsoló-soron `aria-pressed` és „Be / Ki” felirat.
- **Nyitott:** a lap, a menüsor és a stat feliratai (Be, Ki, Bezár, Töltés…, Nem sikerült betölteni., Újra, Itt még nincs semmi.) még nincsenek az angol szótárban (mint a váz többi felirata). Valódi telefonon, notch alatt és képernyőolvasóval nem mértük.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Döntés: …

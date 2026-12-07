# Javaslat 46 – Játékfelület 3D játékokhoz: közös váz és „Lapolt” bőr

*Állapot: **javaslat** · készítette: Kristóf + Claude · dátum: 2026-12-07*
*(Jóváhagyás után: **jóváhagyva** – lent a Döntés részben.)*
*Az elrendezést és a bőrt Kristóf eldöntötte 2026-12-07-én (`docs/jatek-iranyelvek.md` 9.). Ági jóváhagyása a Lapolt formákra később jön.
Ez csak kiegészítés: a meglévő `ds-` elemeken és játékokon semmi nem változik.*

## 1. Igény
- Hol kell: az új 3D játékok (F stílus) felülete. A tíz szabály eldőlt, **kód nem volt hozzá**, ezért minden játék magának rakta volna össze.
- Mit old meg: minden játékban ugyanott van ugyanaz (Menü, pont, idő, méh, fő gomb, visszajelzés), ugyanazzal a formával.
- Mit használnak ma helyette: a játékok a `ds-btn`, `ds-chip`, `ds-say`, `ds-feedback`, `ds-panel` elemekből maguk építik fel a kijelzőt, játékonként más helyre.

## 2. Mire épül
- Tokenek: csak a meglévők (`--line`, `--line-w`, `--accent`, `--butter`, `--good-bg`, `--bad-bg`, `--tap`, `--hex`, `--soft-sm`, `--press`). **Új token nincs.**
  A halvány körvonal a meglévőkből keveredik: 35% `--line` + 65% `--paper` (a mintán ez `#B6B8AA` volt).
- Meglévő kód: `pic()` (piktogramok), `dsMood()` (méh-hangulatok), `dsFeedback()` (hang, rezgés, méh együtt), `beecoHang` (Hang: be / ki), `tr()` (nyelv).
- Új fájlok: `web/css/ds-hud.css`, `web/js/ds-hud.js` (`DS.hud`), `web/jatekfelulet.html` (bemutató), `tests/check-hud.js`.
- Szint: minta (váz) + elemek (Lapolt forma).
- **Névválasztás:** a `ds-hud` név foglalt (a 2D képernyő-váz felső sora, `ds-ext.css`), ezért az új osztályok előtagja `ds-ghud-`
  (game HUD). A fájlok neve `ds-hud.css` / `ds-hud.js`, a JS-név `DS.hud`. A teszt őrzi, hogy egyik új osztály se ütközzön meglévővel.

## 3. Változatok
| | A – külön váz és külön forma-osztály (ez készült el) | B – a meglévő `ds-btn`, `ds-chip` átrajzolása Lapoltra | C – csak leírás, kód nélkül |
|---|---|---|---|
| Előny | semmi nem törik; a 2D játékok maradnak, ahogy vannak; játékonként lehet átállni | egy forma van mindenhol | nincs munka a készleten |
| Hátrány | két forma él egymás mellett (lekerekített a 2D-ben, letört a 3D-ben) | minden meglévő játék és oldal kinézete egyszerre változna | minden játék másképp rakja össze |

**Javaslat:** A, mert visszafelé kompatibilis, és a döntés (Lapolt) a 3D játékokra szólt.

## 4. Állapotok
Hat állapot, mind kipróbálható a bemutatón (`web/jatekfelulet.html`):

| Állapot | Mi látszik | Hívás |
|---|---|---|
| Bevezető | panel: cél egy mondatban, legfeljebb három szabály, egy gomb | `hud.intro({ … })` |
| Játék | Menü, pont, idő, méh egy mondattal, fő gomb | `hud.score()`, `hud.time()`, `hud.say()`, `hud.main()` |
| Jó válasz | lapka fent középen, a pont felugrik; magától eltűnik | `hud.good('Szép! +10')` |
| „Majdnem!” | halvány rózsa lapka, gondolkodó méh; **nem lép tovább magától** | `hud.retry()`, majd `hud.clear()` |
| Menü | megállítja a játékot: Folytatás, Hang, Súgó, Beállítások, Újra, Kilépés | a Menü gomb, vagy `hud.openMenu()` |
| Kör vége | méh, csillagok, egy mondat, legfeljebb három szám, mit tanultál, egy gomb | `hud.end({ … })` |

Elemenként: alap · lenyomva (2 képponttal lejjebb) · fókuszban (kék keret) · letiltva. Az idő pasztillája az utolsó 5 másodpercben vajszínű (javaslat, `lowAt:0` kikapcsolja).

## 5. Szélső esetek
- **Hosszú szöveg:** a buborék legfeljebb 250 képpont széles, több sorba törik; a visszajelzés három szónál hosszabb szövegére a kód a konzolon figyelmeztet.
- **Nincs pont vagy idő:** a pasztilla meg sem jelenik. **Nincs fő gomb:** a jobb alsó hely üres.
- **Nincs hangmodul, súgó, beállítások vagy kilépés:** a menüből az a gomb hiányzik, a többi marad.
- **Kivágás (notch):** mind az öt hely a biztonságos területen belül marad (`env(safe-area-inset-*)`).
- **Álló telefon:** `landscape:true` mellett a váz helyett egy lapka kéri, hogy fordítsd el a telefont.
- **Kevesebb mozgás:** nincs érkezés-animáció és pont-ugrás; az állapot így is látszik.
- **Nagyobb betűk** (`html.nagy-betuk`): minden felirat nő; ha a panel tartalma nem fér ki, a jobb oszlop görög.
- **Álló telefon játék közben:** a váz ugyanúgy megállítja a játékot, mint a Menü (`menu.onPause`, visszafordításkor `menu.onResume`); `hud.blocked` és `onBlock(igaz|hamis)` jelzi.
  A két ok együtt is egy szünet: egy `onPause`, majd egy `onResume`. Bevezető és kör vége alatt az elforgatás nem szól a játéknak.
  A váz a `mount()` visszatérése előtt nem hív vissza; ha álló telefonon jön létre, az első jelzés közvetlenül utána érkezik.
- **Bevezető vagy kör vége szünet fölé** (nyitott Menü vagy álló telefon): a szünet véget ér (`hud.paused` hamis), `onResume` nem hívódik: a
  játék dolga, mit indít. Ezért az `onPause` állapotot állítson, ne számlálót.
- **Fókusz:** a Menü bezárása (Folytatás vagy Esc) után a Menü gombra kerül vissza; bevezető, kör vége, Újra és Kilépés után a fő gombra
  (ha nincs, a Menü gombra).
- **Nem mértük:** valódi telefonon, kivágással; a 375 képpontnál keskenyebb fektetett képernyőt.

## 6. API
```js
const hud = DS.hud.mount(host, {               // host: position:relative doboz, benne a vászon
  score: 0, time: 20, say: 'Húzd a palackot a jó kukába!',
  main: { label: 'Bedobom', onTap() {} },
  menu: { onPause() {}, onResume() {}, onRestart() {}, onHelp() {}, onSettings() {}, onExit() {} },
  sky: document.querySelector('.ds-ghud-sky'),  // az idő a jeleneten is látszik: az ég melegszik, a nap lemegy
  onPhase(p) {},                               // 1 délelőtt · 2 délután · 3 naplemente: itt melegítsd a 3D fényt
});
hud.score(10); hud.time(12); hud.say('Ez az!', 'love'); hud.good('Szép! +10'); hud.retry(); hud.clear();
hud.intro({ title, goal, rules: [['hand', 'Húzd']], onStart() {} });
hud.end({ stars: 2, title, line, stats: [['star', '70 pont']], learned, onNext() {} });
```
További beállítás: `total` (a kör hossza a napszakhoz), `lowAt` (hány másodpercnél vajszínű az idő; `0` = soha), `silent:true` (nincs hang és
rezgés), `landscape:true` (álló telefonon „fordítsd el”), `onBlock(b)`, `bee` (saját méh-kép). További hívás: `hud.main(felirat, fn)` /
`hud.main(null)`, `hud.feedback(szöveg, majdnem)`, `hud.openMenu()`, `hud.closeMenu()`, `hud.close()` (panel be), `hud.destroy()`;
olvasható: `hud.paused`, `hud.blocked`, `hud.panel` (`'intro'`, `'end'`, `'menu'` vagy `null`), `hud.el`.
Osztályok: váz `ds-ghud`, `ds-ghud-tl / -tr / -bl / -br / -top`, `ds-ghud-scrim`, `ds-ghud-center`; forma `ds-cut` (+ `is-tap`), `ds-ghud-hex`;
elemek `ds-ghud-btn`, `ds-ghud-sm`, `ds-ghud-chip` (+ `is-small`, `is-low`), `ds-ghud-bee`, `ds-ghud-bubble`, `ds-ghud-fb` (+ `is-retry`),
`ds-ghud-panel` (+ `is-menu`), `ds-ghud-side`, `ds-ghud-col`, `ds-ghud-row`, `ds-ghud-stars`; ég `ds-ghud-sky`, `ds-ghud-sun`.

## 7. Hozzáférhetőség
- A gombok valódi `<button>` elemek, legalább 44 képpont; fókuszban kék keret; a panel csapdázza a Tab-ot, az Esc bezárja a menüt.
- A pont és az idő névvel szerepel („Pont: 40”, „Idő: 0:20”); a visszajelzés és a méh mondata élő régió.
- A koppinthatóságot nem csak szín jelzi: a körvonal vastagsága is.
- Kontraszt: a szöveg olíva a papír, vaj, zsálya és méz színen (a `tests/check-arculat.js` párjai, mind 4,5 : 1 fölött). **A halvány körvonal
  kontrasztja a krém háttéren alacsony** (dísz, nem hordoz egyedül jelentést); a 3D kép fölött a lapka kitöltése adja az olvashatóságot.

## 8. Döntés (Kristóf tölti ki)
- Dátum: …
- Választott változat: …
- Megjegyzés / módosítás: …

**Nyitott:** Ági jóváhagyása a Lapolt formákra; kipróbálás valódi telefonon; a 2D játékok maradnak-e a lekerekített formánál.
**Ismert korlát:** a szünet és az elforgatás logikáját a `tests/check-hud.js` DOM-pótlékkal próbálja; a fókuszra, az Esc-re és a
valódi megjelenésre nincs állandó gépi teszt (egyszeri böngészős próba igazolta), régi Safarin (iOS 13) nem próbáltuk; a „Hang: be / ki” felirat az állapotot mutatja, nem a teendőt (a készlet mai mintája, gyerekkel nem próbáltuk);
a mérő a lapkák kontrasztját a 3D kép fölött nem tudja mérni.

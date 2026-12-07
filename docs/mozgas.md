# Mozgáskészlet: mi hogyan mozog

Egy szabály minden játékban, 3D-ben és a felületen. Állapot: **javaslat** (`docs/javaslatok/47-mozgas-3d.md`).
**A számok kiindulópontok: játékban még nem próbáltuk ki, telefonon nem mértük.** A 3D számok gazdája a kód: `F_MOTION.RULES` (`web/js/3d/f-motion.js`).
Kipróbálható: `web/mozgas.html`. Ellenőrzés: `node tests/check-motion.js`.

## Mi hogyan mozog

| Pillanat | 3D tárgy (`F_MOTION`) | Felület (2D) | Hang és rezgés (ajánlott) |
|---|---|---|---|
| Koppintás | `mo.tap(obj)`: pattan, látható összenyomódás kb. 9,5% (beállítás: 16%), szélesedés kb. 5% | `ds-anim-pop` | `dsSound('tap')`, `dsHaptic('tap')` |
| Rossz hely | `mo.tilt(obj)`: billen, látható kilengés kb. 7° (beállítás: 0,2 rad) | `ds-anim-shake` | `dsSound('try')`, `dsHaptic('try')` |
| Siker | `mo.hop(obj)`: ugrik, 0,42 s a levegőben, érkezéskor kb. 5% (beállítás: 10%) | `DS.motion.celebrate(el)` | `dsSound('great')`, `dsHaptic('great')` |
| Állapotváltás | `mo.to(setter, from, to)`: 0,5 s lépésenként, kb. 7% túllendülés | `DS.motion.meter(el, 0…1)` | nincs |
| Új tárgy: növény | `mo.grow(obj)`: kinő, 0,5 s | `ds-anim-pop` | `dsSound('pop')` |
| Új tárgy: letett tárgy | `mo.drop(obj)`: 0,32 s esés, érkezéskor kb. 8% (beállítás: 14%) | `ds-anim-drop` | `dsSound('tap')` |
| Nyugalom | `mo.breathe(parts)`: ±4%, kb. 3,2 s; csak a főszereplő | `ds-anim-pulse` (csak a főszereplő) | nincs |
| Jó válasz a felületen | `mo.tap(obj)` a tárgyon | `ds-anim-tick`, `ds-anim-stamp` | `dsFeedback('good')` |
| Pont nő | – | `DS.motion.countUp(el, to)`, `DS.motion.rise('+120', x, y)` | `dsSound('pop')` |
| Panel érkezik | – | `.ds-panel`, `ds-anim-slide-l`, `DS.motion.stagger(box)` | `dsSound('whoosh')` |
| Kör vége | `mo.hop(főszereplő)` | `keretEredmeny.mutat({ … })` | `dsFeedback('great')` |

A nevek mind léteznek: `ds-motion.css`, `ds-game.css`, `ds.js`, `ds-juice.js`, `keret/eredmeny.js`. A hang és rezgés oszlop **javasolt párosítás**; a kódban ezeket ma nem köti össze semmi a 3D mozgással.

## Szabályok
1. **Egyszer játszik le, és megáll.** A tárgy mindig pontosan az alaphelyzetben végzi.
2. **Végtelen hurok csak a főszereplőn** van: ez a lélegzés. Egy jelenetben egy főszereplő van.
3. **A jelentés a mozdulatban van:** pattan = „értettem”, billen = „ez nem ide való”, ugrik = siker.
4. **Az állapot rugósan vált,** kis túllendüléssel. Léptetett váltás 3D-ben nincs.
5. **Csökkentett mozgásnál minden áll.** Az egyszeri mozdulatok kimaradnak, az állapotváltás a végértékre ugrik, a megjelenő tárgy rögtön nyugalmi helyzetben áll, a lélegzés nem indul. Az állapot így is látszik a tárgyon. Ugyanazt figyeli, mint a `DS.motion`: `body.reduce-motion` vagy a rendszerbeállítás.
6. **A lapok nem gyűrődnek.** Csak egész tárgyat vagy rész-csoportot mozgatunk, méretezünk, forgatunk; csúcsot soha.

## Időzítés
- **2D:** a `tokens.css` tokenjei: `--t-fast` (.12 s), `--t-base` (.2 s), `--t-slow` (.4 s), `--t-xslow` (.8 s), `--t-press` (.12 s); görbék: `--ease`, `--ease-out`, `--ease-in-out`, `--ease-drawer`, `--bounce` (kis rugózás).
- **3D:** `F_MOTION.RULES`. Görbék: `F_MOTION.ease.backOut` (túllendülve érkezik), `spring` (nyugalomból indul, kileng, elhal), `smooth`, `clamp01`.

## Használat
```js
const mo = F_MOTION.create();            // egy futtató jelenetenként
mo.tap(bin); mo.tilt(bin); await mo.hop(bin);
mo.to(v => level.scale.y = v, 0.2, 0.7);
mo.grow(tree); mo.drop(toaster);
const stop = mo.breathe([crown]);
if(mo.update(dt)) renderer.render(scene, camera);   // a ciklusban; igaz, amíg bármi mozog
```
- A nyugalmi helyzet (lépték, y, z-forgás) tárgyonként egyszer a `userData.fMotion`-ban rögzül, ezért a nem 1 alap-léptékű tárgy is pontosan visszaáll.
- Ugyanazon a tárgyon újraindítva a mozdulat előbb az alaphelyzetbe állítja a tárgyat. Az `mo.to` a setter függvény szerint cserél.
- A mozgatható részeket az `F_MODELS.tree` és `F_MODELS.bin` `{ parts:true }` hívása adja; a részt a `pivots` helyére tett csoportba rakd (lásd a `web/mozgas.html`-t).
- A lombot egy csoportként lélegezteted: a fa lombja egy modell, nem különálló tömbök.

## Ami nincs benne
- **A méh mozgása:** 2D matrica, a `DS.motion` szerint.
- **A kamera** mozgása (az `orbit.js` külön eszköz).
- **A hangtervezés:** a hang oszlop csak a meglévő hangokra mutat.
- Nincs mérve telefonon, és nincs kipróbálva valódi játékban.

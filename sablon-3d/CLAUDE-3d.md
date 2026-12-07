## 9. 3D kezdőjáték (a sablon 3D változata)
* **Mit tartalmaz:** „Keresd meg!” – egy kis F stílusú sziget 6 tárgyból; a méh megnevez egyet, a játékos megkoppintja. 30 mp-es kör,
  bevezető, kör vége, Menü. Fájlok: `web/index.html` (betöltési sorrend), `web/js/scene.js` (jelenet, kamera, koppintás-választó, rajzoló-ciklus),
  `web/js/jatek.js` (menet, tartalom: a `TARGETS` lista), `web/css/jatek.css`, `meter.config.json`.
* **Kész darabok, ezeket ne másold le:** `DS.hud` (js/ds-hud.js: keret, bevezető, kör vége, Menü), `F_STYLE` + `F_MODELS` (tárgyak, fény),
  `F_MOTION` (mozgás), közös keret (`beecoBridge`, `beecoProfil`, `beecoHang`, kioszk – `docs/keret.md`). Ha valami hiányzik, javaslatlap kell.
* **Előbb olvasd:** `docs/jatek-iranyelvek.md` (8. mozgás, 9. játékfelület, 9a. mérés, 11. lépések), `docs/3d-vilag.md` 9., `docs/mozgas.md`,
  `docs/jatek-meres.md`, `docs/keret.md`. A `docs/jatekterv.md` a 2D döntéskártyás mintáról szól: írd át a saját játékodra.
* **Szabályok röviden:** a játék fektetve fut (`landscape:true`); koppintható elem legalább 44 px (a választó körének sugara legalább 24 px);
  rossz koppintásra „Majdnem!”, a cél marad; egy képernyő, egy mondat; visszajelzés legfeljebb három szó; nincs nyers szín.
  `onPause`/`onResume` csak állapotot állít (többször is jöhet). A `web/data/tartalom.json` a 2D mintáé: ebben a játékban nem használjuk.
* **Mérés:** telefonon a játék címe után `?meter=1` (előtte `web/meres.html` egyszer); gépen, fejlesztés közben:
  `node tools/game-audit.js . --config meter.config.json` (fej nélküli számok: csak verziók összevetésére, nem telefonszám).
* **Ellenőrzés kiadás előtt:** `for f in tests/check-*.js; do node $f; done`, `node tools/sw-lista.js`, `node tools/smoke.js`,
  `node tools/jatek-foto.js <config>` 812×375 fektetve (a `window.gameDebug` csak a próbákhoz van: `screenOf(id)`, `target()`, `state()`).

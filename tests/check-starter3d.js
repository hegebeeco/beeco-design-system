// ============================================================
//  3D kezdőjáték (sablon-3d/) ellenőrzése — node tests/check-starter3d.js
//  Böngésző nélkül: a réteg fájljai megvannak és a szabályok szerint épülnek (méret, betöltési sorrend, kötelező bekötések, nincs nyers szín),
//  és a tools/uj-jatek.js ismeri a --3d kapcsolót. A futó játék próbája: node tools/jatek-foto.js egy --3d-vel létrehozott projekten.
// ============================================================
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), S = path.join(ROOT, 'sablon-3d');
if(!fs.existsSync(S)){ console.log('3D kezdőjáték: ebben a projektben nincs sablon-3d/ (csak a készletben van) – kihagyva'); process.exit(0); }
const read = p => fs.readFileSync(path.join(S, p), 'utf8');
let n = 0; const fails = [];
const t = (name, fn) => { n++; try{ fn(); }catch(e){ fails.push(`${name}: ${e.message}`); } };
const html = read('web/index.html'), game = read('web/js/jatek.js'), scene = read('web/js/scene.js'), css = read('web/css/jatek.css');

t('a réteg fájljai megvannak, egyik sem hosszabb 200 sornál', () => { for(const f of ['web/index.html', 'web/js/jatek.js', 'web/js/scene.js', 'web/css/jatek.css', 'meter.config.json', 'CLAUDE-3d.md']) assert(read(f).split('\n').length <= 200, f); });
t('a kitöltendő helyek megvannak (név, azonosító)', () => { assert(game.includes("'{{AZONOSITO}}'")); assert(html.includes('{{NEV}}')); assert(read('meter.config.json').includes('{{NEV}}')); });
t('minden betöltött saját fájl létezik a készletben vagy a rétegben', () => { for(const m of html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) assert(fs.existsSync(path.join(S, 'web', m[1])) || fs.existsSync(path.join(ROOT, 'web', m[1])), m[1]); });
t('betöltési sorrend: three → art → model-kit → F stílus → F tárgyak → mozgás → váz → jelenet → játék', () => {
  const order = ['three.min.js', 'js/art/art.js', 'js/art/model-kit.js', 'js/3d/f-stilus.js', 'js/3d/f-modellek.js', 'js/3d/f-motion.js', 'js/ds-hud.js', 'js/scene.js', 'js/jatek.js'].map(f => html.search(new RegExp('<script src="[^"]*' + f.replace(/[.]/g, '\\.') + '"')));
  assert(order.every(i => i > 0), 'hiányzó szkript'); assert(order.every((v, i) => i === 0 || v > order[i - 1]), 'rossz sorrend'); });
t('a váz stíluslapja és a mérő feltételes betöltése benne van', () => { assert(html.includes('css/ds-hud.css')); assert(/meter=1[\s\S]{0,120}js\/ds-meter\.js/.test(html)); assert(/DS\.meter\.watch\(renderer\)/.test(scene)); });
t('közös váz: fektetve fut, a szünet állapotot állít, van Újra, Kilépés és Beállítások', () => { assert(/DS\.hud\.mount\(/.test(game)); assert(/landscape:true/.test(game)); for(const k of ['onPause', 'onResume', 'onRestart', 'onExit', 'onSettings']) assert(game.includes(k), k); });
t('a keret be van kötve: csatorna, mérés, profil, hang, kioszk, offline', () => { for(const k of ['beecoBridge.jatek(', "beecoBridge.meres('start')", 'beecoBridge.eredmeny(', 'beecoProfil.jatek(', 'beecoHang.', 'keretKioszk.indit(']) assert(game.includes(k), k); assert(html.includes('js/offline.js')); });
t('jatekStart() megvan (a smoke és a mérés ezt hívja), a mozgás a közös készletből jön', () => { assert(/function jatekStart\(\)/.test(game)); assert(/F_MOTION\.create\(\)/.test(scene)); assert(/mo\.update\(dt\)/.test(scene)); assert(/"start": "jatekStart\(\)"/.test(read('meter.config.json'))); });
t('rossz koppintás: „Majdnem!”, a cél marad (nem lép tovább magától)', () => { const wrong = game.slice(game.indexOf('} else {', game.indexOf('function answer')), game.indexOf('function finish')); assert(/hud\.retry\(\)/.test(wrong)); assert(!/nextTarget\(\)/.test(wrong)); });
t('a találati kör legalább 22 képpont sugarú (44 képpont átmérő)', () => { const m = scene.match(/MIN_HIT_PX = (\d+)/); assert(m && Number(m[1]) >= 22); });
t('nincs nyers szín a réteg CSS- és JS-fájljaiban', () => { for(const [f, s] of [['jatek.css', css], ['jatek.js', game], ['scene.js', scene]]) assert.deepStrictEqual(s.replace(/&#\d+;/g, '').match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi) || [], [], f); });
t('a mérés két fektetett méreten fut (állva a játék szünetben áll)', () => { const c = JSON.parse(read('meter.config.json').replace(/\{\{NEV\}\}/g, 'x')); for(const p of c.pages) for(const [w, h] of p.viewports) assert(w > h, `${w}×${h}`); });
t('a játékindító ismeri a --3d kapcsolót, és a számjegyes nevet előre megállítja', () => { const u = fs.readFileSync(path.join(ROOT, 'tools/uj-jatek.js'), 'utf8'); assert(u.includes("'--3d'")); assert(u.includes("'sablon-3d'")); assert(/\[\\d%\]\/\.test\(name\)/.test(u));
  assert(fs.readFileSync(path.join(ROOT, 'sablon/CLAUDE.md'), 'utf8').includes('(mintajáték: döntés-kártyák + rendszerértékek + profil)'), 'a sablon CLAUDE.md állapot-sora megváltozott: az uj-jatek.js cseréje nem találna'); });
t('3D nélkül (nincs WebGL) üzenet jelenik meg, nem üres lap; a Beállítások Esc-je és Tab-ja a saját ablakában marad', () => { assert(/try\{ view = GameScene\.create/.test(game)); assert(/role="alert"/.test(game)); assert(/addEventListener\('keydown'[\s\S]{0,900}\}, true\)/.test(game)); });
t('a leltár csak a kit felől megy a projektbe (--vissza kihagyja)', () => assert(/mode === '--vissza' && f === 'KIT-FILES\.json'/.test(fs.readFileSync(path.join(ROOT, 'tools/kit-sync.js'), 'utf8'))));

console.log(`3D kezdőjáték: ${n} próba, ${n - fails.length} rendben`);
if(fails.length){ console.log(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
console.log('✓ minden rendben');

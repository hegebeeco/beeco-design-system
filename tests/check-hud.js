// ============================================================
//  Játékfelület (3D játékok váza, „Lapolt” bőr) ellenőrzése — node tests/check-hud.js
//  Böngésző nélkül: a DS.hud tiszta részei (idő, napszak, szószám, a váz és a panelek jelölése), a ds-hud.css szabályai,
//  és a szünet / elforgatás logikája egy kis DOM-pótlékon.
//  A felület böngészős ellenőrzése: node tools/jatek-foto.js (web/jatekfelulet.html), lásd docs/jatek-iranyelvek.md 9.
// ============================================================
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const H = require(path.join(ROOT, 'web/js/ds-hud.js'));
const css = read('web/css/ds-hud.css').replace(/\/\*[\s\S]*?\*\//g, ''), js = read('web/js/ds-hud.js');
const S = require(path.join(ROOT, 'web/js/ds-hud-sheet.js')), sjs = read('web/js/ds-hud-sheet.js'), scss = read('web/css/ds-hud-sheet.css').replace(/\/\*[\s\S]*?\*\//g, '');
let n = 0; const fails = [];
const t = (name, fn) => { n++; try{ fn(); }catch(e){ fails.push(`${name}: ${e.message}`); } };
const count = (s, re) => (s.match(re) || []).length;

// ---- 1. tiszta segédek ----
t('idő: perc:másodperc, felfelé kerekítve, nem megy nulla alá', () => { assert.strictEqual(H.clock(20), '0:20'); assert.strictEqual(H.clock(5), '0:05'); assert.strictEqual(H.clock(75), '1:15'); assert.strictEqual(H.clock(0.2), '0:01'); assert.strictEqual(H.clock(-3), '0:00'); });
t('napszak: 20 mp-es körben 13 fölött 1, 6 fölött 2, alatta 3', () => { assert.deepStrictEqual([20, 14, 13, 7, 6, 0].map(s => H.phase(s, 20)), [1, 1, 2, 2, 3, 3]); assert.strictEqual(H.phase(5, 0), 1); });
t('szószám', () => { assert.strictEqual(H.words('Szép! +10'), 2); assert.strictEqual(H.words('  Nézd meg a színét! '), 4); assert.strictEqual(H.words(''), 0); });
t('határok: három szó, három szabály, három szám', () => assert.deepStrictEqual([H.LIMIT.words, H.LIMIT.rules, H.LIMIT.stats], [3, 3, 3]));

// ---- 2. a váz jelölése ----
const frame = H.html.frame({ score:40, time:20, say:'Húzd a palackot a jó kukába!', main:{ label:'Bedobom' } });
t('váz: mind az öt hely megvan', () => ['ds-ghud-tl', 'ds-ghud-tr', 'ds-ghud-bl', 'ds-ghud-br', 'ds-ghud-top'].forEach(c => assert(frame.includes(`class="${c}"`), c)));
t('váz: játék közben pontosan két gomb van (Menü + egy fő gomb), mindkettő valódi <button>', () => { assert.strictEqual(count(frame, /<button /g), 2); assert.strictEqual(count(frame, /type="button"/g), 2); assert.strictEqual(count(frame, /ds-ghud-btn/g), 1); });
t('váz: a koppintható elem is-tap, a pasztilla és a buborék nem', () => { assert.strictEqual(count(frame, /is-tap/g), 2); assert(/class="ds-cut ds-ghud-chip"/.test(frame)); assert(/class="ds-cut ds-ghud-bubble"/.test(frame)); });
t('váz: a pont és az idő képernyőolvasónak is érthető', () => { assert(frame.includes('aria-label="Pont: 40"')); assert(frame.includes('aria-label="Idő: 0:20"')); });
t('váz: a visszajelzés helye élő régió', () => assert(/data-hud="top" role="status" aria-live="polite"/.test(frame)));
t('váz: pont és idő nélkül nincs pasztilla', () => assert.strictEqual(count(H.html.frame({ say:'x' }), /ds-ghud-chip/g), 0));
t('a játék szövege nem kerülhet jelölésként a lapra', () => { const f = H.html.frame({ say:'<img src=x onerror=alert(1)>' }); assert(!f.includes('<img src=x')); assert(f.includes('&lt;img')); });

// ---- 3. panelek és visszajelzés ----
const intro = H.html.intro({ title:'Válogass!', goal:'Cél.', rules:[['hand', 'a'], ['timer', 'b'], ['star', 'c'], ['info', 'd']] });
const end = H.html.end({ stars:2, title:'Szép munka!', line:'Egy mondat.', stats:[['star', '1'], ['timer', '2'], ['check', '3'], ['info', '4']], learned:'Megtanultad.' });
const menu = H.html.menu({ sound:true, help:true, settings:true, restart:true, exit:true });
t('bevezető: legfeljebb három szabály, egy fő gomb', () => { assert.strictEqual(count(intro, /ds-ghud-chip is-small/g), 3); assert.strictEqual(count(intro, /ds-ghud-btn/g), 1); });
t('kör vége: legfeljebb három szám, egy fő gomb, csillagok felirattal, „mit tanultál”', () => { assert.strictEqual(count(end, /ds-ghud-chip is-small/g), 3); assert.strictEqual(count(end, /ds-ghud-btn/g), 1); assert(end.includes('aria-label="3-ból 2 csillag"')); assert(end.includes('ds-ghud-learn')); });
t('menü: egy fő gomb (Folytatás), benne hang, súgó, újra, kilépés', () => { assert.strictEqual(count(menu, /ds-ghud-btn/g), 1); ['resume', 'sound', 'help', 'settings', 'restart', 'exit'].forEach(a => assert(menu.includes(`data-hud-act="${a}"`), a)); });
t('menü: ami nincs bekötve, nem jelenik meg', () => assert.strictEqual(count(H.html.menu({ sound:null }), /ds-ghud-sm/g), 0));
t('panelek: párbeszédablak névvel', () => [intro, end, menu].forEach(p => assert(/role="dialog" aria-modal="true" aria-label="[^"]+"/.test(p))));
t('„Majdnem!”: külön változat, nem a hiba (piros) színe', () => { assert(H.html.feedback('Majdnem!', true).includes('is-retry')); assert(!H.html.feedback('Szép! +10', false).includes('is-retry')); assert(!/is-bad|ds-anim-shake/.test(js)); });

// ---- 3b. saját menüsor, állandó szám ----
const itemMenu = H.html.menu({ sound:null, items:[{ id:'makett', label:'Makett <és> katalógus', icon:'home', toggle:true, on:true }, { id:'okossag', label:'Ökossági szint' }, { id:'tilos', label:'Hamarosan', disabled:true }] });
t('menüsor: a kapcsoló-sor aria-pressed + látható Be / Ki, a sima soron nincs aria-pressed, a letiltott disabled', () => {
  assert(/data-hud-item="makett"[^>]*aria-pressed="true"/.test(itemMenu) && itemMenu.includes('>Be</b>')); assert(!/data-hud-item="okossag"[^>]*aria-pressed/.test(itemMenu)); assert(/data-hud-item="tilos"[^>]*disabled/.test(itemMenu));
  assert(H.html.item({ id:'m', label:'x', toggle:true, on:false }).includes('aria-pressed="false"') && H.html.item({ id:'m', label:'x', toggle:true, on:false }).includes('>Ki</b>')); });
t('menüsor: a Folytatás után, a beépített gombok előtt van; a szöveg nem kerül jelölésként; mind 44 képpontos kis gomb', () => {
  assert(itemMenu.indexOf('resume') < itemMenu.indexOf('ds-ghud-items')); assert(itemMenu.includes('Makett &lt;és&gt; katalógus')); assert.strictEqual(count(itemMenu, /ds-ghud-sm ds-ghud-item/g), 3); assert(!H.html.menu({ sound:null }).includes('ds-ghud-items')); });
const statFrame = o => H.html.frame(Object.assign({ say:'x' }, o));
t('stat: koppintható pasztilla = gomb, aria-expanded, név a számmal; onTap nélkül nem gomb, a váz a pont és az idő mellé teszi', () => {
  const f = statFrame({ score:1, time:5, stat:{ icon:'star', label:'Ökossági szint', value:'Hagyományos · 1 028 658 Ft/év', onTap(){} } });
  assert(/<button type="button" class="ds-cut is-tap ds-ghud-chip ds-ghud-stat"[^>]*aria-expanded="false" aria-label="Ökossági szint: Hagyományos · 1 028 658 Ft\/év"/.test(f)); assert(f.indexOf('ds-ghud-stat') < f.indexOf('data-hud="score"'));
  const g = statFrame({ stat:{ label:'Szint', value:'3' } }); assert(!/ds-ghud-stat/.test(g) && /data-hud="stat" role="img" aria-label="Szint: 3"/.test(g)); assert(!statFrame({}).includes('data-hud="stat"')); });
// ---- 3c. alsó lap: tiszta segédek és jelölés ----
t('lap: legfeljebb 5 fül; egyedi id és label kell; a kihagyottak száma jön', () => {
  const r = S.tabsOf([1, 2, 3, 4, 5, 6, 7].map(i => ({ id:'t' + i, label:'L' + i }))); assert.strictEqual(r.tabs.length, 5); assert.strictEqual(r.dropped, 2);
  const d = S.tabsOf([{ id:'a', label:'A' }, { id:'a', label:'B' }, { id:'', label:'C' }, { id:'d' }, null, { id:1, label:'E' }]); assert.deepStrictEqual(d.tabs.map(t => t.id), ['a', '1']); assert.strictEqual(d.dropped, 4);
  assert.deepStrictEqual(S.tabsOf(undefined), { tabs:[], dropped:0 }); });
t('lap: fülsor billentyűi körbeérnek, Home / End, más billentyű nem a fülsoré', () => {
  assert.deepStrictEqual(['ArrowRight', 'ArrowLeft', 'Home', 'End', 'x'].map(k => S.nextTab(0, k, 3)), [1, 2, 0, 2, -1]); assert.strictEqual(S.nextTab(2, 'ArrowRight', 3), 0); assert.strictEqual(S.nextTab(0, 'ArrowRight', 0), -1); });
t('lap: a fejléc húzása – hosszú húzás zár, rövid lassú nem, rövid gyors (pöccintés) igen, felfelé nem', () => {
  assert(S.dragCloses(64, 900)); assert(!S.dragCloses(40, 900)); assert(S.dragCloses(30, 40)); assert(!S.dragCloses(10, 5)); assert(!S.dragCloses(0, 100)); assert(!S.dragCloses(-80, 100)); });
const sheetMk = n => S.sheetHtml.sheet({ title:'Ökossági <szint>', tabs:Array.from({ length:n }, (_, i) => ({ label:'Fül ' + i })) }, 'x');
t('lap: párbeszédablak névvel, a bezáró gomb nevet kap, a cím nem kerül jelölésként; Lapolt forma', () => { const m = sheetMk(3); assert(/role="dialog" aria-modal="true" aria-labelledby="x-h"/.test(m)); assert(m.includes('aria-label="Bezár"')); assert(m.includes('Ökossági &lt;szint&gt;')); assert(/class="ds-cut ds-ghud-panel ds-ghud-sheet"/.test(m)); });
t('lap: több fülnél tablist + tab + tabpanel (roving tabindex a futásban); egy fülnél nincs fülsor, a tartalom régió', () => {
  const m = sheetMk(5); assert.strictEqual(count(m, /role="tab"/g), 5); assert(m.includes('role="tablist"') && m.includes('role="tabpanel"')); assert(/aria-controls="x-b"/.test(m));
  const e = sheetMk(1); assert(!e.includes('tablist') && !e.includes('role="tab"') && /role="region"[^>]*aria-labelledby="x-h"/.test(e)); });
t('lap: üres, töltés, hiba – külön jelölés: töltés role=status, hiba role=alert + Újra gomb, üres egy mondat', () => {
  assert(/role="status"/.test(S.sheetHtml.note('loading'))); const er = S.sheetHtml.note('error'); assert(/role="alert"/.test(er) && er.includes('data-sheet="retry"')); assert(S.sheetHtml.note('empty', 'Üres.').includes('>Üres.<')); assert(S.sheetHtml.note('empty').includes('Itt még nincs semmi.')); });

// ---- 4. a stíluslap szabályai ----
t('css: csak token – nincs nyers szín', () => assert.deepStrictEqual(css.match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi) || [], []));
t('css: a koppintható elem vastag olíva, a többi vékony, halvány körvonalat kap', () => { assert(/\.ds-cut\{[^}]*--cut-w:1\.5px[^}]*--cut-line:var\(--hud-faint\)/.test(css)); assert(/\.ds-cut\.is-tap\{[^}]*--cut-w:var\(--line-w\)[^}]*--cut-line:var\(--line\)/.test(css)); });
t('css: a kis gomb legalább 44 képpont, a fő gomb 50', () => { assert(/\.ds-ghud-sm\{[^}]*min-height:var\(--tap\)/.test(css)); assert(/\.ds-ghud-btn\{[^}]*min-height:50px/.test(css)); });
t('css: a legkisebb betű 12 képpont', () => { for(const m of css.matchAll(/font(?:-size)?:[^;}]*?(\d+(?:\.\d+)?)px/g)) assert(Number(m[1]) >= 12, m[0]); });
t('css: fókusz látszik a koppintható elemen', () => assert(/\.ds-cut\.is-tap:focus-visible\{[^}]*outline:/.test(css)));
t('css: „Kevesebb mozgás” mellett minden áll', () => { assert(/prefers-reduced-motion: reduce/.test(css)); assert(/\.reduce-motion \.ds-ghud \*/.test(css)); });
t('css: a váz a kivágáson belül marad', () => assert(count(css, /env\(safe-area-inset-/g) >= 8));
t('css: egyetlen új ds- osztály sem ütközik a készlet meglévő stíluslapjaival (pl. a 2D váz ds-hud sora érintetlen marad)', () => {
  const own = new Set([...css.matchAll(/\.(ds-[a-z0-9-]+)/g)].map(m => m[1]));
  for(const dir of ['web/css', 'termek/css', 'brandbook/css'].filter(d => fs.existsSync(path.join(ROOT, d))))
    for(const f of fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith('.css') && !(dir === 'web/css' && /^ds-hud(-sheet)?\.css$/.test(f)))){
      const other = read(dir + '/' + f).replace(/\/\*[\s\S]*?\*\//g, '');
      for(const m of other.matchAll(/\.(ds-[a-z0-9-]+)/g)) assert(!own.has(m[1]), `${m[1]} már létezik: ${dir}/${f}`);
    }
  assert(!own.has('ds-hud'), 'a ds-hud név foglalt (ds-ext.css)');
});
t('lap-css: a ds- osztályai nem ütköznek más stíluslappal (a ds-ghud és a ds-cut csak hivatkozás)', () => {
  const own = [...new Set([...scss.matchAll(/\.(ds-[a-z0-9-]+)/g)].map(m => m[1]))].filter(c => !/^ds-(ghud|cut)$/.test(c));
  own.forEach(c => assert(/^ds-ghud-/.test(c), c + ': nem ds-ghud- előtagú'));
  for(const dir of ['web/css', 'termek/css', 'brandbook/css'].filter(d => fs.existsSync(path.join(ROOT, d))))
    for(const f of fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith('.css') && !(dir === 'web/css' && f === 'ds-hud-sheet.css'))){
      const other = read(dir + '/' + f).replace(/\/\*[\s\S]*?\*\//g, '');
      const mine = new Set(own.filter(c => !/^ds-ghud-(tl|tr|bl|br|top|btn|sm|hex|chip|panel|bee|bubble|fb|row|col|side|stars|scrim|center|turn|learn|sky|sun)$/.test(c)));
      for(const m of other.matchAll(/\.(ds-[a-z0-9-]+)/g)) if(!(dir === 'web/css' && f === 'ds-hud.css' && /^ds-ghud-(item|items|state|stat)$/.test(m[1])))
        assert(!mine.has(m[1]), `${m[1]} már létezik: ${dir}/${f}`);
    }
});
t('lap-css: csak token, a legkisebb betű 12 képpont, a kivágáson belül marad, „Kevesebb mozgás” mellett áttűnik', () => {
  assert.deepStrictEqual(scss.match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi) || [], []);
  for(const m of scss.matchAll(/font(?:-size)?:[^;}]*?(\d+(?:\.\d+)?)px/g)) assert(Number(m[1]) >= 12, m[0]);
  assert(count(scss, /env\(safe-area-inset-/g) >= 4);
  assert(/@media \(prefers-reduced-motion: reduce\)\{[^}]*dsHudSheetFade[^}]*!important/.test(scss) && /\.reduce-motion \.ds-ghud \.ds-ghud-sheet\{[^}]*dsHudSheetFade/.test(scss));
});
t('lap-css: magasság a váz 40%-a, de legalább 220 képpont; az animáció legfeljebb 300 ms (token), ease-out jellegű', () => {
  assert(new RegExp(`height:max\\(${S.sheetLimit.share * 100}%, ${S.sheetLimit.minHeight}px\\)`).test(scss));
  const t = read('web/css/tokens.css'); assert(/--t-base:\.2s/.test(t) && /--ease-drawer:/.test(t)); assert(/animation:dsHudSheetIn var\(--t-base\) var\(--ease-drawer\)/.test(scss));
});
t('lap-css: minden szabály a ds-ghud / html.nagy-betuk / .reduce-motion alá tartozik; a fül 44 képpont', () => {
  for(const m of scss.replace(/@media[^{]*\{/g, '').replace(/@keyframes[^{]*\{[^}]*\}\s*[^}]*\}\s*\}/g, '').matchAll(/(^|\})\s*([^{}@]+)\{/g))
    for(const sel of m[2].split(',').map(x => x.trim()).filter(Boolean)) if(!/^(from|to|\d+%)$/.test(sel)) assert(/^(html\.nagy-betuk |\.reduce-motion )?\.ds-ghud[\w.:\[\]="-]*(\s|$|>|\[|::)/.test(sel), sel);
  assert(/\.ds-ghud-tab\{[^}]*min-height:var\(--tap\)/.test(scss) && /\.ds-ghud-sheet-x\{[^}]*min-width:var\(--tap\)/.test(scss));
});
t('menüsor-css: a sor 44 képpontos (ds-ghud-sm), görög, a stat pasztilla 44 képpontos', () => { assert(/\.ds-ghud-items\{[^}]*overflow-y:auto/.test(css)); assert(/\.ds-ghud-stat\{[^}]*min-height:var\(--tap\)/.test(css)); });
t('css: minden szabály a saját nevei alá tartozik (ds-ghud, ds-cut) – más elemhez nem ér hozzá', () => {
  for(const m of css.replace(/@media[^{]*\{/g, '').replace(/@keyframes[^{]*\{[^}]*(\}[^}]*)*?\}\s*\}/g, '').matchAll(/(^|\})\s*([^{}@]+)\{/g))
    for(const sel of m[2].split(',').map(x => x.trim()).filter(Boolean)) if(!/^(from|to|\d+%)$/.test(sel)) assert(/^(html\.nagy-betuk |\.reduce-motion )?\.(ds-ghud|ds-cut)[\w.:-]*(\s|$|>|\[|::)/.test(sel) && !/[~+]/.test(sel), sel);
});
t('napszak-küszöb és álló telefon: a js és a css ugyanazt a feltételt használja', () => assert(css.includes('@media (orientation:portrait) and (max-width:600px)') && js.includes("'(orientation:portrait) and (max-width:600px)'")));
t('„Nagyobb betűk”: a rögzített méretű feliratok is nőnek', () => assert(/html\.nagy-betuk \.ds-ghud-btn\{[^}]*font-size/.test(css) && /html\.nagy-betuk \.ds-ghud-fb\{/.test(css) && /html\.nagy-betuk \.ds-ghud-panel h2\{/.test(css)));
t('js: a játéknak egyetlen helyen szól a szünetről (Menü és álló telefon együtt is egy pár onPause / onResume)', () => { assert.strictEqual(count(js, /M\.onPause/g), 1); assert.strictEqual(count(js, /M\.onResume/g), 1); assert(/function sync\(\)/.test(js)); });
t('lap-js: legfeljebb 200 sor, nem hív hálózatot, a szünetről nem szól a játéknak (azt a váz teszi)', () => { assert(sjs.split('\n').length <= 200); assert(!/fetch\(|XMLHttpRequest|sendBeacon|onPause|onResume\(/.test(sjs.replace(/\/\/.*$/gm, ''))); });
t('js: a fájl legfeljebb 200 sor, és nem hív hálózatot', () => { assert(js.split('\n').length <= 200); assert(!/fetch\(|XMLHttpRequest|sendBeacon/.test(js)); });

// ---- 5. szünet és elforgatás futás közben (kis DOM-pótlék: a váz csak ennyit kér a böngészőtől) ----
function stage(portrait, legacy){
  const node = () => { const s = { innerHTML:'', hidden:false, textContent:'', dataset:{}, src:'', _l:{}, classList:{ add(){}, remove(){}, toggle(){}, contains:() => false },
    setAttribute(){}, focus(){}, appendChild(){}, remove(){ s.removed = true; }, contains:() => true, querySelector:() => node(), querySelectorAll:() => [],
    addEventListener(k, f){ s._l[k] = f; }, removeEventListener(k){ delete s._l[k]; } }; return s; };
  const doc = node(); doc.body = node(); doc.createElement = () => (st.el = node());
  const mq = { matches:!!portrait, _l:null };
  if(legacy){ mq.addListener = f => { mq._l = f; }; mq.removeListener = () => { mq._l = null; }; } else { mq.addEventListener = (k, f) => { mq._l = f; }; mq.removeEventListener = () => { mq._l = null; }; }
  const st = { doc, mq, node, ev:[], turn(b){ mq.matches = b; if(mq._l) mq._l(); }, click(act){ st.el._l.click({ target:{ closest:() => ({ dataset:{ hudAct:act } }) } }); } };
  global.document = doc; global.matchMedia = () => mq;
  st.mount = extra => (st.hud = H.mount(node(), Object.assign({ time:20, landscape:true, silent:true, onBlock:b => st.ev.push('block:' + b),
    menu:{ onPause:() => st.ev.push('pause'), onResume:() => st.ev.push('resume'), onRestart:() => st.ev.push('restart'), onExit:() => st.ev.push('exit') } }, extra)));
  return st;
}
const tick = () => new Promise(r => setTimeout(r, 0));
const ta = async (name, fn) => { n++; try{ await fn(); }catch(e){ fails.push(`${name}: ${e.message}`); } };
t('refresh(): a nyitott Menü újraolvassa a hang állapotát; zárt Menünél nem nyúl semmihez', () => {
  const s = stage(false), parts = {}; s.mount(); s.el.querySelector = sel => (parts[sel] = parts[sel] || s.node());
  const center = () => Object.keys(parts).filter(k => /center/.test(k)).map(k => parts[k].innerHTML).join('');
  global.beecoHang = { muted:false };
  try{
    s.hud.openMenu(); assert(/Hang: be/.test(center()), 'a Menü a hang állapotával nyílik');
    global.beecoHang.muted = true; s.hud.refresh(); assert(/Hang: ki/.test(center()), 'refresh után az új állapot látszik');
    s.hud.closeMenu(); const before = center(); global.beecoHang.muted = false; s.hud.refresh(); assert.strictEqual(center(), before, 'zárt Menünél a refresh nem ír');
  }finally{ delete global.beecoHang; s.hud.destroy(); }
});
(async () => {
  await ta('futó kör: állóba fordul → szünet, vissza → folytatás', async () => { const s = stage(); s.mount(); s.turn(true); assert.strictEqual(s.hud.paused, true); s.turn(false); assert.strictEqual(s.ev.join(), 'pause,block:true,resume,block:false'); });
  await ta('bevezető alatt az elforgatás nem szól a játéknak (nem indul el a kör a panel alatt)', async () => { const s = stage(); s.mount(); s.hud.intro({ title:'t', goal:'g', onStart:() => s.ev.push('start') }); s.turn(true); s.turn(false); assert.strictEqual(s.ev.join(), 'block:true,block:false'); s.click('start'); assert.strictEqual(s.ev.join(), 'block:true,block:false,start'); });
  await ta('kör vége alatt az elforgatás nem szól a játéknak (nem indul újra az óra)', async () => { const s = stage(); s.mount(); s.hud.end({ title:'t', line:'l' }); s.turn(true); s.turn(false); assert(!/pause|resume/.test(s.ev.join())); });
  await ta('Menü + álló telefon együtt is egy szünet: egy onPause, egy onResume', async () => { const s = stage(); s.mount(); s.turn(true); s.hud.openMenu(); s.hud.closeMenu(); assert.strictEqual(s.hud.paused, true); s.turn(false); assert.deepStrictEqual(s.ev.filter(e => !/block/.test(e)), ['pause', 'resume']);
    const r = stage(); r.mount(); r.hud.openMenu(); r.turn(true); r.turn(false); r.hud.closeMenu(); assert.deepStrictEqual(r.ev.filter(e => !/block/.test(e)), ['pause', 'resume']); });
  await ta('kör vége nyitott Menü fölé: a szünet véget ér, onResume nélkül', async () => { const s = stage(); s.mount(); s.hud.openMenu(); s.hud.end({ title:'t', line:'l' }); assert.strictEqual(s.hud.paused, false); assert.strictEqual(s.hud.panel, 'end'); assert.strictEqual(s.ev.join(), 'pause'); });
  await ta('Újra és Kilépés a Menüből: nincs onResume', async () => { const s = stage(); s.mount(); s.hud.openMenu(); s.click('restart'); assert.strictEqual(s.ev.join(), 'pause,restart'); assert.strictEqual(s.hud.paused, false); s.hud.openMenu(); s.click('exit'); assert.strictEqual(s.ev.join(), 'pause,restart,pause,exit'); });
  await ta('álló telefonon létrehozva: a mount() alatt nem hív vissza, utána jelez', async () => { const s = stage(true); s.mount(); assert.strictEqual(s.ev.join(), ''); assert.strictEqual(s.hud.blocked, true); await tick(); assert.strictEqual(s.ev.join(), 'pause,block:true'); s.turn(false); assert.strictEqual(s.ev.join(), 'pause,block:true,resume,block:false'); });
  await ta('álló telefonon létrehozva, rögtön bevezetővel: se szünet, se folytatás a Kezdjük! előtt', async () => { const s = stage(true); s.mount(); s.hud.intro({ title:'t', goal:'g', onStart:() => s.ev.push('start') }); await tick(); s.turn(false); assert(!/pause|resume/.test(s.ev.join()), s.ev.join()); s.click('start'); assert.strictEqual(s.ev.filter(e => !/block/.test(e)).join(), 'start'); });
  await ta('lebontás után nincs több visszahívás, és a figyelők lekerülnek (régi Safari: addListener)', async () => { for(const legacy of [false, true]){ const s = stage(true, legacy); s.mount(); s.hud.destroy(); await tick(); s.turn(false); assert.strictEqual(s.ev.join(), ''); assert.strictEqual(s.mq._l, null); assert(!s.doc._l.keydown); assert(s.el.removed);
    const r = stage(false, legacy); r.mount({ menu:{ onPause:() => r.ev.push('pause'), onExit:() => r.hud.destroy() } }); r.hud.openMenu(); r.turn(true); r.click('exit'); assert.deepStrictEqual(r.ev.filter(e => !/block/.test(e)), ['pause']); } });
  delete global.document; delete global.matchMedia;
  console.log(`Játékfelület: ${n} próba, ${n - fails.length} rendben`);
  if(fails.length){ console.log(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
  console.log('✓ minden rendben');
})();

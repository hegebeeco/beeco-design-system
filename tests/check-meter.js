// ============================================================
//  Játék-mérő ellenőrzése — node tests/check-meter.js
//  A web/js/ds-meter.js TISZTA részét próbálja ki böngésző nélkül: stats (medián, p95, hosszú képkockák), a keret (BUDGET) befagyasztása és
//  forrásjelölése, a verdict határai küszöbönként, a pontszám tartománya és monotonitása, a compact/deviceInfo.
//  A böngészős rész (run, audit, panel) a tools/game-audit.js-ben és a web/meres.html-en át mérhető (lásd docs/jatek-meres.md).
// ============================================================
const path = require('path'), assert = require('assert'), fs = require('fs');
let n = 0; const fails = [];
const t = (name, fn) => { n++; try{ fn(); }catch(e){ fails.push(`${name}: ${e.message}`); } };
const eq = assert.deepStrictEqual;

// ---- 0. betöltés Node-ban, window nélkül ----
t('betölthető window nélkül', () => { assert(typeof window === 'undefined'); });
const M = require(path.join(__dirname, '..', 'web/js/ds-meter.js'));
const B = M.BUDGET;
t('a DS.meter nem jött létre Node-ban (nincs document)', () => assert(typeof globalThis.DS === 'undefined'));
t('a fájlban nincs hálózati hívás', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'web/js/ds-meter.js'), 'utf8').replace(/\/\/.*$/gm, '');
  assert(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|new\s+WebSocket|EventSource|importScripts/.test(src), 'hálózati hívás a kódban');
});
t('a fájlban nincs nyers szín', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'web/js/ds-meter.js'), 'utf8');
  assert(!/#[0-9a-fA-F]{3,8}\b/.test(src.replace(/\/\/.*$/gm, '')), 'nyers hex szín');
});

// ---- 1. BUDGET ----
t('BUDGET befagyasztva (mélyen is)', () => {
  assert(Object.isFrozen(B) && Object.isFrozen(B.fps) && Object.isFrozen(B.sources) && Object.isFrozen(B.objectTris));
  assert.throws(() => { 'use strict'; B.fps.fail = 1; }, TypeError);
});
t('a szabály-küszöbök egyeznek a leírt szabályokkal', () => {
  eq([B.fps.fail, B.minTextPx, B.tapPx, B.tapPxLarge, B.narrowestPx, B.maxDpr], [40, 12, 44, 52, 375, 2]);
  eq([B.objectTris.min, B.objectTris.max, B.sampleSceneTris], [8, 2000, 8000]);
});
t('minden küszöbnek van forrása, a jelölés szabály / JAVASLAT / HIÁNYZIK', () => {
  const need = ['fpsFail', 'fpsGood', 'p95', 'longShare', 'minText', 'tap', 'narrowest', 'dpr', 'objectTris', 'sampleSceneTris', 'loadMs', 'downloadKB', 'sceneTris', 'drawCalls'];
  need.forEach(k => { assert(B.sources[k], 'nincs forrás: ' + k); assert(['szabály', 'JAVASLAT', 'HIÁNYZIK'].includes(B.sources[k].kind), 'rossz jelölés: ' + k); });
  eq(B.sources.fpsFail.kind, 'szabály'); eq(B.sources.fpsGood.kind, 'JAVASLAT'); eq(B.sources.p95.kind, 'JAVASLAT');
  eq(B.sources.sceneTris.kind, 'HIÁNYZIK'); eq(B.sceneTris, null); eq(B.drawCalls, null);
});

// ---- 2. stats ----
const rep = (v, k) => Array(k).fill(v);
t('stats: üres és hibás bemenet', () => { eq(M.stats([]).frames, 0); eq(M.stats(null).fps, null); eq(M.stats([0, -5, NaN, 'x']).frames, 0); });
t('stats: állandó 16,67 ms → 60 fps, nincs hosszú', () => { const s = M.stats(rep(1000 / 60, 120)); eq(s.fps, 60); eq(s.long, 0); eq(s.frames, 120); eq(s.seconds, 2); });
t('stats: medián páros és páratlan darabnál', () => { eq(M.stats([10, 20, 40]).fps, 50); eq(M.stats([10, 20, 30, 40]).fps, 40); });
t('stats: p95 = nearest-rank (100 elemnél a 95. elem)', () => {
  const a = Array.from({ length:100 }, (_, i) => i + 1);   // 1…100 ms
  const s = M.stats(a); eq(s.p95, 95); eq(s.low, Math.round(1000 / 95 * 10) / 10);
});
t('stats: hosszú képkocka csak az 50 ms FELETT', () => {
  const s = M.stats([16, 50, 50.1, 80, 16, 16, 16, 16, 16, 16]); eq(s.long, 2); eq(s.longShare, 0.2);
});
t('stats: sorrendtől független', () => eq(M.stats([40, 10, 30, 20]), M.stats([10, 20, 30, 40])));

// ---- 3. verdict: küszöb-határok ----
const mk = (frame, extra) => Object.assign({ frame:Object.assign({ fps:60, low:50, p95:20, long:0, longShare:0, frames:600, seconds:10 }, frame) }, extra || {});
const has = (v, id) => v.findings.some(x => x.id === id);
t('verdict: jó mérés → jo, nincs találat', () => { const v = M.verdict(mk({})); eq(v.grade, 'jo'); eq(v.findings.length, 0); eq(v.score, 100); });
t('verdict: fps 40 még nem hiba, 39,9 hiba (szabály)', () => {
  assert(!has(M.verdict(mk({ fps:40 })), 'fps-min')); const v = M.verdict(mk({ fps:39.9 }));
  assert(has(v, 'fps-min')); eq(v.findings.find(x => x.id === 'fps-min').level, 'hiba'); eq(v.grade, 'nem');
});
t('verdict: fps 50 jó, 49,9 elfogadható (JAVASLAT, figyelmeztetés)', () => {
  eq(M.verdict(mk({ fps:50 })).grade, 'jo'); const v = M.verdict(mk({ fps:49.9 }));
  eq(v.grade, 'elfogadhato'); eq(v.findings.find(x => x.id === 'fps-good').level, 'figyelmeztetes');
});
t('verdict: p95 33 ms még jó, 33,1 figyelmeztetés', () => { assert(!has(M.verdict(mk({ p95:33 })), 'p95')); assert(has(M.verdict(mk({ p95:33.1 })), 'p95')); });
t('verdict: hosszú képkockák 1% még jó, 1,1% figyelmeztetés', () => {
  assert(!has(M.verdict(mk({ longShare:0.01 })), 'long')); assert(has(M.verdict(mk({ longShare:0.011 })), 'long'));
});
t('verdict: betöltés és letöltés határa', () => {
  assert(!has(M.verdict(mk({}, { load:{ readyMs:B.loadMs } })), 'load')); assert(has(M.verdict(mk({}, { load:{ readyMs:B.loadMs + 1 } })), 'load'));
  assert(!has(M.verdict(mk({}, { resources:{ transferKB:B.downloadKB } })), 'size')); assert(has(M.verdict(mk({}, { resources:{ transferKB:B.downloadKB + 1 } })), 'size'));
});
t('verdict: képpontsűrűség 2 még jó, 2,01 hiba; a háromszög/hívás csak információ', () => {
  const rd = (p, tri) => ({ render:{ pixelRatio:p, triangles:{ median:tri, max:tri }, calls:{ median:500, max:500 } } });
  assert(!has(M.verdict(mk({}, rd(2, 9e6))), 'dpr')); const v = M.verdict(mk({}, rd(2.01, 9e6)));
  assert(has(v, 'dpr')); eq(v.grade, 'nem');
  const c = M.checks(mk({}, rd(2, 9e6))); eq(c.find(x => x.id === 'tris').pass, null); eq(c.find(x => x.id === 'calls').pass, null);
  assert(!has(M.verdict(mk({}, rd(2, 9e6))), 'tris'));
});
t('verdict: fejnélküli (szoftveres GL) mérésnél a képkocka-hiba csak figyelmeztetés', () => {
  const v = M.verdict(mk({ fps:8 }), { headless:true }); eq(v.findings.find(x => x.id === 'fps-min').level, 'figyelmeztetes'); eq(v.grade, 'elfogadhato');
  eq(M.verdict(mk({ fps:8 })).grade, 'nem');
});
t('verdict: hiányzó képkocka-adat és megszakadt mérés jelezve', () => {
  assert(has(M.verdict({}), 'no-frames')); assert(has(M.verdict(mk({}, { interrupted:true })), 'interrupted'));
});
t('verdict: DS-találatok → dsScore és hiba', () => {
  const au = { findings:[{ rule:'tap-min', level:'hiba', el:'button', value:'30×30 px', limit:'≥ 44×44 px' }], totals:{ 'tap-min':1 } };
  const v = M.verdict(mk({}, { audit:au })); eq(v.dsScore, 95); eq(v.grade, 'nem'); eq(v.score, Math.round((100 + 95) / 2)); assert(has(v, 'tap-min'));
});
t('dsScore: hibánként 5 (legfeljebb 20), figyelmeztetésenként 2 (legfeljebb 8); a totals számít', () => {
  eq(M.dsScore([]), 100);
  eq(M.dsScore([{ rule:'a', level:'hiba' }], { a:3 }), 85); eq(M.dsScore([{ rule:'a', level:'hiba' }], { a:100 }), 80);
  eq(M.dsScore([{ rule:'w', level:'figyelmeztetes' }], { w:2 }), 96); eq(M.dsScore([{ rule:'w', level:'figyelmeztetes' }], { w:50 }), 92);
});

// ---- 4. pontszám: tartomány és monotonitás ----
t('pontszám: mindig 0–100 egész', () => {
  [{ fps:1, p95:900, longShare:1 }, { fps:200, p95:5, longShare:0 }, { fps:45, p95:40, longShare:0.05 }].forEach(f => {
    const s = M.perfScore(mk(f)); assert(Number.isInteger(s) && s >= 0 && s <= 100, 'tartományon kívül: ' + s); });
  const worst = M.perfScore(mk({ fps:1, p95:900, longShare:1 }, { load:{ readyMs:60000 }, resources:{ transferKB:90000 } })); assert(worst >= 0 && worst <= 100);
});
t('pontszám: a képkocka/s növekedésével nem csökken', () => {
  let prev = -1; for(let f = 1; f <= 120; f += 0.5){ const s = M.perfScore(mk({ fps:f })); assert(s >= prev, `fps ${f}: ${s} < ${prev}`); prev = s; }
});
t('pontszám: a p95 / hosszú arány / betöltés / letöltés növekedésével nem nő', () => {
  let prev = 101; for(let p = 10; p <= 300; p += 1){ const s = M.perfScore(mk({ p95:p })); assert(s <= prev, 'p95 ' + p); prev = s; }
  prev = 101; for(let l = 0; l <= 1; l += 0.005){ const s = M.perfScore(mk({ longShare:l })); assert(s <= prev, 'long ' + l); prev = s; }
  prev = 101; for(let ms = 0; ms <= 20000; ms += 250){ const s = M.perfScore(mk({}, { load:{ readyMs:ms } })); assert(s <= prev, 'load ' + ms); prev = s; }
  prev = 101; for(let kb = 0; kb <= 20000; kb += 250){ const s = M.perfScore(mk({}, { resources:{ transferKB:kb } })); assert(s <= prev, 'size ' + kb); prev = s; }
});
t('pontszám: a DS-találatok növekedésével nem nő', () => {
  let prev = 101; for(let k = 0; k <= 30; k++){ const s = M.dsScore(Array.from({ length:k }, (_, i) => ({ rule:'r' + (i % 5), level:i % 2 ? 'hiba' : 'figyelmeztetes' }))); assert(s <= prev, 'k=' + k); prev = s; }
});

// ---- 5. compact, deviceInfo ----
t('compact: egy sor, a kulcsadatokkal, | -pal elválasztva', () => {
  const r = mk({ fps:58.2, low:41, p95:24.4, long:3, frames:600 }, { date:'2026-12-07T10:00:00Z', device:{ label:'MINTA telefon' }, viewport:{ w:812, h:375, dpr:3 }, verdict:{ perfScore:88, dsScore:91 } });
  const c = M.compact(r); assert(!/\n/.test(c)); assert(c.startsWith('beeco-meres v1|2026-12-07T10:00|MINTA telefon|812x375@3')); assert(c.includes('fps 58.2') && c.includes('p95 24.4') && c.includes('teljesitmeny 88 ds 91'));
  assert(c.length < 300);
});
t('deviceInfo: iPhone, Android, asztali Chrome', () => {
  const ip = M.deviceInfo({ userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1' }, { width:390, height:844 }, { devicePixelRatio:3 });
  eq(ip.os, 'iOS'); eq(ip.osVersion, '17.4'); eq(ip.browser, 'Safari'); eq(ip.dpr, 3);
  const an = M.deviceInfo({ userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36' }, {}, {});
  eq(an.os, 'Android'); eq(an.model, 'Pixel 7'); eq(an.browser, 'Chrome'); eq(an.browserVersion, '124');
  eq(M.deviceInfo({ userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0 Safari/537.36' }).os, 'macOS'); eq(M.deviceInfo({}).os, 'ismeretlen');
});

if(fails.length){ console.error(`FAIL – ${fails.length} / ${n} ellenőrzés hibás:\n  ` + fails.join('\n  ')); process.exit(1); }
console.log(`OK – ${n} ellenőrzés (játék-mérő: stats, keret, ítélet, pontszám)`);

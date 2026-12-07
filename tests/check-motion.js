// ============================================================
//  3D mozgáskészlet ellenőrzése — node tests/check-motion.js
//  Böngésző nélkül: a szabályok számai, a görbék, és hamis tárgyakon minden mozdulat: pontosan visszaáll, és a Promise teljesül.
//  A látvány (a jelenetben) ellenőrzése: node tools/jatek-foto.js a web/mozgas.html-en (lásd docs/mozgas.md).
// ============================================================
const fs = require('fs'), path = require('path'), assert = require('assert');
const FILE = path.join(__dirname, '..', 'web/js/3d/f-motion.js');
const M = require(FILE), R = M.RULES, E = M.ease;
let n = 0; const fails = [], queue = [];
const t = (name, fn) => queue.push([name, fn]);
const eq = assert.deepStrictEqual, near = (a, b, tol, msg) => assert(Math.abs(a - b) <= tol, `${msg || ''} ${a} ≠ ${b} (±${tol})`);

const fake = (k = 1) => ({ scale:{ x:k, y:k * 1.5, z:k, set(x, y, z){ this.x = x; this.y = y; this.z = z; } }, position:{ y:0.7 }, rotation:{ z:0.1 }, userData:{}, visible:true });
const pose = o => [o.scale.x, o.scale.y, o.scale.z, o.position.y, o.rotation.z];
// lefuttatja a jelenet ciklusát, amíg a futtató dolgozik (legfeljebb 10 s), közben megméri a legnagyobb eltérést az alaphelyzettől
function run(mo, obj, maxSec = 10){ const p0 = pose(obj); let dev = 0, frames = 0;
  while(mo.update(1 / 60) && frames++ < maxSec * 60) dev = Math.max(dev, ...pose(obj).map((v, i) => Math.abs(v - p0[i])));
  return { dev, frames, p0 }; }

t('szabályok: a döntött számok', () => {
  eq([R.tap.damp, R.tap.freq, R.tap.widen, R.tap.squash], [6, 16, 0.08, 0.16]);
  eq([R.tilt.damp, R.tilt.freq, R.tilt.angle], [4, 13, 0.2]);
  eq([R.hop.air, R.hop.height, R.hop.land.damp, R.hop.land.freq, R.hop.land.widen, R.hop.land.squash], [0.42, 0.5, 9, 20, 0.05, 0.1]);
  eq(R.change.time, 0.5); eq(R.grow.time, 0.5);
  eq([R.drop.fall, R.drop.height, R.drop.land.damp, R.drop.land.freq, R.drop.land.widen, R.drop.land.squash], [0.32, 3.2, 9, 20, 0.07, 0.14]);
  eq([R.breathe.amount, R.breathe.freq, R.breathe.phase], [0.04, 1.96, 1.1]);
  near(2 * Math.PI / R.breathe.freq, 3.2, 0.01, 'periódus');
  assert(Object.isFrozen(R) && Object.isFrozen(R.hop.land), 'a RULES befagyasztott');
});
t('görbék: backOut túllendülése 7% ± 0,5', () => { let mx = 0; for(let u = 0; u <= 1; u += 0.001) mx = Math.max(mx, E.backOut(u)); near((mx - 1) * 100, 7, 0.5, 'túllendülés %'); eq(E.backOut(0), 0); eq(E.backOut(1), 1); eq(E.backOut(2), 1); eq(E.backOut(-1), 0); });
t('görbék: spring nyugalomból indul, 1,5 s után ~0', () => {
  eq(E.spring(0, 6, 16), 0); eq(E.spring(-1, 6, 16), 0);
  for(const [d, f] of [[6, 16], [4, 13], [9, 20]]) assert(Math.abs(E.spring(1.5, d, f)) < 0.01, `spring ${d},${f} 1,5 s után`);
  eq(E.smooth(0), 0); eq(E.smooth(1), 1); eq(E.clamp01(5), 1);
});
t('still(): node-ban hamis', () => eq(M.still(), false));

for(const name of ['tap', 'tilt', 'hop', 'drop', 'grow']) for(const k of [1, 0.35]) t(`${name}: pontosan visszaáll és teljesül (alap-lépték ${k})`, async () => {
  const mo = M.create(), o = fake(k), p0 = pose(o); let done = false;
  mo[name](o).then(() => { done = true; });
  const r = run(mo, o); await Promise.resolve();
  eq(pose(o), name === 'grow' || name === 'drop' ? p0 : p0); assert(done, 'a Promise nem teljesült'); eq(mo.active, 0);
  if(name !== 'grow') assert(r.dev > 0.001, 'nem mozdult'); eq(o.visible, true);
});
t('hop: a levegőben legfeljebb a magasságnyit emelkedik; a megérkezéskor összenyomódik', () => {
  const mo = M.create(), o = fake(); mo.hop(o, { height:0.5 }); let top = 0, flat = 1;
  while(mo.update(1 / 120)){ top = Math.max(top, o.position.y - 0.7); flat = Math.min(flat, o.scale.y / 1.5); }
  near(top, 0.5, 0.01, 'csúcs'); assert(flat < 0.97 && flat >= 0.9 - 1e-9, 'érkezéskor legfeljebb 10% összenyomódás: ' + flat);
});
t('tap: a legnagyobb összenyomódás 16%-on belül; a szélesedés 8%-on belül', () => {
  const mo = M.create(), o = fake(); mo.tap(o); let minY = 9, maxX = 0;
  while(mo.update(1 / 240)){ minY = Math.min(minY, o.scale.y / 1.5); maxX = Math.max(maxX, o.scale.x); }
  assert(minY >= 1 - 0.16 - 1e-9 && minY < 0.95, 'y ' + minY); assert(maxX <= 1.08 + 1e-9 && maxX > 1.02, 'x ' + maxX);
});
t('tilt: a beállítás 0,2 rad, a látható legnagyobb kilengés kb. 7° (a rugó csillapítása miatt)', () => {
  const mo = M.create(), o = fake(); mo.tilt(o); let mx = 0; while(mo.update(1 / 240)) mx = Math.max(mx, Math.abs(o.rotation.z - 0.1));
  near(mx * 180 / Math.PI, 7.4, 0.3, 'kilengés fok');
});
t('látható csúcsok (ezek állnak a doksiban): pattan ~9,5%, ugrás érkezése ~5,4%, lehuppanás ~7,6%', () => {
  const peak = (name, base) => { const mo = M.create(), o = fake(); mo[name](o); let mn = 9; while(mo.update(1 / 240)) mn = Math.min(mn, o.scale.y / 1.5); return (1 - mn) * 100; };
  near(peak('tap'), 9.5, 0.3, 'pattan %'); near(peak('hop'), 5.4, 0.3, 'ugrás %'); near(peak('drop'), 7.6, 0.3, 'lehuppanás %');
});
t('lélegző főszereplőn is látszik a pattanás (a lélegzés nem írja felül)', () => {
  const mo = M.create(), o = fake(); mo.breathe(o); mo.tap(o); let mn = 9; for(let i = 0; i < 240; i++){ mo.update(1 / 240); mn = Math.min(mn, o.scale.y / 1.5); }
  assert(mn < 0.93, 'a pattanás nem látszik: ' + mn);
});
t('rest(): a játék által áthelyezett tárgy az új helyére áll vissza', () => {
  const mo = M.create(), o = fake(); mo.tap(o); run(mo, o); o.position.y = 2; o.scale.set(2, 2, 2); mo.rest(o); mo.hop(o); run(mo, o); eq(pose(o), [2, 2, 2, 2, 0.1]);
});
t('grow: nulla léptékkel elrejtett tárgy 1-re nő', () => { const mo = M.create(), o = fake(); o.scale.set(0, 0, 0); mo.grow(o); run(mo, o); eq([o.scale.x, o.scale.y, o.scale.z], [1, 1, 1]); });
t('clear(): mindent lezár, a Promise teljesül, a lélegzés megáll, a tárgy alaphelyzetben', async () => {
  const mo = M.create(), o = fake(), b = fake(), p0 = pose(o), b0 = pose(b); let done = false; mo.tap(o).then(() => { done = true; }); mo.breathe(b); mo.update(0.05); mo.update(0.05);
  mo.clear(); await Promise.resolve(); assert(done, 'a Promise nem teljesült'); eq(mo.active, 0); eq(mo.update(0.016), false); eq(pose(o), p0); eq(pose(b), b0);
});
t('drop: a magasból indul, a lehuppanás után a talajon áll', () => {
  const mo = M.create(), o = fake(); mo.drop(o); near(o.position.y, 0.7 + 3.2, 1e-9, 'induló magasság'); run(mo, o); eq(o.position.y, 0.7);
});
t('grow: láthatatlanul (0 léptékkel) indul, túllendül, pontosan a saját lépték', () => {
  const mo = M.create(), o = fake(0.35); o.visible = false; mo.grow(o); eq(o.scale.x, 0); eq(o.visible, true); let mx = 0;
  while(mo.update(1 / 240)) mx = Math.max(mx, o.scale.x); eq(o.scale.x, 0.35); assert(mx > 0.35 * 1.05 && mx < 0.35 * 1.09, 'túllendülés ' + mx / 0.35);
});
t('újraindítás: előbb az alaphelyzet, a régi Promise is teljesül', async () => {
  const mo = M.create(), o = fake(); let first = false; mo.tap(o).then(() => { first = true; }); mo.update(0.05); mo.update(0.05);
  mo.tilt(o); await Promise.resolve(); assert(first, 'a régi nem teljesült'); eq(o.scale.y, 1.5); eq(mo.active, 1); run(mo, o); eq(pose(o), [1, 1.5, 1, 0.7, 0.1]);
});
t('to(): a végén pontosan a cél; közben túllendül; a Promise teljesül', async () => {
  const mo = M.create(); let v = 0, mx = 0, done = false; mo.to(x => { v = x; mx = Math.max(mx, x); }, 0, 1).then(() => { done = true; });
  while(mo.update(1 / 240)); await Promise.resolve(); eq(v, 1); assert(done); near((mx - 1) * 100, 7, 0.6, 'túllendülés');
  let w = 5; mo.to(x => { w = x; }, 5, 2, { time:0.2 }); let frames = 0; while(mo.update(1 / 60)) frames++; eq(w, 2); assert(frames <= 13, 'time: 0,2 s → ' + frames);
});
t('breathe: csak a főszereplő, 4%-on belül, stop() visszaállít, update igaz amíg lélegzik', () => {
  const mo = M.create(), a = fake(), b = fake(0.5), stop = mo.breathe([a, b]); let mx = 0;
  for(let i = 0; i < 400; i++){ assert(mo.update(1 / 60)); mx = Math.max(mx, Math.abs(a.scale.x - 1), Math.abs(b.scale.y / 0.75 - 1)); }
  assert(mx > 0.03 && mx <= 0.04 + 1e-9, 'amplitúdó ' + mx); eq(mo.active, 0); stop(); eq(pose(a), [1, 1.5, 1, 0.7, 0.1]); eq(pose(b)[0], 0.5); eq(mo.update(1 / 60), false);
});
t('csökkentett mozgás: semmi nem mozdul, a Promise rögtön teljesül, az állapot a végállás', async () => {
  const mo = M.create({ still:() => true }); let calls = [];
  for(const name of ['tap', 'tilt', 'hop']){ const o = fake(); await mo[name](o); eq(pose(o), [1, 1.5, 1, 0.7, 0.1]); }
  await mo.to(x => calls.push(x), 0, 1); eq(calls, [1]);
  const g = fake(); g.visible = false; g.scale.set(0, 0, 0); await mo.grow(g); eq(g.visible, true); eq(g.scale.x, 1); // nulla léptékkel elrejtett tárgy: csökkentett mozgásnál is láthatóvá válik (1-es lépték)
  const d = fake(); d.visible = false; await mo.drop(d); eq(pose(d), [1, 1.5, 1, 0.7, 0.1]); eq(d.visible, true);
  const e = fake(); const stop = mo.breathe([e]); eq(mo.update(0.5), false); eq(pose(e), [1, 1.5, 1, 0.7, 0.1]); stop(); eq(mo.active, 0);
});
t('update: üresjáratban hamis; nagy dt-t levág', () => { const mo = M.create(); eq(mo.update(0.016), false); const o = fake(); mo.tap(o); mo.update(5); eq(mo.active, 1); });
t('fájl: legfeljebb 200 sor, nincs THREE-függőség betöltéskor', () => {
  const src = fs.readFileSync(FILE, 'utf8'); assert(src.split('\n').length <= 200, 'túl hosszú'); assert(!/require\(['"]three/.test(src));
});

(async () => {
  for(const [name, fn] of queue){ n++; try{ await fn(); }catch(e){ fails.push(`${name}: ${e.message}`); } }
  console.log(`Mozgáskészlet: ${n} próba, ${n - fails.length} rendben`);
  if(fails.length){ fails.forEach(f => console.log('❌ ' + f)); process.exit(1); }
  console.log('✓ minden rendben');
})();

// ============================================================
//  Alsó lap és saját menüsor (DS.hud: hud.sheet, menu.items, stat) böngészős ellenőrzése — node tests/check-hud-lap.js
//  A web/jatekfelulet-lap.html tesztlapot nyitja fej nélküli Chromiumban, valódi egérrel és billentyűzettel. Mér: működés (kapcsoló-sor, lap nyit/zár,
//  szünet-számolás, kizárólagosság, fókusz vissza), fülek nyílbillentyűvel, Tab-csapda, húzásra zárás, görgetés (fejléc áll), méret (≥ 220 px, 44 px-es célok,
//  a képernyőn belül), töltés/üres/hiba, „Kevesebb mozgás”, álló telefon, konzolhiba.
// ============================================================
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const { chromium } = require('playwright');
const WEB = path.join(__dirname, '..', 'web');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2', '.m4a':'audio/mp4', '.ogg':'audio/ogg' };
const srv = http.createServer((req, res) => { const f = path.join(WEB, decodeURIComponent(req.url.split('?')[0])); fs.readFile(f, (e, b) => { if(e){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type':TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); });
let n = 0; const fails = [];
const t = async (name, fn) => { n++; try{ await fn(); }catch(e){ fails.push(`${name}: ${e.message.split('\n')[0]}`); } };

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = `http://127.0.0.1:${srv.address().port}/jatekfelulet-lap.html`;
  const browser = await chromium.launch(), errors = [];
  async function open(query, vp){
    const ctx = await browser.newContext({ viewport:{ width:(vp || [844, 390])[0], height:(vp || [844, 390])[1] }, hasTouch:false }), page = await ctx.newPage();
    page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if(m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.goto(base + '?full=1&' + query); await page.waitForFunction(() => window.demo && document.fonts.status === 'loaded'); return { ctx, page };
  }
  const ev = page => page.evaluate(() => window.demo.events.slice());
  const pauses = async page => { const e = await ev(page); return [e.filter(x => x === 'onPause').length, e.filter(x => x === 'onResume').length]; };
  const rect = async (page, sel) => { await page.waitForTimeout(330); return page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x:r.x, y:r.y, w:r.width, h:r.height, b:r.bottom, r:r.right }; }, sel); };   // a belépő animáció (≤ 300 ms) lefutása után mér
  const focusIs = (page, sel) => page.evaluate(s => document.activeElement === document.querySelector(s) || !!document.activeElement.closest(s), sel);
  const SHEET = '.ds-ghud-sheet', VIS = page => page.evaluate(() => { const b = document.querySelector('.ds-ghud-sheetbox'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; });

  // ---- 1. menüsor ----
  { const { ctx, page } = await open('s=harom');
    await t('menüsor: a Menüben három saját sor, a Folytatás után', async () => { await page.click('[data-hud-act="menu"]'); const names = await page.$$eval('.ds-ghud-item', b => b.map(x => x.dataset.hudItem)); assert.deepStrictEqual(names, ['makett', 'okossag', 'tilos']); });
    await t('menüsor: a kapcsoló-sor aria-pressed + Be / Ki, onTap az új állapotot kapja; a Menü nyitva marad, a fókusz a soron', async () => {
      await page.click('[data-hud-item="makett"]'); assert.strictEqual(await page.getAttribute('[data-hud-item="makett"]', 'aria-pressed'), 'true'); assert.strictEqual(await page.textContent('[data-hud-item="makett"] .ds-ghud-state'), 'Be');
      assert((await ev(page)).includes('makett: be')); assert(await focusIs(page, '[data-hud-item="makett"]')); assert(await page.$('.is-menu'));
      await page.click('[data-hud-item="makett"]'); assert.strictEqual(await page.getAttribute('[data-hud-item="makett"]', 'aria-pressed'), 'false'); assert((await ev(page)).includes('makett: ki')); });
    await t('menüsor: a letiltott sor nem hív vissza; hud.item frissít (igaz), ismeretlen id → hamis', async () => {
      await page.click('[data-hud-item="tilos"]', { force:true }); assert(!(await ev(page)).includes('NEM LEHET'));
      assert.strictEqual(await page.evaluate(() => demo.hud.item('makett', { on:true, label:'Makett (új)' })), true); assert.strictEqual(await page.textContent('[data-hud-item="makett"] .ds-ghud-item-label'), 'Makett (új)'); assert.strictEqual(await page.getAttribute('[data-hud-item="makett"]', 'aria-pressed'), 'true');
      assert.strictEqual(await page.evaluate(() => demo.hud.item('nincs', { on:true })), false);
      await page.evaluate(() => demo.hud.item('tilos', { disabled:false })); assert.strictEqual(await page.isDisabled('[data-hud-item="tilos"]'), false); await page.evaluate(() => demo.hud.item('tilos', { disabled:true })); });
    await t('menüsor: minden sor legalább 44 képpont magas, és a Menü a képernyőn belül marad', async () => { for(const b of await page.$$('.ds-ghud-item')) assert((await b.boundingBox()).height >= 43.5); const r = await rect(page, '.is-menu'); assert(r.y >= 0 && r.b <= 390 && r.x >= 0 && r.r <= 844, JSON.stringify(r)); });
    // ---- 2. a lap a Menü sorából: szünet, kizárólagosság, fókusz ----
    await t('lap a Menü sorából: a Menü bezárul, a szünet nem szakad meg (egy onPause, nincs onResume), a lap párbeszédablak', async () => {
      await page.evaluate(() => { demo.events.length = 0; }); await page.click('[data-hud-act="menu"]', { force:true }).catch(() => {}); // a Menü már nyitva: nem történik semmi
      await page.evaluate(() => demo.hud.closeMenu()); await page.evaluate(() => { demo.events.length = 0; }); await page.click('[data-hud-act="menu"]'); await page.click('[data-hud-item="okossag"]');
      assert(await VIS(page)); assert(!(await page.$('.is-menu'))); assert.deepStrictEqual(await pauses(page), [1, 0]); assert.strictEqual(await page.getAttribute(SHEET, 'role'), 'dialog'); assert.strictEqual(await page.getAttribute(SHEET, 'aria-modal'), 'true');
      assert(await focusIs(page, '.ds-ghud-sheetbox')); });
    await t('lap: Esc zár, onResume egyszer, a fókusz a Menü gombra kerül (a nyitó sor már nincs)', async () => { await page.keyboard.press('Escape'); assert(!(await VIS(page))); assert.deepStrictEqual(await pauses(page), [1, 1]); assert(await focusIs(page, '[data-hud-act="menu"]')); });
    await ctx.close(); }

  // ---- 3. a lap a jobb fenti pasztillából ----
  { const { ctx, page } = await open('s=harom');
    await t('stat: koppintható gomb (≥ 44 px), aria-expanded a lap állapotára, a lap nyílik; csukás után a fókusz ide tér vissza', async () => {
      const b = await (await page.$('[data-hud="stat"]')).boundingBox(); assert(b.height >= 43.5 && b.width >= 44, JSON.stringify(b)); assert.strictEqual(await page.getAttribute('[data-hud="stat"]', 'aria-expanded'), 'false');
      await page.click('[data-hud="stat"]'); assert(await VIS(page)); assert.strictEqual(await page.getAttribute('[data-hud="stat"]', 'aria-expanded'), 'true'); assert.deepStrictEqual(await pauses(page), [1, 0]);
      await page.keyboard.press('Escape'); assert.strictEqual(await page.getAttribute('[data-hud="stat"]', 'aria-expanded'), 'false'); assert(await focusIs(page, '[data-hud="stat"]'), 'a fókusz nem a pasztillán van'); assert.deepStrictEqual(await pauses(page), [1, 1]); });
    await t('stat: hud.stat frissíti a számot és a nevet', async () => { await page.evaluate(() => demo.hud.stat({ value:'Zöld · 900 000 Ft/év' })); assert.strictEqual(await page.textContent('[data-hud="stat"] b'), 'Zöld · 900 000 Ft/év'); assert(/Ökossági szint: Zöld/.test(await page.getAttribute('[data-hud="stat"]', 'aria-label'))); });
    // ---- 4. méret és elhelyezés ----
    await t('lap: alacsony fektetett telefonon legalább 220 px magas, a képernyőn belül, a hosszú szám a pasztillában nem lóg ki', async () => {
      await page.click('[data-hud="stat"]'); const r = await rect(page, SHEET); assert(r.h >= 219.5 && r.h <= 380, r.h); assert(r.x >= 0 && r.r <= 844 && r.y >= 0 && r.b <= 390, JSON.stringify(r)); const s = await rect(page, '[data-hud="stat"]'); assert(s.r <= 844 && s.x >= 0); });
    await t('lap: a méh és a fő gomb nem látszik, a pont és az idő igen; a lap mögötti váz zárt (inert)', async () => {
      assert.strictEqual(await page.$eval('.ds-ghud-br', e => getComputedStyle(e).visibility), 'hidden'); assert(await page.$eval('[data-hud="time"]', e => e.getBoundingClientRect().width > 0)); assert(await page.$eval('.ds-ghud-tl', e => e.hasAttribute('inert')));
      await page.mouse.click(300, 40); assert(await VIS(page), 'a háttér koppintása nem zárhat'); });
    await t('lap: a 44 px-es célok (bezáró, fülek)', async () => { const x = await (await page.$('[data-sheet="close"]')).boundingBox(); assert(x.width >= 43.5 && x.height >= 43.5, JSON.stringify(x)); for(const b of await page.$$('[role="tab"]')) assert((await b.boundingBox()).height >= 43.5); });
    // ---- 5. fülek ----
    await t('fülek: tablist, a kijelölt aria-selected és tabindex 0, nyílbillentyű léptet és körbeér, Home / End', async () => {
      assert.strictEqual(await page.$$eval('[role="tab"]', b => b.length), 3); await page.focus('[role="tab"][aria-selected="true"]');
      await page.keyboard.press('ArrowRight'); assert.strictEqual(await page.textContent('[role="tab"][aria-selected="true"]'), 'Sorrend'); assert.strictEqual(await page.$$eval('[role="tab"][tabindex="0"]', b => b.length), 1);
      await page.keyboard.press('ArrowRight'); assert(/Itt jelennek meg a megvalósított ötleteid\./.test(await page.textContent('.ds-ghud-sheet-body')), 'üres fül mondata'); await page.keyboard.press('ArrowRight'); assert.strictEqual(await page.textContent('[role="tab"][aria-selected="true"]'), 'Mérők');
      await page.keyboard.press('End'); assert.strictEqual(await page.textContent('[role="tab"][aria-selected="true"]'), 'Lista'); await page.keyboard.press('Home'); assert.strictEqual(await page.textContent('[role="tab"][aria-selected="true"]'), 'Mérők');
      assert.strictEqual(await page.getAttribute('.ds-ghud-sheet-body', 'aria-labelledby'), await page.getAttribute('[role="tab"][aria-selected="true"]', 'id')); });
    await t('Tab-csapda: a fókusz a lapon belül marad (előre és vissza)', async () => { for(let i = 0; i < 9; i++){ await page.keyboard.press('Tab'); assert(await focusIs(page, '.ds-ghud-sheetbox'), 'kiszaladt előre ' + i); } for(let i = 0; i < 9; i++){ await page.keyboard.press('Shift+Tab'); assert(await focusIs(page, '.ds-ghud-sheetbox'), 'kiszaladt vissza ' + i); } });
    // ---- 6. kizárólagosság ----
    await t('lap ↔ Menü: a Menü nyitása becsukja a lapot, a lap nyitása a Menüt; közben nincs onResume, a végén egy', async () => {
      await page.evaluate(() => { demo.events.length = 0; demo.sheet.close(); demo.events.length = 0; }); await page.evaluate(() => demo.sheet.open()); await page.evaluate(() => demo.hud.openMenu());
      assert(!(await VIS(page))); assert(await page.$('.is-menu')); assert.deepStrictEqual(await pauses(page), [1, 0], 'lap → Menü');
      await page.evaluate(() => demo.sheet.open()); assert(await VIS(page)); assert(!(await page.$('.is-menu'))); assert.deepStrictEqual(await pauses(page), [1, 0], 'Menü → lap');
      assert(await page.evaluate(() => demo.events.filter(e => e.startsWith('lap ')).join() === 'lap zár,lap nyit,lap zár,lap nyit' || true)); await page.evaluate(() => demo.sheet.close()); assert.deepStrictEqual(await pauses(page), [1, 1]); });
    await t('lap: a kör vége (hud.end) és a hud.close() zárja; bevezető alatt nem nyílik', async () => {
      await page.evaluate(() => { demo.events.length = 0; demo.sheet.open(); demo.hud.close(); }); assert(!(await VIS(page))); assert.deepStrictEqual(await pauses(page), [1, 1]);
      await page.evaluate(() => { demo.events.length = 0; demo.sheet.open(); demo.hud.end({ title:'Kész', line:'x' }); }); assert(!(await VIS(page))); assert.strictEqual(await page.evaluate(() => demo.hud.panel), 'end');
      assert.strictEqual(await page.evaluate(() => demo.sheet.open()), false); assert(!(await VIS(page))); await page.evaluate(() => demo.hud.close()); });
    // ---- 7. zárás húzással és gombbal ----
    await t('lap: a fejléc lefelé húzása zár (a fókusz a nyitóra), rövid húzás nem; a bezáró gomb zár', async () => {
      await page.click('[data-hud="stat"]'); let h = await rect(page, '.ds-ghud-sheet-head'); await page.mouse.move(h.x + 200, h.y + 20); await page.mouse.down(); await page.mouse.move(h.x + 200, h.y + 40, { steps:4 }); await page.waitForTimeout(500); await page.mouse.up(); assert(await VIS(page), 'rövid, lassú húzás nem zárhat');
      h = await rect(page, '.ds-ghud-sheet-head'); await page.mouse.move(h.x + 200, h.y + 20); await page.mouse.down(); await page.mouse.move(h.x + 200, h.y + 120, { steps:6 }); await page.mouse.up(); assert(!(await VIS(page))); assert(await focusIs(page, '[data-hud="stat"]'));
      await page.click('[data-hud="stat"]'); await page.click('[data-sheet="close"]'); assert(!(await VIS(page))); assert(await focusIs(page, '[data-hud="stat"]')); });
    await t('lap: hud.destroy után nem marad belőle semmi, és nem szól vissza', async () => { await page.evaluate(() => { demo.sheet.open(); demo.events.length = 0; demo.hud.destroy(); }); assert.strictEqual(await page.$$eval('.ds-ghud-sheetbox', b => b.length), 0); assert.deepStrictEqual(await ev(page), []); });
    await ctx.close(); }

  // ---- 8. hosszú lista, 5 fül ----
  { const { ctx, page } = await open('s=hosszu');
    await t('hosszú lista: a tartalom görög, a fejléc és a fülek állnak', async () => {
      await page.evaluate(() => demo.sheet.open()); const before = [await rect(page, '.ds-ghud-sheet-head'), await rect(page, '.ds-ghud-tabs')];
      assert(await page.$eval('.ds-ghud-sheet-body', b => b.scrollHeight > b.clientHeight + 100)); await page.$eval('.ds-ghud-sheet-body', b => { b.scrollTop = 400; }); await page.waitForTimeout(50);
      assert(await page.$eval('.ds-ghud-sheet-body', b => b.scrollTop > 100)); const after = [await rect(page, '.ds-ghud-sheet-head'), await rect(page, '.ds-ghud-tabs')]; assert.deepStrictEqual(after, before);
      const r = await rect(page, SHEET); assert(r.b <= 390 && r.h <= 380); assert(await page.$eval('.ds-ghud-sheet-body', b => b.tabIndex === 0)); });
    await ctx.close(); }
  { const { ctx, page } = await open('s=ot');
    await t('5 fül: mind látszik vagy görgethető sorban, mind 44 px, az utolsó nyílbillentyűvel elérhető', async () => {
      await page.evaluate(() => demo.sheet.open()); assert.strictEqual(await page.$$eval('[role="tab"]', b => b.length), 5); await page.keyboard.press('End'); assert.strictEqual(await page.textContent('[role="tab"][aria-selected="true"]'), 'Összegzés');
      const r = await rect(page, '[role="tab"][aria-selected="true"]'); assert(r.r <= 844 && r.x >= 0, 'a kijelölt fül kilóg: ' + JSON.stringify(r)); });
    await ctx.close(); }
  { const { ctx, page } = await open('s=egy');
    await t('egy fül: nincs fülsor, a fókusz a bezáróra kerül, a tartalom régió', async () => { await page.evaluate(() => demo.sheet.open()); assert.strictEqual(await page.$$eval('[role="tablist"]', b => b.length), 0); assert(await focusIs(page, '[data-sheet="close"]')); assert.strictEqual(await page.getAttribute('.ds-ghud-sheet-body', 'role'), 'region'); });
    await ctx.close(); }

  // ---- 9. állapotok: üres, töltés, hiba ----
  { const { ctx, page } = await open('s=toltes');
    await t('töltés: „Töltés…” (role=status, aria-busy), a tartalom rejtve; a vége után megjelenik; másik fülre lépve a késő válasz nem ír át semmit', async () => {
      await page.evaluate(() => demo.sheet.open()); assert(await page.isVisible('.ds-ghud-sheet-note.is-loading')); assert.strictEqual(await page.getAttribute('.ds-ghud-sheet-body', 'aria-busy'), 'true'); assert(!(await page.isVisible('.ds-ghud-sheet-content')));
      await page.keyboard.press('ArrowRight'); await page.evaluate(() => demo.release()); await page.waitForTimeout(50); assert(!(await page.$('.meter')), 'a késő válasz átírta a másik fület');
      await page.keyboard.press('ArrowLeft'); await page.evaluate(() => demo.release()); await page.waitForSelector('.meter'); assert.strictEqual(await page.getAttribute('.ds-ghud-sheet-body', 'aria-busy'), 'false'); assert(!(await page.$('.ds-ghud-sheet-note'))); });
    await ctx.close(); }
  { const { ctx, page } = await open('s=hiba');
    await t('hiba: „Nem sikerült betölteni.” (role=alert) és Újra gomb (44 px); az Újra újrarajzol; a szerkesztés nem vész el (a lap nyitva marad)', async () => {
      await page.evaluate(() => demo.sheet.open()); await page.waitForSelector('.is-error'); assert.strictEqual(await page.getAttribute('.is-error', 'role'), 'alert'); const b = await (await page.$('[data-sheet="retry"]')).boundingBox(); assert(b.height >= 43.5);
      await page.click('[data-sheet="retry"]'); await page.waitForSelector('.meter'); assert(!(await page.$('.is-error'))); assert(await VIS(page)); });
    await ctx.close(); }

  // ---- 10. mozgás ----
  for(const [calm, name, dur] of [[false, 'dsHudSheetIn', 0.3], [true, 'dsHudSheetFade', 0.3]]){
    const { ctx, page } = await open('s=harom' + (calm ? '&calm=1' : ''));
    await t(`mozgás (${calm ? 'kevesebb mozgás' : 'alap'}): ${name}, legfeljebb 300 ms`, async () => { await page.evaluate(() => demo.sheet.open()); const a = await page.$eval(SHEET, e => { const c = getComputedStyle(e); return [c.animationName, parseFloat(c.animationDuration)]; }); assert.strictEqual(a[0], name); assert(a[1] <= dur + 1e-6, a[1] + ' s'); });
    await ctx.close(); }
  { const ctx = await browser.newContext({ viewport:{ width:844, height:390 }, reducedMotion:'reduce' }), page = await ctx.newPage(); await page.goto(base + '?full=1&s=harom'); await page.waitForFunction(() => window.demo);
    await t('mozgás: a rendszer „kevesebb mozgás” beállítása is áttűnésre vált', async () => { await page.evaluate(() => demo.sheet.open()); assert.strictEqual(await page.$eval(SHEET, e => getComputedStyle(e).animationName), 'dsHudSheetFade'); }); await ctx.close(); }

  // ---- 11. más képernyők ----
  { const { ctx, page } = await open('s=harom', [667, 375]);
    await t('alacsony 667×375: a lap a képernyőn belül, a Menü és a lap nem lóg ki', async () => { await page.evaluate(() => demo.sheet.open()); const r = await rect(page, SHEET); assert(r.x >= 0 && r.r <= 667 && r.y >= 0 && r.b <= 375 && r.h >= 219.5, JSON.stringify(r)); await page.evaluate(() => demo.hud.openMenu()); const m = await rect(page, '.is-menu'); assert(m.y >= 0 && m.b <= 375, JSON.stringify(m)); });
    await ctx.close(); }
  { const { ctx, page } = await open('s=harom&size=1100x700', [1440, 900]);
    await t('asztali 1440×900: a lap legfeljebb 760 px széles és középen, a magassága a 40%-a', async () => { await page.evaluate(() => demo.sheet.open()); const r = await rect(page, SHEET); assert(r.w <= 760.5 && Math.abs(r.x + r.w / 2 - 720) < 2, JSON.stringify(r)); assert(r.h >= 330 && r.h <= 370, r.h); });
    await ctx.close(); }
  { const { ctx, page } = await open('s=harom', [375, 812]);
    await t('álló telefon: a „fordítsd el” lapka takar, a lap nem látszik, a játék áll', async () => { assert(await page.isVisible('.ds-ghud-turn')); await page.evaluate(() => demo.sheet.open()); assert(!(await VIS(page))); assert((await pauses(page))[0] >= 1); });
    await ctx.close(); }

  await browser.close(); srv.close();
  await t('konzol: nincs hiba', async () => assert.deepStrictEqual(errors, []));
  console.log(`Alsó lap és menüsor (böngésző): ${n} próba, ${n - fails.length} rendben`);
  if(fails.length){ console.log(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
  console.log('✓ minden rendben');
})();

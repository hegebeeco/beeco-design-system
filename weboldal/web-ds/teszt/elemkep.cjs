// Elemkép: a web DS minden eleméről egy kép a tesztcím első élő példányáról (asztali nézet, 1440 px; a csak telefonon
// látható elemnél, `kep.nezet: "mobil"`, 390 px).
// A kereső az elemek.json `kep.valaszto` mezője; az oldalakat a leltar/hasznalat.json adja (előbb a főoldal és a gyűjtőoldalak,
// az angol /en a végén, hogy a közös elem a közös formájában látsszon). Egy oldalt egyszer tölt be, és minden még hiányzó elemet
// ott keres. A PNG-ből WebP-t az epit.py --elemkepek készít (a `kep.takar` elemeket pixelezve, mert a repó nyilvános).
// Használat: node weboldal/web-ds/teszt/elemkep.cjs [--alap URL] [--ki mappa] [--csak id1,id2]
const pw = require(process.env.PLAYWRIGHT_UT || 'playwright');
const fs = require('fs'), path = require('path');
const arg = process.argv.slice(2);
const kivesz = k => { const i = arg.indexOf(k); return i >= 0 ? arg.splice(i, 2)[1] : null; };
const ALAP = kivesz('--alap') || 'https://beeco-weboldal.webflow.io';
const KI = kivesz('--ki') || 'elemkep'; fs.mkdirSync(KI, { recursive: true });
const csak = (kivesz('--csak') || '').split(',').filter(Boolean);
const elemek = JSON.parse(fs.readFileSync(path.join(__dirname, '../ds/elemek.json'), 'utf8')).elemek
  .filter(e => e.kep && e.kep.valaszto && (!csak.length || csak.includes(e.id)));
const ELOL = ['/', '/cegeknek', '/rolunk/csapatunk', '/rolunk/rolunk', '/beecopedia'];
const oldalak = JSON.parse(fs.readFileSync(path.join(__dirname, '../leltar/hasznalat.json'), 'utf8')).oldalak
  .sort((a, b) => (ELOL.includes(b) - ELOL.includes(a)) || ((a === '/en') - (b === '/en')) || (a.split('/').length - b.split('/').length) || a.localeCompare(b));
const PAD = 16, MAXH = 900;

(async () => {
  const b = await pw.chromium.launch(); const kesz = {}; const index = [];
  const ctxs = {};
  for (const [nezet, v] of [['asztal', { width: 1440, height: 900 }], ['mobil', { width: 390, height: 844 }]]) {
    ctxs[nezet] = await b.newContext({ viewport: v, deviceScaleFactor: nezet === 'mobil' ? 2 : 1, isMobile: nezet === 'mobil', hasTouch: nezet === 'mobil', reducedMotion: 'reduce' });
    await ctxs[nezet].route(/sender|universal\.js|stripe|clarity|googletagmanager|cookieyes/, r => r.abort());
  }
  for (const [ut, nezet] of ['asztal', 'mobil'].flatMap(n => oldalak.map(u => [u, n]))) {
    const hatra = elemek.filter(e => !kesz[e.id] && (e.kep.nezet || 'asztal') === nezet); if (!hatra.length) continue;
    const p = await ctxs[nezet].newPage();
    try {
      await p.goto(ALAP + ut, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(600);
      for (const e of hatra) {
        const h = await p.evaluateHandle(sel => [...document.querySelectorAll(sel)].find(x => { const r = x.getBoundingClientRect(); const s = getComputedStyle(x);
          return r.width >= 16 && r.height >= 8 && s.visibility !== 'hidden' && s.display !== 'none'; }) || null, e.kep.valaszto).catch(() => null);
        const el = h && h.asElement(); if (!el) continue;
        // the sticky menu would cover the element; it stays visible only for its own picture
        await p.evaluate(on => { let st = document.getElementById('elemkep-menu'); if (!st) { st = document.createElement('style'); st.id = 'elemkep-menu';
          st.textContent = '.menu{visibility:hidden!important}'; document.head.append(st); } st.disabled = on; }, e.id === 'navbar');
        await el.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(1600);  // Webflow belépő animációk
        // an element that fits the window is shot from the window (fixed or revealed footers sit where they are seen);
        // a taller one from the full page, at most MAXH high
        const r = await el.evaluate(x => { const r = x.getBoundingClientRect(); return { vx: r.left, vy: r.top, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height,
          vw: innerWidth, vh: innerHeight, dw: document.documentElement.scrollWidth, dh: document.documentElement.scrollHeight }; });
        const fits = r.h + 2 * PAD <= r.vh && r.vy >= 0;
        const [x0, y0, W, H] = fits ? [r.vx, r.vy, r.vw, r.vh] : [r.x, r.y, r.dw, r.dh];
        const clip = { x: Math.max(0, x0 - PAD), y: Math.max(0, y0 - PAD) };
        clip.width = Math.min(W, x0 + r.w + PAD) - clip.x; clip.height = Math.min(MAXH, Math.min(H, y0 + r.h + PAD) - clip.y);
        const fajl = `elem-${e.id}.png`;
        await p.screenshot({ path: path.join(KI, fajl), clip, fullPage: !fits });
        kesz[e.id] = 1; index.push({ id: e.id, ut, nezet, valaszto: e.kep.valaszto, w: Math.round(r.w), h: Math.round(r.h), fajl });
      }
    } catch (err) { console.log(`${ut}: ${err.message.slice(0, 80)}`); }
    await p.close(); console.log(`${nezet} ${ut}: ${Object.keys(kesz).length}/${elemek.length}`);
  }
  await b.close();
  fs.writeFileSync(path.join(KI, 'elemek.json'), JSON.stringify(index, null, 1));
  const hiany = elemek.filter(e => !kesz[e.id]).map(e => e.id);
  console.log(`kész: ${index.length}, nem található: ${hiany.join(', ') || 'semmi'}`);
  process.exit(hiany.length ? 1 : 0);
})();

// Készletkép: a saját előtagú kampány- és oldalkészletek (cs-, ov-, /en) szakaszairól egy-egy asztali kép a tesztcímről,
// az egyszerűsítési terv (ds/egyszerusites.json, `kep` mező) összevetéséhez. A szakasz a body alatti legkülső, legalább
// 1000 × 150 px-es blokk; a menü és a lábléc kimarad. Kimenet: <ki>/<kulcs>-NN.png + kitkep.json; a WebP-t az
// epit.py --kitkepek készíti (a `takar` részeket pixelezve, mert a repó nyilvános).
// Használat: node weboldal/web-ds/teszt/kitkep.cjs [--alap URL] [--ki mappa]
const pw = require(process.env.PLAYWRIGHT_UT || 'playwright');
const fs = require('fs'), path = require('path');
const arg = process.argv.slice(2);
const take = k => { const i = arg.indexOf(k); return i >= 0 ? arg.splice(i, 2)[1] : null; };
const BASE = take('--alap') || 'https://beeco-weboldal.webflow.io';
const OUT = take('--ki') || 'kitkep'; fs.mkdirSync(OUT, { recursive: true });
const KITS = [['cs', '/kampanyok/csicsergosz'], ['ov', '/kampanyok/onkentes-vizadas'], ['en', '/en']];

(async () => {
  const b = await pw.chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await ctx.route(/sender|universal\.js|stripe|clarity|googletagmanager|cookieyes/, r => r.abort());
  const index = [];
  for (const [key, url] of KITS) {
    const p = await ctx.newPage();
    await p.goto(BASE + url, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(800);
    await p.addStyleTag({ content: '.menu{visibility:hidden!important}' });
    // the kit pages reveal their blocks on scroll (IntersectionObserver): walk the page once so every block is shown
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
    await p.waitForTimeout(1200);
    const secs = await p.evaluate(() => {
      const res = [];
      const wide = x => { const q = x.getBoundingClientRect(); return q.width >= 1000 && q.height >= 150; };
      const walk = (el, depth) => {
        for (const c of el.children) {
          if (!wide(c)) continue;
          const r = c.getBoundingClientRect();
          if ([...c.children].filter(wide).length > 1 && depth < 6) walk(c, depth + 1);
          else res.push({ cls: String(c.className).slice(0, 90), tag: c.tagName, y: Math.round(r.top + scrollY), h: Math.round(r.height),
            txt: (c.innerText || '').replace(/\s+/g, ' ').slice(0, 90) });
        }
      };
      walk(document.body, 0);
      return res.filter(x => !/menu|lablec/.test(x.cls) && x.tag !== 'FOOTER');
    });
    let i = 0;
    for (const s of secs) {
      i++; const file = `${key}-${String(i).padStart(2, '0')}.png`;
      await p.screenshot({ path: path.join(OUT, file), fullPage: true, clip: { x: 0, y: s.y, width: 1440, height: Math.min(s.h, 1400) } });
      index.push({ id: file.slice(0, -4), ut: url, ...s, fajl: file });
    }
    console.log(`${url}: ${i} szakasz`);
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'kitkep.json'), JSON.stringify(index, null, 1));
  await b.close();
})();

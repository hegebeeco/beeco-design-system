// Szekciókép: egy oldal minden szekciójáról kép asztali (1440), tablet (768) és telefonos (390) nézetben, a tesztcímről.
// A web DS „szekciók három nézetben” anyaga ebből készül (weboldal/web-ds/ds/kepek/), és közben gépi jelzőket is ad:
// belső túlnyúlás (scrollWidth > clientWidth, a rejtett díszeknél is jelez) és törött kép szekciónként.
// A sorrend a DOM-é; a látható sorrendet a `top` mező adja (CSS order is átrendezhet).
// Használat: node weboldal/web-ds/teszt/szekciokep.cjs <kulcs>=<útvonal> [...] [--alap URL] [--ki mappa] [--nezet asztal,tablet,mobil]
//   pl. node weboldal/web-ds/teszt/szekciokep.cjs fooldal=/ cegeknek=/szolgaltatas/cegeknek-draft --ki /tmp/kepek
// Kimenet: <ki>/<kulcs>-<nn>-<szekció>-<nézet>.png és <ki>/szekciok.json (kulcs, sorrend, azonosító, osztály, méret, jelzők).
// A PNG-ből WebP-t a hívó készít (cwebp), hogy a repóba kis fájl kerüljön.
const pw = require(process.env.PLAYWRIGHT_UT || 'playwright');
const fs = require('fs'), path = require('path');
const arg = process.argv.slice(2);
const kivesz = k => { const i = arg.indexOf(k); return i >= 0 ? arg.splice(i, 2)[1] : null; };
const ALAP = kivesz('--alap') || 'https://beeco-weboldal.webflow.io';
const KI = kivesz('--ki') || 'szekciokep'; fs.mkdirSync(KI, { recursive: true });
const NEZETEK = { asztal: { width: 1440, height: 900, mob: false }, tablet: { width: 768, height: 1024, mob: true }, mobil: { width: 390, height: 844, mob: true } };
const kert = (kivesz('--nezet') || 'asztal,tablet,mobil').split(',');
// Szekciónak az számít, ami a DS szerint szekció: ds-szekcio, fo-szk, fo-hero, fo-bansav, illetve a fő tartalom közvetlen <section> gyerekei.
const VALASZTO = '.ds-szekcio, .fo-szk, .fo-hero, .fo-bansav, main > section, .fo > section';
const ISMERT = [/window\.Stripe is not a function/];

(async () => {
  const b = await pw.chromium.launch(); const index = []; let hibak = 0;
  for (const par of arg) {
    const [kulcs, ut] = par.includes('=') ? par.split('=') : [par.replace(/\W+/g, '_') || 'fooldal', par];
    for (const nezet of kert) {
      const v = NEZETEK[nezet]; if (!v) throw new Error('Ismeretlen nézet: ' + nezet);
      const ctx = await b.newContext({ viewport: { width: v.width, height: v.height }, isMobile: v.mob, hasTouch: v.mob, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      await ctx.route(/sender|universal\.js|stripe|clarity|googletagmanager|cookieyes/, r => r.abort());
      const p = await ctx.newPage(); const jsHiba = []; p.on('pageerror', e => jsHiba.push(e.message));
      await p.goto(ALAP + ut + (ut.includes('?') ? '&' : '?') + 't=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
      await p.waitForTimeout(1500);
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } scrollTo(0, 0); });
      await p.waitForTimeout(1000);
      const szekciok = await p.$$(VALASZTO);
      const latott = new Set(); let n = 0;
      for (const sz of szekciok) {
        const adat = await sz.evaluate(e => {
          const r = e.getBoundingClientRect();
          const belso = e.parentElement && e.parentElement.closest('.ds-szekcio, .fo-szk, .fo-hero, .fo-bansav');
          return { top: Math.round(r.top + scrollY), hatter: getComputedStyle(e).backgroundColor, id: e.id || '', osztaly: (e.getAttribute('class') || '').trim(), w: Math.round(r.width), h: Math.round(r.height), belso: !!belso,
            kilog: Math.max(0, Math.round(e.scrollWidth - e.clientWidth)),
            torott: [...e.querySelectorAll('img')].filter(k => k.complete && k.naturalWidth === 0).length };
        });
        if (adat.belso || adat.h < 40 || adat.w < 100) continue;  // beágyazott vagy rejtett elem
        const nev = (adat.id || adat.osztaly.split(/\s+/).find(c => /^(fo-|ds-)/.test(c)) || 'szekcio').replace(/[^\w-]+/g, '_');
        const kulcsN = nev + '|' + adat.osztaly; if (latott.has(kulcsN + n)) continue; latott.add(kulcsN + n);
        n++;
        const fajl = `${kulcs}-${String(n).padStart(2, '0')}-${nev}-${nezet}.png`;
        // A fejléc (beeco.hu: .menu, görgetésre fixed lesz) és minden ragadós elem csak a nyitón látszódjon.
        await p.evaluate(elso => {
          for (const el of document.querySelectorAll('body *')) if (/^(fixed|sticky)$/.test(getComputedStyle(el).position)) el.dataset.szkRejt = '';
          let st = document.getElementById('szk-rejt'); if (!st) { st = document.createElement('style'); st.id = 'szk-rejt'; document.head.append(st); }
          st.textContent = elso ? '' : '.menu, .w-nav, [class*=navbar], [role=banner], [data-szk-rejt] { opacity: 0 !important; }';
        }, n === 1);
        await sz.screenshot({ path: path.join(KI, fajl) }).catch(e => { adat.hiba = e.message.slice(0, 80); });
        if (adat.kilog || adat.torott) hibak++;
        index.push({ oldal: kulcs, ut, nezet, sorrend: n, nev, ...adat, fajl });
      }
      const uj = jsHiba.filter(h => !ISMERT.some(r => r.test(h)));
      const lap = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (lap > 0 || uj.length) hibak++;
      console.log(`${kulcs} ${nezet}: ${n} szekció · lap-kilógás ${lap}px · JS-hiba ${uj.length}${uj.length ? ' ' + uj.join(' | ').slice(0, 160) : ''}`);
      await ctx.close();
    }
  }
  fs.writeFileSync(path.join(KI, 'szekciok.json'), JSON.stringify(index, null, 1) + '\n');
  await b.close(); process.exit(hibak ? 1 : 0);
})();

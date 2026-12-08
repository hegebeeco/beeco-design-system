// Osztályhasználat: a tesztcím minden közzétett oldalán összegyűjti a család-osztályokat (ds-, fo-, fs-, cs-, ov-, af-, bc-),
// hány példányban élnek, melyik oldalon, és mi a gazdájuk (a legközelebbi ős család-osztálya). Ebből ellenőrzi az
// epit.py --check, hogy a weboldal minden DS-osztálya egy DS-elemhez vagy -szekcióhoz tartozik (ds/osztalyterkep.json).
// Oldalak: a leltar/oldalak.json nem-draft, nem-archivált statikus oldalai (rendszeroldalak nélkül) + gyűjteményenként
// két tétel a sitemapből (az első és a középső), mert a sablon csak tétellel jelenik meg.
// Használat: node weboldal/web-ds/teszt/osztalyhasznalat.cjs [--alap URL] [--ki weboldal/web-ds/leltar/hasznalat.json]
const pw = require(process.env.PLAYWRIGHT_UT || 'playwright');
const fs = require('fs'), path = require('path');
const arg = process.argv.slice(2);
const kivesz = k => { const i = arg.indexOf(k); return i >= 0 ? arg.splice(i, 2)[1] : null; };
const ALAP = kivesz('--alap') || 'https://beeco-weboldal.webflow.io';
const KI = kivesz('--ki') || path.join(__dirname, '../leltar/hasznalat.json');
const RENDSZER = new Set(['/user-account', '/access-denied', '/update-password', '/reset-password', '/sign-up', '/log-in', '/401', '/404', '/order-confirmation', '/paypal-checkout', '/checkout', '/search']);
const CSALAD = /^(ds|fo|fs|cs|ov|af|bc)-/;

async function oldalak() {
  const lista = JSON.parse(fs.readFileSync(path.join(__dirname, '../leltar/oldalak.json'), 'utf8')).oldalak;
  const el = lista.filter(p => !p.draft && !p.archived);
  const stat = el.filter(p => !p.cmsTemplate && !RENDSZER.has(p.path)).map(p => p.path);
  const xml = await (await fetch(ALAP + '/sitemap.xml')).text();
  const ut = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/^https?:\/\/[^/]+/, '') || '/');
  const cms = [], uresSablon = [];
  for (const t of el.filter(p => p.cmsTemplate).map(p => p.path)) {
    const tetel = ut.filter(u => u.startsWith(t + '/') && u.split('/').length === t.split('/').length + 1);
    if (!tetel.length) { uresSablon.push(t); continue; }
    cms.push(tetel[0]); if (tetel.length > 2) cms.push(tetel[Math.floor(tetel.length / 2)]);
  }
  return { urls: [...new Set([...stat, ...cms])], uresSablon };
}

(async () => {
  const { urls, uresSablon } = await oldalak();
  const b = await pw.chromium.launch(); const osztaly = {}; const hibak = []; let n = 0;
  async function egy(ut) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.route(/sender|universal\.js|stripe|clarity|googletagmanager|cookieyes/, r => r.abort());
    const p = await ctx.newPage();
    try {
      await p.goto(ALAP + ut, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(800);
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } });
      const sorok = await p.evaluate(src => {
        const RE = new RegExp(src); const fam = e => [...e.classList].filter(c => RE.test(c));
        const gazda = e => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const f = fam(a); if (f.length) return f[0]; } return '-'; };
        const ki = [];
        for (const e of document.querySelectorAll('body *')) { const f = fam(e); if (f.length) ki.push([f, gazda(e)]); }
        return ki;
      }, CSALAD.source);
      for (const [f, g] of sorok) f.forEach((c, i) => {
        const r = osztaly[c] || (osztaly[c] = { db: 0, oldalak: new Set(), gazda: {} });
        r.db++; r.oldalak.add(ut);
        const gz = i === 0 ? g : f[0];  // módosító osztály (combo 2.+ tagja): az elem fő osztályához tartozik
        r.gazda[gz] = (r.gazda[gz] || 0) + 1;
      });
    } catch (err) { hibak.push(ut + ': ' + err.message.slice(0, 80)); }
    await ctx.close(); console.log(`${++n}/${urls.length} ${ut}`);
  }
  const sor = [...urls]; await Promise.all([1, 2, 3, 4].map(async () => { while (sor.length) await egy(sor.shift()); }));
  await b.close();
  const ki = {
    _leiras: 'Generált (weboldal/web-ds/teszt/osztalyhasznalat.cjs): a tesztcím közzétett oldalain élő család-osztályok, példányszám, oldalak, gazda (legközelebbi ős család-osztálya; módosítónál a fő osztály).',
    datum: new Date().toISOString().slice(0, 10), alap: ALAP, oldalak: urls.sort(), uresSablon, hibak,
    osztalyok: Object.fromEntries(Object.keys(osztaly).sort().map(c => [c, { db: osztaly[c].db, oldalak: [...osztaly[c].oldalak].sort(), gazda: osztaly[c].gazda }])),
  };
  fs.writeFileSync(KI, JSON.stringify(ki, null, 1) + '\n');
  console.log(`${KI}: ${Object.keys(osztaly).length} osztály, ${urls.length} oldal, hiba: ${hibak.length}`);
  process.exit(hibak.length ? 1 : 0);
})();

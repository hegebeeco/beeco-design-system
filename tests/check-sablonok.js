#!/usr/bin/env node
// ============================================================
//  Őr: a social- és irodai sablonok (brandbook/sablonok) és a sablon-építő (tools/sablon.js).
//    1. szerkezet: minden szerkeszthető szövegnek van mezőneve, lapon belül egyedi; a sablonok.json fájljai megvannak;
//    2. minden sablon a saját mintájával zöld (kilógás, platform-sávok, betűméret, kontraszt, katalógus-képek);
//    3. a példák (brandbook/sablonok/peldak) kész anyagként zöldek, a PNG pontosan a kimeneti méret, a PDF egy oldal;
//    4. önteszt: az ellenőrző tényleg megfogja a hibát (túl hosszú cím, túl hosszú szó, platform-sáv, tiltott méh,
//       mintaszöveg, ismeretlen mező, üres fotóhely, gyenge kontraszt, 12 px alatti betű).
//  Böngésző kell (Playwright Chromium) – a CI a komponens-jobban futtatja.
// ============================================================
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const M = require('../tools/sablon/motor');
const { epit } = require('../tools/sablon');

const hibak = [];
const hiba = m => hibak.push(m);
let db = 0;

// ---- 1. szerkezet (böngésző nélkül) ----
for (const s of M.sablonok()) {
  const f = path.join(M.SRC, s.file);
  if (!fs.existsSync(f)) { hiba(`${s.id}: hiányzó fájl: ${s.file}`); continue; }
}
for (const f of fs.readdirSync(M.SRC).filter(f => f.endsWith('.html'))) {
  const t = fs.readFileSync(path.join(M.SRC, f), 'utf8');
  const szerk = (t.match(/<[^>]*\bdata-szerk\b[^>]*>/g) || []);
  for (const e of szerk) if (!/data-mezo="[a-z0-9-]+"/.test(e)) hiba(`${f}: szerkeszthető szöveg mezőnév (data-mezo) nélkül: ${e.slice(0, 80)}`);
  for (const lap of t.split('class="sb-hely"').slice(1)) {
    const nevek = [...lap.matchAll(/data-mezo(?:-kep|-foto)?="([^"]+)"/g)].map(m => m[1]);
    const dupla = nevek.filter((n, i) => nevek.indexOf(n) !== i);
    if (dupla.length) hiba(`${f}: egy lapon kétszer szereplő mezőnév: ${[...new Set(dupla)].join(', ')}`);
  }
}
const PELDAK = path.join(M.SRC, 'peldak');
const peldak = fs.readdirSync(PELDAK).filter(f => f.endsWith('.json')).flatMap(f => [].concat(JSON.parse(fs.readFileSync(path.join(PELDAK, f), 'utf8'))).map(t => ({ f, t })));
if (!peldak.length) hiba('peldak: nincs egy példa-tartalom sem');
for (const { f, t } of peldak) { try { M.sablon(t.sablon); } catch (e) { hiba(`peldak/${f}: ${e.message}`); } }

// ---- 2–4. böngészővel ----
const ONTESZT = [
  { mit: 'túl hosszú cím', vart: /kilóg|levágódik|rácsúszik/, t: { sablon: 'poszt-1x1', mezok: { felcim: 'Mai lépés', cim: 'Kulacs a táskában, a hűtőben, a kocsiban, a munkahelyen és mindenhol máshol is, ahol csak jársz', szoveg: 'Rövid szöveg.', cta: 'Beezz!' } } },
  { mit: 'túl hosszú szó', vart: /levágódik/, t: { sablon: 'poszt-1x1', mezok: { felcim: 'Mai lépés', cim: 'Megszentségteleníthetetlenségeskedéseitekért', szoveg: 'Rövid.', cta: 'Beezz!' } } },
  { mit: 'platform-sáv a storyban', vart: /platform sávjába|kilóg/, t: { sablon: 'story', mezok: { felcim: '1 perc', cim: 'Ma: kapcsold le a villanyt', lepes: 'Ez egy nagyon hosszú lépés leírása, ami több sorban folytatódik, hogy a lábléc lecsússzon a platform alsó sávjába, ahol a gombok ülnek, és ahol semmi fontosnak nem szabad lennie.', miert: 'Mert így kevesebb áramot fogyasztasz, és a számla is kisebb lesz a hónap végén, ami mindenkinek jó.', cta: 'Beezz!' } } },
  { mit: 'tiltott méh', vart: /tiltott kép/, t: { sablon: 'poszt-1x1', meh: 'bee-angry', mezok: { felcim: 'Mai lépés', cim: 'Kulacs', szoveg: 'Rövid.', cta: 'Beezz!' } } },
  { mit: 'mintaszöveg', vart: /mintaszöveg maradt/, t: { sablon: 'poszt-1x1', mezok: { felcim: 'Mai lépés', cim: 'Kulacs', szoveg: 'Minta szöveg', cta: 'Beezz!' } } },
  { mit: 'ismeretlen mező', vart: /ismeretlen szövegmező/, t: { sablon: 'poszt-1x1', mezok: { felcim: 'Mai lépés', cim: 'Kulacs', szoveg: 'Rövid.', cta: 'Beezz!', alcim: 'nincs ilyen' } } },
  { mit: 'üres fotóhely', vart: /üres hely maradt/, t: { sablon: 'poszt-4x5', mezok: { felcim: 'Tudtad?', cim: 'Egy kép', szoveg: 'Egy mondat.', cta: 'Nézd meg az appban' } } },
];
const STILUS_ONTESZT = [
  { mit: 'gyenge kontraszt', vart: /kontraszt/, sablon: 'poszt-1x1', css: '[data-mezo="szoveg"]{color:var(--bc-cream)!important}' },
  { mit: '12 px alatti betű', vart: /12 px alatt/, sablon: 'poszt-1x1', css: '[data-mezo="szoveg"]{font-size:10px!important}' },
];

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { console.error('✗ check-sablonok: nincs Playwright (npm ci)'); process.exit(1); }
  const browser = await chromium.launch();
  const munka = M.munkamappa();
  const ki = fs.mkdtempSync(path.join(os.tmpdir(), 'beeco-sablon-ki-'));
  try {
    // 2. minden sablon a saját mintájával
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    for (const s of M.sablonok()) {
      const { page, betoltesHibak } = await M.megnyit(ctx, munka, s);
      for (const b of betoltesHibak) hiba(`${s.id}: ${b}`);
      const { lelet } = await M.ellenoriz(page, 'sablon');
      for (const l of lelet.filter(l => l.szint === 'hiba')) hiba(`${s.id} (minta): ${l.mezo}: ${l.uzenet}`);
      await page.close(); db++;
    }
    // 4/b. stílus-önteszt (kontraszt, betűméret)
    for (const o of STILUS_ONTESZT) {
      const { page } = await M.megnyit(ctx, munka, M.sablon(o.sablon));
      await page.addStyleTag({ content: o.css });
      const { lelet } = await M.ellenoriz(page, 'sablon');
      if (!lelet.some(l => l.szint === 'hiba' && o.vart.test(l.uzenet))) hiba(`önteszt – ${o.mit}: az ellenőrző nem jelzett hibát`);
      await page.close(); db++;
    }
    await ctx.close();
    // 3. példák kész anyagként
    for (const { f, t } of peldak) {
      const r = await epit(browser, munka, t, PELDAK, ki);
      for (const l of r.lelet.filter(l => l.szint === 'hiba')) hiba(`peldak/${f} (${t.sablon}): ${l.mezo}: ${l.uzenet}`);
      if (r.s.fajta === 'png') {
        const m = M.pngMeret(r.cel);
        if (m.w !== Math.round(r.s.w) || m.h !== Math.round(r.s.h)) hiba(`peldak/${f}: a PNG ${m.w}×${m.h}, a kimeneti méret ${r.s.w}×${r.s.h}`);
      } else {
        const b = fs.readFileSync(r.cel);
        const oldal = (b.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        if (oldal !== 1) hiba(`peldak/${f}: a PDF ${oldal} oldalas (1 kell)`);
      }
      db++;
    }
    // 4/a. tartalom-önteszt
    for (const o of ONTESZT) {
      const r = await epit(browser, munka, o.t, PELDAK, ki);
      if (!r.rossz || !r.lelet.some(l => l.szint === 'hiba' && o.vart.test(l.uzenet))) hiba(`önteszt – ${o.mit}: az ellenőrző nem jelzett hibát (${r.lelet.map(l => l.uzenet).join('; ') || 'nincs lelet'})`);
      db++;
    }
  } finally {
    munka.torol(); fs.rmSync(ki, { recursive: true, force: true }); await browser.close();
  }
  if (hibak.length) { console.error(`✗ check-sablonok: ${hibak.length} hiba\n  ` + hibak.join('\n  ')); process.exit(1); }
  console.log(`✓ check-sablonok: ${M.sablonok().length} sablon, ${peldak.length} példa, ${ONTESZT.length + STILUS_ONTESZT.length} önteszt (${db} futás) – zöld`);
})().catch(e => { console.error('✗ check-sablonok: ' + (e.stack || e.message)); process.exit(1); });

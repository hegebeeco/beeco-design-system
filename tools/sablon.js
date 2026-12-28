#!/usr/bin/env node
// ============================================================
//  beeco SABLON-ÉPÍTŐ – social- és irodai anyag a Brand Book sablonjaiból, kézi kitöltés nélkül.
//
//    node tools/sablon.js lista                     a sablonok és a mezőik
//    node tools/sablon.js mezok <sablon-id>         kitölthető váz (JSON) egy sablonhoz
//    node tools/sablon.js <tartalom.json …> [--ki <mappa>]
//                                                   kitölt, ellenőriz, és kirajzol: PNG (px-es sablon) vagy PDF (mm-es)
//
//  A tartalom-fájl (egy objektum vagy egy lista):
//    { "sablon": "poszt-1x1", "nev": "kulacs-poszt",
//      "mezok": { "felcim": "Mai lépés", "cim": "Kulacs a táskában", "szoveg": "…", "cta": "Beezz a rajban!" },
//      "meh": "bee-simple",                      // nem kötelező; a grafikai katalógus id-je
//      "fotok": { "foto": "kepek/kert.jpg" } }    // nem kötelező; a fájlhoz képest relatív útvonal
//  Minta: brandbook/sablonok/peldak/. A kimenet alapból a _sablon/ mappába kerül (nincs a gitben).
//  Ha az ellenőrzés hibát talál, a fájl „-HIBAS” végződést kap, és a parancs 1-gyel lép ki: azt ne tedd ki.
//  A mérés részletei: tools/sablon/motor.js fejléce.
// ============================================================
'use strict';
const fs = require('fs'), path = require('path');
const M = require('./sablon/motor');

const args = process.argv.slice(2);
const kiI = args.indexOf('--ki');
const KI = path.resolve(kiI >= 0 ? args[kiI + 1] : path.join(M.ROOT, '_sablon'));
const poz = args.filter((a, i) => !a.startsWith('--') && (kiI < 0 || i !== kiI + 1));

function sugo() {
  console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 19).map(s => s.replace(/^\/\/ ?/, '')).join('\n'));
}

async function bongeszo() {
  const { chromium } = require('playwright');
  return chromium.launch();
}

async function lista(csakId) {
  const browser = await bongeszo(), munka = M.munkamappa();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    for (const s of M.sablonok().filter(s => !csakId || s.id === csakId)) {
      const { page } = await M.megnyit(ctx, munka, s);
      const mz = await M.mezok(page);
      await page.close();
      if (csakId) {
        const vaz = { sablon: s.id, nev: s.id, mezok: {} };
        for (const m of mz.filter(m => m.fajta === 'szoveg')) vaz.mezok[m.nev] = m.minta;
        if (mz.some(m => m.fajta === 'meh')) vaz.meh = M.kepTetel('web/assets/brand/' + mz.find(m => m.fajta === 'meh').minta)?.id || 'bee-simple';
        const fotok = mz.filter(m => m.fajta === 'foto');
        if (fotok.length) vaz.fotok = Object.fromEntries(fotok.map(m => [m.nev, `<${m.minta || 'kép'} – helyi fájl>`]));
        console.log(`// ${s.cim} · ${s.meret} → ${s.fajta.toUpperCase()} · ${s.hol}`);
        console.log(`// ${s.leiras}${s.korrigalando ? ' · PARTNERI HELYŐRZŐ: a végleges változatot a beeco adja.' : ''}`);
        console.log(JSON.stringify(vaz, null, 2));
      } else {
        console.log(`${s.id.padEnd(22)} ${s.meret.padEnd(22)} ${s.fajta.toUpperCase()}  ${s.korrigalando ? '[helyőrző] ' : ''}${s.cim}`);
        console.log(`${''.padEnd(22)} mezők: ${mz.map(m => m.fajta === 'szoveg' ? m.nev : `${m.nev} (${m.fajta === 'meh' ? 'méh' : 'kép'})`).join(', ')}`);
      }
    }
  } finally { munka.torol(); await browser.close(); }
}

/** Egy tartalom kitöltése, mérése és kirajzolása. Visszaad: { cel, lelet }. */
async function epit(browser, munka, t, alap, ki = KI) {
  const s = M.sablon(t.sablon);
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
  try {
    const { page, betoltesHibak } = await M.megnyit(ctx, munka, s);
    const kHibak = await M.kitolt(page, munka, t, alap);
    const { lelet } = await M.ellenoriz(page, 'kimenet');
    const minden = [...betoltesHibak, ...kHibak].map(u => ({ szint: 'hiba', mezo: '–', uzenet: u })).concat(lelet);
    if (s.korrigalando) minden.push({ szint: 'figyelem', mezo: '–', uzenet: 'partneri helyőrző sablon: a végleges szöveget és méretet a beeco adja, külső partnernek csak jóváhagyással' });
    const rossz = minden.some(l => l.szint === 'hiba');
    fs.mkdirSync(ki, { recursive: true });
    const nev = String(t.nev || s.id).replace(/[^\p{L}\p{N}._-]+/gu, '-');
    const cel = path.join(ki, `${nev}${rossz ? '-HIBAS' : ''}.${s.fajta}`);
    await M.kirajzol(page, s, cel);
    return { s, cel, lelet: minden, rossz };
  } finally { await ctx.close(); }
}

async function main() {
  if (!poz.length || poz[0] === 'sugo' || args.includes('--help')) return sugo();
  if (poz[0] === 'lista') return lista();
  if (poz[0] === 'mezok') { if (!poz[1]) throw new Error('Add meg a sablon id-jét: node tools/sablon.js mezok poszt-1x1'); return lista(poz[1]); }

  const feladatok = [];
  for (const f of poz) {
    const ut = path.resolve(f);
    let adat;
    try { adat = JSON.parse(fs.readFileSync(ut, 'utf8')); } catch (e) { throw new Error(`${f}: nem olvasható JSON (${e.message})`); }
    for (const t of [].concat(adat)) feladatok.push({ t, alap: path.dirname(ut), forras: f });
  }
  const browser = await bongeszo(), munka = M.munkamappa();
  let hibas = 0;
  try {
    for (const { t, alap, forras } of feladatok) {
      if (!t || !t.sablon) { console.log(`✗ ${forras}: hiányzik a "sablon" mező`); hibas++; continue; }
      const r = await epit(browser, munka, t, alap);
      const relCel = path.relative(process.cwd(), r.cel).startsWith('..') ? r.cel : path.relative(process.cwd(), r.cel);
      console.log(`${r.rossz ? '✗' : '✓'} ${r.s.id} → ${relCel}`);
      for (const l of r.lelet) console.log(`   ${l.szint === 'hiba' ? 'HIBA     ' : 'figyelem '} ${l.mezo}: ${l.uzenet}`);
      if (r.rossz) hibas++;
    }
  } finally { munka.torol(); await browser.close(); }
  if (hibas) { console.log(`\n${hibas} anyag hibás – a „-HIBAS” fájlokat ne tedd ki; javítsd a tartalmat, és futtasd újra.`); process.exit(1); }
  console.log(`\nKész: ${feladatok.length} anyag, minden ellenőrzés zöld. Mappa: ${path.relative(process.cwd(), KI) || '.'}`);
}

if (require.main === module) main().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
module.exports = { epit };

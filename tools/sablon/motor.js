// ============================================================
//  beeco SABLON-MOTOR – a social- és irodai sablonok (brandbook/sablonok) kitöltése, mérése és kirajzolása.
//  Ezt használja az építő (tools/sablon.js) és az őr (tests/check-sablonok.js).
//
//  Egy sablon = a brandbook/sablonok/sablonok.json egy sora (id, fájl, lap, kimeneti méret).
//  A kitölthető helyek a HTML-ben:
//    data-mezo="<név>"       szöveg (a [data-szerk] elemeken)
//    data-mezo-kep="meh"     a méh képe – csak a grafikai katalógus engedett méhe (grafika/katalogus.json)
//    data-mezo-foto="<név>"  fotó- vagy logóhely (fotó, QR-kód, partnerlogó) – helyi képfájl
//
//  Mérés (csak a meglévő szabályok, új szabályt nem talál ki):
//    • szöveg és logó nem lóg ki a lapról, és nem vágódik le (túl hosszú szó, túl sok sor);
//    • a story platform-sávjaiba (.sb-zona) nem kerül szöveg vagy logó (a sablon súgója szerint);
//    • 12 px alatt nincs szöveg (docs/termek-arculat.md, a tervezési méreten);
//    • szövegkontraszt ≥ 4,5:1, nagy betűnél ≥ 3:1 (WCAG 2.2 AA);
//    • kép csak a grafikai katalógusból, tiltott (mérges méh) és kivezetendő kép nélkül;
//    • kész anyagnál (kimenet): nem maradt mintaszöveg („Minta”, „[…]”) és üres fotó-/QR-/logóhely.
// ============================================================
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');

const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'brandbook', 'sablonok');
const LISTA = JSON.parse(fs.readFileSync(path.join(SRC, 'sablonok.json'), 'utf8'));
const CORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', 'core.json'), 'utf8'));
const KATALOGUS = JSON.parse(fs.readFileSync(path.join(ROOT, 'grafika', 'katalogus.json'), 'utf8')).items;
const HANGNEM = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', 'hangnem.json'), 'utf8'));
const TILTOTT = new Set(HANGNEM.tiltott_kepek || []);

/** A sablonok listája (sablonok.json), kimeneti fajtával: px → PNG, mm → PDF. */
function sablonok() {
  return LISTA.sablonok.map(s => ({ ...s, lap: s.lap || 1, fajta: /mm|A4/.test(s.meret) ? 'pdf' : 'png' }));
}
function sablon(id) {
  const s = sablonok().find(x => x.id === id);
  if (!s) throw new Error(`Nincs ilyen sablon: „${id}”. A lista: ${sablonok().map(x => x.id).join(', ')}`);
  return s;
}

/** Katalógus-tétel a web-útvonala vagy az id-je/aliasa alapján. */
function kepTetel(ut) {
  const rel = String(ut).replace(/^.*?\.\.\/ds\//, '').replace(/^\.\//, '');
  return KATALOGUS.find(x => x.aliases && x.aliases.web === rel) || null;
}
/** A méh-mező értéke (id, régi név vagy web-útvonal) → katalógus-tétel; csak aktív, nem tiltott méh. */
function meh(nev) {
  const n = String(nev).trim();
  const t = KATALOGUS.find(x => x.id === n || Object.values(x.aliases || {}).some(a => a === n || path.basename(String(a)).replace(/\.\w+$/, '') === n));
  if (!t) return { hiba: `ismeretlen méh: „${n}” – a grafikai katalógus (grafika/katalogus.json) id-jét add meg, pl. bee-simple` };
  if (!/^bee/.test(t.family)) return { hiba: `„${n}” nem méh (${t.family})` };
  if (t.forbidden || TILTOTT.has(t.id)) return { hiba: `„${n}” tiltott kép (${t.hu || t.id}) – a mérges méh nem szerepelhet` };
  if (t.status !== 'aktiv') return { hiba: `„${n}” állapota „${t.status}” – helyette a hivatalos változatot használd` };
  if (!t.aliases || !t.aliases.web || !fs.existsSync(path.join(ROOT, t.aliases.web))) return { hiba: `„${n}” képe nincs meg ebben a repóban (web-alias)` };
  return { tetel: t };
}

/** Munkamappa: a sablonok kitöltött másolata ({{hex:…}}), mellette ds → a repó gyökere (a ../ds/ útvonalak miatt). */
function munkamappa() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'beeco-sablon-'));
  fs.mkdirSync(path.join(dir, 'sablonok'));
  for (const f of fs.readdirSync(SRC).filter(f => /\.(html|css|js)$/.test(f))) {
    let t = fs.readFileSync(path.join(SRC, f), 'utf8');
    if (f.endsWith('.html')) t = t.replace(/\{\{hex:([a-z-]+)\}\}/g, (m, n) => (CORE.color[n] || m).toUpperCase());
    fs.writeFileSync(path.join(dir, 'sablonok', f), t);
  }
  fs.symlinkSync(ROOT, path.join(dir, 'ds'), 'dir');
  fs.mkdirSync(path.join(dir, 'sablonok', '_kep'));
  return { dir, torol: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

const MERES_CSS = `.sb-lap{transform:none!important}.sb-hely{width:auto!important;height:auto!important;box-shadow:none!important;overflow:visible!important}`;

/** Megnyitja a sablon kért lapját (előnézet: nincs súgósáv, nem szerkeszthető), és megvárja a betűket és a képeket. */
async function megnyit(context, munka, s) {
  const page = await context.newPage();
  const hibak = [];
  page.on('pageerror', e => hibak.push(`JavaScript-hiba: ${e.message}`));
  page.on('requestfailed', r => hibak.push(`nem töltődött be: ${decodeURIComponent(r.url()).replace(/^file:\/\/.*?\/(sablonok|ds)\//, '$1/')}`));
  await page.goto('file://' + path.join(munka.dir, 'sablonok', s.file) + `?elonezet&lap=${s.lap}`, { waitUntil: 'load' });
  await page.addStyleTag({ content: MERES_CSS }).then(h => h.evaluate(e => { e.id = 'sb-meres'; }));
  await varakozas(page);
  return { page, betoltesHibak: hibak };
}
async function varakozas(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; })));
  });
}

/** A mezők listája egy sablon lapján: név, fajta, mintaszöveg. */
async function mezok(page) {
  return page.evaluate(() => {
    const hely = [...document.querySelectorAll('.sb-hely')].find(h => !h.hidden);
    const ki = [];
    for (const e of hely.querySelectorAll('[data-mezo]')) ki.push({ nev: e.dataset.mezo, fajta: 'szoveg', minta: e.textContent.trim() });
    for (const e of hely.querySelectorAll('[data-mezo-kep]')) ki.push({ nev: e.dataset.mezoKep, fajta: 'meh', minta: e.getAttribute('src').replace(/^.*\//, '') });
    for (const e of hely.querySelectorAll('[data-mezo-foto]')) ki.push({ nev: e.dataset.mezoFoto, fajta: 'foto', minta: e.textContent.trim() });
    return ki;
  });
}

/**
 * Kitölti a lapot. tartalom = { mezok: { név: szöveg }, meh: 'bee-simple', fotok: { foto: 'út/kép.jpg' } }.
 * Visszaad: hibák listája (ismeretlen mező, tiltott méh, hiányzó kép).
 */
async function kitolt(page, munka, tartalom, alapMappa) {
  const hibak = [];
  const vannak = await mezok(page);
  const nevek = new Map(vannak.map(m => [m.nev, m.fajta]));
  const szovegek = {}, kepek = {}, fotok = {};
  for (const [n, v] of Object.entries(tartalom.mezok || {})) {
    if (nevek.get(n) !== 'szoveg') { hibak.push(`ismeretlen szövegmező: „${n}” – ezen a lapon: ${vannak.filter(m => m.fajta === 'szoveg').map(m => m.nev).join(', ')}`); continue; }
    if (typeof v !== 'string') { hibak.push(`„${n}”: a mező értéke szöveg legyen`); continue; }
    szovegek[n] = v;
  }
  if (tartalom.meh != null) {
    if (!nevek.has('meh')) hibak.push('ezen a lapon nincs méh-hely');
    else { const m = meh(tartalom.meh); if (m.hiba) hibak.push(m.hiba); else kepek.meh = '../ds/' + m.tetel.aliases.web; }
  }
  for (const [n, f] of Object.entries(tartalom.fotok || {})) {
    if (nevek.get(n) !== 'foto') { hibak.push(`ismeretlen fotóhely: „${n}”`); continue; }
    const ut = path.resolve(alapMappa || process.cwd(), f);
    if (!fs.existsSync(ut)) { hibak.push(`„${n}”: nincs ilyen képfájl: ${f}`); continue; }
    if (!/\.(png|jpe?g|webp|svg)$/i.test(ut)) { hibak.push(`„${n}”: csak PNG, JPG, WebP vagy SVG lehet`); continue; }
    const cel = `_kep/${n}-${path.basename(ut)}`;
    fs.copyFileSync(ut, path.join(munka.dir, 'sablonok', cel));
    fotok[n] = cel;
  }
  await page.evaluate(({ szovegek, kepek, fotok }) => {
    const hely = [...document.querySelectorAll('.sb-hely')].find(h => !h.hidden);
    for (const [n, v] of Object.entries(szovegek)) for (const e of hely.querySelectorAll(`[data-mezo="${n}"]`)) e.textContent = v;
    for (const [n, v] of Object.entries(kepek)) for (const e of hely.querySelectorAll(`[data-mezo-kep="${n}"]`)) e.setAttribute('src', v);
    for (const [n, v] of Object.entries(fotok)) for (const e of hely.querySelectorAll(`[data-mezo-foto="${n}"]`)) {
      e.textContent = '';
      e.classList.add('is-kitoltve');
      e.style.backgroundImage = `url("${v}")`;
      e.style.backgroundSize = e.dataset.mezoFoto === 'foto' ? 'cover' : 'contain';
      e.style.backgroundPosition = 'center';
      e.style.backgroundRepeat = 'no-repeat';
      e.style.borderStyle = e.dataset.mezoFoto === 'foto' ? '' : 'none';
      e.style.backgroundColor = 'transparent';
    }
  }, { szovegek, kepek, fotok });
  await varakozas(page);
  return hibak;
}

/**
 * Megméri a lapot. mod: 'sablon' (a minta maga) vagy 'kimenet' (kész anyag: mintaszöveg és üres hely is hiba).
 * Visszaad: [{ szint: 'hiba' | 'figyelem', mezo, uzenet }].
 */
async function ellenoriz(page, mod) {
  const nyers = await page.evaluate((mod) => {
    const ki = [];
    const hely = [...document.querySelectorAll('.sb-hely')].find(h => !h.hidden);
    const lap = hely.querySelector('.sb-lap'), L = lap.getBoundingClientRect();
    const lathato = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('.sb-csak-kepernyo, .sb-zona'); };
    const nev = e => e.dataset.mezo || e.dataset.mezoFoto || (e.classList.contains('sb-logo') ? 'logó' : e.className);
    const T = 0.5;
    const kint = r => r.left < L.left - T || r.top < L.top - T || r.right > L.right + T || r.bottom > L.bottom + T;
    const metsz = (a, b) => a.left < b.right - T && a.right > b.left + T && a.top < b.bottom - T && a.bottom > b.top + T;

    const mezok = [...hely.querySelectorAll('[data-mezo]')].filter(lathato);
    const logok = [...hely.querySelectorAll('.sb-logo')].filter(lathato);
    // 1. kilógás, levágás
    for (const e of [...mezok, ...logok]) {
      const r = e.getBoundingClientRect();
      if (kint(r)) ki.push({ szint: 'hiba', mezo: nev(e), uzenet: 'kilóg a lapról – rövidebb szöveg kell' });
      const cs = getComputedStyle(e);
      if (e.dataset.mezo && (e.scrollWidth > e.clientWidth + 1 || (cs.overflowY !== 'visible' && e.scrollHeight > e.clientHeight + 1)))
        ki.push({ szint: 'hiba', mezo: nev(e), uzenet: 'levágódik (túl hosszú szó vagy túl sok sor) – rövidebb szöveg kell' });
      // egymásra csúszás: szöveg más szövegen vagy a logón
      for (const m of [...mezok, ...logok]) if (m !== e && !m.contains(e) && !e.contains(m) && mezok.indexOf(m) > mezok.indexOf(e) && metsz(r, m.getBoundingClientRect()))
        ki.push({ szint: 'hiba', mezo: nev(e), uzenet: `rácsúszik erre: ${nev(m)}` });
    }
    // 2. a story platform-sávjai
    for (const z of hely.querySelectorAll('.sb-zona')) {
      const zr = z.getBoundingClientRect();
      for (const e of [...mezok, ...logok]) if (metsz(e.getBoundingClientRect(), zr))
        ki.push({ szint: 'hiba', mezo: nev(e), uzenet: `belelóg a platform sávjába (${(z.textContent || '').split('–')[0].trim()}) – ott a platform gombjai ülnek` });
    }
    // 3. betűméret és 4. kontraszt – minden látható szövegen
    const szin = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const keverd = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
    function hatter(e) {
      for (let x = e; x && x !== document.documentElement; x = x.parentElement) {
        const cs = getComputedStyle(x);
        if (cs.backgroundImage && cs.backgroundImage !== 'none') return { kep: true };
        const c = szin(cs.backgroundColor);
        if (c && c.a > 0) return { szin: c.a < 1 ? keverd(c, { r: 255, g: 255, b: 255, a: 1 }) : c };
      }
      return { szin: { r: 255, g: 255, b: 255, a: 1 } };
    }
    const latott = new Set();
    const tw = document.createTreeWalker(lap, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      const e = n.parentElement;
      if (!n.textContent.trim() || latott.has(e) || !lathato(e) || e.closest('[aria-hidden="true"]')) continue;
      latott.add(e);
      const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight, 10) || 400;
      const hol = e.closest('[data-mezo]') ? e.closest('[data-mezo]').dataset.mezo : (e.className || e.tagName.toLowerCase());
      if (fs < 12 - 0.01) ki.push({ szint: 'hiba', mezo: hol, uzenet: `${fs.toFixed(1)} px-es betű – 12 px alatt nincs szöveg` });
      const fg = szin(cs.color), bg = hatter(e);
      if (!fg) continue;
      if (bg.kep) { if (e.dataset.mezo) ki.push({ szint: 'figyelem', mezo: hol, uzenet: 'képen vagy színátmeneten áll – a kontrasztot nézd meg szemmel' }); continue; }
      const f = fg.a < 1 ? keverd(fg, bg.szin) : fg;
      const L1 = lum(f), L2 = lum(bg.szin), k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const nagy = fs >= 24 || (fs >= 18.66 && fw >= 700);
      const kell = nagy ? 3 : 4.5;
      if (k < kell - 0.005) ki.push({ szint: 'hiba', mezo: hol, uzenet: `kontraszt ${k.toFixed(2)}:1 (legalább ${kell}:1 kell)` });
    }
    // 5. kész anyag: mintaszöveg, üres hely
    if (mod === 'kimenet') {
      for (const e of hely.querySelectorAll('[data-mezo]')) {
        const t = e.textContent.trim();
        if (/(^|[^\p{L}])minta([^\p{L}]|$)/iu.test(t) || /\[[^\]]+\]/.test(t)) ki.push({ szint: 'hiba', mezo: e.dataset.mezo, uzenet: `mintaszöveg maradt benne: „${t.slice(0, 60)}”` });
        else if (!t && lathato(e)) ki.push({ szint: 'figyelem', mezo: e.dataset.mezo, uzenet: 'üres mező' });
      }
      for (const e of hely.querySelectorAll('.sb-hely-jel, .sb-foto')) if (lathato(e) && !e.classList.contains('is-kitoltve'))
        ki.push({ szint: 'hiba', mezo: e.dataset.mezoFoto || 'hely', uzenet: `üres hely maradt: „${e.textContent.trim()}” – add meg a képet (fotok.${e.dataset.mezoFoto || '…'})` });
    }
    const kepek = [...lap.querySelectorAll('img')].filter(lathato).map(i => i.getAttribute('src'));
    return { ki, kepek, meret: { w: L.width, h: L.height } };
  }, mod);
  // 6. képek a katalógusból
  for (const src of nyers.kepek) {
    if (/^_kep\//.test(src)) continue;
    const t = kepTetel(src);
    if (!t) nyers.ki.push({ szint: 'hiba', mezo: 'kép', uzenet: `nincs a grafikai katalógusban: ${src}` });
    else if (t.forbidden || TILTOTT.has(t.id)) nyers.ki.push({ szint: 'hiba', mezo: 'kép', uzenet: `tiltott kép: ${t.id}` });
    else if (t.status !== 'aktiv') nyers.ki.push({ szint: 'hiba', mezo: 'kép', uzenet: `„${t.status}” állapotú kép: ${t.id}` });
  }
  // ugyanaz az üzenet egyszer
  const egyszer = new Set();
  return { lelet: nyers.ki.filter(l => { const k = l.szint + l.mezo + l.uzenet; if (egyszer.has(k)) return false; egyszer.add(k); return true; }), meret: nyers.meret };
}

/** Kirajzolás: px-es sablon → PNG pontosan a kimeneti méretben; mm-es → PDF (a sablon @page mérete). */
async function kirajzol(page, s, cel) {
  if (s.fajta === 'png') {
    // előbb az ablakméret (a sablon.js átméretezéskor újraírja a lap inline méretét), utána a nagyítás stíluslapként
    await page.setViewportSize({ width: Math.ceil(s.w) + 64, height: Math.ceil(s.h) + 64 });
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.evaluate(({ w, h }) => {
      const hely = [...document.querySelectorAll('.sb-hely')].find(x => !x.hidden), lap = hely.querySelector('.sb-lap');
      const k = w / lap.getBoundingClientRect().width;
      const m = document.getElementById('sb-meres'); if (m) m.remove();
      const st = document.createElement('style');
      st.textContent = `.sb-zona,.sb-csak-kepernyo{display:none!important}
        .sb-hely:not([hidden]){width:${w}px!important;height:${h}px!important;overflow:hidden!important;box-shadow:none!important}
        .sb-hely:not([hidden]) .sb-lap{transform:scale(${k})!important;transform-origin:0 0!important}`;
      document.head.appendChild(st);
    }, { w: s.w, h: s.h });
    const el = await page.$('.sb-hely:not([hidden])');
    await el.screenshot({ path: cel, animations: 'disabled' });
  } else {
    await page.evaluate(() => { const m = document.getElementById('sb-meres'); if (m) m.remove(); });
    await page.emulateMedia({ media: 'print' });
    await page.pdf({ path: cel, preferCSSPageSize: true, printBackground: true });
  }
  return cel;
}

/** PNG szélesség × magasság az IHDR-ből (ellenőrzéshez). */
function pngMeret(fajl) {
  const b = fs.readFileSync(fajl);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

module.exports = { ROOT, SRC, sablonok, sablon, meh, munkamappa, megnyit, mezok, kitolt, ellenoriz, kirajzol, pngMeret, kepTetel };

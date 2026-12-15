#!/usr/bin/env node
/* ============================================================
   ppt-build – a beeco PowerPoint-sablonja (PPT DS) a design system EGY FORRÁSÁBÓL.
   Kristóf kérése, 2026-12-15: „csináljuk meg a beeco PPT DS-t a repóból”
   (generált sablon a repóban · márkabetűk + telepítési leírás · alap-, adat-, kép- és sötét elrendezések · csak PowerPoint).

   Kimenet (dist/ppt/, GENERÁLT – kézzel ne szerkeszd):
     beeco-sablon.potx   PowerPoint-sablon: téma (színek, betűk), 15 diaelrendezés, mintadiák jegyzetekkel
     OLVASS.md           telepítés és használat (betűk, sablon, szabályok)

   Forrás:
     tokens/core.json, tokens/theme-termek.json   színek, betűk, betűméret, térköz, keret, árnyék, adatszínek
     grafika/katalogus.json                       a logó és a méhek (id alapján; csak aktív, nem tiltott rajz)
     web/assets/fonts/*.ttf                       Lalezar + Open Sans (a telepítéshez; SIL OFL 1.1)
     brandbook/sablonok/dia.html                  a minta: a Brand Book 16:9-es diasablonja – ezt követi a felépítés

   Mérték (egy szabály, nem kézi számok): a dia 13,333 × 7,5 hüvelyk = 768 × 432 TERVEZÉSI PONT.
     • 1 tervezési pont = 1,25 pt → a betű pontban = token px × 1,25 (12 px → 15 pt … 46 px → 58 pt);
     • hossz hüvelykben = token px / 57,6 (térköz, sarok); keret és árnyék pontban = token px × 1,25.
     A Brand Book dia.html-je 600 px széles tervezési lapon készül; itt 768 px széles – ugyanaz a rend, több hely.

   Használat:  node tools/ppt-build.js          (ír)
               node tools/ppt-build.js --check  (csak ellenőrzi, hogy a dist/ppt friss-e; CI)
   Függőség (devDependencies): pptxgenjs (diák), jszip (utómunka), sharp (WebP → PNG a logóhoz és a méhekhez).
   A kimenet determinisztikus: rögzített dátum, rögzített sorrend – ugyanabból a forrásból ugyanaz a fájl.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'ppt');
const POTX = path.join(OUT, 'beeco-sablon.potx');
const OLVASS = path.join(OUT, 'OLVASS.md');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const core = read('tokens/core.json');
const termek = read('tokens/theme-termek.json');
const katalogus = read('grafika/katalogus.json');
const CHECK = process.argv.includes('--check');

// Rögzített dátum a fájlban (a zip-bejegyzések és a docProps): így a kimenet bájtra azonos marad.
const DATUM = new Date('2026-12-15T00:00:00Z');

/* ---------- mérték ---------- */
const PT = px => Math.round(px * 1.25 * 2) / 2;          // betű, keret, árnyék: token px → pt (fél pontra kerekítve)
const IN = px => Math.round((px / 57.6) * 10000) / 10000; // hossz: tervezési pont → hüvelyk
const W = 768, H = 432;                                     // a dia tervezési pontban
const fs_ = k => PT(core.fontSize[k]);                      // betűméret-token → pt
const sp = k => core.space[k];                              // térköz-token (tervezési pont)

/* ---------- színek: primitív → hex (# nélkül, ahogy a pptxgenjs kéri) ---------- */
const prim = name => {
  const v = core.color[name];
  if (!v) throw new Error(`Ismeretlen primitív szín: "${name}"`);
  return v.replace('#', '').toUpperCase();
};
const szerep = (mod, nev) => {
  const p = termek.color[mod][nev];
  if (!p) throw new Error(`Ismeretlen szín-szerep: ${mod}.${nev}`);
  return prim(p);
};
const V = {   // világos (termékbőr, light)
  bg: szerep('light', 'bg'), surface: szerep('light', 'surface'), ink: szerep('light', 'ink'), inkSoft: szerep('light', 'ink-soft'),
  accent: szerep('light', 'accent'), onAccent: szerep('light', 'on-accent'), surfaceAccent: szerep('light', 'surface-accent'),
  line: szerep('light', 'line'), shadow: szerep('light', 'shadow'), surface2: szerep('light', 'surface-2'),
  foto: prim('sage-bg'), fotoInk: prim('forest'),
};
const S = {   // sötét (termékbőr, dark) – a cím-, fejezet- és zárólap sötét változata
  bg: szerep('dark', 'bg'), surface: szerep('dark', 'surface'), ink: szerep('dark', 'ink'), inkSoft: szerep('dark', 'ink-soft'),
  accent: szerep('dark', 'accent'), onAccent: szerep('dark', 'on-accent'), line: szerep('dark', 'line'), shadow: szerep('dark', 'shadow'),
};
const ADAT = core.data.categorical.map(prim);              // grafikon-színek: a DS kategória-skálája, sorrendben

/* ---------- betűk ---------- */
const FONT_CIM = core.font.display[0];   // Lalezar – csak cím, szám, gomb
const FONT_TEST = core.font.body[0];     // Open Sans – minden más

/* ---------- keret, sarok, árnyék ---------- */
const KERET = PT(termek.border.base);                      // 2 px → 2,5 pt
// A deckekben minden konténer szögletes (Kristóf szabálya): nincs lekerekített sarok, kör vagy kerek pirula.
const arnyek = meret => {                                   // kemény, átlós, elmosás nélkül – kiemelt elem
  const [x] = termek.shadow[meret];
  return { type: 'outer', angle: 45, blur: 0, offset: PT(x) * Math.SQRT2, color: V.shadow, opacity: 1 };
};
const puhaArnyek = () => ({                                 // shadowSoft – nem kattintható információs doboz
  type: 'outer', angle: 90, blur: PT(termek.shadowSoft.blur), offset: PT(termek.shadowSoft.y),
  color: V.shadow, opacity: termek.shadowSoft.alpha / 100,
});

/* ---------- képek a grafikai katalógusból ---------- */
// Kevés méh: a deckekben csak a szuperhős (Hős méh) és a sima méh szerepel, babaméh és más méh nem.
const ENGEDETT_MEHEK = ['bee-inbox-motivation', 'bee-simple'];
function kep(id) {
  const t = katalogus.items.find(x => x.id === id);
  if (!t) throw new Error(`Nincs ilyen rajz a katalógusban: ${id}`);
  if (t.forbidden || t.status !== 'aktiv') throw new Error(`A(z) ${id} nem használható (tiltott vagy kivezetendő)`);
  if (t.family === 'bee' && !ENGEDETT_MEHEK.includes(id)) throw new Error(`A deckben csak ${ENGEDETT_MEHEK.join(' és ')} szerepelhet, ${id} nem`);
  const web = t.aliases && t.aliases.web;
  if (!web) throw new Error(`A(z) ${id} rajznak nincs fájlja a repóban (aliases.web)`);
  return { id, fajl: path.join(ROOT, web), alt: t.hu };
}
const KEPEK = {
  logo: kep('logo'),
  logoSotet: kep('logo-dark'),
  hazigazda: kep('bee-simple'),             // címdia (Házigazda)
  hos: kep('bee-inbox-motivation'),         // fejezet és méhes kiemelés (Hős méh = a szuperhős)
  mintaFoto: kep('bird-render-barn-swallow'), // csak a mintadiák „fotója”
};

/* ---------- elrendezések ----------
   Minden elrendezés: név (ezt látod a PowerPoint „Elrendezés” menüjében), háttér, fix elemek, helyőrzők.
   A helyőrzők nevei (`ph`) stabilak – a mintadiák és a későbbi generátorok ezekre hivatkoznak. */
const M = { x: sp(7), top: sp(6), bottom: sp(6) };         // margó: 48 / 32 / 32 tervezési pont
const TARTALOM_W = W - 2 * M.x;

function doboz(x, y, w, h, opt) {   // tervezési pontból pptxgenjs-hüvelyk
  return Object.assign({ x: IN(x), y: IN(y), w: IN(w), h: IN(h) }, opt || {});
}
function helyorzo(nev, tipus, x, y, w, h, opt, prompt) {
  return { placeholder: { options: doboz(x, y, w, h, Object.assign({ name: nev, type: tipus, objectName: nev }, opt)), text: prompt || '' } };
}
function alakzat(shape, x, y, w, h, opt) {
  return { text: { text: '', options: doboz(x, y, w, h, Object.assign({ shape }, opt)) } };
}
function kepElem(k, x, y, w, meret) {   // arányos kép: w tervezési pont széles
  const h = w * meret.h / meret.w;
  return { image: Object.assign(doboz(x, y, w, h), { path: k.png, altText: k.alt }) };
}

const cimStilus = (szin, meret, extra) => Object.assign({ fontFace: FONT_CIM, fontSize: meret, color: szin, bold: false, align: 'left', valign: 'top', margin: 0, lineSpacingMultiple: 0.9 }, extra || {});
const testStilus = (szin, meret, extra) => Object.assign({ fontFace: FONT_TEST, fontSize: meret, color: szin, align: 'left', valign: 'top', margin: 0 }, extra || {});

function elrendezesek(pres, meretek) {
  const R = pres.ShapeType;
  const fejY = M.top, fejH = 56, vonalY = fejY + fejH + sp(2), testY = vonalY + sp(5);
  const lablecY = H - M.bottom - 16;
  const kisLogoW = 56;
  const szam = szin => ({ x: IN(W - M.x - 80), y: IN(lablecY), w: IN(80), h: IN(16), fontFace: FONT_TEST, fontSize: fs_('xs'), color: szin, align: 'right', valign: 'bottom', margin: 0 });

  // közös fejléc a tartalmi diákon: cím balra, kis logó jobbra, alatta méz vonal (dia.html: .sb-dia-fej)
  const fejlec = () => [
    kepElem(KEPEK.logo, W - M.x - kisLogoW, fejY + 4, kisLogoW, meretek.logo),
    alakzat(R.rect, M.x, vonalY, TARTALOM_W, sp(1), { fill: { color: V.accent }, line: { type: 'none' } }),
    helyorzo('cim', 'title', M.x, fejY, TARTALOM_W - kisLogoW - sp(5), fejH, cimStilus(V.ink, fs_('2xl'), { valign: 'bottom', fit: 'shrink' }), 'Egy dia, egy gondolat'),
  ];
  const forras = (y) => helyorzo('forras', 'body', M.x, y, TARTALOM_W - 100, 18, testStilus(V.inkSoft, fs_('xs'), { valign: 'bottom' }), 'Forrás: honnan származik az adat? (szám csak forrással)');
  const kartya = (x, y, w, h, szin, arny) => alakzat(R.rect, x, y, w, h, { fill: { color: szin }, line: { color: V.line, width: KERET }, shadow: arny });
  const pirula = (nev, x, y, w, h, hatter, szin, meret, prompt, font) => helyorzo(nev, 'body', x, y, w, h,
    (font === 'cim' ? cimStilus : testStilus)(szin, meret, { bold: font !== 'cim', valign: 'middle', align: 'left', margin: [sp(3) * 1.25, sp(3) * 1.25, 0, 0], _pirula: hatter }), prompt);

  // 1–2. CÍM (világos és sötét) – dia.html: .sb-dia-cim
  const cim = (sotet) => {
    const c = sotet ? S : V;
    return {
      title: sotet ? 'Cím – sötét' : 'Cím', background: { color: c.bg },
      objects: [
        alakzat(R.rect, 0, 0, sp(4), H, { fill: { color: c.accent }, line: { type: 'none' } }),
        alakzat(R.line, sp(4), 0, 0, H, { line: { color: sotet ? c.accent : V.line, width: KERET } }),
        kepElem(sotet ? KEPEK.logoSotet : KEPEK.logo, M.x, M.top, 104, meretek.logo),
        kepElem(KEPEK.hazigazda, W - M.x - 180, (H - 180 * meretek.hazigazda.h / meretek.hazigazda.w) / 2, 180, meretek.hazigazda),
        pirula('felcim', M.x, 150, 150, 28, c.accent, c.onAccent, fs_('s'), 'Előadás · téma'),
        helyorzo('cim', 'title', M.x, 190, 470, 110, cimStilus(c.ink, fs_('3xl'), { valign: 'top', fit: 'shrink' }), 'Az előadás címe'),
        helyorzo('alcim', 'body', M.x, 306, 470, 50, testStilus(c.inkSoft, fs_('l')), 'Alcím: egy mondat arról, mit visz haza a közönség'),
        helyorzo('eloado', 'body', M.x, H - M.bottom - 18, 320, 18, testStilus(c.inkSoft, fs_('xs'), { valign: 'bottom' }), 'Előadó · szerepkör'),
        helyorzo('datum', 'body', W - M.x - 300, H - M.bottom - 18, 300, 18, testStilus(c.inkSoft, fs_('xs'), { valign: 'bottom', align: 'right' }), 'Dátum · helyszín'),
      ],
    };
  };

  // 3–4. FEJEZET – mézes (világos) / éjszakai (sötét) háttér, szám a szögletes dobozban
  const fejezet = (sotet) => {
    const hatter = sotet ? S.bg : V.accent, ink = sotet ? S.ink : V.onAccent;
    const korW = 96, korY = 150;
    return {
      title: sotet ? 'Fejezet – sötét' : 'Fejezet', background: { color: hatter },
      objects: [
        ...(sotet ? [kepElem(KEPEK.logoSotet, M.x, M.top, 80, meretek.logo)] : []),
        kepElem(KEPEK.hos, W - M.x - 220, (H - 220 * meretek.hos.h / meretek.hos.w) / 2, 220, meretek.hos),
        alakzat(R.rect, M.x, korY, korW, korW, { fill: { color: sotet ? S.accent : V.surface }, line: { color: V.line, width: KERET }, shadow: arnyek('l') }),
        helyorzo('szam', 'body', M.x, korY, korW, korW, cimStilus(sotet ? S.onAccent : V.ink, fs_('3xl'), { align: 'center', valign: 'middle', lineSpacingMultiple: 1 }), '1'),
        helyorzo('cim', 'title', M.x, korY + korW + sp(5), 420, 110, cimStilus(ink, fs_('3xl'), { fit: 'shrink' }), 'A fejezet címe'),
        helyorzo('alcim', 'body', M.x, korY + korW + sp(5) + 110, 420, 40, testStilus(sotet ? S.inkSoft : V.ink, fs_('m')), 'Egy mondat: miről szól ez a rész?'),
      ],
    };
  };

  // 5. TARTALOM + KIEMELÉS – pontok balra, mézes kártya jobbra (.sb-dia-test: 1,3fr + 1fr)
  const tartalom = () => {
    const kozW = sp(6), balW = Math.round((TARTALOM_W - kozW) * 1.3 / 2.3), jobbX = M.x + balW + kozW, jobbW = TARTALOM_W - balW - kozW;
    const kH = 190;
    return {
      title: 'Tartalom + kiemelés', background: { color: V.bg },
      objects: [
        ...fejlec(),
        helyorzo('pontok', 'body', M.x, testY, balW, lablecY - testY - sp(3), testStilus(V.ink, fs_('m'), { paraSpaceAfter: 8 }), 'Legfeljebb négy pont – rövid, ige elöl'),
        kartya(jobbX, testY, jobbW, kH, V.surfaceAccent, arnyek('m')),
        helyorzo('kiemeles_cim', 'body', jobbX + sp(5), testY + sp(5), jobbW - 2 * sp(5), 44, cimStilus(V.ink, fs_('xl')), 'Ami fontos'),
        helyorzo('kiemeles', 'body', jobbX + sp(5), testY + sp(5) + 52, jobbW - 2 * sp(5), kH - 2 * sp(5) - 52, testStilus(V.ink, fs_('m')), 'Egy mondat, amit a közönség megjegyez'),
      ],
    };
  };

  // 6. CSAK CÍM – szabad terület (saját ábra, kép, kártyák)
  const csakCim = () => ({ title: 'Csak cím', background: { color: V.bg }, objects: [...fejlec()] });

  // 7. KÉT HASÁB – két alcím + két szöveg
  const ketHasab = () => {
    const kozW = sp(7), hW = (TARTALOM_W - kozW) / 2, x2 = M.x + hW + kozW;
    const h = lablecY - testY - 40 - sp(3) - sp(2);
    return {
      title: 'Két hasáb', background: { color: V.bg },
      objects: [
        ...fejlec(),
        helyorzo('bal_cim', 'body', M.x, testY, hW, 36, cimStilus(V.ink, fs_('l')), 'Bal oldal'),
        helyorzo('bal', 'body', M.x, testY + 40 + sp(2), hW, h, testStilus(V.ink, fs_('m'), { paraSpaceAfter: 8 }), 'Pontok vagy rövid bekezdés'),
        helyorzo('jobb_cim', 'body', x2, testY, hW, 36, cimStilus(V.ink, fs_('l')), 'Jobb oldal'),
        helyorzo('jobb', 'body', x2, testY + 40 + sp(2), hW, h, testStilus(V.ink, fs_('m'), { paraSpaceAfter: 8 }), 'Pontok vagy rövid bekezdés'),
      ],
    };
  };

  // 8. NAGY SZÁMOK – három adatkártya (információs doboz → puha árnyék, docs/termek-arculat.md 6/A)
  const nagySzamok = () => {
    const kozW = sp(5), kW = (TARTALOM_W - 2 * kozW) / 3, kH = 170, kY = testY + sp(3);
    const objs = [...fejlec()];
    [1, 2, 3].forEach(i => {
      const x = M.x + (i - 1) * (kW + kozW);
      objs.push(alakzat(R.rect, x, kY, kW, kH, { fill: { color: V.surface }, line: { color: V.line, width: KERET }, shadow: puhaArnyek() }));
      objs.push(helyorzo(`szam${i}`, 'body', x + sp(5), kY + sp(5), kW - 2 * sp(5), 64, cimStilus(V.ink, fs_('3xl'), { valign: 'middle', lineSpacingMultiple: 1, fit: 'shrink' }), 'Szám'));
      objs.push(helyorzo(`szam${i}_mi`, 'body', x + sp(5), kY + sp(5) + 72, kW - 2 * sp(5), kH - 2 * sp(5) - 72, testStilus(V.ink, fs_('m')), 'Mit jelent a szám? (egység, időszak)'));
    });
    objs.push(forras(lablecY - 2));
    return { title: 'Nagy számok', background: { color: V.bg }, objects: objs };
  };

  // 9. GRAFIKON + MAGYARÁZAT – grafikon balra, „mit látunk?” jobbra (ChartCard logikája)
  const grafikon = () => {
    const kozW = sp(6), gW = Math.round(TARTALOM_W * 0.62), jX = M.x + gW + kozW, jW = TARTALOM_W - gW - kozW;
    const gH = lablecY - testY - sp(4);
    return {
      title: 'Grafikon + magyarázat', background: { color: V.bg },
      objects: [
        ...fejlec(),
        helyorzo('grafikon', 'chart', M.x, testY, gW, gH, testStilus(V.ink, fs_('s')), 'Grafikon beszúrása: kattints az ikonra'),
        helyorzo('mit_latunk', 'body', jX, testY, jW, 36, cimStilus(V.ink, fs_('l')), 'Mit látunk?'),
        helyorzo('magyarazat', 'body', jX, testY + 40 + sp(2), jW, gH - 40 - sp(2), testStilus(V.ink, fs_('m'), { paraSpaceAfter: 8 }), 'Egy-két mondat: mi a lényeg, és mit kezdjünk vele?'),
        forras(lablecY - 2),
      ],
    };
  };

  // 10. TÁBLÁZAT – teljes szélesség, alatta a forrás
  const tablazat = () => ({
    title: 'Táblázat', background: { color: V.bg },
    objects: [
      ...fejlec(),
      helyorzo('tablazat', 'tbl', M.x, testY, TARTALOM_W, lablecY - testY - sp(5), testStilus(V.ink, fs_('s')), 'Táblázat beszúrása: kattints az ikonra'),
      forras(lablecY - 2),
    ],
  });

  // 11. KÉP + SZÖVEG – kép a jobb félen, kifutóan; bal oldalt cím és szöveg
  const kepSzoveg = () => {
    const kX = W / 2;
    return {
      title: 'Kép + szöveg', background: { color: V.bg },
      objects: [
        alakzat(R.rect, kX, 0, W - kX, H, { fill: { color: V.foto }, line: { type: 'none' } }),
        helyorzo('kep', 'pic', kX, 0, W - kX, H, testStilus(V.fotoInk, fs_('s'), { align: 'center', valign: 'middle' }), 'Kép beszúrása: kattints az ikonra'),
        alakzat(R.line, kX, 0, 0, H, { line: { color: V.line, width: KERET } }),
        kepElem(KEPEK.logo, M.x, M.top, kisLogoW, meretek.logo),
        helyorzo('cim', 'title', M.x, 110, kX - M.x - sp(6), 110, cimStilus(V.ink, fs_('2xl'), { valign: 'bottom', fit: 'shrink' }), 'Egy kép, egy gondolat'),
        helyorzo('szoveg', 'body', M.x, 110 + 110 + sp(4), kX - M.x - sp(6), 150, testStilus(V.ink, fs_('m'), { paraSpaceAfter: 8 }), 'Rövid szöveg: mit mutat a kép, és miért fontos?'),
      ],
    };
  };

  // 12. TELJES KÉP – kifutó kép, bal alul fehér felirat-kártya
  const teljesKep = () => ({
    title: 'Teljes kép', background: { color: V.foto },
    objects: [
      helyorzo('kep', 'pic', 0, 0, W, H, testStilus(V.fotoInk, fs_('s'), { align: 'center', valign: 'middle' }), 'Kép beszúrása: kattints az ikonra'),
      kartya(M.x, H - M.bottom - 92, 400, 92, V.surface, arnyek('m')),
      helyorzo('cim', 'title', M.x + sp(5), H - M.bottom - 92 + sp(4), 400 - 2 * sp(5), 36, cimStilus(V.ink, fs_('xl'), { fit: 'shrink' }), 'Felirat a képhez'),
      helyorzo('szoveg', 'body', M.x + sp(5), H - M.bottom - 92 + sp(4) + 40, 400 - 2 * sp(5), 28, testStilus(V.inkSoft, fs_('s')), 'Hol, mikor, ki? (fotó: szerző)'),
    ],
  });

  // 13. MÉHES KIEMELÉS – egy mondat vagy idézet, mellette a szuperhős méh
  const mehes = () => {
    const mW = 190, mX = M.x, kX = M.x + mW + sp(7), kW = W - M.x - kX, kY = 110, kH = 210;
    return {
      title: 'Méhes kiemelés', background: { color: V.surfaceAccent },
      objects: [
        kepElem(KEPEK.logo, W - M.x - kisLogoW, M.top, kisLogoW, meretek.logo),
        kepElem(KEPEK.hos, mX, (H - mW * meretek.hos.h / meretek.hos.w) / 2, mW, meretek.hos),
        kartya(kX, kY, kW, kH, V.surface, arnyek('l')),
        helyorzo('kiemeles', 'body', kX + sp(6), kY + sp(6), kW - 2 * sp(6), kH - 2 * sp(6) - 30, cimStilus(V.ink, fs_('2xl'), { valign: 'middle', fit: 'shrink' }), 'Egy mondat, ami megmarad'),
        helyorzo('ki_mondta', 'body', kX + sp(6), kY + kH - sp(6) - 22, kW - 2 * sp(6), 22, testStilus(V.inkSoft, fs_('s'), { valign: 'bottom' }), 'Ki mondta? · forrás'),
      ],
    };
  };

  // 14–15. ZÁRÁS (világos és sötét) – bal oldalt a logó, ALATTA a záró fotó (Kristóf szabálya: a méhjelmezes
  // biciklis felvonulás fotója); jobb oldalt köszönet, elérhetőség és a fő teendő (CTA). Méh itt nincs.
  const zaras = (sotet) => {
    const c = sotet ? S : V;
    const logoW = 104, logoH = logoW * meretek.logo.h / meretek.logo.w;
    const fX = M.x, fY = M.top + logoH + sp(5), fW = 330, fH = H - M.bottom - fY;
    const jX = fX + fW + sp(8), jW = W - M.x - jX, jY = fY + 20;
    return {
      title: sotet ? 'Zárás – sötét' : 'Zárás', background: { color: c.bg },
      objects: [
        kepElem(sotet ? KEPEK.logoSotet : KEPEK.logo, M.x, M.top, logoW, meretek.logo),
        alakzat(R.rect, fX, fY, fW, fH, { fill: { color: V.foto }, line: { type: 'none' } }),
        { text: { text: 'Záró fotó: méhjelmezes biciklis felvonulás', options: doboz(fX + sp(5), fY, fW - 2 * sp(5), fH, testStilus(V.fotoInk, fs_('s'), { align: 'center', valign: 'middle' })) } },
        helyorzo('foto', 'pic', fX, fY, fW, fH, testStilus(V.fotoInk, fs_('s'), { align: 'center', valign: 'middle' }), 'Záró fotó beszúrása: kattints az ikonra'),
        alakzat(R.rect, fX, fY, fW, fH, { fill: { type: 'none' }, line: { color: sotet ? c.accent : V.line, width: KERET } }),
        helyorzo('cim', 'title', jX, jY, jW, 80, cimStilus(c.ink, fs_('3xl'), { fit: 'shrink' }), 'Köszönjük!'),
        helyorzo('szoveg', 'body', jX, jY + 80 + sp(3), jW, 84, testStilus(c.inkSoft, fs_('l')), 'Elérhetőség: név, e-mail, web – és egy mondat a folytatásról'),
        pirula('cta', jX, jY + 80 + sp(3) + 84 + sp(5), 120, 40, c.accent, c.onAccent, fs_('l'), 'beeco.hu', 'cim'),
      ],
    };
  };

  return [cim(false), fejezet(false), tartalom(), csakCim(), ketHasab(), nagySzamok(), grafikon(), tablazat(),
    kepSzoveg(), teljesKep(), mehes(), zaras(false), cim(true), fejezet(true), zaras(true)]
    .map(l => Object.assign(l, { slideNumber: l.title.startsWith('Cím') || l.title.startsWith('Fejezet') || l.title.startsWith('Zárás') || l.title === 'Teljes kép' || l.title === 'Kép + szöveg' ? undefined : szam(V.inkSoft) }));
}

/* ---------- mintadiák: minden elrendezésre egy, jegyzetben a szabályokkal ---------- */
function mintadiak(pres, meretek) {
  const C = {};
  const dia = (layout, szakasz, toltes, jegyzet) => {
    const s = pres.addSlide({ masterName: layout, sectionTitle: szakasz });
    for (const [ph, szoveg] of Object.entries(toltes)) {
      if (Array.isArray(szoveg)) s.addText(szoveg.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < szoveg.length - 1 } })), { placeholder: ph });
      else s.addText(szoveg, { placeholder: ph });
    }
    if (jegyzet) s.addNotes(jegyzet);
    return s;
  };
  const ALAP = 'Alap', ADATSZ = 'Adat és szám', KEPSZ = 'Kép és méh', SOTET = 'Sötét változat';

  pres.addSection({ title: ALAP });
  dia('Cím', ALAP, { felcim: 'Minta · Előadás', cim: 'Az előadás címe ide kerül', alcim: 'Alcím: egy mondat arról, mit visz haza a közönség.', eloado: 'Minta Előadó · szerepkör', datum: 'Minta dátum · helyszín' },
    'Címdia. A felcím (mézes címke) egy-két szó: az előadás típusa vagy témája. A cím legfeljebb két sor. A méhecske és a logó a sablon része, nem kell mozgatni.\nSötét háttér kell (pl. sötét terem, este)? Válaszd a „Cím – sötét” elrendezést.');
  dia('Fejezet', ALAP, { szam: '1', cim: 'A fejezet címe', alcim: 'Egy mondat: miről szól ez a rész?' },
    'Fejezetelválasztó: 3–4 fejezetnél hosszabb előadásnál segít eligazodni. A szám a dobozban 1-től megy.');
  dia('Tartalom + kiemelés', ALAP, { cim: 'Egy dia, egy gondolat', pontok: ['Első pont – rövid, egy sorban.', 'Második pont – ige elöl, a közönséghez illő megszólítással.', 'Harmadik pont – legfeljebb négy pont diánként.'], kiemeles_cim: 'Ami fontos', kiemeles: 'Egy mondat, amit a közönség megjegyez. Szám csak forrással.' },
    'A beeco tartalomdiája: bal oldalt legfeljebb négy pont, jobb oldalt egy kiemelés a mézes kártyán. Ha több mondanivalód van, bontsd két diára.\nSzöveg: barátságos, kioktatás nélkül. Megszólítás: intézményi anyagban (önkormányzat, cég, befektető, sajtó, B2B) magázunk, közösségi anyagban tegezünk. Sales-deck: tartalmas és önmagában is érthető legyen (előadó nélkül is). Fenntarthatósági állítás (CO2, megtakarítás) csak ellenőrizhető forrással.');
  const s4 = dia('Csak cím', ALAP, { cim: 'Szabad terület saját ábrához' },
    'Csak cím: ide jön minden, ami nem fér a többi elrendezésbe (folyamatábra, idővonal, saját kártyák, telefonos képernyő). Használd a téma színeit (Kezdőlap → betűszín: a sablon színei), a keretet és az árnyékot a mintakártyáról másold (Formátum másolása).\nMinden doboz szögletes: ne használj lekerekített téglalapot, kört vagy kerek gombot. Az app képernyője sima képernyőkép, telefonkeret nélkül.');
  // minta: három lépés kártyán – a DS kártya- és lépésszám-mintájával
  const lepesek = ['Feladat kiválasztása', 'Csapat összehívása', 'Eredmény megosztása'];
  const lW = 196, lKoz = 24, lY = 150;
  lepesek.forEach((t, i) => {
    const x = 48 + i * (lW + lKoz);
    s4.addShape(pres.ShapeType.rect, Object.assign(doboz(x, lY, lW, 150), { fill: { color: V.surface }, line: { color: V.line, width: KERET }, shadow: puhaArnyek(), objectName: `lepes-${i + 1}-kartya` }));
    s4.addShape(pres.ShapeType.rect, Object.assign(doboz(x + 24, lY + 24, 44, 44), { fill: { color: V.accent }, line: { color: V.line, width: KERET }, objectName: `lepes-${i + 1}-doboz` }));
    s4.addText(String(i + 1), Object.assign(doboz(x + 24, lY + 24, 44, 44), { fontFace: FONT_CIM, fontSize: fs_('xl'), color: V.onAccent, align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: `lepes-${i + 1}-szam` }));
    s4.addText(t, Object.assign(doboz(x + 24, lY + 84, lW - 48, 44), { fontFace: FONT_TEST, fontSize: fs_('m'), bold: true, color: V.ink, valign: 'top', margin: 0, isTextBox: true, objectName: `lepes-${i + 1}-szoveg` }));
  });
  dia('Két hasáb', ALAP, { cim: 'Két oldal egymás mellett', bal_cim: 'Ma', bal: ['Mi a helyzet most?', 'Mi a gond vele?'], jobb_cim: 'Holnap', jobb: ['Mit változtatunk?', 'Mi lesz jobb tőle?'] },
    'Két hasáb: összehasonlításhoz (ma / holnap, előtte / utána, A / B). Mindkét oldalon ugyanannyi és ugyanolyan hosszú pont legyen.');

  pres.addSection({ title: ADATSZ });
  dia('Nagy számok', ADATSZ, { cim: 'Három szám, ami számít', szam1: '1 234', szam1_mi: 'Minta szám – írd át valós adatra (egység, időszak)', szam2: '56 %', szam2_mi: 'Minta szám – írd át valós adatra', szam3: '7', szam3_mi: 'Minta szám – írd át valós adatra', forras: 'Forrás: minta – minden számhoz kötelező (pl. beeco app, 2026. november)' },
    'Nagy számok: legfeljebb három. A számok MINTÁK – cseréld valós, ellenőrizhető adatra, és töltsd ki a forrást. Ha nincs adat, ne találj ki számot: írd le szövegesen, mit tudunk.\nSzámformátum: magyar (szóköz az ezresek között, tizedesvessző, 56 %).');
  const sG = dia('Grafikon + magyarázat', ADATSZ, { cim: 'Egy grafikon, egy üzenet', mit_latunk: 'Mit látunk?', magyarazat: ['Minta adat – cseréld valós adatra.', 'Egy mondat a lényegről.', 'Egy mondat a teendőről.'], forras: 'Forrás: minta adat – a valós grafikonhoz kötelező' },
    'Grafikon: a sablon színei a DS adatszínei (méz, levél, víz, rózsa…), sorrendben. Egy grafikon = egy üzenet; a „Mit látunk?” mondja ki.\nA tengely 0-tól induljon, a grafikonnak legyen címe vagy a dia címe mondja meg, mit mutat.');
  sG.addChart(pres.ChartType.bar, [{ name: 'Minta', labels: ['Minta A', 'Minta B', 'Minta C', 'Minta D'], values: [42, 30, 18, 10] }], {
    placeholder: 'grafikon', barDir: 'bar', chartColors: [ADAT[0]], showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: V.ink,
    dataLabelFontFace: '+mn-lt', dataLabelFontSize: fs_('s'), catAxisLabelFontFace: '+mn-lt', catAxisLabelFontSize: fs_('s'), catAxisLabelColor: V.ink,
    valAxisHidden: true, valAxisLineColor: V.inkSoft, valAxisLabelColor: V.ink, valAxisLabelFontFace: '+mn-lt', valAxisLabelFontSize: fs_('s'), valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisOrientation: 'maxMin', showLegend: false,
    catAxisLineColor: V.ink, catAxisMajorTickMark: 'none', barGapWidthPct: 40, valAxisMinVal: 0,
  });
  const sT = dia('Táblázat', ADATSZ, { cim: 'Táblázat: kevés sor, sok levegő', forras: 'Forrás: minta – ha a táblázatban szám van, ide jön a forrása' },
    'Táblázat: legfeljebb 6–7 sor. Fejléc mézes háttéren, fekete betűvel; a számok jobbra igazítva. Hosszabb táblázat: tedd mellékletbe vagy oszd két diára.');
  const fej = { bold: true, fill: { color: V.accent }, color: V.onAccent, fontFace: FONT_TEST, fontSize: fs_('s') };
  const cella = (t, extra) => ({ text: t, options: Object.assign({ fontFace: FONT_TEST, fontSize: fs_('s'), color: V.ink, fill: { color: V.surface } }, extra || {}) });
  sT.addTable([
    [{ text: 'Szempont', options: fej }, { text: 'Minta A', options: fej }, { text: 'Minta B', options: fej }],
    [cella('Kinek szól?'), cella('Csapatoknak'), cella('Önkénteseknek')],
    [cella('Mennyi idő?'), cella('Minta'), cella('Minta')],
    [cella('Mi kell hozzá?'), cella('beeco app'), cella('beeco@WORK')],
    [cella('Következő lépés'), cella('Időpont egyeztetése'), cella('Jelentkezés az appban')],
  ], { placeholder: 'tablazat', x: IN(M.x), y: IN(130), w: IN(TARTALOM_W), colW: [IN(TARTALOM_W * 0.34), IN(TARTALOM_W * 0.33), IN(TARTALOM_W * 0.33)], border: { type: 'solid', color: V.line, pt: 1.25 }, margin: [6, 10, 6, 10], valign: 'middle' });

  pres.addSection({ title: KEPSZ });
  const sK = dia('Kép + szöveg', KEPSZ, { cim: 'Egy kép, egy gondolat', szoveg: 'Rövid szöveg: mit mutat a kép, és miért fontos? A kép kitölti a jobb felet – a PowerPoint levágja, nem torzítja.' },
    'Kép + szöveg: saját fotó vagy beeco-illusztráció. Képet a helyőrző ikonjával szúrj be, így a kép magától kitölti a helyet. A minta kép csak illusztráció – cseréld.');
  sK.addImage({ placeholder: 'kep', path: KEPEK.mintaFoto.png, altText: 'Minta kép: ' + KEPEK.mintaFoto.alt, ...doboz(W / 2, 0, W / 2, H), sizing: { type: 'cover', w: IN(W / 2), h: IN(H) } });
  const sTK = dia('Teljes kép', KEPSZ, { cim: 'Felirat a képhez', szoveg: 'Minta kép · beeco illusztráció' },
    'Teljes kép: hangulatdia vagy fejezetkezdés. A felirat-kártya rövid: hol, mikor, ki (és a fotó szerzője).');
  sTK.addImage({ placeholder: 'kep', path: KEPEK.mintaFoto.png, altText: 'Minta kép: ' + KEPEK.mintaFoto.alt, ...doboz(0, 0, W, H), sizing: { type: 'cover', w: IN(W), h: IN(H) } });
  dia('Méhes kiemelés', KEPSZ, { kiemeles: 'Egy mondat, ami megmarad – idézet, tipp vagy tanulság.', ki_mondta: 'Minta Név · szerepkör' },
    'Méhes kiemelés: egy mondat, idézet vagy tipp. Idézetnél mindig ott a név és a forrás. A méhecske a sablon része. Kevés méh: a deckben csak a szuperhős és a sima méh szerepel (babaméh és más méh nem).');
  dia('Zárás', KEPSZ, { cim: 'Köszönjük!', szoveg: 'Beezz a rajban! Kapcsolat: Minta Név · e-mail · telefon', cta: 'beeco.hu' },
    'Zárás: köszönet, elérhetőség és EGY teendő a közönségnek (a mézes gomb). A logó alatt mindig a záró fotó van: a méhjelmezes biciklis felvonulás képe – a helyőrző ikonjával szúrd be (a fotó nincs a nyilvános sablonban, a csapat közös mappájából vedd).\nMagánszemély elérhetősége csak az ő engedélyével kerülhet ide. Angol deckben a szlogen: „Join the swarm.”');

  pres.addSection({ title: SOTET });
  dia('Cím – sötét', SOTET, { felcim: 'Minta · Előadás', cim: 'Az előadás címe sötét háttéren', alcim: 'Sötét teremben vagy esti eseményen ez kíméli a szemet.', eloado: 'Minta Előadó · szerepkör', datum: 'Minta dátum · helyszín' },
    'Sötét címdia: a termékbőr sötét módjának színeivel (éjszakai háttér, krém betű, a méz marad).');
  dia('Fejezet – sötét', SOTET, { szam: '2', cim: 'Sötét fejezetelválasztó', alcim: 'Egy mondat: miről szól ez a rész?' }, 'Sötét fejezetelválasztó.');
  dia('Zárás – sötét', SOTET, { cim: 'Köszönjük!', szoveg: 'Beezz a rajban! Kapcsolat: Minta Név · e-mail · telefon', cta: 'beeco.hu' }, 'Sötét zárólap: a logó alatt itt is a záró fotó.');
  return C;
}

/* ---------- utómunka a megírt fájlon (amit a pptxgenjs nem tud) ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function temaXml(xml) {
  // 1) színséma: a DS színei a téma 12 helyén – így a PowerPoint színválasztója is ezeket kínálja
  const szinek = { dk1: V.ink, lt1: V.surface, dk2: S.bg, lt2: V.bg, accent1: ADAT[0], accent2: ADAT[1], accent3: ADAT[2], accent4: ADAT[3], accent5: ADAT[4], accent6: ADAT[5],
    hlink: prim('focus'), folHlink: prim('berry') };
  const sema = '<a:clrScheme name="beeco">' + Object.entries(szinek).map(([k, v]) => `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join('') + '</a:clrScheme>';
  xml = xml.replace(/<a:clrScheme [\s\S]*?<\/a:clrScheme>/, sema);
  // 2) betűséma: címsor = Lalezar, szöveg = Open Sans
  xml = xml.replace(/<a:fontScheme [\s\S]*?<\/a:fontScheme>/,
    `<a:fontScheme name="beeco"><a:majorFont><a:latin typeface="${esc(FONT_CIM)}"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>` +
    `<a:minorFont><a:latin typeface="${esc(FONT_TEST)}"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>`);
  xml = xml.replace(/<a:theme ([^>]*?)name="[^"]*"/, '<a:theme $1name="beeco"');
  if (!xml.includes('<a:clrScheme name="beeco">') || !xml.includes('<a:fontScheme name="beeco">')) throw new Error('A téma cseréje nem sikerült (theme1.xml szerkezete változott?)');
  return xml;
}
function mesterXml(xml) {
  // A mester szövegstílusa: a felsorolás a beeco pontja (méz négyzet), a szöveg Open Sans, a cím Lalezar félkövér nélkül.
  const szint = (n, beh) => `<a:lvl${n}pPr marL="${beh}" indent="-${Math.round(914400 * IN(sp(5)))}">` +
    `<a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="800"/></a:spcAft>` +
    `<a:buClr><a:srgbClr val="${szerep('light', 'accent-press')}"/></a:buClr><a:buSzPct val="100000"/><a:buFont typeface="Arial"/><a:buChar char="■"/>` +
    `<a:defRPr sz="${Math.round(fs_('m') * 100)}"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/></a:defRPr></a:lvl${n}pPr>`;
  const beh = n => Math.round(914400 * IN(sp(5) * n));
  const body = '<p:bodyStyle>' + [1, 2, 3, 4, 5].map(n => szint(n, beh(n))).join('') + '</p:bodyStyle>';
  if (/<p:bodyStyle>[\s\S]*?<\/p:bodyStyle>/.test(xml)) xml = xml.replace(/<p:bodyStyle>[\s\S]*?<\/p:bodyStyle>/, body);
  else xml = xml.replace('</p:txStyles>', body + '</p:txStyles>');
  return xml;
}
const LISTAK = ['pontok', 'bal', 'jobb', 'magyarazat'];   // felsorolásos helyőrzők (a többi sima szöveg)
const ANCHOR = { top: 't', middle: 'ctr', bottom: 'b' };
const EMU_PT = 12700;
function elrendezesXml(xml, reg) {
  // reg: a helyőrzők beállításai név szerint (az elrendezés forrásából) – a pptxgenjs ezeket helyőrzőn nem írja ki.
  xml = xml.replace(/<p:sp>(?:(?!<\/p:sp>)[\s\S])*?<\/p:sp>/g, sp_ => {
    const nev = (sp_.match(/<p:cNvPr id="\d+" name="([^"]*)"/) || [])[1];
    if (!nev || !/<p:ph[\s>]/.test(sp_) || /<p:ph[^>]*type="sldNum"/.test(sp_)) return sp_;
    const o = reg[nev];
    if (!o) throw new Error(`Ismeretlen helyőrző az elrendezésben: ${nev}`);
    let s = sp_;
    // 1) szövegdoboz: belső margó, függőleges igazítás, túlcsorduláskor kicsinyítés (pirulánál: a doboz nő a szöveggel)
    const m = Array.isArray(o.margin) ? o.margin : [o.margin || 0, o.margin || 0, o.margin || 0, o.margin || 0];
    const [l, r, b, t] = m.map(v => Math.round(v * EMU_PT));
    const fit = o._pirula ? '<a:spAutoFit/>' : (o.fit === 'shrink' ? '<a:normAutofit/>' : '');
    const bodyPr = `<a:bodyPr wrap="${o._pirula ? 'none' : 'square'}" lIns="${l}" tIns="${t}" rIns="${r}" bIns="${b}" rtlCol="0" anchor="${ANCHOR[o.valign || 'top']}">${fit}</a:bodyPr>`;
    s = s.replace(/<a:bodyPr[^>]*?(\/>|>[\s\S]*?<\/a:bodyPr>)/, bodyPr);
    // 2) felsorolás: a listás helyőrző a mester pontjait örökli; a többinél nincs pont
    if (LISTAK.includes(nev)) s = s.replace(/ indent="0" marL="0"/g, '').replace(/<a:buNone\/>/g, '');
    // 3) címke (felcím, CTA): szögletes méz alap, fekete keret; a CTA kemény árnyékot kap (kiemelt elem)
    if (o._pirula) {
      const arny = nev === 'cta' ? `<a:effectLst><a:outerShdw dist="${Math.round(PT(termek.shadow.m[0]) * Math.SQRT2 * EMU_PT)}" dir="2700000" algn="tl" rotWithShape="0"><a:srgbClr val="${V.shadow}"/></a:outerShdw></a:effectLst>` : '';
      s = s.replace(/<a:prstGeom prst="rect">[\s\S]*?<\/a:prstGeom>\s*(<a:noFill\/>)?\s*(<a:ln>\s*<\/a:ln>|<a:ln\/>)?/,
        `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>` +
        `<a:solidFill><a:srgbClr val="${o._pirula}"/></a:solidFill><a:ln w="${Math.round(KERET * EMU_PT)}"><a:solidFill><a:srgbClr val="${V.line}"/></a:solidFill></a:ln>${arny}`);
      if (!s.includes(`<a:srgbClr val="${o._pirula}"/></a:solidFill><a:ln`)) throw new Error(`A címke (${nev}) kitöltése nem került be`);
    }
    return s;
  });
  return xml;
}
function diaXml(xml) {
  // A mintadiák helyőrzői mindent az elrendezésből örököljenek (hely, alak, betű, szín, felsorolás) –
  // így a PowerPointban az „Alaphelyzetbe állítás” és az elrendezés-csere is a sablon szerint működik.
  return xml.replace(/<p:sp>(?:(?!<\/p:sp>)[\s\S])*?<\/p:sp>/g, sp_ => {
    if (!/<p:ph[\s>]/.test(sp_) || /<p:ph[^>]*type="sldNum"/.test(sp_)) return sp_;
    return sp_.replace(/<p:spPr>[\s\S]*?<\/p:spPr>/, '<p:spPr/>')
      .replace(/<a:bodyPr[^>]*?(\/>|>[\s\S]*?<\/a:bodyPr>)/, '<a:bodyPr/>')
      .replace(/<a:pPr[^>]*?(\/>|>[\s\S]*?<\/a:pPr>)/g, '')
      .replace(/<a:rPr ([^>]*?)(\/>|>[\s\S]*?<\/a:rPr>)/g, (m, attr) => `<a:rPr lang="hu-HU"${/\sb="1"/.test(attr) && !/name="(felcim|cta)"/.test(sp_) ? ' b="1"' : ''} dirty="0"/>`)
      .replace(/<a:endParaRPr [^>]*?(\/>|>[\s\S]*?<\/a:endParaRPr>)/g, '<a:endParaRPr lang="hu-HU" dirty="0"/>');
  });
}
function uresXml(xml) {
  // a pptxgenjs alap-elrendezése → „Üres”, a beeco háttérszínével
  return xml.replace('<p:cSld name="DEFAULT">', '<p:cSld name="Üres">')
    .replace(/<p:bg>[\s\S]*?<\/p:bg>/, `<p:bg><p:bgPr><a:solidFill><a:srgbClr val="${V.bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>`);
}

async function ujracsomagol(z, JSZip) {
  const d = DATUM.toISOString().replace(/\.\d+Z$/, 'Z');
  const ki = new JSZip();
  for (const f of Object.keys(z.files).filter(f => !z.files[f].dir).sort()) {
    let t = await z.file(f).async(/\.(xml|rels)$/.test(f) ? 'string' : 'nodebuffer');
    if (f === 'docProps/core.xml') t = t.replace(/(<dcterms:created[^>]*>)[^<]*/, `$1${d}`).replace(/(<dcterms:modified[^>]*>)[^<]*/, `$1${d}`);
    ki.file(f, t, { date: DATUM, createFolders: false });
  }
  return ki.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 }, platform: 'UNIX' });
}

async function epit() {
  const pptxgen = require('pptxgenjs');
  const JSZip = require('jszip');
  const sharp = require('sharp');

  // képek: WebP → PNG (a régebbi PowerPoint nem ismeri a WebP-t); a méret kell az arányhoz
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'beeco-ppt-'));
  const meretek = {};
  for (const [kulcs, k] of Object.entries(KEPEK)) {
    const png = path.join(tmp, `${k.id}.png`);
    const info = await sharp(k.fajl).png({ compressionLevel: 9 }).toFile(png);
    k.png = png;
    meretek[kulcs] = { w: info.width, h: info.height };
  }

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'beeco';
  pres.company = 'beeco';
  pres.title = 'beeco prezentációs sablon';
  pres.subject = 'beeco design system – PowerPoint-sablon (generált: tools/ppt-build.js)';
  pres.theme = { headFontFace: FONT_CIM, bodyFontFace: FONT_TEST };

  const L = elrendezesek(pres, meretek);
  const reg = {};   // elrendezés neve → helyőrző neve → beállítások (a pptxgenjs ezeket a helyőrzőn elhagyja)
  for (const l of L) {
    reg[l.title] = {};
    for (const o of l.objects) if (o.placeholder) reg[l.title][o.placeholder.options.name] = Object.assign({}, o.placeholder.options);
    pres.defineSlideMaster(Object.assign({}, l, { margin: [0, 0, 0, 0] }));
  }
  mintadiak(pres, meretek);

  const nyers = await pres.write({ outputType: 'nodebuffer' });
  const zip = await JSZip.loadAsync(nyers);
  const fajlok = Object.keys(zip.files).filter(f => !zip.files[f].dir).sort();

  // ugyanaz a kép (logó) elrendezésenként külön fájlként jön → egy fájl marad, a hivatkozások arra mutatnak
  const crypto = require('crypto');
  const elso = {}, csere = {};
  for (const f of fajlok.filter(f => f.startsWith('ppt/media/'))) {
    const h = crypto.createHash('sha1').update(await zip.file(f).async('nodebuffer')).digest('hex');
    if (elso[h]) csere[f] = elso[h]; else elso[h] = f;
  }
  // A pptxgenjs a kép- és táblázat-helyőrző típusát (pic, tbl) nem írja ki – idx szerint pótoljuk az elrendezésen és a diákon is,
  // így a PowerPointban a helyőrző a kép (ill. táblázat) beszúrását kínálja, és a beszúrt kép kitölti a helyet.
  // Az idx elrendezésenként számoz (ugyanaz a szám más elrendezésben más helyőrző), ezért a térkép elrendezés-fájl szerinti.
  const phTipus = {};   // 'slideLayoutN.xml' → idx → pic / tbl
  for (const f of fajlok.filter(f => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(f))) {
    const x = await zip.file(f).async('string');
    const r = reg[(x.match(/<p:cSld name="([^"]*)"/) || [])[1]];
    if (!r) continue;
    for (const sp_ of x.match(/<p:sp>(?:(?!<\/p:sp>)[\s\S])*?<\/p:sp>/g) || []) {
      const n = (sp_.match(/<p:cNvPr id="\d+" name="([^"]*)"/) || [])[1], idx = (sp_.match(/<p:ph\s[^>]*?idx="(\d+)"/) || [])[1];
      if (idx && r[n] && ['pic', 'tbl'].includes(r[n].type)) (phTipus[path.basename(f)] = phTipus[path.basename(f)] || {})[idx] = r[n].type;
    }
  }
  const phTipusPotlas = (xml, elrendezes) => xml.replace(/<p:ph(\s[^>]*?)\/?>/g, (m, attr) => {
    const idx = (attr.match(/idx="(\d+)"/) || [])[1], t = (phTipus[elrendezes] || {})[idx];
    return t && !/\stype="/.test(attr) ? m.replace('<p:ph', `<p:ph type="${t}"`) : m;
  });
  const diaElrendezese = async f => {   // a dia rels-fájlja mondja meg, melyik elrendezésre épül
    const rels = await zip.file(f.replace(/slides\/(slide\d+\.xml)$/, 'slides/_rels/$1.rels')).async('string');
    return path.basename((rels.match(/Target="[^"]*slideLayouts\/(slideLayout\d+\.xml)"/) || [])[1] || '');
  };
  const ki = new JSZip();
  for (const f of fajlok) {
    if (csere[f]) continue;
    let tartalom = await zip.file(f).async(/\.(xml|rels)$/.test(f) ? 'string' : 'nodebuffer');
    if (typeof tartalom === 'string') {
      tartalom = tartalom.replace(/lang="en-US"/g, 'lang="hu-HU"');   // helyesírás-ellenőrzés: magyar
      if (f.endsWith('.rels')) for (const [regi, uj] of Object.entries(csere)) tartalom = tartalom.split('../media/' + path.basename(regi) + '"').join('../media/' + path.basename(uj) + '"');
    }
    if (/^ppt\/embeddings\/.+\.xlsx$/.test(f)) {
      // a grafikon beágyazott munkafüzete is rögzített dátummal (különben minden építés más bájt)
      tartalom = await ujracsomagol(await JSZip.loadAsync(tartalom), JSZip);
    } else if (f === '[Content_Types].xml') {
      tartalom = tartalom.replace('application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml',
        'application/vnd.openxmlformats-officedocument.presentationml.template.main+xml');
    } else if (/^ppt\/theme\/theme\d+\.xml$/.test(f)) {
      tartalom = temaXml(tartalom);
    } else if (/^ppt\/slideMasters\/slideMaster\d+\.xml$/.test(f)) {
      tartalom = mesterXml(tartalom);
    } else if (/^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(f)) {
      const nev = (tartalom.match(/<p:cSld name="([^"]*)"/) || [])[1];
      tartalom = nev === 'DEFAULT' ? uresXml(tartalom) : elrendezesXml(tartalom, reg[nev] || (() => { throw new Error('Ismeretlen elrendezés: ' + nev); })())
      tartalom = phTipusPotlas(tartalom, path.basename(f));
    } else if (f === 'ppt/presentation.xml') {
      // a szakaszok azonosítója a nevükből (a pptxgenjs véletlen GUID-ot ad → minden építés más fájl lenne)
      tartalom = tartalom.replace(/<p14:section name="([^"]*)" id="\{[^}]*\}"/g, (m, nev) => {
        const h = crypto.createHash('md5').update('beeco-ppt:' + nev).digest('hex').toUpperCase();
        return `<p14:section name="${nev}" id="{${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}}"`;
      });
    } else if (/^ppt\/slides\/slide\d+\.xml$/.test(f)) {
      tartalom = phTipusPotlas(diaXml(tartalom), await diaElrendezese(f));
    } else if (f === 'docProps/core.xml') {
      const d = DATUM.toISOString().replace(/\.\d+Z$/, 'Z');
      tartalom = tartalom.replace(/(<dcterms:created[^>]*>)[^<]*/, `$1${d}`).replace(/(<dcterms:modified[^>]*>)[^<]*/, `$1${d}`);
    }
    ki.file(f, tartalom, { date: DATUM, createFolders: false });
  }
  const buf = await ki.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 }, platform: 'UNIX' });
  fs.rmSync(tmp, { recursive: true, force: true });
  return { buf, elrendezesNevek: ['Üres', ...L.map(l => l.title)] };
}

function olvassMd(nevek) {
  const kat = core.data.categorical;
  return `# beeco prezentációs sablon (PowerPoint)

> GENERÁLT (\`node tools/ppt-build.js\`) – ne szerkeszd kézzel. Forrás: \`tokens/*.json\`, \`grafika/katalogus.json\`, \`web/assets/fonts/\`.
> Részletes leírás és szabályok: [\`docs/prezentacio.md\`](../../docs/prezentacio.md).

## 1. Betűk telepítése (egyszer, minden gépen)

A sablon a beeco két betűjét használja: **${FONT_CIM}** (cím, szám, gomb) és **${FONT_TEST}** (minden más szöveg).
Mindkettő ingyenes (SIL Open Font License 1.1). A fájlok: [\`web/assets/fonts/\`](../../web/assets/fonts/)

| Fájl | Mire |
|---|---|
| \`Lalezar-Regular.ttf\` | címek, számok, gombok |
| \`OpenSans-Regular.ttf\`, \`OpenSans-Italic.ttf\` | szöveg |
| \`OpenSans-SemiBold.ttf\` | félkövér kiemelés |
| \`OpenSans-Bold.ttf\`, \`OpenSans-BoldItalic.ttf\` | félkövér szöveg |

* **Windows:** jelöld ki a hat \`.ttf\` fájlt → jobb gomb → **Telepítés mindenki számára** (vagy **Telepítés**). Utána indítsd újra a PowerPointot.
* **Mac:** kattints duplán a fájlokra → **Betűtípus telepítése** (Font Book). Utána indítsd újra a PowerPointot.
* Ha valakinél nincs telepítve, a PowerPoint más betűt tesz a helyére, és elcsúszhat a szöveg.
  **Külső partnernek** küldött diát ezért PDF-ben küldj, vagy mentés előtt kapcsold be: *Fájl → Beállítások → Mentés →
  Betűtípusok beágyazása a fájlba* (a két betű engedi a beágyazást).

## 2. A sablon használata

* Nyisd meg a \`beeco-sablon.potx\`-et (dupla kattintás): a PowerPoint egy **új, névtelen** bemutatót nyit belőle – a sablon nem íródik felül.
* A mintadiák megmutatják az elrendezéseket; a jegyzetekben (Nézet → Jegyzetek) ott a szabály. Ami nem kell, töröld.
* Új dia: **Kezdőlap → Új dia** → válassz elrendezést. Elrendezés cseréje: **Kezdőlap → Elrendezés**.
* Állandó sablonnak: mentsd a \`.potx\`-et a *Dokumentumok → Egyéni Office-sablonok* mappába – utána a *Fájl → Új → Személyes* alatt is ott lesz.

## 3. A legfontosabb szabályok

* Minden doboz, kártya és gomb **szögletes** (nincs lekerekített sarok, kör).
* **Kevés méh:** csak a szuperhős és a sima méh (a sablonban már benne vannak); babaméh és más méh nem.
* **Záródia:** a logó alatt mindig a záró fotó (méhjelmezes biciklis felvonulás) – a helyőrző ikonjával szúrd be.
* **Megszólítás:** intézményi anyagban (önkormányzat, cég, befektető, sajtó, B2B) magázunk, közösségi anyagban tegezünk.
* Telefonos képernyő: sima képernyőkép, keret nélkül. Sales-deck: tartalmas, előadó nélkül is érthető.
* Szám és fenntarthatósági állítás csak forrással.

## 4. Az elrendezések (${nevek.length})

${nevek.map((n, i) => `${i + 1}. ${n}`).join('\n')}

## 5. Színek (a téma színei – a PowerPoint színválasztójában a felső sor)

| Hely | Szín | Hex |
|---|---|---|
| Szöveg/háttér – sötét 1 | ${termek.color.light.ink} (tinta) | \`#${V.ink}\` |
| Szöveg/háttér – világos 1 | ${termek.color.light.surface} (felület) | \`#${V.surface}\` |
| Szöveg/háttér – sötét 2 | ${termek.color.dark.bg} (sötét háttér) | \`#${S.bg}\` |
| Szöveg/háttér – világos 2 | ${termek.color.light.bg} (háttér) | \`#${V.bg}\` |
${kat.slice(0, 6).map((n, i) => `| Kiemelés ${i + 1} | ${n} | \`#${ADAT[i]}\` |`).join('\n')}

A kiemelés-színek a DS adatszínei, ebben a sorrendben – a grafikonok maguktól ezeket kapják.
Szöveg a mézen mindig fekete. A méz az egyetlen hangsúlyszín: ne színezz vele szöveget.
`;
}

async function main() {
  const { buf, elrendezesNevek } = await epit();
  const md = olvassMd(elrendezesNevek);
  if (CHECK) {
    const regi = fs.existsSync(POTX) ? fs.readFileSync(POTX) : null;
    const regiMd = fs.existsSync(OLVASS) ? fs.readFileSync(OLVASS, 'utf8') : null;
    const JSZip = require('jszip');
    const xmlek = async b => { const z = await JSZip.loadAsync(b); const o = {}; for (const f of Object.keys(z.files).sort()) if (/\.(xml|rels)$/.test(f)) o[f] = await z.file(f).async('string'); return o; };
    let hiba = '';
    if (!regi) hiba = 'hiányzik a dist/ppt/beeco-sablon.potx';
    else {
      // A képek tömörítése gépenként eltérhet (sharp/libvips), ezért az XML-részeket hasonlítjuk össze – azokban van minden tokenérték.
      const [a, b] = [await xmlek(regi), await xmlek(buf)];
      const kul = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(f => a[f] !== b[f]);
      if (kul.length) hiba = 'eltér: ' + kul.slice(0, 5).join(', ');
    }
    if (regiMd !== md) hiba = (hiba ? hiba + '; ' : '') + 'eltér: OLVASS.md';
    if (hiba) { console.error(`✗ dist/ppt nem friss (${hiba}). Futtasd: node tools/ppt-build.js`); process.exit(1); }
    console.log('✓ dist/ppt friss');
    return;
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(POTX, buf);
  fs.writeFileSync(OLVASS, md);
  console.log(`✓ ${path.relative(ROOT, POTX)} (${Math.round(buf.length / 1024)} KB, ${elrendezesNevek.length} elrendezés) · ${path.relative(ROOT, OLVASS)}`);
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { PT, IN, V, S, ADAT, FONT_CIM, FONT_TEST };

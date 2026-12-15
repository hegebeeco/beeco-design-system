#!/usr/bin/env node
/* ============================================================
   check-ppt – a PowerPoint-sablon (dist/ppt/beeco-sablon.potx, tools/ppt-build.js) őre
   A frissességet a `node tools/ppt-build.js --check` nézi; ez a teszt azt, hogy a kész fájl a DS szabályait követi:
   - sablon (.potx) a tartalomtípusa, és megvannak az elrendezések, a várt néven és sorrendben;
   - a téma színei a tokenek (tinta, felület, sötét háttér, háttér, a kategória-adatszínek), betűi a Lalezar és az Open Sans;
   - „csak tokenek”: minden kiírt szín a DS palettájából való, minden betű Lalezar / Open Sans (vagy a téma betűje);
   - 12 px (= 15 pt) alatt nincs szöveg az elrendezéseken és a diákon;
   - a szöveg nyelve magyar (helyesírás-ellenőrzés), és nincs benne helykitöltő szemét (lorem, TODO, xxx);
   - a telepítendő betűk (TTF) és a licencük ott vannak a web/assets/fonts/ alatt.
   ============================================================ */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const POTX = path.join(ROOT, 'dist/ppt/beeco-sablon.potx');
const hibak = [];
const hiba = m => hibak.push(m);

const ELRENDEZESEK = ['Üres', 'Cím', 'Fejezet', 'Tartalom + kiemelés', 'Csak cím', 'Két hasáb', 'Nagy számok', 'Grafikon + magyarázat',
  'Táblázat', 'Kép + szöveg', 'Teljes kép', 'Méhes kiemelés', 'Zárás', 'Cím – sötét', 'Fejezet – sötét', 'Zárás – sötét'];
const BETUK = ['Lalezar-Regular.ttf', 'OpenSans-Regular.ttf', 'OpenSans-Italic.ttf', 'OpenSans-SemiBold.ttf', 'OpenSans-Bold.ttf', 'OpenSans-BoldItalic.ttf',
  'OFL-Lalezar.txt', 'OFL-OpenSans.txt'];

async function main() {
  let JSZip;
  try { JSZip = require('jszip'); } catch { console.log('check-ppt: nincs jszip (npm ci) – kihagyva'); return; }
  if (!fs.existsSync(POTX)) { console.log('check-ppt: 1 hiba\n- hiányzik a dist/ppt/beeco-sablon.potx (node tools/ppt-build.js)'); process.exit(1); }
  const { V, S, ADAT, FONT_CIM, FONT_TEST } = require('../tools/ppt-build.js');
  const core = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens/core.json'), 'utf8'));
  const PALETTA = new Set(Object.values(core.color).map(h => h.replace('#', '').toUpperCase()));

  const z = await JSZip.loadAsync(fs.readFileSync(POTX));
  const xml = {};
  for (const f of Object.keys(z.files)) if (/\.(xml|rels)$/.test(f)) xml[f] = await z.file(f).async('string');

  // 1) sablon-tartalomtípus
  if (!/presentationml\.template\.main\+xml/.test(xml['[Content_Types].xml'] || '')) hiba('a fájl nem PowerPoint-sablon (.potx tartalomtípus hiányzik)');

  // 2) elrendezések név szerint, a mester sorrendjében
  const mester = xml['ppt/slideMasters/slideMaster1.xml'] || '';
  const mesterRels = xml['ppt/slideMasters/_rels/slideMaster1.xml.rels'] || '';
  const ridCel = Object.fromEntries([...mesterRels.matchAll(/Id="(rId\d+)"[^>]*Target="\.\.\/slideLayouts\/(slideLayout\d+\.xml)"/g)].map(m => [m[1], m[2]]));
  const sorrend = [...mester.matchAll(/<p:sldLayoutId [^>]*r:id="(rId\d+)"/g)].map(m => ridCel[m[1]]);
  const nevek = sorrend.map(f => ((xml['ppt/slideLayouts/' + f] || '').match(/<p:cSld name="([^"]*)"/) || [])[1]);
  if (JSON.stringify(nevek) !== JSON.stringify(ELRENDEZESEK)) hiba(`elrendezések: ${JSON.stringify(nevek)} – várt: ${JSON.stringify(ELRENDEZESEK)}`);

  // 3) téma: színek és betűk a tokenekből
  const tema = xml['ppt/theme/theme1.xml'] || '';
  const vart = { dk1: V.ink, lt1: V.surface, dk2: S.bg, lt2: V.bg, accent1: ADAT[0], accent2: ADAT[1], accent3: ADAT[2], accent4: ADAT[3], accent5: ADAT[4], accent6: ADAT[5] };
  for (const [k, v] of Object.entries(vart)) {
    const m = tema.match(new RegExp(`<a:${k}><a:srgbClr val="([0-9A-F]{6})"`));
    if (!m || m[1] !== v) hiba(`téma ${k}: ${m ? m[1] : 'nincs'} – várt: ${v}`);
  }
  if (!tema.includes(`<a:majorFont><a:latin typeface="${FONT_CIM}"`)) hiba(`téma: a címsor betűje nem ${FONT_CIM}`);
  if (!tema.includes(`<a:minorFont><a:latin typeface="${FONT_TEST}"`)) hiba(`téma: a szöveg betűje nem ${FONT_TEST}`);

  // 4) csak tokenek, betűméret-minimum, nyelv, szemét – az elrendezéseken, a mesteren, a diákon és a grafikonokon
  const BETU_OK = new Set([FONT_CIM, FONT_TEST, '+mj-lt', '+mn-lt', '+mj-ea', '+mn-ea', '+mj-cs', '+mn-cs', '']);
  const minSz = Math.round(core.minTextSize * 1.25 * 100);   // 12 px → 15 pt → sz="1500"
  for (const [f, t] of Object.entries(xml)) {
    if (!/^ppt\/(slides|slideLayouts|slideMasters|charts)\/[^/]+\.xml$/.test(f)) continue;
    for (const m of t.matchAll(/<a:srgbClr val="([0-9A-Fa-f]{6})"/g)) if (!PALETTA.has(m[1].toUpperCase())) hiba(`${f}: nem DS-szín: #${m[1]}`);
    for (const m of t.matchAll(/<a:(?:latin|ea|cs) typeface="([^"]*)"/g)) if (!BETU_OK.has(m[1])) hiba(`${f}: nem DS-betű: ${m[1]}`);
    for (const m of t.matchAll(/<a:buFont typeface="([^"]*)"/g)) if (m[1] !== 'Arial') hiba(`${f}: a felsorolásjel betűje ${m[1]} (Arial kell, hogy mindenhol meglegyen)`);
    if (/lang="(?!hu-HU)[^"]*"/.test(t)) hiba(`${f}: nem magyar nyelvű szöveg (lang ≠ hu-HU)`);
    if (/\b(lorem|ipsum|TODO)\b|\bx{3,}\b/i.test(t.replace(/<[^>]+>/g, ' '))) hiba(`${f}: helykitöltő szöveg (lorem / TODO / xxx)`);
    // szögletes konténerek (Kristóf szabálya): csak téglalap és vonal – nincs lekerekített sarok, kör, kerek pirula
    for (const m of t.matchAll(/<a:prstGeom prst="([^"]+)"/g)) if (!['rect', 'line'].includes(m[1])) hiba(`${f}: nem szögletes alakzat (${m[1]}) – a deckben minden doboz szögletes`);
    if (f.startsWith('ppt/charts/')) continue;   // a grafikon betűmérete a c: névtérben van, a sz ott is pont × 100
    if (f.startsWith('ppt/slideMasters/')) continue;  // a mester otherStyle-ja a PowerPoint alapja (pl. táblázat-cella), nem a sablon szövege
    for (const m of t.matchAll(/\ssz="(\d+)"/g)) if (+m[1] < minSz) hiba(`${f}: ${+m[1] / 100} pt betű – a legkisebb ${minSz / 100} pt (12 px)`);
  }
  for (const [f, t] of Object.entries(xml)) {
    if (!f.startsWith('ppt/charts/')) continue;
    for (const m of t.matchAll(/<a:defRPr[^>]*\ssz="(\d+)"/g)) if (+m[1] < minSz) hiba(`${f}: ${+m[1] / 100} pt grafikon-felirat – a legkisebb ${minSz / 100} pt`);
  }

  // 4/b) a záródián a logó alatt mindig ott a záró fotó helye (képhelyőrző „foto”)
  for (const [f, t] of Object.entries(xml)) {
    if (!/^ppt\/slideLayouts\/[^/]+\.xml$/.test(f)) continue;
    const nev = (t.match(/<p:cSld name="([^"]+)"/) || [])[1] || '';
    if (nev.startsWith('Zárás') && !(t.match(/<p:sp>(?:(?!<\/p:sp>)[\s\S])*<\/p:sp>/g) || []).some(sp => /\sname="foto"/.test(sp) && /<p:ph\s[^>]*type="pic"/.test(sp))) hiba(`${f} (${nev}): hiányzik a záró fotó képhelyőrzője („foto”)`);
  }

  // 5) a telepítendő betűk és licencük
  for (const b of BETUK) if (!fs.existsSync(path.join(ROOT, 'web/assets/fonts', b))) hiba(`hiányzik: web/assets/fonts/${b}`);
  if (!fs.existsSync(path.join(ROOT, 'dist/ppt/OLVASS.md'))) hiba('hiányzik: dist/ppt/OLVASS.md');

  if (hibak.length) { console.log(`check-ppt: ${hibak.length} hiba\n- ` + [...new Set(hibak)].slice(0, 40).join('\n- ')); process.exit(1); }
  const diak = Object.keys(xml).filter(f => /^ppt\/slides\/slide\d+\.xml$/.test(f)).length;
  console.log(`check-ppt: rendben – ${nevek.length} elrendezés, ${diak} mintadia, téma a tokenekből, csak DS-szín és -betű, ≥ ${minSz / 100} pt, magyar nyelv`);
}
main().catch(e => { console.error(e); process.exit(1); });

#!/usr/bin/env node
// ============================================================
//  F TÁRGY-ÖNTESZT (Kristóf kérése, 2026-12-11): minden F tárgy mérése és DS-pontszáma, tárgyanként egy csiszolási javaslattal.
//
//  node tools/f-onteszt.js                          a katalógus minden F tárgya (első változat), önmagában
//  node tools/f-onteszt.js --csoport "F háló"       csak a csoportnév-részlethez illő tárgyak
//  node tools/f-onteszt.js --terkep <térkép.json>   a játékbeli helyükön is: padló/fal tónus, szomszédok, a hely mérete (a térkép formája lent)
//  --md <fájl> / --json <fájl>                      jelentés fájlba (különben a konzolra)
//
//  Térkép (a játék adja, pl. beeco-szelektalj/tools/f-onteszt-terkep.json):
//  { "haz":"<haz.json útvonala a térképhez képest>", "szobak":{ "halo":{ "padlo":"#988265", "fal":"#F6EED8" } },
//    "tipusok":{ "bed":{ "model":"bed", "opts":{}, "szobankent":{ "gyerek":{ "model":"kidsBed" } } } } }
//  Pontozás (100-ból): a levonások és a javaslat a `pontoz` függvényben; 90+ kész · 75–89 csiszolható · 75 alatt javítandó.
//  Csak olvas. A mérések: tools/f-onteszt-lib.js.
// ============================================================
'use strict';
const fs = require('fs'), path = require('path'), L = require('./f-onteszt-lib.js');
const ROOT = path.join(__dirname, '..'), WEB = path.join(ROOT, 'web'), J = p => path.join(WEB, 'js', p);
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

// ---- a kit betöltése: ugyanaz a require-sor, mint a tests/check-3d.js-ben (onnan olvassuk, így mindig szinkronban van) ----
const src = fs.readFileSync(path.join(ROOT, 'tests', 'check-3d.js'), 'utf8');
const blokk = src.slice(src.indexOf('globalThis.DS ='), src.indexOf('// a hívás-szöveg'));
new Function('require', 'J', 'globalThis', blokk.replace(/^const CAT = /m, 'globalThis.__CAT = '))(require, J, globalThis);
// névütközés: ugyanaz a builder-név két fájl Object.assign(FM, …) sorában (a későbbi felülírja a korábbit)
const nevek = new Map();
for(const f of fs.readdirSync(J('3d')).filter(n => /^f-.*\.js$/.test(n))){ const t = fs.readFileSync(J('3d/' + f), 'utf8');
  for(const b of t.match(/Object\.assign\(FM, \{[^}]*\}/g) || []) for(const n of b.replace(/^[^{]*\{/, '').split(',').map(x => x.trim().split(':')[0]).filter(Boolean)) (nevek.get(n) || nevek.set(n, []).get(n)).push(f); }
const utkozes = [...nevek].filter(([, l]) => new Set(l).size > 1).map(([n, l]) => n + ' (' + [...new Set(l)].join(', ') + ')');
const CAT = globalThis.__CAT, F = globalThis.F_STYLE, FM = globalThis.F_MODELS;
L.figyelo(F.K);
const tokenek = Object.entries(Object.assign({}, F.BASE, { CREAM:F.CREAM, INK:F.INK })).filter(([n]) => !['honey', 'blossom'].includes(n)).map(([nev, hex]) => ({ nev, lab:L.lab(hex) }));
const CTX = { tokenek, honey:F.BASE.honey };

const hivas = call => { const m = /F_MODELS\.(\w+)\(F_STYLE\.K(?:,\s*([\s\S]*))?\)\s*$/.exec(call || ''); return m ? { nev:m[1], opts:m[2] ? new Function('return ' + m[2])() : {} } : null; };
const forgat = (meret, face) => (face === 'e' || face === 'w') ? [meret[2], meret[1], meret[0]] : meret;   // [X, Y, Z] → a játék szerinti X/Z

// ---- a rig ellenőrzése: nyugalomban ugyanannyi lap, nyitva nem lóg bele a testbe ----
function rigMer(nev, opts){
  const R = FM[nev + 'Rig']; if(typeof R !== 'function') return null;
  let r; try{ r = R(F.K, opts); }catch(e){ return { hiba:e.message }; }
  const body = L.haromszogek(r.body), zartEl = [];
  (r.body.__el || []).forEach((e, i) => { const T = body.filter(t => t.el === i); if(L.zart(T)) zartEl.push({ T, D:L.doboz(T) }); });
  let tris = r.body.stats().tris, belelog = 0;
  for(const p of r.parts || []){
    tris += p.model.stats().tris;
    const a = (p.kind === 'rot' ? p.to * Math.PI / 180 : 0), ax = { x:0, y:1, z:2 }[p.axis], c = Math.cos(a), s = Math.sin(a);
    const tr = q => { const v = q.slice(); if(p.kind === 'rot'){ const i = (ax + 1) % 3, j = (ax + 2) % 3, x = v[i], y = v[j]; v[i] = x * c - y * s; v[j] = x * s + y * c; }
      if(p.kind === 'slide') v[ax] += p.to; return [v[0] + p.pivot[0], v[1] + p.pivot[1], v[2] + p.pivot[2]]; };
    if(p.kind === 'rot' || p.kind === 'slide') for(const t of L.haromszogek(p.model)){ const cen = tr(t.cen);
      if(zartEl.some(z => cen.every((v, i) => v > z.D.lo[i] && v < z.D.hi[i]) && L.bent(cen, z.T))) belelog++; }
  }
  return { reszek:(r.parts || []).map(p => p.id + ':' + p.kind), tris, belelog };
}

// ---- pontozás és javaslat ----
// Tudatos kivétel a palettaszabály alól (indokkal): a szelektív sarok kukái a Szelektálj! saját színei (jatek-adat.js GAME_DATA.bins)
const KIVETEL = { sortingStation:['#1AA85A', '#3F7FD6', '#D23B3B', '#F5B301'] };
function pontoz(m, k, k0){
  const le = [], j = (pont, mi, javas) => le.push({ pont, mi, javas });
  if(m.tris > 2000) j(20, m.tris + ' △ (keret 2000)', 'egyszerűsítsd: kevesebb oldalú henger, a takart és az apró elemek el');
  else if(m.tris > 1500) j(4, m.tris + ' △ (közel a kerethez)', 'a hengerek oldalszáma (8) vagy az apró díszek csökkenthetők');
  if(m.szin > 8) j(10, m.szin + ' szín (keret 8)', 'vonj össze két közeli árnyalatot');
  if(m.elem > 25) j(6, m.elem + ' elem (cél ≤ 25)', 'egymás melletti hasábok összevonhatók egy elembe');
  if(m.elfajult) j(5, m.elfajult + ' elfajult lap', 'a nulla területű lapok kihagyhatók (méretezés 0-val?)');
  if(m.zharc) j(m.zharc > 4 ? 12 : 6, m.zharc + ' z-harc (' + m.zSzin.join(', ') + ')', 'az egymást fedő lapok közül az egyiket told el 0,005–0,01-gyel, vagy hagyd el a takartat');
  if(m.rejtett > 120) j(m.rejtett > 300 ? 8 : 4, m.rejtett + ' rejtett △ (' + Math.round(m.rejtettArany * 100) + '% felület)', 'a más elem belsejébe lógó vagy rajta fekvő, nem látszó részt rövidítsd / hagyd el');
  const kivul = m.kivul.filter(h => !(KIVETEL[k0] || []).some(x => h.startsWith(x)));
  if(kivul.length) j(Math.min(12, 4 * kivul.length), 'palettán kívül: ' + kivul.join(', '), 'cseréld a legközelebbi F tokenre vagy két token keverékére');
  if(m.mez.length) j(25, 'méz-közeli szín: ' + m.mez.join(', '), 'a méz a játékfelület kiemelése; a tárgyon olíva, terrakotta vagy krém legyen');
  if(m.belsoDL != null && m.belsoDL < 6) j(4, 'a két fő szín tónusa közel (ΔL* ' + m.belsoDL + ')', 'a fő részek között legyen ≥ 10 L*, hogy a forma olvasható legyen');
  if(k){
    if(k.lepcso != null && k.lepcso < 15) j(Math.min(24, 2 * (15 - k.lepcso)), 'tónuslépcső a ' + k.mihez + 'tól ' + k.lepcso + ' L* (cél 15)', k.lepcsoJav);
    if(k.elteres > 0.15) j(8, 'a helyéhez képest ' + Math.round(k.elteres * 100) + '% méreteltérés (' + k.mertTengely + ')', 'igazítsd a haz.json helyéhez (vagy a helyet a modellhez)');
    if(k.szomszed && k.szomszed.dE < 8) j(6, 'összeolvad: ' + k.szomszed.nev + ' (ΔE ' + k.szomszed.dE + ')', 'a fő színe térjen el a mellette állóétól (≥ 10 ΔE)');
  }
  if(m.rig && m.rig.belelog) j(6, 'nyitva ' + m.rig.belelog + ' lap a testbe lóg', 'a mozgó rész útja legyen szabad (fiók: belső tér, ajtó: a zsanér kívül)');
  if(m.rig && m.rig.hiba) j(10, 'a rig nem épül meg', m.rig.hiba);
  const pont = Math.max(0, 100 - le.reduce((a, x) => a + x.pont, 0));
  let javaslat = le.sort((a, b) => b.pont - a.pont).slice(0, 2).map(x => x.javas).join('; ');
  if(!javaslat){   // nincs levonás: a leggyengébb mutató csiszolása
    if(k && k.lepcso != null && k.lepcso < 20) javaslat = 'a tónuslépcső épp elég (' + k.lepcso + ' L*); egy árnyalattal nagyobb különbség biztosabb';
    else if(m.dobozos > 0.97 && m.elem >= 4) javaslat = 'nagyon dobozos (' + Math.round(m.dobozos * 100) + '% tengelyirányú lap): egy-két letört él vagy lekerekítés lágyítaná';
    else if(m.tris > 1000) javaslat = 'rendben; a ' + m.tris + ' △ még csökkenthető, ha sok van belőle a jelenetben';
    else if(m.szin >= 7) javaslat = 'rendben; ' + m.szin + ' szín – egy összevonás nyugodtabbá tenné';
    else javaslat = 'nincs teendő; legfeljebb egy apró, történetet mesélő részlet (állapot a tárgyon) gazdagítaná';
  }
  return { pont, minosites:pont >= 90 ? 'kész' : pont >= 75 ? 'csiszolható' : 'javítandó', levonas:le.map(x => '−' + x.pont + ' ' + x.mi), javaslat };
}

// ---- a tárgyak összegyűjtése ----
const csoport = arg('--csoport'), terkepUt = arg('--terkep'), sorok = [];
function egy(cim, nev, opts, kornyezet){
  let m; try{ m = FM[nev](F.K, opts || {}); }catch(e){ sorok.push({ cim, nev, hiba:e.message }); return; }
  const r = L.mer(m, CTX); r.rig = rigMer(nev, opts || {});
  sorok.push(Object.assign({ cim, nev }, r, { kornyezet }, pontoz(r, kornyezet && kornyezet(r), nev)));
}
if(terkepUt){
  const T = JSON.parse(fs.readFileSync(terkepUt, 'utf8')), H = JSON.parse(fs.readFileSync(path.resolve(path.dirname(terkepUt), T.haz), 'utf8'));
  // a játék betöltéskor F alatt igazított helyei (pl. okoshaz-f-lakas.js OH_F_LAKAS_ELTOL): [szoba, típus, régi x, régi z, új mezők]
  for(const [room, type, x, z, uj] of T.igazitas || []){ const f = H.furniture.find(v => v.room === room && v.type === type && Math.abs(v.x - x) < 0.01 && Math.abs(v.z - z) < 0.01); if(f) Object.assign(f, uj); }
  const elemek = H.furniture.filter(f => T.szobak[f.room] && T.tipusok[f.type]).map(f => {
    const t = T.tipusok[f.type], s = Object.assign({}, t, (t.szobankent || {})[f.room]);
    return { f, model:s.model, opts:Object.assign({}, s.opts, s.wOpt ? { [s.wOpt]:(f.face === 'e' || f.face === 'w') ? f.d : f.w } : {}) };
  }).filter(e => typeof FM[e.model] === 'function');
  const foSzin = new Map(elemek.map(e => { try{ return [e, L.mer(FM[e.model](F.K, e.opts), CTX)]; }catch(x){ return [e, null]; } }));
  for(const e of elemek){
    const f = e.f, sz = T.szobak[f.room], tip = T.tipusok[f.type], alap = tip.alap || (f.wall ? 'fal' : (f.y || 0) > 0.05 ? 'nincs' : 'padlo'), falon = alap === 'fal';
    const face = tip.face === 'hosszabb' ? (f.w >= f.d ? 'n' : 'e') : f.face;
    egy(f.room + ' · ' + f.type, e.model, e.opts, m => {
      const alapLab = L.lab(parseInt((falon ? sz.fal : sz.padlo).slice(1), 16)), lepcso = alap === 'nincs' ? null : Math.round(Math.abs(m.foLab[0] - alapLab[0]));
      // a hely mérete: alapból csak a talp (a haz.json h-ja sokszor az ütköző, nem a tárgy magassága); a térkép „magassag”: true-val a magasság is
      const mm = forgat(m.meret, face), cel = [f.w, tip.magassag ? f.h : 0, f.d], tengely = ['szél', 'mag', 'mély'];
      let elteres = 0, mertTengely = '';
      cel.forEach((c, i) => { if(!c || falon && i === 2 || tip.meret === false) return; const d = Math.abs(mm[i] - c) / c; if(d > elteres){ elteres = d; mertTengely = tengely[i] + ' ' + mm[i] + ' / ' + c; } });
      let szomszed = null;
      const kesz = (T.keszletek || []).find(k => k.includes(f.type));
      for(const o of elemek){ if(o === e || o.model === e.model || (kesz && kesz.includes(o.f.type)) || o.f.room !== f.room || Math.hypot(o.f.x - f.x, o.f.z - f.z) > 3 || !foSzin.get(o)) continue;
        const d = +L.dE(m.foLab, foSzin.get(o).foLab).toFixed(0); if(!szomszed || d < szomszed.dE) szomszed = { nev:o.f.type, dE:d }; }
      return { mihez:falon ? 'fal' : 'padló', lepcso, lepcsoJav:'a fő tömeg (' + m.foHex + ', L* ' + m.foL + ') ' + (m.foL > alapLab[0] && alapLab[0] + 15 <= 100 || alapLab[0] - 15 < 0 ? 'világosabb legyen: L* ≥ ' + Math.round(alapLab[0] + 15) : 'sötétebb legyen: L* ≤ ' + Math.round(alapLab[0] - 15)) + ', vagy kapjon sötétebb keretet/árnyékoló élt',
        elteres, mertTengely, szomszed };
    });
  }
}else{
  for(const it of CAT.LIST){
    if(it.style !== 'F' || it.scene || (csoport && !it.group.includes(csoport))) continue;
    const h = hivas(it.variants[0] && it.variants[0].call); if(!h || typeof FM[h.nev] !== 'function') continue;
    egy(it.group.replace(/ \(Méz és olíva\)/, '') + ' · ' + it.name, h.nev, h.opts, null);
  }
}

// ---- jelentés ----
const jo = sorok.filter(s => !s.hiba), atlag = jo.length ? Math.round(jo.reduce((a, s) => a + s.pont, 0) / jo.length) : 0;
const db = k => jo.filter(s => s.minosites === k).length;
const md = ['# F tárgy-önteszt', '', ...(utkozes.length ? ['**Névütközés (a későbbi fájl felülírja a korábbit):** ' + utkozes.join(' · '), ''] : []), `${jo.length} tárgy · átlag DS-pont **${atlag}** · kész ${db('kész')} · csiszolható ${db('csiszolható')} · javítandó ${db('javítandó')}` + (sorok.length - jo.length ? ` · nem épült meg ${sorok.length - jo.length}` : ''), '',
  '| tárgy | DS | △ | szín | elem | fő szín (L*) | levonás | javaslat |', '|---|---|---|---|---|---|---|---|',
  ...jo.sort((a, b) => a.pont - b.pont).map(s => `| ${s.cim} (\`${s.nev}\`${s.rig ? ', rig: ' + (s.rig.reszek || []).join(' ') : ''}) | ${s.pont} ${s.minosites} | ${s.tris} | ${s.szin} | ${s.elem} | ${s.foHex} (${s.foL}) | ${s.levonas.join('; ') || '–'} | ${s.javaslat} |`),
  ...sorok.filter(s => s.hiba).map(s => `| ${s.cim} (\`${s.nev}\`) | – | | | | | nem épül meg: ${s.hiba} | |`)].join('\n');
if(arg('--md')) fs.writeFileSync(arg('--md'), md + '\n');
if(arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(sorok.map(s => Object.assign({}, s, { foLab:undefined, kornyezet:undefined })), null, 1));
if(!arg('--md')) console.log(md); else console.log(md.split('\n').slice(0, 3).join('\n') + '\n→ ' + arg('--md'));

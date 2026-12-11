// ============================================================
//  F TÁRGY-ÖNTESZT – a mérések (Kristóf kérése, 2026-12-11: „minden tárgynál legyen self teszt”)
//
//  Egy F modellen (F_MODELS.<név>(K, opts)) mér: hatékonyság (háromszög, elem, rejtett háromszög), hiba (elfajult lap,
//  z-harc = két különböző színű, egy síkban fekvő, egymást fedő lap), önmetszés (más elem belsejébe lógó rész), szín
//  (darab, a DS-palettától való távolság – a tokenek és kettejük keveréke számít „tokenből”, méz-közeli szín), tónus
//  (a fő tömeg L*-a, belső tónuskülönbség), forma (befoglaló méret, tengelyirányú lapok aránya). A szobába illesztés
//  (padló, fal, szomszédok, hely) a f-onteszt.js dolga. Csak olvas, nem rajzol.
// ============================================================
'use strict';

// ---- szín: hex → L*a*b* (D65), ΔE76, pont–szakasz távolság Lab-térben ----
const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
function lab(hex){
  const r = lin(hex >> 16 & 255), g = lin(hex >> 8 & 255), b = lin(hex & 255);
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
function segDist(p, a, b){
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / l2)) : 0;
  return dE(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t]);
}
const hexStr = h => '#' + h.toString(16).padStart(6, '0').toUpperCase();

// ---- a K.model() figyelése: elemenként (add-hívásonként) a háromszögek tartománya ----
function figyelo(K){
  if(K.__onteszt) return; K.__onteszt = true;
  const mk = K.model;
  K.model = function(){
    const m = mk.call(K), add = m.add; m.__el = [];
    m.add = function(tris, o){
      const elotte = new Map([...m.groups()].map(([k, v]) => [k, v.length])), r = add.call(this, tris, o);
      for(const [k, v] of m.groups()){ const b = elotte.get(k) || 0; if(v.length > b) m.__el.push({ k, s:b, e:v.length }); }
      return r;
    };
    return m;
  };
}

// ---- geometria ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
function haromszogek(m){   // [{ p:[a,b,c], k:szín, el:elem, n, area, cen }]
  const el = m.__el || [], out = [], byKey = new Map();
  el.forEach((e, i) => { for(let j = e.s; j < e.e; j++) byKey.set(e.k + '|' + j, i); });
  for(const [k, tris] of m.groups()) tris.forEach((p, j) => {
    const c = cross(sub(p[1], p[0]), sub(p[2], p[0])), a2 = len(c);
    out.push({ p, k, el:byKey.has(k + '|' + j) ? byKey.get(k + '|' + j) : -1, n:a2 ? c.map(v => v / a2) : [0, 0, 0], area:a2 / 2,
      cen:[(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3, (p[0][2] + p[1][2] + p[2][2]) / 3] });
  });
  return out;
}
function doboz(T){ const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for(const t of T) for(const q of t.p) for(let i = 0; i < 3; i++){ lo[i] = Math.min(lo[i], q[i]); hi[i] = Math.max(hi[i], q[i]); } return { lo, hi }; }
// zárt-e az elem (minden él pontosan kétszer szerepel) – csak zárt elem belsejéről beszélhetünk
const kulcs = q => q.map(v => Math.round(v * 1e4)).join(',');
function zart(T){ const e = new Map(); for(const t of T) for(let i = 0; i < 3; i++){ const a = kulcs(t.p[i]), b = kulcs(t.p[(i + 1) % 3]), k = a < b ? a + '|' + b : b + '|' + a; e.set(k, (e.get(k) || 0) + 1); }
  for(const v of e.values()) if(v !== 2) return false; return e.size > 0; }
// pont egy zárt háromszöghalmaz belsejében (sugár +X felé, paritás; kicsit ferde sugár, hogy élt ne találjon)
function bent(pt, T){
  const d = [1, 0.000123, 0.000271]; let n = 0;
  for(const t of T){ const [a, b, c] = t.p, e1 = sub(b, a), e2 = sub(c, a), h = cross(d, e2), det = dot(e1, h); if(Math.abs(det) < 1e-12) continue;
    const s = sub(pt, a), u = dot(s, h) / det; if(u < 0 || u > 1) continue; const q = cross(s, e1), v = dot(d, q) / det; if(v < 0 || u + v > 1) continue;
    if(dot(e2, q) / det > 1e-6) n++; }
  return n % 2 === 1;
}
// két egy síkban fekvő háromszög közös területe (a domináns tengelyre vetítve, Sutherland–Hodgman vágás; a vetítés torzítását a normál javítja)
function fed2(A, B, n){
  const ax = Math.abs(n[0]) > Math.abs(n[1]) ? (Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2) : (Math.abs(n[1]) > Math.abs(n[2]) ? 1 : 2);
  const P = t => t.map(q => [q[(ax + 1) % 3], q[(ax + 2) % 3]]), ter = p => { let a = 0; for(let i = 0; i < p.length; i++){ const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return a / 2; };
  let poly = P(A); const b = P(B), sb = Math.sign(ter(b)) || 1;
  for(let i = 0; i < 3 && poly.length; i++){
    const e0 = b[i], e1 = b[(i + 1) % 3], bel = q => sb * ((e1[0] - e0[0]) * (q[1] - e0[1]) - (e1[1] - e0[1]) * (q[0] - e0[0])) >= 0, out = [];
    for(let k = 0; k < poly.length; k++){ const c = poly[k], p = poly[(k + poly.length - 1) % poly.length], ci = bel(c), pi = bel(p);
      if(ci !== pi){ const dx = c[0] - p[0], dy = c[1] - p[1], ex = e1[0] - e0[0], ey = e1[1] - e0[1], den = dx * ey - dy * ex;
        if(Math.abs(den) > 1e-12){ const t = ((e0[0] - p[0]) * ey - (e0[1] - p[1]) * ex) / den; out.push([p[0] + dx * t, p[1] + dy * t]); } }
      if(ci) out.push(c); }
    poly = out;
  }
  return poly.length >= 3 ? Math.abs(ter(poly)) / Math.max(Math.abs(n[ax]), 1e-6) : 0;
}

// ---- egy modell mérése ----
function mer(m, ctx){
  ctx = ctx || {};
  const T = haromszogek(m), el = m.__el || [], st = m.stats(), D = doboz(T), meret = D.hi.map((v, i) => +(v - D.lo[i]).toFixed(2));
  const elfajult = T.filter(t => t.area < 1e-7).length;
  // önmetszés: zárt elem belsejébe eső háromszög-középpontok (rejtett, fölösleges lap) + az érintett elempárok
  const elT = el.map((e, i) => T.filter(t => t.el === i)), elD = elT.map(doboz), elZ = elT.map(zart);
  let rejtett = 0, rejtettTer = 0; const parok = new Set();
  for(const t of T){ if(t.el < 0 || t.area < 1e-7) continue;
    const c = t.cen.map((v, i) => v + t.n[i] * 0.003);   // a lap síkja fölött kicsivel: a más elemen FEKVŐ lap is rejtett (alulról nem látszik), a mellette állóé nem
    for(let j = 0; j < el.length; j++){ if(j === t.el || !elZ[j]) continue; const d = elD[j];
      if(c[0] < d.lo[0] || c[0] > d.hi[0] || c[1] < d.lo[1] || c[1] > d.hi[1] || c[2] < d.lo[2] || c[2] > d.hi[2]) continue;
      if(bent(c, elT[j])){ rejtett++; rejtettTer += t.area; parok.add(Math.min(t.el, j) + '-' + Math.max(t.el, j)); break; } } }
  // z-harc: különböző színű, különböző elemhez tartozó, egy síkban fekvő, egymást fedő lapok
  const sik = new Map();
  for(const t of T){ if(t.area < 1e-6) continue; const d = dot(t.n, t.p[0]), k = t.n.map(v => Math.round(v * 200)).join(',') + '|' + Math.round(d * 500);
    if(!sik.has(k)) sik.set(k, []); sik.get(k).push(t); }
  let zharc = 0; const zSzin = new Set();
  for(const L of sik.values()) for(let i = 0; i < L.length; i++) for(let j = i + 1; j < L.length; j++){
    const a = L[i], b = L[j]; if(a.k === b.k || a.el === b.el || dot(a.n, b.n) < 0.9999 || Math.abs(dot(a.n, a.p[0]) - dot(b.n, b.p[0])) > 0.001) continue;
    if(fed2(a.p, b.p, a.n) > 4e-4){ zharc++; zSzin.add([a.k, b.k].map(k => hexStr(+k || parseInt(String(k).replace('#', ''), 16))).sort().join('↔')); } }
  // szín és tónus (terület szerint súlyozva)
  const ter = new Map(); for(const t of T) ter.set(t.k, (ter.get(t.k) || 0) + t.area);
  const osszTer = [...ter.values()].reduce((a, b) => a + b, 0) || 1;
  const szinek = [...ter.entries()].sort((a, b) => b[1] - a[1]).map(([k, a]) => { const hex = +k || parseInt(String(k).replace('#', ''), 16); return { hex, lab:lab(hex), arany:a / osszTer }; });
  const tok = ctx.tokenek || [], honey = ctx.honey != null ? lab(ctx.honey) : null;
  for(const s of szinek){
    let best = Infinity, nev = '';
    for(const t of tok){ const d = dE(s.lab, t.lab); if(d < best){ best = d; nev = t.nev; } }
    for(let i = 0; i < tok.length; i++) for(let j = i + 1; j < tok.length; j++){ const d = segDist(s.lab, tok[i].lab, tok[j].lab); if(d < best){ best = d; nev = tok[i].nev + '+' + tok[j].nev; } }
    s.token = nev; s.tav = +best.toFixed(1);
    s.mez = !!honey && dE(s.lab, honey) < 18 && !/binYellow/.test(nev);
  }
  const fo = szinek[0] || { lab:[0, 0, 0] }, masod = szinek[1];
  const Lsuly = szinek.reduce((a, s) => a + s.lab[0] * s.arany, 0);
  // forma: tengelyirányú lapok aránya (dobozosság), külön irányok száma
  let tengely = 0; const iranyok = new Set();
  for(const t of T){ if(Math.max(...t.n.map(Math.abs)) > 0.995) tengely += t.area; iranyok.add(t.n.map(v => Math.round(v * 10)).join(',')); }
  return {
    tris:st.tris, szin:st.materials, elem:el.length, elfajult, rejtett, rejtettArany:+(rejtettTer / osszTer).toFixed(3), metszoPar:parok.size,
    zharc, zSzin:[...zSzin].slice(0, 3), meret, foHex:hexStr(fo.hex || 0), foL:+fo.lab[0].toFixed(0), foArany:+(fo.arany || 0).toFixed(2),
    belsoDL:masod ? +Math.abs(fo.lab[0] - masod.lab[0]).toFixed(0) : null, Lsuly:+Lsuly.toFixed(0),
    palettan:szinek.filter(s => s.tav <= 10).length, kivul:szinek.filter(s => s.tav > 10).map(s => hexStr(s.hex) + ' (' + s.tav + ')'), mez:szinek.filter(s => s.mez).map(s => hexStr(s.hex)),
    dobozos:+(tengely / osszTer).toFixed(2), irany:iranyok.size, foLab:fo.lab
  };
}

module.exports = { lab, dE, hexStr, figyelo, haromszogek, doboz, bent, zart, mer };

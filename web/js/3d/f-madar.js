// ============================================================
//  F MADÁR I. – MME-ODÚK – A, B, C, D típusú odú az MME hiteles méretei és barkácsrajza szerint (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a méretek MME-adatok, a modell formája (arányok, színek) a beeco javaslata. Új builder; a régi nestBox (f-kert-elohely.js) VÁLTOZATLAN.
//  Források: [T] mme.hu/sites/default/files/2024-08/odutipus_tablazat.pdf · [F] „Bújj be!” füzet (mme.hu/sites/default/files/2023-09/vegleges_fuzet.pdf, 2. oldal: „Üssük össze!”, „Barkácsolt odú, egyszerűen”).
//  LÉPTÉK: 1 egység = 0,5 m → 1 cm = 0,02 egység. A deszka 2,2 cm = 0,044 egység. Minden méret a kódban cm-ben van, a modell egységben (×0,02).
//  Belső méretek (cm): A 10×10, mélység 21 (20–22), röpnyílás ø 2,8 · B 12,5×12,5, mélység 22 (20–25), ø 3,4 (a füzet 3,2–3,5) · C félodú 12,5×12,5 (ökörszem 11×11), mélység 18, nyílás-magasság 6–11 ·
//   D seregély 15×15, mélység 32 (30–35), ø 6; füleskuvik/búbosbanka 20×20, mélység 41 (40–42), ø 6.   „Mélység” = a költőüreg függőleges belső magassága (a füzet rajzán a magas doboz); a lejtős tető miatt az ÁTLAGOS belső magasság.
//  Szerkezet (a rajz szerint): két oldallap ferde felső éllel (elöl alacsonyabb) · elülső lap, a röpnyílás a belső magasság felső harmadában · hátlap, amely felül és alul 4,5 cm-t túlnyúlik (azzal rögzítik fára/oszlopra) ·
//   alaplap 1 cm-rel az oldallapok alsó széle fölött, alján 4 vízelvezető lyukkal · egyszeres lejtésű tető 20°-kal, oldalt és elöl 2,5 cm túlnyúlással, hátul zsanér (vékony fém sáv). ÜLŐRÚD NINCS.
//   A belső alap négyzet (mélység = szélesség). A tető a hátlap elülső lapjára támaszkodik.
//  mmeNestBox(K, opts) opts: type 'A'|'B'|'C'|'D' (alap 'B') · species: 'wren'|'redstart'|'robin'|'garden_redstart'|'wagtail' (C: a nyílás magassága és a szélesség), 'starling'|'little_owl'|'hoopoe' (D);
//   alias: 'okorszem', 'seregely', 'fuleskuvik', 'bubosbanka' · finish 'pine' (világos fenyő, alap) | 'oiled' (lenolajos, mélyebb) · felt: kátránypapír-szürke tető · post: D-nél karó/oszlop (a hátlap mögött, a talajtól) ·
//   mount: a doboz alja a talajtól cm-ben (post esetén; alap 200) · guard: fém „szoknya” a röpnyílás körül (alap: D-nél igen) · open: a tető felnyitva (tisztítás; A/B/D) · w, h, hole (cm): kézi felülbírálás.
//  ORIGÓ: a hátlap hátsó síkjának közepe (z = 0), y = a doboz-test (oldallapok alja … belső tető-átlag) magasságának fele; fára/falra szerelhető (mint a nestBox). Az eleje +Z, a hátlap a −Z felé néz.
//  Korlát: ≤ 2000 háromszög, ≤ 8 szín; nincs textúra, kontúr, méz. Kimenet: modell; a méret-önellenőrzés a kitben: lásd a jelentést.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-madar.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, bake, ico } = FM.shape, mix = (a, b, k) => F().mix(a, b, k);
  const cm = v => v * 0.02, T = 2.2, TAN = Math.tan(20 * Math.PI / 180), COS = Math.cos(20 * Math.PI / 180);   // T = a deszka vastagsága cm-ben (0,044 egység)
  // segédek: cm-es koordináták → egység, az (ox, oy, oz) a kezdőpont eltolása (cm)
  const kit = (K, ox, oy, oz) => ({
    cube: (x0, x1, y0, y1, z0, z1) => shift(K.box(cm(x1 - x0), cm(y1 - y0), cm(z1 - z0)), cm((x0 + x1) / 2 - ox), cm((y0 + y1) / 2 - oy), cm((z0 + z1) / 2 - oz)),
    prism: (x0, x1, prof) => K.hull([x0, x1].flatMap(x => prof.map(([z, y]) => [cm(x - ox), cm(y - oy), cm(z - oz)]))),   // (z,y) metszet kihúzva X mentén; konvex
    disc: (r, len, seg, x, y, z) => bake(K, K.cylinder(r * 0.02, r * 0.02, cm(len), seg), { r:[90, 0, 0], t:[cm(x - ox), cm(y - oy), cm(z - oz)] }),   // a tengelye Z
  });
  const SPECIES = {
    wren:{ type:'C', w:11, opening:11 }, redstart:{ type:'C', w:12.5, opening:6 }, robin:{ type:'C', w:12.5, opening:6 }, garden_redstart:{ type:'C', w:12.5, opening:8 }, wagtail:{ type:'C', w:12.5, opening:10 },
    starling:{ type:'D', w:15, h:32 }, little_owl:{ type:'D', w:20, h:41 }, hoopoe:{ type:'D', w:20, h:41 },
    okorszem:'wren', seregely:'starling', fuleskuvik:'little_owl', bubosbanka:'hoopoe' };
  const SPEC = { A:{ w:10, h:21, hole:2.8 }, B:{ w:12.5, h:22, hole:3.4 }, C:{ w:12.5, h:18, opening:6 }, D:{ w:15, h:32, hole:6 } };
  // az odú pontos méretei (cm) – a builder és a méret-önellenőrzés közös forrása
  function mmeDims(o){
    o = o || {}; let sp = o.species ? SPECIES[o.species] : null; if(typeof sp === 'string') sp = SPECIES[sp];
    const type = o.type || (sp && sp.type) || 'B', base = Object.assign({}, SPEC[type] || SPEC.B, sp && sp.type === type ? sp : {});
    const w = o.w || base.w, h = o.h || base.h, dd = w, slope = dd * TAN, y0 = 1.0 + T;   // y0: az alaplap felülete (1 cm a deszka alsó széle fölött)
    const yf = y0 + h - slope / 2, yb = y0 + h + slope / 2;   // az oldallap felső éle elöl / hátul (= a tető alsó síkja)
    return { type, w, h, dd, hole:o.hole || base.hole, opening:base.opening, y0, yf, yb, ym:(y0 + h) / 2, bodyTop:y0 + h, depthOuter:2 * T + dd, widthOuter:w + 2 * T };
  }
  function mmeNestBox(K, o){
    o = o || {}; const P = pal(K, o), D = mmeDims(o), { type, w, h, dd, y0, yf, yb } = D, X = w / 2 + T, hasRoofHinge = type !== 'C', m = K.model();
    const wood = o.finish === 'oiled' ? mix(P.wood, P.soil, 0.5) : mix(P.wood, P.cream, 0.32), dark = mix(wood, P.soil, 0.3), roofC = o.felt ? mix(P.graphite, P.stone, 0.25) : mix(wood, P.soil, 0.66);
    const steel = mix(P.graphite, P.cream, 0.18), ink = mix(P.trunk, F().INK, 0.55), bark = mix(P.wood, P.trunk, 0.6), straw = mix(P.wood, P.leaf, 0.5);
    const ym = D.ym, k = kit(K, 0, ym, 0), zF = T + dd;   // zF: az elülső lap hátsó síkja
    // oldallapok: elöl alacsonyabb, hátul magasabb felső él
    m.add([-1, 1].map(s => k.prism(s > 0 ? w / 2 : -X, s > 0 ? X : -w / 2, [[T, 0], [zF, 0], [zF, yf], [T, yb]])).flat(), { color:wood });
    // elülső lap: a teteje követi a tető lejtését (C-nél csak az alsó rész, a nyílás fölött nyitva)
    if(type === 'C') m.add(k.cube(-X, X, 0, yf - D.opening, zF, zF + T), { color:wood });
    else m.add(k.prism(-X, X, [[zF, 0], [zF + T, 0], [zF + T, yf - T * TAN], [zF, yf]]), { color:wood });
    // hátlap: felül és alul 4,5 cm-rel túlnyúlik (rögzítőléc)
    m.add(k.cube(-X, X, -4.5, yb + 4.5, 0, T), { color:dark });
    // alaplap + vízelvezető lyukak (alul, sötét pontok)
    m.add(k.cube(-w / 2, w / 2, 1.0, y0, T, zF), { color:dark });
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => bake(K, K.cylinder(0.012, 0.012, 0.006, 6), { t:[cm(a * w / 4), cm(1.0 - ym - 0.05), cm(T + dd / 2 + b * dd / 4)] })).flat(), { color:ink });
    // röpnyílás: sötét korong az elülső lap felső harmadában (+ fém szoknya D-nél)
    if(type !== 'C'){
      const r = D.hole / 2, cy = yf - Math.max(h / 6, r + 3), guard = o.guard == null ? type === 'D' : o.guard;
      if(guard) m.add(k.disc(r + 3.5, 0.35, 12, 0, cy, zF + T + 0.15), { color:steel });
      m.add(k.disc(r, T + (guard ? 0.9 : 0.3), 12, 0, cy, zF + T / 2 + (guard ? 0.35 : 0.1)), { color:ink });
    } else {   // fészek-anyag a félodú alján: laza, lapított fűcsomók
      m.add([[0, 0, 4.2, 1.4, 0.5, 1], [-2.6, 2, 2.3, 0.9, 0.5, 0], [2.6, -2, 2.2, 0.9, 0.5, 0]].map(([x, dz, r, yy, q, d]) => bake(K, ico(K, cm(r), d), { s:[1.15, q, 1.1], t:[cm(x), cm(y0 + yy - ym), cm(T + dd / 2 + dz)] })).flat(), { color:straw });
    }
    // tető + zsanér: a hátlap elülső síkján (z = T) forog; a nyitott tető a zsanér körül felcsapódik
    const pivY = yb + T / COS, pivZ = T, kr = kit(K, 0, pivY, pivZ), Zf = zF + T + 2.5, XR = X + 2.5, yu = z => yb - (z - T) * TAN, tv = T / COS, rf = K.model();
    const slab = (x, z0, z1, up0, up1) => kr.prism(-x, x, [[z0, yu(z0) + up0], [z1, yu(z1) + up0], [z1, yu(z1) + up1], [z0, yu(z0) + up1]]);
    rf.add(slab(XR, T, Zf, 0, tv), { color:roofC });
    if(o.felt) rf.add(slab(XR + 0.6, T, Zf + 0.6, tv, tv + 0.25), { color:mix(P.graphite, F().INK, 0.35) });
    if(hasRoofHinge) rf.add(slab(w / 2 - 0.5, T, T + 5, tv + 0.25, tv + 0.55), { color:steel });
    m.merge(rf, { t:[0, cm(pivY - ym), cm(pivZ)], r:[o.open && hasRoofHinge ? -100 : 0, 0, 0] });
    // D: karó/oszlop a hátlap mögött, a talajtól (a füzet rajza szerint)
    if(o.post){ const gy = -(o.mount || 200) - 0; m.add(kit(K, 0, ym, 0).cube(-2.5, 2.5, gy, yb + 4.5, -5, 0), { color:bark }); }
    return m;
  }
  Object.assign(FM, { mmeNestBox });
  Object.defineProperty(FM, 'mmeDims', { value:mmeDims, enumerable:false, configurable:true });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================
//  F PINCE – TÁROLÓ ÉS KÉSZLET – festékes dobozok, borospolc, káposztás hordó, demizson, szódásrekesz, befőttes polcdeszka (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom pincéje (docs/jatek-iranyelvek.md 4a.). Díszlet: szám, felirat, márka, méz nincs rajtuk. A padlón álló tárgy fő felülete ≥ 15 L*-gal világosabb a padlónál (#5E5C58 ≈ L* 39).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátuk −Z. Lépték: 1 egység ≈ 0,5 m.
//  paintCans 2,8 × 0,8 × 0,6 (X × Z × Y): három festékesdoboz (az egyik nyitva, ecsettel a pereme fölött), festőhenger tálcával · Elemszám 19.
//  wineRack 1,4 × 0,8 × 1,6: fa borospolc három sor × három fekvő palackkal (az üvegek nyaka +Z felé) · Elemszám 18.
//  barrel ø 1,24 × 1,94 (a hordó teteje y = 1,6, a tányér y 1,6 … 1,66, a kő y ≈ 1,94-ig): káposztás fahordó négy vas abronccsal, lefogó tányérral és kővel · Elemszám 7.
//  demijohn ø 0,9 × 1,3 (opts.n 1–2, alap 1; a második x +0,95-nél, 90%-os): zöld üveg fonott aljjal, dugóval · Elemszám 6 (n = 2: 12).
//  sodaCrate 0,84 × 0,58 × 0,78: kék rekesz hat szifonos üveggel (2 × 3) · Elemszám 23.
//  jarPlank 2 × 0,5 × 0,9 (FALRA SZERELT: a hátlap z = 0; y = 0 a polcdeszka FELSŐ síkja, az üvegek ezen állnak; a deszka y −0,06 … 0, a konzolok y −0,4-ig): sötét deszka két konzolon, öt befőttes üveg, sötét fedéllel · Elemszám 15.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-pince5.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, rod, bake, ico } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), dark = P => mix(P.graphite, F().INK, 0.3), steel = P => mix(P.graphite, P.cream, 0.82), stoneG = P => mix(P.graphite, P.cream, 0.55);
  const birch = P => mix(P.stone, P.wood, 0.3), birch2 = P => mix(P.stone, P.wood, 0.45), woodMid = P => mix(P.wood, P.soil, 0.35), boardDk = P => mix(P.trunk, F().INK, 0.5);
  const box = (K, w, h, d, x, y, z) => shift(K.box(w, h, d), x, y + h / 2, z);                         // hasáb a (x, y alja, z) pontnál
  const cyl = (K, r, h, x, y, z, seg) => shift(up(K, r, r, h, seg || 8), x, y, z);                     // álló henger a (x, y alja, z) pontnál

  // ================= FESTÉKES DOBOZOK =================
  // három fémdoboz (nagy: nyitva, piros festékkel és az ecsettel a peremén; közepes: zöld sávval, fedéllel; kicsi: piros sávval) és jobbra festőhenger fehér tálcában.
  function paintCans(K, o){
    const P = pal(K, o), m = K.model(), st = steel(P), lid = stoneG(P), red = mix(P.red, P.cream, 0.45), cr = P.cream;
    m.add(cyl(K, 0.3, 0.5, -0.8, 0, 0), { color:st }); m.add(cyl(K, 0.255, 0.01, -0.8, 0.5, 0), { color:red });
    m.add(cyl(K, 0.24, 0.42, -0.15, 0, 0.1), { color:st }); m.add(cyl(K, 0.245, 0.06, -0.15, 0.2, 0.1), { color:P.leaf }); m.add(cyl(K, 0.25, 0.04, -0.15, 0.42, 0.1), { color:lid });
    m.add(cyl(K, 0.18, 0.34, -0.15 + 0.45, 0, 0.3), { color:st }); m.add(cyl(K, 0.185, 0.05, 0.3, 0.15, 0.3), { color:red }); m.add(cyl(K, 0.19, 0.04, 0.3, 0.34, 0.3), { color:lid });
    m.add(box(K, 0.5, 0.04, 0.09, -0.8, 0.52, 0), { color:birch(P) }); m.add(box(K, 0.14, 0.07, 0.1, -0.5, 0.5, 0), { color:st }); m.add(box(K, 0.14, 0.06, 0.09, -0.38, 0.51, 0), { color:dark(P) });   // ecset: nyél, kupak, sörte
    m.add(box(K, 0.9, 0.06, 0.7, 1.15, 0, 0.1), { color:cr });                                           // tálca
    m.add(box(K, 0.9, 0.2, 0.05, 1.15, 0, -0.27), { color:cr }); m.add([-1, 1].map(s => box(K, 0.05, 0.12, 0.7, 1.15 + s * 0.425, 0, 0.1)).flat(), { color:cr });
    m.add(box(K, 0.55, 0.012, 0.3, 1.15, 0.06, 0.05), { color:red });
    m.add(shift(bake(K, up(K, 0.1, 0.1, 0.5, 8), { r:[0, 0, 90] }), 1.15, 0.17, 0.05), { color:red });   // henger
    rod(m, K, [1.45, 0.17, 0.05], [1.6, 0.17, 0.05], 0.015, 5, dark(P)); rod(m, K, [1.6, 0.17, 0.05], [1.65, 0.5, 0.0], 0.02, 5, dark(P));
    return m;
  }

  // ================= BOROSPOLC =================
  // világos fa borospolc (1,4 × 0,8 × 1,6): két oldallap, hat fekvő léc, fedlap; három sor × három palack (üveg sötétzöld és bordó, nyakuk +Z felé).
  function wineRack(K, o){
    const P = pal(K, o), m = K.model(), wd = birch2(P), gl = mix(P.forest, F().INK, 0.5), rd = mix(P.red, P.graphite, 0.4);
    m.add([-1, 1].map(s => box(K, 0.08, 1.6, 0.8, s * 0.66, 0, 0)).flat(), { color:wd });
    m.add(box(K, 1.4, 0.06, 0.8, 0, 1.54, 0), { color:wd });
    m.add([0.55, 0.95, 1.35].flatMap(y => [-0.2, 0.18].map(z => box(K, 1.24, 0.07, 0.07, 0, y - 0.155, z))).flat(), { color:woodMid(P) });
    const bt = K.lathe([[0.07, 0], [0.085, 0.04], [0.085, 0.4], [0.045, 0.5], [0.032, 0.56], [0.032, 0.66], [0, 0.66]], 8);
    [0.55, 0.95, 1.35].forEach((y, r) => [-0.4, 0, 0.4].forEach((x, c) => m.add(bt, { color:(r + c) % 3 === 1 ? rd : gl, r:[90, 0, 0], t:[x, y, -0.34] })));
    return m;
  }

  // ================= HORDÓ =================
  // káposztás fahordó (ø 1,24 × 1,6): nyolcszög-donga, négy sötét vas abroncs, a tetején krém lefogó tányér és egy szürke kő.
  function barrel(K, o){
    const P = pal(K, o), m = K.model(), pr = [[0.5, 0], [0.58, 0.25], [0.62, 0.8], [0.58, 1.35], [0.5, 1.6]], rAt = y => { for(let i = 0; i < 4; i++) if(y <= pr[i + 1][1]) return pr[i][0] + (pr[i + 1][0] - pr[i][0]) * (y - pr[i][1]) / (pr[i + 1][1] - pr[i][1]); return 0.5; };
    m.add(K.lathe(pr, 8), { color:woodMid(P) });
    m.add([0.14, 0.45, 1.1, 1.4].map(y => cyl(K, rAt(y + 0.04) + 0.015, 0.08, 0, y, 0)).flat(), { color:dark(P) });
    m.add(cyl(K, 0.44, 0.06, 0, 1.6, 0, 10), { color:P.cream });
    m.add(shift(ico(K, 0.2, 0).map(t => t.map(p => [p[0] * 1.2, p[1] * 0.85, p[2]])), 0.02, 1.8, 0.03), { color:stoneG(P) });
    return m;
  }

  // ================= DEMIZSON =================
  // fonott demizson (ø 0,9 × 1,3): zöld üvegballon, világos fonott alj két sötétebb fonással, nyakgyűrű, dugó. opts.n 1–2 (a második x +0,95-nél, 90%-os).
  function demijohn(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), n = Math.max(1, Math.min(2, o.n || 1)), gl = mix(P.leaf, P.water, 0.3), wk = birch(P), wd = woodMid(P), ck = mix(P.soil, P.stone, 0.3);
    const g = K.lathe([[0.2, 0], [0.37, 0.12], [0.42, 0.4], [0.4, 0.55], [0.3, 0.8], [0.14, 1.0], [0.1, 1.1], [0.1, 1.25]], 8), bs = K.lathe([[0.22, 0], [0.395, 0.12], [0.445, 0.4], [0.43, 0.55], [0.38, 0.56]], 8);
    for(let i = 0; i < n; i++){ const s = i ? 0.9 : 1, d = { s:[s, s, s], t:[i * 0.95, 0, 0] };
      m.add(g, Object.assign({ color:gl }, d)); m.add(bs, Object.assign({ color:wk }, d));
      m.add([0.18, 0.4].map(y => shift(up(K, rAtD(y) + 0.012, rAtD(y) + 0.012, 0.05, 8), 0, y, 0)).flat(), Object.assign({ color:wd }, d));
      m.add(shift(K.torus(0.1, 0.03, 8, 5), 0, 1.05, 0), Object.assign({ color:wd }, d)); m.add(cyl(K, 0.075, 0.1, 0, 1.25, 0), Object.assign({ color:ck }, d));
    }
    function rAtD(y){ return y < 0.12 ? 0.22 + 0.175 * y / 0.12 : y < 0.4 ? 0.395 + 0.05 * (y - 0.12) / 0.28 : 0.445; }
    return m;
  }

  // ================= SZÓDÁSREKESZ =================
  // kék műanyag rekesz (0,84 × 0,58 × 0,3 magas) hat halvány szifonos üveggel (2 × 3, sötét fejjel és szórókával; a teljes magasság 0,78).
  function sodaCrate(K, o){
    const P = pal(K, o), m = K.model(), cr = mix(P.water, P.graphite, 0.35), bt = mix(P.water, P.cream, 0.5), dk = dark(P);
    m.add(box(K, 0.84, 0.04, 0.58, 0, 0, 0), { color:cr });
    m.add([-1, 1].map(s => box(K, 0.84, 0.3, 0.03, 0, 0, s * 0.275)).flat(), { color:cr }); m.add([-1, 1].map(s => box(K, 0.03, 0.3, 0.52, s * 0.405, 0, 0)).flat(), { color:cr });
    const b = K.lathe([[0.08, 0], [0.115, 0.03], [0.115, 0.42], [0.075, 0.55], [0.05, 0.62], [0.05, 0.66]], 8);
    const pos = [-0.26, 0, 0.26].flatMap(x => [-0.14, 0.14].map(z => [x, z]));
    pos.forEach(([x, z]) => m.add(b, { color:bt, t:[x, 0.04, z] }));
    m.add(pos.map(([x, z]) => cyl(K, 0.07, 0.09, x, 0.69, z)).flat(), { color:dk });
    m.add(pos.map(([x, z]) => box(K, 0.03, 0.03, 0.1, x, 0.72, z + 0.09)).flat(), { color:dk });
    return m;
  }

  // ================= BEFŐTTES POLCDESZKA =================
  // falra szerelt sötét deszka (2 × 0,5; a hátlap a z = 0 falon, y = 0 a deszka felső síkja) két konzollal; rajta öt befőttes üveg (krém, narancs, rózsa, zsálya, krém), sötét fedéllel.
  function jarPlank(K, o){
    const P = pal(K, o), m = K.model(), bd = boardDk(P), dk = dark(P), c = [P.cream, mix(P.orange, P.cream, 0.4), mix(P.red, P.cream, 0.55), mix(P.leaf, P.cream, 0.5), P.cream];
    m.add(box(K, 2, 0.06, 0.5, 0, -0.06, 0.25), { color:bd });
    [-0.7, 0.7].forEach(x => { m.add(box(K, 0.06, 0.36, 0.05, x, -0.42, 0.025), { color:bd }); rod(m, K, [x, -0.4, 0.04], [x, -0.06, 0.42], 0.03, 5, bd); });
    const jr = K.lathe([[0.12, 0], [0.15, 0.03], [0.15, 0.28], [0.115, 0.34], [0.11, 0.37]], 8);
    [[-0.78, 0.9], [-0.4, 0.8], [0, 1.1], [0.4, 0.85], [0.78, 1]].forEach(([x, s], i) => { m.add(jr, { color:c[i], s:[s, s, s], t:[x, 0, 0.25] }); m.add(cyl(K, 0.115 * s, 0.05 * s, x, 0.37 * s, 0.25), { color:dk }); });
    return m;
  }

  Object.assign(FM, { paintCans, wineRack, barrel, demijohn, sodaCrate, jarPlank });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

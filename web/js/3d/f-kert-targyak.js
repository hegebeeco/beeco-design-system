// ============================================================
//  F KERT – ÉPÜLETEK ÉS EGYÉB TÁRGYAK – üvegház, szerszámos, ruhaszárító, tömlődob, aknafedél, kerti lámpa, postaláda, kukák (F stílus, Méz és olíva).
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje. Méret: a haz.json egysége (≈ 1 m). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Méz nincs rajta.
//  greenhouse 3,4 × 2,6 × 2,6 (X × Y × Z; a gerinc a Z mentén, az ajtó elöl): áttetsző lapok ('glass:1'), sötét váz, bent pad és palánták · shed 2,6 × 2,8 × 3,1 (a lábazat 2,6 × 2,8, elöl a lépcső) (az ajtó elöl; face → ry)
//  clothesDryer Ø2,6 × 3,4: opts.laundry (ruhák a köteleken) · hoseReel 0,7 × 0,8 × 0,5 (a dob tengelye Z) · manhole 1,4 × 0,14 × 1,4 (lapos, nem ütközik)
//  gardenLamp 0,25 × 1,3: opts.on (a fény lágy krém, nem méz: a gömb krém + lágy fényfolt a fűn (r 0,5; a 0,25-ös lábnyomon túl, a lámpa nem ütközik)) · mailbox 0,5 × 1,6 × 0,5 (oszlopon; a nyílás elöl)
//  wheelieBins 2,3 × 1,75 × 1,0: három kuka, balról kommunális (sötét), szelektív (tompa kék, sárga fedél), bio (barna-zöld); a jelük krém hatszög.
//  Elemszám: üvegház 25 · szerszámos 17 · ruhaszárító 16 (laundry: 22) · tömlődob 12 · aknafedél 7 · lámpa 5 (on: 6) · postaláda 9 · kukák 15.
//  Betöltési sorrend: 3d/f-modellek.js és f-kert-butor.js UTÁN (annak színeit használja: F_MODELS.gardenTones). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-targyak.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.gardenTones && node) require('./f-kert-butor.js');
  const { pal, shift, up, block, rod, ico, bake } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), tones = P => FM.gardenTones(P), slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const G = 'glass:1';

  // ================= ÜVEGHÁZ =================
  // üvegház: fa lábazat, négy áttetsző fal, két háromszög oromfal, két tetőlap, sötét váz (négy sarokoszlop, gerinc); bent pad három cserepes palántával és két magas növény
  function greenhouse(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), plinth = mix(P.wood, P.trunk, 0.62), clay = mix(P.orange, P.soil, 0.55), ang = Math.atan2(1.1, 1.7) / Math.PI * 180;
    m.add(block(K, 3.4, 0.22, 2.6, 0.02), { color:plinth });
    m.add(K.box(3.3, 1.28, 0.03), { color:G, t:[0, 0.86, 1.285] }); m.add(K.box(3.3, 1.28, 0.03), { color:G, t:[0, 0.86, -1.285] });
    for(const s of [-1, 1]) m.add(K.box(0.03, 1.28, 2.5), { color:G, t:[s * 1.685, 0.86, 0] });
    for(const s of [-1, 1]) m.add(K.extrude([[-1.7, 1.5], [1.7, 1.5], [0, 2.6]], 0.03), { color:G, t:[0, 0, s * 1.285] });
    for(const s of [-1, 1]) m.add(K.box(2.12, 0.03, 2.66), { color:G, r:[0, 0, s * ang], t:[-s * 0.86, 2.06, 0] });
    for(const [x, z] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]) rod(m, K, [x, 0.2, z], [x, 1.5, z], 0.052, 6, T.frame);
    rod(m, K, [0, 2.6, -1.3], [0, 2.6, 1.3], 0.052, 6, T.frame);
    m.add(block(K, 2.5, 0.08, 0.6, 0.012), { color:mix(plinth, P.cream, 0.15), t:[0, 0.62, -0.78] });  // pad hátul
    for(const x of [-0.8, 0, 0.8]){ m.add(up(K, 0.11, 0.075, 0.16, 6), { color:clay, t:[x, 0.7, -0.78] }); m.add(shift(ico(K, 0.17, 1), x, 1.0, -0.78), { color:x ? P.leafLight : P.leaf, s:[1, 0.9, 1] }); }
    for(const [x, z, c, k] of [[-1.15, 0.4, P.leaf, 1], [1.15, 0.2, P.leafLight, 0.85]]){ m.add(up(K, 0.07, 0.09, 0.4, 6), { color:T.frame, t:[x, 0.22, z] }); m.add(shift(ico(K, 0.36 * k, 1), x, 0.9, z), { color:c, s:[1, 1.15, 1] }); }
    return m;
  }

  // ================= SZERSZÁMOS =================
  // kerti szerszámos: sötét lábazat, barna fal, nyeregtető (a gerinc a Z mentén), világos ajtó keretben, oldalablak, két szerszám a falnak döntve
  function shed(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), wall = mix(P.trunk, P.wood, 0.42), roof = mix(P.forest, P.graphite, 0.45), door = mix(P.wood, P.cream, 0.2), ang = Math.atan2(0.55, 1.25) / Math.PI * 180;
    m.add(block(K, 2.6, 0.1, 2.8, 0.02), { color:T.frame });
    m.add(block(K, 2.5, 2.0, 2.7, 0.03), { color:wall, t:[0, 0.1, 0] });
    m.add(K.extrude([[-1.25, 2.1], [1.25, 2.1], [0, 2.65]], 2.7), { color:wall });
    for(const s of [-1, 1]) m.add(K.box(1.66, 0.07, 2.9), { color:roof, r:[0, 0, s * ang], t:[-s * 0.67, 2.4, 0] });
    m.add(block(K, 1.0, 1.82, 0.05, 0.015), { color:T.frame, t:[0, 0.1, 1.37] });
    m.add(block(K, 0.84, 1.68, 0.05, 0.015), { color:door, t:[0, 0.1, 1.4] });
    m.add(up(K, 0.035, 0.035, 0.2, 6), { color:T.metal, r:[0, 0, 0], t:[0.3, 0.95, 1.45] });
    for(const s of [-1, 1]) m.add(block(K, 0.12, 2.05, 0.12, 0.02), { color:T.frame, t:[s * 1.27, 0.1, 1.32] });
    m.add(K.box(0.04, 0.5, 0.7), { color:G, t:[1.26, 1.3, 0.0] }); m.add(K.box(0.07, 0.62, 0.82), { color:T.frame, t:[1.25, 1.3, 0.0] });
    m.add(slab(K, 1.2, 0.1, 0.45), { color:T.metal, t:[0, 0, 1.55] });
    rod(m, K, [-1.1, 0.1, 1.55], [-1.0, 1.6, 1.46], 0.04, 6, door); m.add(K.chamferBox(0.34, 0.06, 0.16, 0.012), { color:T.metal, t:[-1.0, 1.62, 1.48] });
    rod(m, K, [1.05, 0.1, 1.55], [1.1, 1.5, 1.46], 0.04, 6, door); m.add(K.chamferBox(0.06, 0.28, 0.1, 0.012), { color:T.metal, t:[1.1, 1.5, 1.48] });
    return m;
  }

  // ================= RUHASZÁRÍTÓ =================
  // forgó ruhaszárító: vastag oszlop talpon, négy kar, két rombusz-kötél; opts.laundry: hat ruha lóg a köteleken (krém, zsálya, kék, agyag)
  function clothesDryer(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), arm = (k, y) => [[k, y, 0], [0, y, k], [-k, y, 0], [0, y, -k]];
    m.add(up(K, 0.17, 0.2, 0.1, 6), { color:T.metal });
    m.add(up(K, 0.07, 0.075, 3.0, 6), { color:T.metal, t:[0, 0.1, 0] });
    m.add(up(K, 0.14, 0.14, 0.2, 6), { color:T.frame, t:[0, 3.0, 0] }); m.add(up(K, 0, 0.14, 0.2, 7), { color:T.frame, t:[0, 3.2, 0] });
    for(const p of arm(1.25, 2.95)) rod(m, K, [0, 3.1, 0], p, 0.04, 6, T.metal);
    for(const [k, y] of [[1.25, 2.95], [0.65, 3.03]]){ const A = arm(k, y); for(let i = 0; i < 4; i++) rod(m, K, A[i], A[(i + 1) % 4], 0.025, 5, T.cream || P.cream); }
    if(o.laundry){
      const cl = [P.cream, P.forest, mix(P.water, P.graphite, 0.5), mix(P.red, P.stone, 0.3)];
      [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sz, c]) => m.add(K.chamferBox(0.62, 0.7, 0.05, 0.01), { color:cl[c], r:[0, 45 * sx * sz, 0], t:[sx * 0.625, 2.58, sz * 0.625] }));
      m.add(K.chamferBox(0.42, 0.6, 0.05, 0.01), { color:cl[2], r:[0, 45, 0], t:[0.325, 2.7, 0.325] }); m.add(K.chamferBox(0.42, 0.6, 0.05, 0.01), { color:cl[0], r:[0, 45, 0], t:[-0.325, 2.7, -0.325] });
    }
    return m;
  }

  // ================= TÖMLŐDOB =================
  // tömlődob: két gyűrűs karimájú dob a Z tengelyen, zöld tömlő-tekercs, kar tekerővel, lelógó tömlővég; négy ferde láb
  function hoseReel(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), hose = mix(P.leaf, P.forest, 0.45), core = mix(hose, F().INK, 0.3), cy = 0.4;
    for(const zs of [-1, 1]){ for(const s of [-1, 1]) rod(m, K, [s * 0.28, 0.02, zs * 0.22], [0, cy, zs * 0.22], 0.03, 6, T.frame);    // A-lábak + talpléc
      rod(m, K, [-0.3, 0.025, zs * 0.22], [0.3, 0.025, zs * 0.22], 0.025, 5, T.frame);
      m.add(K.torus(0.3, 0.035, 8, 4), { color:T.metal, r:[90, 0, 0], t:[0, cy, zs * 0.175] });                                       // oldaltárcsa: perem + két küllő
      for(const a of [0, 90]) m.add(K.box(0.56, 0.04, 0.02), { color:T.metal, r:[0, 0, a + 22.5], t:[0, cy, zs * 0.175] }); }
    m.add(K.cylinder(0.2, 0.2, 0.32, 8), { color:core, r:[90, 0, 0], t:[0, cy, 0] });                                                  // a dob a feltekert tömlővel: sötét mag + négy menet
    for(const z of [-0.115, -0.038, 0.038, 0.115]) m.add(K.torus(0.2, 0.038, 8, 4), { color:hose, r:[90, 0, 0], t:[0, cy, z] });
    m.add(K.cylinder(0.05, 0.05, 0.5, 6), { color:T.frame, r:[90, 0, 0], t:[0, cy, 0] });                                              // tengely + hajtókar
    rod(m, K, [0, cy, 0.26], [0.2, cy + 0.08, 0.26], 0.025, 5, T.frame); m.add(K.cylinder(0.04, 0.04, 0.08, 6), { color:T.frame, r:[90, 0, 0], t:[0.2, cy + 0.08, 0.3] });
    rod(m, K, [0.2, cy - 0.12, 0.1], [0.31, 0.06, 0.1], 0.032, 6, hose); rod(m, K, [0.31, 0.06, 0.1], [0.31, 0.04, -0.04], 0.032, 6, hose);   // a lelógó tömlővég
    m.add(K.box(0.05, 0.05, 0.11), { color:P.orange, t:[0.31, 0.045, -0.09] }); m.add(K.box(0.035, 0.09, 0.04), { color:P.orange, r:[25, 0, 0], t:[0.31, 0.075, -0.07] });   // szórófej markolattal
    return m;
  }

  // ================= AKNAFEDÉL =================
  // aknafedél: négyzetes beton keret, kerek öntöttvas fedél, belső gyűrű, két bordaszár keresztben és két fogórés. Lapos, nem ütközik.
  function manhole(K, o){
    const P = pal(K, o), m = K.model(), frame = mix(P.stone, P.graphite, 0.66), iron = mix(P.graphite, F().INK, 0.2), ring = mix(P.graphite, P.stone, 0.3);
    m.add(block(K, 1.4, 0.1, 1.4, 0.03), { color:frame });
    m.add(up(K, 0.56, 0.56, 0.1, 8), { color:iron, t:[0, 0.06, 0] });
    m.add(up(K, 0.43, 0.43, 0.04, 8), { color:ring, t:[0, 0.16, 0] });
    for(const a of [0, 90]) m.add(K.chamferBox(0.8, 0.03, 0.07, 0.01), { color:iron, r:[0, a, 0], t:[0, 0.215, 0] });
    for(const s of [-1, 1]) m.add(K.chamferBox(0.2, 0.03, 0.06, 0.01), { color:frame, t:[s * 0.33, 0.215, 0.33 * s] });
    return m;
  }

  // ================= KERTI LÁMPA =================
  // kerti lámpa: kúpos talp, sötét oszlop, gyűrű, gömbbúra, kalap. opts.on: a gömb krém és alatta lágy, krémes fényfolt a talajon (nem méz); ki: sötét füstüveg-gömb, nincs folt
  function gardenLamp(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model();
    m.add(up(K, 0.1, 0.125, 0.06, 6), { color:T.metal }); m.add(up(K, 0.06, 0.085, 0.06, 6), { color:T.metal, t:[0, 0.06, 0] });       // lépcsős talp
    m.add(up(K, 0.04, 0.05, 0.86, 6), { color:T.frame, t:[0, 0.12, 0] });                                                             // vastagabb oszlop
    m.add(up(K, 0.11, 0.06, 0.05, 6), { color:T.frame, t:[0, 0.96, 0] });                                                             // lámpatartó tányér
    m.add(shift(ico(K, 0.105, 1), 0, 1.1, 0), { color:o.on ? P.cream : mix(P.stone, P.graphite, 0.6) });                              // búra
    for(const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m.add(K.box(0.016, 0.2, 0.016), { color:T.frame, t:[x * 0.105, 1.1, z * 0.105] });   // a búra négy pálcás kosara
    m.add(up(K, 0.03, 0.14, 0.085, 7), { color:T.frame, t:[0, 1.19, 0] }); m.add(up(K, 0.012, 0.022, 0.025, 5), { color:T.frame, t:[0, 1.275, 0] });   // kalap + csúcsdísz
    if(o.on) m.add(up(K, 0.5, 0.5, 0.012, 8), { color:mix(P.grass, P.cream, 0.7), t:[0, 0.004, 0] });
    return m;
  }

  // ================= POSTALÁDA =================
  // postaláda oszlopon: fa oszlop és konzol, íves tetejű fém láda (tompa piros), világos előlap, sötét levélrés, kis gomb
  function mailbox(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), body = mix(P.red, P.graphite, 0.12), post = mix(P.wood, P.trunk, 0.55);
    m.add(block(K, 0.1, 1.22, 0.1, 0.015), { color:post });
    m.add(block(K, 0.44, 0.04, 0.5, 0.01), { color:post, t:[0, 1.2, 0] });
    for(const s of [-1, 1]) rod(m, K, [s * 0.04, 1.05, 0.05], [s * 0.13, 1.22, 0.16], 0.025, 5, post);
    m.add(block(K, 0.4, 0.2, 0.46, 0.03), { color:body, t:[0, 1.24, 0] });
    m.add(K.cylinder(0.2, 0.2, 0.46, 8), { color:body, r:[90, 0, 0], t:[0, 1.4, 0] });
    m.add(K.chamferBox(0.3, 0.3, 0.025, 0.008), { color:mix(body, P.cream, 0.45), t:[0, 1.4, 0.233] });
    m.add(K.box(0.22, 0.03, 0.03), { color:T.frame, t:[0, 1.46, 0.25] });
    m.add(K.cylinder(0.025, 0.025, 0.05, 6), { color:T.frame, r:[90, 0, 0], t:[0, 1.33, 0.25] });
    return m;
  }

  // ================= KUKÁK =================
  // három kerekes kuka egymás mellett: kommunális (sötét), szelektív (tompa kék, sárga fedél), bio (barna-zöld). Fölfelé szélesedő test, fedél, fogantyú, tengely, krém hatszög-jel
  function wheelieBins(K, o){
    const P = pal(K, o), m = K.model(), dark = mix(P.graphite, F().INK, 0.3), W = 0.76, set = [[mix(P.graphite, P.stone, 0.1), null], [mix(P.binBlue, P.graphite, 0.42), mix(P.binYellow, P.graphite, 0.45)], [mix(P.trunk, P.forest, 0.5), null]];
    set.forEach(([c, lc], i) => {
      const x = (i - 1) * W, lid = lc || mix(c, P.cream, 0.22);
      m.add(K.cylinder(0.37 * 1.4142, 0.3 * 1.4142, 1.45, 4), { color:c, r:[0, 45, 0], t:[x, 0.88, 0] });
      m.add(block(K, 0.8, 0.12, 0.84, 0.03), { color:lid, t:[x, 1.6, 0.0] });
      rod(m, K, [x - 0.32, 1.5, -0.44], [x + 0.32, 1.5, -0.44], 0.04, 6, dark);
      rod(m, K, [x - 0.3, 0.15, -0.3], [x + 0.3, 0.15, -0.3], 0.09, 6, dark);
      m.add(K.cylinder(0.14, 0.14, 0.03, 6), { color:P.cream, r:[90, 0, 0], t:[x, 1.0, 0.345] });
    });
    return m;
  }

  Object.assign(FM, { greenhouse, shed, clothesDryer, hoseReel, manhole, gardenLamp, mailbox, wheelieBins });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

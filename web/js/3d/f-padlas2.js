// ============================================================
//  F PADLÁS – LOM I. – dobozkupac, bőrönd, karácsonyi doboz, ruhafogas, polc (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a padlás „több hely a cuccoknak” (Kristóf): valódi, otthoni holmik. Díszlet / apróság: nyugodt színek, méz nincs rajta, szám és felirat nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: 1 egység ≈ 0,5 m. A színek tónusa a középtónusú padlóhoz (L* ≈ 56) képest világos (kraft ≈ 84) vagy sötét (≈ 26–40).
//  boxStack – kartondobozok halma. opts: n 1…6 (alap 4; a szintenkénti darab: 1 · 2 · 2+1 · 2+1+1 · 3+2 · 3+2+1), seed (ismételhető elrendezés). Méret: 1 doboz kb. 0,8 × 0,8 × 0,65 · 4 doboz 1,8 × 0,8 × 1,9 · 6 doboz 2,8 × 0,8 × 1,8 (X × Z × Y).
//    Egy doboz 0,75–1,0 × 0,55–0,75 × 0,5–0,7; a fedelén ragasztószalag. Elemszám 3.
//  suitcase 1,1 × 0,46 × 0,9 (X × Z × Y): világos barna bőrönd sötét sarkokkal, pánttal, fogóval, két csattal. A hátoldala −Z. Elemszám 3.
//  xmasBox 1,26 × 0,96 × 0,9 (X × Z × Y): kartondoboz felhajtott fülekkel; kilóg belőle a girland (két zöld), két piros és egy krém gömb. Elemszám 6.
//  clothesRack 1,7 × 0,78 × 3,0 (X × Z × Y): kétoldali A-lábú, görgőtlen ruhafogas, a rúdon 5 ruhazsák (zsálya / krém / világoskék) és egy sötét kabát. Elemszám 6.
//  atticShelf 2 × 0,9 × 2,4 (X × Z × Y; a játékban a haz.json 0,9 × 2-es talpához fordítsd: ry = 90°; a hátoldala −Z): fa polc négy deszkával; dobozok, befőttesüvegek piros fedéllel, kosár, összehajtott takaró. Elemszám 7.
//  Betöltési sorrend: 3d/f-modellek.js és 3d/f-padlas.js UTÁN (a segédeit használja: F_MODELS.shape, beam, atticTones). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-padlas.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.beam) throw new Error('f-padlas2.js: előbb a 3d/f-modellek.js és a 3d/f-padlas.js töltődjön be');
  const { pal, shift, up, block, bake, rng, beam, atticTones } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const mix = (a, b, k) => F().mix(a, b, k);

  // ================= DOBOZKUPAC =================
  function boxStack(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), R = rng(o.seed), n = Math.max(1, Math.min(6, o.n || 4)), m = K.model();
    const levels = { 1:[1], 2:[2], 3:[2, 1], 4:[2, 1, 1], 5:[3, 2], 6:[3, 2, 1] }[n], light = [], dark = [], tape = [];
    let y = 0, idx = 0;
    levels.forEach((cnt, li) => {
      let hMax = 0;
      for(let i = 0; i < cnt; i++){
        const w = 0.75 + R() * 0.25, d = 0.55 + R() * 0.2, h = 0.5 + R() * 0.2, ry = (R() - 0.5) * 16, x = (i - (cnt - 1) / 2) * (1.0 - li * 0.08) + (R() - 0.5) * 0.08, tr = { r:[0, ry, 0], t:[x, y, (R() - 0.5) * 0.08] };
        (idx++ % 3 === 1 ? dark : light).push(...bake(K, block(K, w, h, d, 0.03), tr));
        tape.push(...bake(K, shift(K.box(0.12, 0.012, d + 0.01), 0, h, 0), tr)); hMax = Math.max(hMax, h);
      }
      y += hMax;
    });
    m.add(light, { color:T.kraft }); if(dark.length) m.add(dark, { color:T.kraftDark }); m.add(tape, { color:mix(T.kraft, P.cream, 0.6) });
    return m;
  }

  // ================= BŐRÖND =================
  function suitcase(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), body = mix(P.stone, P.wood, 0.25);
    m.add(block(K, 1.1, 0.72, 0.44, 0.08), { color:body, t:[0, 0.07, 0] });
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => shift(slab(K, 0.12, 0.1, 0.12), sx * 0.48, 0, sz * 0.15)).flat(), { color:T.heavy });   // lábak
    m.add([shift(slab(K, 0.08, 0.72, 0.46), -0.3, 0.07, 0), shift(slab(K, 0.08, 0.72, 0.46), 0.3, 0.07, 0), beam(K, [-0.17, 0.79, 0], [-0.17, 0.9, 0], 0.05, 0.05), beam(K, [0.17, 0.79, 0], [0.17, 0.9, 0], 0.05, 0.05), beam(K, [-0.17, 0.9, 0], [0.17, 0.9, 0], 0.06, 0.05)].flat(), { color:T.heavy });   // pántok + fogó
    m.add([-0.15, 0.15].map(x => shift(slab(K, 0.12, 0.08, 0.03), x, 0.62, 0.22)).flat(), { color:T.steel });   // csatok
    return m;
  }

  // ================= KARÁCSONYI DOBOZ =================
  function xmasBox(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), R = rng(o.seed || 3), m = K.model(), flaps = [];
    m.add(block(K, 0.9, 0.5, 0.6, 0.025), { color:T.kraft });
    for(const [sz, ang] of [[1, -52], [-1, 52]]) flaps.push(...bake(K, shift(K.box(0.9, 0.02, 0.28), 0, 0, sz * 0.14), { r:[ang, 0, 0], t:[0, 0.5, sz * 0.3] }));
    for(const sx of [-1, 1]) flaps.push(...bake(K, shift(K.box(0.28, 0.02, 0.6), sx * 0.14, 0, 0), { r:[0, 0, -sx * 52], t:[sx * 0.45, 0.5, 0] }));
    m.add(flaps, { color:T.kraftDark });
    const ico = FM.shape.ico, mass = (r, x, y, z) => bake(K, ico(K, r, 1), { s:[1, 0.8, 1], t:[x, y, z] });
    m.add([mass(0.2, -0.2, 0.62, 0.0), mass(0.17, 0.2, 0.66, -0.06)].flat(), { color:P.forest });                           // girland-tömbök
    m.add([mass(0.16, 0.02, 0.76, 0.06), mass(0.13, -0.32, 0.57, 0.12)].flat(), { color:P.leaf });
    m.add([beam(K, [0.24, 0.62, 0.2], [0.34, 0.38, 0.34], 0.05, 0.05), beam(K, [-0.1, 0.66, 0.18], [-0.06, 0.34, 0.33], 0.05, 0.05)].flat(), { color:P.leaf });   // a doboz elejére lelógó girland
    m.add([shift(ico(K, 0.07, 0), 0.12, 0.78, 0.2), shift(ico(K, 0.06, 0), -0.28, 0.62, 0.2)].flat(), { color:P.red });
    m.add(shift(ico(K, 0.065, 0), 0.34, 0.31, 0.37), { color:P.cream });
    return m;
  }

  // ================= RUHAFOGAS =================
  function clothesRack(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), cols = [mix(P.leaf, P.cream, 0.55), P.cream, mix(P.water, P.cream, 0.2)];
    m.add([-0.8, 0.8].flatMap(x => [beam(K, [x, 0, -0.35], [x, 2.95, 0], 0.08, 0.08, [1, 0, 0]), beam(K, [x, 0, 0.35], [x, 2.95, 0], 0.08, 0.08, [1, 0, 0])]).flat(), { color:T.dark });
    m.add([beam(K, [-0.85, 2.95, 0], [0.85, 2.95, 0], 0.07, 0.07), beam(K, [-0.8, 0.55, -0.2], [0.8, 0.55, -0.2], 0.05, 0.05), beam(K, [-0.8, 0.55, 0.2], [0.8, 0.55, 0.2], 0.05, 0.05)].flat(), { color:T.dark });
    const bag = (x, w, h) => shift(block(K, w, h, 0.16, 0.06), x, 2.85 - h, 0);                                            // ruhazsák / kabát a rúdon, alja y = 2,85 − h
    m.add([bag(-0.62, 0.28, 1.35), bag(0.62, 0.28, 1.45)].flat(), { color:cols[0] }); m.add(bag(-0.31, 0.28, 1.5), { color:cols[1] }); m.add(bag(0.31, 0.28, 1.3), { color:cols[2] });
    m.add(bag(0, 0.34, 1.1), { color:mix(P.graphite, F().INK, 0.3) });                                                       // sötét kabát
    m.add([-0.62, -0.31, 0, 0.31, 0.62].map(x => beam(K, [x, 2.85, 0], [x, 2.98, 0], 0.04, 0.04)).flat(), { color:T.dark });   // akasztók
    return m;
  }

  // ================= POLC =================
  function atticShelf(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), ys = [0.12, 0.75, 1.4, 2.05], jar = x => shift(up(K, 0.11, 0.11, 0.34, 8), x, 0.8, -0.1);
    m.add([...[-0.96, 0, 0.96].map(x => shift(slab(K, 0.08, 2.4, 0.9), x, 0, 0)), ...ys.map(y => shift(slab(K, 1.9, 0.06, 0.88), 0, y, 0))].flat(), { color:T.rafter });
    m.add([shift(block(K, 0.8, 0.52, 0.6, 0.03), -0.5, 0.18, 0), shift(block(K, 0.7, 0.4, 0.6, 0.03), 0.5, 0.18, 0), shift(block(K, 0.6, 0.28, 0.55, 0.03), 0.55, 2.11, 0.0)].flat(), { color:T.kraft });
    m.add([shift(block(K, 0.5, 0.3, 0.55, 0.03), -0.55, 1.46, 0), shift(block(K, 0.42, 0.4, 0.5, 0.03), -0.05, 1.46, 0), shift(block(K, 0.5, 0.34, 0.4, 0.03), 0.62, 1.46, 0)].flat(), { color:T.kraftDark });
    const jars = [-0.8, -0.55, -0.3, -0.05, 0.2].map(jar); m.add(jars.flat(), { color:'glass:1' });
    m.add([-0.8, -0.55, -0.3, -0.05, 0.2].map(x => shift(up(K, 0.1, 0.1, 0.05, 8), x, 1.14, -0.1)).flat(), { color:P.red });
    m.add(shift(up(K, 0.3, 0.24, 0.28, 8), 0.65, 0.81, 0.0), { color:mix(P.leaf, P.cream, 0.55) });
    m.add(block(K, 0.8, 0.14, 0.5, 0.04), { color:P.cream, t:[-0.5, 2.11, 0.0] });
    return m;
  }

  Object.assign(FM, { boxStack, suitcase, xmasBox, clothesRack, atticShelf });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

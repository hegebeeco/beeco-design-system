// ============================================================
//  F PINCE – KÖZMŰ-APRÓSÁGOK – falióra, biztosítéktábla, poroltó, padlólefolyó, vödör felmosóval, vasalódeszka (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom pincéje (docs/jatek-iranyelvek.md 4a.). Díszletek (a régi B-rajzok F-cseréi); felirat, szám, márka nincs; méz nincs rajtuk.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, az eleje +Z, a fal a −Z oldalon. Lépték: 1 egység ≈ 0,5 m. Padló #5E5C58 (L* 39), meszelt fal #948E80 (L* 59).
//  Falra szerelt (z = 0 a fal síkja): wallClock 0,72 × 0,17 × 0,72 (X × Z × Y; ORIGÓ = az óra közepe, a játékban kb. y = 3,2) · fuseBox 0,64 × 0,3 × 1,3 (ORIGÓ = a doboz közepe, kb. y = 2,6; a doboz y −0,4 … +0,4, a védőcső fölfelé y +0,4 … +0,93)
//  · fireExtinguisher 0,4 × 0,35 × 0,95 (ORIGÓ = a test alja a fal síkjában, a játékban kb. y = 0,9). Padlón álló: floorDrain 0,6 × 0,6 × 0,06 (talp y = 0) · bucketMop 0,64 × 0,64 × 2,26 (talp y = 0; a nyél −Z felé dől: a fal a z = −0,35 síkban áll)
//  · ironingBoard nyitva 2,4 × 0,9 × 2,06 (a vasaló a deszkán) – folded: falnak döntve, 1,4 × 0,5 × 2,4 (a deszka a z ≈ 0 falnál támaszkodik, az alja z ≈ +0,4; a vasaló mellette a padlón, talpán; X −0,35 … +1,06).
//  opts: ironingBoard { folded }. A többinek nincs opciója. Elemszám: wallClock 9 · fuseBox 10 · fireExtinguisher 11 · floorDrain 8 · bucketMop 8 · ironingBoard 12 / 7.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-pince7.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, bake } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), dark = P => mix(P.graphite, F().INK, 0.3), steel = P => mix(P.graphite, P.cream, 0.82), white = P => mix(P.white, P.cream, 0.3);
  const box = (K, w, h, d, x, y, z) => shift(slab(K, w, h, d), x, y, z);                              // hasáb a (x, y alja, z) pontnál
  const disc = (K, r, h, x, y, z) => shift(bake(K, up(K, r, r, h, 8), { r:[90, 0, 0] }), x, y, z);   // elöl álló korong: a hátoldala z-nél, h vastag
  const hand = (K, len, w, a, z) => bake(K, shift(K.box(w, len, 0.015), 0, len / 2, z), { r:[0, 0, a] });   // mutató a középpontból, a szöge óramutató irányában (a: fok, 0 = fel)

  function wallClock(K){
    const P = pal(K), m = K.model(), dk = dark(P);
    m.add(disc(K, 0.36, 0.1, 0, 0, 0), { color:dk });                                                 // keret
    m.add(disc(K, 0.31, 0.02, 0, 0, 0.1), { color:P.cream });                                         // számlap
    m.add([0, 90, 180, 270].map(a => bake(K, box(K, 0.04, 0.07, 0.01, 0, 0.19, 0.12), { r:[0, 0, a] })).flat(), { color:dk });   // négy jel
    m.add(hand(K, 0.17, 0.035, 100, 0.125), { color:dk }); m.add(hand(K, 0.26, 0.025, -35, 0.135), { color:dk });   // kis- és nagymutató
    m.add(disc(K, 0.035, 0.03, 0, 0, 0.14), { color:P.red });
    return m;
  }

  function fuseBox(K){
    const P = pal(K), m = K.model(), dk = dark(P), wh = white(P);
    m.add(box(K, 0.64, 0.8, 0.14, 0, -0.4, 0), { color:wh });                                         // doboz
    m.add(block(K, 0.58, 0.74, 0.06, 0.02).map(t => t.map(p => [p[0], p[1] - 0.37, p[2] + 0.14])), { color:wh });   // csukott ajtólap
    m.add([-0.25, 0.2].map(y => box(K, 0.05, 0.12, 0.06, -0.3, y, 0.11)).flat(), { color:dk });          // zsanérok
    m.add(box(K, 0.06, 0.18, 0.05, 0.22, -0.09, 0.2), { color:dk });                                  // fogantyú
    m.add(disc(K, 0.03, 0.02, -0.18, 0.18, 0.2), { color:P.leaf });                                   // zöld jelzőfény
    m.add(box(K, 0.3, 0.025, 0.02, 0, -0.18, 0.2), { color:dk });                                     // címke-sáv (üres)
    rod(m, K, [0, 0.4, 0.08], [0, 0.9, 0.08], 0.05, 8, steel(P));                                    // védőcső a plafon felé
    m.add(box(K, 0.14, 0.05, 0.12, 0, 0.4, 0.06), { color:steel(P) });                                  // csőtalp
    m.add(box(K, 0.16, 0.05, 0.14, 0, 0.88, 0.08), { color:steel(P) });                              // csőkonzol
    return m;
  }

  // poroltó: origó = a test alja a fal síkjában; mély piros (a fal mellett ≥ 15 L*), sötét tömlő és szelep
  function fireExtinguisher(K){
    const P = pal(K), m = K.model(), dk = dark(P), red = mix(P.red, F().INK, 0.28), z = 0.18;
    m.add(box(K, 0.3, 0.9, 0.04, 0, 0, 0.02), { color:dk });                                           // hátlap a falon
    m.add(shift(up(K, 0.15, 0.15, 0.7, 8), 0, 0.06, z), { color:red });                               // test
    m.add(shift(up(K, 0.05, 0.15, 0.1, 8), 0, 0.76, z), { color:red });                               // váll
    m.add(shift(up(K, 0.04, 0.04, 0.06, 8), 0, 0.86, z), { color:dk });                               // szelep nyak
    m.add(box(K, 0.16, 0.05, 0.05, 0.02, 0.9, z), { color:dk });                                      // fogantyú / kar
    m.add(shift(up(K, 0.152, 0.152, 0.05, 8), 0, 0.3, z), { color:P.cream });                         // krém sáv (felirat nélkül)
    m.add(disc(K, 0.04, 0.03, 0.06, 0.7, z + 0.14), { color:steel(P) });                              // manométer
    rod(m, K, [-0.05, 0.86, z], [-0.2, 0.7, z + 0.1], 0.022, 6, dk); rod(m, K, [-0.2, 0.7, z + 0.1], [-0.18, 0.26, z + 0.15], 0.022, 6, dk);   // tömlő
    m.add(box(K, 0.34, 0.06, 0.08, 0, 0.58, 0.08), { color:dk });                                      // tartópánt
    m.add(box(K, 0.34, 0.06, 0.08, 0, 0.1, 0.08), { color:dk });                                       // alsó pánt
    return m;
  }

  // padlólefolyó: világos acélkeret és léc-rács, alatta a sötét akna
  function floorDrain(K){
    const P = pal(K), m = K.model(), st = steel(P);
    m.add(box(K, 0.6, 0.03, 0.6, 0, 0, 0), { color:st });
    m.add(box(K, 0.46, 0.02, 0.46, 0, 0.03, 0), { color:dark(P) });
    m.add([-0.18, -0.09, 0, 0.09, 0.18].map(x => box(K, 0.04, 0.025, 0.48, x, 0.03, 0)).flat(), { color:st });
    m.add(box(K, 0.6, 0.02, 0.05, 0, 0.03, -0.275), { color:st });
    return m;
  }

  // vödör felmosóval: víz-kék vödör, acél fül, a nyél a fal felé (−Z) dől
  function bucketMop(K){
    const P = pal(K), m = K.model(), dk = dark(P), st = steel(P), wood = mix(P.wood, P.soil, 0.35);
    m.add(up(K, 0.3, 0.23, 0.56, 8), { color:P.water });
    m.add(up(K, 0.315, 0.3, 0.05, 8), { color:P.water, t:[0, 0.52, 0] });                             // perem
    m.add(up(K, 0.27, 0.27, 0.03, 8), { color:mix(P.water, F().INK, 0.4), t:[0, 0.5, 0] });          // a szürke víz
    rod(m, K, [-0.3, 0.5, 0], [0, 0.78, 0], 0.018, 6, st); rod(m, K, [0, 0.78, 0], [0.3, 0.5, 0], 0.018, 6, st);   // fül
    rod(m, K, [0.02, 0.4, 0.05], [0.12, 2.25, -0.3], 0.03, 6, wood);                                  // nyél
    m.add(shift(up(K, 0.17, 0.11, 0.24, 8), 0.02, 0.55, 0.05), { color:P.cream });   // felmosófej
    m.add(box(K, 0.1, 0.06, 0.1, 0.1, 1.9, -0.22), { color:dk });                                     // nyélfogó
    return m;
  }

  // vasalódeszka vasalóval: nyitva (két A-láb, orrú lap, a vasaló a lapon) vagy összecsukva, a falnak döntve (a lap 9°-kal dől a fal felé, a vasaló a padlón)
  function ironingBoard(K, o){
    o = o || {}; const P = pal(K), m = K.model(), dk = dark(P), st = steel(P), cover = mix(P.leaf, P.cream, 0.62), iron = mix(P.water, F().INK, 0.4);
    const outline = y => [[-1.2, y, -0.35], [-1.2, y, 0.35], [0.66, y, 0.35], [1.2, y, 0.1], [1.2, y, -0.1], [0.66, y, -0.35]];
    const top = K.hull([...outline(0), ...outline(0.07)]);                                             // a lap, orral +X felé
    const ironM = K.model(); ironM.add(K.hull([[-0.2, 0, -0.11], [-0.2, 0, 0.11], [0.1, 0, 0.11], [0.26, 0, 0], [0.1, 0, -0.11], [-0.15, 0.13, -0.09], [-0.15, 0.13, 0.09], [0.05, 0.13, 0.09], [0.18, 0.13, 0], [0.05, 0.13, -0.09]]), { color:iron });
    ironM.add(box(K, 0.3, 0.02, 0.2, -0.01, 0, 0), { color:st }); ironM.add([-0.1, 0.06].map(x => box(K, 0.04, 0.12, 0.05, x, 0.13, 0)).flat(), { color:dk }); ironM.add(box(K, 0.2, 0.04, 0.05, -0.02, 0.25, 0), { color:dk });
    if(!o.folded){
      m.add(shift(top, 0, 1.7, 0), { color:cover });
      [-1, 1].forEach(s => { rod(m, K, [-0.7, 1.68, s * 0.2], [-0.85, 0.03, s * 0.42], 0.03, 6, st); rod(m, K, [0.6, 1.68, s * 0.2], [0.75, 0.03, s * 0.42], 0.03, 6, st); });
      m.add([box(K, 0.1, 0.03, 0.9, -0.85, 0, 0), box(K, 0.1, 0.03, 0.9, 0.75, 0, 0)].flat(), { color:dk });   // lábtartó talpak
      m.merge(ironM, { t:[0.6, 1.77, 0] });
    } else {
      const a = 9 * Math.PI / 180, zb = 0.4, lean = tris => tris.map(t => t.map(([x, y, z]) => { const h = x + 1.2;   // a lap hossza fölfelé, y = vastagság a front felé
        return [z, h * Math.cos(a) + y * Math.sin(a), zb - h * Math.sin(a) + y * Math.cos(a)]; }));
      const bar = K.hull([[-0.9, -0.07, -0.05], [-0.9, -0.07, 0.05], [0.9, -0.07, 0.05], [0.9, -0.07, -0.05], [-0.9, 0, -0.05], [-0.9, 0, 0.05], [0.9, 0, 0.05], [0.9, 0, -0.05]]);
      m.add(lean(top), { color:cover }); m.add(lean(bar), { color:dk });
      m.merge(ironM, { t:[0.8, 0, 0.3] });
    }
    return m;
  }

  Object.assign(FM, { wallClock, fuseBox, fireExtinguisher, floorDrain, bucketMop, ironingBoard });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

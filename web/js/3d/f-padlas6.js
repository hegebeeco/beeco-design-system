// ============================================================
//  F PADLÁS – LOM V. – képkeretek és tükör, régi doboztévé, lepedős bútor, szabóbaba, babakocsi (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a padlás „több hely a cuccoknak” (Kristóf): a lakás régi holmija. Díszlet / apróság; méz nincs rajta, szám és felirat nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z; ami falnak dől, annak a döntött része a z = 0 síkig ér (a fal −Z). Lépték: 1 egység ≈ 0,5 m.
//  Tónus-lépcső (docs/jatek-iranyelvek.md 4.): a padló #74593E (L* ≈ 40), a térdfal #EDE3CB (L* ≈ 90); a fő felületek L* ≥ 55 (a falnak dőlteké 55–75) vagy ≤ 25.
//  leaningFrames – falnak döntött képkeretek és tükör (4,1 × 0,62 × 2,6): a falnak fordított hátú keret (10°), előtte nagy tájképes keret (9°) és rajta egy kisebb (13°), jobbra az álló tükör (7°) sötét kerettel. Elemszám 12.
//  oldTv – régi doboztévé (1,71 × 1,18 × 2,12): fa burkolatú szekrény négy sötét lábon, sötét kerek sarkú képernyő, két gomb, hangszóró-rács, szobaantenna; tetején kis zsálya rádió tárcsával és fogóval. Az eleje +Z. Elemszám 11.
//  sheetedFurniture – lepedővel letakart bútor, porszürke lepedő, a redők sötétebb tónusban. opts.kind: 'dresser' (alap: 1,9 × 1,07 × 1,3; letakart komód, a sarkán kikandikáló fa lábbal) · 'armchair' (1,88 × 1,64 × 1,55; fotel). Elemszám 9 / 8.
//  dressForm – szabóbaba állványon (1,03 × 0,91 × 3,35): lenvászon törzs (ovális keresztmetszet), fa nyakgomb, sötét rúd háromlábú talpon, a derekán piros mérőszalag. Elemszám 6.
//  pram – régi mély babakocsi (1,3 × 2,59 × 1,95): poros-kék hajó alakú test krém matraccal, sötét felhajtott kocsiponyva hátul, rugós sötét alváz, két nagy hátsó és két kisebb első kerék, fogantyú. Az eleje +Z. Elemszám 11.
//  Betöltési sorrend: 3d/f-modellek.js és 3d/f-padlas.js UTÁN (a segédeit használja: F_MODELS.shape, beam, atticTones). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-padlas.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.beam) throw new Error('f-padlas6.js: előbb a 3d/f-modellek.js és a 3d/f-padlas.js töltődjön be');
  const { pal, shift, up, block, ico, beam, atticTones } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const mix = (a, b, k) => F().mix(a, b, k), dk = P => mix(P.trunk, 0x000000, 0.2);
  const settle = (K, inner, r) => { const t = K.model().merge(inner, { r }); let y = 1e9, z = 1e9, x0 = 1e9, x1 = -1e9;
    for(const tris of t.groups().values()) for(const q of tris) for(const p of q){ y = Math.min(y, p[1]); z = Math.min(z, p[2]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
    return K.model().merge(t, { t:[-(x0 + x1) / 2, -y, -z] }); };
  const frame = (K, w, h, e, t) => [beam(K, [-w / 2, e / 2, 0], [w / 2, e / 2, 0], t, e), beam(K, [-w / 2, h - e / 2, 0], [w / 2, h - e / 2, 0], t, e), beam(K, [-w / 2 + e / 2, 0, 0], [-w / 2 + e / 2, h, 0], e, t, [0, 0, 1]), beam(K, [w / 2 - e / 2, 0, 0], [w / 2 - e / 2, h, 0], e, t, [0, 0, 1])].flat();

  // ================= KÉPKERETEK ÉS TÜKÖR =================
  function leaningFrames(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), dark = dk(P), mid = T.kraftDark, back = mid, mat = mix(P.cream, P.stone, 0.3);
    const pic = (w, h, c, tag) => { const p = K.model(); p.add(frame(K, w, h, 0.14, 0.1), { color:c }); p.add(shift(slab(K, w - 0.24, h - 0.24, 0.03), 0, 0.12, -0.01), { color:mat });
      p.add(shift(slab(K, w - 0.5, (h - 0.5) * 0.6, 0.04), 0, 0.25 + (h - 0.5) * 0.4, 0), { color:P.water });                              // ég
      p.add(shift(slab(K, w - 0.5, (h - 0.5) * 0.4, 0.04), 0, 0.25, 0), { color:P.leaf });                 // dombok
      if(tag) p.add(K.cylinder(0.14, 0.14, 0.05, 8), { color:P.red, r:[90, 0, 0], t:[0.2, 0.25 + (h - 0.5) * 0.62, 0] }); return p; };
    const back1 = K.model(); back1.add(shift(slab(K, 1.2, 1.6, 0.06), 0, 0, 0), { color:back }); back1.add(frame(K, 1.2, 1.6, 0.14, 0.1), { color:dark }); back1.add(beam(K, [-0.4, 1.2, -0.08], [0.4, 1.2, -0.08], 0.03, 0.03), { color:dark });   // a hátoldal + akasztó drót
    const big = settle(K, pic(1.5, 2.0, mid, 1), [-9, 0, 0]), small = settle(K, pic(1.0, 1.3, dark, 0), [-13, 0, 0]), mir = K.model();
    mir.add(frame(K, 1.1, 2.6, 0.14, 0.12), { color:dark }); mir.add(shift(slab(K, 0.84, 2.34, 0.03), 0, 0.13, 0), { color:'glass:2' });
    m.merge(settle(K, back1, [-10, 0, 0]), { t:[-1.5, 0, 0] }).merge(big, { t:[-0.1, 0, 0] }).merge(small, { t:[-0.15, 0, 0.23] }).merge(settle(K, mir, [-7, 0, 0]), { t:[1.45, 0, 0] });
    return m;
  }

  // ================= RÉGI DOBOZTÉVÉ =================
  function oldTv(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), dark = dk(P), body = T.kraftDark, screen = mix(P.graphite, 0x000000, 0.65), radio = mix(P.leaf, P.cream, 0.3), y0 = 0.38;
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => beam(K, [sx * 0.55, y0 + 0.05, sz * 0.4], [sx * 0.68, 0.04, sz * 0.5], 0.1, 0.1)).flat(), { color:dark });
    m.add(shift(block(K, 1.4, 0.95, 1.05, 0.07), 0, y0, 0), { color:body });                                                           // szekrény
    m.add(shift(block(K, 0.9, 0.7, 0.05, 0.05), -0.18, y0 + 0.14, 0.52), { color:screen });                                             // képernyő
    m.add([[0.5, 0.72], [0.5, 0.42]].map(([x, y]) => shift(ico(K, 0.07, 0), x, y0 + y - 0.1, 0.55)).flat(), { color:P.cream });          // gombok
    m.add([0, 1, 2, 3].map(i => shift(slab(K, 0.2, 0.03, 0.02), 0.5, y0 + 0.08 + i * 0.07, 0.54)).flat(), { color:dark });             // hangszóró-rács
    m.add(shift(ico(K, 0.09, 0), -0.45, y0 + 0.95, 0.0), { color:T.steel });                                                           // antenna talp
    m.add([-1, 1].map(s => beam(K, [-0.45, y0 + 0.97, 0], [-0.45 + s * 0.5, y0 + 1.75, s * -0.05], 0.03, 0.03)).flat(), { color:T.steel });   // szobaantenna
    m.add(shift(block(K, 0.78, 0.4, 0.34, 0.05), 0.3, y0 + 0.95, -0.05), { color:radio });                                              // rádió
    m.add(K.cylinder(0.1, 0.1, 0.03, 8), { color:P.cream, r:[90, 0, 0], t:[0.1, y0 + 1.15, 0.13] });                                     // tárcsa
    m.add([beam(K, [0.0, y0 + 1.35, -0.05], [0.0, y0 + 1.5, -0.05], 0.03, 0.03), beam(K, [0.6, y0 + 1.35, -0.05], [0.6, y0 + 1.5, -0.05], 0.03, 0.03), beam(K, [0, y0 + 1.5, -0.05], [0.6, y0 + 1.5, -0.05], 0.03, 0.04)].flat(), { color:T.steel });   // fogó
    return m;
  }

  // ================= LEPEDŐVEL LETAKART BÚTOR =================
  function sheetedFurniture(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), sheet = mix(P.stone, P.graphite, 0.28), fold = mix(P.stone, P.graphite, 0.45), top = mix(P.stone, P.graphite, 0.2), H = (...pts) => K.hull(pts);
    const box = (x0, x1, y0, y1, z0, z1, k) => H([x0 - k, y0, z0 - k], [x1 + k, y0, z0 - k], [x0 - k, y0, z1 + k], [x1 + k, y0, z1 + k], [x0, y1, z0], [x1, y1, z0], [x0, y1, z1], [x1, y1, z1]);   // lejtős fal: alul k-val szélesebb
    if(o.kind === 'armchair'){
      m.add([box(-0.82, 0.82, 0, 0.78, -0.7, 0.72, 0.1), box(-0.8, 0.8, 0.5, 1.55, -0.74, -0.34, 0.06)].flat(), { color:sheet });          // ülés + háttámla
      m.add([-1, 1].map(s => box(s * 0.62 - 0.2, s * 0.62 + 0.2, 0.3, 1.05, -0.6, 0.62, 0.12)).flat(), { color:sheet });                      // karfák
      m.add(shift(block(K, 1.0, 0.24, 0.8, 0.1), 0, 0.75, 0.1), { color:top });                                                          // ülőpárna
      m.add([-1, 1].map(s => shift(slab(K, 0.1, 0.8, 0.08), s * 0.3, 0, 0.78)).flat().concat([-0.2, 0.55].map(x => shift(slab(K, 0.08, 1.0, 0.08), x, 0.4, -0.78)).flat()), { color:fold });   // redők
      m.add(shift(slab(K, 1.84, 0.07, 1.5), 0, 0, 0.0), { color:fold });
      return m;
    }
    m.add(box(-0.78, 0.78, 0, 1.12, -0.42, 0.42, 0.1), { color:sheet });                                                                // test
    m.add(box(-0.8, 0.8, 1.1, 1.3, -0.44, 0.44, -0.04), { color:top });                                                                 // lapos teteje
    m.add([-0.55, -0.1, 0.35, 0.7].map(x => shift(slab(K, 0.1, 1.0, 0.07), x, 0.05, 0.52 - Math.abs(x) * 0.04)).flat(), { color:fold });  // elülső redők
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => H([sx * 0.88, 0, sz * 0.5], [sx * 0.7, 0.9, sz * 0.36], [sx * 0.95, 0, sz * 0.42], [sx * 0.72, 0.5, sz * 0.5])).flat(), { color:fold });   // sarok-hajtások
    m.add(shift(slab(K, 1.84, 0.07, 1.04), 0, 0, 0), { color:fold });                                                                  // fodor a földön
    m.add(beam(K, [0.6, 0, 0.5], [0.62, 0.3, 0.5], 0.1, 0.1), { color:mix(P.wood, P.soil, 0.2) });                 // kikandikáló láb
    return m;
  }

  // ================= SZABÓBABA =================
  function dressForm(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), linen = mix(P.stone, P.soil, 0.35), dark = dk(P), seg = 8;
    m.add(K.lathe([[0.3, 2.0], [0.5, 2.1], [0.4, 2.4], [0.46, 2.7], [0.38, 3.0], [0.13, 3.14], [0.1, 3.18]], seg), { color:linen, s:[1, 1, 0.66] });   // törzs
    m.add(shift(ico(K, 0.1, 0), 0, 3.28, 0), { color:mix(P.wood, P.soil, 0.2) });                                                       // nyakgomb
    m.add(up(K, 0.04, 0.045, 1.7, 8), { color:dark, t:[0, 0.34, 0] });                                                                  // rúd
    m.add([0, 1, 2].map(i => { const a = i * 2.0944 + 0.5; return beam(K, [0, 0.4, 0], [Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55], 0.09, 0.08); }).flat(), { color:dark });   // háromlábú talp
    m.add(K.torus(0.4, 0.025, 10, 4), { color:P.red, s:[1, 1, 0.66], t:[0, 2.42, 0] });                                                 // mérőszalag a derekán
    m.add(beam(K, [0.4, 2.42, 0.03], [0.44, 1.95, 0.12], 0.07, 0.02, [0, 0, 1]), { color:P.red });                                       // lelógó vége
    return m;
  }

  // ================= RÉGI BABAKOCSI =================
  function pram(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), body = mix(P.water, P.graphite, 0.4), dark = dk(P), H = (...pts) => K.hull(pts);
    m.add(H([-0.3, 0.72, -0.85], [0.3, 0.72, -0.85], [-0.3, 0.72, 0.8], [0.3, 0.72, 0.8], [-0.46, 1.25, -1.0], [0.46, 1.25, -1.0], [-0.46, 1.25, 1.05], [0.46, 1.25, 1.05]), { color:body });   // test
    m.add(H([-0.4, 1.2, -0.92], [0.4, 1.2, -0.92], [-0.4, 1.2, 0.98], [0.4, 1.2, 0.98], [-0.4, 1.3, -0.9], [0.4, 1.3, -0.9], [-0.4, 1.3, 0.96], [0.4, 1.3, 0.96]), { color:P.cream });   // matrac
    m.add(H([-0.47, 1.2, -1.02], [0.47, 1.2, -1.02], [-0.47, 1.2, -0.2], [0.47, 1.2, -0.2], [-0.4, 1.95, -0.9], [0.4, 1.95, -0.9], [-0.3, 1.9, -0.5], [0.3, 1.9, -0.5]), { color:dark });      // felhajtott ponyva
    for(const [z, r, rt] of [[-0.75, 0.45, 0.5], [0.8, 0.31, 0.36]]){
      m.add(K.torus(r, 0.05, 14, 4), { color:dark, r:[0, 0, 90], t:[-0.6, rt, z] }); m.add(K.torus(r, 0.05, 14, 4), { color:dark, r:[0, 0, 90], t:[0.6, rt, z] });
      m.add([-0.6, 0.6].flatMap(x => [beam(K, [x, rt - r * 0.9, z], [x, rt + r * 0.9, z], 0.03, 0.03), beam(K, [x, rt, z - r * 0.9], [x, rt, z + r * 0.9], 0.03, 0.03)]).concat([beam(K, [-0.6, rt, z], [0.6, rt, z], 0.05, 0.05)]).flat(), { color:T.steel });   // küllők + tengely
      m.add([-0.55, 0.55].map(x => beam(K, [x, rt, z], [x * 0.7, 0.76, z * 0.78], 0.05, 0.05)).flat(), { color:dark });                    // rugós tartó
    }
    m.add([-1, 1].map(s => beam(K, [s * 0.38, 1.0, -0.98], [s * 0.38, 1.62, -1.4], 0.05, 0.05)).concat([beam(K, [-0.38, 1.62, -1.4], [0.38, 1.62, -1.4], 0.06, 0.06)]).flat(), { color:T.steel });   // fogantyú
    return m;
  }

  Object.assign(FM, { leaningFrames, oldTv, sheetedFurniture, dressForm, pram });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

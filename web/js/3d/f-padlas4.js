// ============================================================
//  F PADLÁS – LOM III. – feltekert szőnyeg, régi ablak és ajtó, szétszedett kiságy, etetőszék, hintaló (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a padlás „több hely a cuccoknak” (Kristóf): a gyerekkor és a költözés lomjai. Díszlet / apróság; méz nincs rajta, szám és felirat nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z; ami falnak dől, annak a döntött része a z = 0 síkig ér (a fal −Z). Lépték: 1 egység ≈ 0,5 m.
//  Tónus-lépcső (docs/jatek-iranyelvek.md 4.): a padló #74593E (L* ≈ 40), a térdfal #EDE3CB (L* ≈ 90); a fő felületek L* ≥ 55 (a falnak dőlteké 55–75) vagy ≤ 25.
//  rolledRug – feltekert szőnyeg: meleg piros test, krém sáv és két madzag-kötés, a végén a tekercs spirálja. opts.standing: true = függőlegesen, 5°-kal a falnak döntve (0,57 × 0,73 × 2,7) ·
//    false = fekve, X mentén, a hátoldala a falnál (2,89 × 0,57 × 0,57; a spirál +X felé néz). Elemszám 7.
//  oldFrames – falnak döntött régi ablakszárny és ajtólap egymás mellett (3,25 × 0,5 × 3,6). Az ajtó (1,5 × 3,6; 6°-kal dől): halvány zsálya festés, négy kazetta, kilincs és zárlemez. A szárny (1,4 × 1,9; 11°): kopott fa keret,
//    kereszt-osztó, halvány üveg, kis kampó. A faltól és a padlótól is elválik. Elemszám 8.
//  crib – szétszedett kiságy (4,2 × 0,75 × 1,9): két rácsos oldal (1,1 m) egymás mögött, két piros madzagkötéssel összekötve, mellettük a fejvég (magas) és a lábvég, mind a falnak döntve; világos fenyő. Elemszám 9.
//  highChair – régi fa etetőszék (1,05 × 1,38 × 2,2): kissé kifelé álló négy láb, ülés-párna, háttámla két léccel, karfa, sötét tálca, lábtartó. Az eleje +Z. Elemszám 8.
//  rockingHorse – fa hintaló (0,88 × 2,69 × 2,2): krémszínű test, nyereg, sötét sörény és farok, két ívelt talp (8 szakaszból). Az eleje +Z. Elemszám 9.
//  Betöltési sorrend: 3d/f-modellek.js és 3d/f-padlas.js UTÁN (a segédeit használja: F_MODELS.shape, beam, atticTones). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-padlas.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.beam) throw new Error('f-padlas4.js: előbb a 3d/f-modellek.js és a 3d/f-padlas.js töltődjön be');
  const { pal, shift, up, block, ico, beam, atticTones } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const mix = (a, b, k) => F().mix(a, b, k);
  // elforgatva (r) a padlóra és a falra (z ≥ 0) fektetve, X-ben középre igazítva: a legalacsonyabb pont y = 0, a leghátsó z = 0
  const settle = (K, inner, r) => { const t = K.model().merge(inner, { r }); let y = 1e9, z = 1e9, x0 = 1e9, x1 = -1e9;
    for(const tris of t.groups().values()) for(const q of tris) for(const p of q){ y = Math.min(y, p[1]); z = Math.min(z, p[2]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
    return K.model().merge(t, { t:[-(x0 + x1) / 2, -y, -z] }); };

  // ================= FELTEKERT SZŐNYEG =================
  function rolledRug(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), S = !!o.standing, L = S ? 2.6 : 2.8, R = 0.25, rug = mix(P.red, P.cream, 0.25), tie = T.kraftDark;
    m.add(up(K, R, R, L, 8), { color:rug });
    m.add([0.14, L - 0.5].map(y => shift(up(K, R + 0.02, R + 0.02, 0.2, 8), 0, y, 0)).flat(), { color:P.cream });                          // krém sáv
    m.add([L * 0.36, L * 0.64].map(y => shift(up(K, R + 0.035, R + 0.035, 0.06, 8), 0, y, 0)).flat(), { color:tie });                      // madzag-kötés
    m.add(up(K, R * 0.8, R * 0.8, 0.03, 8), { color:mix(rug, P.cream, 0.3), t:[0, L, 0] });                                                // a tekercs vége: külső réteg
    m.add(up(K, R * 0.5, R * 0.5, 0.05, 8), { color:P.cream, t:[0, L, 0] });                                                              // belső réteg
    m.add(up(K, R * 0.2, R * 0.2, 0.07, 8), { color:mix(rug, P.trunk, 0.5), t:[0, L, 0] });                                                // a közepe
    m.add(up(K, R * 0.9, R * 0.9, 0.04, 8), { color:mix(rug, P.trunk, 0.3), t:[0, -0.02, 0] });                                            // alsó vég
    return settle(K, m, S ? [-5, 0, 0] : [0, 0, -90]);
  }

  // ================= RÉGI ABLAK ÉS AJTÓ =================
  function oldFrames(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), door = K.model(), sash = K.model(), paint = mix(P.leaf, P.cream, 0.28), raised = mix(paint, P.trunk, 0.14), wood = mix(P.stone, P.soil, 0.38);
    door.add(block(K, 1.5, 3.6, 0.12, 0.02), { color:paint });
    door.add([[-0.36, 2.05, 1.3], [0.36, 2.05, 1.3], [-0.36, 0.4, 1.1], [0.36, 0.4, 1.1]].map(([x, y, h]) => shift(slab(K, 0.52, h, 0.04), x, y, 0.07)).flat(), { color:raised });   // kazetták
    door.add(shift(ico(K, 0.075, 0), 0.52, 1.75, 0.15), { color:P.graphite }); door.add(shift(slab(K, 0.14, 0.36, 0.02), 0.52, 1.57, 0.07), { color:T.steel });   // kilincs + zárlemez
    const fw = 1.4, fh = 1.9, e = 0.15;
    sash.add([beam(K, [-fw / 2, e / 2, 0], [fw / 2, e / 2, 0], 0.14, e), beam(K, [-fw / 2, fh - e / 2, 0], [fw / 2, fh - e / 2, 0], 0.14, e), beam(K, [-fw / 2 + e / 2, 0, 0], [-fw / 2 + e / 2, fh, 0], e, 0.14, [0, 0, 1]), beam(K, [fw / 2 - e / 2, 0, 0], [fw / 2 - e / 2, fh, 0], e, 0.14, [0, 0, 1])].flat(), { color:wood });
    sash.add([beam(K, [0, e, 0], [0, fh - e, 0], 0.09, 0.1, [0, 0, 1]), beam(K, [-fw / 2 + e, fh * 0.55, 0], [fw / 2 - e, fh * 0.55, 0], 0.09, 0.1)].flat(), { color:wood });   // osztók
    sash.add(shift(slab(K, fw - 2 * e + 0.04, fh - 2 * e + 0.04, 0.025), 0, e - 0.02, 0), { color:'glass:2' });
    sash.add(shift(slab(K, 0.05, 0.22, 0.05), fw / 2 - 0.2, fh * 0.55 - 0.1, 0.09), { color:T.dark });                                     // kis kampó
    const d = settle(K, door, [-6, 0, 0]), s = settle(K, sash, [-11, 0, 0]);
    return m.merge(d, { t:[0.95, 0, 0] }).merge(s, { t:[-0.85, 0, 0] });
  }

  // ================= SZÉTSZEDETT KISÁGY =================
  function crib(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wood = mix(P.wood, P.soil, 0.2), cord = mix(P.red, P.cream, 0.25);
    const panel = (w, h, bars, post, arch) => { const p = K.model(), x0 = -w / 2 + 0.07, pts = [];
      p.add([-1, 1].map(s => beam(K, [s * (w / 2 - 0.07), 0, 0], [s * (w / 2 - 0.07), post, 0], 0.14, 0.12, [0, 0, 1])).flat(), { color:wood });
      p.add([beam(K, [-w / 2, h - 0.07, 0], [w / 2, h - 0.07, 0], 0.13, 0.1), beam(K, [-w / 2, 0.22, 0], [w / 2, 0.22, 0], 0.13, 0.1)].flat(), { color:wood });
      for(let i = 1; i <= bars; i++){ const x = x0 + (w - 0.14) * i / (bars + 1); pts.push(beam(K, [x, 0.22, 0], [x, h - 0.07, 0], 0.06, 0.06, [0, 0, 1])); }
      p.add(pts.flat(), { color:mix(wood, P.cream, 0.25) }); return p; };
    const side = panel(2.2, 1.3, 9, 1.4), ring = K.model();
    for(const y of [0.5, 1.0]) for(const [w, d, x, z] of [[2.28, 0.05, 0, -0.05], [2.28, 0.05, 0, 0.35], [0.05, 0.45, -1.12, 0.15], [0.05, 0.45, 1.12, 0.15]]) ring.add(shift(slab(K, w, 0.1, d), x, y, z), { color:cord });
    m.merge(settle(K, K.model().merge(side).merge(side, { t:[0, 0, 0.3] }).merge(ring), [-8, 0, 0]), { t:[-0.95, 0, 0] });                  // két oldal, madzaggal összekötve
    m.merge(settle(K, panel(1.3, 1.9, 5, 1.9), [-9, 0, 0]), { t:[1.45, 0, 0] });                                                          // fejvég
    m.merge(settle(K, panel(1.3, 1.35, 5, 1.35), [-9, 0, 0]), { t:[1.45, 0, 0.42] });                                                      // lábvég
    return m;
  }

  // ================= ETETŐSZÉK =================
  function highChair(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), pale = T.plank, tray = mix(P.trunk, 0x000000, 0.2), pad = mix(P.leaf, P.cream, 0.2);
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => beam(K, [sx * 0.38, 1.1, sz * 0.36], [sx * 0.46, 0.03, sz * 0.46], 0.09, 0.09)).flat(), { color:pale });   // lábak
    m.add(shift(slab(K, 0.86, 0.08, 0.82), 0, 1.1, 0), { color:pale }); m.add(shift(slab(K, 0.7, 0.09, 0.66), 0, 1.18, 0.02), { color:pad });
    m.add([-1, 1].map(s => beam(K, [s * 0.38, 1.1, -0.38], [s * 0.38, 2.2, -0.46], 0.09, 0.09)).flat(), { color:pale });                     // háttámla-oszlopok
    m.add([1.62, 2.0].map(y => beam(K, [-0.38, y, -0.4 - (y - 1.1) * 0.07], [0.38, y, -0.4 - (y - 1.1) * 0.07], 0.07, 0.08)).flat(), { color:T.kraftDark });
    m.add([-1, 1].map(s => beam(K, [s * 0.4, 1.6, -0.42], [s * 0.4, 1.55, 0.42], 0.07, 0.07)).flat(), { color:pale });                      // karfák
    m.add([shift(slab(K, 0.96, 0.05, 0.62), 0, 1.6, 0.52), shift(slab(K, 0.96, 0.1, 0.05), 0, 1.65, 0.83)].flat(), { color:tray });          // tálca + pereme
    m.add([beam(K, [-0.42, 0.45, 0.42], [0.42, 0.45, 0.42], 0.06, 0.06), beam(K, [-0.42, 0.45, -0.42], [0.42, 0.45, -0.42], 0.06, 0.06)].flat(), { color:T.kraftDark });   // lábtartó + keresztléc
    return m;
  }

  // ================= HINTALÓ =================
  function rockingHorse(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), body = mix(P.stone, P.wood, 0.25), dark = mix(P.trunk, 0x000000, 0.2), rock = T.kraftDark, R = 2.4, ry = z => R - Math.sqrt(R * R - z * z) + 0.055;
    const arc = x => Array.from({ length:8 }, (_, i) => { const a = (-33 + 66 * i / 7) * Math.PI / 180, b = (-33 + 66 * (i + 1) / 7) * Math.PI / 180; return beam(K, [x, R * (1 - Math.cos(a)) + 0.055, R * Math.sin(a)], [x, R * (1 - Math.cos(b)) + 0.055, R * Math.sin(b)], 0.11, 0.11); }).slice(0, 7).flat();
    m.add([-0.36, 0.36].flatMap(arc), { color:rock });
    m.add([[-1, 0.52], [1, 0.52], [-1, -0.52], [1, -0.52]].map(([sx, z]) => beam(K, [sx * 0.3, 1.0, z], [sx * 0.36, ry(z * 1.4), z * 1.4], 0.13, 0.12)).flat(), { color:body });
    m.add(shift(block(K, 0.62, 0.52, 1.5, 0.08), 0, 0.78, 0), { color:body });
    m.add(beam(K, [0, 1.15, 0.5], [0, 1.82, 0.8], 0.3, 0.3), { color:body });                                                              // nyak
    m.add(beam(K, [0, 1.85, 0.78], [0, 1.6, 1.28], 0.28, 0.36), { color:body });                                                           // fej + pofa
    m.add([-0.1, 0.1].map(x => beam(K, [x, 1.95, 0.76], [x, 2.2, 0.7], 0.08, 0.06)).flat(), { color:dark });                                // fülek
    m.add([[0, 1.1, 0.34], [0, 1.4, 0.5], [0, 1.65, 0.62], [0, 1.9, 0.74]].map(([x, y, z]) => shift(slab(K, 0.1, 0.22, 0.2), x, y - 0.05, z - 0.14)).flat(), { color:dark });   // sörény
    m.add(beam(K, [0, 1.2, -0.7], [0, 0.65, -0.98], 0.13, 0.16), { color:dark });                                                           // farok
    m.add(shift(block(K, 0.68, 0.12, 0.55, 0.03), 0, 1.04, 0.05), { color:mix(P.red, P.cream, 0.1) });                                      // nyereg
    return m;
  }

  Object.assign(FM, { rolledRug, oldFrames, crib, highChair, rockingHorse });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

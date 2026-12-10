// ============================================================
//  F PADLÁS – LOM II. – szán, játékláda, régi szekrény, függő égő, a padlás lomja (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a padlás „több hely a cuccoknak” (Kristóf) + a játéktárgyak: bareBulb (az égő), junkPile (a „lom_padlason”: A lom a padláson). Méz nincs rajtuk, szám és felirat nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: 1 egység ≈ 0,5 m. A színek tónusa a középtónusú padlóhoz (L* ≈ 56) képest világos (≥ 70) vagy sötét (≤ 40).
//  sled 0,8 × 1,6 × 0,55 (X × Z × Y): fa szán vas talpakkal, négy lábbal, hat deszkával, felkunkorodó orral, elöl kormányrúd és kötél. Az eleje +Z. Elemszám 5.
//  toyChest 1 × 0,8 × 0,73 (X × Z × Y): zsálya játékláda vasalt sarkokkal, a fedele hátul zsanéros és résnyire nyitva; a résből plüssmaci, piros labda és fakocka kandikál. Az eleje +Z. Elemszám 6.
//  atticCabinet 1,26 × 1,0 × 1,2 (X × Z × Y): régi, sötét fa szekrény négy lábon, két kazettás ajtóval, gombokkal, kiugró párkánnyal. Az eleje +Z. Elemszám 5.
//  bareBulb – lógó égő. Origó = a mennyezeti rózsa (y = 0, a rózsa teteje); lefelé lóg: zsinór y = −0,9-ig, foglalat, égő; kb. 0,3 × 0,3 × 1,55 (LED: 1,45). opts: led (false: régi izzó – körte alakú üveg, benne a hevítőszál ·
//    true: LED – matt fehér gömb, bordás alu talp, zöld gyűrű) · on (a bura krém-fehéren világít; false: az üveg áttetszik / a LED matt). Elemszám 5 (égve 6).
//  junkPile – A lom a padláson (a játékban a „lom_padlason” tárgy, pos x 3,2 · z −2,9). opts.tidy: false = rendetlen halom: törött szék, két szemeteszsák, feltekert szőnyeg, dobozok, plüssmaci, labda, kockák (kb. 2,9 × 2,0 × 0,75) ·
//    true = három rendezett kupac a nagy dobozokból, mindegyiken más színű pánt (zsálya = javítanivaló, kék = továbbadható, grafit = hulladék) és címke-lap (szöveg nélkül), mellette a megjavított szék (kb. 2,9 × 0,7 × 1,0). Elemszám 7 / 7.
//  Betöltési sorrend: 3d/f-modellek.js és 3d/f-padlas.js UTÁN (a segédeit használja: F_MODELS.shape, beam, atticTones). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-padlas.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.beam) throw new Error('f-padlas3.js: előbb a 3d/f-modellek.js és a 3d/f-padlas.js töltődjön be');
  const { pal, shift, up, block, bake, ico, beam, atticTones } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const mix = (a, b, k) => F().mix(a, b, k);
  const lay = (K, tris, r, x, z) => { const rot = bake(K, tris, { r }); let lo = 1e9; for(const t of rot) for(const q of t) lo = Math.min(lo, q[1]); return shift(rot, x, -lo, z); };   // elforgatva a padlóra fektetve (a legalacsonyabb pont y = 0)

  // ================= SZÁN =================
  function sled(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), r = [], legs = [], slats = [];
    for(const x of [-0.3, 0.3]){
      r.push(beam(K, [x, 0.03, -0.75], [x, 0.03, 0.3], 0.05, 0.06), beam(K, [x, 0.03, 0.3], [x, 0.46, 0.76], 0.05, 0.06));   // talp + felkunkorodó orr
      for(const z of [-0.5, 0.1]) legs.push(beam(K, [x, 0.04, z], [x, 0.36, z], 0.06, 0.06));
    }
    for(let i = 0; i < 6; i++) slats.push(shift(slab(K, 0.8, 0.04, 0.18), 0, 0.34, -0.62 + i * 0.2));
    m.add(r.flat(), { color:T.dark }); m.add(legs.flat(), { color:T.heavy }); m.add(slats.flat(), { color:T.plank });
    m.add(beam(K, [-0.3, 0.5, 0.78], [0.3, 0.5, 0.78], 0.06, 0.06), { color:T.heavy });                                // kormányrúd
    m.add([beam(K, [-0.3, 0.5, 0.78], [0, 0.4, 0.82], 0.03, 0.03), beam(K, [0.3, 0.5, 0.78], [0, 0.4, 0.82], 0.03, 0.03)].flat(), { color:P.cream });
    return m;
  }

  // ================= JÁTÉKLÁDA =================
  function toyChest(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), sage = mix(P.leaf, P.cream, 0.45), lid = K.model(), toy = mix(P.wood, P.soil, 0.5);
    m.add(block(K, 1, 0.42, 0.8, 0.03), { color:sage });
    m.add([-0.32, 0.32].map(x => shift(slab(K, 0.08, 0.43, 0.82), x, 0, 0)).flat(), { color:T.heavy });                    // vaspántok
    lid.add(block(K, 1.02, 0.06, 0.82, 0.02), { color:sage, t:[0, 0, 0.41] }); lid.add([-0.32, 0.32].map(x => shift(slab(K, 0.08, 0.07, 0.83), x, 0, 0.41)).flat(), { color:T.heavy });
    m.merge(lid, { r:[-22, 0, 0], t:[0, 0.42, -0.4] });
    m.add([shift(ico(K, 0.1, 1), -0.22, 0.5, 0.25), shift(ico(K, 0.04, 0), -0.3, 0.58, 0.25), shift(ico(K, 0.04, 0), -0.14, 0.58, 0.25)].flat(), { color:toy });   // maci feje + fülei
    m.add(shift(ico(K, 0.09, 0), 0.26, 0.5, 0.28), { color:P.red });                                                       // labda
    m.add(block(K, 0.14, 0.14, 0.14, 0.01), { color:T.kraft, r:[0, 25, 0], t:[0.0, 0.42, 0.2] });                         // fakocka
    return m;
  }

  // ================= RÉGI SZEKRÉNY =================
  function atticCabinet(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), body = mix(P.trunk, P.soil, 0.3), panel = mix(body, P.wood, 0.18);
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => shift(slab(K, 0.1, 0.1, 0.1), sx * 0.5, 0, sz * 0.38)).flat(), { color:mix(body, F().INK, 0.2) });
    m.add(block(K, 1.2, 1.0, 0.9, 0.03), { color:body, t:[0, 0.1, 0] });
    m.add(block(K, 1.26, 0.1, 0.96, 0.03), { color:mix(body, F().INK, 0.2), t:[0, 1.1, 0] });                              // párkány
    m.add([-0.29, 0.29].map(x => shift(slab(K, 0.5, 0.74, 0.03), x, 0.23, 0.45)).flat(), { color:panel });                  // ajtó-kazetták
    m.add([-0.04, 0.04].map(x => shift(ico(K, 0.045, 0), x, 0.62, 0.48)).flat(), { color:P.cream });                        // gombok
    return m;
  }

  // ================= LÓGÓ ÉGŐ =================
  function bareBulb(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), led = !!o.led, on = !!o.on;
    m.add(up(K, 0.07, 0.07, 0.03, 8), { color:P.cream, t:[0, -0.03, 0] });                                                // mennyezeti rózsa
    m.add(up(K, 0.015, 0.015, 0.9, 6), { color:T.dark, t:[0, -0.93, 0] });                                                // zsinór
    m.add(up(K, 0.05, 0.055, 0.12, 8), { color:P.graphite, t:[0, -1.05, 0] });                                            // foglalat
    if(led){
      m.add([0, 1, 2].map(i => shift(up(K, 0.075 - i * 0.005, 0.08 - i * 0.005, 0.025, 8), 0, -1.1 - i * 0.04, 0)).flat(), { color:T.steel });   // bordás alu talp
      m.add(shift(ico(K, 0.13, 1), 0, -1.3, 0), { color:on ? P.white : mix(P.cream, P.graphite, 0.28) });                 // matt bura
      m.add(up(K, 0.08, 0.08, 0.02, 8), { color:P.leaf, t:[0, -1.23, 0] });                                                // zöld gyűrű
    } else {
      m.add(up(K, 0.04, 0.07, 0.1, 8), { color:T.steel, t:[0, -1.17, 0] });                                                // üvegnyak
      m.add(bake(K, ico(K, 0.14, 1), { s:[1, 1.15, 1] }), { color:on ? P.white : 'glass:1', t:[0, -1.38, 0] });          // körte alakú bura
      if(!on) m.add([beam(K, [-0.04, -1.25, 0], [-0.04, -1.38, 0], 0.012, 0.012), beam(K, [0.04, -1.25, 0], [0.04, -1.38, 0], 0.012, 0.012), beam(K, [-0.04, -1.38, 0], [0.04, -1.38, 0], 0.012, 0.012)].flat(), { color:P.graphite });   // hevítőszál
    }
    if(on) m.add([0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + 0.3, y = led ? -1.3 : -1.38; return beam(K, [Math.cos(a) * 0.2, y + Math.sin(a) * 0.2, 0], [Math.cos(a) * 0.3, y + Math.sin(a) * 0.3, 0], 0.025, 0.025); }).flat(), { color:P.white });   // fénysugarak
    return m;
  }

  // ================= LOMHALOM =================
  const chair = (K, T, noLeg) => [...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].filter((_, i) => i !== noLeg).map(([x, z]) => beam(K, [x, 0, z], [x, 0.44, z], 0.06, 0.06)).flat(), ...shift(K.box(0.5, 0.05, 0.5), 0, 0.46, 0),
    ...[-0.2, 0.2].map(x => beam(K, [x, 0.48, -0.2], [x, 1.0, -0.2], 0.06, 0.06)).flat(), ...shift(K.box(0.46, 0.08, 0.04), 0, 0.84, -0.2), ...shift(K.box(0.46, 0.08, 0.04), 0, 0.64, -0.2)];
  function junkPile(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model();
    if(o.tidy){
      const xs = [-0.45, 0.35, 1.15], band = [mix(P.leaf, P.cream, 0.3), mix(P.water, P.graphite, 0.35), P.graphite];
      m.add(xs.flatMap(x => [shift(block(K, 0.7, 0.5, 0.6, 0.03), x, 0, 0), shift(block(K, 0.7, 0.5, 0.6, 0.03), x, 0.5, 0)]).flat(), { color:T.kraft });
      xs.forEach((x, i) => m.add([shift(slab(K, 0.72, 0.12, 0.05), x, 0.3, 0.3), shift(slab(K, 0.72, 0.12, 0.05), x, 0.8, 0.3)].flat(), { color:band[i] }));   // színes pánt
      m.add(xs.flatMap(x => [shift(slab(K, 0.3, 0.16, 0.02), x, 0.1, 0.335), shift(slab(K, 0.3, 0.16, 0.02), x, 0.6, 0.335)]).flat(), { color:P.cream });   // üres címke-lap
      m.add(chair(K, T).map(t => t.map(p => [p[0] - 1.1, p[1], p[2]])), { color:T.plank });                               // a megjavított szék
    } else {
      m.add([...lay(K, chair(K, T, 3), [0, 30, 80], -0.2, -0.1), ...lay(K, beam(K, [0, 0, 0], [0, 0.44, 0], 0.06, 0.06), [70, 0, 25], 0.5, 0.5)], { color:T.plank });   // törött szék + a levált lába
      m.add([shift(ico(K, 0.36, 1), 0.65, 0.31, -0.3), shift(ico(K, 0.3, 1), 0.3, 0.26, -0.5)].flat(), { color:P.graphite, s:[1, 0.85, 1] });               // szemeteszsákok
      m.add(lay(K, K.cylinder(0.14, 0.14, 1.1, 8), [0, 0, 82], 0.0, 0.62), { color:mix(P.red, P.cream, 0.45) });             // feltekert szőnyeg
      m.add([lay(K, block(K, 0.8, 0.5, 0.6, 0.03), [0, -14, 0], -0.7, -0.75), lay(K, block(K, 0.6, 0.4, 0.5, 0.03), [0, 22, 4], 0.6, 0.4)].flat(), { color:T.kraft });
      m.add([shift(ico(K, 0.13, 1), 0.95, 0.12, 0.3), shift(ico(K, 0.07, 0), 0.9, 0.3, 0.3), shift(ico(K, 0.05, 0), 1.04, 0.3, 0.3)].flat(), { color:mix(P.leaf, P.cream, 0.55) });   // maci
      m.add(shift(ico(K, 0.1, 0), 1.25, 0.1, 0.65), { color:P.red });
      m.add([lay(K, K.box(0.14, 0.14, 0.14), [0, 20, 0], 0.7, 0.8), lay(K, K.box(0.14, 0.14, 0.14), [10, 50, 0], 0.88, 0.75)].flat(), { color:P.cream });
    }
    return m;
  }

  Object.assign(FM, { sled, toyChest, atticCabinet, bareBulb, junkPile });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

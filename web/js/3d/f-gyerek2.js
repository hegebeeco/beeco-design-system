// ============================================================
//  F GYEREKSZOBA II. – íróasztal (fiók), gyerek forgószék, laptop – kattintásra mozgó részekkel (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom gyerekszobája (docs/jatek-iranyelvek.md 4a.). A rig szerződése: a builder mellé XRig(K, o) → { body, parts:[{ id, model, pivot, kind, axis, to, dur }] },
//  a rész koordinátái a pivothoz képest; a sima X(K, o) = F_MODELS.shape.kidsRigAt(K, XRig(K, o), 0) (nyugalmi állapot: ugyanaz a forma). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. 1 egység ≈ 0,5 m.
//  Tónus: a padló #988265 (L* 55,7); a fő tömegek világos tölgy (86), zsálya, terrakotta (75), krém (98) vagy sötét (olíva 35, grafit 30) – ≥ 19 L* a padlótól.
//  desk 1,9 × 0,95 × 1,2 (X × Z × Y): világos tölgy íróasztal, balra két láb és kereszt-léc, jobbra fiókos tömb (két fiók, terrakotta front, olíva gomb); a lapon olíva ceruzatartó három ceruzával és zsálya füzet. Elemszám 11.
//    Rig: id drawer – a felső fiók (front + tálca, benne jegyzettömb és kártya), pivot [0,625 · 0,86 · 0], slide z +0,5. A tömb belseje (oldalak, hátlap, osztó, alj) a body-ban.
//  officeChair 0,8 × 0,8 × 1,4: gyerek forgószék – sötét ötágú talp görgőkkel, acél gázrugó, terrakotta ülés és háttámla. Elemszám 7.
//    Rig: id seat – az ülés + háttámla, pivot [0 · 0,6 · 0] (a gázrugó teteje), spin y, to 1 (egy fordulat).
//  laptop 0,55 × 0,48 × 0,4 (X × Z × Y; talp y = 0, az eleje +Z): acélszürke test, sötét billentyűzet, nyitott fedél (105°), világos képernyő felirat nélkül. Elemszám 6.
//    Rig: id lid – a fedél, pivot [0 · 0,055 · −0,12] (a hátsó él), rot x, to +105 (a nyugalmi állapot nyitott; +105-tel lecsukódik a billentyűzetre; a fedél kb. 105°-ra van nyitva a geometriában).
//  Betöltési sorrend: 3d/f-modellek.js, 3d/f-padlas.js (beam) és 3d/f-gyerek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-gyerek.js') : null);
  if(!FM || !FM.shape.kidsTones || !FM.shape.beam) throw new Error('f-gyerek2.js: előbb a 3d/f-modellek.js, a 3d/f-padlas.js és a 3d/f-gyerek.js töltődjön be');
  const { pal, color, shift, bake, ico, up, block, rod, beam, kidsTones:tones, kidsRigAt:rigAt } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const box = (K, w, h, d, x, y, z) => shift(slab(K, w, h, d), x, y, z);
  const soft = (K, w, h, d, x, y, z, c) => shift(block(K, w, h, d, c), x, y, z);
  const rig = (body, parts) => ({ body, parts });

  // ================= ÍRÓASZTAL =================
  function deskRig(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), c = color(P, o.color, null) || T.oak, body = K.model(), dr = K.model(), px = 0.625, py = 0.86;
    body.add(soft(K, 1.9, 0.08, 0.95, 0, 1.12, 0, 0.02), { color:c });                                                              // asztallap
    body.add([...[-0.38, 0.38].map(z => box(K, 0.1, 1.12, 0.1, -0.85, 0, z)), box(K, 0.06, 0.12, 0.78, -0.85, 0.92, 0), box(K, 0.06, 0.08, 0.78, -0.85, 0.2, 0), box(K, 1.1, 0.34, 0.03, -0.3, 0.74, -0.4)].flat(), { color:c });   // bal láb-pár, kereszt-lécek, hátfal
    body.add([box(K, 0.04, 1.12, 0.95, 0.32, 0, 0), box(K, 0.04, 1.12, 0.95, 0.93, 0, 0), box(K, 0.57, 1.12, 0.03, 0.625, 0, -0.45), box(K, 0.57, 0.04, 0.9, 0.625, 0.14, 0.0), box(K, 0.57, 0.04, 0.9, 0.625, 0.6, 0.0)].flat(), { color:c });   // a tömb váza: oldalak, hátlap, alj, osztó
    body.add(soft(K, 0.55, 0.38, 0.04, px, 0.18, 0.455, 0.01), { color:T.terra });                                                   // alsó fiók (zárva)
    body.add(shift(ico(K, 0.035, 0), px, 0.37, 0.5), { color:T.olive });                                                             // alsó fiók gombja
    body.add(up(K, 0.1, 0.09, 0.2, 8), { color:T.olive, t:[-0.62, 1.2, -0.25] });                                                   // ceruzatartó
    rod(body, K, [-0.65, 1.3, -0.25], [-0.7, 1.52, -0.22], 0.014, 5, T.red); rod(body, K, [-0.6, 1.3, -0.25], [-0.58, 1.55, -0.28], 0.014, 5, T.sage); rod(body, K, [-0.6, 1.3, -0.22], [-0.52, 1.48, -0.18], 0.014, 5, T.cream);   // három ceruza
    body.add(box(K, 0.5, 0.045, 0.36, 0.0, 1.2, 0.12), { color:T.sage }); body.add(box(K, 0.48, 0.02, 0.01, 0.0, 1.22, 0.3), { color:T.cream });   // füzet + a lapok éle
    dr.add(soft(K, 0.55, 0.44, 0.04, 0, -0.22, 0.455, 0.01), { color:T.terra });                                                      // a felső fiók frontja
    dr.add(shift(ico(K, 0.035, 0), 0, -0.02, 0.5), { color:T.olive });                                                               // gomb
    dr.add([box(K, 0.5, 0.03, 0.795, 0, -0.15, 0.0375), box(K, 0.03, 0.27, 0.795, -0.235, -0.12, 0.0375), box(K, 0.03, 0.27, 0.795, 0.235, -0.12, 0.0375), box(K, 0.5, 0.27, 0.03, 0, -0.12, -0.36)].flat(), { color:c });   // tálca
    dr.add([box(K, 0.36, 0.04, 0.26, -0.03, -0.12, 0.05), shift(slab(K, 0.14, 0.02, 0.2), 0.13, -0.12, -0.2)].flat(), { color:T.sage });   // jegyzettömb + kártya a fiókban
    dr.add(box(K, 0.12, 0.05, 0.14, -0.13, -0.12, -0.2), { color:T.cream });
    return rig(body, [{ id:'drawer', model:dr, pivot:[px, py, 0], kind:'slide', axis:'z', to:0.5 }]);
  }

  // ================= GYEREK FORGÓSZÉK =================
  function officeChairRig(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), c = color(P, o.color, null) || T.terra, body = K.model(), seat = K.model(), legs = [], wheels = [];
    for(let i = 0; i < 5; i++){ const a = i * Math.PI * 2 / 5 + 0.3, x = Math.sin(a) * 0.34, z = Math.cos(a) * 0.34;
      legs.push(beam(K, [0, 0.16, 0], [x, 0.1, z], 0.08, 0.06)); wheels.push(shift(ico(K, 0.055, 0), x, 0.055, z)); }
    body.add(legs.flat(), { color:T.dark }); body.add(wheels.flat(), { color:T.dark }); body.add(up(K, 0.075, 0.09, 0.1, 8), { color:T.dark, t:[0, 0.1, 0] });
    body.add(up(K, 0.035, 0.04, 0.4, 8), { color:T.steel, t:[0, 0.2, 0] });                                                           // gázrugó (teteje y = 0,6)
    seat.add(up(K, 0.1, 0.07, 0.05, 8), { color:T.dark });                                                                            // ülés-lemez
    seat.add(soft(K, 0.7, 0.14, 0.68, 0, 0.05, 0, 0.04), { color:c });                                                                // ülés (teteje 0,79)
    seat.add(beam(K, [0, 0.1, -0.28], [0, 0.4, -0.34], 0.07, 0.05), { color:T.dark });                                               // háttámla-tartó
    seat.add(soft(K, 0.62, 0.44, 0.09, 0, 0.36, -0.36, 0.04), { color:c });                                                          // háttámla (teteje 1,4)
    return rig(body, [{ id:'seat', model:seat, pivot:[0, 0.6, 0], kind:'spin', axis:'y', to:1 }]);
  }

  // ================= LAPTOP =================
  function laptopRig(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), body = K.model(), lid = K.model(), L = 0.36, open = -105;
    body.add(soft(K, 0.55, 0.04, 0.36, 0, 0, 0.06, 0.012), { color:T.steel });                                                       // test (z −0,12 … 0,24)
    body.add(box(K, 0.46, 0.006, 0.17, 0, 0.04, 0.02), { color:T.dark });                                                            // billentyűzet
    body.add(box(K, 0.17, 0.006, 0.08, 0, 0.04, 0.17), { color:T.cream });                                                           // érintőpad
    const shell = [soft(K, 0.55, 0.026, L, 0, 0, L / 2, 0.01), box(K, 0.51, 0.006, 0.32, 0, -0.006, L / 2)];                         // zárt állapotban a billentyűzeten fekszik (a képernyő lefelé néz)
    lid.add(bake(K, shell[0], { r:[open, 0, 0] }), { color:T.steel });
    lid.add(bake(K, shell[1], { r:[open, 0, 0] }), { color:T.dark });                                                                 // keret
    lid.add(bake(K, box(K, 0.47, 0.006, 0.29, 0, -0.011, L / 2), { r:[open, 0, 0] }), { color:T.screen });                            // képernyő (világos, felirat nélkül)
    return rig(body, [{ id:'lid', model:lid, pivot:[0, 0.063, -0.12], kind:'rot', axis:'x', to:-open }]);
  }

  const plain = name => (K, o) => rigAt(K, FM[name + 'Rig'](K, o), 0);
  Object.assign(FM, { deskRig, officeChairRig, laptopRig, desk:plain('desk'), officeChair:plain('officeChair'), laptop:plain('laptop') });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

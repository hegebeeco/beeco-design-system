// ============================================================
//  F PADLÁS – LOM IV. – régi kerékpár, síléc, kempingfelszerelés, varrógép, könyves láda (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a padlás „több hely a cuccoknak” (Kristóf): a hobbik és a nagyi holmija. Díszlet / apróság; méz nincs rajta, szám és felirat nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z; ami falnak dől, annak a döntött része a z = 0 síkig ér (a fal −Z). Lépték: 1 egység ≈ 0,5 m.
//  Tónus-lépcső (docs/jatek-iranyelvek.md 4.): a padló #74593E (L* ≈ 40), a térdfal #EDE3CB (L* ≈ 90); a fő felületek L* ≥ 55 (a falnak dőlteké 55–75) vagy ≤ 25.
//  oldBike – régi városi kerékpár (0,87 × 3,32 × 1,9): porszürke-kék váz, vékony kerekek 3 küllőpárral, nyereg, kormány, pedál, csomagtartó, kis lámpa. Alap: függőlegesen, hossza a Z mentén (eleje +Z), az oldalsó kitámasztón.
//    opts.wall: true = a pince falára akasztva: a váz síkja a fallal párhuzamos (hossza az X mentén, 3,32 × 0,54 × 1,9), a kormány a falhoz fordítva, a kerekek a falnál (z ≈ 0,06–0,22), két fali horog tartja a felső csövet; y = 0 az alsó kerékpont (a játék a kívánt magasságra emeli). Elemszám 12 / 12.
//  skis – két pár síléc botokkal a falnak döntve (1,8 × 0,71 × 3,68): kék és piros pár (felkunkorodó orr, kötés, csík), 8° / 11° dőléssel, mellettük két sötét sípálca 13°-kal. Elemszám 7.
//  campingGear – kempingfelszerelés kupacban (2,65 × 2,03 × 1,82): zsálya hátizsák felkötött hálós matraccal, fekvő sátorzsák, álló hálózsák-zsák, összecsukott kempingszék. Elemszám 11.
//  sewingMachine – lábhajtásos varrógép (1,9 × 1,01 × 2,34): sötét öntöttvas lábak, fa asztal fiókkal, a lábtekerő pedál, hajtókerék és szíj, sötét gép fej kézikerékkel. Az eleje +Z. Elemszám 12.
//  bookCrate – nyitott, léces fa láda (1,7 × 1,0 × 0,78; vinyl: 1,7 × 1,13 × 1,05): opts.kind 'books' (alap: 9 könyv, színes gerinc) · 'vinyl' (12 lemezborító, egy lemez félig kihúzva). Az eleje +Z. Elemszám 8.
//  Betöltési sorrend: 3d/f-modellek.js és 3d/f-padlas.js UTÁN (a segédeit használja: F_MODELS.shape, beam, atticTones). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-padlas.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.beam) throw new Error('f-padlas5.js: előbb a 3d/f-modellek.js és a 3d/f-padlas.js töltődjön be');
  const { pal, shift, up, block, ico, beam, atticTones } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);
  const mix = (a, b, k) => F().mix(a, b, k), dk = P => mix(P.trunk, 0x000000, 0.2);
  const settle = (K, inner, r) => { const t = K.model().merge(inner, { r }); let y = 1e9, z = 1e9, x0 = 1e9, x1 = -1e9;
    for(const tris of t.groups().values()) for(const q of tris) for(const p of q){ y = Math.min(y, p[1]); z = Math.min(z, p[2]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
    return K.model().merge(t, { t:[-(x0 + x1) / 2, -y, -z] }); };

  // ================= RÉGI KERÉKPÁR =================
  function oldBike(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), W = !!o.wall, frame = mix(P.water, P.graphite, 0.4), rot = W ? [90, 0, 0] : [0, 0, 90], dark = dk(P);
    const pt = (s, y, w) => W ? [s, y, w + 0.14] : [w, y, s], bm = (a, b, th) => beam(K, pt(...a), pt(...b), th, th);   // a, b = [hossz, magasság, oldal]
    const bx = (s0, s1, y0, y1, w0, w1) => K.hull([s0, s1].flatMap(s => [y0, y1].flatMap(y => [w0, w1].map(w => pt(s, y, w)))));
    for(const s of [-1, 1]) m.add(K.torus(0.58, 0.08, 16, 5), { color:dark, r:rot, t:pt(s, 0.66, 0) });                                  // gumi
    m.add([-1, 1].flatMap(s => [0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * 0.52, d = Math.sin(a * Math.PI / 180) * 0.52; return bm([s - c, 0.66 - d, 0], [s + c, 0.66 + d, 0], 0.025); })).flat(), { color:T.steel });   // küllők
    const tubes = [bm([-0.5, 1.5, 0], [0.78, 1.56, 0], 0.07), bm([-0.1, 0.55, 0], [0.82, 1.3, 0], 0.08), bm([-0.1, 0.55, 0], [-0.5, 1.52, 0], 0.07), bm([0.78, 1.28, 0], [0.8, 1.62, 0], 0.09)];
    for(const w of [-0.09, 0.09]) tubes.push(bm([-0.1, 0.55, w], [-1, 0.66, w], 0.05), bm([-0.5, 1.42, w], [-1, 0.66, w], 0.04), bm([0.82, 1.3, w], [1, 0.66, w], 0.05));
    m.add(tubes.flat(), { color:frame });                                                                                              // váz + villa
    m.add([bm([0.8, 1.6, 0], [0.72, 1.86, 0], 0.07), W ? bm([0.38, 1.88, 0], [1.06, 1.88, 0], 0.05) : bm([0.72, 1.88, -0.4], [0.72, 1.88, 0.4], 0.05), bm([-0.5, 1.5, 0], [-0.56, 1.8, 0], 0.06)].flat(), { color:T.steel });   // kormány + nyeregcső
    m.add(bx(-0.88, -0.32, 1.8, 1.9, -0.12, 0.12), { color:dark });                                                                    // nyereg
    m.add([bm([-0.1, 0.55, 0.16], [0.05, 0.3, 0.16], 0.05), bx(-0.1, 0.22, 0.25, 0.31, 0.12, 0.34)].flat(), { color:dark });             // hajtókar + pedál
    m.add(K.cylinder(0.2, 0.2, 0.03, 8), { color:T.steel, r:rot, t:pt(-0.1, 0.55, 0.12) });                                             // lánckerék
    m.add([bx(-1.55, -0.55, 1.28, 1.33, -0.2, 0.2), bm([-1, 0.66, 0.1], [-1.3, 1.3, 0.14], 0.04), bm([-1, 0.66, -0.1], [-1.3, 1.3, -0.14], 0.04)].flat(), { color:T.steel });   // csomagtartó
    m.add(shift(ico(K, 0.1, 0), ...pt(0.98, 1.56, 0)), { color:P.cream });                                                             // lámpa
    if(W) m.add([0, 0.5].flatMap(s => [bx(s - 0.05, s + 0.05, 1.12, 1.62, -0.14, -0.1), bx(s - 0.04, s + 0.04, 1.37, 1.41, -0.14, 0.12), bx(s - 0.04, s + 0.04, 1.37, 1.5, 0.1, 0.14)]).flat(), { color:dark });   // fali horgok
    else m.add(bm([-0.9, 0.6, 0.08], [-0.78, 0.03, 0.44], 0.05), { color:T.steel });                                                    // kitámasztó
    return m;
  }

  // ================= SÍLÉCEK =================
  function skis(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), dark = dk(P), pair = (c, lean) => { const s = K.model();
      for(const x of [-0.14, 0.14]){ s.add([beam(K, [x, 0.02, 0], [x, 3.4, 0], 0.17, 0.05, [0, 0, 1]), beam(K, [x, 3.36, 0], [x, 3.7, 0.16], 0.17, 0.04)].flat(), { color:c });
        s.add([shift(slab(K, 0.15, 0.2, 0.08), x, 1.5, 0.05), shift(slab(K, 0.15, 0.16, 0.07), x, 0.85, 0.05)].flat(), { color:dark }); s.add(shift(slab(K, 0.17, 0.45, 0.012), x, 2.35, 0.03), { color:P.cream }); }
      return settle(K, s, [-lean, 0, 0]); };
    m.merge(pair(P.binBlue, 8), { t:[-0.6, 0, 0] }).merge(pair(mix(P.red, P.cream, 0.25), 11), { t:[0.0, 0, 0.0] });
    for(const x of [0.6, 0.85]){ const p = K.model(); p.add(beam(K, [0, 0, 0], [0, 2.7, 0], 0.05, 0.05), { color:dark }); p.add(shift(up(K, 0.035, 0.04, 0.5, 6), 0, 2.2, 0), { color:T.steel }); p.add(up(K, 0.13, 0.13, 0.025, 8), { color:T.steel, t:[0, 0.25, 0] });
      m.merge(settle(K, p, [-13, 0, 0]), { t:[x, 0, 0] }); }
    return m;
  }

  // ================= KEMPINGFELSZERELÉS =================
  function campingGear(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), dark = dk(P), pack = P.leaf, light = mix(P.leaf, P.cream, 0.2), sack = mix(P.red, P.cream, 0.15), blue = mix(P.binBlue, P.cream, 0.1);
    m.add(shift(block(K, 1.0, 1.35, 0.6, 0.1), -0.55, 0, -0.1), { color:pack });                                                        // hátizsák
    m.add([shift(block(K, 1.04, 0.3, 0.66, 0.06), -0.55, 1.18, -0.1), shift(block(K, 0.8, 0.7, 0.2, 0.05), -0.55, 0.15, 0.3)].flat(), { color:light });   // fedél + elülső zseb
    m.add([-0.85, -0.25].map(x => shift(slab(K, 0.08, 1.0, 0.03), x, 0.1, 0.42)).flat(), { color:dark });                              // pántok
    m.add(K.cylinder(0.17, 0.17, 1.0, 8), { color:mix(P.binBlue, P.graphite, 0.25), r:[0, 0, 90], t:[-0.55, 1.65, -0.1] });             // felkötött matrac
    m.add(K.cylinder(0.22, 0.22, 1.5, 8), { color:blue, r:[90, 0, 0], t:[0.45, 0.22, -0.05] });                                        // sátorzsák
    m.add([shift(up(K, 0.3, 0.3, 0.75, 8), 1.2, 0, -0.1), shift(up(K, 0.12, 0.3, 0.2, 8), 1.2, 0.75, -0.1)].flat(), { color:sack });      // hálózsák-zsák
    m.add(shift(block(K, 1.6, 0.2, 0.44, 0.04), -0.35, 0, 0.95), { color:dark });                                                      // összecsukott szék: vászon
    m.add([0.72, 1.18].map(z => beam(K, [-1.15, 0.12, z], [0.45, 0.12, z], 0.06, 0.06)).flat(), { color:T.steel });                     // szék: csövek
    m.add(shift(slab(K, 0.12, 0.26, 0.56), -0.4, 0, 0.95), { color:sack });                                                            // szék: pánt
    return m;
  }

  // ================= VARRÓGÉP =================
  function sewingMachine(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), iron = dk(P), wood = T.kraftDark, ty = 1.5;
    for(const x of [-0.78, 0.78]) m.add([beam(K, [x, 0.05, -0.38], [x, 0.05, 0.38], 0.1, 0.1), beam(K, [x, 0.05, 0], [x, ty - 0.08, 0], 0.12, 0.2, [0, 0, 1]), beam(K, [x, 0.1, -0.36], [x, 0.9, -0.05], 0.07, 0.07), beam(K, [x, 0.1, 0.36], [x, 0.9, 0.05], 0.07, 0.07), beam(K, [x, ty - 0.1, -0.34], [x, ty - 0.1, 0.34], 0.1, 0.1)].flat(), { color:iron });   // öntöttvas lábak
    m.add(shift(block(K, 1.9, 0.08, 0.9, 0.02), 0, ty - 0.04, 0), { color:wood });                                                     // asztallap
    m.add([shift(block(K, 0.8, 0.22, 0.6, 0.02), -0.2, ty - 0.32, 0.02), shift(ico(K, 0.045, 0), -0.2, ty - 0.2, 0.34)].flat(), { color:wood });   // fiók + gomb
    m.add(shift(block(K, 1.1, 0.06, 0.5, 0.015), 0, 0.28, 0.02), { color:wood, r:[-6, 0, 0] });                                         // lábtekerő
    m.add(beam(K, [0.45, 0.32, -0.2], [0.6, 0.8, 0.0], 0.05, 0.05), { color:iron });                                                    // hajtórúd
    m.add(K.torus(0.46, 0.045, 14, 5), { color:iron, r:[0, 0, 90], t:[0.6, 0.8, 0] });                                         // hajtókerék
    m.add([0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * 0.42, d = Math.sin(a * Math.PI / 180) * 0.42; return beam(K, [0.6, 0.8 - d, -c], [0.6, 0.8 + d, c], 0.04, 0.04); }).flat(), { color:iron });
    m.add(beam(K, [0.6, 1.24, 0], [0.6, 1.72, 0], 0.03, 0.09), { color:T.kraft });                                                      // szíj
    m.add([shift(block(K, 1.15, 0.07, 0.4, 0.02), 0, ty, 0), shift(block(K, 0.3, 0.55, 0.3, 0.04), 0.4, ty + 0.05, -0.02), shift(block(K, 1.15, 0.22, 0.26, 0.05), 0, ty + 0.47, -0.02), shift(block(K, 0.3, 0.3, 0.28, 0.05), -0.4, ty + 0.3, 0.02)].flat(), { color:iron });   // gép: talp, oszlop, kar, fej
    m.add(K.cylinder(0.2, 0.2, 0.07, 8), { color:iron, r:[0, 0, 90], t:[0.66, ty + 0.58, -0.02] });                                    // kézikerék
    m.add([beam(K, [-0.4, ty + 0.35, 0.1], [-0.4, ty + 0.06, 0.1], 0.03, 0.03), shift(slab(K, 0.12, 0.03, 0.12), -0.4, ty + 0.05, 0.12)].flat(), { color:T.steel });   // tű + talp
    m.add([shift(slab(K, 0.5, 0.05, 0.015), 0, ty + 0.5, 0.125), shift(up(K, 0.07, 0.07, 0.14, 8), 0.1, ty + 0.7, -0.02)].flat(), { color:P.cream });                // díszcsík + cérnatekercs
    return m;
  }

  // ================= KÖNYVES LÁDA =================
  function bookCrate(K, o){
    o = o || {}; const P = pal(K, o), T = atticTones(P), m = K.model(), vinyl = o.kind === 'vinyl', wood = mix(P.wood, P.soil, 0.15), dark = dk(P), h = 0.55;
    m.add([0, 1].flatMap(i => [-0.47, 0.47].map(z => shift(slab(K, 1.7, 0.24, 0.05), 0, 0.04 + i * 0.27, z)).concat([-0.82, 0.82].map(x => shift(slab(K, 0.05, 0.24, 0.9), x, 0.04 + i * 0.27, 0)))).flat(), { color:wood });   // léceken
    m.add([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => shift(slab(K, 0.1, h, 0.1), sx * 0.8, 0, sz * 0.45)).flat(), { color:mix(wood, P.trunk, 0.25) });   // sarokoszlopok
    m.add(shift(slab(K, 1.6, 0.06, 0.88), 0, 0.03, 0), { color:mix(wood, P.trunk, 0.25) });                                              // fenék
    const cols = vinyl ? [P.cream, mix(P.red, P.cream, 0.25), P.binBlue, P.leaf] : [mix(P.red, P.cream, 0.25), P.binBlue, P.leaf, P.cream, mix(P.red, P.cream, 0.25), P.leaf, P.binBlue, mix(P.leaf, P.stone, 0.4), P.cream];
    cols.forEach((c, i) => { const n = vinyl ? 3 : 1, k = vinyl ? 0.12 : 0.17, tilt = vinyl ? (i < 2 ? 14 : -10) : (i === 3 ? 18 : i === 7 ? -14 : 0), x0 = -0.62 + i * (vinyl ? 0.0 : 0.155);
      if(vinyl) for(let j = 0; j < n; j++) m.add(shift(slab(K, 0.03, 0.66, 0.66), 0, 0.06, 0), { color:c, r:[0, 0, tilt], t:[-0.64 + (i * n + j) * 0.095, 0, 0] });
      else m.add(shift(slab(K, 0.11 + (i % 3) * 0.04, 0.52 + (i % 4) * 0.07, 0.7), 0, 0.06, 0), { color:c, r:[0, 0, tilt], t:[x0 - 0.0 + (i > 3 ? 0.0 : 0), 0, 0] }); });
    if(vinyl) m.add(K.cylinder(0.3, 0.3, 0.02, 8), { color:dark, r:[90, 0, 0], t:[0.3, 0.75, 0.62] });                                 // félig kihúzott lemez
    return m;
  }

  Object.assign(FM, { oldBike, skis, campingGear, sewingMachine, bookCrate });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

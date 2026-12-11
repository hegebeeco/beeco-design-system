// ============================================================
//  F MOZGÓ RÉSZEK (RIG) – kattintásra nyíló háztartási gépek és bútorok (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom „mozgó rész” szerződése. Builderek: F_MODELS.<név>Rig(K, opts) → { body, parts:[{ id, model, pivot, kind, axis, to, dur? }] }.
//  body = a tárgy a mozgó részek NÉLKÜL (a nyitott belsővel); a part.model koordinátái a PIVOTHOZ mérve (a pivot az origó), ugyanabban a helyi keretben (eleje +Z, talp y = 0).
//  kind: 'rot' (to: fok, előjeles; a pivotba tett csoportot a tengely körül forgasd) · 'slide' (to: egység) · 'spin' · 'wobble'. Csukva a body + a parts pontosan a sima builder (fridge, oven, dishwasher);
//  a mikró, a WC, a felsőszekrény és a mosdópult testében a fal üreges (a belsőt a rig adja), így a csukott kép ugyanaz, a háromszögszám kicsit több.
//  Az opts ugyanaz, mint a sima buildernél (age, frost, color, on, full, cistern, w, aerator…); a builderek `parts:true` opciót használják (csak a rig hívja).
//  Rigek: fridgeRig (door, Y, −100°) · ovenRig (door, X, +85°) · dishwasherRig (door, X, +85°) · microwaveRig (door, Y, −100°) · toiletRig (lid, X, −90°)
//  · wallCabinetRig (door0…, Y, ∓100° – a bal zsanérosé negatív) · vanityRig (doorL, doorR, Y, −100° / +100°).
//  Betöltési sorrend: 3d/f-modellek.js, f-konyha.js, f-konyha-gepek.js, f-konyha-butor.js, f-furdo-butor.js, f-furdo-diszlet.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-mozgo.js: előbb a 3d/f-modellek.js töltődjön be');
  if(node){ ['f-konyha.js', 'f-konyha-gepek.js', 'f-konyha-butor.js', 'f-furdo-butor.js', 'f-furdo-diszlet.js'].forEach(f => require('./' + f)); }
  const { pal, shift, up, block } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k);
  const withParts = (build, o) => build(Object.assign({}, o, { parts:true }));

  // ---- hűtő, sütő, mosogatógép: a builder `parts` opciója már szétszedi a testet és az ajtót ----
  // hűtő: az ajtó a bal első élen zsanérozva, kifelé −100° (Y körül). opts mint a fridge-nél (age, frost, color, hot, note).
  function fridgeRig(K, o){ const r = withParts(p => FM.fridge(K, p), o);
    return { body:r.body, parts:[{ id:'door', model:r.door, pivot:r.pivots.door, kind:'rot', axis:'y', to:-100 }] }; }
  // sütő: az ajtó az alsó élén, lefelé-kifelé +85° (X körül). opts: on, color.
  function ovenRig(K, o){ const r = withParts(p => FM.oven(K, p), o);
    return { body:r.body, parts:[{ id:'door', model:r.door, pivot:r.pivots.door, kind:'rot', axis:'x', to:85 }] }; }
  // mosogatógép: ugyanígy +85°; bent a két kosár és a tányérok (opts.full). opts: full, on, color.
  function dishwasherRig(K, o){ const r = withParts(p => FM.dishwasher(K, p), o);
    return { body:r.body, parts:[{ id:'door', model:r.door, pivot:r.pivots.door, kind:'rot', axis:'x', to:85 }] }; }

  // ================= MIKRÓ =================
  // a test felül-alul lekerekített hasáb, középen éles szegélyű keret: a bal oldalon 0,4 × 0,24 × 0,3 mély sütőtér (tányér, tál, étel), jobbra a panel. Az ablakos ajtó a bal élén zsanérozva, −100° (Y).
  function microwaveRig(K, o){
    const r = withParts(p => FM.microwave(K, p), o), P = pal(K, o), c = r.color, m = r.body, y = 0.03;
    m.add(block(K, 0.75, 0.09, 0.5, 0.025), { color:c, t:[0, y + 0.33, 0] }); m.add(block(K, 0.75, 0.09, 0.5, 0.025), { color:c, t:[0, y, 0] });          // tető, alj
    m.add(slab(K, 0.035, 0.29, 0.5), { color:c, t:[-0.3575, y + 0.065, 0] }); m.add(slab(K, 0.315, 0.29, 0.5), { color:c, t:[0.2175, y + 0.065, 0] });     // bal és jobb oldal (a tetőbe-aljba nyúlnak: nincs árok)
    const inner = mix(mix(P.white, P.cream, 0.6), P.graphite, 0.15);
    m.add(slab(K, 0.44, 0.24, 0.19), { color:inner, t:[-0.14, y + 0.09, -0.145] });                                                                      // hátfal
    m.add(up(K, 0.13, 0.13, 0.012, 8), { color:mix(P.graphite, P.water, 0.15), t:[-0.14, y + 0.09, 0.1] });                                            // forgótányér
    m.add(up(K, 0.06, 0.045, 0.07, 8), { color:P.cream, t:[-0.14, y + 0.102, 0.1] }); m.add(up(K, 0.05, 0.05, 0.012, 8), { color:P.orange, t:[-0.14, y + 0.166, 0.1] });   // tál leveses
    return { body:m, parts:[{ id:'door', model:r.door, pivot:r.pivots.door, kind:'rot', axis:'y', to:-100 }] };
  }

  // ================= WC =================
  // a tartály fedele a hátsó, felső élén zsanérozva (a gombokkal együtt), felfelé −90° (X); alatta a tartály pereme és a víz (a fedő alatt rejtve).
  function toiletRig(K, o){
    const r = withParts(p => FM.toilet(K, p), o), P = pal(K, o), m = r.body, c = mix(P.white, P.cream, 0.3), z = -0.385, y = 1.2;
    m.add(slab(K, 0.5, 0.012, 0.22), { color:mix(P.water, P.cream, 0.1), t:[0, y, z] });                                                                // víz
    for(const s of [-1, 1]){ m.add(slab(K, 0.04, 0.03, 0.24), { color:c, t:[s * 0.27, y, z] }); m.add(slab(K, 0.5, 0.03, 0.03), { color:c, t:[0, y, z + s * 0.125] }); }   // perem (a fedő alatt)
    m.add(up(K, 0.04, 0.04, 0.035, 6), { color:mix(c, P.graphite, 0.1), t:[0.15, y, z + 0.02] });                                                       // úszó
    return { body:m, parts:[{ id:'lid', model:r.door, pivot:r.pivots.door, kind:'rot', axis:'x', to:-90 }] };
  }

  // ================= FELSŐSZEKRÉNY =================
  // a test felül-alul lekerekített, közte éles szegélyű keret; modulonként üreg polccal, tányérokkal és poharakkal. Az ajtók a külső élükön zsanérozva: páros modul bal zsanér (−100°), páratlan jobb (+100°), Y körül.
  function wallCabinetRig(K, o){
    const r = withParts(p => FM.wallCabinet(K, p), o), P = pal(K, o), S = F(), m = r.body, w = r.w, n = r.n, cw = r.cw, d = 0.55, zc = -0.025, body = mix(r.color, S.INK, 0.1), lining = mix(r.color, P.cream, 0.5);
    m.add(block(K, w, 0.07, d, 0.02), { color:body, t:[0, 0.83, zc] }); m.add(block(K, w, 0.07, d, 0.02), { color:body, t:[0, 0, zc] });
    const edges = [-w / 2 + 0.05]; for(let i = 1; i < n; i++) edges.push(-w / 2 + 0.02 + cw * i - 0.05, -w / 2 + 0.02 + cw * i + 0.05); edges.push(w / 2 - 0.05);
    m.add(slab(K, 0.05, 0.86, d), { color:body, t:[-w / 2 + 0.025, 0.02, zc] }); m.add(slab(K, 0.05, 0.86, d), { color:body, t:[w / 2 - 0.025, 0.02, zc] });
    for(let i = 1; i < n; i++) m.add(slab(K, 0.1, 0.86, d), { color:body, t:[-w / 2 + 0.02 + cw * i, 0.02, zc] });
    m.add(slab(K, w - 0.06, 0.82, 0.28), { color:lining, t:[0, 0.04, -0.155] });                                                                 // hátfal (a keretbe nyúlik)
    for(let i = 0; i < n; i++){ const lo = edges[2 * i], hi = edges[2 * i + 1], x = (lo + hi) / 2, wd = hi - lo;
      m.add(slab(K, wd, 0.025, 0.25), { color:lining, t:[x, 0.45, 0.12] });                                                                             // polc
      for(let k = 0; k < 4; k++) m.add(up(K, 0.15, 0.15, 0.018, 8), { color:P.cream, t:[x - wd * 0.22, 0.475 + k * 0.02, 0.1] });                       // tányérhalom
      for(let k = 0; k < 3; k++) m.add(up(K, 0.04, 0.032, 0.1, 6), { color:mix(P.water, P.cream, 0.3), t:[x + wd * 0.24, 0.475, -0.02 + k * 0.1] });  // poharak
      for(let k = 0; k < 3; k++) m.add(up(K, 0.17, 0.17, 0.02, 8), { color:P.cream, t:[x - wd * 0.1, 0.07 + k * 0.02, 0.1] });                          // alsó tányérok
    }
    return { body:m, parts:r.doors.map((q, i) => ({ id:'door' + i, model:q.model, pivot:q.pivot, kind:'rot', axis:'y', to:q.side * 100 })) };
  }

  // ================= MOSDÓPULT =================
  // a szekrénytest felül-alul lekerekített, közte éles szegélyű keret; két üreg (balra törölközőhalom, jobbra tisztítószeres palackok). A két ajtó a külső élén zsanérozva: doorL −100°, doorR +100° (Y).
  function vanityRig(K, o){
    const r = withParts(p => FM.vanity(K, p), o), P = pal(K, o), m = r.body, c = r.c, W = 1.6, st = mix(P.graphite, P.cream, 0.4), cer = mix(P.white, P.cream, 0.3), shade = mix(cer, P.graphite, 0.13);
    m.add(block(K, W - 0.06, 0.1, 0.74, 0.03), { color:c, t:[0, 0.1, 0] }); m.add(block(K, W - 0.06, 0.16, 0.74, 0.03), { color:c, t:[0, 1.22, 0] });
    for(const x of [-0.735, 0, 0.735]) m.add(slab(K, x ? 0.07 : 0.1, 1.1, 0.74), { color:c, t:[x, 0.16, 0] });
    m.add(slab(K, 1.44, 1.02, 0.36), { color:mix(c, P.cream, 0.35), t:[0, 0.2, -0.185] });                                                              // hátfal (a keretbe nyúlik)
    for(const s of [-1, 1]) m.add(slab(K, 0.6, 0.025, 0.34), { color:mix(c, P.cream, 0.35), t:[s * 0.375, 0.7, 0.19] });                               // polcok
    [cer, shade, cer].forEach((q, k) => m.add(block(K, 0.44, 0.1, 0.3, 0.02), { color:q, t:[-0.38, 0.725 + k * 0.1, 0.18] }));                          // törölközőhalom
    [cer, shade].forEach((q, k) => m.add(block(K, 0.44, 0.1, 0.3, 0.02), { color:q, t:[-0.38, 0.2 + k * 0.1, 0.18] }));
    for(const [x, h] of [[0.2, 0.3], [0.38, 0.22], [0.54, 0.28]]){ m.add(up(K, 0.06, 0.06, h, 8), { color:st, t:[x, 0.725, 0.2] }); m.add(up(K, 0.06, 0.06, 0.2, 8), { color:st, t:[x, 0.2, 0.2] }); }   // palackok
    return { body:m, parts:r.doors.map(q => ({ id:q.side < 0 ? 'doorL' : 'doorR', model:q.model, pivot:q.pivot, kind:'rot', axis:'y', to:q.side * 100 })) };
  }

  Object.assign(FM, { fridgeRig, ovenRig, dishwasherRig, microwaveRig, toiletRig, wallCabinetRig, vanityRig });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

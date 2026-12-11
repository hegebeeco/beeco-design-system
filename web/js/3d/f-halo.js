// ============================================================
//  F HÁLÓSZOBA – ágy, éjjeliszekrény, komód (F stílus, Méz és olíva). Az F_MODELS-be kerülnek. Mozgó rész: éjjeliszekrény fiókja, komód felső fiókja.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom hálószobája (docs/jatek-iranyelvek.md 4a.). DÍSZLET: sötét dió bútor (L* ≈ 31) a tölgy padlón (#988265, L* 56) → ≥ 25 L*; ágynemű krém (L* ≈ 89) → ≥ 33 L*. Méz nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az ELEJE +Z, a fal a −Z oldalon (az ágy FEJVÉGE a falnál). Lépték: 1 egység ≈ 0,5 m.
//  Méretek (X × Z × Y): doubleBed 3,2 × 3,4 × 1,6 (a fejvég magassága; a matrac teteje y = 1,0, a paplan 1,22) · nightstand 0,9 × 0,9 × 1,0 (a teteje y = 1,0; rajta lámpa, könyv; mellette +0,5 fiók) · dresser 1,6 × 0,75 × 1,35 (a teteje y = 1,35).
//  opts: doubleBed { color } (a paplan és a párna színe, alap krém; szerep vagy szám) · mindhárom { open:true } = a mozgó rész nyitva (a katalógus és a próbalap használja; a játék a Rig-et használja).
//  Elemszám (body + parts): doubleBed 11 · nightstand 15 · dresser 18.
//  RIG (MOZGO-SZERZODES): nightstandRig → body + parts[drawer: pivot [0, 0.76, 0], slide z +0,5] · dresserRig → body + parts[drawer: pivot [0, 1.095, 0], slide z +0,5 (a felső fiók)].
//  F_MODELS.assembleRig(rig, open) a Rig-ből sima modellt rak (open:false = nyugalmi állapot) – a többi hálós / előszobai fájl is ezt használja.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-halo.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block, bake } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k);
  const box = (K, w, h, d, x, y, z) => shift(shift(K.box(w, h, d), 0, h / 2, 0), x, y, z);                      // éles hasáb: közepe (x, z), alja y
  const cbox = (K, w, h, d, x, y, z, r) => bake(K, K.box(w, h, d), { r:r || [0, 0, 0], t:[x, y, z] });          // a közepe (x, y, z), r fokban
  // a hálós és előszobai bútor közös tónusai (sötét dió, krém, zsálya, terrakotta, olíva)
  const tones = P => { const wood = mix(P.trunk, P.graphite, 0.3);
    return { wood, woodDark:mix(wood, F().INK, 0.4), inset:mix(wood, P.cream, 0.1), cream:mix(P.cream, P.stone, 0.3), sage:mix(P.leaf, P.cream, 0.4), terra:mix(P.red, P.cream, 0.15),
      deepTerra:mix(P.red, F().INK, 0.45), olive:mix(P.forest, P.graphite, 0.25), graphite:mix(P.graphite, F().INK, 0.3), steel:mix(P.graphite, P.cream, 0.7) }; };
  const neg = v => [-v[0], -v[1], -v[2]];
  // add(m, pivot)(tris, szín): a részek a pivothoz mérve épülnek (a pivot az origó); pivot nélkül a test
  const put = (m, pv) => (tris, c) => m.add(pv ? shift(tris, ...neg(pv)) : tris, { color:c });
  // Rig → modell: a részek a pivotukba téve; open:true = a mozgás végállapota (rot/wobble: to fok, slide: to egység, spin: 0)
  function assembleRig(rig, open){
    const m = rig.body;
    for(const p of rig.parts){ const t = p.pivot.slice(), r = [0, 0, 0], i = { x:0, y:1, z:2 }[p.axis], v = open ? p.to : 0;
      if(p.kind === 'slide') t[i] += v; else if(p.kind !== 'spin') r[i] = v;
      m.merge(p.model, { t, r }); }
    return m;
  }

  // ================= ÁGY =================
  // dupla ágy: dió keret magas fejvéggel és alacsony lábvéggel, matrac, krém paplan (oldalt lelóg), felhajtott sáv, két párna, zsálya takaró a láb felé, egy zsálya díszpárna. Nem mozog.
  function doubleBed(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), c = color(P, o.color, null) || T.cream, m = K.model(), pu = mix(c, P.cream, 0.4);
    m.add([-1, 1].flatMap(sx => [-1, 1].map(sz => box(K, 0.2, 0.15, 0.2, sx * 1.5, 0, sz * 1.6))).flat(), { color:T.woodDark });   // négy láb
    m.add(block(K, 3.2, 0.3, 3.4, 0.04), { color:T.wood, t:[0, 0.15, 0] });                                   // keret
    m.add(block(K, 3.2, 1.45, 0.2, 0.05), { color:T.wood, t:[0, 0.15, -1.6] });                               // fejvég (1,6 magas)
    m.add(block(K, 3.2, 0.55, 0.15, 0.04), { color:T.wood, t:[0, 0.15, 1.625] });                              // lábvég
    m.add(block(K, 3.0, 0.55, 3.15, 0.07), { color:mix(T.cream, T.wood, 0.25), t:[0, 0.45, 0.05] });          // matrac (a teteje y = 1,0)
    m.add(block(K, 3.1, 0.22, 2.0, 0.07), { color:c, t:[0, 1.0, 0.75] });                                     // paplan
    m.add([-1, 1].map(s => box(K, 0.08, 0.5, 2.0, s * 1.55, 0.72, 0.75)).flat(), { color:c });                // oldalt lelógó rész
    m.add(block(K, 3.1, 0.12, 0.42, 0.04), { color:mix(c, T.sage, 0.35), t:[0, 1.0, -0.4] });                 // felhajtott sáv
    m.add(block(K, 3.12, 0.15, 0.7, 0.05), { color:T.sage, t:[0, 1.22, 1.2] });                               // takaró a láb felé
    m.add([-1, 1].map(s => bake(K, block(K, 1.2, 0.28, 0.7, 0.1), { r:[-12, 0, 0], t:[s * 0.78, 1.0, -1.1] })).flat(), { color:pu });   // két párna
    m.add(bake(K, block(K, 0.6, 0.22, 0.5, 0.08), { r:[-22, 18, 0], t:[0.15, 1.2, -0.85] }), { color:T.sage });   // díszpárna
    return m;
  }

  // ================= ÉJJELISZEKRÉNY =================
  // 0,9 × 0,9 × 1,0: dió, négy rövid láb, felül egy fiók, alatta nyitott polc (két könyv); tetején lámpa (terrakotta talp, krém búra) és könyv. A fiók: slide +Z 0,5.
  function nightstandRig(K, o){
    const P = pal(K, o), T = tones(P), body = K.model(), dr = K.model(), pv = [0, 0.76, 0], b = put(body), d = put(dr, pv);
    b([-1, 1].flatMap(sx => [-1, 1].map(sz => box(K, 0.07, 0.18, 0.07, sx * 0.4, 0, sz * 0.4))).flat(), T.woodDark);
    b([-1, 1].map(s => box(K, 0.04, 0.8, 0.9, s * 0.43, 0.18, 0)).flat(), T.wood);                              // két oldal
    b(box(K, 0.83, 0.78, 0.03, 0, 0.2, -0.42), T.woodDark);                                                     // hátlap (a belső árnyék)
    b(box(K, 0.82, 0.04, 0.84, 0, 0.18, -0.02), T.wood); b(box(K, 0.82, 0.04, 0.84, 0, 0.54, -0.02), T.wood);   // alsó polc, osztódeszka
    b(box(K, 0.91, 0.06, 0.91, 0, 0.94, 0), T.inset);                                                             // lap
    b([bake(K, K.cylinder(0.11, 0.14, 0.12, 8), { t:[0.2, 0.0, 0] }), box(K, 0.06, 0.5, 0.06, 0.2, 0, 0)].map(t => shift(t, 0, 1.06, -0.2)).flat(), T.terra);  // lámpatalp + szár
    b(shift(up(K, 0.07, 0.18, 0.26, 8), 0.2, 1.54, -0.2), T.cream);                                              // búra
    b(box(K, 0.42, 0.06, 0.3, -0.18, 1.0, 0.1), T.sage); b(box(K, 0.36, 0.04, 0.26, -0.18, 1.06, 0.1), T.cream);   // könyv a lapon
    b([box(K, 0.1, 0.3, 0.24, -0.22, 0.22, -0.1), box(K, 0.09, 0.26, 0.22, -0.1, 0.22, -0.1)].flat(), T.terra);   // két könyv a polcon
    d(box(K, 0.82, 0.34, 0.05, 0, 0.59, 0.425), T.inset);                                                         // fiókelő
    d(box(K, 0.24, 0.04, 0.05, 0, 0.72, 0.475), T.woodDark);                                                     // húzó
    d([box(K, 0.74, 0.03, 0.74, 0, 0.6, 0.0), box(K, 0.03, 0.2, 0.74, -0.35, 0.63, 0), box(K, 0.03, 0.2, 0.74, 0.35, 0.63, 0), box(K, 0.74, 0.2, 0.03, 0, 0.63, -0.36)].flat(), T.wood);   // fiókdoboz
    d(box(K, 0.3, 0.05, 0.22, 0.05, 0.63, 0.1), T.cream);                                                       // benne egy füzet
    return { body, parts:[{ id:'drawer', model:dr, pivot:pv, kind:'slide', axis:'z', to:0.5 }] };
  }
  const nightstand = (K, o) => assembleRig(nightstandRig(K, o), o && o.open);

  // ================= KOMÓD =================
  // 1,6 × 0,75 × 1,35: dió, három fiók, tetején képkeret, terrakotta doboz és két könyv. A felső fiók: slide +Z 0,5 (benne hajtogatott ruha).
  function dresserRig(K, o){
    const P = pal(K, o), T = tones(P), body = K.model(), dr = K.model(), pv = [0, 1.095, 0], b = put(body), d = put(dr, pv);
    b([-1, 1].flatMap(sx => [-1, 1].map(sz => box(K, 0.1, 0.15, 0.1, sx * 0.7, 0, sz * 0.3))).flat(), T.woodDark);
    b([-1, 1].map(s => box(K, 0.05, 1.12, 0.75, s * 0.775, 0.15, 0)).flat(), T.wood);
    b(box(K, 1.5, 1.12, 0.03, 0, 0.15, -0.355), T.woodDark); b(box(K, 1.5, 0.04, 0.7, 0, 0.17, 0), T.wood);       // hátlap, alj
    b(box(K, 1.5, 0.03, 0.7, 0, 0.9, 0), T.wood);                                                                  // osztódeszka a felső fiók alatt
    b([0.375, 0.735].map(y => box(K, 1.5, 0.33, 0.05, 0, y - 0.165, 0.35)).flat(), T.inset);                       // két alsó fiókelő
    b([0.375, 0.735].map(y => box(K, 0.5, 0.05, 0.05, 0, y + 0.03, 0.39)).flat(), T.woodDark);                     // húzók
    b(box(K, 1.64, 0.08, 0.79, 0, 1.27, 0.02), T.inset);                                                           // lap
    b([box(K, 0.3, 0.38, 0.04, -0.5, 1.35, -0.1), ].flat(), T.woodDark); b(cbox(K, 0.24, 0.32, 0.02, -0.5, 1.54, -0.075), T.cream);   // képkeret + kép
    b(cbox(K, 0.11, 0.16, 0.012, -0.5, 1.5, -0.06), T.sage);                                                       // a képen egy folt
    b([box(K, 0.4, 0.2, 0.28, 0.3, 1.35, 0.0), box(K, 0.42, 0.04, 0.3, 0.3, 1.55, 0.0)].flat(), T.terra);         // doboz fedéllel
    b([box(K, 0.36, 0.065, 0.26, 0.6, 1.345, 0.05), box(K, 0.3, 0.05, 0.22, 0.6, 1.41, 0.05)].flat(), T.cream);     // két könyv
    d(box(K, 1.5, 0.33, 0.05, 0, 0.93, 0.35), T.inset);                                                            // a felső fiók eleje
    d(box(K, 0.5, 0.05, 0.05, 0, 1.125, 0.39), T.woodDark);                                                        // húzó
    d([box(K, 1.42, 0.03, 0.62, 0, 0.94, -0.0), box(K, 0.03, 0.2, 0.62, -0.7, 0.97, 0), box(K, 0.03, 0.2, 0.62, 0.7, 0.97, 0), box(K, 1.42, 0.2, 0.03, 0, 0.97, -0.3)].flat(), T.wood);   // fiókdoboz
    d([box(K, 0.55, 0.1, 0.4, -0.35, 0.97, 0.05), box(K, 0.5, 0.08, 0.38, 0.35, 0.97, 0.05)].flat(), T.sage);       // hajtogatott ruha
    d(box(K, 0.5, 0.06, 0.36, 0.35, 1.05, 0.05), T.cream);
    return { body, parts:[{ id:'drawer', model:dr, pivot:pv, kind:'slide', axis:'z', to:0.5 }] };
  }
  const dresser = (K, o) => assembleRig(dresserRig(K, o), o && o.open);

  Object.assign(FM, { doubleBed, nightstand, nightstandRig, dresser, dresserRig, assembleRig, haloTones:tones, haloShape:{ box, cbox, put } });
})(typeof window !== 'undefined' ? window : globalThis);

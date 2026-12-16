// ============================================================
//  F ELŐSZOBA – állófogas, cipős szekrény, előszobai tükör (F stílus, Méz és olíva). Az F_MODELS-be kerülnek. Mozgó rész: a fogas (wobble), a cipős szekrény billenő ajtaja.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom előszobája (docs/jatek-iranyelvek.md 4a.). DÍSZLET: sötét dió fa (L* ≈ 31), mély olíva és terrakotta kabát (L* ≈ 32 / 34) a kő padlón (#A69576, L* 62) → ≥ 28 L*; krém csak sál / cipő (apró).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az ELEJE +Z, a fal a −Z oldalon. Lépték: 1 egység ≈ 0,5 m.
//  Méretek (X × Z × Y): coatRack 0,5 × 0,5 × 3,2 (talp ø 0,5; a fogas a talp közepén áll, kabát, sál, kalap) · shoeCabinet 1,0 × 0,5 × 0,9 (a talp y = 0; a padlón elöl egy pár cipő: Z +0,25 … +0,7) · hallMirror 0,9 × 0,08 × 1,6 (ORIGÓ = a tükör közepe, a hátlap z = 0; a játékban a pos a közép, kb. y = 2,6).
//  opts: shoeCabinet { w } (szélesség, alap 1,0) · coatRack, shoeCabinet { open:true } = a mozgó rész végállapotban (a katalógus és a próbalap használja; a játék a Rig-et használja).
//  Elemszám (body + parts): coatRack 8 · shoeCabinet 12 · hallMirror 5.
//  RIG: coatRackRig → body (talp) + parts[top: pivot [0, 0.1, 0], wobble z 6°] · shoeCabinetRig → body + parts[flap: pivot [0, 0.12, 0.25], rot x +45° (a teteje kifelé, +Z felé billen)].
//  Betöltési sorrend: 3d/f-halo.js UTÁN (annak segédeit használja). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null);
  if(node) require('./f-halo.js');
  if(!FM || !FM.assembleRig) throw new Error('f-eloszoba.js: előbb a 3d/f-modellek.js és az f-halo.js töltődjön be');
  const { pal, shift, bake, up, ico, block } = FM.shape, mix = (a, b, k) => root.F_STYLE ? root.F_STYLE.mix(a, b, k) : require('./f-stilus.js').mix(a, b, k), { box, put } = FM.haloShape, T0 = FM.haloTones, deg = r => r * 180 / Math.PI;
  const rodT = (K, a, b, r) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-6;   // hengerszár a és b között (tri-lista)
    return bake(K, K.cylinder(r, r, L, 6), { r:[deg(Math.acos(Math.max(-1, Math.min(1, d[1] / L)))), deg(Math.atan2(d[0], d[2])), 0], t:[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] }); };

  // ================= ÁLLÓFOGAS =================
  // 0,5 × 0,5 × 3,2: dió oszlop kerek talpon, négy ferde akasztóval; +X-en olíva kabát, −X-en terrakotta kabát, +Z-n krém sál, a tetején sötét kalap. A teteje (az oszlop mindenestül) wobble z 6°, a pivot a talpon.
  function coatRackRig(K, o){
    const P = pal(K, o), T = T0(P), body = K.model(), top = K.model(), pv = [0, 0.1, 0], b = put(body), t = put(top, pv);
    b([up(K, 0.25, 0.25, 0.07, 8), shift(up(K, 0.09, 0.12, 0.03, 8), 0, 0.07, 0)].flat(), T.woodDark);               // talp
    t([shift(up(K, 0.035, 0.045, 2.9, 6), 0, 0.1, 0), shift(ico(K, 0.07, 0), 0, 3.02, 0)].flat(), T.wood);            // oszlop + gomb
    t([[0.23, 0, 0], [-0.23, 0, 0], [0, 0, 0.23], [0, 0, -0.23]].map(e => rodT(K, [e[0] * 0.15, 2.75, e[2] * 0.15], [e[0], 2.87, e[2]], 0.025)).flat(), T.woodDark);   // négy akasztó
    t(bake(K, block(K, 0.14, 1.0, 0.4, 0.04), { r:[0, 0, -4], t:[0.2, 1.9, 0] }), T.olive);                          // kabát +X
    t(bake(K, block(K, 0.12, 0.85, 0.34, 0.04), { r:[0, 0, 5], t:[-0.19, 2.0, 0] }), T.deepTerra);                    // kabát −X
    t([box(K, 0.1, 0.72, 0.04, 0, 2.15, 0.2), box(K, 0.1, 0.5, 0.04, 0.09, 2.15, 0.22)].flat(), T.cream);             // sál (két vége)
    t([shift(up(K, 0.1, 0.12, 0.15, 8), 0, 3.05, 0), shift(up(K, 0.2, 0.2, 0.025, 8), 0, 3.05, 0)].flat(), T.graphite);   // kalap (fej + karima)
    return { body, parts:[{ id:'top', model:top, pivot:pv, kind:'wobble', axis:'z', to:6 }] };
  }
  const coatRack = (K, o) => FM.assembleRig(coatRackRig(K, o), o && o.open);

  // ================= CIPŐS SZEKRÉNY =================
  // 1,0 × 0,5 × 0,9 (opts.w): dió, alacsony talppal, két ferde polc benne három-három pár cipővel; elöl egy billenő ajtó (alul zsanér, kifelé +45°). A padlón elöl egy pár cipő.
  function shoe(K, w, L, h, ry, x, y, z, tilt){   // egy cipő: sole + felsőrész (burok), a lába y-on áll, orra +Z, ry fokkal elforgatva
    const hw = w / 2, up_ = [[-hw, 0, -L / 2], [hw, 0, -L / 2], [-hw * 0.8, 0, L / 2], [hw * 0.8, 0, L / 2], [-hw * 0.7, h, -L / 2 + 0.03], [hw * 0.7, h, -L / 2 + 0.03], [-hw * 0.7, h, -L / 2 + 0.14], [hw * 0.7, h, -L / 2 + 0.14],
      [-hw * 0.65, h * 0.4, L / 2 - 0.06], [hw * 0.65, h * 0.4, L / 2 - 0.06]];
    const place = tris => bake(K, bake(K, tris, { r:[0, ry, 0] }), { r:[tilt || 0, 0, 0], t:[x, y, z] });
    return { sole:place(shift(K.box(w + 0.01, 0.03, L + 0.01), 0, 0.015, 0)), top:place(shift(K.hull(up_), 0, 0.03, 0)) };
  }
  function shoeCabinetRig(K, o){
    o = o || {}; const P = pal(K, o), T = T0(P), W = o.w || 1.0, D = 0.5, body = K.model(), flap = K.model(), pv = [0, 0.12, D / 2], b = put(body), f = put(flap, pv), tilt = -12;
    b([-1, 1].flatMap(s => [-1, 1].map(q => box(K, 0.07, 0.09, 0.07, s * (W / 2 - 0.075), 0, q * (D / 2 - 0.075)))).flat().concat(box(K, W - 0.1, 0.03, D - 0.1, 0, 0.09, 0)), T.woodDark);   // négy láb + fenéklap
    b([-1, 1].map(s => box(K, 0.05, 0.72, D, s * (W / 2 - 0.025), 0.12, 0)).flat(), T.wood);                          // két oldal
    b(box(K, W, 0.06, D + 0.02, 0, 0.84, 0.01), T.inset); b(box(K, W - 0.1, 0.72, 0.03, 0, 0.12, -D / 2 + 0.03), T.woodDark);   // lap, hátlap
    b([0.3, 0.58].map(y => bake(K, K.box(W - 0.1, 0.03, D - 0.1), { r:[tilt, 0, 0], t:[0, y, 0] })).flat(), T.wood);   // két ferde polc
    const sh = { sole:[], terra:[], cream:[], sage:[] }, names = ['terra', 'cream', 'sage', 'sage', 'terra', 'cream'];
    [0.3, 0.58].forEach((y, r) => [-1, 0, 1].forEach((xi, i) => [-1, 1].forEach(s => { const q = shoe(K, 0.12, 0.32, 0.12, 0, xi * (W * 0.28) + s * 0.08, y + 0.015, 0, tilt); const k = names[r * 3 + i]; sh.sole.push(...q.sole); sh[k].push(...q.top); })));
    [-1, 1].forEach((s, i) => { const q = shoe(K, 0.14, 0.38, 0.14, i ? -14 : 12, -W * 0.22 + s * 0.09, 0, D / 2 + 0.3, 0); sh.sole.push(...q.sole); sh.terra.push(...q.top); });   // egy pár a padlón elöl
    b(sh.sole, T.graphite); b(sh.terra, T.terra); b(sh.cream, T.cream); b(sh.sage, T.sage);
    f(box(K, W - 0.02, 0.71, 0.04, 0, 0.125, 0.235), T.inset); f(box(K, W - 0.03, 0.022, 0.012, 0, 0.469, 0.255), T.woodDark);   // billenő front, középen hézaggal: két rekesz
    f([0.16, 0.525].map(y => box(K, W - 0.18, 0.2, 0.012, 0, y, 0.257)).flat(), T.wood);                                    // a két rekesz betétlapja
    f([0.4, 0.765].map(y => box(K, 0.3, 0.03, 0.04, 0, y, 0.275)).flat(), T.terra);                                         // két fogantyú
    return { body, parts:[{ id:'flap', model:flap, pivot:pv, kind:'rot', axis:'x', to:45 }] };
  }
  const shoeCabinet = (K, o) => FM.assembleRig(shoeCabinetRig(K, o), o && o.open);

  // ================= ELŐSZOBAI TÜKÖR =================
  // 0,9 × 0,08 × 1,6, origó = a közepe: dió keret, halvány kék-fehér tükörlap, két átlós fénycsík, kis akasztó a tetején. Az eleje +Z. Nem mozog.
  function hallMirror(K, o){
    const P = pal(K, o), T = T0(P), m = K.model();
    m.add(K.chamferBox(0.9, 1.6, 0.08, 0.02), { color:T.wood, t:[0, 0, 0.04] });
    m.add(K.box(0.74, 1.44, 0.02), { color:mix(P.water, P.white, 0.6), t:[0, 0, 0.08] });
    m.add([K.box(0.09, 0.9, 0.012), K.box(0.04, 0.55, 0.012)].map((q, i) => bake(K, q, { r:[0, 0, 24], t:i ? [0.0, -0.2, 0.096] : [-0.15, 0.2, 0.096] })).flat(), { color:P.white });
    m.add(K.box(0.14, 0.05, 0.05), { color:T.woodDark, t:[0, 0.82, 0.02] });
    return m;
  }

  Object.assign(FM, { coatRack, coatRackRig, shoeCabinet, shoeCabinetRig, hallMirror });
})(typeof window !== 'undefined' ? window : globalThis);

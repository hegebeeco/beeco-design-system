// ============================================================
//  F HÁLÓSZOBA II. – ruhásszekrény két ajtóval (F stílus, Méz és olíva). Az F_MODELS-be kerül. Mozgó rész: a két ajtó.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom hálószobája és gyerekszobája (docs/jatek-iranyelvek.md 4a.). DÍSZLET: sötét dió test (L* ≈ 31), kicsit világosabb ajtóbetét (L* ≈ 36) a tölgy padlón (#988265, L* 56) → ≥ 20 L*.
//  Builder: F_MODELS.wardrobe(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az ELEJE +Z (a hátfal −Z). Lépték: 1 egység ≈ 0,5 m.
//  Méret (X × Z × Y): 2,0 × 1,0 × 3,6 (a háló; a gyerekszobában opts { w:2.6 }). Origó: a talp közepe; az ajtók a z = +0,5 síkban.
//  Belül: középső válaszfal; balra rúd (y = 3,25) vállfás ruhákkal és egy kosár; jobbra egy polc (y = 2,1) hajtogatott ruhával.
//  opts: w (szélesség, alap 2,0) · open:true = az ajtók nyitva (±100°; a katalógus és a próbalap használja; a játék a Rig-et használja).
//  Elemszám (body + parts): 21 (15 + 2 × 3).
//  RIG: wardrobeRig → body + parts[doorL: pivot [−w/2, 0, 0.5], rot y −100° · doorR: pivot [+w/2, 0, 0.5], rot y +100°] (kifelé, a szoba felé nyílnak; a zsanér a két szélső élen).
//  Betöltési sorrend: 3d/f-halo.js UTÁN (annak segédeit használja). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null);
  if(node) require('./f-halo.js');
  if(!FM || !FM.assembleRig) throw new Error('f-halo2.js: előbb a 3d/f-modellek.js és az f-halo.js töltődjön be');
  const { pal, shift, bake } = FM.shape, mix = (a, b, k) => (root.F_STYLE || require('./f-stilus.js')).mix(a, b, k), { box, put } = FM.haloShape, T0 = FM.haloTones;

  // ruhásszekrény: dió test, két ajtó (két-két süllyesztett betét, terrakotta fogantyú); bent rúd vállfás ruhákkal, polc hajtogatott ruhával
  function wardrobeRig(K, o){
    o = o || {}; const P = pal(K, o), T = Object.assign({}, T0(P)), W = o.w || 2.0, D = 1.0, H = 3.6, cw = W / 2, body = K.model(), b = put(body);
    T.wood = mix(T.wood, P.cream, 0.2);                                                                              // világosabb dió: a keret és a sötét hátlap/láb között ≥ 10 L*
    const dw = cw - 0.01, xl = -cw / 2, xr = cw / 2, step = Math.min(0.2, (cw - 0.3) / 5);
    b([-1, 1].flatMap(sx => [-1, 1].map(sz => box(K, 0.14, 0.12, 0.14, sx * (cw - 0.12), 0, sz * 0.36))).flat(), T.woodDark);   // négy láb
    b([-1, 1].map(s => box(K, 0.05, H - 0.12, D, s * (cw - 0.025), 0.12, 0)).flat(), T.wood);                       // két oldal
    b(box(K, W, 0.1, D, 0, H - 0.1, 0), T.wood); b(box(K, W - 0.1, 0.08, D - 0.04, 0, 0.12, -0.02), T.wood);        // tető, alj
    b(box(K, W - 0.1, H - 0.2 - 0.005, 0.03, 0, 0.195, -D / 2 + 0.03), T.woodDark);                                           // hátlap (a belső árnyék)
    b(box(K, 0.05, H - 0.2, D - 0.1, 0, 0.2, -0.05), T.wood);                                                        // középső válaszfal
    b(bake(K, K.cylinder(0.025, 0.025, cw - 0.12, 6), { r:[0, 0, 90], t:[xl, 3.25, 0] }), T.steel);                  // rúd
    const cl = [[T.sage, -2], [T.terra, -1], [T.cream, 0], [T.olive, 1], [T.sage, 2]];                                 // vállfás ruhák (a rúdon, vékony lapok)
    [T.sage, T.terra, T.cream, T.olive].forEach((col, ci) => { const ch = [1.05, 1.0, 1.08, 0.96][ci]; b(cl.filter(c => c[0] === col).map(([, i], k) => bake(K, K.box(0.07, ch, 0.5), { r:[0, (i % 2 ? 14 : -9), 0], t:[xl + i * step, 2.68, 0.02 * k] })).flat(), col); });
    b(box(K, 0.62, 0.34, 0.5, xl, 0.2, 0.05), T.terra);                                                              // kosár a szekrény alján
    b(box(K, cw - 0.12, 0.04, D - 0.12, xr, 2.1, -0.05), T.wood);                                                    // polc
    b([box(K, 0.5, 0.1, 0.5, xr - 0.15, 2.14, 0), box(K, 0.46, 0.1, 0.46, xr - 0.15, 2.34, 0), box(K, 0.4, 0.1, 0.44, xr + 0.25, 2.14, 0.05)].flat(), T.cream);   // hajtogatott ruha
    b([box(K, 0.5, 0.1, 0.5, xr - 0.15, 2.24, 0), box(K, 0.4, 0.1, 0.44, xr + 0.25, 2.24, 0.05)].flat(), T.sage);     // …sávok
    const ins = mix(T.wood, P.cream, 0.32), door = (id, s) => { const m = K.model(), pv = [s * cw, 0, 0.5], d = put(m, pv), cx = s * (cw - dw / 2);   // s = −1 bal, +1 jobb (a pivot a szélső élen)
      d(box(K, dw, H - 0.12, 0.07, cx, 0.1, 0.465), T.wood);                                                        // ajtólap
      d([box(K, dw - 0.34, 1.25, 0.03, cx, 0.4, 0.5), box(K, dw - 0.34, 1.35, 0.03, cx, 1.85, 0.5)].flat(), ins);   // két betét
      d(box(K, 0.05, 0.55, 0.05, s * 0.1, 1.45, 0.53), T.terra);                                                       // fogantyú (a középső élnél)
      return { id, model:m, pivot:pv, kind:'rot', axis:'y', to:s * 100 }; };
    return { body, parts:[door('doorL', -1), door('doorR', 1)] };
  }
  const wardrobe = (K, o) => FM.assembleRig(wardrobeRig(K, o), o && o.open);

  Object.assign(FM, { wardrobe, wardrobeRig });
})(typeof window !== 'undefined' ? window : globalThis);

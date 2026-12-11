// ============================================================
//  F LAKÁS-DÍSZLET I. – kép, könyvek, váza, lábtörlő, fogas, cipők, fogkefés pohár, fürdőszőnyeg (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a „Fenntartható otthonom" földszinti régi díszletrétegének (okoshaz-diszlet.js) F-cseréi: a méret, az origó és a helyi tengelyek a régi rajzéi.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Y fel, az eleje +Z; falra szerelt tárgynál a fal síkja z = 0, a tárgy +Z felé áll ki. 1 egység ≈ 0,5 m.
//  Felirat, szám, márka, méz nincs. Padló: tölgy #988265 (L* 56) · kő #A69576 (L* 62) · fürdő #6E695E (L* 45); fal #F6EED8 (L* 94) – a fő tömeg ≥ 15 L*-gal tér el.
//  wallPicture { kind:'landscape'|'flower'|'botanical' } 1,14 × 0,06 × 0,89 (X × Z × Y; ORIGÓ = a kép közepe, a hátlap z = 0) · fali kép: sötét dió keret, a motívum egyszerű lapokból.
//  bookRow { seed } 0,87 × 0,21 × 0,35 (talp y = 0; a gerincek +Z felé) · hat álló + két fekvő könyv, a színsorrend a seedből.
//  vaseFlowers { seed } 0,36 × 0,24 × 0,76 (talp y = 0) · váza négy virággal és két levéllel; a virágszínek sorrendje a seedből.
//  doorMat 1,3 × 0,8 × 0,05 (talp y = 0) · kókusz-lábtörlő sötét szegéllyel és rombusz-mintával (L* ≈ 28, a kő padlótól 34-gyel sötétebb).
//  coatRail 1,46 × 0,24 × 1,23 (ORIGÓ = a léc közepe, hátlap z = 0; a kabátok lefelé −Y: kb. −1,17-ig; a játékban y = a léc magassága) · léc, négy akasztó, két kabát, csíkos sál, sapka.
//  bootPair 0,79 × 0,39 × 0,43 (talp y = 0; a lábfej +Z felé, a helyi X mentén sorakoznak) · egy pár olíva csizma és egy pár krém tornacipő.
//  toothbrushCup 0,34 × 0,12 × 0,33 (talp y = 0) · zsálya pohár két fogkefével és egy fekvő fogkrémmel.
//  bathMat 1,35 × 0,8 × 0,045 (talp y = 0; ovális, nyolcszög-közelítés) · zsálya fürdőszőnyeg krém betéttel (L* ≈ 78, a fürdő padlótól 33-mal világosabb).
//  Elemszám: wallPicture 6 (táj) / 5 (virág, növény) · bookRow 6 · vaseFlowers 7 · doorMat 5 · coatRail 7 · bootPair 4 · toothbrushCup 7 · bathMat 3. A rig-szerződés itt nem kell (nem mozognak).
//  Közös segédek (FM.shape): decorTones(P) – a díszlet színei · decorBar(K, a, b, r, seg) – rúd háromszögei · decorPoly(K, pts, z, vastagság) – lap az XY-ban · decorPolyH(K, pts, y, vastagság) – lap az XZ-ben.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-lakas-diszlet.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, bake, ico, rng } = FM.shape, mix = (a, b, k) => F().mix(a, b, k), deg = r => r * 180 / Math.PI;
  const cb = (K, w, h, d, x, y, z) => shift(K.box(w, h, d), x, y, z);                                              // hasáb, a KÖZEPE (x, y, z)
  const tones = P => { const I = F().INK; return { walnut:mix(P.trunk, P.soil, 0.3), dark:mix(P.graphite, I, 0.3), terra:mix(P.red, I, 0.12), deep:mix(P.red, I, 0.3), soft:mix(P.red, P.cream, 0.4),
    olive:mix(P.forest, I, 0.25), sage:mix(P.leaf, P.cream, 0.6), sky:mix(P.water, P.cream, 0.55), slate:mix(P.water, I, 0.55), coir:mix(P.soil, P.trunk, 0.5), sand:mix(P.stone, P.cream, 0.5),
    orange:mix(P.orange, P.cream, 0.15), rope:mix(P.stone, P.soil, 0.45), cream:P.cream, leaf:P.leaf, forest:P.forest, light:P.leafLight, soil:P.soil }; };
  const bar = (K, a, b, r, seg) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-6;   // rúd háromszögei (a kisebb elemszámért egy add-ba gyűjthető)
    return bake(K, K.cylinder(r, r, L, seg || 6), { t:[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r:[deg(Math.acos(Math.max(-1, Math.min(1, d[1] / L)))), deg(Math.atan2(d[0], d[2])), 0] }); };
  const poly = (K, pts, z, th) => K.hull(pts.flatMap(([x, y]) => [[x, y, z], [x, y, z + th]]));                         // konvex lap az XY síkban, z-től z + th-ig
  const polyH = (K, pts, y, th) => K.hull(pts.flatMap(([x, z]) => [[x, y, z], [x, y + th, z]]));                       // konvex lap az XZ síkban, y-tól y + th-ig
  const blob = (K, r, sx, sy, sz, x, y, z, rz, ry) => bake(K, ico(K, r, 0), { s:[sx, sy, sz], r:[0, ry || 0, rz || 0], t:[x, y, z] });   // lapított „levél / szirom"

  function wallPicture(K, o){
    o = o || {}; const kind = o.kind || 'landscape', P = pal(K, o), T = tones(P), m = K.model(), W = 1.0, H = 0.75;
    m.add([cb(K, W + 0.14, 0.08, 0.06, 0, H / 2 + 0.03, 0.03), cb(K, W + 0.14, 0.08, 0.06, 0, -H / 2 - 0.03, 0.03), cb(K, 0.08, H, 0.06, W / 2 + 0.03, 0, 0.03), cb(K, 0.08, H, 0.06, -W / 2 - 0.03, 0, 0.03)].flat(), { color:T.walnut });
    m.add(cb(K, W, H, 0.02, 0, 0, 0.02), { color:kind === 'landscape' ? T.sky : kind === 'flower' ? T.cream : T.sand });
    if(kind === 'landscape'){
      m.add(bake(K, K.cylinder(0.09, 0.09, 0.01, 8), { r:[90, 0, 0], t:[-0.22, 0.2, 0.036] }), { color:T.orange });                                      // nap
      m.add(poly(K, [[-0.5, -0.38], [0.5, -0.38], [0.5, -0.1], [0.28, 0.05], [-0.1, 0.03], [-0.5, -0.15]], 0.032, 0.008), { color:T.sage });                 // messzi domb
      m.add(poly(K, [[-0.497, -0.378], [0.497, -0.378], [0.497, -0.25], [0.15, -0.12], [-0.3, -0.06], [-0.497, -0.14]], 0.036, 0.008), { color:T.leaf });              // közbülső domb
      m.add(poly(K, [[-0.494, -0.376], [0.494, -0.376], [0.494, -0.28], [0.1, -0.24], [-0.494, -0.22]], 0.04, 0.008), { color:T.olive });                              // előtér
    } else if(kind === 'flower'){
      m.add([0, 1, 2, 3, 4, 5].map(k => { const a = k * Math.PI / 3; return blob(K, 0.09, 1.25, 1, 0.3, Math.sin(a) * 0.14, 0.1 + Math.cos(a) * 0.14, 0.05, -deg(a) + 90); }).flat(), { color:T.soft });   // hat szirom
      m.add(bake(K, ico(K, 0.07, 0), { s:[1, 1, 0.45], t:[0, 0.1, 0.06] }), { color:T.orange });                                                          // közép
      m.add([bar(K, [0, -0.02, 0.04], [0, -0.34, 0.04], 0.012, 6), blob(K, 0.08, 1.5, 0.7, 0.18, -0.1, -0.17, 0.045, 35), blob(K, 0.08, 1.5, 0.7, 0.18, 0.1, -0.24, 0.045, -35)].flat(), { color:T.olive });   // szár, két levél
    } else {
      const A = [-0.28, -0.33], B = [0.22, 0.33], at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], ang = deg(Math.atan2(B[1] - A[1], B[0] - A[0])), L = [[], []];
      [0.2, 0.4, 0.6, 0.8].forEach((t, i) => { const [x, y] = at(t); [-1, 1].forEach((s, j) => L[(i + j) % 2].push(blob(K, 0.07, 1.6, 0.65, 0.2, x - s * 0.01 + Math.cos((ang + s * 55) * Math.PI / 180) * 0.1, y + Math.sin((ang + s * 55) * Math.PI / 180) * 0.1, 0.045, ang + s * 55))); });
      m.add(bar(K, [A[0], A[1], 0.04], [B[0], B[1], 0.04], 0.01, 6), { color:T.olive }); m.add(L[0].flat(), { color:T.leaf }); m.add(L[1].flat(), { color:T.forest });
    }
    return m;
  }

  function bookRow(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), R = rng(o.seed || 3), C = [T.terra, T.olive, T.slate, T.cream, T.sage, T.walnut], by = new Map();
    for(let i = C.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [C[i], C[j]] = [C[j], C[i]]; }
    const put = (c, tris) => by.set(c, (by.get(c) || []).concat(tris.flat()));
    let x = -0.43;
    for(let i = 0; i < 6; i++){ const t = 0.07 + Math.floor(R() * 4) * 0.012, h = 0.28 + Math.floor(R() * 5) * 0.03, lean = i === 5;
      put(C[i], lean ? [bake(K, cb(K, t, h, 0.2, 0, h / 2, 0), { r:[0, 0, -9], t:[x + t / 2 + 0.03, 0, 0] })] : [cb(K, t, h, 0.2, x + t / 2, h / 2, 0)]); x += t + 0.004; }
    put(C[0], [bake(K, cb(K, 0.24, 0.05, 0.18, 0, 0.025, 0), { r:[0, 8, 0], t:[0.31, 0, 0] })]); put(C[3], [bake(K, cb(K, 0.21, 0.045, 0.15, 0, 0.0725, 0.01), { r:[0, -6, 0], t:[0.31, 0, 0] })]);
    for(const [c, t] of by) m.add(t, { color:c });
    return m;
  }

  function vaseFlowers(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), R = rng(o.seed || 5), C = [T.deep, T.cream, T.orange, T.soft];
    for(let i = C.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [C[i], C[j]] = [C[j], C[i]]; }
    m.add(K.lathe([[0, 0], [0.07, 0], [0.1, 0.12], [0.045, 0.3], [0.06, 0.34], [0.045, 0.34], [0, 0.31]], 8), { color:R() < 0.5 ? T.slate : T.sage });
    const F4 = [[-0.12, 0.62, -0.04], [0.04, 0.72, 0.03], [0.13, 0.56, -0.02], [-0.02, 0.52, 0.08]];
    m.add(F4.map(([x, y, z]) => bar(K, [0, 0.3, 0], [x, y, z], 0.01, 4)).flat(), { color:T.leaf });
    F4.forEach(([x, y, z], i) => m.add(bake(K, ico(K, 0.065, 0), { s:[1, 0.65, 1], r:[0, i * 40, 0], t:[x, y, z] }), { color:C[i] }));
    m.add([blob(K, 0.08, 1.3, 0.35, 0.8, 0.07, 0.42, 0.04, 20), blob(K, 0.07, 1.3, 0.35, 0.8, -0.07, 0.4, 0.05, -25)].flat(), { color:T.forest });
    return m;
  }

  function doorMat(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), edge = mix(P.trunk, F().INK, 0.6);
    m.add(cb(K, 1.26, 0.04, 0.76, 0, 0.02, 0), { color:T.coir });
    m.add([cb(K, 1.3, 0.045, 0.07, 0, 0.0275, 0.365), cb(K, 1.3, 0.045, 0.07, 0, 0.0275, -0.365), cb(K, 0.07, 0.045, 0.8, 0.615, 0.0275, 0), cb(K, 0.07, 0.045, 0.8, -0.615, 0.0275, 0)].flat(), { color:edge });
    const dia = (a, b) => [[-a, 0], [0, -b], [a, 0], [0, b]];
    m.add(polyH(K, dia(0.46, 0.27), 0.038, 0.005), { color:T.sand }); m.add(polyH(K, dia(0.34, 0.2), 0.041, 0.005), { color:T.coir }); m.add(polyH(K, dia(0.17, 0.1), 0.044, 0.004), { color:T.olive });
    return m;
  }

  function coatRail(K, o){
    const P = pal(K, o), T = tones(P), m = K.model();
    m.add(cb(K, 1.3, 0.12, 0.05, 0, 0, 0.025), { color:T.walnut });
    m.add([-0.5, -0.15, 0.2, 0.55].map(x => cb(K, 0.035, 0.035, 0.1, x, -0.02, 0.1)).flat(), { color:T.dark });
    const coat = (x, h) => { const w = 0.24, s = 0.18;   // kabát: váll, ferde ujjak, szélesedő alj
      return [K.hull([[-s, -0.12, 0.06], [s, -0.12, 0.06], [-s, -0.12, 0.2], [s, -0.12, 0.2], [-w, -0.12 - h, 0.05], [w, -0.12 - h, 0.05], [-w, -0.12 - h, 0.21], [w, -0.12 - h, 0.21]]).map(t => t.map(p => [p[0] + x, p[1], p[2]])),
        ...[-1, 1].map(k => bar(K, [x + k * 0.19, -0.14, 0.13], [x + k * 0.27, -0.12 - h * 0.7, 0.13], 0.045, 6))]; };
    m.add(coat(-0.5, 1.05).flat(), { color:T.terra }); m.add(coat(0.2, 0.88).flat(), { color:T.olive });
    m.add([-0.2, -0.6].map(y => cb(K, 0.13, 0.2, 0.04, 0.55, y, 0.1)).flat(), { color:T.cream }); m.add(cb(K, 0.13, 0.2, 0.04, 0.55, -0.4, 0.1), { color:T.soft });   // csíkos sál
    m.add([bake(K, ico(K, 0.09, 0), { s:[1, 0.9, 1], t:[-0.15, -0.1, 0.14] }), bake(K, K.cylinder(0.105, 0.105, 0.025, 8), { t:[-0.15, -0.045, 0.14] })].flat(), { color:T.slate });   // sapka a peremmel
    return m;
  }

  function bootPair(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), boots = [], soles = [], shoes = [], trim = [];
    const place = (tris, x, z, ry) => bake(K, tris, { r:[0, ry, 0], t:[x, 0, z] });
    for(const [x, z, ry] of [[-0.31, 0, 4], [-0.13, 0.02, -4]]){
      boots.push(place(K.hull([[-0.06, 0.06, -0.13], [0.06, 0.06, -0.13], [-0.06, 0.42, -0.13], [0.06, 0.42, -0.13], [-0.055, 0.42, 0.03], [0.055, 0.42, 0.03], [-0.06, 0.06, 0.04], [0.06, 0.06, 0.04]]), x, z, ry),
        place(K.hull([[-0.06, 0.05, -0.12], [0.06, 0.05, -0.12], [-0.06, 0.13, -0.1], [0.06, 0.13, -0.1], [-0.06, 0.12, 0.05], [0.06, 0.12, 0.05], [-0.05, 0.05, 0.17], [0.05, 0.05, 0.17], [-0.05, 0.08, 0.16], [0.05, 0.08, 0.16]]), x, z, ry));
      soles.push(place(cb(K, 0.14, 0.05, 0.34, 0, 0.025, 0.02), x, z, ry)); trim.push(place(cb(K, 0.13, 0.04, 0.17, 0, 0.405, -0.05), x, z, ry)); }
    for(const [x, z, ry] of [[0.14, 0.03, 8], [0.31, 0, -10]]){
      shoes.push(place(K.hull([[-0.055, 0.05, -0.13], [0.055, 0.05, -0.13], [-0.055, 0.15, -0.13], [0.055, 0.15, -0.13], [-0.05, 0.17, -0.03], [0.05, 0.17, -0.03], [-0.055, 0.1, 0.07], [0.055, 0.1, 0.07], [-0.05, 0.05, 0.17], [0.05, 0.05, 0.17]]), x, z, ry));
      soles.push(place(cb(K, 0.13, 0.045, 0.34, 0, 0.0225, 0.02), x, z, ry)); trim.push(place(cb(K, 0.125, 0.025, 0.14, 0, 0.1, 0.01), x, z, ry)); }
    m.add(boots.flat(), { color:T.olive }); m.add(shoes.flat(), { color:T.cream }); m.add(soles.flat(), { color:T.dark }); m.add(trim.flat(), { color:T.terra });
    return m;
  }

  function toothbrushCup(K, o){
    const P = pal(K, o), T = tones(P), m = K.model();
    m.add(K.lathe([[0, 0], [0.052, 0], [0.062, 0.14], [0.05, 0.14], [0, 0.125]], 8), { color:T.sage });
    [[-1, T.terra], [1, T.slate]].forEach(([s, c]) => { m.add(bar(K, [s * 0.012, 0.03, 0], [s * 0.05, 0.28, 0.01], 0.011, 4), { color:c }); m.add(cb(K, 0.026, 0.055, 0.022, s * 0.052, 0.3, 0.016), { color:T.cream }); });
    m.add(bake(K, K.cylinder(0.026, 0.026, 0.16, 6), { r:[0, 0, 90], t:[0.16, 0.026, 0.02] }), { color:T.cream });
    m.add(bake(K, K.cylinder(0.02, 0.02, 0.03, 6), { r:[0, 0, 90], t:[0.255, 0.026, 0.02] }), { color:T.slate });
    return m;
  }

  function bathMat(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), ov = (rx, rz, y, h, c) => m.add(bake(K, K.cylinder(1, 1, h, 8), { s:[rx, 1, rz], r:[0, 22.5, 0], t:[0, y + h / 2, 0] }), { color:c });
    ov(0.73, 0.363, 0, 0.035, T.sage); ov(0.56, 0.26, 0.032, 0.012, T.cream); ov(0.32, 0.135, 0.041, 0.004, T.sage);
    return m;
  }

  Object.assign(FM.shape, { decorTones:tones, decorBar:bar, decorPoly:poly, decorPolyH:polyH, decorBlob:blob, decorBox:cb });
  Object.assign(FM, { wallPicture, bookRow, vaseFlowers, doorMat, coatRail, bootPair, toothbrushCup, bathMat });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

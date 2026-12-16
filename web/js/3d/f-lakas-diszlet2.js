// ============================================================
//  F LAKÁS-DÍSZLET II. – WC-papír, díszpárnák, függő növény, kerek szőnyeg, strandlabda (rigelt), maci, kockák, gyümölcstál (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a „Fenntartható otthonom" régi díszletrétegének (okoshaz-diszlet.js) F-cseréi; a méret, az origó és a helyi tengelyek a régi rajzéi. Y fel, az eleje +Z, 1 egység ≈ 0,5 m.
//  Felirat, szám, márka, méz nincs. Padló: tölgy #988265 (L* 56) · kő #A69576 (L* 62) · fürdő #6E695E (L* 45); fal #F6EED8 (L* 94) – a fő tömeg ≥ 15 L*-gal tér el.
//  toiletRoll 0,18 × 0,15 × 0,2 (X × Z × Y; ORIGÓ = a tartó közepe, hátlap z = 0, falra szerelt) · sötét hátlap és két kar, krém tekercs, lelógó papírvég.
//  cushionPair 1,1 × 0,29 × 0,4 (talp y = 0 az ülésen; a párnák teteje a helyi −Z felé, a háttámla felé dől 16°) · terrakotta és krém párna sávval.
//  hangingPlant 0,69 × 0,62 × 1,44 (ORIGÓ = a cserép alja; az indák y −0,25-ig lógnak, a kötél y = 1,19-ig megy a kampóig: a játékban a plafon ~1,2 fölötte) · terrakotta cserép, háromágú makramé-kötél, lombfej, három lecsüngő inda.
//  roundRug ø 2 × 0,03 (talp y = 0) · kerek (nyolcszög-közelítés) gyerekszőnyeg: krém · terrakotta · zsálya · olíva · krém gyűrűk; a fő tömeg krém + mély terrakotta (L* 97 / 38).
//  beachBall ≈ 0,33 × 0,38 × 0,4 (talp y = 0; a gerezdhatárok nyolcszög-szerű sziluettet adnak) · a hat gerezd: terrakotta · krém · kék · krém · narancs · krém (4 szín, 48 △).
//    Rig: beachBallRig – body üres; id ball (pivot [0 · 0,2 · 0] = a labda középpontja), spin x, to 1 (egy fordulat: legurul).
//  teddy 0,42 × 0,33 × 0,6 (talp y = 0) · ülő mackó csíkos sállal; fej, fül, kar, láb, pofa; barna szőr (L* ≈ 37).
//  toyBlocks 0,47 × 0,27 × 0,4 (talp y = 0) · három kocka (két alul, egy felül), a lapon egy-egy mértani jel (kör, háromszög, kereszt).
//  fruitBowl 0,42 × 0,42 × 0,26 (talp y = 0) · krém tál: két alma, narancs, körte.
//  Elemszám: toiletRoll 3 · cushionPair 4 · hangingPlant 5 · roundRug 5 · beachBall 4 (a rigben 1 part) · teddy 4 · toyBlocks 3 · fruitBowl 4.
//  Betöltési sorrend: 3d/f-modellek.js, 3d/f-lakas-diszlet.js UTÁN (annak FM.shape.decor* segédeit használja). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-lakas-diszlet.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.decorTones) throw new Error('f-lakas-diszlet2.js: előbb a 3d/f-modellek.js és a 3d/f-lakas-diszlet.js töltődjön be');
  const { pal, shift, bake, ico, decorTones:tones, decorBar:bar, decorPoly:poly, decorBlob:blob, decorBox:cb } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k);
  const sub = (K, r, sx, sy, sz, x, y, z, rx, ry, rz, d) => bake(K, ico(K, r, d || 0), { s:[sx, sy, sz], r:[rx || 0, ry || 0, rz || 0], t:[x, y, z] });   // lapított / nyújtott gömb

  function toiletRoll(K, o){
    const P = pal(K, o), T = tones(P), m = K.model();
    m.add([cb(K, 0.18, 0.1, 0.02, 0, 0, 0.01), cb(K, 0.016, 0.016, 0.13, -0.075, 0, 0.075), cb(K, 0.016, 0.016, 0.13, 0.075, 0, 0.075)].flat(), { color:T.dark });
    m.add(bake(K, K.cylinder(0.06, 0.06, 0.11, 8), { r:[0, 0, 90], t:[0, 0, 0.085] }), { color:T.cream });
    m.add(cb(K, 0.1, 0.12, 0.006, 0, -0.075, 0.149), { color:mix(T.cream, P.stone, 0.3) });
    return m;
  }

  function cushionPair(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), tf = (tris, x, ry) => bake(K, tris, { r:[-16, ry, 0], t:[x, 0.02, 0] }), soft = () => shift(K.chamferBox(0.46, 0.4, 0.13, 0.04), 0, 0.2, 0);
    m.add(tf(soft(), -0.3, 12), { color:T.terra }); m.add([tf(soft(), 0.3, -12), tf(cb(K, 0.32, 0.07, 0.006, 0, 0.2, 0.067), -0.3, 12)].flat(), { color:T.cream });
    m.add(tf(cb(K, 0.32, 0.07, 0.006, 0, 0.2, 0.067), 0.3, -12), { color:T.olive });
    m.add(tf(cb(K, 0.07, 0.07, 0.006, 0, 0.2, 0.07), -0.3, 12), { color:T.sand });
    return m;
  }

  function hangingPlant(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), rim = a => [Math.cos(a) * 0.22, 0.22, Math.sin(a) * 0.22], A = [0, 2.094, 4.189], lv = [[], []];
    m.add(K.lathe([[0, 0], [0.14, 0], [0.24, 0.12], [0.24, 0.24], [0.2, 0.24], [0, 0.2]], 8), { color:T.terra });
    m.add(bake(K, K.cylinder(0.2, 0.2, 0.02, 8), { t:[0, 0.225, 0] }), { color:T.soil });
    m.add([...A.map(a => bar(K, rim(a), [0, 1.12, 0], 0.009, 4)), ico(K, 0.035, 0).map(t => t.map(p => [p[0], p[1] + 1.15, p[2]]))].flat(), { color:T.rope });
    for(let i = 0; i < 5; i++){ const a = i * 1.257; lv[i % 2].push(sub(K, 0.12, 1.25, 0.55, 1, Math.cos(a) * 0.1, 0.3 + (i % 2) * 0.05, Math.sin(a) * 0.1, 0, -a * 57.3, 25 - (i % 2) * 50)); }
    [0.5, 2.6, 4.7].forEach((a, i) => [0, 1, 2].forEach(j => lv[(i + j) % 2].push(sub(K, 0.075 - j * 0.01, 1.3, 0.8, 1, Math.cos(a) * (0.26 + j * 0.03), 0.12 - j * 0.17, Math.sin(a) * (0.26 + j * 0.03), 0, -a * 57.3, 0))));
    m.add(lv[0].flat(), { color:T.leaf }); m.add(lv[1].flat(), { color:T.forest });
    return m;
  }

  function roundRug(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(); let y0 = 0;
    [[1.0, T.cream, 0.012], [0.78, T.deep, 0.018], [0.56, T.sage, 0.024], [0.34, T.olive, 0.028], [0.16, T.cream, 0.03]].forEach(([r, c, top]) => {
      m.add(bake(K, K.cylinder(r, r, top - y0, 8), { t:[0, y0 + (top - y0) / 2, 0] }), { color:c }); y0 = top - 0.003; });
    return m;
  }

  function beachBallRig(K, o){
    const P = pal(K, o), T = tones(P), R = 0.2, blue = mix(P.water, P.graphite, 0.3), C = [T.terra, T.cream, blue, T.cream, T.orange, T.cream, blue, T.cream], by = new Map(), lat = [90, 62, 30, 0, -30, -62, -90], N = C.length, W = 360 / N;   // 8 cikk × 6 sáv = 80 lap; a két sarki sapka krém
    const pt = (la, lo) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; return [Math.cos(a) * Math.sin(b) * R, Math.sin(a) * R, Math.cos(a) * Math.cos(b) * R]; };
    const out = t => { const [a, b, c] = t, n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
      return n[0] * (a[0] + b[0] + c[0]) + n[1] * (a[1] + b[1] + c[1]) + n[2] * (a[2] + b[2] + c[2]) > 0 ? t : [a, c, b]; };   // kifelé néző lapirány
    for(let k = 0; k < N; k++){ const l0 = k * W, l1 = l0 + W, T6 = [], cap = [];
      for(let i = 0; i < 6; i++){ const a = lat[i], b = lat[i + 1];
        if(i === 0) cap.push(out([pt(90, l0), pt(b, l1), pt(b, l0)])); else if(i === 5) cap.push(out([pt(-90, l0), pt(a, l0), pt(a, l1)]));
        else T6.push(out([pt(a, l0), pt(a, l1), pt(b, l1)]), out([pt(a, l0), pt(b, l1), pt(b, l0)])); }
      by.set(k, T6); by.set('cap' + k, cap); }
    const sph = K.model(), cols = new Map(); by.forEach((t, k) => { const c = typeof k === 'string' ? T.cream : C[k]; cols.set(c, (cols.get(c) || []).concat(t)); });
    cols.forEach((t, c) => sph.add(t, { color:c }));
    return { body:K.model(), parts:[{ id:'ball', model:sph, pivot:[0, R, 0], kind:'spin', axis:'x', to:1 }] };
  }
  function beachBall(K, o){ const r = beachBallRig(K, o), m = K.model(); m.merge(r.body); m.merge(r.parts[0].model, { t:r.parts[0].pivot.slice() }); return m; }

  function teddy(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), fur = [sub(K, 0.16, 1, 1.15, 0.9, 0, 0.18, 0, 0, 0, 0, 1), sub(K, 0.12, 1, 1, 1, 0, 0.45, 0.01, 0, 0, 0, 1)];
    for(const s of [-1, 1]) fur.push(sub(K, 0.05, 1, 1, 0.6, s * 0.09, 0.55, 0), sub(K, 0.06, 0.7, 1.4, 0.7, s * 0.17, 0.24, 0.05, 0, 0, -s * 15), sub(K, 0.07, 0.85, 0.8, 1.3, s * 0.09, 0.06, 0.11));
    m.add(fur.flat(), { color:T.soil });
    m.add(sub(K, 0.05, 1, 0.8, 0.8, 0, 0.42, 0.115), { color:T.sand });
    m.add([cb(K, 0.03, 0.02, 0.02, 0, 0.44, 0.158), cb(K, 0.02, 0.025, 0.012, -0.045, 0.485, 0.118), cb(K, 0.02, 0.025, 0.012, 0.045, 0.485, 0.118)].flat(), { color:T.dark });
    m.add([bake(K, K.cylinder(0.105, 0.105, 0.045, 8), { t:[0, 0.33, 0] }), cb(K, 0.05, 0.12, 0.025, 0.06, 0.26, 0.15)].flat(), { color:T.soft });
    return m;
  }

  function toyBlocks(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), cube = () => shift(K.chamferBox(0.2, 0.2, 0.2, 0.015), 0, 0, 0), by = { terra:[], olive:[], cream:[] };
    const put = (key, tris, x, y, z, ry) => by[key].push(bake(K, tris, { r:[0, ry, 0], t:[x, y, z] }));
    put('terra', cube(), -0.12, 0.1, 0, 6); put('cream', bake(K, K.cylinder(0.045, 0.045, 0.008, 8), { r:[90, 0, 0], t:[0, 0, 0.104] }), -0.12, 0.1, 0, 6);
    put('olive', cube(), 0.12, 0.1, 0.03, -14); put('cream', poly(K, [[-0.05, -0.04], [0.05, -0.04], [0, 0.05]], 0.1, 0.008), 0.12, 0.1, 0.03, -14);
    put('cream', cube(), 0, 0.298, 0.01, 32); put('terra', [cb(K, 0.1, 0.03, 0.008, 0, 0, 0.104), cb(K, 0.03, 0.1, 0.008, 0, 0, 0.104)].flat(), 0, 0.298, 0.01, 32);
    m.add(by.terra.flat(), { color:T.deep }); m.add(by.olive.flat(), { color:T.olive }); m.add(by.cream.flat(), { color:T.cream });
    return m;
  }

  function fruitBowl(K, o){
    const P = pal(K, o), T = tones(P), m = K.model(), f = (x, y, z, sy) => sub(K, 0.068, 1, sy || 1, 1, x, y, z, 0, 0, 0, 1);
    m.add(K.lathe([[0, 0], [0.08, 0], [0.21, 0.11], [0.19, 0.12], [0, 0.05]], 8), { color:T.cream });
    m.add([f(-0.07, 0.13, 0.03), f(-0.05, 0.13, -0.08)].flat(), { color:P.red }); m.add(f(0.06, 0.13, -0.04), { color:P.orange }); m.add(f(0.02, 0.17, 0.08, 1.3), { color:T.light });
    return m;
  }

  Object.assign(FM, { toiletRoll, cushionPair, hangingPlant, roundRug, beachBallRig, beachBall, teddy, toyBlocks, fruitBowl });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

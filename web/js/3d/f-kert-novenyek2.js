// ============================================================
//  F KERT – NÖVÉNYEK 2 – málnasor, gyep/rét, vadvirág, lombkupac, magaságyás, fűszerspirál (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje. Az állapot a tárgyon látszik, szám nélkül. Lépték: a játék egysége (haz.json), talp y = 0, az eleje +Z, méz nincs a modelleken.
//  Betöltés: f-stilus.js, f-modellek.js, f-kert-novenyek.js (nem kötelező), EZ. Node-ban require is elég. Tónus: a fű (L* 76) és a tárgy főszíne közt legalább 15 L*.
//  raspberryTrellis opts: length (3) · h (1,5) · két cövek-sor drótokkal, a vesszők levéllel, piros bogyóval; X mentén fut.
//  meadow opts: state 'lawn' (rövidre nyírt, sávos) | 'wild' (magasabb fű, vadvirág-foltok: krém, pipacspiros, lila, rózsaszín) · w (4) · d (3). A sűrűség 40 fűcsomónál és 18 virágnál megáll.
//  wildflowers opts: count (5) · spread (0,35): vadvirág-csokor, a szórás. leafPile opts: size (1): száraz levélkupac, szétszórt levelekkel.
//  raisedBed opts: state 'empty' (a kert kihasználatlan sarka: csak föld, rögök, fűcsomók) | 'planted' (saláta, karós paradicsom, sárgarépa) · w (3) · d (1,2) · h (0,6) (haz.json veggie).
//  herbSpiral opts: size (1; 2,5 × 2,5 × 1,1, haz.json herbspiral): kőfal csigavonalban, a föld a kövek mögött, fűszernövények, tetején rozmaring.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-novenyek2.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, rod, ico, rng, dodeca, bake } = FM.shape, deg = r => r * 180 / Math.PI;
  const mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK;
  const pack = (K, f) => { const t = K.model(); f(t, 0xFFFFFF); return [...t.groups().values()].flat(); };
  const rods = (K, list, seg) => pack(K, t => list.forEach(([a, b, r]) => rod(t, K, a, b, r, seg || 5, 0xFFFFFF)));
  const balls = (K, list, r, d) => list.flatMap(p => shift(ico(K, p[3] || r, d || 0), p[0], p[1], p[2]));
  const flat = (K, r, list, sq, d) => pack(K, t => list.forEach(([x, y, z, rr]) => t.add(ico(K, rr || r, d || 0), { color:0xFFFFFF, s:[1, sq, 1], t:[x, y, z] })));   // lapított tömbök
  const blade = (K, h, x, z, lean, ry, w) => pack(K, t => t.add(up(K, 0, w || 0.05, h, 4), { color:0xFFFFFF, r:[deg(lean), ry, 0], t:[x, 0, z] }));
  const disc = (K, w, d, y, h) => up(K, 0.5, 0.5, h, 8).map(t => t.map(p => [p[0] * w, p[1] + y, p[2] * d]));
  const pink = P => mix(P.cream, P.red, 0.3), violet = P => mix(INK(), P.cream, 0.4), tuftsPos = (n, w, d, k) => Array.from({ length:n }, (_, i) => { const a = i * 2.399 + (k || 0), r = Math.sqrt((i + 0.5) / n); return [Math.cos(a) * r * w * 0.46, Math.sin(a) * r * d * 0.46]; });

  // ---------------- MÁLNASOR: cövekek, két drót, vesszők levéllel és bogyóval
  function raspberryTrellis(K, o){
    o = o || {}; const P = pal(K, o), R = rng(o.seed || 6), L = o.length || 3, H = o.h || 1.5, m = K.model(), np = Math.max(2, Math.round(L / 1.5) + 1), nc = Math.max(3, Math.round(L / 0.45));
    m.add(pack(K, t => { for(let i = 0; i < np; i++) t.add(shift(K.box(0.1, H, 0.1), 0, H / 2, 0), { color:0xFFFFFF, t:[-L / 2 + i * L / (np - 1), 0, 0] }); }), { color:P.trunk });
    m.add(rods(K, [0.55, 1.1].map(y => [[-L / 2, y, 0.02], [L / 2, y, 0.02], 0.016]), 4), { color:P.graphite });
    m.add(shift(K.box(L + 0.3, 0.06, 0.5), 0, 0.03, 0), { color:P.soil });
    const xs = Array.from({ length:nc }, (_, i) => -L / 2 + 0.15 + i * (L - 0.3) / (nc - 1)), lean = i => (i % 3 - 1) * 0.1;
    m.add(rods(K, xs.map((x, i) => [[x, 0.04, 0], [x + lean(i), H - 0.1 - (i % 2) * 0.2, (i % 2 ? 1 : -1) * 0.04], 0.022]), 5), { color:mix(P.wood, P.soil, 0.45) });
    m.add(pack(K, t => xs.forEach((x, i) => [0.35, 0.7, 1.05].forEach((y, j) => t.add(ico(K, 0.2, 0), { color:0xFFFFFF, s:[1.3, 0.6, 1], t:[x + lean(i) * y + (j ? 0.1 : -0.1), y + (i % 2) * 0.1, (i + j) % 2 ? 0.1 : -0.1] })))), { color:mix(P.leaf, P.forest, 0.3) });
    m.add(pack(K, t => xs.forEach((x, i) => t.add(ico(K, 0.19, 0), { color:0xFFFFFF, s:[1.2, 0.6, 1], t:[x + lean(i) * 1.2, H - 0.18 - (i % 2) * 0.2, (i % 2 ? 1 : -1) * 0.1] }))), { color:P.forest });
    m.add(balls(K, xs.filter((_, i) => i % 2 === 0).flatMap((x, k) => [[x + 0.1, 0.7 + (k % 2) * 0.1, 0.15], [x - 0.08, 1.05, -0.14]]), 0.055), { color:P.red });
    return m;
  }

  // ---------------- GYEP / RÉT: a „ret” tárgy két állapota
  function meadow(K, o){
    o = o || {}; const P = pal(K, o), R = rng(o.seed || 8), w = o.w || 4, d = o.d || 3, wild = o.state === 'wild', m = K.model(), base = mix(P.grass, P.leaf, 0.7);
    m.add(disc(K, w, d, 0, 0.06), { color:base });
    if(!wild){ m.add(pack(K, t => [-0.3, 0.3].forEach(z => t.add(disc(K, w * 0.78, d * 0.2, 0.06, 0.012), { color:0xFFFFFF, t:[0, 0, z * d] }))), { color:P.grass }); return m; }
    const nt = Math.min(40, Math.round(w * d * 3.2)), nf = Math.min(22, Math.round(w * d * 1.8)), tp = tuftsPos(nt, w, d), fp = tuftsPos(nf, w, d, 1.3), hs = i => 0.5 + (i * 7 % 5) * 0.09;
    m.add(pack(K, t => tp.forEach(([x, z], i) => { for(let k = 0; k < 3; k++) t.add(up(K, 0, 0.055, hs(i + k) + 0.1, 4), { color:0xFFFFFF, r:[(k - 1) * 11, k * 120, (1 - k) * 8], t:[x + (k - 1) * 0.05, 0.04, z + (k % 2) * 0.05] }); })), { color:P.forest });
    m.add(rods(K, fp.map(([x, z], i) => [[x, 0.04, z], [x, hs(i) + 0.15, z], 0.016]), 4), { color:P.leaf });
    const heads = [P.cream, P.red, violet(P), pink(P)];
    heads.forEach((c, j) => m.add(balls(K, fp.filter((_, i) => i % 4 === j).map(([x, z], i) => [x, hs(i * 4 + j) + 0.17, z]), 0.1), { color:c }));
    return m;
  }

  // ---------------- VADVIRÁG-CSOKOR
  function wildflowers(K, o){
    o = o || {}; const P = pal(K, o), n = o.count || 5, sp = o.spread || 0.35, m = K.model(), pts = tuftsPos(n, sp * 2.1, sp * 2.1), hs = i => 0.38 + (i * 3 % 4) * 0.07;
    m.add(rods(K, pts.map(([x, z], i) => [[x * 0.6, 0.02, z * 0.6], [x, hs(i), z], 0.014]), 4), { color:P.leaf });
    m.add(pack(K, t => pts.slice(0, 3).forEach(([x, z], i) => t.add(up(K, 0, 0.05, 0.3 + i * 0.05, 4), { color:0xFFFFFF, r:[(i - 1) * 18, i * 120, 0], t:[x * 0.5, 0, z * 0.5] }))), { color:P.forest });
    [P.cream, P.red, violet(P), pink(P)].forEach((c, j) => { const l = pts.map(([x, z], i) => [x, hs(i), z]).filter((_, i) => i % 4 === j); if(l.length) m.add(l.flatMap(([x, y, z]) => shift(up(K, 0.064, 0.02, 0.06, 5), x, y, z)), { color:c }); });   // sziromkelyhek
    m.add(pts.flatMap(([x, z], i) => shift(up(K, 0.026, 0.026, 0.022, 4), x, hs(i) + 0.052, z)), { color:P.honey });                                                              // a virágok közepe
    return m;
  }

  // ---------------- LOMBKUPAC: száraz, barnás-narancs levelek (L* ~55–60), hogy a fűtől elváljon
  function leafPile(K, o){
    o = o || {}; const P = pal(K, o), R = rng(o.seed || 2), s = o.size || 1, m = K.model(), c1 = mix(P.soil, P.trunk, 0.2), c2 = mix(P.orange, P.trunk, 0.6), c3 = mix(P.soil, P.trunk, 0.3);
    m.add(flat(K, 0.5, [[0, 0.1, 0, 0.62 * s], [-0.45 * s, 0.07, 0.15 * s, 0.4 * s], [0.4 * s, 0.07, -0.1 * s, 0.42 * s]], 0.4, 1), { color:c1 });
    m.add(flat(K, 0.3, [[0.1 * s, 0.26 * s, 0.05 * s, 0.34 * s], [-0.2 * s, 0.2 * s, -0.25 * s, 0.26 * s], [0.3 * s, 0.17 * s, 0.35 * s, 0.24 * s]], 0.45, 1), { color:c2 });
    const around = (n, k, r) => Array.from({ length:n }, (_, i) => { const a = i * 2.4 + k; return [Math.cos(a) * (0.78 + (i % 3) * 0.14) * s, 0.025, Math.sin(a) * (0.7 + (i % 2) * 0.2) * s, r * s]; });
    m.add(flat(K, 0.1, around(5, 0, 0.1), 0.22, 0), { color:c2 }); m.add(flat(K, 0.1, around(4, 1.1, 0.09), 0.22, 0), { color:c3 });
    return m;
  }

  // ---------------- MAGASÁGYÁS: deszkakeret, saroklécek; üres: föld, rög, kósza fű · beültetve: saláta, karós paradicsom, sárgarépa
  function raisedBed(K, o){
    o = o || {}; const P = pal(K, o), W = o.w || 3, D = o.d || 1.2, H = o.h || 0.6, planted = o.state === 'planted', m = K.model(), board = mix(P.wood, P.soil, 0.5), top = H - 0.1, bx = (w, h, d, x, y, z) => shift(K.box(w, h, d), x, y + h / 2, z);
    m.add(pack(K, t => { for(const z of [-1, 1]){ for(const y of [0, H / 2]) t.add(bx(W, H / 2 - 0.015, 0.07, 0, y, z * (D / 2 - 0.035)), { color:0xFFFFFF }); }
      for(const x of [-1, 1]) for(const y of [0, H / 2]) t.add(bx(0.07, H / 2 - 0.015, D - 0.14, x * (W / 2 - 0.035), y, 0), { color:0xFFFFFF });
      for(const x of [-1, 1]) for(const z of [-1, 1]) t.add(bx(0.11, H + 0.06, 0.11, x * (W / 2 - 0.045), 0, z * (D / 2 - 0.045)), { color:0xFFFFFF }); }), { color:board });
    m.add(bx(W - 0.12, top - 0.02, D - 0.12, 0, 0.02, 0), { color:P.soil });
    if(!planted){
      m.add(flat(K, 0.1, [[-0.9, top + 0.02, 0.2, 0.13], [0.2, top + 0.02, -0.25, 0.1], [0.85, top + 0.02, 0.15, 0.12], [-0.25, top + 0.01, 0.3, 0.09], [0.5, top + 0.02, -0.1, 0.08]], 0.5, 0), { color:mix(P.soil, INK(), 0.3) });
      m.add(pack(K, t => [[-0.55, -0.2], [0.3, 0.15], [1.0, -0.3], [-1.05, 0.28], [-0.1, -0.3], [0.65, 0.3], [-0.8, -0.35], [0.0, 0.32]].forEach(([x, z], i) => { for(let k = 0; k < 3; k++) t.add(up(K, 0, 0.05, 0.22 + k * 0.04, 4), { color:0xFFFFFF, r:[(k - 1) * 14, k * 120, 0], t:[x + (k - 1) * 0.04, top, z] }); })), { color:P.leaf });
      return m;
    }
    const lx = i => -1.2 + i * 0.6, tomato = [-1.15, 0.5], carrot = [-0.55, -0.3, -0.05, 0.95, 1.2];
    m.add(flat(K, 0.17, [0, 1, 2, 3, 4].map(i => [lx(i) * W / 3, top + 0.08, -0.3]), 0.62, 0), { color:P.leaf });
    m.add(flat(K, 0.1, [0, 1, 2, 3, 4].map(i => [lx(i) * W / 3, top + 0.15, -0.3, 0.1]), 0.6, 0), { color:P.leafLight });
    m.add(rods(K, tomato.map(x => [[x * W / 3, top - 0.04, 0.3], [x * W / 3, top + 0.82, 0.3], 0.02]), 4), { color:P.wood });
    m.add(flat(K, 0.17, tomato.flatMap(x => [0.18, 0.4, 0.62].map(y => [x * W / 3, top + y, 0.3])), 0.95, 0), { color:P.forest });
    m.add(balls(K, tomato.flatMap(x => [[x + 0.14, top + 0.32, 0.4], [x - 0.12, top + 0.52, 0.42], [x + 0.1, top + 0.7, 0.34]].map(p => [p[0] * W / 3 + (x < 0 ? 0 : 0), p[1], p[2]])), 0.065), { color:P.red });
    m.add(pack(K, t => carrot.forEach((x, i) => { for(let k = 0; k < 2; k++) t.add(up(K, 0, 0.07, 0.3, 4), { color:0xFFFFFF, r:[(k * 2 - 1) * 16, i * 70 + k * 100, 0], t:[x * W / 3, top, 0.32 + (i % 2) * 0.12] }); })), { color:P.leaf });
    m.add(pack(K, t => carrot.forEach((x, i) => t.add(up(K, 0.02, 0.05, 0.08, 5), { color:0xFFFFFF, t:[x * W / 3, top - 0.02, 0.32 + (i % 2) * 0.12] }))), { color:P.orange });
    return m;
  }

  // ---------------- FŰSZERSPIRÁL: kúpos földhalom, a oldalán két fordulatnyi kőfal; fűszernövények; a tetején rozmaring
  function herbSpiral(K, o){
    o = o || {}; const P = pal(K, o), s = o.size || 1, R = rng(o.seed || 3), m = K.model(), T = 2.05, N = 21, stone = mix(P.stone, INK(), 0.5), sage = mix(P.leaf, P.stone, 0.3);
    const rc = y => (1.2 - 0.95 * (y / 0.95)) * s, at = u => { const y = (0.12 + 0.75 * u) * s, a = u * T * 2 * Math.PI; return { y, a, r:rc(y) + 0.06 * s }; };
    m.add(up(K, 0.25 * s, 1.2 * s, 0.95 * s, 8), { color:P.soil });
    m.add(pack(K, t => { for(let i = 0; i < N; i++){ const p = at(i / (N - 1)); t.add(dodeca(K, 0.27 * s), { color:0xFFFFFF, s:[1.4, 0.82, 1], r:[0, deg(p.a) + 90, 0], t:[Math.cos(p.a) * p.r, p.y - 0.06 * s, -Math.sin(p.a) * p.r] }); } }), { color:stone });
    const herbs = [[0.07, sage], [0.17, P.leaf], [0.27, P.forest], [0.37, sage], [0.47, P.leaf], [0.57, P.forest], [0.67, sage], [0.77, P.leaf]].map(([u, c]) => { const p = at(u + 0.025), a = p.a + 0.2; return [Math.cos(a) * (p.r - 0.16 * s), p.y + 0.14 * s, -Math.sin(a) * (p.r - 0.16 * s), c]; });
    [sage, P.leaf, P.forest].forEach(c => m.add(flat(K, 0.2 * s, herbs.filter(h => h[3] === c).map(h => [h[0], h[1], h[2], 0.19 * s]), 0.8, 0), { color:c }));
    m.add(flat(K, 0.24 * s, [[0, 1.0 * s, 0, 0.26 * s]], 0.9, 1), { color:P.forest });
    m.add(balls(K, [[0.08, 1.12, 0.1], [-0.1, 1.08, -0.06], [0.0, 1.2, -0.1]].map(p => p.map(v => v * s)), 0.05 * s), { color:violet(P) });
    return m;
  }

  Object.assign(FM, { raspberryTrellis, meadow, wildflowers, leafPile, raisedBed, herbSpiral });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

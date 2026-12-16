// ============================================================
//  F KONYHA – GÉPEK ÉS KONYHAI TÁRGYAK – lábas, vízforraló, bögre, páraelszívó, mikró, kávéfőző, mosogató-pult (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom konyha mintaszelete (docs/jatek-iranyelvek.md 4a.). Játéktárgyak ("tárgyszín"): az állapotuk a tárgyon látszik (7. pont).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: 1 egység ≈ 0,5 m. Méz nincs rajtuk (4a.).
//  Méretek (a játék szerint, egység): páraelszívó 1,0 × 0,6 × 0,35 (a talpa a fedél alja, mellé kémény: összesen 0,85 magas), mikró 0,75 × 0,5 × 0,45, kávéfőző 0,35 × 0,4 × 0,55,
//  mosogató-pult 1,7 × 1,0 × 1,5 (opts.w), vízforraló 0,3 × 0,3 × 0,5, lábas 0,5 × 0,3 (nyéllel 0,66), bögre 0,17 × 0,15.
//  opts.color: a test színe, ahol van értelme. Állapotok: opts.on (lámpa / kijelző / belső fény), lábasnál lid és hot, vízforralónál fill, a mosogatónál bowl és running.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-konyha-gepek.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block, rod, ico } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const offWhite = P => F().mix(P.white, P.cream, 0.6), steel = (P, k) => F().mix(offWhite(P), P.graphite, k == null ? 0.25 : k);
  const warm = P => F().mix(P.orange, P.cream, 0.45), glass = P => F().mix(P.graphite, P.water, 0.15), cl = v => Math.max(0, Math.min(1, +v || 0));
  const FLAT = [0, 22.5, 0];                                                                          // a nyolcszögű henger sima lapja így néz +Z felé

  // ================= LÁBAS =================
  // főzőlábas két füllel (0,5 átmérő, 0,3 magas). opts.lid (alapból true): fedővel; nélküle a lábasban leves látszik. opts.hot: két kis gőzfelhő (krém) száll fel.
  // Elemszám: 5 (test, 2 fül, fedő, gomb) + 1 (leves, fedő nélkül) + 2 (gőz).
  function pot(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || steel(P, 0.3), m = K.model(), lid = o.lid !== false, R = 0.25, H = 0.3;
    m.add(K.lathe([[0, 0], [R - 0.035, 0], [R - 0.008, 0.035], [R - 0.008, H - 0.03], [R + 0.01, H - 0.03], [R + 0.01, H], [R - 0.03, H], [R - 0.03, 0.06], [0, 0.06]], 8), { color:c });   // letört alj, kihajló perem
    for(const x of [-1, 1]){ for(const z of [-0.065, 0.065]) m.add(K.box(0.1, 0.026, 0.03), { color:P.graphite, t:[x * (R + 0.045), 0.225, z] });                 // hurkos fül: két szár + fogó
      m.add(K.box(0.032, 0.034, 0.16), { color:P.graphite, t:[x * (R + 0.104), 0.225, 0] }); }
    if(lid){ const lc = F().mix(c, P.cream, 0.25); m.add(up(K, R + 0.005, R + 0.005, 0.016, 8), { color:lc, t:[0, H, 0] }); m.add(up(K, 0.1, R - 0.035, 0.05, 8), { color:lc, t:[0, H + 0.016, 0] });   // lépcsős fedő: perem + kupola
      m.add(up(K, 0.02, 0.026, 0.03, 6), { color:P.graphite, t:[0, H + 0.066, 0] }); m.add(up(K, 0.042, 0.048, 0.024, 6), { color:P.graphite, t:[0, H + 0.096, 0] }); }                       // gomb: nyak + korong
    else m.add(up(K, R - 0.035, R - 0.035, 0.015, 8), { color:F().mix(P.orange, P.cream, 0.4), t:[0, 0.22, 0] });
    if(o.hot) [[0.04, 0.52], [-0.04, 0.68]].forEach(([x, y]) => m.add(ico(K, 0.07, 0), { color:P.cream, t:[x, y - (lid ? 0 : 0.08), 0] }));
    return m;
  }

  // ================= VÍZFORRALÓ ÉS BÖGRE =================
  // elektromos vízforraló talppal: nyolcszögű test, elöl vízszint-ablak, hátul fogantyú, fönt fedő; opts.fill 0…1 a víz szintje az ablakban (alapból 0,6), opts.on: a talp lámpája világít.
  // Elemszám: 10 (talp, test, fedő, csőr, 2 fogantyú-szár, ablakkeret, üveg, víz, lámpa).
  function kettle(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || offWhite(P), m = K.model(), fill = cl(o.fill == null ? 0.6 : o.fill), H = 0.4;
    m.add(up(K, 0.2, 0.22, 0.05, 8), { color:P.graphite }); m.add(up(K, 0.15, 0.16, H, 8), { color:c, r:FLAT, t:[0, 0.05, 0] }); m.add(up(K, 0.08, 0.13, 0.05, 8), { color:P.graphite, t:[0, 0.05 + H, 0] });
    m.add(block(K, 0.07, 0.05, 0.1, 0.01), { color:c, t:[0, 0.4, 0.15] });
    rod(m, K, [0, 0.4, -0.14], [0, 0.52, -0.22], 0.02, 5, P.graphite); rod(m, K, [0, 0.52, -0.22], [0, 0.22, -0.2], 0.02, 5, P.graphite);
    m.add(slab(K, 0.1, 0.3, 0.02), { color:P.graphite, t:[0, 0.1, 0.14] }); m.add(slab(K, 0.07, 0.26, 0.02), { color:glass(P), t:[0, 0.12, 0.155] });
    if(fill > 0.02) m.add(slab(K, 0.07, 0.26 * fill, 0.02), { color:P.water, t:[0, 0.12, 0.17] });
    m.add(slab(K, 0.05, 0.015, 0.02), { color:o.on ? P.leafLight : steel(P, 0.5), t:[0, 0.02, 0.215] });
    return m;
  }
  // bögre: hengeres test, belül ital, oldalt füle. opts.color: a bögre színe (alapból piros, tört krémmel). Elemszám: 3 (test, ital, fül).
  function mug(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || F().mix(P.red, P.cream, 0.35), m = K.model();
    m.add(K.lathe([[0, 0], [0.058, 0], [0.066, 0.012], [0.075, 0.15], [0.065, 0.15], [0.057, 0.025], [0, 0.025]], 8), { color:c }); m.add(up(K, 0.062, 0.06, 0.01, 8), { color:P.trunk, t:[0, 0.118, 0] });   // felfelé táguló, vékony falú test + ital
    for(const y of [0.045, 0.115]) m.add(K.box(0.06, 0.02, 0.026), { color:c, t:[0.095, y, 0] }); m.add(K.box(0.02, 0.09, 0.026), { color:c, t:[0.12, 0.08, 0] });                                   // nyitott, C alakú fül
    return m;
  }

  // ================= PÁRAELSZÍVÓ =================
  // fali páraelszívó (1,0 × 0,6 × 0,35 + kémény): lejtős fedő, kémény, alul szűrő és két lámpa, elöl kapcsoló. A talpa (y = 0) a fedő alja; a hátoldala a falnál van (−Z). opts.on: a két lámpa melegen világít.
  // Elemszám: 6 (fedő, kémény, szűrő, 2 lámpa, kapcsolósáv).
  function hood(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || steel(P, 0.2), m = K.model(), W = 1.0, D = 0.6, z0 = -D / 2 + 0.18;
    const P8 = [[-W / 2, 0.02, -D / 2], [W / 2, 0.02, -D / 2], [-W / 2, 0.02, D / 2], [W / 2, 0.02, D / 2], [-0.22, 0.35, z0 - 0.18], [0.22, 0.35, z0 - 0.18], [-0.22, 0.35, z0 + 0.18], [0.22, 0.35, z0 + 0.18]];
    const lite = F().mix(c, P.cream, 0.2);
    m.add(K.hull(P8.map(p => [p[0] * (p[1] < 0.1 ? 0.97 : 1), p[1] < 0.1 ? 0.09 : p[1], p[1] < 0.1 ? p[2] * 0.95 : p[2]])), { color:c }); m.add(block(K, W, 0.09, D - 0.026, 0.012), { color:lite, t:[0, 0.02, -0.008] });   // ernyő + alsó peremkeret
    m.add(block(K, 0.44, 0.5, 0.36, 0.02), { color:lite, t:[0, 0.35, z0] }); m.add(slab(K, 0.46, 0.035, 0.362), { color:c, t:[0, 0.6, z0 + 0.007] });                                     // kémény + toldás-gyűrű
    m.add(slab(K, W - 0.1, 0.02, D - 0.1), { color:P.graphite, t:[0, 0, 0] });
    for(const z of [-0.2, -0.13, -0.06]) m.add(slab(K, W - 0.26, 0.012, 0.035), { color:steel(P, 0.5), t:[0, -0.006, z] });                                                       // szűrőrács lamellái
    for(const x of [-0.3, 0.3]) m.add(slab(K, 0.18, 0.03, 0.1), { color:o.on ? warm(P) : steel(P, 0.5), t:[x, -0.01, 0.1] });
    m.add(slab(K, 0.4, 0.05, 0.012), { color:P.graphite, t:[0, 0.04, D / 2 - 0.016] });                                                                                          // kapcsolósáv
    for(const x of [-0.13, -0.05, 0.03]) m.add(slab(K, 0.045, 0.026, 0.012), { color:lite, t:[x, 0.052, D / 2 - 0.012] });                                                        // három gomb
    m.add(slab(K, 0.03, 0.026, 0.012), { color:o.on ? warm(P) : steel(P, 0.5), t:[0.14, 0.052, D / 2 - 0.012] });                                                                // jelzőlámpa
    return m;
  }

  // ================= MIKRÓ ÉS KÁVÉFŐZŐ =================
  // mikrohullámú sütő (0,75 × 0,45 × 0,5): balra ablak, jobbra panel kijelzővel és gombokkal. opts.on: az ablak meleg fényű, a kijelző zöld. Elemszám: 10 (test, keret, üveg, panel, kijelző, 2 gomb, fogantyú, 2 láb).
  // o.parts (csak a rig használja, f-mozgo.js): { body, door, pivots } – a test belseje üres (a rig tölti), az ablakos ajtó külön, a bal zsanérjához mérve (pivots.door, Y körül forgasd).
  function microwave(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || offWhite(P), m = K.model(), fz = 0.25, y = 0.03;
    const dp = o.parts ? [-0.37, y + 0.06, fz] : [0, 0, 0], dm = o.parts ? K.model() : m;
    if(!o.parts) m.add(block(K, 0.75, 0.42, 0.5, 0.025), { color:c, t:[0, y, 0] });
    dm.add(slab(K, 0.46, 0.3, 0.02), { color:P.graphite, t:[-0.14 - dp[0], y + 0.06 - dp[1], fz + 0.002 - dp[2]] });
    dm.add(slab(K, 0.4, 0.24, 0.02), { color:o.on ? warm(P) : glass(P), t:[-0.14 - dp[0], y + 0.09 - dp[1], fz + 0.012 - dp[2]] }); m.add(slab(K, 0.17, 0.36, 0.02), { color:steel(P, 0.15), t:[0.275, y + 0.03, fz + 0.002] });
    m.add(slab(K, 0.12, 0.06, 0.02), { color:o.on ? P.leafLight : P.graphite, t:[0.275, y + 0.3, fz + 0.012] });
    for(const k of [0.17, 0.08]) m.add(slab(K, 0.11, 0.045, 0.02), { color:P.cream, t:[0.275, y + k, fz + 0.012] });
    dm.add(slab(K, 0.03, 0.3, 0.05), { color:P.graphite, t:[0.12 - dp[0], y + 0.06 - dp[1], fz + 0.025 - dp[2]] });
    for(const x of [-0.3, 0.3]) m.add(slab(K, 0.1, 0.03, 0.1), { color:P.graphite, t:[x, 0, 0.1] });
    if(o.parts) return { body:m, door:dm, pivots:{ door:dp }, color:c };
    return m;
  }
  // kávéfőző (0,35 × 0,55 × 0,4): talp, hátul oszlop, fönt a főzőfej, alatta kancsó üvegből kávéval. opts.on: a fej lámpája világít. Elemszám: 8.
  function coffeeMaker(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || P.graphite, m = K.model(), gl = F().mix(P.water, P.cream, 0.5);
    m.add(block(K, 0.35, 0.05, 0.4, 0.015), { color:c }); m.add(block(K, 0.35, 0.5, 0.12, 0.02), { color:c, t:[0, 0.05, -0.14] }); m.add(block(K, 0.35, 0.1, 0.28, 0.02), { color:c, t:[0, 0.43, -0.06] });
    m.add(up(K, 0.03, 0.04, 0.04, 6), { color:P.graphite, t:[0, 0.39, 0.08] }); m.add(slab(K, 0.05, 0.015, 0.02), { color:o.on ? P.orange : steel(P, 0.5), t:[0.1, 0.47, 0.08] });
    m.add(up(K, 0.1, 0.1, 0.12, 8), { color:P.trunk, t:[0, 0.05, 0.06] }); m.add(up(K, 0.1, 0.1, 0.1, 8), { color:gl, t:[0, 0.17, 0.06] });
    m.add(block(K, 0.04, 0.16, 0.05, 0.01), { color:P.graphite, t:[0.13, 0.08, 0.06] });
    return m;
  }

  // ================= MOSOGATÓ-PULT =================
  // alsószekrény mosogatómedencével és csaptelepsel (1,7 × 1,0 × 1,5): a lap négy sávból áll, a medence lépcsős; opts.w a szélesség, opts.bowl: mosogatólavór vízzel a medencében, opts.running: folyik a víz a csapból.
  // Elemszám: 17 (lábazat, 2 oldal, hát, 2 ajtó, 2 fogantyú, 4 lapsáv, medence-fenék és 4 fal) + 3 (csap) + 2 (lavór és víz) + 1 (vízsugár) = legfeljebb 23. A „pult” színe az opts.color-ral hangolható (alapból zsálya).
  function sinkCounter(K, o){
    o = o || {}; const P = pal(K, o), S = F(), c = color(P, o.color, null) || S.mix(P.leaf, P.cream, 0.62), top = S.mix(P.wood, P.cream, 0.55), g = steel(P, 0.2), m = K.model();
    const w = o.w || 1.7, d = 1.0, h = 1.5, bw = 0.8, bd = 0.5, bz = 0.05, fy = h - 0.42, t = 0.1, y2 = h - t, cw = (w - 0.06) / 2;
    m.add(slab(K, w - 0.04, 0.14, d - 0.1), { color:P.graphite, t:[0, 0, -0.05] }); for(const x of [-1, 1]) m.add(slab(K, 0.05, y2 - 0.14, d - 0.06), { color:S.mix(c, S.INK, 0.1), t:[x * (w / 2 - 0.025), 0.14, -0.03] });
    m.add(slab(K, w - 0.1, y2 - 0.14, 0.04), { color:S.mix(c, S.INK, 0.1), t:[0, 0.14, -d / 2 + 0.02] });
    for(const x of [-1, 1]){ m.add(block(K, cw, y2 - 0.18, 0.05, 0.012), { color:c, t:[x * (cw / 2 + 0.01), 0.16, d / 2 - 0.035] }); m.add(slab(K, 0.04, 0.24, 0.04), { color:P.graphite, t:[x * 0.1, y2 - 0.36, d / 2 + 0.01] }); }
    const z1 = bz - bd / 2, z2 = bz + bd / 2, e = d / 2 + 0.03;                                                          // a medence kivágása: z1…z2, x ±bw/2
    m.add(slab(K, w, t, z1 + d / 2), { color:top, t:[0, y2, (z1 - d / 2) / 2] }); m.add(slab(K, w, t, e - z2), { color:top, t:[0, y2, (z2 + e) / 2] });
    for(const x of [-1, 1]) m.add(slab(K, (w - bw) / 2, t, bd), { color:top, t:[x * (bw / 2 + (w - bw) / 4), y2, bz] });
    m.add(slab(K, bw, 0.03, bd), { color:g, t:[0, fy, bz] });
    for(const x of [-1, 1]) m.add(slab(K, 0.03, y2 - fy, bd), { color:g, t:[x * (bw / 2 - 0.015), fy, bz] }); for(const z of [-1, 1]) m.add(slab(K, bw - 0.06, y2 - fy, 0.03), { color:g, t:[0, fy, bz + z * (bd / 2 - 0.015)] });
    const fz = -d / 2 + 0.14, fh = h + 0.34;                                                                              // csap: talp, szár, kifolyó
    m.add(up(K, 0.05, 0.06, 0.05, 8), { color:g, t:[0, h, fz] }); rod(m, K, [0, h + 0.04, fz], [0, fh, fz], 0.03, 6, g); rod(m, K, [0, fh, fz], [0, fh - 0.04, bz], 0.025, 6, g);
    if(o.bowl){ m.add(K.lathe([[0, 0], [0.17, 0], [0.2, 0.03], [0.22, 0.24], [0.19, 0.24], [0.17, 0.05], [0, 0.05]], 8), { color:S.mix(P.red, P.cream, 0.35), t:[0, fy + 0.03, bz] });
      m.add(up(K, 0.18, 0.18, 0.01, 8), { color:P.water, t:[0, fy + 0.19, bz] }); }
    if(o.running){ const y0 = o.bowl ? fy + 0.2 : fy + 0.03, y1 = fh - 0.06; m.add(up(K, 0.02, 0.02, y1 - y0, 6), { color:P.water, t:[0, y0, bz] }); }
    return m;
  }

  Object.assign(FM, { pot, kettle, mug, hood, microwave, coffeeMaker, sinkCounter });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

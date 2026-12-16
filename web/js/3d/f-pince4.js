// ============================================================
//  F PINCE – MŰHELY – barkácspad, szerszámtábla, létra, kerti szerszámok, téli gumik (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom pincéje (docs/jatek-iranyelvek.md 4a.). Díszlet: szám, felirat, méz nincs rajtuk. Kevés, nagy lap; a fa világos, a szerszám acél, a fő felület a padlótól ≥ 15 L*-gal elválik.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a fal a −Z oldalon. Lépték: 1 egység ≈ 0,5 m (a pince padlója #5E5C58 ≈ L* 39, a fala #948E80 ≈ L* 59).
//  workbench 3 × 1,4 × 2,0 (X × Z × Y; a lap 1,8 magasan, a satu 2,0-ig; a lap 3 × 1,2, a satu fogantyúja z = +0,85-ig lóg ki; háta a falnál z = −0,6): barkácspad satuval, három fiókkal, alsó polccal, a lapon kalapács, vízmérték, szögesdoboz · Elemszám 22.
//  pegboard 2,4 × 0,14 × 1,6 (FALRA SZERELT: a hátlap a z = 0 fal-síkon, y = 0 a tábla közepe, tehát a tábla y −0,8 … +0,8; a szerszámok a z 0,06 … 0,13 sávban): sötét tábla, kalapács, fűrész, franciakulcs, fogó, két csavarhúzó, mérőszalag · Elemszám 17.
//  ladder 0,95 × 1 × 4,4 (FALNAK DÖNTVE: a felső vége a z ≈ 0,05 fal-közelben, y = 4,4; a talp z = +1,0 körül, y = 0): világos fa létra nyolc fokkal és két lábbal · Elemszám 12.
//  gardenTools 2,9 × 1,1 × 3,9 (FALNAK DÖNTVE: a nyelek felső vége z ≈ 0,05, y ≈ 3,8; a talp z ≈ 0,7): ásó, gereblye, kapa + a padlón feltekert locsolócső (x +0,8 … +1,8) · Elemszám 15.
//  tyreStack ø 1,4 × 0,38 · n (n = 4: 1,52): téli gumik toronyban (talp y = 0), a felső gumin acél felni. opts: n (alap 4, 1–6) · Elemszám n + 2.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-pince4.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, rod, bake } = FM.shape;
  const mix = (a, b, k) => F().mix(a, b, k), dark = P => mix(P.graphite, F().INK, 0.3), steel = P => mix(P.graphite, P.cream, 0.82);
  const birch = P => mix(P.stone, P.wood, 0.3), birch2 = P => mix(P.stone, P.wood, 0.45), woodMid = P => mix(P.wood, P.soil, 0.35), boardDk = P => mix(P.trunk, F().INK, 0.5);
  const box = (K, w, h, d, x, y, z) => shift(K.box(w, h, d), x, y + h / 2, z);                         // hasáb a (x, y alja, z) pontnál
  const disc = (K, r, h, x, y, z) => shift(bake(K, up(K, r, r, h, 8), { r:[90, 0, 0] }), x, y, z);    // elöl álló korong: a hátoldala z-nél, h vastag

  // ================= BARKÁCSPAD =================
  // háttal a falnál (z −0,6 … +0,6): vastag világos lap, négy láb, alsó polc, hátsó pánt; jobbra fiókos szekrény (három világos fiókhomlok, sötét fogantyú), balra satu; a lapon kalapács, vízmérték, szögesdoboz.
  function workbench(K, o){
    const P = pal(K, o), m = K.model(), fr = woodMid(P), top = birch(P), dk = dark(P), st = steel(P);
    m.add(box(K, 3, 0.14, 1.2, 0, 1.66, 0), { color:top });
    m.add([-1, 1].flatMap(sx => [-1, 1].map(sz => box(K, 0.16, 1.66, 0.16, sx * 1.36, 0, sz * 0.48))).flat(), { color:fr });
    m.add(box(K, 1.7, 0.06, 1.0, -0.52, 0.36, 0), { color:fr });
    m.add(box(K, 2.76, 0.22, 0.06, 0, 1.44, -0.5), { color:fr });
    m.add(box(K, 0.95, 1.0, 1.0, 0.82, 0.66, 0), { color:fr });
    m.add([0.72, 1.04, 1.36].map(y => box(K, 0.85, 0.28, 0.03, 0.82, y - 0.03, 0.51)).flat(), { color:top });
    m.add([0.72, 1.04, 1.36].map(y => box(K, 0.3, 0.04, 0.05, 0.82, y + 0.1, 0.55)).flat(), { color:dk });
    m.add(box(K, 0.3, 0.2, 0.34, -1.05, 1.8, 0.32), { color:dk });                                        // satu teste
    m.add(box(K, 0.3, 0.16, 0.08, -1.05, 1.82, 0.54), { color:st });                                      // mozgó pofa
    rod(m, K, [-1.05, 1.9, 0.6], [-1.05, 1.9, 0.85], 0.025, 6, st); rod(m, K, [-1.17, 1.9, 0.85], [-0.93, 1.9, 0.85], 0.02, 6, st);
    rod(m, K, [-0.55, 1.84, 0.2], [0.05, 1.84, 0.2], 0.03, 6, P.red); m.add(box(K, 0.12, 0.1, 0.22, 0.1, 1.8, 0.2), { color:st });   // kalapács
    m.add(box(K, 0.9, 0.06, 0.14, -0.2, 1.8, -0.25), { color:P.leaf });                                  // vízmérték
    m.add(box(K, 0.34, 0.14, 0.26, 0.7, 1.8, -0.1), { color:fr });                                       // szögesdoboz
    return m;
  }

  // ================= SZERSZÁMTÁBLA =================
  // falra szerelt sötét tábla (2,4 × 1,6 × 0,06; hátlap z = 0, y = 0 a közepe) a következőkkel: kalapács, fűrész, franciakulcs, fogó, két csavarhúzó, mérőszalag.
  function pegboard(K, o){
    const P = pal(K, o), m = K.model(), st = steel(P), bd = boardDk(P), wd = birch(P), zt = 0.065;
    m.add(shift(K.box(2.4, 1.6, 0.06), 0, 0, 0.03), { color:bd });
    rod(m, K, [-0.85, -0.5, zt + 0.02], [-0.85, 0.12, zt + 0.02], 0.035, 6, wd); m.add(box(K, 0.26, 0.1, 0.1, -0.85, 0.12, zt), { color:st });   // kalapács
    m.add(shift(K.extrude([[-0.55, 0.42], [0.35, 0.42], [0.35, 0.62], [-0.55, 0.5]], 0.02), 0, 0, zt + 0.01), { color:st }); m.add(box(K, 0.22, 0.24, 0.05, 0.47, 0.4, zt), { color:wd });   // fűrész
    m.add(box(K, 0.07, 0.6, 0.035, 0.2, -0.6, zt), { color:st }); m.add(box(K, 0.18, 0.16, 0.035, 0.2, -0.02, zt), { color:st }); m.add(box(K, 0.07, 0.07, 0.04, 0.2, 0.06, zt), { color:bd });   // franciakulcs (a nyílás: tábla-szín)
    [-1, 1].forEach(s => rod(m, K, [0.62 + s * 0.06, -0.58, zt + 0.02], [0.62, -0.18, zt + 0.02], 0.025, 6, P.red)); m.add(box(K, 0.12, 0.16, 0.035, 0.62, -0.2, zt), { color:st });          // fogó
    [[-0.55, P.water], [-0.38, P.leaf]].forEach(([x, c]) => { m.add(box(K, 0.08, 0.24, 0.08, x, -0.12, zt), { color:c }); rod(m, K, [x, -0.12, zt + 0.04], [x, -0.52, zt + 0.04], 0.012, 5, st); });   // csavarhúzók
    m.add(disc(K, 0.15, 0.07, 0.95, -0.4, zt), { color:P.leaf });                                         // mérőszalag
    return m;
  }

  // ================= LÉTRA =================
  // világos fa létra (0,95 × 1 × 4,4): két ferde láb, nyolc fok, két sötét lábvég. A felső vége a falnál (z ≈ 0,05, y = 4,4), a talpa z = +1,0.
  function ladder(K, o){
    const P = pal(K, o), m = K.model(), rail = birch(P), rung = birch2(P), L = 4.4, z0 = 1.0, ang = -Math.atan((z0 - 0.05) / L) * 180 / Math.PI, len = Math.hypot(L, z0 - 0.05);
    [-1, 1].forEach(s => m.add(K.box(0.08, len, 0.07), { color:rail, r:[ang, 0, 0], t:[s * 0.42, L / 2, (z0 + 0.05) / 2] }));
    for(let i = 0; i < 8; i++){ const y = 0.45 + i * 0.5; m.add(box(K, 0.84, 0.07, 0.09, 0, y, z0 - (z0 - 0.05) * y / L), { color:rung }); }
    m.add([-1, 1].map(s => box(K, 0.12, 0.05, 0.14, s * 0.42, 0, z0 - 0.02)).flat(), { color:boardDk(P) });
    return m;
  }

  // ================= KERTI SZERSZÁMOK =================
  // a falnak támasztott ásó, gereblye és kapa (nyelek: világos fa, 3,8 hosszúak, 10°-ban dőlnek) + a padlón feltekert zöld locsolócső, narancs szórófejjel.
  function gardenTools(K, o){
    const P = pal(K, o), m = K.model(), st = steel(P), hd = birch(P), dk = dark(P), th = 10, z0 = 0.05 + 3.8 * Math.sin(th * Math.PI / 180);
    const handle = (t, y0) => t.add(shift(up(K, 0.04, 0.04, 3.8 - y0, 6), 0, y0, 0), { color:hd });
    const spade = K.model(); handle(spade, 0.5); spade.add(box(K, 0.32, 0.07, 0.08, 0, 3.74, 0), { color:hd });
    spade.add(shift(K.extrude([[-0.2, 0.5], [0.2, 0.5], [0.21, 0.22], [0, 0], [-0.21, 0.22]], 0.025), 0, 0, 0.03), { color:st }); spade.add(box(K, 0.1, 0.18, 0.08, 0, 0.45, 0), { color:dk });
    const rake = K.model(); handle(rake, 0.15); rake.add(box(K, 0.7, 0.06, 0.06, 0, 0.14, 0), { color:dk }); rake.add([-0.3, -0.15, 0, 0.15, 0.3].map(x => box(K, 0.035, 0.15, 0.035, x, 0, 0)).flat(), { color:st });
    const hoe = K.model(); handle(hoe, 0.35); hoe.add(box(K, 0.42, 0.025, 0.24, 0, 0.0, 0.12), { color:st }); hoe.add(box(K, 0.05, 0.4, 0.05, 0, 0.0, 0.02), { color:dk });
    [[-0.9, spade], [-0.25, rake], [0.4, hoe]].forEach(([x, t]) => m.merge(t, { r:[-th, 0, 0], t:[x, 0, z0] }));
    const hx = 1.3, hz = 0.6;
    [0, 1, 2].forEach(i => m.add(K.torus(0.4, 0.075, 12, 5), { color:P.leaf, t:[hx, 0.07 + i * 0.13, hz] }));
    rod(m, K, [hx + 0.4, 0.07, hz], [hx + 0.45, 0.07, hz + 0.3], 0.07, 6, P.leaf);                         // kiengedett szakasz
    m.add(shift(bake(K, up(K, 0.06, 0.04, 0.22, 8), { r:[90, 0, 0] }), hx + 0.45, 0.1, hz + 0.3), { color:P.orange });   // szórófej
    return m;
  }

  // ================= TÉLI GUMIK =================
  // n (alap 4, 1–6) autógumi toronyban, matt sötét; a legfelső gumiban acél felni, középen tárcsa.
  function tyreStack(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), n = Math.max(1, Math.min(6, o.n || 4)), ty = mix(P.graphite, F().INK, 0.3), wall = mix(ty, P.stone, 0.22), st = steel(P), h = 0.38, top = 0.19 + (n - 1) * h;
    for(let i = 0; i < n; i++) m.add(K.torus(0.5, 0.2, 12, 5), { color:ty, r:[0, i * 22.5, 0], t:[0, 0.19 + i * h, 0] });                // semleges gumiszín, rétegenként elfordítva
    m.add(shift(K.torus(0.4, 0.035, 8, 4), 0, top + 0.158, 0), { color:wall });                                                          // az oldalfal pereme a legfelsőn
    m.add(shift(up(K, 0.36, 0.36, 0.05, 8), 0, top - 0.04, 0), { color:st });                                                            // felni
    m.add(shift(up(K, 0.2, 0.26, 0.03, 8), 0, top + 0.01, 0), { color:wall }); m.add(shift(up(K, 0.08, 0.08, 0.04, 8), 0, top + 0.04, 0), { color:dark(P) });   // domború közép + kerékagy
    m.add([0, 1, 2, 3, 4].flatMap(i => shift(up(K, 0.025, 0.025, 0.02, 5), Math.cos(i * 1.2566) * 0.15, top + 0.04, Math.sin(i * 1.2566) * 0.15)), { color:dark(P) });   // öt kerékcsavar
    return m;
  }

  Object.assign(FM, { workbench, pegboard, ladder, gardenTools, tyreStack });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

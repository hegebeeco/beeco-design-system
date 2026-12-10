// ============================================================
//  F PINCE – SZELEKTÍV SARK – négy kuka, elemgyűjtő, kartonköteg, vagy a túltömött vegyes kuka (F stílus, Méz és olíva). Az F_MODELS-be kerül.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom pincéje (docs/jatek-iranyelvek.md 4a.). Játéktárgy: az állapota a tárgyon látszik (7. pont); felirat, szám nincs; méz nincs rajta.
//  Builder: F_MODELS.sortingStation(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z (a kukák piktogramja a fedél tetején). Lépték: 1 egység ≈ 0,5 m.
//  A KÉT VÁLTOZAT TALPA KÖZEL AZONOS, kb. 5,2 × 1,2 egység (X −2,6 … +2,6, Z −0,6 … +0,6; mérve: rendezett Z ±0,51, rendetlen Z −0,58 … +0,62 – a játék a két doboz unióját veszi; az origó a talp közepe, a hátfal a z = −0,6 síkban); magasság: rendezett 1,6, rendetlen kb. 2,4 (nyitott fedél).
//  sortingStation opts: sorted (alap true: négy kuka egy sorban x = −2,125 / −1,175 / −0,225 / +0,725 (papír kék, műanyag+fém sárga, üveg zöld, vegyes szürke; a fedélen domború piktogram: lap, kör, háromszög, rombusz),
//    jobbra kis piros elemgyűjtő doboz (x +1,5) és kötegelt, összehajtott kartondoboz (x +2,225) · false: egy túltömött vegyes kuka balra (nyitott fedél, kilógó zsákok és karton), mellette a padlón vegyes zsákok, kilógó kartondoboz, szanaszét palackok).
//    Elemszám 20 / 14 (elem = egy alakzat). Szín 8 / 7.
//  Színek: a kukák a Szelektálj! színei (~/CLAUDE/beeco-szelektalj-otthon-f/web/js/jatek-adat.js GAME_DATA.bins: papir 0x3f7fd6, muafem 0xf5b301, uveg 0x1aa85a, komm 0x5a626b, elem 0xd23b3b); a többi a paletta (P.*).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-pince6.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, ico, bake } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), dark = P => mix(P.graphite, F().INK, 0.3), card = P => mix(P.stone, P.soil, 0.3);
  const box = (K, w, h, d, x, y, z) => shift(slab(K, w, h, d), x, y, z);                              // hasáb a (x, y alja, z) pontnál
  const blob = (K, r, sx, sy, sz, x, y, z) => shift(ico(K, r, 0).map(t => t.map(p => [p[0] * sx, p[1] * sy, p[2] * sz])), x, y, z);   // lapított gömb: előbb méretez, aztán tol
  const tilt = (K, tris, r, x, y, z) => shift(bake(K, tris, { r }), x, y, z);                         // előbb forgat a saját közepén, aztán tol
  const ring = (hw, hd, c, y, z) => [[hw - c, y, z + hd], [hw, y, z + hd - c], [hw, y, z - hd + c], [hw - c, y, z - hd], [-hw + c, y, z - hd], [-hw, y, z - hd + c], [-hw, y, z + hd - c], [-hw + c, y, z + hd]];   // letört sarkú téglalap egy magasságban
  const BIN = { paper:0x3F7FD6, plasticMetal:0xF5B301, glass:0x1AA85A, mixed:0x5A626B, battery:0xD23B3B };   // Szelektálj! GAME_DATA.bins

  // egy kuka: fölfelé szélesedő test + lapos fedél (a fedél a testtel azonos színű, a hézag árnyéka választja el); a közepe (x, z)
  const body = (K, w, d, h, x, z) => shift(K.hull([...ring(w * 0.4, d * 0.4, 0.07, 0.04, z), ...ring(w / 2 - 0.02, d / 2 - 0.02, 0.08, h, z)]), x, 0, 0);
  const lid = (K, w, d, h, x, z) => shift(K.hull([...ring(w / 2 + 0.01, d / 2 + 0.01, 0.08, h - 0.03, z), ...ring(w / 2 - 0.02, d / 2 - 0.03, 0.09, h + 0.09, z)]), x, 0, 0);

  function sortingStation(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), cream = P.cream, dk = dark(P), cb = card(P);
    if(o.sorted !== false){
      const H = 1.45, W = 0.92, D = 1.0, xs = [-2.125, -1.175, -0.225, 0.725], cols = [BIN.paper, BIN.plasticMetal, BIN.glass, BIN.mixed], top = H + 0.09;
      xs.forEach((x, i) => { m.add(body(K, W, D, H, x, 0), { color:cols[i] }); m.add(lid(K, W, D, H, x, 0), { color:cols[i] }); });
      m.add(box(K, 0.3, 0.03, 0.4, xs[0], top, 0.05), { color:cream });                                  // lap (papír)
      m.add(shift(up(K, 0.17, 0.17, 0.03, 8), xs[1], top, 0.05), { color:cream });                       // kör (műanyag + fém)
      m.add(tilt(K, up(K, 0.22, 0.22, 0.03, 3), [0, 90, 0], xs[2], top, 0.05), { color:cream });         // háromszög (üveg)
      m.add(tilt(K, slab(K, 0.28, 0.03, 0.28), [0, 45, 0], xs[3], top, 0.05), { color:cream });          // rombusz (vegyes)
      m.add(box(K, 0.6, 0.6, 0.5, 1.5, 0, -0.1), { color:BIN.battery });                                 // elemgyűjtő doboz
      m.add(box(K, 0.3, 0.02, 0.05, 1.5, 0.6, -0.1), { color:dk });                                      // bedobó rés
      m.add(tilt(K, up(K, 0.1, 0.1, 0.02, 8), [90, 0, 0], 1.5, 0.3, 0.15), { color:cream });             // elem-jel (kör az elején)
      [0, 1, 2].forEach(i => m.add(box(K, 0.8 - i * 0.03, 0.14, 0.8 - i * 0.04, 2.225, i * 0.15, -0.1 + (i % 2) * 0.02), { color:cb }));   // összehajtott kartonok
      m.add([-0.25, 0.1].map(zz => box(K, 0.82, 0.46, 0.04, 2.225, 0, zz - 0.05)).flat(), { color:dk });   // két kötöző pánt
      return m;
    }
    // ---- túltömött, rendetlen változat: ugyanaz a talp ----
    const bw = 1.1, bd = 1.0, bh = 1.65, bx = -2.05, lidM = K.model();
    m.add(body(K, bw, bd, bh, bx, 0), { color:BIN.mixed });
    lidM.add(shift(K.hull([...ring(bw / 2 + 0.01, bd / 2 + 0.01, 0.08, 0, 0), ...ring(bw / 2 - 0.02, bd / 2 - 0.03, 0.09, 0.12, 0)]), 0, 0, 0.5), { color:BIN.mixed });
    m.merge(lidM, { r:[-52, 0, 0], t:[bx, bh - 0.03, -0.5] });                                             // a fedél hátrabillent: nem csukódik
    m.add(blob(K, 0.42, 1.1, 0.9, 1, bx - 0.15, bh + 0.05, 0.05), { color:cream });                        // kitüremkedő zsákok
    m.add(blob(K, 0.34, 1, 0.9, 1, bx + 0.28, bh, 0.12), { color:P.red });
    m.add(tilt(K, slab(K, 0.36, 0.7, 0.34), [10, 24, -16], bx + 0.08, bh, -0.12), { color:cb });    // kilógó karton
    m.add([blob(K, 0.5, 1.2, 0.85, 0.9, -0.9, 0.4, 0.05), blob(K, 0.36, 1.2, 0.9, 1, -0.2, 0.3, -0.12)].flat(), { color:dk });   // a padlón: fekete zsákok
    m.add(blob(K, 0.42, 1.2, 0.85, 0.9, 0.5, 0.34, 0.12), { color:cream });                                // világos zsák
    m.add(blob(K, 0.34, 1.1, 0.9, 1, 1.0, 0.3, -0.18), { color:P.leaf });                                  // zöld zsák
    m.add(tilt(K, slab(K, 0.6, 0.5, 0.45), [0, -20, 12], 1.6, 0.08, -0.05), { color:cb });                 // kilógó kartondoboz
    m.add([[2.0, 0.44, 80], [2.3, 0.15, 10], [2.45, 0.46, -35], [1.8, 0.4, 60]].map(([x, z, a]) =>
      tilt(K, up(K, 0.07, 0.07, 0.36, 8), [90, a, 0], x, 0.07, z - 0.18)).flat(), { color:P.water });      // szanaszét palackok
    return m;
  }

  Object.assign(FM, { sortingStation });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

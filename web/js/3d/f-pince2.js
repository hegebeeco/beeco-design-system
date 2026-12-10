// ============================================================
//  F PINCE – MOSÓKONYHA – mosógép, szárítógép, szárítókötél, pult mosogatóval, mosószeres polc (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom pincéje (docs/jatek-iranyelvek.md 4a.). Játéktárgyak: az állapotuk a tárgyon látszik (7. pont), szám és felirat nincs; méz nincs rajtuk.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátuk −Z (a fal oldala). Lépték: 1 egység ≈ 0,5 m. A pince padlója középszürke: a gépek fehérek, a bútor világos fa.
//  washingMachine 1,2 × 1,2 × 1,6 (X × Z × Y) · tumbleDryer 1,2 × 1,2 × 1,6 · dryingRack 1,4 × 0,7 × 1,4 (line: 2,4 × 0,2 × 1,9) · laundryCounter 2 × 0,9 × 1,5 (a pult teteje y = 1,5; a csap fölötte y ≈ 1,9; a játékban face:'s' → ry = 180°)
//  · detergentShelf 1,4 × 0,4 × 0,75 (falra szerelt; ORIGÓ = a hátlap közepe vízszintesen, y = 0 a deszka teteje, z = 0 a fal síkja).
//  washingMachine opts: eco (zöld címke a kezelőn és a jobb oldalra akasztott szűrőzsák – x = +0,6 … +0,83; a „mosas” okos lépése) · shirt (egy műszálas póló a dobban: a „mikromuanyag_mosas” modell). Elemszám 12 (eco + shirt 21).
//  tumbleDryer opts: on (a dob izzik, benne ruhák forognak, narancs jelzőfény). Elemszám 16 (be 18). A hátsó kifúvó cső z = −0,6 … −0,85.
//  dryingRack opts: line (kötél két oszlop közt – a „kotel” modell; alapból összecsukható állvány). Mindkettőn ruhák: krém, zsálya, vízkék, piros. Elemszám 13 / 8.
//  laundryCounter opts: towel ('paper' = álló papírtörlő-tekercs tartón | 'cloth' = rúdra akasztott textilkendők; a „textil_kendo” két lépése; alapból nincs). Elemszám 10 (+ 4).
//  detergentShelf opts: mode ('many' = túladagolt nagy kanna, csöpögés, öblítő- és illatosító-flakonok | 'eco' = adagolópohár és két töltő üveg). Elemszám 11 / 8.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-pince2.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, ico, bake } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), dark = P => mix(P.graphite, F().INK, 0.3), steel = P => mix(P.graphite, P.cream, 0.82), white = P => mix(P.white, P.cream, 0.3), sage = P => mix(P.leaf, P.cream, 0.5);
  const disc = (K, r, h, x, y, z) => shift(bake(K, up(K, r, r, h, 8), { r:[90, 0, 0] }), x, y, z);   // elöl álló korong: a hátoldala z-nél, h vastag
  const box = (K, w, h, d, x, y, z) => shift(slab(K, w, h, d), x, y, z);                              // hasáb a (x, y alja, z) pontnál
  const blob = (K, r, d, sx, sy, sz, x, y, z) => shift(ico(K, r, d).map(t => t.map(p => [p[0] * sx, p[1] * sy, p[2] * sz])), x, y, z);   // lapított gömb: előbb méretez, aztán tol

  // mosó- és szárítógép közös teste: plint, test, kezelősáv, dob-ablak (kerek ajtógyűrű, üveg, sötét dob)
  function drumMachine(K, P, o, body){
    const m = K.model(), dk = dark(P), z = 0.6;
    m.add(box(K, 1.06, 0.07, 1.06, 0, 0, 0), { color:dk });
    m.add(shift(block(K, 1.2, 1.53, 1.2, 0.05), 0, 0.07, 0), { color:body });
    m.add(box(K, 1.0, 0.24, 0.02, 0, 1.28, z), { color:dk });
    m.add(disc(K, 0.42, 0.05, 0, 0.72, z), { color:dk });
    m.add(disc(K, 0.31, 0.02, 0, 0.72, z + 0.05), { color:o.hot ? mix(P.orange, P.soil, 0.45) : dk });   // dob (a ruhák ez előtt; az üveget csak a csillanás jelzi, hogy a ruha látszódjon)
    m.add(shift(bake(K, K.box(0.2, 0.03, 0.02), { r:[0, 0, -40] }), -0.17, 0.89, z + 0.09), { color:mix(P.water, P.cream, 0.6) });   // az üveg csillanása
    return m;
  }

  // ================= MOSÓGÉP =================
  // elöltöltős mosógép: fehér test, sötét kezelősáv gombbal, kijelzővel és szappantartó-fiókkal, kerek ablak (üveglap nincs: a dob sötét lapja és az üveg csillanása). eco: zöld címke (levél-rombusz) és a jobb oldalra akasztott krém szűrőzsák; shirt: világoskék póló a dobban.
  function washingMachine(K, o){
    o = o || {}; const P = pal(K, o), m = drumMachine(K, P, {}, white(P)), z = 0.6, dk = dark(P);
    m.add([disc(K, 0.07, 0.04, -0.32, 1.4, z + 0.01), box(K, 0.26, 0.1, 0.03, -0.3, 1.24, z + 0.01)].flat(), { color:mix(white(P), P.stone, 0.5) });   // gomb, fiók
    m.add(box(K, 0.2, 0.06, 0.02, 0.15, 1.34, z + 0.02), { color:o.eco ? P.leaf : mix(P.red, P.cream, 0.2) });                             // kijelző-sáv
    if(o.shirt){
      m.add(blob(K, 0.2, 0, 1.25, 1, 0.3, 0, 0.7, z + 0.07), { color:mix(P.water, P.cream, 0.25) });
      m.add([-1, 1].map(s => blob(K, 0.09, 0, 1, 0.7, 0.3, s * 0.25, 0.8, z + 0.07)).flat(), { color:mix(P.water, P.cream, 0.25) });
      m.add(blob(K, 0.1, 0, 1.3, 0.9, 0.3, -0.06, 0.58, z + 0.07), { color:mix(P.water, P.cream, 0.25) });
    }
    if(o.eco){
      m.add(box(K, 0.2, 0.14, 0.02, 0.36, 1.12, z), { color:P.leaf });
      m.add(shift(bake(K, K.box(0.07, 0.07, 0.01), { r:[0, 0, 45] }), 0.36, 1.19, z + 0.015), { color:white(P) });
      rod(m, K, [0.6, 1.4, 0.0], [0.67, 1.4, 0.0], 0.02, 6, dk);
      m.add(blob(K, 0.14, 1, 0.7, 1.5, 0.9, 0.71, 1.1, 0), { color:P.cream });
      rod(m, K, [0.71, 1.28, 0], [0.71, 1.4, 0], 0.012, 5, dk);
    }
    return m;
  }

  // ================= SZÁRÍTÓGÉP =================
  // kondenzációs szárítógép: krémfehér test, nagy programgomb, kondenzvíz-fiók (vízkék), szöszszűrő-rés a tetején, hátul kifúvó cső. on: izzó, narancs dob, benne forgó ruhák, narancs jelzőfény.
  function tumbleDryer(K, o){
    o = o || {}; const P = pal(K, o), on = !!o.on, m = drumMachine(K, P, { hot:on }, mix(white(P), P.stone, 0.3)), z = 0.6, dk = dark(P);
    m.add(disc(K, 0.1, 0.04, 0.3, 1.4, z + 0.01), { color:white(P) });
    m.add(box(K, 0.3, 0.1, 0.03, -0.3, 1.24, z + 0.01), { color:mix(P.water, P.cream, 0.3) });
    m.add(disc(K, 0.025, 0.03, -0.05, 1.35, z + 0.02), { color:on ? P.orange : dk });
    m.add(box(K, 0.4, 0.02, 0.1, 0, 1.6, 0.35), { color:dk });
    rod(m, K, [0.35, 1.2, -0.6], [0.35, 1.2, -0.85], 0.07, 8, mix(white(P), P.stone, 0.3));
    if(on){
      m.add([[-0.1, 0.62], [0.12, 0.78], [-0.02, 0.84]].map(([x, y]) => blob(K, 0.1, 0, 1.3, 1, 0.3, x, y, z + 0.07)).flat(), { color:P.cream });
      m.add(blob(K, 0.09, 0, 1.3, 1, 0.3, 0.14, 0.6, z + 0.07), { color:mix(P.water, P.cream, 0.3) });
    }
    return m;
  }

  // ================= SZÁRÍTÓÁLLVÁNY / KÖTÉL =================
  // összecsukható szárítóállvány (1,4 × 0,7 × 1,4): két A-lábpár, öt rúd (fönt egy, két-két oldalt lejjebb), rajta négy ruha. line: két oszlop és egy kifeszített kötél (2,4 × 0,2 × 1,9), rajta ugyanaz a négy ruha.
  function dryingRack(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), st = steel(P), cl = [P.cream, sage(P), mix(P.water, P.cream, 0.3), mix(P.red, P.cream, 0.45)];
    const hang = (y, xs, i0) => m.add(xs.map((x, i) => box(K, 0.4 + (i % 2) * 0.06, 0.55 - (i % 2) * 0.08, 0.06, x, y - 0.55, 0)).flat(), { color:cl[i0] });
    if(o.line){
      [-1.15, 1.15].forEach(x => m.add(up(K, 0.05, 0.07, 1.9, 6), { color:dark(P), t:[x, 0, 0] })); m.add([-1.15, 1.15].map(x => box(K, 0.4, 0.04, 0.2, x, 0, 0)).flat(), { color:dark(P) });
      rod(m, K, [-1.15, 1.8, 0], [1.15, 1.76, 0], 0.014, 5, P.cream);
      [[-0.75, 0], [-0.1, 1], [0.5, 2], [0.95, 3]].forEach(([x, i]) => m.add(box(K, 0.42, 0.6, 0.05, x, 1.2, 0), { color:cl[i] }));
      return m;
    }
    [-0.6, 0.6].forEach(x => { rod(m, K, [x, 0, 0.35], [x, 1.35, 0], 0.025, 6, st); rod(m, K, [x, 0, -0.35], [x, 1.35, 0], 0.025, 6, st); });
    [[0, 1.35], [0.14, 1.0], [-0.14, 1.0], [0.26, 0.66], [-0.26, 0.66]].forEach(([z, y]) => rod(m, K, [-0.66, y, z], [0.66, y, z], 0.018, 5, st));
    hang(1.35, [-0.25, 0.25], 0); hang(1.0, [-0.3, 0.2], 1); hang(0.66, [-0.35, 0.3], 2); m.add(box(K, 0.36, 0.5, 0.05, 0.05, 0.1, 0.0), { color:cl[3], t:[0, 0.5, 0.26] });
    return m;
  }

  // ================= PULT MOSOGATÓVAL =================
  // közműpult (2 × 0,9 × 1,5): világos fa test dupla ajtóval, krém lap, balra süllyesztett mosogató (acél fenék, lefolyó) és kihajló csap. towel: a jobb végén papírtekercs-tartó vagy textilkendő-rúd.
  function laundryCounter(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), wd = mix(P.wood, P.cream, 0.4), top = mix(P.stone, P.cream, 0.5), st = steel(P), dk = dark(P);
    m.add(box(K, 1.96, 0.08, 0.84, 0, 0, 0), { color:dk });
    m.add(box(K, 2, 1.28, 0.9, 0, 0.08, 0), { color:wd });
    m.add(box(K, 0.96, 1.12, 0.02, -0.5, 0.16, 0.45).concat(box(K, 0.96, 1.12, 0.02, 0.5, 0.16, 0.45)), { color:mix(wd, P.cream, 0.35) });
    m.add([-0.05, 0.05].map(x => box(K, 0.04, 0.24, 0.04, x, 0.9, 0.47)).flat(), { color:dk });
    m.add([[-1, -0.8, -0.45, 0.45], [-0.1, 1, -0.45, 0.45], [-0.8, -0.1, -0.45, -0.2], [-0.8, -0.1, 0.3, 0.45]].map(([a, b, c, d]) => box(K, b - a, 0.14, d - c, (a + b) / 2, 1.36, (c + d) / 2)).flat(), { color:top });
    m.add(box(K, 0.7, 0.03, 0.5, -0.45, 1.36, 0.05), { color:st });
    m.add(up(K, 0.05, 0.05, 0.02, 8), { color:dk, t:[-0.45, 1.39, 0.05] });
    rod(m, K, [-0.45, 1.5, -0.3], [-0.45, 1.85, -0.3], 0.04, 6, st); rod(m, K, [-0.45, 1.85, -0.3], [-0.45, 1.85, -0.08], 0.035, 6, st); rod(m, K, [-0.45, 1.85, -0.08], [-0.45, 1.72, -0.08], 0.035, 6, st);
    if(o.towel === 'paper'){
      m.add([up(K, 0.1, 0.1, 0.03, 8), up(K, 0.012, 0.012, 0.3, 6)].flat(), { color:dk, t:[0.65, 1.5, 0.1] });
      m.add(up(K, 0.1, 0.1, 0.2, 8), { color:P.white, t:[0.65, 1.53, 0.1] });
      m.add(shift(bake(K, K.box(0.17, 0.12, 0.004), { r:[40, 0, 0] }), 0.65, 1.62, 0.22), { color:P.white });
    } else if(o.towel === 'cloth'){
      m.add([-0.3, 0.3].map(x => box(K, 0.03, 0.3, 0.03, 0.65 + x, 1.5, -0.2)).flat(), { color:dk });
      rod(m, K, [0.32, 1.78, -0.2], [0.98, 1.78, -0.2], 0.02, 6, dk);
      m.add([box(K, 0.28, 0.5, 0.04, 0.5, 1.3, -0.18), box(K, 0.28, 0.46, 0.04, 0.84, 1.33, -0.18)].flat(), { color:sage(P) });
      m.add(box(K, 0.28, 0.04, 0.045, 0.5, 1.46, -0.18), { color:P.cream });
    }
    return m;
  }

  // ================= MOSÓSZERES POLC =================
  // falra szerelt fa polc két konzolon (1,4 × 0,4 × 0,75). many: túladagolt, nagy kék és narancs kanna, kicsöpögött folt, rózsaszín öblítő, illatosító-spray; eco: adagolópohár és két töltő üveg (krém por, zöld címkesáv).
  function detergentShelf(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), dk = dark(P), pink = mix(P.red, P.cream, 0.55), wd = mix(P.wood, P.cream, 0.3), glass = mix(P.water, P.cream, 0.7);
    m.add(box(K, 1.4, 0.05, 0.4, 0, -0.05, 0.2), { color:wd });
    m.add([-0.5, 0.5].map(x => box(K, 0.05, 0.2, 0.3, x, -0.25, 0.15)).flat(), { color:mix(wd, P.soil, 0.2) });
    const jug = (x, w, h, c, cap) => { m.add(block(K, w, h, 0.22, 0.04), { color:c, t:[x, 0, 0.2] }); m.add(up(K, 0.05, 0.05, 0.06, 8), { color:cap, t:[x - w * 0.2, h, 0.2] }); };
    if(o.mode === 'eco'){
      m.add(up(K, 0.1, 0.09, 0.3, 8), { color:glass, t:[-0.3, 0, 0.2] }); m.add(up(K, 0.095, 0.095, 0.18, 8), { color:P.cream, t:[-0.3, 0, 0.2] });
      m.add(up(K, 0.1, 0.09, 0.26, 8), { color:glass, t:[0.0, 0, 0.2] }); m.add(up(K, 0.095, 0.095, 0.2, 8), { color:P.cream, t:[0, 0, 0.2] });
      m.add([-0.3, 0].map(x => up(K, 0.1, 0.1, 0.05, 8)).map((t, i) => shift(t, i * 0.3 - 0.3, 0.3 - i * 0.04, 0.2)).flat(), { color:P.leaf });
      m.add(up(K, 0.07, 0.06, 0.1, 8), { color:P.white, t:[0.4, 0, 0.2] });
      return m;
    }
    jug(-0.35, 0.42, 0.62, mix(P.water, P.graphite, 0.1), P.cream); jug(0.08, 0.36, 0.5, P.orange, P.cream);
    m.add(up(K, 0.08, 0.09, 0.34, 8), { color:pink, t:[0.42, 0, 0.2] }); m.add(up(K, 0.05, 0.05, 0.06, 8), { color:P.cream, t:[0.42, 0.34, 0.2] });
    m.add(up(K, 0.06, 0.06, 0.3, 8), { color:P.cream, t:[0.6, 0, 0.2] }); m.add(up(K, 0.04, 0.05, 0.08, 8), { color:P.red, t:[0.6, 0.3, 0.2] });
    m.add(up(K, 0.16, 0.16, 0.012, 8), { color:mix(P.water, P.cream, 0.1), s:[1.3, 1, 0.9], t:[-0.28, 0, 0.27] });
    return m;
  }

  Object.assign(FM, { washingMachine, tumbleDryer, dryingRack, laundryCounter, detergentShelf });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================
//  F PINCE – KAZÁNHÁZ – gázkazán, melegvíz-tároló, gázóra, CO-érzékelő (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom pincéje (docs/jatek-iranyelvek.md 4a.). Játéktárgyak: az állapotuk a tárgyon látszik (7. pont), szám és felirat nincs; méz nincs rajtuk.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, az eleje +Z. Lépték: 1 egység ≈ 0,5 m. A pince padlója középszürke beton: a tárgyak világos (krém, fehér) vagy sötét (grafit) tónust kapnak.
//  Falra szerelt tárgyaknál (gasBoiler, gasMeter, coDetector) az ORIGÓ a hátlap közepe (z = 0 a fal síkja, y = 0 a test közepe, mint a nappali termosztátjánál; a játékban a pos a tárgy közepe).
//  gasBoiler 0,8 × 0,45 × 1,2 (X × Z × Y; a haz.json: w 0,45 × d 0,8, a falra fordítva) · hotWaterTank ø 0,7 × 1,4 (talp y = 0) · gasMeter 0,8 × 0,4 × 0,7 · coDetector 0,22 × 0,08 × 0,22.
//  gasBoiler opts: condensing (alap false: régi, légköri kazán – sárgás test, huzatmegszakító kürtő; true: sima fehér kondenzációs, kijelző, koaxiális füstcső, kondenzvíz-tömlő) · doorOpen (a tűzajtó kinyitva: izzó belső) · trash (szemét a kazán alatt a padlón: karton, palack, zacskó, konzerv; opts.mount = a test közepének magassága a padló fölött, alap 1,6 → a szemét y = −mount) · Elemszám 12 (régi 18, ajtó + szemét 24).
//  hotWaterTank opts: insulated (vastag, krém szigetelő köpeny zöld sávval; alapból csupasz, fényes tartály) · solar (napkollektoros kör: szivattyúcsoport és két cső fölfelé, tágulási edény; a „melegviz_mod” okos lépése). Elemszám 8 (szigetelt + solar 15).
//  gasMeter opts: smart (okos mérő: fekete kijelző, zöld jelzőfény, antenna). Elemszám 12, okosan 17.
//  coDetector opts: present (alap true: kupolás ház zöld ledvel, résekkel; false: csak az üres tartólap két csavarral – az „érzékelő hiánya”). Elemszám 9 / 5.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-pince.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod, ico, bake } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), dark = P => mix(P.graphite, F().INK, 0.3), steel = P => mix(P.graphite, P.cream, 0.82), white = P => mix(P.white, P.cream, 0.3);
  const blob = (K, r, d, sx, sy, sz, x, y, z) => shift(ico(K, r, d).map(t => t.map(p => [p[0] * sx, p[1] * sy, p[2] * sz])), x, y, z);   // lapított gömb: előbb méretez, aztán tol
  const disc = (K, r, h, x, y, z) => shift(bake(K, up(K, r, r, h, 8), { r:[90, 0, 0] }), x, y, z);   // elöl álló korong: a hátoldala z-nél, h vastag

  // ================= GÁZKAZÁN =================
  // fali kazán (0,8 × 0,45 × 1,2, origó = a hátlap közepe). Régi: sárgás doboz, huzatmegszakító és kürtő fölül, nyomásmérő, két gomb, alsó tűzajtó. Új: fehér lapos test, sötét kijelző, rövid koaxiális füstcső, kondenzvíz-tömlő.
  function gasBoiler(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), eco = !!o.condensing, st = steel(P), dk = dark(P);
    const W = eco ? 0.72 : 0.8, H = eco ? 0.78 : 0.66, D = eco ? 0.34 : 0.4, y0 = -0.42, bc = eco ? white(P) : mix(P.cream, P.wood, 0.25);
    m.add(shift(block(K, W, H, D, 0.04), 0, y0, D / 2), { color:bc });
    m.add(shift(slab(K, W - 0.1, 0.03, D - 0.06), 0, y0 + H, D / 2), { color:dk });                            // fedlap
    if(!eco){
      m.add(shift(up(K, 0.22, 0.3, 0.14, 8), 0, y0 + H + 0.03, 0.22), { color:st });                          // huzatmegszakító
      m.add(shift(up(K, 0.07, 0.07, 0.16, 8), 0, y0 + H + 0.17, 0.22), { color:st });                         // kürtő
      m.add([disc(K, 0.1, 0.03, -0.2, 0.1, D), disc(K, 0.04, 0.05, 0.05, 0.1, D), disc(K, 0.04, 0.05, 0.2, 0.1, D)].flat(), { color:dk });   // mérő, két gomb
      m.add(disc(K, 0.075, 0.035, -0.2, 0.1, D), { color:P.white });
      const door = K.model(); door.add(shift(block(K, 0.5, 0.3, 0.03, 0.01), 0.25, 0, 0), { color:bc }); door.add(shift(slab(K, 0.04, 0.1, 0.05), 0.42, 0.1, 0.02), { color:dk });
      if(o.doorOpen){ m.add(shift(slab(K, 0.5, 0.3, 0.02), 0, y0 + 0.05, D), { color:dk }); m.add(shift(slab(K, 0.4, 0.1, 0.02), 0, y0 + 0.1, D + 0.015), { color:P.orange });   // izzó tűztér
        m.merge(door, { r:[0, -75, 0], t:[-0.25, y0 + 0.05, D + 0.02] }); }
      else m.merge(door, { t:[-0.25, y0 + 0.05, D + 0.02] });
    } else {
      m.add(shift(slab(K, 0.5, 0.26, 0.02), 0, y0 + 0.3, D), { color:dk });                                    // kijelző
      m.add(disc(K, 0.025, 0.03, 0.12, y0 + 0.4, D + 0.02), { color:P.leaf });
      m.add(shift(up(K, 0.06, 0.06, 0.1, 8), 0.14, y0 + H, 0.17), { color:st }); m.add(shift(up(K, 0.04, 0.04, 0.1, 8), 0.14, y0 + H + 0.1, 0.17), { color:bc });   // koaxiális füstcső
      rod(m, K, [-0.28, y0, D - 0.06], [-0.28, y0 - 0.16, D - 0.06], 0.022, 6, P.water);                      // kondenzvíz-tömlő
    }
    [-0.24, -0.08, 0.08, 0.24].forEach((x, i) => rod(m, K, [x, y0, 0.12], [x, y0 - 0.17, 0.12], 0.026, 6, [P.orange, P.water, P.red, P.water][i]));   // gáz-, hideg-, meleg-, visszatérő cső
    if(o.trash){                                                                                              // szemét a kazán alatt a padlón
      const f = -(o.mount == null ? 1.6 : o.mount), zt = D + 0.35, card = mix(P.stone, P.soil, 0.3);
      m.add([shift(block(K, 0.42, 0.18, 0.36, 0.02), -0.15, f, zt), shift(slab(K, 0.2, 0.02, 0.34), -0.35, f + 0.17, zt)].flat(), { color:card });
      m.add(shift(bake(K, up(K, 0.06, 0.06, 0.22, 8), { r:[0, 0, 82] }), 0.2, f + 0.06, zt + 0.1), { color:P.water });
      m.add(blob(K, 0.12, 0, 1.2, 0.8, 1, 0.34, f + 0.1, zt - 0.1), { color:P.red });
    }
    return m;
  }

  // ================= MELEGVÍZ-TÁROLÓ =================
  // álló tartály (ø 0,7 × 1,4, talp y = 0): lábgyűrű, henger, domború fedél, két cső fönt, hőmérő. insulated: vastag krém köpeny + zöld sáv. solar: szivattyúcsoport az oldalán, két cső (kék, narancs) fölfelé, tágulási edény.
  function hotWaterTank(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), ins = !!o.insulated, r = ins ? 0.38 : 0.31, st = steel(P), body = ins ? mix(P.cream, P.white, 0.4) : st;
    m.add(up(K, 0.26, 0.28, 0.1, 8), { color:dark(P) });
    m.add(up(K, r, r, 1.12, 8), { color:body, t:[0, 0.1, 0] });
    m.add(up(K, r * 0.8, r, 0.12, 8), { color:body, t:[0, 1.22, 0] });
    m.add(up(K, r + 0.012, r + 0.012, ins ? 0.1 : 0.04, 8), { color:ins ? P.leaf : dark(P), t:[0, ins ? 0.55 : 0.3, 0] });
    rod(m, K, [-0.12, 1.32, 0], [-0.12, 1.5, 0], 0.035, 6, P.red); rod(m, K, [0.12, 1.32, 0], [0.12, 1.5, 0], 0.035, 6, P.water);
    m.add(disc(K, 0.04, 0.04, 0, 0.9, r - 0.01), { color:body });
    if(o.solar){
      m.add(shift(block(K, 0.22, 0.34, 0.2, 0.03), 0.62, 0.3, 0), { color:body }); m.add(disc(K, 0.05, 0.03, 0.62, 0.52, 0.1), { color:P.orange });
      rod(m, K, [0.55, 0.64, 0], [0.55, 1.6, 0], 0.028, 6, P.water); rod(m, K, [0.69, 0.64, 0], [0.69, 1.6, 0], 0.028, 6, P.orange);
      m.add(up(K, 0.1, 0.1, 0.26, 8), { color:P.red, t:[-0.52, 0, 0] }); rod(m, K, [-0.52, 0.26, 0], [-0.3, 0.7, 0], 0.025, 6, dark(P));
    }
    return m;
  }

  // ================= GÁZÓRA =================
  // fali gázóra (0,8 × 0,4 × 0,7, origó = a hátlap közepe): két cső fönt könyökkel, dobozos mérőtest, kerek számlálóablak (sötét sáv, szám nélkül), szelep. smart: fekete kijelzős modul zöld jelzőfénnyel és antennával a test előtt.
  function gasMeter(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), st = steel(P), dk = dark(P), bd = mix(P.stone, P.cream, 0.4);
    m.add(shift(block(K, 0.5, 0.42, 0.3, 0.05), 0, -0.35, 0.15), { color:bd });
    m.add(shift(slab(K, 0.5, 0.04, 0.3), 0, 0.07, 0.15), { color:st });
    [-0.17, 0.17].forEach(x => { rod(m, K, [x, 0.09, 0.15], [x, 0.3, 0.15], 0.035, 6, st); });
    rod(m, K, [-0.17, 0.3, 0.15], [-0.34, 0.3, 0.15], 0.035, 6, st); rod(m, K, [0.17, 0.3, 0.15], [0.34, 0.3, 0.15], 0.035, 6, st); rod(m, K, [0.34, 0.3, 0.15], [0.34, -0.35, 0.15], 0.035, 6, st);
    m.add(disc(K, 0.15, 0.03, 0, -0.14, 0.3), { color:P.white });
    m.add(shift(slab(K, 0.2, 0.07, 0.02), 0, -0.175, 0.33), { color:dk });
    m.add(disc(K, 0.05, 0.05, -0.34, -0.2, 0.15), { color:P.orange });
    if(o.smart){
      m.add(shift(block(K, 0.34, 0.2, 0.06, 0.015), 0, -0.34, 0.33), { color:dk });
      m.add(shift(slab(K, 0.24, 0.07, 0.01), 0, -0.3, 0.395), { color:P.white });
      m.add(disc(K, 0.022, 0.02, 0.12, -0.4, 0.395), { color:P.leaf });
      rod(m, K, [0.14, -0.24, 0.33], [0.14, -0.06, 0.33], 0.014, 5, dk);
    }
    return m;
  }

  // ================= CO-ÉRZÉKELŐ =================
  // fali szén-monoxid-érzékelő (0,22 × 0,08 × 0,22, origó = a hátlap közepe). present: fehér kupolás ház, rés-sorok, zöld led, tesztgomb. present:false: csak a tartólap két csavarral (üres tartó).
  function coDetector(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), plate = mix(P.stone, P.graphite, 0.35);
    m.add(disc(K, 0.11, 0.015, 0, 0, 0), { color:plate });
    m.add([-0.05, 0.05].map(x => disc(K, 0.014, 0.025, x, 0, 0.012)).flat(), { color:dark(P) });
    if(o.present === false) return m;
    m.add(shift(up(K, 0.1, 0.11, 0.06, 8), 0, 0, 0), { color:white(P), r:[90, 0, 0], t:[0, 0, 0.015] });
    m.add([-0.04, 0, 0.04].map(y => shift(slab(K, 0.12, 0.012, 0.01), 0, y - 0.006, 0.076)).flat(), { color:dark(P) });
    m.add(disc(K, 0.014, 0.01, 0.06, 0.07, 0.076), { color:P.leaf });
    return m;
  }

  Object.assign(FM, { gasBoiler, hotWaterTank, gasMeter, coDetector });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

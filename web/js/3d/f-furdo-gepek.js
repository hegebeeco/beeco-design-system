// ============================================================
//  F FÜRDŐ – JÁTÉKTÁRGYAK – nedves törlőkendős doboz (szemetessel), penészfolt (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom fürdője (docs/jatek-iranyelvek.md 4a.). Játéktárgyak: az állapotuk a tárgyon látszik (7. pont), szám és felirat nincs. Méz nincs rajtuk.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: 1 egység ≈ 0,5 m.
//  wipesBox 0,36 × 0,21 × 0,24 (talp y = 0): lapos doboz fedéllel, a résből kilógó kendővel. opts.bin: mellette (x = +0,4) kis nyitott szemetes, benne egy gombóc kendő (az „ingyenes” lépés: a kendő a szemetesbe megy; a doboz x = 0-nál marad).
//    Elemszám: doboz 5, szemetessel 9.
//  mouldSpot 0,9 × 0,8 × 0,04 (X × Y × Z; origó = a hátlap közepe, z = 0 a fal síkja, az eleje +Z; a falra, a csempére tapad): világos udvar, sötét zöldesszürke mag és szétszórt pettyek. Elemszám 3.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-furdo-gepek.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, ico } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), steel = P => mix(P.graphite, P.cream, 0.4), dark = P => mix(P.graphite, F().INK, 0.3);
  const flat = (K, r, d, sx, sy, x, y) => shift(ico(K, r, d).map(t => t.map(p => [p[0] * sx, p[1] * sy, p[2] * 0.06])), x, y, 0);   // lapos folt: a fal síkjából alig áll ki

  // ================= NEDVES TÖRLŐKENDŐS DOBOZ =================
  // doboz (0,36 × 0,16 × 0,24) halvány vízkék testtel, krém fedéllel, elöl zsálya címkesávval, a fedél résén kilógó kendő. opts.bin: mellette szürke nyitott szemetes sötét belsővel és egy kendőgombóccal.
  function wipesBox(K, o){
    o = o || {}; const P = pal(K, o), m = K.model();
    m.add(block(K, 0.36, 0.16, 0.24, 0.03), { color:mix(P.water, P.cream, 0.45) });
    m.add(block(K, 0.36, 0.05, 0.24, 0.02), { color:P.cream, t:[0, 0.16, 0] });
    m.add(slab(K, 0.22, 0.07, 0.012), { color:mix(P.leaf, P.cream, 0.4), t:[0, 0.04, 0.122] });
    m.add(block(K, 0.14, 0.1, 0.02, 0.008), { color:P.white, r:[0, 0, 12], t:[0.02, 0.2, 0] });
    m.add(block(K, 0.1, 0.07, 0.02, 0.008), { color:mix(P.white, P.cream, 0.5), r:[0, 0, -18], t:[-0.06, 0.2, 0.03] });
    if(o.bin){
      m.add(up(K, 0.1, 0.075, 0.22, 8), { color:steel(P), t:[0.4, 0, 0] });
      m.add(up(K, 0.108, 0.108, 0.025, 8), { color:mix(steel(P), P.cream, 0.3), t:[0.4, 0.22, 0] });
      m.add(up(K, 0.088, 0.088, 0.006, 8), { color:dark(P), t:[0.4, 0.24, 0] });
      m.add(shift(ico(K, 0.06, 0), 0.4, 0.25, 0), { color:P.white, s:[1, 0.7, 1] });
    }
    return m;
  }

  // ================= PENÉSZFOLT =================
  // lapos fali penészfolt (0,9 × 0,8 × 0,04): három világosabb zöldesszürke udvar-folt, négy sötét mag és öt kis pötty; a fal síkjából legfeljebb 0,04-gyel áll ki.
  function mouldSpot(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), core = mix(P.forest, P.graphite, 0.5), halo = mix(core, P.cream, 0.4);
    m.add([flat(K, 0.3, 1, 1.4, 1.1, 0, 0), flat(K, 0.2, 1, 1.3, 1, -0.3, 0.15), flat(K, 0.2, 1, 1.2, 1, 0.3, -0.17)].flat(), { color:halo });
    m.add([flat(K, 0.2, 1, 1.4, 0.95, 0, 0), flat(K, 0.12, 1, 1.2, 1, -0.3, 0.14), flat(K, 0.12, 1, 1.1, 1, 0.3, -0.16), flat(K, 0.07, 0, 1, 1, 0.08, 0.26)].flat(), { color:core });
    m.add([[-0.42, -0.1, 0.045], [0.38, 0.2, 0.04], [-0.12, -0.32, 0.05], [0.12, 0.36, 0.035], [-0.4, 0.3, 0.035]].map(([x, y, r]) => flat(K, r, 0, 1, 1, x, y)).flat(), { color:core });
    return m;
  }

  Object.assign(FM, { wipesBox, mouldSpot });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

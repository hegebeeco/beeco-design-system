// ============================================================
//  F KONYHA – APRÓSÁGOK – fűszernövény, vágódeszka, konyharuha, gőzpamacs (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom konyhájának kis tárgyai (docs/jatek-iranyelvek.md 4a.). Tompított színek, méz nincs rajta; törtfehér a tiszta fehér helyett.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: 1 egység ≈ 0,5 m.
//  herbPot({kind:'basil'|'rosemary'}): cserép + növény (+ rozmaringnál szárak); kb. 0,24 széles, 0,34 magas – az ablakpárkányra. Elemszám 2 (bazsalikom) / 3 (rozmaring).
//  cuttingBoard(): fa deszka 0,6 × 0,4, rajta paradicsom és répadarab; a talpa y = 0 a pult lapján. Elemszám 3.
//  teaTowel({stripe:'water'|'red'}): lelógó konyharuha csíkkal; a FELSŐ éle y = 0,3-nál van (ide kerül a sütő fogantyúja / az akasztó), lefelé lóg, a talp y = 0. Elemszám 3.
//  steamPuff({t}): lágy gőzpamacs a lábas fölé: három lekerekített, 8 oldalú korong, fölfelé csökkenő méretben. t (0..1) = az emelkedés fázisa: magasság és méret (t = 0 a lábasnál kicsi, t = 1 magasan nagy). A szín törtfehér; az áttetszőséget a játék adja. Elemszám 3.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-konyha-apro.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, ico, block } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0), mix = (a, b, k) => F().mix(a, b, k), off = P => mix(P.white, P.cream, 0.6), wood = P => mix(mix(P.wood, P.stone, 0.7), P.cream, 0.15);

  // ================= FŰSZERNÖVÉNY CSERÉPBEN =================
  // opts.kind: 'basil' (alapból; három lombtömb, zsálya tónus) · 'rosemary' (három ferde, fás szár és két kisebb zsályás bokor).
  function herbPot(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), sage = mix(P.leaf, P.cream, 0.3), sageLt = mix(P.leaf, P.cream, 0.55), leaf = FM.shape.leaf;
    FM.shape.plantPot(m, K, { r:0.12, h:0.15, color:mix(P.orange, P.cream, 0.55), soil:P.soil });                                       // peremes cserép alátéttel, földdel
    if(o.kind === 'rosemary'){
      m.add([[-0.05, 8, -14], [0.04, -6, 10], [0, 0, 0]].flatMap(([x, rx, rz], i) => shift(up(K, 0.012, 0.025, 0.2 + i * 0.03, 6), 0, 0, 0).map(t => t.map(p => rot(p, rx, rz, x)))), { color:wood(P), t:[0, 0.15, 0] });
      m.add([[-0.06, 0.28, 0.0, 0.05], [0.05, 0.31, 0.02, 0.05], [0, 0.35, -0.01, 0.045]].flatMap(([x, y, z, r]) => shift(ico(K, r, 0), x, y - 0.15, z)), { color:sage, t:[0, 0.15, 0] });
    } else {                                                                                                                             // bazsalikom: három levélörv a száron, fölfelé egyre kisebb és meredekebb
      m.add(up(K, 0.01, 0.013, 0.098, 4), { color:sage, t:[0, 0.152, 0] });
      for(const [y, n, L, W, pitch, a0, c] of [[0.165, 4, 0.105, 0.075, 22, 0, sage], [0.205, 4, 0.095, 0.07, 42, 45, sageLt], [0.245, 2, 0.08, 0.06, 66, 20, sageLt]])
        for(let i = 0; i < n; i++) m.add(leaf(K, L, W, { droop:L * 0.12 }), { color:c, r:[-pitch, a0 + i * 360 / n, 0], t:[0, y, 0] });
    }
    return m;
  }
  const rot = (p, rx, rz, x) => { const a = rz * Math.PI / 180, b = rx * Math.PI / 180; let [px, py, pz] = p; [px, py] = [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]; [py, pz] = [py * Math.cos(b) - pz * Math.sin(b), py * Math.sin(b) + pz * Math.cos(b)]; return [px + x, py, pz]; };

  // ================= VÁGÓDESZKA =================
  function cuttingBoard(K, o){
    o = o || {}; const P = pal(K, o), m = K.model();
    m.add(block(K, 0.6, 0.04, 0.4, 0.01), { color:mix(P.wood, P.cream, 0.55) });                                                       // deszka
    m.add(ico(K, 0.065, 1), { color:mix(P.red, P.cream, 0.25), s:[1, 0.85, 1], t:[-0.12, 0.1, 0.02] });                                // paradicsom
    m.add(up(K, 0.012, 0.035, 0.22, 6), { color:mix(P.orange, P.cream, 0.3), r:[0, 28, 90], t:[0.14, 0.075, 0.06] });                   // répa
    return m;
  }

  // ================= KONYHARUHA =================
  function teaTowel(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), stripe = o.stripe === 'red' ? mix(P.red, P.cream, 0.3) : mix(P.water, P.cream, 0.1);
    m.add(slab(K, 0.34, 0.3, 0.014), { color:off(P), t:[0, 0, 0.026] });                                                                // lelógó rész
    m.add(slab(K, 0.34, 0.03, 0.014), { color:stripe, t:[0, 0.07, 0.027] }); m.add(slab(K, 0.34, 0.03, 0.014), { color:stripe, t:[0, 0.13, 0.027] });   // csíkok
    return m;
  }

  // ================= GŐZPAMACS =================
  // három lencse-korong (lathe, 8 oldal), alulról fölfelé kisebb; t: 0..1.
  function steamPuff(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), t = Math.max(0, Math.min(1, o.t == null ? 0.5 : o.t)), k = 0.55 + 0.9 * t, c = off(P);
    [[0.1, 0.045, 0, 0], [0.075, 0.04, 0.09, 0.03], [0.05, 0.035, 0.17, -0.02]].forEach(([r, h, y, x]) => { r *= k; h *= k;
      m.add(K.lathe([[0, 0], [r * 0.7, 0], [r, h * 0.5], [r * 0.7, h], [0, h]], 8), { color:c, t:[x * k, y * k + t * 0.35, 0] }); });
    return m;
  }

  Object.assign(FM, { herbPot, cuttingBoard, teaTowel, steamPuff });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

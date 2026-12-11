// ============================================================
//  F KONYHA – BÚTOR ÉS DÍSZLET – pult, felsőszekrény, csempefal, asztal, szék, radiátor, külső redőny (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom konyha mintaszelete (docs/jatek-iranyelvek.md 4a.). A szoba két rétegéből ez a DÍSZLET: nyugodt alapszínek (zsálya, fa, kő, krém – krém felé keverve),
//  nagy sima lapok, méz nincs; kivétel a radiátor (játéktárgy, az állapota a tárgyon látszik: opts.on).
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z. Lépték: 1 egység ≈ 0,5 m. A „fal” a −Z oldalon van.
//  Méretek (a játék szerint, egység): pult 2,0 × 1,0 × 1,5 (opts.w), felsőszekrény 2,0 × 0,6 × 0,9 (opts.w; az origó az alja), csempefal 2,1 × 1,2 (opts.w, opts.h; vékony, a fal előtt),
//  asztal 2,6 × 1,6 × 1,15, szék 0,56 × 0,56 × 1,4 (az eleje +Z, a háttámla −Z), radiátor 1,4 × 0,22 × 0,9 (a játékban a hosszanti oldala Z mentén áll: forgasd), redőny 1,6 × 1,8 (opts.w, opts.h; a doboz fönt).
//  Hosszú fal: a csempefalat és a pultot kb. 2 egység széles modulokban rakd egymás mellé (docs/jatek-iranyelvek.md 4a.), így minden darab a keretben marad.
//  A játék asztala és széke barna (#9c7a4e); itt a fa tónus a palettából jön, opts.color-ral átírható.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-konyha-butor.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, block, rod } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k), offWhite = P => mix(P.white, P.cream, 0.6);
  const sage = P => mix(P.leaf, P.cream, 0.62), wood = P => mix(mix(P.wood, P.stone, 0.7), P.cream, 0.15), soft = P => mix(P.graphite, P.cream, 0.25), cl = v => Math.max(0, Math.min(1, +v || 0));

  // ================= PULT ÉS FELSŐSZEKRÉNY =================
  // alsó szekrénymodul (2,0 × 1,0 × 1,5): lábazat, test, fa lap kis túlnyúlással, modulonként ajtó + fiókelőlap + fogantyú. opts.w: szélesség (0,9-esével több modul), opts.color: a front színe (alapból zsálya).
  // Elemszám w = 2-nél 9 (lábazat, test, lap, 2 × ajtó, fiók, fogantyú).
  function counter(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || sage(P), body = mix(c, F().INK, 0.1), m = K.model(), w = o.w || 2, d = 1.0, h = 1.5, n = Math.max(1, Math.round(w / 0.9)), cw = (w - 0.04) / n, fz = d / 2 - 0.06;
    m.add(slab(K, w - 0.04, 0.14, d - 0.12), { color:soft(P), t:[0, 0, -0.04] }); m.add(slab(K, w - 0.02, h - 0.24, d - 0.06), { color:body, t:[0, 0.14, -0.03] });
    m.add(block(K, w, 0.1, d + 0.06, 0.015), { color:wood(P), t:[0, h - 0.1, 0] });
    for(let i = 0; i < n; i++){ const x = -w / 2 + 0.02 + cw * (i + 0.5);
      m.add(block(K, cw - 0.03, 0.78, 0.05, 0.01), { color:c, t:[x, 0.16, fz + 0.025] }); m.add(block(K, cw - 0.03, 0.36, 0.05, 0.01), { color:c, t:[x, 0.98, fz + 0.025] });
      m.add(slab(K, 0.04, 0.22, 0.04), { color:soft(P), t:[x + (i % 2 ? -1 : 1) * (cw / 2 - 0.12), 0.64, fz + 0.07] }); }
    return m;
  }
  // felsőszekrény (2,0 × 0,6 × 0,9): test, modulonként ajtó és fogantyú. Az origó az alja (a játékban y = 2,9-re kerül). Elemszám w = 2-nél 5.
  // o.parts (csak a rig használja, f-mozgo.js): { body, doors:[{ model, pivot, side }], pivots } – a test belseje üres (a rig tölti), az ajtók külön, a zsanérjukhoz mérve (side: -1 bal, 1 jobb zsanér).
  function wallCabinet(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || sage(P), m = K.model(), w = o.w || 2, d = 0.6, h = 0.9, n = Math.max(1, Math.round(w / 0.9)), cw = (w - 0.04) / n, doors = [];
    if(!o.parts) m.add(block(K, w, h, d - 0.05, 0.02), { color:mix(c, F().INK, 0.1), t:[0, 0, -0.025] });
    for(let i = 0; i < n; i++){ const x = -w / 2 + 0.02 + cw * (i + 0.5);
      if(o.parts){ const side = i % 2 ? 1 : -1, pv = [x + side * (cw - 0.03) / 2, 0.03, d / 2 - 0.05], dd = K.model();     // páros: bal zsanér, páratlan: jobb
        dd.add(block(K, cw - 0.03, h - 0.06, 0.05, 0.01), { color:c, t:[x - pv[0], 0, 0.025] }); dd.add(slab(K, 0.04, 0.2, 0.04), { color:soft(P), t:[x + (i % 2 ? -1 : 1) * (cw / 2 - 0.1) - pv[0], 0.1 - pv[1], d / 2 + 0.03 - pv[2]] });
        doors.push({ model:dd, pivot:pv, side }); continue; }
      m.add(block(K, cw - 0.03, h - 0.06, 0.05, 0.01), { color:c, t:[x, 0.03, d / 2 - 0.05 + 0.025] }); m.add(slab(K, 0.04, 0.2, 0.04), { color:soft(P), t:[x + (i % 2 ? -1 : 1) * (cw / 2 - 0.1), 0.1, d / 2 + 0.03] }); }
    if(o.parts) return { body:m, doors, pivots:{ doors:doors.map(q => q.pivot) }, color:c, n, cw, w };
    return m;
  }

  // ================= CSEMPEFAL =================
  // csempe a pult fölött: valódi, letört élű lapok sorokban, két közeli tónusban, közöttük fuga (a hátlap a fuga színe). Az anyagot a forma adja, nincs ráfestett minta. opts.w, opts.h (alapból 2,1 × 1,2);
  // egy csempe 0,42 × 0,3 egység. Elemszám: w = 2,1, h = 1,2-nél 1 + 5 × 4 = 21.
  function backsplash(K, o){
    o = o || {}; const P = pal(K, o), S = F(), m = K.model(), w = o.w || 2.1, h = o.h || 1.2, cols = Math.max(2, Math.round(w / 0.42)), rows = Math.max(1, Math.round(h / 0.3)), tw = w / cols, th = h / rows;
    const A = color(P, o.color, null) || mix(P.leaf, P.cream, 0.8), B = mix(A, P.leaf, 0.1);
    m.add(slab(K, w, h, 0.03), { color:mix(P.stone, S.INK, 0.2), t:[0, 0, -0.03] });
    for(let r = 0; r < rows; r++) for(let i = 0; i < cols; i++) m.add(block(K, tw - 0.03, th - 0.03, 0.04, 0.012), { color:(r * 2 + i * 3) % 5 < 2 ? B : A, t:[-w / 2 + tw * (i + 0.5), th * r + 0.015, -0.005] });
    return m;
  }

  // ================= ASZTAL ÉS SZÉK =================
  // étkezőasztal (2,6 × 1,6 × 1,15): letört élű lap, négy láb, két pánt. opts.color: a fa színe. Elemszám: 7.
  function table(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || wood(P), m = K.model(), w = 2.6, d = 1.6, h = 1.15, leg = mix(c, P.soil, 0.25);
    m.add(block(K, w, 0.1, d, 0.02), { color:c, t:[0, h - 0.1, 0] });
    for(const x of [-1, 1]) for(const z of [-1, 1]) m.add(block(K, 0.14, h - 0.1, 0.14, 0.015), { color:leg, t:[x * (w / 2 - 0.2), 0, z * (d / 2 - 0.2)] });
    for(const z of [-1, 1]) m.add(slab(K, w - 0.5, 0.1, 0.04), { color:leg, t:[0, h - 0.2, z * (d / 2 - 0.2)] });
    return m;
  }
  // szék (0,56 × 0,56 × 1,4): ülés, két első láb, két hátsó szár (a háttámla tartói) és háttámla; az eleje +Z, a háttámla −Z. opts.color: a fa színe. Elemszám: 6.
  function chair(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || wood(P), m = K.model(), leg = mix(c, P.soil, 0.25), s = 0.24;
    m.add(block(K, 0.56, 0.08, 0.56, 0.015), { color:c, t:[0, 0.62, 0] });
    for(const x of [-1, 1]) m.add(block(K, 0.07, 0.62, 0.07, 0.01), { color:leg, t:[x * s, 0, s] });
    for(const x of [-1, 1]) m.add(block(K, 0.07, 1.4, 0.07, 0.01), { color:leg, t:[x * s, 0, -s] });
    m.add(block(K, 0.5, 0.3, 0.05, 0.01), { color:c, t:[0, 1.0, -s] });
    return m;
  }

  // ================= RADIÁTOR (JÁTÉKTÁRGY) =================
  // oszlopradiátor (1,4 × 0,22 × 0,9): hat függőleges oszlop két gyűjtőcső között, két lábcső, jobbra termosztátszelep gombbal. opts.on: a radiátor meleg (az oszlopok enyhén narancsos árnyalatúak, a gomb narancs).
  // opts.color: a festés színe (alapból tört fehér). Elemszám: 12 (6 oszlop, 2 gyűjtő, 2 lábcső, szelep, gomb).
  function radiator(K, o){
    o = o || {}; const P = pal(K, o), base = color(P, o.color, null) || offWhite(P), c = o.on ? mix(base, P.orange, 0.16) : base, m = K.model(), w = o.w || 1.4, n = Math.max(3, Math.round(w / 0.23)), y0 = 0.12;
    m.add(block(K, w, 0.08, 0.2, 0.02), { color:c, t:[0, y0, 0] }); m.add(block(K, w, 0.08, 0.2, 0.02), { color:c, t:[0, 0.9 - 0.08, 0] });
    for(let i = 0; i < n; i++) m.add(up(K, 0.07, 0.07, 0.9 - 0.2 - 0.08, 8), { color:c, t:[-w / 2 + 0.11 + i * (w - 0.22) / (n - 1), y0 + 0.08, 0] });
    for(const x of [-1, 1]) m.add(up(K, 0.025, 0.025, y0, 6), { color:soft(P), t:[x * (w / 2 - 0.1), 0, 0] });
    m.add(block(K, 0.1, 0.1, 0.1, 0.015), { color:P.graphite, t:[w / 2 + 0.04, y0 - 0.02, 0] }); m.add(up(K, 0.045, 0.05, 0.07, 8), { color:o.on ? P.orange : P.cream, r:[0, 0, -90], t:[w / 2 + 0.13, y0 + 0.03, 0] });
    return m;
  }

  // ================= KÜLSŐ REDŐNY =================
  // ablak elé szerelt redőny: fönt a doboz, két vezetősín, a lamellák fentről lefelé lógnak, alul záróléc. Csak a redőny, az ablak nem. opts.down 0…1 (alapból 0,5): mennyire van lehúzva.
  // Az origó az ablak alja közepe (a doboz y = h − 0,2…h), az eleje +Z. opts.w, opts.h: az ablak mérete (alapból 1,6 × 1,8). Elemszám: 4 + a lamellák száma (legfeljebb 11).
  function blind(K, o){
    o = o || {}; const P = pal(K, o), c = color(P, o.color, null) || mix(P.stone, P.leaf, 0.15), m = K.model(), w = o.w || 1.6, h = o.h || 1.8, down = cl(o.down == null ? 0.5 : o.down), bh = 0.2, sh = 0.15;
    const len = down * (h - bh), n = Math.round(len / sh), top = h - bh;
    m.add(block(K, w + 0.1, bh, 0.22, 0.03), { color:mix(c, P.cream, 0.3), t:[0, top, 0] });
    for(const x of [-1, 1]) m.add(slab(K, 0.05, top, 0.1), { color:soft(P), t:[x * (w / 2 + 0.0), 0, 0] });
    for(let i = 0; i < n; i++) m.add(slab(K, w - 0.06, sh - 0.02, 0.04), { color:i % 2 ? c : mix(c, P.cream, 0.18), t:[0, top - sh * (i + 1) + 0.01, 0.0] });
    m.add(slab(K, w - 0.06, 0.05, 0.07), { color:soft(P), t:[0, top - sh * n - 0.05, 0] });
    return m;
  }

  Object.assign(FM, { counter, wallCabinet, backsplash, table, chair, radiator, blind });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

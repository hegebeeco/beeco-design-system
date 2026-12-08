// ============================================================
//  F POLCFAL – teli polcfal-modul a konyhához (F stílus, Méz és olíva). Az F_MODELS-be kerül: F_MODELS.shelfWall.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom konyhája: a kamra összenyílik a konyhával, a helyén csupa-polc fal áll, tele kajával és konyhai eszközökkel (docs/jatek-iranyelvek.md 4a.). Díszlet: tompított színek.
//  Builder: F_MODELS.shelfWall(K, opts) → modell (K = F_STYLE.K). Helyi tengelyek: Y fel, talp y = 0, az eleje +Z, a hátlap a −Z falnál. Lépték: 1 egység ≈ 0,5 m.
//  Méret (alap): w 1,9 × d 0,75 × h 2,6 – egy modul; a hosszú fal modulokból áll (4a.), egymás mellé tett modulok 1,9-esével.
//  Opciók: variant (0–3: ugyanaz a készlet, más elrendezésben) · free: [{x, w}] üres hely a 1,32 magas deszkán (a játéktárgynak; x a modul közepétől) · stock:false = üres váz · color: a fa színe.
//  Deszkák (felső sík): 0,15 · 0,77 · 1,37 (a játék kamra-tárgyai ide kerülnek) · 1,97 · 2,57 (tető); a tárgyak az alsó négyen állnak.
//  Elemszám: váz 3 (oldallapok, hátlap, deszkák) + legfeljebb 20 árucsoport (négy deszka × legfeljebb 5); csoport = egy K.model(), amit merge egyesít. Színek: összesen 8.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-polcfal.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, color, shift, up, ico } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0), mix = (a, b, k) => F().mix(a, b, k), rot = (a, n) => a.map((_, i) => a[(i + n) % a.length]);

  const GROW = 1.15;   // az árut ennyivel nagyítjuk (a polc ne tűnjön üresnek)

  // ---- az áru: egy-egy csoport [modell, szélesség]; v = alváltozat (a szín körbeforog) ----
  function ware(K, C){
    const mk = () => K.model(), cy = (r, h, seg) => up(K, r, r, h, seg || 6);
    const W = {
      jars(v){ const m = mk(), col = rot([C.red, C.sage, C.kraft], v); for(let i = 0; i < 3; i++){ const x = (i - 1) * 0.15, h = 0.22 + ((i + v) % 2) * 0.04;
        m.add(cy(0.07, h), { color:col[i], t:[x, 0, 0] }); m.add(cy(0.06, 0.04), { color:i === 1 ? C.off : C.stone, t:[x, h, 0] }); } return [m, 0.45]; },
      bags(v){ const m = mk(), col = rot([C.off, C.kraft, C.off], v);
        col.forEach((c, i) => m.add(slab(K, 0.15, 0.27 + (i % 2) * 0.03, 0.12), { color:c, r:[0, 0, i === 1 ? -7 : 0], t:[(i - 1) * 0.17, 0, 0.03] }));
        m.add(slab(K, 0.155, 0.035, 0.125), { color:C.red, t:[0, 0.12, 0.03] }); m.add(slab(K, 0.14, 0.34, 0.1), { color:C.sage, t:[-0.08, 0, -0.13] }); return [m, 0.5]; },
      pasta(v){ const m = mk(), col = rot([C.kraft, C.sage, C.off], v);
        col.forEach((c, i) => m.add(slab(K, 0.12, 0.24 + i * 0.03, 0.09), { color:c, t:[(i - 1) * 0.135, 0, 0.02] })); m.add(slab(K, 0.125, 0.05, 0.095), { color:C.red, t:[0, 0.12, 0.02] }); return [m, 0.4]; },
      oil(v){ const m = mk(), col = rot([C.water, C.sage], v); [-0.08, 0.08].forEach((x, i) => { const h = 0.2 + i * 0.05;
        m.add(cy(0.05, h), { color:col[i], t:[x, 0, 0] }); m.add(up(K, 0.02, 0.035, 0.1, 6), { color:C.red, t:[x, h, 0] }); }); return [m, 0.28]; },
      cans(v){ const m = mk(), col = rot([C.stone, C.red, C.off], v);
        for(let i = 0; i < 3; i++) m.add(cy(0.045, 0.11), { color:col[i], t:[(i - 1) * 0.1, 0, 0.02] });
        for(let i = 0; i < 2; i++) m.add(cy(0.045, 0.11), { color:col[(i + 1) % 3], t:[(i - 0.5) * 0.1, 0.11, 0.02] }); return [m, 0.32]; },
      eggs(){ const m = mk(); m.add(slab(K, 0.28, 0.035, 0.18), { color:C.kraft });
        for(let i = 0; i < 3; i++) for(let j = 0; j < 2; j++) m.add(ico(K, 0.032, 0), { color:C.off, s:[1, 1.25, 1], t:[(i - 1) * 0.085, 0.07, (j - 0.5) * 0.08] }); return [m, 0.28]; },
      bread(){ const m = mk(); m.add(slab(K, 0.36, 0.015, 0.22), { color:C.sage });
        m.add(ico(K, 0.09, 0), { color:C.kraft, s:[1.4, 0.8, 0.9], t:[-0.06, 0.07, -0.03] }); m.add(ico(K, 0.075, 0), { color:C.kraft, s:[1.3, 0.8, 0.9], t:[0.07, 0.06, 0.04] });
        m.add(cy(0.028, 0.3), { color:C.kraft, r:[0, 0, 90], t:[0.15, 0.04, 0.09] }); return [m, 0.38]; },
      crate(v){ const m = mk(), w = 0.4, d = 0.28, h = 0.14; m.add(slab(K, w, 0.03, d), { color:C.kraft });
        for(const z of [-1, 1]) m.add(slab(K, w, h, 0.025), { color:C.kraft, t:[0, 0, z * (d / 2 - 0.0125)] });
        for(const x of [-1, 1]) m.add(slab(K, 0.025, h, d - 0.05), { color:C.kraft, t:[x * (w / 2 - 0.0125), 0, 0] });
        [[-0.1, 0.0], [0.04, -0.05], [0.12, 0.05], [-0.04, 0.06], [0.0, -0.01]].forEach(([x, z], i) => m.add(ico(K, 0.075, 0), { color:v ? C.stone : C.red, s:v ? [1.1, 0.8, 0.9] : [1, 0.95, 1], t:[x, h + (i === 4 ? 0.1 : 0.06), z] })); return [m, 0.42]; },
      spice(v){ const m = mk(), col = rot([C.red, C.sage, C.kraft, C.stone, C.off, C.water], v);
        col.forEach((c, i) => m.add(slab(K, 0.09, i < 3 ? 0.14 : 0.1, 0.08), { color:c, t:[(i % 3 - 1) * 0.1, 0, i < 3 ? -0.07 : 0.05] })); return [m, 0.3]; },
      pots(v){ const m = mk(), o = v ? -1 : 1; m.add(up(K, 0.12, 0.11, 0.17, 8), { color:C.stone, t:[-0.14 * o, 0, 0] }); m.add(cy(0.12, 0.025, 8), { color:C.off, t:[-0.14 * o, 0.17, 0] });
        m.add(slab(K, 0.04, 0.03, 0.04), { color:C.red, t:[-0.14 * o, 0.195, 0] });
        for(const s of [-1, 1]) m.add(slab(K, 0.06, 0.025, 0.035), { color:C.kraft, t:[-0.14 * o + s * 0.14, 0.12, 0] });
        m.add(cy(0.13, 0.04, 8), { color:C.stone, t:[0.17 * o, 0, 0.02] }); m.add(slab(K, 0.18, 0.02, 0.035), { color:C.kraft, t:[0.17 * o + 0.2 * o, 0.03, 0.02] }); return [m, 0.62]; },
      board(){ const m = mk(); m.add(slab(K, 0.3, 0.3, 0.022), { color:C.kraft, r:[-12, 0, 0], t:[0, 0, -0.04] }); m.add(cy(0.028, 0.3), { color:C.wood, r:[0, 0, 90], t:[0.15, 0.028, 0.14] }); return [m, 0.32]; },
      bowls(v){ const m = mk(), col = rot([C.off, C.sage, C.red], v); col.forEach((c, i) => m.add(up(K, 0.125 - i * 0.02, 0.085 - i * 0.015, 0.05, 8), { color:c, t:[0, i * 0.04, 0] })); return [m, 0.26]; },
      strainer(){ const m = mk(); m.add(up(K, 0.1, 0.045, 0.07, 8), { color:C.stone }); m.add(slab(K, 0.14, 0.02, 0.03), { color:C.kraft, t:[0.16, 0.06, 0] }); return [m, 0.34]; },
      teapot(){ const m = mk(); m.add(ico(K, 0.085, 1), { color:C.red, s:[1, 0.88, 1], t:[0, 0.08, 0] }); m.add(up(K, 0.015, 0.025, 0.1, 6), { color:C.red, r:[0, 0, -62], t:[0.07, 0.06, 0] });
        m.add(slab(K, 0.02, 0.09, 0.03), { color:C.red, t:[-0.1, 0.03, 0] }); m.add(cy(0.025, 0.04), { color:C.off, t:[0, 0.15, 0] }); return [m, 0.3]; },
      scale(){ const m = mk(); m.add(slab(K, 0.26, 0.05, 0.16), { color:C.stone }); m.add(cy(0.02, 0.06), { color:C.stone, t:[0, 0.05, 0] }); m.add(up(K, 0.1, 0.08, 0.03, 8), { color:C.off, t:[0, 0.11, 0] });
        m.add(slab(K, 0.08, 0.035, 0.02), { color:C.red, t:[0, 0.008, 0.085] }); return [m, 0.28]; },
      mugs(v){ const m = mk(), col = rot([C.off, C.sage, C.red], v); col.forEach((c, i) => { const x = (i - 1) * 0.1; m.add(cy(0.04, 0.09), { color:c, t:[x, 0, 0.0] }); m.add(slab(K, 0.03, 0.05, 0.015), { color:c, t:[x + 0.05, 0.02, 0] }); }); return [m, 0.3]; },
    };
    return tok => { const [, n, v] = /^([a-z]+)(\d?)$/.exec(tok), r = W[n](+v || 0); return [r[0], r[1] * GROW]; };
  }

  // ---- elrendezés: deszkánként négy változat (a készlet ugyanaz, az elrendezés más) ----
  const PLAN = [   // 0,15 · 0,77 · 1,37 · 1,97 deszka
    ['crate0 bags cans pots', 'pots crate1 bags cans1', 'bags crate0 cans2 oil', 'cans crate1 pots bags1'],
    ['oil jars pasta bowls', 'jars1 pasta1 oil1 bowls1', 'pasta2 oil2 jars2 strainer', 'bowls2 jars pasta oil1'],
    ['eggs cans1 bread spice', 'bread spice1 eggs cans2', 'spice2 mugs eggs bread', 'cans bread eggs mugs1'],
    ['board teapot jars1 scale', 'mugs jars2 board scale', 'teapot spice board strainer', 'scale board jars teapot'],
  ];

  // ================= POLCFAL =================
  function shelfWall(K, o){
    o = o || {}; const P = pal(K, o), w = o.w || 1.9, d = o.d || 0.75, h = o.h || 2.6, v = (((o.variant | 0) % 4) + 4) % 4, m = K.model(), iw = w - 0.1;
    const wood = color(P, o.color, null) || mix(mix(P.wood, P.stone, 0.7), P.cream, 0.15);
    const C = { wood, back:mix(wood, P.cream, 0.6), off:mix(P.white, P.cream, 0.6), stone:mix(P.stone, P.graphite, 0.3), sage:mix(P.leaf, P.cream, 0.55), kraft:mix(P.orange, P.cream, 0.6), red:mix(P.red, P.cream, 0.3), water:mix(P.water, P.cream, 0.3) };
    const ys = [0.1, 0.72, 1.32, 1.92, 2.52].map(y => y * h / 2.6);
    m.add([-1, 1].flatMap(s => shift(slab(K, 0.05, h, d), s * (w / 2 - 0.025), 0, 0)), { color:C.wood });                              // két oldallap
    m.add(shift(slab(K, iw, h - 0.05, 0.03), 0, 0.05, -d / 2 + 0.015), { color:C.back });                                             // hátlap
    m.add(ys.flatMap(y => shift(slab(K, iw, 0.05, d - 0.03), 0, y, 0.015)), { color:C.wood });                                         // öt deszka
    if(o.stock === false) return m;
    const make = ware(K, C); let segs = [[-iw / 2 + 0.03, iw / 2 - 0.03]];
    for(const g of (o.free || [])){ const l = g.x - g.w / 2, r = g.x + g.w / 2;
      segs = segs.flatMap(([s, e]) => r <= s || l >= e ? [[s, e]] : [[s, Math.min(l, e)], [Math.max(r, s), e]].filter(q => q[1] - q[0] > 0.1)); }
    PLAN.forEach((variants, si) => {
      const list = (si === 2 ? segs : [[-iw / 2 + 0.03, iw / 2 - 0.03]]), asg = list.map(() => []), rem = list.map(([s, e]) => e - s);
      for(const tok of variants[v].split(' ')){ const it = make(tok), i = rem.findIndex(r => r >= it[1] + 0.03); if(i >= 0){ asg[i].push(it); rem[i] -= it[1] + 0.03; } }
      list.forEach(([s, e], i) => { const a = asg[i], n = a.length; if(!n) return; const total = a.reduce((t, it) => t + it[1], 0), gap = Math.min((e - s - total) / (n + 1), 0.12);
        let x = s + (e - s - total - gap * (n - 1)) / 2; for(const [mod, wd] of a){ m.merge(mod, { s:[GROW, GROW, GROW], t:[x + wd / 2, ys[si] + 0.05, 0.05] }); x += wd + gap; } });
    });
    return m;
  }

  Object.assign(FM, { shelfWall });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

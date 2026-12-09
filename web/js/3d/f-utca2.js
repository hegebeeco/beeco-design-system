// ============================================================
//  F UTCA II. – léckerítés, kapupillér, járdaszegély (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom utcája és telekhatára (docs/jatek-iranyelvek.md 4–4a., 7.). Lépték: a játék egysége (haz.json). Y fel, talp y = 0, az eleje +Z. Méz és kontúr nincs rajta.
//  picketFence opts: length (4), h (1,0 a lécek tetejéig), color 'wood' (alap: tompított palettafa) | 'cream' | 'sage' | hex, gap (a közepén kihagyott rés szélessége, 0 = nincs; a rés két szélén kapuoszlop áll). X mentén fekszik, középen 0; a lécek elöl (+Z), a hevederek és oszlopok mögöttük.
//    A lécek hegyes tetejűek (14 háromszög), fenék nélkül; sok lécnél lapos tetejűek (10). A keret: ≤ 2000 háromszög kb. 20 m-ig (hegyes) – hosszabb szakaszt a hívó darabolja (pl. 15–20 m-es darabokra). Elemszám 2–4.
//  gatePier opts: h (2,2), w (0,4 a törzs oldala): lábazat, törzs két fugasávval, kiülő fedlap, kis gúla. A mai kőpillér (0,36 × 2,2) helyére. Elemszám 5.
//  kerbRun opts: length (4), h (0,2), w (0,3): 1,5 m-es kőtagok, 3 cm-es dilatációs réssel, két közeli tónusban. X mentén, középen 0. Kb. 150 m-ig ≤ 2000 háromszög. Elemszám 2.
//  Színek: l. f-utca.js streetTones. Betöltési sorrend: f-utca.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-utca2.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.street && node) require('./f-utca.js');
  const { pal, shift, up } = FM.shape, { pile, num } = FM.street;
  const mix = (a, b, k) => F().mix(a, b, k);
  const noBottom = t => { const y0 = Math.min(...t.flat().map(q => q[1])); return t.filter(q => !q.every(v => Math.abs(v[1] - y0) < 1e-9)); };   // a talajon álló tárgy alja nem látszik
  const bare = (K, x0, x1, y0, y1, z0, z1) => noBottom(shift(K.box(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));

  // ================= LÉCKERÍTÉS =================
  function picketFence(K, o){
    o = o || {}; const P = pal(K, o), S = F(), L = o.length || 4, h = o.h || 1.0, g = Math.min(o.gap || 0, L - 0.4), pw = 0.12, pitch = 0.18, tip = 0.07;
    const slat = o.color == null || o.color === 'wood' ? mix(mix(P.wood, P.trunk, 0.4), P.stone, 0.05) : o.color === 'cream' ? mix(P.cream, P.stone, 0.25) : o.color === 'sage' ? mix(P.leaf, P.stone, 0.3) : num(o.color, P.wood);
    const frame = mix(slat, S.INK, 0.28), m = K.model(), p = pile(K), hp = h - tip, xs = [];
    const segs = g > 0 ? [[-L / 2, -g / 2], [g / 2, L / 2]] : [[-L / 2, L / 2]];
    const pointed = Math.floor(L / pitch) <= 120, tmpl = pointed ? noBottom(K.extrude([[-pw / 2, 0], [pw / 2, 0], [pw / 2, hp], [0, hp + tip], [-pw / 2, hp]], 0.04)) : bare(K, -pw / 2, pw / 2, 0, h, -0.02, 0.02);
    const all = [];
    for(const [a, b] of segs){
      const n = Math.max(1, Math.floor((b - a) / pitch)), sp = (b - a) / n;
      for(let i = 0; i < n; i++) all.push(...shift(tmpl, a + (i + 0.5) * sp, 0, 0.02));
      const k = Math.max(1, Math.ceil((b - a) / 2.5));
      for(let i = 0; i <= k; i++) xs.push(a + (b - a) * i / k);
      for(const y of [h * 0.25, h - 0.28]) p.box(frame, a, b, y - 0.05, y + 0.05, -0.05, 0);
    }
    for(const x of xs) p.box(frame, x - 0.07, x + 0.07, 0, h + 0.08, -0.14, -0.02);
    m.add(all, { color:slat }); return p.flush(m);
  }

  // ================= KAPUPILLÉR =================
  function gatePier(K, o){
    o = o || {}; const P = pal(K, o), S = F(), H = o.h || 2.2, w = o.w || 0.4, a = w / 2, m = K.model(), p = pile(K);
    const stone = mix(P.stone, P.graphite, 0.42), plinth = mix(stone, S.INK, 0.2), cap = mix(P.stone, P.graphite, 0.18), joint = mix(stone, S.INK, 0.28);
    p.box(plinth, -a - 0.05, a + 0.05, 0, 0.3, -a - 0.05, a + 0.05); p.box(stone, -a, a, 0.3, H - 0.14, -a, a);
    for(const y of [H * 0.45, H * 0.72]) p.box(joint, -a - 0.012, a + 0.012, y, y + 0.03, -a - 0.012, a + 0.012);
    p.box(cap, -a - 0.09, a + 0.09, H - 0.14, H, -a - 0.09, a + 0.09); p.flush(m);
    m.add(K.hull([[-a, 0, -a], [a, 0, -a], [-a, 0, a], [a, 0, a], [0, 0.17, 0]]), { color:cap, t:[0, H, 0] });
    return m;
  }

  // ================= JÁRDASZEGÉLY =================
  function kerbRun(K, o){
    o = o || {}; const P = pal(K, o), T = FM.streetTones(K), L = o.length || 4, h = o.h || 0.2, w = o.w || 0.3, m = K.model(), n = Math.max(1, Math.round(L / 1.5)), sp = L / n, A = [], B = [];
    for(let i = 0; i < n; i++) (i % 2 ? B : A).push(...bare(K, -L / 2 + i * sp, -L / 2 + (i + 1) * sp - (n > 1 ? 0.03 : 0), 0, h, -w / 2, w / 2));
    m.add(A, { color:T.kerb }); if(B.length) m.add(B, { color:mix(T.kerb, P.graphite, 0.07) });
    return m;
  }

  Object.assign(FM, { picketFence, gatePier, kerbRun });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

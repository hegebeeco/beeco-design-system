// ============================================================
//  F KERT – ÁLLATOK – sün, béka, háziméh, nappali lepke (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom kertje (docs/jatek-iranyelvek.md 4a., 7.). Nincs kontúr, nincs textúra, csak paletta + mix; méz-sárga nincs rajtuk
//  (a méh okkerje az orange + soil keveréke). Szem legfeljebb egy apró sötét pötty. Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K).
//  Helyi tengelyek: Y fel, talp y = 0, az orr / a fej +Z. Lépték: VALÓS méter (a játék maga skáláz).
//  hedgehog ≈ 0,24 hosszú × 0,12 magas × 0,16 széles. opts.curl: true = összegömbölyödve (tüskés gömb ≈ 0,12–0,14), alap: áll, a tüskék hátrafelé simulnak. Egytömb.
//  frog ≈ 0,10 hosszú × 0,09 széles × 0,058 magas (a szemdudorokkal), ülő póz; a hátsó lábpár külön részként is kérhető: opts.parts → { body, legs, pivots:{ legs:[0, 0.025, -0.022] } }
//   (a lábak a SAJÁT csípő-pivotjukhoz mérve; X körüli forgatással nyúlnak ki ugráskor; a pivot az origó).
//  bee ≈ 0,014 hosszú × 0,009 magas: csíkos potroh, szőrös tor, két világos szárny. opts.parts → { body, wingL, wingR, pivots:{ wingL:[0.0025, 0.0072, 0.002], wingR:[-0.0025, …] } }
//   (a szárnyak a SAJÁT pivotjukhoz mérve, nyugalomban felfelé-kifelé állnak; a játék a Z tengely körül csapkodtatja).
//  butterfly opts.kind: 'admiral' (atalanta: sötét szárny, piros sáv) | 'brimstone' (citromlepke: halvány sárgászöld) | 'blue' (boglárka) | 'white' (káposztalepke, sötét csúccsal).
//   ≈ 0,057 szárnyfesztáv × 0,036 hosszú, laposan kitárt (XZ sík). opts.parts → { body, wingL, wingR, pivots:{ wingL:[0.0016, 0.004, 0.004], wingR:[-0.0016, …] } }
//   (a szárny a pivothoz mérve: a gyökere x = 0, kifelé nyúlik; a játék a Z tengely = a test hossztengelye körül forgatja).
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
//  Háromszög (mérve): sün 308 (összegömbölyödve 348) · béka 256 (parts: test 200 + láb 56) · méh 128 · lepke 140 (citrom) – 164 (boglárka) – 172 (káposzta) – 196 (atalanta).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-kert-allatok.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, ico } = FM.shape, mix = (a, b, k) => F().mix(a, b, k);
  const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map(v => v * k);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const frame = d => { const u = unit(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); return [u, cross(d, u)]; };   // a d-re merőleges két egységvektor
  const ring = (c, d, r) => { const [u, v] = frame(d), q = (a, b) => add(add(c, mul(u, a * r)), mul(v, b * r)); return [q(1, 1), q(-1, 1), q(-1, -1), q(1, -1)]; };
  const limb = (K, a, b, ra, rb) => { const d = unit(sub(b, a)); return K.hull([...ring(a, d, ra), ...ring(b, d, rb)]); };   // négyszög keresztmetszetű csonk a két pont között
  const spike = (K, c, d, w, h) => K.hull([...ring(c, d, w), add(c, mul(d, h))]);                                                // négyoldalú tüske-gúla (6 lap)
  const dot = (K, c, r) => K.hull([[c[0] - r, c[1], c[2] - r], [c[0] + r, c[1], c[2] - r], [c[0], c[1], c[2] + r], [c[0], c[1] + r * 1.6, c[2]]]);   // apró sötét pötty (4 lap)
  const ink = P => mix(P.graphite, F().INK, 0.4);

  // ================= SÜN =================
  function hedgehog(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), curl = !!o.curl;
    const dark = mix(P.soil, P.graphite, 0.55), tip = mix(P.soil, P.stone, 0.38), face = mix(P.soil, P.cream, 0.55);
    const D = [], T = [], clump = (c, d, w, h) => { D.push(...spike(K, c, d, w, h)); T.push(...spike(K, add(c, mul(d, h * 0.45)), d, w * 0.55, h * 0.75)); };   // a tüskék két csoportban: alap és csúcs
    if(curl){
      m.add(ico(K, 0.042, 0), { color:dark, t:[0, 0.05, 0] });
      const N = 32; for(let i = 0; i < N; i++){ const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; const n = [r * Math.cos(a), y, r * Math.sin(a)];
        if(n[1] < -0.55) continue; clump(add([0, 0.05, 0], mul(n, 0.042)), n, 0.019, 0.034); }
      m.add(D, { color:dark }); m.add(T, { color:tip });
      m.add(dot(K, [0.01, 0.022, 0.05], 0.006), { color:ink(P) });
      m.add(K.hull([[-0.014, 0.017, 0.04], [0.014, 0.017, 0.04], [0, 0.032, 0.044], [0, 0.022, 0.064]]), { color:face });
      return K.model().merge(m, { t:[0, -0.006, 0] });   // a tüskék alja a talajon
    }
    m.add(ico(K, 0.05, 0), { color:dark, s:[0.95, 0.85, 1.75], t:[0, 0.05, -0.01] });
    for(const [z, k] of [[0.045, 1], [0.005, 0.95], [-0.035, 0.82], [-0.075, 0.55]]) for(let j = 0; j < 5; j++){
      const a = (-90 + j * 45 + (z === 0.005 || z === -0.075 ? 25 : 0)) * Math.PI / 180, rx = 0.05 * k, ry = 0.044 * k;
      const n = unit([Math.sin(a) / rx, Math.cos(a) / ry, 0]), d = unit([n[0], n[1], -0.7]);
      if(j === 4 && (z === 0.005 || z === -0.075)) continue;   // a váltakozó sorokban a szélső kimarad
      clump([rx * Math.sin(a), 0.05 + ry * Math.cos(a) * 0.9, z], d, 0.02, 0.036);
    }
    m.add(D, { color:dark }); m.add(T, { color:tip });
    m.add(K.hull([[-0.026, 0.028, 0.06], [0.026, 0.028, 0.06], [-0.022, 0.066, 0.06], [0.022, 0.066, 0.06], [-0.006, 0.042, 0.14], [0.006, 0.042, 0.14], [-0.006, 0.054, 0.134], [0.006, 0.054, 0.134]]), { color:face });
    m.add(dot(K, [0, 0.046, 0.138], 0.006), { color:ink(P) });
    for(const s of [-1, 1]){ m.add(dot(K, [s * 0.02, 0.064, 0.1], 0.004), { color:ink(P) });
      for(const z of [0.06, -0.05]) m.add(limb(K, [s * 0.03, 0.035, z], [s * 0.032, 0.004, z + 0.008], 0.011, 0.008), { color:face }); }
    return m;
  }

  // ================= BÉKA =================
  function frog(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), pivot = [0, 0.025, -0.022];
    const back = mix(P.leaf, P.forest, 0.45), belly = mix(P.leafLight, P.cream, 0.55), bump = mix(back, P.leafLight, 0.25), leg = mix(back, P.leafLight, 0.4);
    m.add(ico(K, 0.03, 1), { color:back, s:[1, 0.8, 1.15], t:[0, 0.029, -0.008] });
    m.add(ico(K, 0.024, 0), { color:belly, s:[0.95, 0.5, 1.2], t:[0, 0.014, -0.004] });
    m.add(ico(K, 0.022, 0), { color:back, s:[1.2, 0.7, 1.2], t:[0, 0.036, 0.028] });   // a fej: széles, lapos
    for(const s of [-1, 1]){
      m.add(ico(K, 0.008, 0), { color:bump, t:[s * 0.013, 0.048, 0.03] }); m.add(dot(K, [s * 0.015, 0.0525, 0.034], 0.0035), { color:ink(P) });
      m.add(limb(K, [s * 0.017, 0.022, 0.016], [s * 0.019, 0.002, 0.03], 0.005, 0.004), { color:leg }); m.add(K.hull([[s * 0.019, 0, 0.026], [s * 0.014, 0, 0.042], [s * 0.025, 0, 0.042], [s * 0.019, 0.004, 0.034]]), { color:leg });
    }
    const L = K.model();   // hátsó lábpár a csípő-pivothoz mérve (a pivot a testen belül: y 0,025, z −0,022)
    for(const s of [-1, 1]){
      L.add(limb(K, [s * 0.024, 0.004, 0.004], [s * 0.041, 0.006, -0.02], 0.008, 0.006), { color:back });   // comb: hátra
      L.add(limb(K, [s * 0.041, 0.006, -0.02], [s * 0.038, -0.02, -0.01], 0.005, 0.004), { color:leg });   // lábszár: le és előre
      L.add(K.hull([[s * 0.038, -0.025, -0.012], [s * 0.034, -0.025, 0.014], [s * 0.046, -0.025, 0.014], [s * 0.038, -0.02, -0.008]]), { color:leg });   // lábfej előre
    }
    if(o.parts) return { body:m, legs:L, pivots:{ legs:pivot } };
    return m.merge(L, { t:pivot });
  }

  // ================= HÁZIMÉH =================
  function wing(K, c, sx, len, w){   // zsanér az origó; felfelé-kifelé áll, a széle hátra hajlik
    const p = [[0, 0, w * 0.5], [0, 0, -w * 0.5], [0.0008, 0.0006, w * 0.5], [0.0008, 0.0006, -w * 0.5], [len, len * 0.32, -w * 0.85], [len * 0.98, len * 0.34, -w * 0.6]].map(([x, y, z]) => [x * sx, y, z]);
    const m = K.model(); m.add(K.hull(p), { color:c }); return m;
  }
  function bee(K, o){
    o = o || {}; const P = pal(K, o), m = K.model(), pivots = { wingL:[0.0025, 0.0072, 0.002], wingR:[-0.0025, 0.0072, 0.002] };
    const ochre = mix(P.orange, P.soil, 0.55), band = ink(P), fuzz = mix(P.soil, P.orange, 0.3), wc = mix(mix(P.water, P.cream, 0.55), P.stone, 0.3);
    m.add(ico(K, 0.0036, 0), { color:fuzz, s:[1, 0.95, 1.05], t:[0, 0.0045, 0.0015] });
    m.add(ico(K, 0.0026, 0), { color:band, t:[0, 0.0042, 0.0058] });
    const seg = [[-0.0008, 0.0036, 0.0036, ochre], [-0.0028, 0.0038, 0.0035, band], [-0.0048, 0.0034, 0.003, ochre], [-0.0066, 0.003, 0.0022, band], [-0.0082, 0.0022, 0.0, ochre]];
    for(let i = 0; i < seg.length - 1; i++){ const [z0, r0, , c] = seg[i], [z1, r1] = seg[i + 1], q = (z, r) => [[-r, 0.0046 - r, z], [r, 0.0046 - r, z], [-r, 0.0046 + r * 0.9, z], [r, 0.0046 + r * 0.9, z]];
      m.add(K.hull([...q(z0, r0), ...q(z1, r1)]), { color:c }); }
    for(const s of [-1, 1]) m.add(limb(K, [s * 0.0016, 0.0016, 0.0026], [s * 0.0024, 0, 0.0034], 0.0004, 0.0003), { color:band });
    const wl = wing(K, wc, 1, 0.011, 0.0048), wr = wing(K, wc, -1, 0.011, 0.0048);
    if(o.parts) return { body:m, wingL:wl, wingR:wr, pivots };
    return m.merge(wl, { t:pivots.wingL }).merge(wr, { t:pivots.wingR });
  }

  // ================= LEPKE =================
  const SHEET = 0.0005;   // a szárny vastagsága (±)
  const sheet = (K, pts, sx, k, th) => K.hull(pts.flatMap(([x, z]) => [[x * k * sx, -th, z * k], [x * k * sx, th, z * k]]));   // lapos sokszög (XZ), kétoldalt vastagítva; k: méretező
  const FORE = [[0, 0.010], [0.014, 0.017], [0.026, 0.020], [0.027, 0.010], [0.021, 0.002], [0, -0.002]], HIND = [[0, 0], [0.019, 0.003], [0.022, -0.008], [0.016, -0.015], [0.006, -0.016]];
  const FORE_P = [[0, 0.010], [0.014, 0.018], [0.027, 0.022], [0.022, 0.008], [0, -0.002]], HIND_P = [[0, 0], [0.019, 0.003], [0.024, -0.012], [0.006, -0.017]];   // citromlepke: hegyes csúcs, hegyes alsó szárny
  const KIND = { admiral:{ f:FORE, h:HIND, k:1 }, brimstone:{ f:FORE_P, h:HIND_P, k:1 }, blue:{ f:FORE, h:HIND, k:0.8 }, white:{ f:FORE, h:HIND, k:0.95 } };
  function butterflyWing(K, kind, P, sx){
    const W = KIND[kind], m = K.model(), k = W.k, th = SHEET, acc = (pts, c) => m.add(sheet(K, pts, sx, k, th * 1.5), { color:c });
    const base = { admiral:mix(P.graphite, P.trunk, 0.35), brimstone:mix(mix(P.leafLight, P.cream, 0.55), P.leaf, 0.12), blue:mix(mix(P.binBlue, P.water, 0.1), F().INK, 0.28), white:mix(P.cream, P.white, 0.55) }[kind];
    m.add(sheet(K, W.f, sx, k, th), { color:base }); m.add(sheet(K, W.h, sx, k, th), { color:base });
    if(kind === 'admiral'){
      acc([[0.005, 0.012], [0.017, 0.015], [0.019, 0.011], [0.007, 0.006]], P.red);
      acc([[0.009, -0.011], [0.018, -0.008], [0.016, -0.013]], mix(P.red, P.orange, 0.3));
      acc([[0.018, 0.0185], [0.0235, 0.0195], [0.023, 0.0155]], P.white);
    } else if(kind === 'white') acc([[0.019, 0.019], [0.026, 0.0195], [0.0265, 0.010], [0.0215, 0.004], [0.019, 0.011]], mix(P.graphite, P.stone, 0.15));
    else if(kind === 'blue') acc([[0.02, 0.0165], [0.026, 0.0195], [0.0265, 0.010], [0.0225, 0.004]], ink(P));
    else acc([[0.010, 0.004], [0.013, 0.005], [0.012, 0.002]], mix(P.orange, P.red, 0.3));   // citromlepke: apró narancs pötty
    return m;
  }
  function butterfly(K, o){
    o = o || {}; const P = pal(K, o), kind = KIND[o.kind] ? o.kind : 'admiral', m = K.model(), pivots = { wingL:[0.0016, 0.004, 0.004], wingR:[-0.0016, 0.004, 0.004] };
    const bodyC = kind === 'blue' || kind === 'white' ? mix(P.graphite, P.cream, 0.15) : ink(P);
    m.add(ico(K, 0.0024, 0), { color:bodyC, s:[0.9, 0.9, 1.5], t:[0, 0.004, 0.004] });
    m.add(ico(K, 0.0017, 0), { color:bodyC, s:[0.8, 0.8, 2.4], t:[0, 0.004, -0.004] });
    m.add(ico(K, 0.0016, 0), { color:bodyC, t:[0, 0.0042, 0.0092] });
    for(const s of [-1, 1]) m.add(K.hull([[s * 0.0006, 0.0044, 0.0104], [s * 0.0014, 0.0044, 0.0104], [s * 0.0026, 0.0066, 0.0166], [s * 0.001, 0.0054, 0.0108]]), { color:bodyC });   // csáp
    const wl = butterflyWing(K, kind, P, 1), wr = butterflyWing(K, kind, P, -1);
    if(o.parts) return { body:m, wingL:wl, wingR:wr, pivots };
    return m.merge(wl, { t:pivots.wingL }).merge(wr, { t:pivots.wingR });
  }

  Object.assign(FM, { hedgehog, frog, bee, butterfly });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

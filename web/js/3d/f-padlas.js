// ============================================================
//  F PADLÁS – SZERKEZET ÉS BEÉPÍTETT RÉSZEK – szarufa-váz, födém, felmenő, tetőablak, inverter (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom padlása (docs/jatek-iranyelvek.md 4a.). Díszlet és játéktárgy; méz nincs rajta, szám és felirat nincs.
//  Builderek: F_MODELS.<név>(K, opts) → modell (K = F_STYLE.K). Lépték: 1 egység ≈ 0,5 m (a 1,75 m-es ember 3,5 egység). Y fel, az eleje +Z, a hátuk −Z (a fal oldala), ha nincs mást írva.
//  Közös segéd: F_MODELS.shape.beam(K, a, b, w, t, ref) – gerenda két pont között (w: oldalszélesség, t: vastagság, 12 háromszög); F_MODELS.shape.atticTones(P) – a padlás színei.
//
//  atticFrame – a tetőszerkezet belülről. Négyzetalapú, 45°-os kontyolt (piramis) tető. Origó = a padlás padlójának közepe (y = 0). opts: half 9,2 (a belső fal a középtől) · rise 10,1 (= half + 0,9 túlnyúlás;
//    a tető alsó síkja c = max(|x|,|z|) távolságnál: y(c) = rise·(1 − c/(half + 0,9)) − 0,2 → a falnál 0,7, a csúcson 9,9) · post 4,5 (a szelemen-gyűrű oszlopai a középtől) · spacing 1,8 (a szarufák távolsága)
//    · chimney { x, z, w, d } (alap: −3,2; −3; 0,9; 0,9 – a kéményen nincs szarufa; false = nincs). Elemszám 5, kb. 800 háromszög. Az egész kb. 18,6 × 18,6 × 10 egység.
//  atticFloorInsulation 3 × 2,4 (X × Z; opts w, d; origó a közepe, talp y = 0, a talpon álló tábla: a gerendák teteje y = 0,36, a deszka 0,41) – a padlásfödém foltja. opts.insulated:
//    false = csupasz gerendák, köztük sötét üreg, néhány hézagos, kopott deszka · true = ásványgyapot-paplanok (világos, meleg sárgásszürke, kicsit kidudorodik) a gerendák közt és deszka-járda. Elemszám 4 / 4.
//  atticHatch 1,4 × 1,0 (X × Z; origó a nyílás közepe, y = 0 a padló; a zsanér a hátsó (−Z) élen). opts: insulated (false: vékony deszka-fedél, köröttük látható rés, sötét nyílás · true: vastag, szigetelt fedél, körben tömítőcsík)
//    · open (a fedél 72°-ra felnyitva, és a lehajtható létra lemegy a nyíláson y = −3,1-ig). Elemszám: kb. 6 (zárt), 9 (nyitott).
//  roofWindow 1,5 × 2,2 × 0,14 (X × Z × Y; origó a közepe, az XZ síkban fekszik – a játék a 45°-os tetősíkra dönti): fa keret, osztó, áttetsző üveg, cinklemez-kávaszegély. Elemszám 5.
//  solarInverter 0,8 × 1,6 × 0,54 (X × Y × Z; JAVASLAT: a PV-inverter a falra szerelve; origó a hátlap közepe, a talp y = 0, a tárgy a fal +Z oldalán áll): test, hűtőbordák, kábelcsatorna lefelé,
//    állapotjelző fény. opts.on: true = zöld fény ég · false = sötét. Elemszám 6.
//  Betöltési sorrend: 3d/f-modellek.js UTÁN (a segédeit használja: F_MODELS.shape). Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-padlas.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, shift, up, block, rod } = FM.shape;
  const slab = (K, w, h, d) => shift(K.box(w, h, d), 0, h / 2, 0);                                  // éles hasáb, a talpa az origóban
  const mix = (a, b, k) => F().mix(a, b, k);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(n => n / l); };
  // gerenda a és b között: a keresztmetszet w (a ref-re merőleges oldal) × t (a ref felé); 8 pont burka = 12 háromszög
  function beam(K, a, b, w, t, ref){
    const d = unit(sub(b, a)); let s = cross(d, ref || [0, 1, 0]); if(Math.hypot(...s) < 1e-3) s = cross(d, [1, 0, 0]); s = unit(s); const u = unit(cross(s, d)), P = [];
    for(const p of [a, b]) for(const i of [-1, 1]) for(const j of [-1, 1]) P.push([0, 1, 2].map(k => p[k] + s[k] * i * w / 2 + u[k] * j * t / 2));
    return K.hull(P);
  }
  const tones = P => ({ rafter:mix(P.trunk, P.soil, 0.45), heavy:mix(P.trunk, P.graphite, 0.25), tie:mix(P.soil, P.stone, 0.18), kraft:mix(mix(P.wood, P.stone, 0.6), P.cream, 0.1), kraftDark:mix(mix(P.wood, P.stone, 0.4), P.trunk, 0.2),
    floor:mix(P.soil, P.stone, 0.38), batt:mix(mix(P.stone, P.wood, 0.2), P.graphite, 0.15), plank:mix(mix(P.wood, P.stone, 0.55), P.graphite, 0.08), dark:mix(P.graphite, F().INK, 0.3), steel:mix(P.graphite, P.cream, 0.4) });
  Object.assign(FM.shape, { beam, atticTones:tones });

  // ================= SZARUFA-VÁZ =================
  function atticFrame(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), half = o.half || 9.2, over = half + 0.9, rise = o.rise || over, sp = o.spacing || 1.8, post = o.post || 4.5;
    const yU = c => rise * (1 - c / over) - 0.2, c0 = half + 0.1, ch = o.chimney === false ? null : Object.assign({ x:-3.2, z:-3, w:0.9, d:0.9 }, o.chimney);
    const hits = (a, b) => ch && Array.from({ length:13 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 12, a[2] + (b[2] - a[2]) * i / 12]).some(p => Math.abs(p[0] - ch.x) < ch.w / 2 + 0.45 && Math.abs(p[1] - ch.z) < ch.d / 2 + 0.45);
    const rafters = [], faces = [s => [s, -1], s => [s, 1], s => [-1, s], s => [1, s]];   // [sík-koordináta, a másik előjele]
    const at = (f, s, c) => f === 0 ? [s, 0, -c] : f === 1 ? [s, 0, c] : f === 2 ? [-c, 0, s] : [c, 0, s];
    for(let f = 0; f < 4; f++) for(let k = -Math.floor((half - 1) / sp); k <= Math.floor((half - 1) / sp); k++){
      const s = k * sp, a = at(f, s, c0), b = at(f, s, Math.abs(s)); a[1] = yU(c0) - 0.2; b[1] = yU(Math.abs(s)) - 0.2;
      if(!hits(a, b)) rafters.push(beam(K, a, b, 0.2, 0.28));
    }
    m.add(rafters.flat(), { color:T.rafter });
    const hips = [];   // négy élszarufa a sarokból a csúcsig; a kéménynél szakad
    for(const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){
      const pt = c => [sx * c, yU(c) - 0.26, sz * c], cuts = ch && Math.sign(ch.x) === sx && Math.sign(ch.z) === sz ? [[c0, Math.max(Math.abs(ch.x), Math.abs(ch.z)) + 1], [Math.max(0, Math.min(Math.abs(ch.x), Math.abs(ch.z)) - 1.2), 0]] : [[c0, 0]];
      for(const [from, to] of cuts) hips.push(beam(K, pt(from), pt(to), 0.24, 0.34));
    }
    const pc = half - 0.15, py = yU(post) - 0.58, plates = [], ring = [], posts = [], hdr = [];
    for(const sgn of [-1, 1]){
      plates.push(beam(K, [-half, 0.35, sgn * pc], [half, 0.35, sgn * pc], 0.3, 0.3), beam(K, [sgn * pc, 0.35, -half], [sgn * pc, 0.35, half], 0.3, 0.3));   // talpszelemen a térdvonalon
      ring.push(beam(K, [-post, py, sgn * post], [post, py, sgn * post], 0.3, 0.36), beam(K, [sgn * post, py, -post], [sgn * post, py, post], 0.3, 0.36));   // szelemen-gyűrű
      for(const sz of [-1, 1]) posts.push(beam(K, [sgn * post, 0, sz * post], [sgn * post, py, sz * post], 0.32, 0.32));
    }
    if(ch){   // a kémény két csonkfő-gerendája (a külső oldalán)
      const hx = ch.x + Math.sign(ch.x) * (ch.w / 2 + 0.65), hz = ch.z + Math.sign(ch.z) * (ch.d / 2 + 0.65);
      hdr.push(beam(K, [ch.x - 1.3, yU(Math.abs(hz)) - 0.2, hz], [ch.x + 1.3, yU(Math.abs(hz)) - 0.2, hz], 0.2, 0.28), beam(K, [hx, yU(Math.abs(hx)) - 0.2, ch.z - 1.3], [hx, yU(Math.abs(hx)) - 0.2, ch.z + 1.3], 0.2, 0.28));
    }
    m.add([...hips, ...hdr].flat(), { color:T.heavy }); m.add(plates.flat(), { color:T.heavy }); m.add([...ring, ...posts].flat(), { color:T.heavy });
    const ties = [], h1 = 5.2, h2 = 5.55, L1 = yU(0) - 0.2 - h1, L2 = yU(0) - 0.2 - h2;   // fogópárok: a szarufák középvonaláig
    for(const x of [-sp, sp]) ties.push(beam(K, [x, h1, -L1], [x, h1, L1], 0.18, 0.34)); for(const z of [-sp, sp]) ties.push(beam(K, [-L2, h2, z], [L2, h2, z], 0.18, 0.34));
    m.add(ties.flat(), { color:T.tie });
    return m;
  }

  // ================= PADLÁSFÖDÉM-FOLT =================
  function atticFloorInsulation(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), W = o.w || 3, D = o.d || 2.4, n = Math.max(2, Math.round(W / 1.2) + 1), xs = Array.from({ length:n }, (_, i) => -W / 2 + 0.1 + i * (W - 0.2) / (n - 1)), gap = (W - 0.2) / (n - 1) - 0.16;
    m.add(slab(K, W, 0.04, D), { color:mix(P.soil, P.graphite, 0.5) });                                    // a lenti mennyezet: sötét üreg
    m.add(xs.map(x => shift(slab(K, 0.16, 0.36, D), x, 0.04, 0)).flat(), { color:T.heavy });               // gerendák
    if(o.insulated){
      m.add(xs.slice(1).map((x, i) => shift(block(K, gap + 0.02, 0.3, D - 0.04, 0.05), (x + xs[i]) / 2, 0.04, 0)).flat(), { color:T.batt });   // ásványgyapot-paplanok
      m.add([-0.45, 0.45].map(x => shift(slab(K, 0.7, 0.05, D - 0.1), x, 0.36, 0)).flat(), { color:T.floor });   // deszka-járda
      m.add([-0.95, 0.95].map(x => shift(slab(K, 0.12, 0.05, D - 0.1), x, 0.36, 0)).flat(), { color:T.rafter });   // járda-fogó lécek
    } else {
      m.add([[-0.85, 0.5, 0], [-0.1, 0.46, 4], [0.7, 0.5, -3]].map(([z, w, r]) => shift(K.box(W - 0.2 - Math.abs(r) * 0.05, 0.05, w), 0, 0.385, z * D / 2 + 0.1)).flat(), { color:T.floor });   // három kopott, hézagos deszka
    }
    return m;
  }

  // ================= PADLÁSFELJÁRÓ =================
  function atticHatch(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), lid = K.model(), ins = !!o.insulated, th = ins ? 0.22 : 0.05, lw = ins ? 1.16 : 1.1, ld = ins ? 0.76 : 0.72, open = !!o.open;
    m.add([shift(slab(K, 1.4, 0.1, 0.1), 0, 0, 0.45), shift(slab(K, 1.4, 0.1, 0.1), 0, 0, -0.45), shift(slab(K, 0.1, 0.1, 0.8), 0.65, 0, 0), shift(slab(K, 0.1, 0.1, 0.8), -0.65, 0, 0)].flat(), { color:T.rafter });   // keret
    m.add(slab(K, 1.2, 0.02, 0.8), { color:T.dark, t:[0, -0.01, 0] });                                    // sötét nyílás
    if(ins) m.add([shift(slab(K, 0.04, 0.03, 0.84), 0.62, 0.1, 0), shift(slab(K, 0.04, 0.03, 0.84), -0.62, 0.1, 0), shift(slab(K, 1.2, 0.03, 0.04), 0, 0.1, 0.42), shift(slab(K, 1.2, 0.03, 0.04), 0, 0.1, -0.42)].flat(), { color:P.graphite });   // tömítőcsík a keret tetején
    if(ins){ lid.add(block(K, lw, 0.09, ld, 0.02), { color:T.rafter, t:[0, th - 0.09, ld / 2] }); lid.add(slab(K, lw - 0.1, th - 0.09, ld - 0.1), { color:P.cream, t:[0, 0, ld / 2] }); }   // fa borítás felül + szigetelőlap alatta
    else lid.add([-0.25, 0, 0.25].map(z => shift(slab(K, lw, th, 0.22), 0, 0, ld / 2 + z)).flat(), { color:T.plank });   // három vékony deszka (a rés közöttük látszik)
    lid.add(beam(K, [-0.14, th + 0.03, ld - 0.14], [0.14, th + 0.03, ld - 0.14], 0.05, 0.05), { color:T.steel });   // húzófül
    m.merge(lid, { r:[open ? -72 : 0, 0, 0], t:[0, open ? 0.03 : 0, -ld / 2] });
    m.add([-0.5, 0.5].map(x => shift(slab(K, 0.12, 0.05, 0.12), x, 0.1, -0.44)).flat(), { color:T.steel });  // zsanérok
    if(open){   // lehajtható létra a nyíláson át: két szár és öt fok
      const a = x => [x, 0.1, -0.2], b = x => [x, -3.1, 0.7], r = [];
      for(const x of [-0.3, 0.3]) r.push(beam(K, a(x), b(x), 0.1, 0.1, [1, 0, 0]));
      for(let i = 0; i < 5; i++){ const t = 0.12 + i * 0.2, y = 0.1 - 3.2 * t, z = -0.2 + 0.9 * t; r.push(beam(K, [-0.3, y, z], [0.3, y, z], 0.08, 0.08)); }
      m.add(r.flat(), { color:T.plank });
    }
    return m;
  }

  // ================= TETŐABLAK =================
  function roofWindow(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model(), W = 1.5, D = 2.2, f = 0.16;
    m.add(shift(K.box(W + 0.5, 0.04, D + 0.5), 0, 0, 0), { color:T.steel, t:[0, -0.06, 0] });                    // cinklemez-kávaszegély
    m.add([shift(slab(K, W, 0.14, f), 0, 0, D / 2 - f / 2), shift(slab(K, W, 0.14, f), 0, 0, -D / 2 + f / 2), shift(slab(K, f, 0.14, D - 2 * f), W / 2 - f / 2, 0, 0), shift(slab(K, f, 0.14, D - 2 * f), -W / 2 + f / 2, 0, 0)].flat(), { color:T.rafter, t:[0, -0.07, 0] });
    m.add(slab(K, W - 2 * f, 0.03, D - 2 * f), { color:'glass:1', t:[0, -0.01, 0] });                             // üveg
    m.add(slab(K, 0.07, 0.05, D - 2 * f), { color:T.rafter, t:[0, -0.02, 0] });                                  // osztó
    m.add(slab(K, 0.3, 0.05, 0.06), { color:T.steel, t:[0, -0.07, D / 2 - 0.02] });                              // nyitófül
    return m;
  }

  // ================= NAPELEM-INVERTER (JAVASLAT) =================
  function solarInverter(K, o){
    o = o || {}; const P = pal(K, o), T = tones(P), m = K.model();
    m.add(block(K, 0.8, 0.8, 0.3, 0.04), { color:mix(P.graphite, P.cream, 0.62), t:[0, 0.8, 0.2] });           // test
    m.add([-0.28, 0, 0.28].map(x => shift(slab(K, 0.08, 0.6, 0.1), x, 0.9, 0.1)).flat(), { color:mix(P.graphite, P.cream, 0.4) });   // hűtőbordák a hátán
    m.add(slab(K, 0.5, 0.44, 0.03), { color:T.dark, t:[0, 1.0, 0.505] });                                       // előlap
    m.add(slab(K, 0.18, 0.8, 0.12), { color:P.cream, t:[0, 0, 0.06] });                                         // kábelcsatorna lefelé
    m.add(up(K, 0.05, 0.05, 0.02, 8), { color:o.on ? P.leafLight : mix(P.graphite, P.cream, 0.3), r:[90, 0, 0], t:[0, 1.2, 0.52] });   // állapotjelző fény
    m.add([-0.1, 0.1].map(x => shift(up(K, 0.025, 0.025, 0.3, 6), x, 0.7, 0.12)).flat(), { color:P.graphite, t:[0, 0, 0.2] });   // két kábel a doboz alól
    return m;
  }

  Object.assign(FM, { atticFrame, atticFloorInsulation, atticHatch, roofWindow, solarInverter });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

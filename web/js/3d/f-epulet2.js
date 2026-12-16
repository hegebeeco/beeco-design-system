// ============================================================
//  F ÉPÜLETEK II. – autóbeálló, napelem-mező, homlokzat-folt (F stílus, Méz és olíva). Az F_MODELS-be kerülnek.
//
//  Állapot: JAVASLAT – a Fenntartható otthonom épületei (docs/jatek-iranyelvek.md 4–4a., 7.). Lépték: a játék egysége (haz.json). Y fel, talp y = 0, az eleje +Z. Méz és kontúr nincs rajta.
//  carport opts: w (5,5), d (10,6), h (3,2: a tető tetejéig), posts (oszlop oldalanként, 3). Oldalanként `posts` négyzetes oszlop, talplemez, két hosszgerenda, kereszt-szarufák, lapos lemeztető peremmel. A haz.json 5-ös magassága NYITOTT (lásd a jelentést).
//  solarArray opts: cols (3), rows (2), tilt (a tető dőlése radiánban, 0), on (alapból false). Modul 2,0 × 1,4, köz 0,1. A mező az alsó (+Z) élén áll y = 0-n, a tilt a hátsó élt emeli; középpont X-ben 0.
//    on:false = tompa szürkéskék cellák, sötét keret · on:true = mélykék cellák, világos keret, kékes cellavonalak. A „hagyományos” (üres tető) állapotot a játék adja.
//  facadePatch opts: state 'cracked' | 'insulated', w (4), h (3), seed. FALRA szerelt: az origó a hátlap közepe (y = ±h/2), z = 0 a fal síkja, kifelé +Z. cracked: vékony (0,05), foltos, repedezett, téglás kopások és lepergett darabok · insulated: 0,12 vastag, sima, friss, lábazati sínnel és felső élprofillal.
//  Elemszám = model.add hívások (az azonos színű hasábok egy tömbbe gyűjtve): beálló 4 · napelem 4 (a belső modellben) · folt (cracked) 5, (insulated) 3.
//  Betöltési sorrend: 3d/f-modellek.js és f-epulet.js UTÁN. Node-ban require is elég.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-epulet2.js: előbb a 3d/f-modellek.js töltődjön be');
  if(!FM.epulet && node) require('./f-epulet.js');
  const { pal, shift, rng } = FM.shape, { pile } = FM.epulet;
  const mix = (a, b, k) => F().mix(a, b, k), deg = r => r * 180 / Math.PI;
  // z körül forgatott hasáb (repedés-szakasz, lepergett darab): középpont (cx, cy), hossz l (x-irány), magasság v, z-tartomány z0..z1
  const tilted = (K, l, v, z0, z1, ang, cx, cy) => { const c = Math.cos(ang), s = Math.sin(ang);
    return shift(K.box(l, v, z1 - z0), 0, 0, (z0 + z1) / 2).map(t => t.map(q => [q[0] * c - q[1] * s + cx, q[0] * s + q[1] * c + cy, q[2]])); };

  // ================= AUTÓBEÁLLÓ =================
  function carport(K, o){
    o = o || {}; const P = pal(K, o), INK = F().INK, w = o.w || 5.5, d = o.d || 10.6, h = o.h || 3.2, n = Math.max(2, Math.min(6, Math.round(o.posts || 3))), m = K.model(), p = pile(K);
    const post = mix(mix(P.pine, P.graphite, 0.5), INK, 0.1), wood = mix(P.wood, P.trunk, 0.4), sheet = mix(P.stone, P.graphite, 0.45), plate = mix(P.stone, P.graphite, 0.2);
    const xs = [-1, 1].map(s => s * (w / 2 - 0.35)), zs = Array.from({ length:n }, (_, i) => -d / 2 + 0.4 + (d - 0.8) * i / (n - 1));
    for(const x of xs) for(const z of zs){ p.box(post, x - 0.13, x + 0.13, 0.1, h - 0.55, z - 0.13, z + 0.13); p.box(plate, x - 0.24, x + 0.24, 0, 0.1, z - 0.24, z + 0.24); }
    for(const x of xs) p.box(wood, x - 0.12, x + 0.12, h - 0.55, h - 0.25, -d / 2 + 0.1, d / 2 - 0.1);
    for(const z of zs) p.box(wood, -w / 2 - 0.1, w / 2 + 0.1, h - 0.25, h - 0.09, z - 0.09, z + 0.09);
    for(const s of [-1, 1]) p.box(wood, -w / 2 - 0.25, w / 2 + 0.25, h - 0.3, h + 0.04, s * (d / 2 + 0.03) - 0.06, s * (d / 2 + 0.03) + 0.06);
    for(const x of xs) zs.forEach((z, i) => { for(const s of [-1, 1]) if(!(s < 0 && i === 0) && !(s > 0 && i === n - 1)) m.add(K.box(0.1, 0.1, 0.95), { color:wood, r:[-s * 45, 0, 0], t:[x, h - 0.9, z + s * 0.34] }); });   // könyökfák az oszlop és a szelemen között
    m.add(K.box(w + 0.37, 0.09, d + 0.3), { color:sheet, t:[0.055, h - 0.045, 0] });                                             // tetőlemez; a −X szélén az ereszcsatorna fut
    const nr = Math.max(4, Math.round(d / 0.75)), ridge = mix(sheet, P.cream, 0.22);
    for(let i = 0; i < nr; i++){ const z = -d / 2 - 0.15 + (d + 0.3) * (i + 0.5) / nr; p.box(ridge, -w / 2 - 0.13, w / 2 + 0.24, h, h + 0.035, z - 0.07, z + 0.07); }   // a trapézlemez bordái
    p.box(post, -w / 2 - 0.245, -w / 2 - 0.13, h - 0.16, h - 0.04, -d / 2 + 0.03, d / 2 - 0.03); p.box(post, -w / 2 - 0.24, -w / 2 - 0.14, 0, h - 0.16, zs[n - 1] - 0.05, zs[n - 1] + 0.05);   // ereszcsatorna + lefolyócső
    return p.flush(m);
  }

  // ================= NAPELEM-MEZŐ =================
  function solarArray(K, o){
    o = o || {}; const P = pal(K, o), INK = F().INK, cols = Math.max(1, Math.min(6, Math.round(o.cols || 3))), rows = Math.max(1, Math.min(4, Math.round(o.rows || 2))), tilt = o.tilt || 0, on = !!o.on;
    const MW = 2.0, ML = 1.4, G = 0.1, W = cols * (MW + G) - G, D = rows * (ML + G) - G, p = pile(K), flat = K.model();
    const cell = on ? mix(P.binBlue, INK, 0.9) : mix(mix(P.binBlue, P.graphite, 0.55), P.stone, 0.12), frame = on ? mix(P.stone, P.cream, 0.5) : mix(P.graphite, P.stone, 0.25);
    const line = on ? mix(cell, P.binBlue, 0.25) : mix(cell, INK, 0.25), rail = mix(P.graphite, INK, 0.3), fine = cols * rows <= 12;
    for(let r = 0; r < rows; r++){
      const z1 = -r * (ML + G), z0 = z1 - ML;
      for(const f of [0.2, 0.8]) p.box(rail, -W / 2 - 0.1, W / 2 + 0.1, 0, 0.08, z0 + ML * f - 0.05, z0 + ML * f + 0.05);
      for(let c = 0; c < cols; c++){
        const x0 = -W / 2 + c * (MW + G), x1 = x0 + MW; p.box(frame, x0, x1, 0.08, 0.2, z0, z1); p.box(cell, x0 + 0.07, x1 - 0.07, 0.2, 0.235, z0 + 0.07, z1 - 0.07);
        for(let k = 1; k < (fine ? 6 : 3); k++){ const x = x0 + 0.07 + (MW - 0.14) * k / (fine ? 6 : 3); p.box(line, x - 0.012, x + 0.012, 0.235, 0.25, z0 + 0.07, z1 - 0.07); }
        if(fine) p.box(line, x0 + 0.07, x1 - 0.07, 0.235, 0.25, (z0 + z1) / 2 - 0.012, (z0 + z1) / 2 + 0.012);
      }
    }
    p.flush(flat);
    return K.model().merge(K.model().merge(flat, { r:[deg(tilt), 0, 0] }), { t:[0, 0, D * Math.cos(tilt) / 2] });
  }

  // ================= HOMLOKZAT-FOLT =================
  function facadePatch(K, o){
    o = o || {}; const P = pal(K, o), INK = F().INK, R = rng(o.seed || 3), w = o.w || 4, h = o.h || 3, m = K.model(), p = pile(K), x0 = -w / 2, y0 = -h / 2;
    if(o.state === 'insulated'){
      const render = mix(P.cream, P.stone, 0.25), joint = mix(render, INK, 0.1), rail = mix(P.graphite, P.stone, 0.45);
      m.add(K.chamferBox(w, h, 0.12, 0.02), { color:render, t:[0, 0, 0.06] });
      for(const f of [0.34, 0.67]) p.box(joint, x0 + 0.02, -x0 - 0.02, y0 + h * f - 0.012, y0 + h * f + 0.012, 0.115, 0.13);
      p.box(rail, x0 - 0.02, -x0 + 0.02, y0, y0 + 0.16, 0, 0.17); p.box(rail, x0, -x0, -y0 - 0.06, -y0 + 0.02, 0, 0.15);
      return p.flush(m);
    }
    const plaster = mix(P.cream, P.stone, 0.5), damp = mix(plaster, P.soil, 0.3), damp2 = mix(plaster, P.soil, 0.5), crack = mix(plaster, INK, 0.4), brick = mix(mix(P.red, P.soil, 0.5), plaster, 0.35), chip = mix(plaster, P.cream, 0.5);
    m.add(K.box(w, h, 0.05), { color:plaster, t:[0, 0, 0.025] });   // kopott vakolat, a fal színéhez közel
    const n = Math.max(3, Math.round(w / 0.6)), cw = w / n;          // felszívódó nedvesség a fal alján: lépcsős felső él, alul sötétebb
    for(let i = 0; i < n; i++){ const t = h * (0.22 + 0.16 * R()); p.box(damp, x0 + i * cw, x0 + (i + 1) * cw + 0.01, y0, y0 + t, 0.05, 0.06); p.box(damp2, x0 + i * cw, x0 + (i + 1) * cw + 0.01, y0, y0 + t * 0.45, 0.06, 0.066); }
    for(let c = 0; c < 2; c++){ let x = x0 + w * (0.25 + 0.45 * c + 0.1 * R()), y = y0 + h * (0.6 + 0.3 * R());              // két rövid hajszálrepedés
      for(let k = 0; k < 3; k++){ const dx = (k % 2 ? 1 : -1) * (0.06 + 0.08 * R()), dy = -h * 0.09, l = Math.hypot(dx, dy); p.tris(crack, tilted(K, l, 0.03, 0.062, 0.074, Math.atan2(dy, dx), x + dx / 2, y + dy / 2)); x += dx; y += dy; } }
    p.tris(brick, tilted(K, 0.26, 0.16, 0.05, 0.07, (R() - 0.5) * 0.4, x0 + w * (0.3 + 0.4 * R()), y0 + h * 0.5));   // egy lepergett folt, alóla a tégla
    for(let i = 0; i < 3; i++) p.box(chip, x0 + w * (0.1 + 0.8 * R()), x0 + w * (0.1 + 0.8 * R()) + 0.12, y0, y0 + 0.05, 0.05, 0.16);   // lepergett darabok a lábnál
    return p.flush(m);
  }

  Object.assign(FM, { carport, solarArray, facadePatch });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================
//  F ROVAR I. – MÉHEK – háziméh (dolgozó), földi poszméh (dolgozó), vörös faliméh (nőstény) F stílusban (Méz és olíva). Az F_MODELS-be kerülnek.
//  A katica és a nappali pávaszem: 3d/f-rovar2.js. Katalógus: 3d/katalogus-f-rovar.js.
//
//  Állapot: JAVASLAT – az arányok és a színek valódi fotók alapján (forráslista: docs/f-rovar-referenciak.md; a képek nincsenek a repóban).
//  Valódi fajok, NEM a beeco méhecske: arc (pupilla, mosoly) szándékosan nincs, a márkaméhet nem rajzoljuk újra.
//  LÉPTÉK: 1 egység = 0,5 m → 1 cm = 0,02 egység. Valódi méretben a méh 0,025 egység: a galéria és a nézegető ezért { s } nagyítással hívja (s:30 → 1 cm = 0,6 egység).
//  Tengelyek: Y fel, +Z = a fej (az orr), talp y = foot.
//  RÉSZEK { body, wingL, wingR, foot } – mint az EK_MODELS.bee: az origó a SZÁRNY-ZSANÉR (a tor teteje), a szárnyakat a Z tengely körül forgatva
//    csapkodtatod (wingL a +X oldalon: +, wingR: −); foot = a legalsó pont magassága (negatív): leültetéskor y − foot.
//    A szárny 'glass:1' színű: az F anyag áttetszőnek veszi (F_STYLE.material). A csíkok megépített gyűrűk (esztergált szelvények), nem festett minta.
//  Builderek: honeybee(K, o) · bumblebee(K, o) · masonBee(K, o).   opts: s (nagyítás, alap 1) · pollen (honeybee: virágporcsomó a hátsó lábon) · sweep (a szárny hátrahajlása fokban).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-modellek.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM) throw new Error('f-rovar.js: előbb a 3d/f-modellek.js töltődjön be');
  const { pal, rod, ico } = FM.shape, mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK;
  const CM = 0.02;   // 1 cm egységben

  // ---- közös rovar-segédek (a f-rovar2.js is használja: F_MODELS.shape.bug) ----
  // ellipszoid: 80 lapú (vagy kicsiben 20 lapú) szabályos gömb, tengelyenként nyújtva – a szerves forma szabálya szerint
  const ell = (m, K, rx, ry, rz, c, t, d, r) => m.add(ico(K, 1, d == null ? 1 : d), { color:c, s:[rx, ry, rz], t, r });
  // potroh-szelvény: rövid, esztergált gyűrű a Z tengely mentén (z0 elöl, z1 hátul; r0, r1 a két vég sugara, sq = a függőleges lapítás)
  function band(m, K, z0, z1, r0, r1, sq, c, y){
    const h = Math.abs(z0 - z1), prof = [[r1, -h / 2], [Math.max(r0, r1) * 1.03, 0], [r0, h / 2]];
    m.add(K.lathe(prof, 8), { color:c, r:[90, 0, 0], s:[1, 1, sq], t:[0, y, (z0 + z1) / 2] });
  }
  // láb: comb (ki és le) + lábszár (le a talajig); a = tapadás, side = ±1, reach = oldalra, back = előre(+)/hátra(−), ground = a talp y-ja
  function leg(m, K, a, side, reach, back, ground, r, c){
    const knee = [a[0] + side * reach * 0.62, a[1] + (a[1] - ground) * 0.18, a[2] + back * 0.45], foot = [a[0] + side * reach, ground, a[2] + back];
    rod(m, K, a, knee, r, 5, c); rod(m, K, knee, foot, r * 0.8, 5, c);
  }
  // szárny: lapos, kihúzott sokszög (x = a szárny hossza, y = előre/hátra), vízszintesre fektetve, sweep fokkal hátrahajlítva, kissé felemelve
  function wing(m, K, poly, len, side, sweep, lift, z, c){
    m.add(K.extrude(poly.map(([x, y]) => [x * len, y * len]), len * 0.012), { color:c, s:[side, 1, 1], r:[90, side * sweep, side * lift], t:[0, 0, z] });
  }
  const FORE = [[0, 0.03], [0.2, 0.07], [0.5, 0.06], [0.78, 0.01], [1, -0.08], [0.94, -0.17], [0.62, -0.25], [0.3, -0.2], [0.06, -0.08]];   // méh-elülső szárny (hossz = 1)
  const HIND = [[0, 0.02], [0.3, 0.04], [0.62, 0.0], [0.72, -0.07], [0.55, -0.15], [0.24, -0.14], [0.04, -0.06]];                     // hátsó szárny
  const bug = { CM, ell, band, leg, wing, FORE, HIND };

  // ---- a méh-váz: fej, tor, potroh-szelvények, 6 láb, csápok, 2 + 2 szárny. A spec méretei cm-ben, a szín a P palettából számolt ----
  function bee(K, o, spec){
    o = o || {}; const s = (o.s || 1) * CM, q = v => v * s, body = K.model(), wingL = K.model(), wingR = K.model(), c = spec.color;
    const tR = q(spec.thorax), y0 = -tR * 0.92;                                 // a tor közepe a zsanér alatt
    const ground = y0 - tR * spec.stance, hR = q(spec.head);
    ell(body, K, tR, tR * 0.92, tR * 1.05, c.thorax, [0, y0, 0]);                  // tor
    if(c.collar) band(body, K, tR * 1.05, tR * 0.2, tR * 0.9, tR * 1.02, 0.94, c.collar, y0);   // poszméh: sárga gallér a tor elején
    ell(body, K, hR, hR * 0.95, hR * 0.72, c.head, [0, y0 + tR * 0.05, tR * 1.02 + hR * 0.55]);   // fej
    for(const sx of [-1, 1]) ell(body, K, hR * 0.38, hR * 0.7, hR * 0.42, c.eye, [sx * hR * 0.78, y0 + tR * 0.12, tR * 1.02 + hR * 0.62], 0);   // összetett szemek
    if(spec.horns) for(const sx of [-1, 1]) body.add(K.cylinder(0, hR * 0.14, hR * 0.34, 7), { color:c.head, r:[-62, 0, 0], t:[sx * hR * 0.28, y0 - hR * 0.42, tR * 1.02 + hR * 1.12] });   // faliméh-nőstény: két kis szarv az arcon
    for(const sx of [-1, 1]){                                                       // csáp: tő + ostor, könyökben megtörve
      const a = [sx * hR * 0.26, y0 + hR * 0.32, tR * 1.02 + hR * 1.05], e = [sx * hR * 0.42, y0 + hR * 1.1, tR * 1.02 + hR * 1.35], t = [sx * hR * 0.9, y0 + hR * 1.4, tR * 1.02 + hR * 2.35];
      rod(body, K, a, e, hR * 0.07, 5, c.leg); rod(body, K, e, t, hR * 0.06, 5, c.leg);
    }
    let z = -tR * 0.85;                                                             // potroh: a tor mögött, szelvényenként
    const sq = spec.abdomenSq, yA = y0 - tR * 0.1;
    body.add(K.cylinder(tR * 0.22, tR * 0.22, tR * 0.4, 6), { color:c.thorax, r:[90, 0, 0], t:[0, yA, z] });   // nyél (a tor és a potroh között)
    z -= tR * 0.1;
    for(const [len, r0, r1, col] of spec.bands){ const L = q(len); band(body, K, z, z - L, q(r0), q(r1), sq, c[col], yA); z -= L; }
    for(const [k, zz, back, reach] of [[0, 0.55, 0.9, 1.15], [1, 0, -0.1, 1.3], [2, -0.55, -1.25, 1.35]]) for(const sx of [-1, 1])   // 3 pár láb
      leg(body, K, [sx * tR * 0.42, y0 - tR * 0.7, zz * tR], sx, reach * tR, back * tR, ground, tR * spec.legR, c.leg);
    if(o.pollen) for(const sx of [-1, 1]) ell(body, K, tR * 0.24, tR * 0.3, tR * 0.36, c.pollen, [sx * tR * 1.05, ground + (y0 - tR * 0.7 - ground) * 0.45, -tR * 1.45], 0);
    const sweep = o.sweep == null ? spec.sweep : o.sweep, wl = q(spec.wing);
    for(const [m, sd] of [[wingL, 1], [wingR, -1]]){ wing(m, K, FORE, wl, sd, sweep, 9, -tR * 0.12, 'glass:1'); wing(m, K, HIND, wl * 0.68, sd, sweep + 10, 7, -tR * 0.55, 'glass:1'); }
    return { body, wingL, wingR, foot:ground };
  }

  // színek: a Méz és olíva szerepeiből keverve (a méz-sárga #FECF39 a kiemelésé: a rovar csíkja tompított borostyán, nem méz)
  function honeybee(K, o){
    const P = pal(K, o), ink = INK(), dark = mix(P.trunk, ink, 0.55);
    return bee(K, o, { thorax:0.2, head:0.16, wing:0.9, stance:1.15, legR:0.07, abdomenSq:0.9, sweep:38,
      color:{ thorax:mix(P.trunk, P.wood, 0.4), head:dark, eye:mix(dark, ink, 0.5), leg:dark, amber:mix(P.orange, P.wood, 0.45), stripe:mix(P.trunk, ink, 0.35), pollen:P.orange },
      bands:[[0.13, 0.17, 0.2, 'amber'], [0.06, 0.2, 0.2, 'stripe'], [0.11, 0.2, 0.19, 'amber'], [0.06, 0.19, 0.17, 'stripe'], [0.1, 0.17, 0.13, 'amber'], [0.06, 0.13, 0.09, 'stripe'], [0.08, 0.09, 0.0, 'stripe']] });
  }
  function bumblebee(K, o){
    const P = pal(K, o), ink = INK(), black = mix(P.graphite, ink, 0.45), yellow = mix(P.honey, P.wood, 0.45);
    return bee(K, o, { thorax:0.3, head:0.2, wing:1.1, stance:0.95, legR:0.09, abdomenSq:0.88, sweep:44,
      color:{ thorax:black, collar:yellow, head:black, eye:mix(black, ink, 0.5), leg:black, black, yellow, tail:mix(P.cream, P.stone, 0.4) },
      bands:[[0.14, 0.24, 0.31, 'black'], [0.16, 0.31, 0.32, 'yellow'], [0.14, 0.32, 0.29, 'black'], [0.12, 0.29, 0.22, 'black'], [0.12, 0.22, 0.12, 'tail'], [0.07, 0.12, 0.0, 'tail']] });
  }
  function masonBee(K, o){
    const P = pal(K, o), ink = INK(), black = mix(P.trunk, ink, 0.7), ginger = mix(P.orange, P.trunk, 0.35);
    return bee(K, o, { thorax:0.19, head:0.17, wing:0.75, stance:1.05, legR:0.08, abdomenSq:0.86, sweep:40, horns:true,
      color:{ thorax:mix(black, P.trunk, 0.35), head:black, eye:mix(black, ink, 0.4), leg:black, ginger, gingerDk:mix(ginger, ink, 0.25) },
      bands:[[0.12, 0.18, 0.22, 'ginger'], [0.1, 0.22, 0.22, 'ginger'], [0.1, 0.22, 0.2, 'gingerDk'], [0.1, 0.2, 0.15, 'ginger'], [0.08, 0.15, 0.0, 'gingerDk']] });
  }

  Object.assign(FM, { honeybee, bumblebee, masonBee });
  Object.defineProperty(FM.shape, 'bug', { value:bug });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

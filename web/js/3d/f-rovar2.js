// ============================================================
//  F ROVAR II. – hétpettyes katica és nappali pávaszem (lepke) F stílusban (Méz és olíva). Az F_MODELS-be kerülnek. A méhek: 3d/f-rovar.js (előbb töltődjön be).
//
//  Állapot: JAVASLAT – az arányok és a színek valódi fotók alapján (docs/f-rovar-referenciak.md). Lépték, tengelyek, RÉSZEK: mint az f-rovar.js-ben.
//  A pöttyök és a szemfoltok megépített, kissé kiemelkedő lapok és dudorok – nem festett minta.
//  ladybird(K, o): RÉSZEK { body, wingL, wingR, foot } – a szárny itt a két szárnyfedő (pöttyökkel): Z körül forgatva nyílik. opts: s.
//  peacock(K, o): RÉSZEK { body, wingL, wingR, foot } – kiterített szárny (napozó lepke, felülről a szemfoltok látszanak); opts: s · fold (0 = kiterítve … 1 = felcsukva, a szárny alja látszik).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const FM = root.F_MODELS || (node ? require('./f-rovar.js') : null), F = () => root.F_STYLE || (node ? require('./f-stilus.js') : null);
  if(!FM || !FM.shape.bug) throw new Error('f-rovar2.js: előbb a 3d/f-rovar.js töltődjön be');
  const { pal, rod, ico } = FM.shape, { CM, ell, leg } = FM.shape.bug, mix = (a, b, k) => F().mix(a, b, k), INK = () => F().INK;

  // ---------------- HÉTPETTYES KATICA (Coccinella septempunctata): 7 mm hosszú, 5,5 széles, kupola. Piros szárnyfedő, 3 + 3 + 1 fekete pötty, fekete előtor fehér sarokfolttal
  function ladybird(K, o){
    o = o || {}; const P = pal(K, o), ink = INK(), s = (o.s || 1) * CM, q = v => v * s, black = mix(P.graphite, 0x1E1B26, 0.75), red = P.red, white = P.cream;
    const body = K.model(), wingL = K.model(), wingR = K.model(), a = q(0.17), b = q(0.2), c = q(0.27), ground = -b * 1.05;
    // a szárnyfedő ellipszoid felülete egy irányban (u = oldalra 0…1, v = hosszában −1 hátul … 1 elöl)
    const on = (sd, u, v, k) => { const x = u, z = v, y = Math.sqrt(Math.max(0.04, 1 - x * x - z * z)); return [sd * (a * 0.55 + a * x), b * y * k - b * 0.1, -c * 0.5 + c * z]; };
    for(const [m, sd] of [[wingL, 1], [wingR, -1]]){
      ell(m, K, a, b, c, red, [sd * a * 0.55, -b * 0.1, -c * 0.5]);                                    // szárnyfedő (fél kupola)
      for(const [u, v, r] of [[0.15, 0.55, 0.4], [0.55, 0.05, 0.42], [0.2, -0.5, 0.36]]) ell(m, K, a * r * 0.55, b * r * 0.2, a * r * 0.55, black, on(sd, u, v, 0.97), 0);   // 3 pötty fedőnként
    }
    ell(body, K, a * 0.22, b * 0.25, a * 0.25, black, [0, b * 0.6, -c * 0.02], 0);                    // a 7. pötty: a pajzsocskán, középen
    ell(body, K, a * 1.3, b * 0.5, c * 0.95, black, [0, -b * 0.55, -c * 0.45]);                      // has (alul, fekete)
    ell(body, K, a * 0.95, b * 0.45, c * 0.26, black, [0, -b * 0.12, c * 0.5]);                       // előtor (a szárnyfedő elé simul)
    for(const sx of [-1, 1]) ell(body, K, a * 0.2, b * 0.18, c * 0.13, white, [sx * a * 0.78, -b * 0.16, c * 0.66], 0);   // fehér folt az előtor két első sarkán (kicsi, oldalt: ne nézzen ki szemnek)
    ell(body, K, a * 0.5, b * 0.32, c * 0.18, black, [0, -b * 0.32, c * 0.74]);                       // fej (az előtor alá húzva)
    for(const sx of [-1, 1]) rod(body, K, [sx * a * 0.25, -b * 0.3, c * 0.88], [sx * a * 0.6, -b * 0.1, c * 1.12], a * 0.05, 5, black);   // rövid csáp
    for(const [zz, back] of [[0.45, 0.5], [0, -0.05], [-0.45, -0.6]]) for(const sx of [-1, 1]) leg(body, K, [sx * a * 0.7, -b * 0.75, zz * c], sx, a * 0.95, back * c, ground, a * 0.07, black);
    return { body, wingL, wingR, foot:ground };
  }

  // ---------------- NAPPALI PÁVASZEM (Aglais io): 5,5 cm szárnyfesztáv. Rozsdavörös szárny, sötét szegély, elöl kék-sárga, hátul kék pettyes fekete szemfolt; a szárny alja sötét
  const FOREW = [[0, 0], [0.18, 0.16], [0.55, 0.3], [0.86, 0.36], [1, 0.3], [0.97, 0.1], [0.85, -0.06], [0.55, -0.14], [0.2, -0.12]];   // elülső szárny (x = kifelé, y = előre), hossz = 1
  const HINDW = [[0, -0.02], [0.24, 0.0], [0.62, -0.06], [0.82, -0.2], [0.78, -0.42], [0.6, -0.62], [0.32, -0.66], [0.12, -0.5], [0, -0.26]];
  const disc = (n, r) => Array.from({ length:n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);
  function peacock(K, o){
    o = o || {}; const P = pal(K, o), ink = INK(), s = (o.s || 1) * CM, q = v => v * s, fold = Math.max(0, Math.min(1, o.fold || 0));
    const rust = mix(P.red, P.trunk, 0.22), edge = mix(P.trunk, ink, 0.45), black = mix(P.graphite, ink, 0.6), blue = 0x6F8FC2, cream = P.cream, under = mix(P.trunk, ink, 0.25);
    const body = K.model(), wingL = K.model(), wingR = K.model(), L = q(2.6), th = L * 0.016;
    const R = q(0.16), ground = -R * 2.6;
    ell(body, K, R, R, R * 2.0, edge, [0, -R, 0.2 * R]);                                                // tor (szőrös, sötét)
    ell(body, K, R * 0.8, R * 0.8, R * 3.4, edge, [0, -R * 1.1, -R * 4.6]);                            // potroh
    ell(body, K, R * 0.85, R * 0.8, R * 0.8, edge, [0, -R * 0.95, R * 2.6]);                           // fej
    for(const sx of [-1, 1]){ rod(body, K, [sx * R * 0.3, -R * 0.5, R * 3.1], [sx * R * 2.4, R * 2.6, R * 10.5], R * 0.11, 5, black); ell(body, K, R * 0.24, R * 0.24, R * 0.55, black, [sx * R * 2.45, R * 2.65, R * 10.7], 0); }   // bunkós csáp
    for(const [zz, back] of [[1.2, 1.6], [0, -0.4], [-1.1, -1.9]]) for(const sx of [-1, 1]) leg(body, K, [sx * R * 0.5, -R * 1.6, zz * R], sx, R * 2.6, back * R, ground, R * 0.12, black);
    // egy szárnyfél: alaplap + szegély + szemfolt-rétegek; a rétegek kissé a lap fölött (felülről látszanak). up = a szárny felső oldala
    const layer = (m, poly, c, z, sd) => m.add(K.extrude(poly.map(([x, y]) => [x * L, y * L]), th), { color:c, s:[sd, 1, 1], t:[0, 0, z] });
    for(const [m, sd] of [[wingL, 1], [wingR, -1]]){
      const w = K.model();
      layer(w, FOREW, rust, 0, 1); layer(w, HINDW, rust, 0, 1);
      layer(w, FOREW.map(([x, y]) => [x * 1.04 - 0.02, y * 1.06 - 0.01]), edge, -th * 0.9, 1);           // sötét szegély (alul kilóg)
      layer(w, HINDW.map(([x, y]) => [x * 1.04 - 0.01, y * 1.05]), edge, -th * 0.9, 1);
      for(const [cx, cy, rr, col] of [[0.74, 0.17, 0.14, black], [0.74, 0.17, 0.1, blue], [0.75, 0.18, 0.055, cream], [0.52, 0.23, 0.07, cream]]) layer(w, disc(8, rr).map(([x, y]) => [x + cx, y + cy]), col, th * 0.9, 1);   // elülső szemfolt + krém folt a szegélyen
      for(const [cx, cy, rr, col] of [[0.5, -0.42, 0.17, black], [0.5, -0.42, 0.1, blue], [0.5, -0.42, 0.05, black]]) layer(w, disc(8, rr).map(([x, y]) => [x + cx, y + cy]), col, th * 0.9, 1);   // hátsó szemfolt
      layer(w, FOREW.map(([x, y]) => [x * 0.96 + 0.01, y * 0.96]), under, -th * 1.6, 1); layer(w, HINDW.map(([x, y]) => [x * 0.96 + 0.01, y * 0.96]), under, -th * 1.6, 1);   // a sötét alsó oldal
      // vízszintesre fektetve (x kifelé, a szárny eleje +Z), fold szerint felcsukva (Z körül, a test fölé)
      m.merge(w, { s:[sd, 1, -1], r:[90, 0, sd * (6 + fold * 80)], t:[0, 0, R * 0.6] });
    }
    return { body, wingL, wingR, foot:ground };
  }

  Object.assign(FM, { ladybird, peacock });
  if(node) module.exports = FM;
})(typeof window !== 'undefined' ? window : globalThis);

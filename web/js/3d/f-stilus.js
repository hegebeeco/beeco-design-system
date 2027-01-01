// ============================================================
//  F STÍLUS – „low poly, Méz és olíva”: választható 3D-megjelenés a B szint (docs/rajzolas.md) mellé. Leírás: docs/3d-vilag.md 9.
//
//  Állapot: JAVASLAT (docs/javaslatok/44-f-stilus-3d.md). A meglévő játékokon semmi nem változik: aki nem hívja, nem kapja.
//
//  Mit ad:
//   • F_STYLE.K              a MODEL-lel azonos készlet F szabályokkal: henger és forgástest legfeljebb 8 oldal, kúp 7,
//                            a gömb szabályos ikoszaéder-gömb (80 lap, kicsiben 20); a színnevek a Méz és olíva palettára mutatnak
//   • F_STYLE.material(THREE)  lapos árnyalású, matt anyag (toThree({ material }) – az F_STYLE.K modelljei alapból ezt kapják)
//   • F_STYLE.lights(THREE, scene, { cameraAz, center, radius })   az egyetlen fénybeállítás: alacsony, meleg nap, lilás visszfény
//   • F_STYLE.reskin(() => SZ_MODELS.bin(MODEL, 'papir', MODEL.hexOf('blue:1')))   egy MEGLÉVŐ modell F-ben (oldalszám, paletta)
//   • F_STYLE.palette(season)  a színszerepek: 'osz' és 'tel' csak a füvet és a lombot hangolja át, a fenyő olíva marad
//  Saját F tárgyak: 3d/f-modellek.js (F_MODELS). Kell hozzá: js/art/art.js, js/art/model-kit.js (+ js/ds.js az átszínezéshez).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  let held = null;   // átöltöztetés közben a valódi MODEL (a globális ilyenkor az F készlet)
  const base = () => held || root.MODEL || (node ? require('../art/model-kit.js') : null);
  const art = () => (typeof ART !== 'undefined' ? ART : (node ? require('../art/art.js') : null));
  const ds = () => (typeof DS !== 'undefined' ? DS : (node ? require('../ds.js') : null));

  // ---- 1. Paletta: színszerep → szín (Méz és olíva). Tónus: 0 fény = +40% krém · 1 alap · 2 árnyék = +35% tinta · 3 mély = +62% tinta ----
  const CREAM = 0xFFF8E7, INK = 0x3F3A5C, LIGHT_MIX = 0.4, SHADE_MIX = 0.35, DEEP_MIX = 0.62;
  const BASE = { honey:0xFECF39, grass:0xA8C64A, leafLight:0xC8D645, leaf:0x7E9A3A, forest:0x4A6426, pine:0x4A6426, pineLight:0x5C772D,
    trunk:0x5D300F, soil:0x7A4A1F, wood:0xE0A53C, stone:0xEDE3C8, water:0x92DDEA, sky:0xD2FAFC, blossom:0xFECF39, red:0xD9482B, orange:0xF58A1F,
    cream:0xFFF8E7, graphite:0x4A4A4A, white:0xFFFFFF, binYellow:0xF6C21C, binBlue:0x4FB7D0 };
  const SEASONS = {   // csak a fű és a lomb változik
    osz:{ grass:0xC4B24C, leafLight:0xFECF39, leaf:0xE8982C, forest:0xB45E26 },
    tel:{ grass:0xF4F1E6, leafLight:0xE4E6D2, leaf:0x9CAA78, forest:0x7F8C5E },
  };
  const mix = (a, b, t) => { const c = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (c(16) << 16) | (c(8) << 8) | c(0); };
  const tone = (hex, t, k = 1) => t === 0 ? mix(hex, CREAM, LIGHT_MIX * k) : t === 2 ? mix(hex, INK, SHADE_MIX * k) : t === 3 ? mix(hex, INK, DEEP_MIX * k) : hex;   // k < 1: szelídebb lépcső
  const palette = season => Object.assign({}, BASE, SEASONS[season] || {});

  // ---- 2. Szabályok (a docs/3d-vilag.md 9. pont számai – a teszt és a galéria is innen olvassa) ----
  const RULES = { cylinderSides:8, coneSides:7, torusTube:5, sphereFaces:80, smallSphereFaces:20,
    tile:{ hero:1, companions:2, small:3, scatter:5 }, tris:{ min:8, max:2000, sceneMax:8000 } };

  // ---- 3. Fény: a nap a kamerától balra, alacsonyan; a visszfény lilás (a mérték a Mozgókönyv F változatából) ----
  const LIGHT = { sunColor:0xFFF4E0, sun:0.76, hemiSky:0xF6F7FF, hemiGround:0xA9A4DC, hemi:0.24, fill:0.1, sunSide:-75, sunEl:43, shadowRadius:3.5 };

  // ---- 4. Ikoszaéder-gömb: 20 lap (detail 0) vagy 80 lap (detail 1); szabályos, soha nem gyűrt ----
  function icosphere(r, detail){
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(f => f.map(i => V[i]));
    const on = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l * r, p[1] / l * r, p[2] / l * r]; }, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    for(let d = 0; d < (detail || 0); d++){ const N = []; for(const [a, b, c] of F){ const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); N.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); } F = N; }
    return F.map(f => f.map(on));
  }

  // ---- 5. Színfeloldás ----
  //  'szerep' vagy 'szerep:tónus' → a fenti paletta; ART.MAT-anyag, ami nincs a palettában (pl. 'steel', 'purple') → a saját alapszíne, F tónusokkal;
  //  szám → marad (saját F tárgy), átszínezéskor a legközelebbi ismert forrásszín párja (a világosság arányát megtartva)
  const ALIAS = { leafLt:'leafLight', pineLt:'pineLight' };
  function named(c, pal, k){
    const [n0, t0] = String(c).split(':'), n = ALIAS[n0] || n0, t = t0 == null ? 1 : +t0;
    if(pal[n] != null) return tone(pal[n], t, k);
    const A = art(); if(!A || !A.MAT[n]) throw new Error('f-stilus: ismeretlen szín: ' + n0);
    return tone(parseInt(A.MAT[n][1].slice(1), 16), t, k);
  }
  const lum = h => 0.299 * ((h >> 16) & 255) + 0.587 * ((h >> 8) & 255) + 0.114 * (h & 255);
  const dist = (a, b) => Math.hypot(((a >> 16) & 255) - ((b >> 16) & 255), ((a >> 8) & 255) - ((b >> 8) & 255), (a & 255) - (b & 255));
  const WORLD_ROLE = { grass:'grass', grassPaint:'grass:2', grassTuft:'leaf', islandSide:'honey', islandBase:'honey:2', soil:'soil', woodRim:'wood', fence:'wood:0', trunk:'trunk',
    foliage:'leaf', foliageLight:'leafLight', bush:'leaf', stem:'forest', leafPile:'wood:2' };
  const refs = new Map(), RESKIN_TONE = 0.5;   // átöltöztetéskor a tónuslépcső fele akkora: a B builderek a tónust helyi színnek használják, F-ben az árnyékot a fény adja
  function refsFor(season, pal){   // forrásszín (ART.MAT minden tónusa, DS.world) → F szín; az F saját színei önmagukra mutatnak
    if(refs.has(season)) return refs.get(season);
    const R = new Map(), A = art(), D = ds();
    if(A) for(const m of Object.keys(A.MAT)) A.MAT[m].forEach((h, t) => R.set(parseInt(h.slice(1), 16), named(m + ':' + t, pal, RESKIN_TONE)));
    if(D && D.world) for(const k of Object.keys(WORLD_ROLE)) if(typeof D.world[k] === 'number') R.set(D.world[k], named(WORLD_ROLE[k], pal));
    for(const k of Object.keys(pal)) for(let t = 0; t < 4; t++){ const h = tone(pal[k], t); R.set(h, h); }
    refs.set(season, R); return R;
  }
  function remap(hex, season, pal){
    const R = refsFor(season, pal); if(R.has(hex)) return R.get(hex);
    let best = null, bd = 70; for(const [src, dst] of R){ const d = dist(hex, src); if(d < bd){ bd = d; best = [src, dst]; } }
    if(!best) return hex;                                             // ismeretlen tartalom-szín: marad
    const k = Math.max(0.7, Math.min(1.3, lum(hex) / Math.max(1, lum(best[0])))), c = s => Math.max(0, Math.min(255, Math.round(((best[1] >> s) & 255) * k)));
    return (c(16) << 16) | (c(8) << 8) | c(0);
  }

  // ---- 6. Anyag: lapos árnyalás, matt; egy kevés saját szín az árnyékos oldalon, hogy ne szürküljön be ----
  const glass = new Set();   // az üvegnek szánt színek (áttetsző marad)
  function material(THREE, o){
    const cache = new Map(), wire = !!(o && o.wireframe);
    return hex => { if(!cache.has(hex)) cache.set(hex, new THREE.MeshStandardMaterial(Object.assign({ color:hex, roughness:1, metalness:0, flatShading:true,
      emissive:hex, emissiveIntensity:0.08, wireframe:wire }, glass.has(hex) ? { transparent:true, opacity:0.5, depthWrite:false } : {}))); return cache.get(hex); };
  }

  // ---- 7. Fények: egyszer hívd; aim(közép, sugár, kameraIrány°) igazítja a jelenethez (a kamera iránya: 0° = +Z felől néz, 90° = +X felől) ----
  function lights(THREE, scene, o){
    o = o || {};
    const hemi = new THREE.HemisphereLight(LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemi), sun = new THREE.DirectionalLight(LIGHT.sunColor, LIGHT.sun), fill = new THREE.DirectionalLight(0xFFFFFF, LIGHT.fill);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = LIGHT.shadowRadius;
    scene.add(hemi, sun, sun.target, fill, fill.target);
    const rig = { hemi, sun, fill, aim(center, radius, cameraAz){
      const c = center || [0, 0, 0], R = radius || 10, cam = cameraAz == null ? 41 : cameraAz, rad = d => d * Math.PI / 180;
      const at = (az, el, k) => [c[0] + Math.sin(rad(az)) * Math.cos(rad(el)) * R * k, c[1] + Math.sin(rad(el)) * R * k, c[2] + Math.cos(rad(az)) * Math.cos(rad(el)) * R * k];
      sun.position.set(...at(cam + LIGHT.sunSide, LIGHT.sunEl, 3)); sun.target.position.set(...c); fill.position.set(...at(cam + 45, 30, 2)); fill.target.position.set(...c);
      const s = sun.shadow.camera; s.left = s.bottom = -R * 1.15; s.right = s.top = R * 1.15; s.near = 0.5; s.far = R * 7; s.updateProjectionMatrix(); return rig; } };
    return rig.aim(o.center, o.radius, o.cameraAz);
  }

  // ---- 8. A készlet F-ben: ugyanaz az API, mint a MODEL (a builderek K paramétere) ----
  function makeK(opts){
    opts = opts || {};
    const B = base(), season = SEASONS[opts.season] ? opts.season : '', pal = palette(season), cap = (n, max) => Math.max(3, Math.min(n || max, max));
    const made = opts.known || new Set();   // opts.known: a hívó több átszínezésen át őrzött, kész F színei · amit ez a készlet már kiadott, az kész F szín: merge-nél és hexOf → add útján nem színezzük át még egyszer
    const colorOf = c => {
      if(typeof c === 'number' || /^\d+$/.test(c)){ const n = +c; if(made.has(n) || !opts.reskin) return n; const r = remap(n, season, pal); made.add(r); return r; }
      const h = named(c, pal, opts.reskin ? RESKIN_TONE : 1); if(String(c).startsWith('glass')) glass.add(h); made.add(h); return h;
    };
    return Object.assign({}, B, { style:'F', season, icosphere,
      cylinder:(rTop, rBottom, h, seg) => B.cylinder(rTop, rBottom, h, cap(seg, rTop < 1e-9 || rBottom < 1e-9 ? RULES.coneSides : RULES.cylinderSides)),
      lathe:(profile, seg) => B.lathe(profile, cap(seg, RULES.cylinderSides)),
      sphere:(r, wSeg) => icosphere(r, (wSeg || 8) >= 7 ? 1 : 0),
      torus:(R, r, seg, tube) => B.torus(R, r, cap(seg, RULES.cylinderSides), cap(tube, RULES.torusTube)),
      hexOf:colorOf,
      model(){ const m = B.model(), add = m.add, toThree = m.toThree;
        m.add = (tris, o) => add(tris, Object.assign({}, o, { color:colorOf(o && o.color != null ? o.color : 'white:1') }));
        m.toThree = (THREE, o) => toThree(THREE, Object.assign({ material:material(THREE), castShadow:true, receiveShadow:true }, o));
        return m; },
    });
  }
  let K0 = null;
  // meglévő builder futtatása F-ben: a hívás idejére a MODEL globális az F készlet (a katalógus és a builderek ezt kapják), utána visszaáll
  function reskin(build, opts){
    const had = Object.prototype.hasOwnProperty.call(root, 'MODEL'), old = root.MODEL;
    const before = held; held = base(); root.MODEL = makeK(Object.assign({}, opts, { reskin:true }));
    try{ return build(root.MODEL); } finally { if(had) root.MODEL = old; else delete root.MODEL; held = before; }
  }

  const F_STYLE = { BASE, SEASONS, RULES, LIGHT, CREAM, INK, mix, tone, palette, icosphere, material, lights, reskin, isGlass:hex => glass.has(hex), withSeason:season => makeK({ season }),
    get K(){ return K0 || (K0 = makeK()); } };
  if(node){ module.exports = F_STYLE; return; }
  root.F_STYLE = F_STYLE;
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================
//  3D MODELL-KATALÓGUS – F pince II. (Méz és olíva): szelektív sarok és közmű-apróságok
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS). Builderek: 3d/f-pince6.js (szelektív sarok), 3d/f-pince7.js (falióra, biztosítéktábla, poroltó, padlólefolyó, vödör, vasalódeszka, hőszivattyú, kazánvezérlő, mobil klíma).
//  Lépték: 1 egység = 0,5 m. Falra szerelt / falnak döntött tárgynál a fal a −Z oldalon; az opciók leírása a builder-fájlok fejléc-kommentjében.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-pince2.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F pince II. (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('sortingstation', 'Szelektív sarok (rendezett ↔ rendetlen)', 'kb. 5,2 × 1,2 talp mindkét változatnál (X −2,6 … +2,6, Z −0,6 … +0,6). Rendezett: négy kuka a Szelektálj! színeivel (papír kék, műanyag+fém sárga, üveg zöld, vegyes szürke), domború piktogram a fedélen (lap, kör, háromszög, rombusz), felirat nélkül; mellette piros elemgyűjtő doboz és kötegelt karton. sorted:false: túltömött vegyes kuka nyitott fedéllel, zsákok, kilógó karton, szanaszét palackok. Díszlet + játéktárgy.',
      [fv('Rendezett', 'sortingStation'), fv('Rendetlen, túltömött', 'sortingStation', '{ sorted:false }')]),
    it('wallclock', 'Falióra', 'ø 0,72 × 0,1 (falra szerelt, origó = az óra közepe, z = 0 a fal síkja): sötét keret, krém számlap, négy jel, két mutató, piros középpont. Díszlet.', [fv('Alap', 'wallClock')]),
    it('fusebox', 'Biztosítéktábla (csukott fedéllel)', '0,64 × 0,22 × 0,8 (falra szerelt, origó = a doboz közepe, a védőcső fölfelé nyúlik y +0,4 … +0,9): fehér doboz és ajtólap, zsanérok, fogantyú, zöld jelzőfény, üres címke-sáv. Díszlet.', [fv('Alap', 'fuseBox')]),
    it('fireextinguisher', 'Poroltó fali tartón', '0,36 × 0,24 × 1,0 (falra szerelt, origó = a test alja a fal síkjában): mély piros test, sötét szelep és tömlő, manométer, két pánt a hátlapon. Díszlet.', [fv('Alap', 'fireExtinguisher')]),
    it('floordrain', 'Padlólefolyó rács', '0,6 × 0,6 × 0,05 (talp y = 0): világos acélkeret és léc-rács, alatta sötét akna. Díszlet.', [fv('Alap', 'floorDrain')]),
    it('bucketmop', 'Vödör felmosóval', '0,6 × 0,6 × 2,25 (talp y = 0): víz-kék vödör acél füllel, benne a felmosófej, a nyél a fal felé (−Z) dől. Díszlet.', [fv('Alap', 'bucketMop')]),
    it('ironingboard', 'Vasalódeszka vasalóval (nyitva ↔ összecsukva)', 'Nyitva 2,4 × 0,8 × 1,85: két A-láb, orrú lap, a vasaló a lapon. folded:true: a deszka a falnak dőlve (−Z a fal), a vasaló a padlón. Díszlet.',
      [fv('Nyitva', 'ironingBoard'), fv('Összecsukva, falnak döntve', 'ironingBoard', '{ folded:true }')]),
    it('heatpump', 'Hőszivattyú kültéri egysége', '1,9 × 0,7 × 1,46 (talp y = 0, a fal a z = 0 síkban): fehér ház két talpon, kerek ventilátor-rács, szervizfedél, a falba futó szigetelt cső. Játéktárgy (Fenntartható otthonom: futes_mod).', [fv('Alap', 'heatPump')]),
    it('heatingtimer', 'Kazánvezérlő (kézi ↔ programozható)', '0,32 × 0,24 × 0,05 (falra szerelt, origó = a hátlap közepe): kijelző egyetlen narancs sávval (mindig ugyanannyi) ↔ hat lépcsős zöld sávval (időprogram), tekerő, gombok. Játéktárgy (vezerles).', [fv('Kézi', 'heatingTimer'), fv('Programozható', 'heatingTimer', '{ program:true }')]),
    it('portableac', 'Mobil klíma kivezető csővel (megy ↔ áll)', '0,8 × 0,62 × 1,52 (talp y = 0, az eleje +Z): fehér test görgőkön, beszívó rács, kijelző, kifúvó lamellák; a cső hátul a falon fut fel az ablak-adapterig. Játéktárgy (klima).', [fv('Megy', 'portableAc', '{ on:true, hose:2.6 }'), fv('Áll', 'portableAc', '{ hose:2.6 }')]),
  );
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================
//  3D MODELL-KATALÓGUS – F háló és előszoba (Méz és olíva)
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS). Builderek: 3d/f-halo.js (ágy, éjjeliszekrény, komód), 3d/f-halo2.js (ruhásszekrény), 3d/f-eloszoba.js (állófogas, cipős szekrény, előszobai tükör). A *Rig builderek a kattintásra mozgó részeket adják (MOZGO-SZERZODES).
//  Lépték: 1 egység = 0,5 m. Falra szerelt / falnak döntött tárgynál a fal a −Z oldalon; az opciók leírása a builder-fájlok fejléc-kommentjében.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-halo.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F háló és előszoba (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('doublebed', 'Dupla ágy', '3,2 × 3,4 × 1,6 (X × Z × Y; a fejvég a falnál, −Z): dió keret, magas fejvég, matrac, krém paplan, felhajtott sáv, két párna, zsálya takaró a láb felé, díszpárna. opts.color: az ágynemű színe. Nem mozog. Díszlet.', [fv('Krém', 'doubleBed'), fv('Zsálya', 'doubleBed', "{ color:0xB2C07F }")]),
    it('nightstand', 'Éjjeliszekrény (fiók kattintásra)', '0,9 × 0,9 × 1,0 (a tetején lámpa és könyv, a lámpával 1,8): egy fiók + nyitott polc. Rig: nightstandRig → a fiók slide +Z 0,5 (pivot [0, 0.76, 0]). open:true = nyitott fiók. Díszlet + játéktárgy.', [fv('Csukva', 'nightstand'), fv('Fiók nyitva', 'nightstand', '{ open:true }')]),
    it('dresser', 'Komód (felső fiók kattintásra)', '1,6 × 0,75 × 1,35: három fiók, tetején képkeret, doboz, könyvek. Rig: dresserRig → a felső fiók slide +Z 0,5 (pivot [0, 1.095, 0]), benne hajtogatott ruha. Díszlet + játéktárgy.', [fv('Csukva', 'dresser'), fv('Felső fiók nyitva', 'dresser', '{ open:true }')]),
    it('wardrobe', 'Ruhásszekrény (két ajtó kattintásra)', '2,0 × 1,0 × 3,6 (opts.w: 2,6 a gyerekszobában): dió test, két ajtó süllyesztett betéttel; bent rúd vállfás ruhákkal és kosár, polc hajtogatott ruhával. Rig: wardrobeRig → doorL (pivot [−w/2, 0, 0.5], rot y −100°) és doorR (pivot [w/2, 0, 0.5], rot y +100°), kifelé nyílnak. Díszlet + játéktárgy.',
      [fv('Csukva', 'wardrobe'), fv('Nyitva', 'wardrobe', '{ open:true }'), fv('Széles (2,6), nyitva', 'wardrobe', '{ w:2.6, open:true }')]),
    it('coatrack', 'Állófogas (kattintásra billen)', '0,5 × 0,5 × 3,2: dió oszlop kerek talpon, négy akasztó, olíva és terrakotta kabát, krém sál, sötét kalap. Rig: coatRackRig → body = talp, parts[top] wobble z 6° (pivot [0, 0.1, 0]). open:true = a kilengés szélső állása. Díszlet + játéktárgy.', [fv('Álló', 'coatRack'), fv('Kilengve', 'coatRack', '{ open:true }')]),
    it('shoecabinet', 'Cipős szekrény (billenő ajtó)', '1,0 × 0,5 × 0,9 (opts.w): dió, két ferde polc három-három pár cipővel, elöl billenő ajtó; a padlón elöl egy pár cipő (Z +0,25 … +0,76). Rig: shoeCabinetRig → flap rot x +45° (pivot [0, 0.12, 0.25]). Díszlet + játéktárgy.', [fv('Csukva', 'shoeCabinet'), fv('Nyitva', 'shoeCabinet', '{ open:true }'), fv('Széles (1,4)', 'shoeCabinet', '{ w:1.4, open:true }')]),
    it('hallmirror', 'Előszobai tükör', '0,9 × 0,08 × 1,6 (origó = a közepe, a hátlap z = 0): dió keret, halvány kék-fehér tükörlap, két fénycsík, akasztó. Nem mozog. Díszlet.', [fv('Alap', 'hallMirror')]),
  );
})(typeof window !== 'undefined' ? window : globalThis);

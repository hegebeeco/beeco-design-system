// ============================================================
//  3D MODELL-KATALÓGUS – F lakás díszlet (Méz és olíva): kép, könyvek, váza, lábtörlő, fogas, cipők, fürdő-apróságok, párna, függő növény, szőnyeg, strandlabda, maci, kockák, gyümölcstál
//
//  A katalogus.js UTÁN töltődik be, és a listájához fűz (MODEL_CATALOG.LIST + GROUPS). Builderek: 3d/f-lakas-diszlet.js, 3d/f-lakas-diszlet2.js. Lépték: 1 egység = 0,5 m; az eleje +Z, falra szerelt tárgynál a fal a z = 0 síkban.
//  A strandlabda rigje: beachBallRig (spin x, 1 fordulat) – a „Gurul” nézet a labdát negyed fordulatnál mutatja. Az opciók a builder-fájlok fejléc-kommentjében.
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const C = root.MODEL_CATALOG || (node ? require('./katalogus.js') : null);
  if(!C) throw new Error('katalogus-f-lakas-diszlet.js: előbb a 3d/katalogus.js töltődjön be');
  const GROUP = 'F lakás díszlet (Méz és olíva)';
  const FM = () => root.F_MODELS, FK = () => root.F_STYLE.K;
  const fv = (label, name, args) => ({ label, call:'F_MODELS.' + name + '(F_STYLE.K' + (args ? ', ' + args : '') + ')', build:() => FM()[name](FK(), args ? new Function('return ' + args)() : undefined) });
  const turn = (label, k) => ({ label, call:'(() => { const r = F_MODELS.beachBallRig(F_STYLE.K), m = F_STYLE.K.model(); m.merge(r.body); m.merge(r.parts[0].model, { t:r.parts[0].pivot.slice(), r:[' + k * 360 + ', 0, 0] }); return m; })()', build:() => { const r = FM().beachBallRig(FK()), m = FK().model(), p = r.parts[0]; m.merge(r.body); m.merge(p.model, { t:p.pivot.slice(), r:[p.to * k * 360, 0, 0] }); return m; } });
  const it = (id, name, desc, variants) => ({ id:'f-' + id, group:GROUP, style:'F', name, desc, variants });
  C.GROUPS.push(GROUP);
  C.LIST.push(
    it('wallpicture', 'Fali kép (táj ↔ virág ↔ növény)', '1,14 × 0,06 × 0,89 (ORIGÓ = a kép közepe, hátlap z = 0): sötét dió keret, a motívum egyszerű lapokból; nincs felirat. opts { kind:\'landscape\'|\'flower\'|\'botanical\' }. Díszlet.',
      [fv('Táj', 'wallPicture', "{ kind:'landscape' }"), fv('Virág', 'wallPicture', "{ kind:'flower' }"), fv('Növény', 'wallPicture', "{ kind:'botanical' }")]),
    it('bookrow', 'Könyvsor két fekvő könyvvel', '0,87 × 0,21 × 0,35 (talp y = 0, a gerincek +Z felé): hat álló (az utolsó dől) és két fekvő könyv; opts { seed } a színsorrendhez. Díszlet.', [fv('Alap', 'bookRow'), fv('Másik sorrend', 'bookRow', '{ seed:11 }')]),
    it('vaseflowers', 'Váza virágokkal', '0,36 × 0,24 × 0,76 (talp y = 0): váza, négy virág, két levél; opts { seed } a virágszínek sorrendjéhez. Díszlet.', [fv('Alap', 'vaseFlowers'), fv('Másik színsorrend', 'vaseFlowers', '{ seed:9 }')]),
    it('doormat', 'Kókusz-lábtörlő (rombusz-minta)', '1,3 × 0,8 × 0,05 (talp y = 0): sötét kókuszrost, sötétebb szegély, háromszoros rombusz; méhsejt nincs. Díszlet.', [fv('Alap', 'doorMat')]),
    it('coatrail', 'Fogasléc két kabáttal', '1,46 × 0,24 × 1,23 (ORIGÓ = a léc közepe, hátlap z = 0; a kabátok −Y felé lógnak): léc, négy akasztó, terrakotta és olíva kabát, sapka, csíkos sál. Díszlet.', [fv('Alap', 'coatRail')]),
    it('bootpair', 'Csizma- és tornacipő-pár', '0,79 × 0,39 × 0,43 (talp y = 0, a lábfej +Z felé): olíva csizma pár és krém tornacipő pár, sötét talp. Díszlet.', [fv('Alap', 'bootPair')]),
    it('toothbrushcup', 'Fogkefés pohár', '0,34 × 0,12 × 0,33 (talp y = 0): zsálya pohár, két fogkefe, fekvő fogkrém (felirat nélkül). Díszlet.', [fv('Alap', 'toothbrushCup')]),
    it('bathmat', 'Fürdőszőnyeg (ovális)', '1,35 × 0,8 × 0,045 (talp y = 0): zsálya szőnyeg krém betéttel, nyolcszög-közelítésű ovális. Díszlet.', [fv('Alap', 'bathMat')]),
    it('toiletroll', 'WC-papír-tartó tekerccsel', '0,18 × 0,15 × 0,2 (ORIGÓ = a tartó közepe, hátlap z = 0, falra szerelt): sötét hátlap és két kar, krém tekercs, lelógó papírvég. Díszlet.', [fv('Alap', 'toiletRoll')]),
    it('cushionpair', 'Két díszpárna', '1,1 × 0,29 × 0,4 (talp y = 0 az ülésen, a teteje a helyi −Z felé dől): terrakotta és krém párna sávval. Díszlet.', [fv('Alap', 'cushionPair')]),
    it('hangingplant', 'Függő növény (makramé)', '0,69 × 0,62 × 1,44 (ORIGÓ = a cserép alja; a kötél y = 1,19-ig): terrakotta cserép, háromágú kötél, lombfej és három lecsüngő inda. Díszlet.', [fv('Alap', 'hangingPlant')]),
    it('roundrug', 'Kerek gyerekszőnyeg', 'ø 2 × 0,03 (talp y = 0): krém, mély terrakotta, zsálya, olíva és krém gyűrű. Díszlet.', [fv('Alap', 'roundRug')]),
    it('beachball', 'Strandlabda (gurul)', '≈ 0,33 × 0,38 × 0,4 (talp y = 0): hat gerezd négy színben. Rig: beachBallRig – id ball, pivot [0 · 0,2 · 0], spin x, to 1 (egy fordulat).', [fv('Alap', 'beachBall'), turn('Gurul (negyed fordulat)', 0.25)]),
    it('teddy', 'Maci sállal', '0,42 × 0,33 × 0,6 (talp y = 0): ülő barna mackó, krém pofa, terrakotta csíkos sál. Díszlet.', [fv('Alap', 'teddy')]),
    it('toyblocks', 'Játékkockák (mértani jellel)', '0,47 × 0,27 × 0,4 (talp y = 0): három kocka, a lapjukon kör, háromszög és kereszt; betű nincs. Díszlet.', [fv('Alap', 'toyBlocks')]),
    it('fruitbowl', 'Gyümölcstál', '0,42 × 0,42 × 0,26 (talp y = 0): krém tál, két alma, narancs, körte. Díszlet.', [fv('Alap', 'fruitBowl')]),
  );
})(typeof window !== 'undefined' ? window : globalThis);

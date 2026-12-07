// ============================================================
//  {{NEV}} — a 3D jelenet: F stílusú sziget, kamera, fény, koppintás-választó és a rajzoló-ciklus.
//  A játékmenet a js/jatek.js-ben van; innen csak ezt hívja: GameScene.create(host) → view.
//  Tárgyak: F_MODELS (js/3d/f-modellek.js) · mozgás: F_MOTION (js/3d/f-motion.js, docs/mozgas.md) · fény: F_STYLE.lights.
//  Rajzolás: csak futó körben fut a képkocka-hurok; szünetben és a kör vége után (ha már nem mozog semmi) áll.
// ============================================================
const GameScene = (function(){
  const FS = F_STYLE, M = F_MODELS, K = FS.K, rad = d => d * Math.PI / 180;
  const BASE_ASPECT = 812 / 375, AZ = 41, EL = 34, DIST = 18.5, CENTER = [0, 2.0, 0];   // a kamera az első fektetett próbaképernyőre méretezve
  const MIN_HIT_PX = 24;                                                                 // a találati kör sugara legalább ennyi: 48 px átmérő (a szabály: legalább 44)
  // a választható tárgyak: azonosító, hely, forgatás, lépték, építő. A kukák eleje a kamera felé néz.
  const FACE = rad(AZ);
  const ITEMS = [
    { id:'yellowBin', x:-0.9, z:0.9, ry:FACE, k:1.3, make:() => M.bin(K, { color:'binYellow', fill:0.5 }) },
    { id:'blueBin', x:0.8, z:0.2, ry:FACE, k:1.3, make:() => M.bin(K, { color:'binBlue', fill:0.25 }) },
    { id:'fruitTree', x:-1.55, z:-1.25, ry:0.3, k:1.15, make:() => M.tree(K, { fruit:true }) },
    { id:'pine', x:1.5, z:-1.65, ry:0, k:1.25, make:() => M.pine(K) },
    { id:'bush', x:-2.4, z:0.9, ry:0, k:1.5, make:() => M.bush(K) },
    { id:'flower', x:1.2, z:1.9, ry:0, k:2.1, make:() => M.flower(K, { color:'blossom' }) },
  ];

  function create(host, opts){
    opts = opts || {};
    const canvas = host.querySelector('canvas'), renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if(window.DS && DS.meter) DS.meter.watch(renderer);                                 // ?meter=1: a telefonos mérő látja a rajzolási hívásokat (docs/jatek-meres.md)
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, BASE_ASPECT, 0.1, 200), rig = FS.lights(THREE, scene), mat = FS.material(THREE);
    const mo = F_MOTION.create(), objects = {};
    const place = (model, x, z, ry, k) => { const g = model.toThree(THREE, { material:mat, castShadow:true, receiveShadow:true }); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(k); scene.add(g); return g; };
    place(M.tile(K), 0, 0, Math.PI / 6, 1);
    for(const it of ITEMS) objects[it.id] = place(it.make(), it.x, it.z, it.ry, it.k);
    for(const [x, z] of [[2.3, 0.9], [-0.6, -2.1], [-0.9, 2.2], [-2.0, 1.6]]) place(M.tuft(K), x, z, z, 1.5);   // díszítés: nem választható
    const SUN = new THREE.Color(FS.LIGHT.sunColor), WARM = new THREE.Color(DS.color.ember || DS.color.honey);

    // ---- méret és kamera: a sziget aránytartóan befér, fektetve és fekvő-szélesebb képernyőn is ----
    function layout(){
      const w = Math.max(host.clientWidth, 1), h = Math.max(host.clientHeight, 1), aspect = w / h, d = DIST * Math.min(2.2, Math.max(1, BASE_ASPECT / aspect));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = aspect;
      camera.position.set(CENTER[0] + Math.sin(rad(AZ)) * Math.cos(rad(EL)) * d, CENTER[1] + Math.sin(rad(EL)) * d, CENTER[2] + Math.cos(rad(AZ)) * Math.cos(rad(EL)) * d);
      camera.lookAt(...CENTER); camera.updateProjectionMatrix(); rig.aim(CENTER, 6, AZ); still();
    }

    // ---- a ciklus: 'run' = fut · 'pause' = áll · 'settle' = a kör vége után csak addig, amíg valami mozog ----
    let mode = 'pause', raf = 0, last = 0, phase = 0;
    const frame = now => {
      raf = 0; const dt = last ? Math.min((now - last) / 1000, 0.25) : 0; last = now;
      if(opts.onFrame && mode === 'run') opts.onFrame(dt);
      const more = mo.update(dt); renderer.render(scene, camera);
      if(mode === 'run' || (mode === 'settle' && more)) raf = requestAnimationFrame(frame); else last = 0;
    };
    const kick = () => { if(!raf) raf = requestAnimationFrame(frame); };
    function still(){ if(raf) return; renderer.render(scene, camera); }                // egyetlen állókép (átméretezés, fény váltás, bevezető)
    const setMode = m => { if(m === mode && (raf || m === 'pause')) return; mode = m; if(m === 'pause'){ cancelAnimationFrame(raf); raf = 0; last = 0; still(); } else { if(m === 'run') last = 0; kick(); } };

    // ---- koppintás: előbb sugár a tárgyra, ha nem talál, a legközelebbi tárgy képernyő-köre (legalább MIN_HIT_PX sugarú) ----
    const ray = new THREE.Raycaster(), v = new THREE.Vector3(), box = new THREE.Box3(), sph = new THREE.Sphere(), right = new THREE.Vector3();
    const ids = Object.keys(objects), groups = ids.map(id => objects[id]);
    const owner = o => { while(o && !groups.includes(o)) o = o.parent; return o ? ids[groups.indexOf(o)] : null; };
    function screenOf(id){                                                              // a tárgy közepe és találati sugara képernyő-képpontban (vászonhoz képest)
      const g = objects[id], r = canvas.getBoundingClientRect(); box.setFromObject(g); box.getBoundingSphere(sph);
      v.copy(sph.center).project(camera); const x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height;
      right.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(sph.radius).add(sph.center).project(camera);
      return { x:r.left + x, y:r.top + y, r:Math.max(MIN_HIT_PX, Math.abs((right.x - v.x) / 2 * r.width) * 0.6) };
    }
    function pick(cx, cy){
      const r = canvas.getBoundingClientRect(); ray.setFromCamera({ x:(cx - r.left) / r.width * 2 - 1, y:-((cy - r.top) / r.height * 2 - 1) }, camera);
      const hit = ray.intersectObjects(groups, true)[0]; if(hit) return owner(hit.object);
      let best = null, bestD = Infinity; for(const id of ids){ const s = screenOf(id), d = Math.hypot(cx - s.x, cy - s.y); if(d <= s.r && d < bestD){ best = id; bestD = d; } }
      return best;
    }

    layout(); if(window.ResizeObserver) new ResizeObserver(layout).observe(host); window.addEventListener('resize', layout);
    return { ids, pick, screenOf, renderer,
      run:() => setMode('run'), pause:() => setMode('pause'), settle:() => setMode('settle'), get mode(){ return mode; },
      hop:id => { mo.hop(objects[id]); if(mode !== 'pause') kick(); }, tilt:id => { mo.tilt(objects[id]); if(mode !== 'pause') kick(); },   // szünetben a mozdulat áll (az update-et a ciklus hívja)
      reset:() => { mo.clear(); still(); },
      setPhase:p => { if(p === phase) return; phase = p; rig.sun.color.copy(SUN).lerp(WARM, [0, 0.18, 0.42][p - 1]); rig.sun.intensity = FS.LIGHT.sun * [1, 0.95, 0.85][p - 1]; still(); } };
  }
  return { create, ITEMS };
})();

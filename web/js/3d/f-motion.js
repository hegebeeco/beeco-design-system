// ============================================================
//  F MOZGÁS – a 3D tárgyak mozgáskészlete: ugyanazok a szabályok minden játékban. Leírás: docs/mozgas.md, szabály: docs/jatek-iranyelvek.md 8.
//
//  Állapot: JAVASLAT (docs/javaslatok/47-mozgas-3d.md). A számok kiindulópontok: játékban nem próbáltuk ki, telefonon nem mértük.
//  A meglévő játékokon semmi nem változik: aki nem hívja, nem kapja.
//
//  Mit ad:
//   • F_MOTION.RULES                 az összes szám egy helyen (a teszt, a doksi és a bemutató oldal innen olvas)
//   • F_MOTION.ease                  { clamp01, backOut, spring, smooth }
//   • F_MOTION.still()               „Kevesebb mozgás” (body.reduce-motion vagy a rendszerbeállítás); node-ban mindig false
//   • const mo = F_MOTION.create({ still })   egy futtató jelenetenként; a still opcionális felülírás (függvény)
//   • mo.tap(obj) · mo.tilt(obj) · mo.hop(obj, { height })   egyszeri mozdulat: pattan („értettem”), billen („ez nem ide való”), ugrik (siker)
//   • mo.to(setter, from, to, { time })     rugós állapotváltás (megtelik, kinyílik): a setter minden képkockán megkapja az értéket
//   • mo.grow(obj) · mo.drop(obj, { height })   megjelenés: a növény kinő, a letett tárgy lehuppan
//   • mo.breathe(parts, { amount, period }) → stop()   a főszereplő lélegzik (az egyetlen végtelen hurok)
//   • mo.update(dt)                 a játék render-ciklusából hívd, másodperccel; igaz, amíg bármi mozog (igény szerinti rajzolásnál ez dönt)
//   • mo.rest(obj)                  újra rögzíti a nyugalmi helyzetet – hívd, ha a játék áthelyezte vagy átméretezte a tárgyat
//   • mo.clear()                    mindent lezár (a tárgyak alaphelyzetbe állnak, a Promise-ok teljesülnek) – jelenet lebontásakor, újraindításkor
//  Az egyszeri mozdulat Promise-t ad, ami a mozdulat végén teljesül; a breathe leállító függvényt. A mozdulat az update() hívásaival
//  halad: ha a játék szünetben nem hív update()-et, a mozdulat (és a Promise) is áll. Újraindításkor a tárgy előbb alaphelyzetbe áll.
//  Nyugalmi helyzet (lépték, y, z-forgás) tárgyonként az első mozdulatkor rögzül (userData.fMotion); a mozdulat végén pontosan oda áll
//  vissza. Tárgyat a visible-lel rejts el, ne nulla léptékkel: a nulla léptékű tárgyat a grow 1-es léptékűnek veszi.
//  Egy tárgyon egyszerre egy egyszeri mozdulat fut; ha a tárgy közben lélegzik is, a léptéket állító mozdulat (tap, grow, drop, a hop földet érése)
//  idejére a lélegzés nem látszik rajta. A rest()-et nyugalomban hívd: mozdulat vagy lélegzés közben a pillanatnyi léptéket rögzítené.
//  A lapok nem gyűrődnek: csak egész tárgyat vagy rész-csoportot mozgatunk, méretezünk, forgatunk, csúcsot soha.
//  Kell hozzá: semmi (a THREE-re csak a kapott objektumok miatt van szükség: scale, position.y, rotation.z, visible).
// ============================================================
(function(root){
  const node = typeof module !== 'undefined' && module.exports;
  const freeze = o => { Object.values(o).forEach(v => v && typeof v === 'object' && freeze(v)); return Object.freeze(o); };

  // ---- 1. Szabályok: minden szám itt (time = a mozdulat teljes hossza másodpercben, a lecsengéssel együtt) ----
  const RULES = freeze({
    tap:{ damp:6, freq:16, widen:0.08, squash:0.16, time:1.2 },                               // pattan = „értettem”
    tilt:{ damp:4, freq:13, angle:0.2, time:1.5 },                                            // billen = „ez nem ide való” (0,2 rad ≈ 11°)
    hop:{ air:0.42, height:0.5, land:{ damp:9, freq:20, widen:0.05, squash:0.1 }, time:1.1 },   // ugrik = siker
    change:{ time:0.5, overshoot:0.07 },                                                      // állapotváltás lépésenként (a túllendülés a backOut görbe tulajdonsága)
    grow:{ time:0.5 },                                                                        // kinő (növény)
    drop:{ fall:0.32, height:3.2, land:{ damp:9, freq:20, widen:0.07, squash:0.14 }, time:0.95 },   // lehuppan (letett tárgy)
    breathe:{ amount:0.04, freq:1.96, phase:1.1 },                                            // lélegzik: periódus ≈ 3,2 s (2π / freq)
  });

  // ---- 2. Görbék ----
  const clamp01 = u => u < 0 ? 0 : u > 1 ? 1 : u;
  const backOut = u => { u = clamp01(u) - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; };      // túllendülve érkezik (~7%)
  const spring = (u, damp, freq) => u <= 0 ? 0 : Math.exp(-damp * u) * Math.sin(freq * u);      // nyugalomból indul, kileng, elhal
  const smooth = u => { u = clamp01(u); return u * u * (3 - 2 * u); };
  const ease = { clamp01, backOut, spring, smooth };

  // ---- 3. Csökkentett mozgás: ugyanaz, mint a DS.motion ----
  const still = () => typeof document !== 'undefined' && !!document.body && (document.body.classList.contains('reduce-motion')
    || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches));

  // ---- 4. Nyugalmi helyzet ----
  function rest(obj){   // egyszer rögzítjük: így a nem 1 alap-léptékű tárgy is pontosan visszaáll
    const u = obj.userData || (obj.userData = {});
    return u.fMotion || (u.fMotion = { x:obj.scale.x, y:obj.scale.y, z:obj.scale.z, py:obj.position.y, rz:obj.rotation.z });
  }
  function restore(obj){ const r = rest(obj); obj.scale.set(r.x, r.y, r.z); obj.position.y = r.py; obj.rotation.z = r.rz; }
  function squash(obj, d, widen, flat){ const r = rest(obj); obj.scale.set(r.x * (1 + widen * d), r.y * (1 - flat * d), r.z * (1 + widen * d)); }

  // ---- 5. Futtató ----
  function create(opts){
    const tasks = new Map(), loops = new Set();   // tasks: kulcs (tárgy vagy setter) → futó egyszeri mozdulat
    const calm = () => (opts && typeof opts.still === 'function' ? opts.still : still)();
    const lastDone = Promise.resolve();

    // egyszeri mozdulat: apply(t) minden képkockán (t = másodperc), vége a time-nál; az új hívás a régit lezárja
    function run(key, time, apply, onEnd){
      const old = tasks.get(key); if(old){ tasks.delete(key); old.end(); }
      return new Promise(res => {
        const task = { t:0, time, apply, res, end(){ onEnd(); res(); } };
        tasks.set(key, task); apply(0);
      });
    }
    const body = obj => ({ end:() => restore(obj) });
    const oneShot = (obj, time, apply) => calm() ? lastDone : (restore(obj), run(obj, time, apply, body(obj).end));

    const mo = {
      get active(){ return tasks.size; },
      tap:obj => { const R = RULES.tap; return oneShot(obj, R.time, t => squash(obj, spring(t, R.damp, R.freq), R.widen, R.squash)); },
      tilt:obj => { const R = RULES.tilt; return oneShot(obj, R.time, t => { obj.rotation.z = rest(obj).rz + R.angle * spring(t, R.damp, R.freq); }); },
      hop(obj, o){
        const R = RULES.hop, L = R.land, peak = o && o.height != null ? o.height : R.height;
        return oneShot(obj, R.time, t => { const x = t / R.air;
          if(t < R.air){ obj.position.y = rest(obj).py + 4 * peak * x * (1 - x); return; }
          obj.position.y = rest(obj).py; squash(obj, spring(t - R.air, L.damp, L.freq), L.widen, L.squash); });
      },
      to(setter, from, to, o){
        const time = (o && o.time) || RULES.change.time;
        if(calm()){ setter(to); return lastDone; }
        return run(setter, time, t => setter(from + (to - from) * backOut(t / time)), () => setter(to));
      },
      grow(obj){
        const R = RULES.grow, r = rest(obj); if(!r.x && !r.y && !r.z) r.x = r.y = r.z = 1;   // nulla léptékkel elrejtett tárgy: 1-re nő
        if(calm()){ restore(obj); obj.visible = true; return lastDone; }
        const p = run(obj, R.time, t => { const k = backOut(t / R.time); obj.scale.set(r.x * k, r.y * k, r.z * k); }, () => restore(obj));
        obj.visible = true; return p;
      },
      drop(obj, o){
        const R = RULES.drop, L = R.land, H = o && o.height != null ? o.height : R.height;
        if(calm()){ restore(obj); obj.visible = true; return lastDone; }
        restore(obj);
        const p = run(obj, R.time, t => { const k = clamp01(t / R.fall);
          obj.position.y = rest(obj).py + H * (1 - k * k); if(t < R.fall) return; squash(obj, spring(t - R.fall, L.damp, L.freq), L.widen, L.squash); }, () => restore(obj));
        obj.visible = true; return p;
      },
      breathe(parts, o){
        const R = RULES.breathe, list = [].concat(parts), amount = o && o.amount != null ? o.amount : R.amount, freq = o && o.period ? 2 * Math.PI / o.period : R.freq;
        const loop = { t:0, list };
        if(calm()) return () => {};
        list.forEach(rest); loops.add(loop);
        loop.apply = () => list.forEach((p, i) => { const r = rest(p), s = 1 + amount * Math.sin(loop.t * freq + i * R.phase); p.scale.set(r.x * s, r.y * s, r.z * s); });
        return () => { if(loops.delete(loop)) list.forEach(restore); };
      },
      update(dt){
        dt = Math.min(Math.max(dt || 0, 0), 0.1);   // egy elakadt képkocka ne ugorja át a mozdulatot
        for(const loop of loops){ loop.t += dt; loop.apply(); }   // előbb a lélegzés, utána az egyszeri mozdulat: így a pattanás a főszereplőn is látszik
        for(const [key, task] of tasks){ task.t += dt;
          if(task.t >= task.time){ tasks.delete(key); task.end(); } else task.apply(task.t); }
        return tasks.size > 0 || loops.size > 0;
      },
      rest(obj){ if(obj.userData) delete obj.userData.fMotion; rest(obj); },
      clear(){ for(const [key, task] of tasks){ tasks.delete(key); task.end(); } for(const loop of loops){ loops.delete(loop); loop.list.forEach(restore); } },
    };
    return mo;
  }

  const F_MOTION = { RULES, ease, still, create };
  if(node){ module.exports = F_MOTION; return; }
  root.F_MOTION = F_MOTION;
})(typeof window !== 'undefined' ? window : globalThis);

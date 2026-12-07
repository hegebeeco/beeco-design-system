// ============================================================
//  {{NEV}} — 3D mintajáték a beeco-jatek-kit sablonjából: „Keresd meg!” – a méh megnevez egy tárgyat, te megkoppintod a szigeten.
//  Egy kör 30 másodperc. Jó koppintás: a tárgy ugrik, +10 pont, új cél. Rossz: a tárgy billen, „Majdnem!” és egy tipp; a cél marad.
//  Ezt a fájlt nyugodtan írd át a saját játékodra. A jelenet a js/scene.js-ben van (tárgyak, kamera, koppintás-választó, rajzoló-ciklus).
//  Kész darabok: DS.hud (js/ds-hud.js: keret, bevezető, kör vége, Menü) · F_MOTION (mozgás) · beecoBridge / beecoProfil / beecoHang (közös keret) ·
//  DS.meter (?meter=1, telefonos mérés: docs/jatek-meres.md). Szabályok: docs/jatek-iranyelvek.md 8., 9., 9a.
//  Tartalom ide kerül: a TARGETS lista. Konkrét tényt vagy számot forrás nélkül ne írj bele (CLAUDE.md 5. pont).
// ============================================================
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);   // a keret (js/qr.js) ezt a globális segédet várja
const GAME_ID = '{{AZONOSITO}}', ROUND_SECONDS = 30, POINTS = 10;
const TARGETS = [   // id = a scene.js ITEMS azonosítója · name = az albumban · ask = „Koppints a …!” · tip = a méh egy mondata rossz koppintás után (a célt is megnevezi)
  { id:'yellowBin', name:'Sárga kuka', ask:'a sárga kukára', tip:'A sárga kukát keresd: kerekes, és sárga!' },
  { id:'blueBin', name:'Kék kuka', ask:'a kék kukára', tip:'A kék kukát keresd: kerekes, és kék!' },
  { id:'fruitTree', name:'Gyümölcsfa', ask:'a gyümölcsfára', tip:'A gyümölcsfát keresd: gyümölcs lóg a lombján!' },
  { id:'pine', name:'Fenyő', ask:'a fenyőre', tip:'A fenyőt keresd: hegyes és sötétzöld!' },
  { id:'bush', name:'Bokor', ask:'a bokorra', tip:'A bokrot keresd: alacsony és kerek!' },
  { id:'flower', name:'Virág', ask:'a virágra', tip:'A virágot keresd: a legkisebb, szirmos!' },
];
const host = document.getElementById('jatek');
let round = { running:false, left:ROUND_SECONDS, shown:ROUND_SECONDS, score:0, correct:0, wrong:0, target:null };
let hud = null, view = null;

// a közös keret bekötése: azonosító a kifelé menő csatornának és a közös profilnak (album, napi küldetés, jelvények)
beecoBridge.jatek(GAME_ID);
beecoProfil.jatek({ id:GAME_ID, nev:'{{NEV}}', ikon:'lombfa', kuldetesek:[{ id:GAME_ID + '_5', cel:5, szoveg:'Találj meg 5 tárgyat a(z) {{NEV}} játékban' }] });

const ask = t => 'Koppints ' + t.ask + '!';
const byId = id => TARGETS.find(t => t.id === id);
function nextTarget(){
  const pool = TARGETS.filter(t => !round.target || t.id !== round.target.id);
  round.target = pool[Math.floor(Math.random() * pool.length)]; hud.say(ask(round.target), 'hello');
}
function resetRound(){
  round = { running:false, left:ROUND_SECONDS, shown:ROUND_SECONDS, score:0, correct:0, wrong:0, target:null };
  view.reset(); hud.close(); hud.clear(); hud.score(0); hud.time(ROUND_SECONDS, ROUND_SECONDS);
}
function showIntro(){
  view.pause(); resetRound(); hud.say('Keresd meg, amit mondok!', 'hello');
  hud.intro({ title:'Keresd meg!', goal:'Koppints arra a tárgyra a szigeten, amit a méh megnevez.',
    rules:[['hand', 'Koppints'], ['timer', ROUND_SECONDS + ' mp'], ['star', 'Jó tárgy: +' + POINTS]], onStart:jatekStart });
}
// Indítás (a tools/smoke.js és a meter.config.json is ezt hívja) – a bevezető nélkül, azonnal indul a kör
function jatekStart(){
  if(!view) return;                                                                    // a 3D nem indult el: nincs mit indítani
  if(beecoBridge.fut()) beecoBridge.meres('quit');
  resetRound(); beecoHang.zeneStart(); beecoBridge.meres('start');
  round.running = true; nextTarget(); if(!hud.paused) view.run();   // álló telefonon a váz szünetet kér: a kör majd az onResume-ra indul
}
function answer(id){
  if(id === round.target.id){
    round.score += POINTS; round.correct++; hud.clear(); hud.score(round.score); hud.good('Szép! +' + POINTS); view.hop(id);
    beecoProfil.gyujt(GAME_ID, 'found_' + id, round.target.name);                                      // a találat a napi küldetésbe számít
    nextTarget();
  } else {
    round.wrong++; view.tilt(id); hud.retry(); hud.say(round.target.tip);                // a cél marad; a méh tippet ad
  }
}
function finish(){
  round.running = false; view.settle();
  const n = round.correct, stars = n >= 6 ? 3 : n >= 3 ? 2 : 1;
  hud.end({ stars, title:n >= 6 ? 'Ügyes vagy!' : 'Szép kör!', line:n + ' tárgyat találtál meg ' + ROUND_SECONDS + ' másodperc alatt.',
    stats:[['star', round.score + ' pont'], ['check', n + ' találat'], ['refresh', round.wrong + ' melléfogás']],
    learned:'Mintaszöveg: ide írd, mit tanult a játékos a körben.', next:'Még egy kör', onNext:jatekStart });
  beecoBridge.eredmeny({ score:round.score, correct:n, wrong:round.wrong, stars });   // kifelé: a befogadó (weboldal / app) kapja; keretEredmeny nélkül ezt mi hívjuk
  if(beecoBridge.fut()) beecoBridge.meres('end', { stars });
  beecoProfil.kor({ stars });
}
function onFrame(dt){                                                                  // a kör ideje a rajzoló-ciklusból telik: szünetben magától áll
  if(!round.running) return;
  round.left -= dt; const s = Math.max(0, Math.ceil(round.left));
  if(s !== round.shown){ round.shown = s; hud.time(s); }
  if(round.left <= 0) finish();
}

// beállítások (a közös keretből): hang, zene, rezgés, kevesebb mozgás, nagyobb betűk – a Menü „Beállítások” gombja nyitja
const settingsPanel = document.getElementById('beallPanel'), settingsRows = settingsPanel.querySelector('.jtBeallSorok');
const settingsOpen = () => !settingsPanel.classList.contains('hidden');
function openSettings(){ settingsRows.innerHTML = keretBeallitasok.panelHTML(); settingsPanel.classList.remove('hidden'); settingsPanel.querySelector('button').focus(); }
function closeSettings(){ if(!settingsOpen()) return; settingsPanel.classList.add('hidden'); hud.refresh(); const b = host.querySelector('[data-hud-act="settings"]'); if(b) b.focus(); }
settingsPanel.addEventListener('click', e => { if(e.target === settingsPanel || e.target.closest('[data-ds-close]')) closeSettings(); });
settingsPanel.addEventListener('click', e => {                                         // kapcsolás után a sorok újrarajzolódnak: a fókusz ugyanarra a kapcsolóra kerül vissza
  const k = e.target.closest('[data-ker]'); if(!k) return;
  setTimeout(() => { const b = settingsRows.querySelector(`[data-ker="${k.dataset.ker}"]`); if(b && settingsOpen() && !settingsPanel.contains(document.activeElement)) b.focus(); }, 0);
}, true);
document.addEventListener('keydown', e => {                                            // amíg nyitva van: az Esc ezt zárja (nem a Menüt); a Tab-ot a DS ablak-őre tartja bent (ds.js), a váz nem szól bele
  if(!settingsOpen() || (e.key !== 'Escape' && e.key !== 'Tab')) return; e.stopPropagation();
  if(e.key === 'Escape') closeSettings();
}, true);
function leaveRound(){ if(beecoBridge.fut()) beecoBridge.meres('quit'); round.running = false; closeSettings(); view.pause(); }   // kilépés és a kioszk tétlenségi alaphelyzete

function boot(){
  settingsPanel.querySelector('.jtBeallX').innerHTML = pic('close'); keretBeallitasok.bekot(settingsRows);
  hud = DS.hud.mount(host, { score:0, time:ROUND_SECONDS, total:ROUND_SECONDS, say:'', sky:document.getElementById('sky'), landscape:true,
    onPhase:p => view.setPhase(p),                                                     // ahogy fogy az idő, lemegy a nap, melegebb a fény
    menu:{ onPause:() => view.pause(),                                                 // a váz többször is szólhat: csak állapotot állítunk, számlálót nem
      onResume:() => { if(round.running) view.run(); },
      onRestart:() => jatekStart(),
      onSettings:openSettings,                                                         // Menü → Beállítások (a játék közben áll)
      onExit:() => { leaveRound(); if(keretKioszk.aktiv) keretKioszk.kezdolap(); else showIntro(); } } });
  host.addEventListener('pointerdown', e => {                                          // koppintás a szigeten (a gombok és panelek saját kezelést kapnak)
    if(!round.running || hud.paused || hud.panel || e.target.closest('button')) return;
    const id = view.pick(e.clientX, e.clientY); if(id) answer(id);
  });
  window.gameDebug = { target:() => round.target && round.target.id, screenOf:id => view.screenOf(id), renderer:() => view.renderer, state:() => ({ ...round, panel:hud.panel, mode:view.mode }),   // csak a tools/jatek-foto.js próbákhoz
    setLeft:s => { round.left = s; } };
  // kioszk-mód (?kioszk=1): kezdőképernyő, tétlenségi alaphelyzet, képernyővédő, QR – különben a bevezető
  keretKioszk.indit({ cim:'{{NEV}}', alcim:'{{LEIRAS}}', kep:'assets/brand/roles/kacsint.webp',
    kartyak:[{ id:'start', cim:'Indulhat a játék', alcim:'{{LEIRAS}}', ikon:'lombfa', kiemelt:true, cimke:'Rövid' }],
    inditas:() => jatekStart(), alaphelyzet:() => { leaveRound(); showIntro(); } });
  showIntro();
}
// ha a 3D nem tud elindulni (nincs WebGL, vagy nem töltött be a three.js), üres lap helyett egy mondat jelenik meg
try{ view = GameScene.create(host, { onFrame }); }catch(e){ view = null; if(window.console) console.warn('{{NEV}}: a 3D jelenet nem indult el – ' + e.message); }
if(view) boot();
else host.insertAdjacentHTML('beforeend', `<div class="ds-panel jtNoGl" role="alert"><h1 class="ds-title">${esc('{{NEV}}')}</h1><p>Ez a játék 3D-ben fut, és ezen az eszközön most nem tud elindulni. Próbáld meg másik böngészőben vagy telefonon!</p></div>`);

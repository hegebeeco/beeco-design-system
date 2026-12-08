/* A web DS fő forrásának tesztje (weboldal/web-ds/ds/): az adatfájlok épek, minden mintaszekciónak megvan a három nézetképe,
   minden mozgásnak a csökkentett mozgású viselkedése, a hivatkozott forrásfájlok léteznek, és a Webflow-leltár mind a 49
   komponense szerepel a DS-ben. A teszt nem tölt le semmit; az élő oldal jelzéseit (pl. több sötét szekció) csak kiírja.
   Használat: node tests/check-web-ds.js */
'use strict';
const cp = require('child_process'), path = require('path');
const r = cp.spawnSync('python3', [path.resolve(__dirname, '../weboldal/web-ds/ds/epit.py'), '--check'], { encoding: 'utf8' });
const ki = (r.stdout || '') + (r.stderr || '');
if (r.status !== 0) { console.error('check-web-ds: HIBA\n' + ki); process.exit(1); }
console.log('check-web-ds: ' + (ki.trim().split('\n').pop()));

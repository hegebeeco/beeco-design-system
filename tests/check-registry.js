#!/usr/bin/env node
/* ============================================================
   check-registry – a @beeco shadcn-registry őre (Javaslat 53, 2. lépés)
     · minden elem fájlja létezik, a registry/beeco/ alatt van, és lefordul (esbuild, tsx)
     · csak engedélyezett import: react, @radix-ui/react-*, class-variance-authority,
       @beeco/design-system/react, @/lib/utils, @/lib/ui-labels, @/components/ui/button
     · minden külső csomag szerepel az elem dependencies listájában; a @beeco/design-system NEM
       (az npm-registryben ilyen nevű csomag nem a miénk – a shadcn add onnan telepítené)
     · Animate UI / Motion kód nem kerülhet ide (licenc: MIT + Commons Clause – a DS publikus)
     · minden bc-* és is-* osztály létezik a termékbőr CSS-ében; minden Ic* létezik a DS ikonjai között
     · a komponensekben nincs beégetett magyar felirat (a feliratok helye: lib/ui-labels.ts)
     · a fájl nem kezdődhet kommenttel (a shadcn add levágja), a ui-fájlokban ott a shadcn MIT-megjelölése
   ============================================================ */
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.join(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'), 'utf8'));
const errors = [];
const fail = (m) => errors.push(m);

const css = fs.readdirSync(path.join(ROOT, 'termek', 'css'))
  .filter((n) => n.endsWith('.css'))
  .map((n) => fs.readFileSync(path.join(ROOT, 'termek', 'css', n), 'utf8'))
  .join('\n');
const icons = new Set([...fs.readFileSync(path.join(ROOT, 'react', 'src', 'inputs', 'ikonok.tsx'), 'utf8')
  .matchAll(/export const (Ic[A-Za-z0-9]+)/g)].map((m) => m[1]));

const ALLOWED = [/^react$/, /^@radix-ui\/react-[a-z-]+$/, /^class-variance-authority$/,
  /^@beeco\/design-system\/react$/, /^@\/lib\/utils$/, /^@\/lib\/ui-labels$/,
  /^@\/components\/ui\/button$/];
const NO_DEP = (spec) => spec === 'react' || spec.startsWith('@/') || spec.startsWith('@beeco/');
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const names = new Set();
for (const item of index.items) {
  if (names.has(item.name)) fail(`${item.name}: kétszer szerepel`);
  names.add(item.name);
  if (item.type !== 'registry:ui') fail(`${item.name}: ismeretlen típus (${item.type})`);
  const deps = new Set(item.dependencies || []);
  for (const d of deps) if (d.startsWith('@beeco/')) fail(`${item.name}: a ${d} nem lehet dependency (npm-névütközés)`);
  for (const f of item.files) {
    const p = path.join(ROOT, f.path);
    if (!f.path.startsWith('registry/beeco/')) { fail(`${item.name}: ${f.path} a registry/beeco/ mappán kívül`); continue; }
    if (!fs.existsSync(p)) { fail(`${item.name}: hiányzik ${f.path}`); continue; }
    const src = fs.readFileSync(p, 'utf8');
    if (/^\s*\/[*/]/.test(src)) fail(`${f.path}: kommenttel kezdődik – a shadcn add levágja; a forrásmegjelölés az importok után álljon`);
    if (f.type === 'registry:ui' && !src.includes('MIT, © shadcn')) fail(`${f.path}: hiányzik a forrásmegjelölés (shadcn/ui, MIT, © shadcn)`);
    try { esbuild.transformSync(src, { loader: f.path.endsWith('.tsx') ? 'tsx' : 'ts' }); }
    catch (e) { fail(`${f.path}: nem fordul – ${e.message.split('\n')[0]}`); }
    for (const [, spec] of src.matchAll(/(?:from|import)\s+'([^']+)'/g)) {
      if (!ALLOWED.some((re) => re.test(spec))) fail(`${f.path}: nem engedélyezett import: ${spec}`);
      if (!NO_DEP(spec) && !deps.has(spec)) fail(`${item.name}: a ${spec} hiányzik a dependencies közül`);
    }
    if (/animate-ui|from 'motion|framer-motion/i.test(stripComments(src))) fail(`${f.path}: Animate UI / Motion kód nem kerülhet a publikus DS-be`);
    const code = stripComments(src);
    for (const [, cls] of code.matchAll(/(?<![\w-])((?:bc|is)-[a-z0-9-]+)/g)) {
      if (!new RegExp(`\\.${cls}(?![\\w-])`).test(css)) fail(`${f.path}: ismeretlen DS-osztály: ${cls}`);
    }
    for (const [, ic] of code.matchAll(/\b(Ic[A-Z][A-Za-z0-9]*)\b/g)) if (!icons.has(ic)) fail(`${f.path}: ismeretlen ikon: ${ic}`);
    if (f.type === 'registry:ui') {
      for (const [lit] of code.matchAll(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g)) {
        if (/[áéíóöőúüű]/i.test(lit)) fail(`${f.path}: beégetett magyar felirat: ${lit} – a helye a lib/ui-labels.ts`);
      }
    }
  }
}
if (!fs.existsSync(path.join(ROOT, 'registry', 'LICENSE-shadcn.md'))) fail('registry/LICENSE-shadcn.md hiányzik (a shadcn/ui MIT-szövege)');
if (errors.length) { errors.forEach((e) => console.log('✗ ' + e)); process.exit(1); }
console.log(`check-registry: rendben – ${index.items.length} elem`);

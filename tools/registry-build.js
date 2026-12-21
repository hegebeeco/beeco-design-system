#!/usr/bin/env node
/* ============================================================
   registry-build – a @beeco shadcn-registry (Javaslat 53, 2. lépés)
     forrás:  registry.json (a shadcn registry-indexe) + registry/beeco/**
     kimenet: dist/r/<elem>.json (a shadcn registry-item formája, a fájlok tartalmával) + dist/r/registry.json
   Használat egy projektben (a projektben rögzített DS-verzióból, hálózat nélkül):
     npx shadcn@4.24.1 add ./node_modules/@beeco/design-system/dist/r/button.json
   node tools/registry-build.js          → ír
   node tools/registry-build.js --check  → csak ellenőrzi, hogy a dist/r friss-e (npm test)
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'r');
const CHECK = process.argv.includes('--check');
const ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';

const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'), 'utf8'));
const outputs = new Map();

for (const item of index.items) {
  const files = item.files.map((f) => ({
    path: f.path,
    type: f.type,
    ...(f.target ? { target: f.target } : {}),
    content: fs.readFileSync(path.join(ROOT, f.path), 'utf8'),
  }));
  const out = { $schema: ITEM_SCHEMA, ...item, files };
  outputs.set(`${item.name}.json`, JSON.stringify(out, null, 2) + '\n');
}
outputs.set('registry.json', JSON.stringify(index, null, 2) + '\n');

const stale = [];
for (const [name, text] of outputs) {
  const target = path.join(OUT, name);
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  if (current === text) continue;
  if (CHECK) stale.push(name);
  else {
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(target, text);
  }
}
// a shadcn/ui MIT-licence szövege a registry mellé: a bemásolt elemek forrása (a licenc a teljes szöveget kéri)
const LICENSE = 'LICENSE-shadcn.md';
const licenseText = fs.readFileSync(path.join(ROOT, 'registry', LICENSE), 'utf8');
const licenseTarget = path.join(OUT, LICENSE);
if (!fs.existsSync(licenseTarget) || fs.readFileSync(licenseTarget, 'utf8') !== licenseText) {
  if (CHECK) stale.push(LICENSE);
  else fs.writeFileSync(licenseTarget, licenseText);
}
const extra = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((n) => n.endsWith('.json') && !outputs.has(n)) : [];
if (CHECK) {
  if (stale.length || extra.length) {
    console.log(`✗ registry-build: elavult dist/r – ${[...stale, ...extra.map((n) => n + ' (fölösleges)')].join(', ')}. Futtasd: node tools/registry-build.js`);
    process.exit(1);
  }
  console.log(`registry-build: friss (${index.items.length} elem)`);
} else {
  for (const n of extra) fs.unlinkSync(path.join(OUT, n));
  console.log(`registry-build: ${index.items.length} elem → dist/r/`);
}

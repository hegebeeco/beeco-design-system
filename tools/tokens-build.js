#!/usr/bin/env node
/* ============================================================
   tokens-build – a beeco design system EGY FORRÁSÁBÓL (tokens/*.json) generálja
   a termékek kimeneteit a dist/ mappába:
     dist/css/beeco-tokens.css   CSS-változók (--bc-*): primitívek + termékbőr világos/sötét
     dist/css/beeco-fonts.css    saját szerverről töltött Lalezar + Open Sans
     dist/scss/_beeco.scss       SCSS-változók (a CSS-változókra mutatnak) – admin
     dist/tailwind/preset.cjs    Tailwind preset (átlátszóság-módosítóval: bg-ink/40) – partner
     dist/tailwind/twmerge.mjs   tailwind-merge kiegészítés a preset neveihez (+ .d.ts) – Javaslat 16
     dist/dart/beeco_tokens.dart Flutter-konstansok – app (Bence)
     dist/tokens.json            feloldott, lapos értékek (bármely más eszköznek)
   Használat:  node tools/tokens-build.js          (ír)
               node tools/tokens-build.js --check  (csak ellenőrzi, hogy a dist friss-e; CI)
   Függőség nincs. A dist/ be van commitolva, hogy a fogyasztó projektnek ne kelljen buildelni.
   1.54.0 (Javaslat 26): betűköz, szövegstílus, fókuszgyűrű, ikonméret, állapot és töréspont is. Ami egy formátumban
   nem fejezhető ki, azt a tokens/*.json _readme mezője mondja meg (pl. töréspont CSS-változóként, hover-keverés Tailwindben).
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', f), 'utf8'));
const core = read('core.json');
const termek = read('theme-termek.json');
const VERSION = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();

// A fejlécben SZÁNDÉKOSAN nincs verzió/dátum (docs/ai-munkamod.md 2.): a verzió egyetlen generált helye a dist/tokens.json.
const HEAD = `beeco design system – GENERÁLT FÁJL, ne szerkeszd kézzel. Forrás: tokens/*.json, eszköz: tools/tokens-build.js`;
const hex = name => {
  const v = core.color[name];
  if (!v) throw new Error(`Ismeretlen primitív szín: "${name}"`);
  return v;
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(' ');
const px = n => `${n}px`;
const ms = n => `${n}ms`;
// A kategória-skála elemei primitív nevek → feloldjuk hexre
const categorical = core.data.categorical.map(hex);
const nemRejtett = o => Object.entries(o || {}).filter(([k]) => !k.startsWith('_'));
const em = n => `${n}em`;
// Szövegstílus (theme-termek.json textStyle) → CSS font-rövidítés a meglévő tokenekből
const textFont = t => `var(--bc-fw-${t.weight}) var(--bc-fs-${t.size})/var(--bc-lh-${t.lineHeight}) var(--bc-font-${t.font})`;

/* ---------- 1. CSS-változók ---------- */
function roleBlock(roles, mode) {
  // Ha a szerep és a primitív neve azonos (pl. focus → focus), világosban nincs mit írni: a primitív már az érték.
  // (A „--bc-focus: var(--bc-focus)” önhivatkozás érvénytelen – a böngésző eldobná, és eltűnne a fókuszkeret.)
  return Object.entries(roles).filter(([role, prim]) => !(role === prim && mode === 'light')).map(([role, prim]) =>
    role === prim ? `  --bc-${role}: ${hex(prim)}; --bc-${role}-rgb: ${rgb(hex(prim))};`
      : `  --bc-${role}: var(--bc-${prim}); --bc-${role}-rgb: var(--bc-${prim}-rgb);`).join('\n');
}
function buildCss() {
  const L = [];
  L.push(`/* ${HEAD} */`, '', '/* 1. Primitívek (nyers színek) – felületen NE használd közvetlenül, csak a szerepeket (2.) */', ':root {');
  for (const [n, v] of Object.entries(core.color)) L.push(`  --bc-${n}: ${v}; --bc-${n}-rgb: ${rgb(v)};`);
  L.push('', '  /* Betűk, méretek, térköz */');
  L.push(`  --bc-font-display: ${core.font.display.map(f => f.includes(' ') ? `"${f}"` : f).join(', ')};`);
  L.push(`  --bc-font-body: ${core.font.body.map(f => f.includes(' ') ? `"${f}"` : f).join(', ')};`);
  for (const [n, v] of Object.entries(core.fontWeight)) L.push(`  --bc-fw-${n}: ${v};`);
  for (const [n, v] of Object.entries(core.fontSize)) L.push(`  --bc-fs-${n}: ${px(v)};`);
  for (const [n, v] of Object.entries(core.lineHeight)) L.push(`  --bc-lh-${n}: ${v};`);
  for (const [n, v] of nemRejtett(core.letterSpacing)) L.push(`  --bc-ls-${n}: ${v ? em(v) : 0};`);
  for (const [n, v] of Object.entries(core.space)) L.push(`  --bc-sp-${n}: ${px(v)};`);
  L.push('', '  /* Mozgás: UI-visszajelzés ≤ 300 ms; slow (400) = fiók; decor (600) / hero (900) = csak animáció, csökkentett mozgásnál ki; ease-in tilos */');
  for (const [n, v] of Object.entries(core.duration)) L.push(`  --bc-t-${n}: ${ms(v)};`);
  for (const [n, v] of Object.entries(core.easing)) L.push(`  --bc-ease-${n}: ${v};`);
  L.push(`  --bc-tap: ${px(core.tap)};`);
  for (const [n, v] of Object.entries(core.z)) if (!n.startsWith('_')) L.push(`  --bc-z-${n}: ${v};`);
  L.push('', '  /* Adatskálák (grafikon, térkép) */');
  ['seq', 'div', 'seq-cb', 'div-cb', 'allapot', 'allapot-cb', 'allapot-dark', 'allapot-cb-dark'].forEach(k => core.data[k].forEach((v, i) => L.push(`  --bc-data-${k}-${i + 1}: ${v};`)));
  categorical.forEach((v, i) => L.push(`  --bc-data-cat-${i + 1}: ${v};`));
  L.push('', '  /* 2. TERMÉKBŐR – forma */');
  for (const [n, v] of Object.entries(termek.radius)) L.push(`  --bc-r-${n}: ${px(v)};`);
  for (const [n, v] of Object.entries(termek.border)) L.push(`  --bc-bw-${n}: ${px(v)};`);
  for (const [n, v] of Object.entries(termek.shadow)) {
    if (n.startsWith('_')) continue;
    L.push(`  --bc-shadow-${n}: ${px(v[0])} ${px(v[1])} 0 var(--bc-shadow); --bc-shadow-${n}-x: ${px(v[0])}; --bc-shadow-${n}-y: ${px(v[1])};`);
  }
  { const sf = termek.shadowSoft; L.push(`  --bc-shadow-soft: 0 ${px(sf.y)} ${px(sf.blur)} color-mix(in srgb, var(--bc-shadow) ${sf.alpha}%, transparent);`); }
  // 1.55.0 (Javaslat 27): a mobil app puha árnyéka – a weben a shadow-soft marad
  { const sm = termek.shadowSoftMobile; L.push(`  --bc-shadow-soft-mobile: ${px(sm.x)} ${px(sm.y)} ${px(sm.blur)} color-mix(in srgb, var(--bc-shadow) ${sm.alpha}%, transparent);`); }
  L.push(`  --bc-scrim-opacity: ${termek.scrimOpacity};`);
  L.push('', '  /* 2. TERMÉKBŐR – fókuszgyűrű, ikonméret, állapot, szövegstílus (Javaslat 26). Töréspont: nincs CSS-változó (@media-ban nem működik) */');
  L.push(`  --bc-focus-w: ${px(termek.focusRing.width)}; --bc-focus-offset: ${px(termek.focusRing.offset)};`);
  for (const [n, v] of nemRejtett(termek.icon)) L.push(`  --bc-icon-${n}: ${px(v)};`);
  L.push(`  --bc-hover-mix: ${termek.state.hoverMix}%; --bc-disabled-opacity: ${termek.state.disabledOpacity};`);
  for (const [n, t] of nemRejtett(termek.textStyle)) L.push(`  --bc-text-${n}: ${textFont(t)}; --bc-text-${n}-ls: var(--bc-ls-${t.letterSpacing});`);
  { const ts = termek.typeScale; L.push('', '  /* Reszponzív betűméret – mobile first: az alap a telefon, a lépcsők lent (@media min-width) */');
    for (const [n, t] of nemRejtett(ts.scale)) L.push(`  --bc-type-${n}: ${px(t.sizes[0])};`); }
  L.push('', '  /* 2. TERMÉKBŐR – szín-szerepek, világos */', '  color-scheme: light;');
  L.push(roleBlock(termek.color.light, 'light'), '}', '');
  L.push('/* Sötét mód: <html data-theme="dark"> vagy <html class="dark"> (Tailwind), rendszer szerint: data-theme="auto" */');
  L.push(':root[data-theme="dark"], :root.dark {', '  color-scheme: dark;', roleBlock(termek.color.dark, 'dark'), '}');
  L.push('@media (prefers-color-scheme: dark) {', '  :root[data-theme="auto"] {', '    color-scheme: dark;');
  L.push(roleBlock(termek.color.dark, 'dark').replace(/^/gm, '  '), '  }', '}', '');
  { const ts = termek.typeScale; L.push('/* Reszponzív betűméret – lépcsők (a töréspontok: breakpoint tokenek) */');
    ts.steps.slice(1).forEach((step, i) => {
      const vals = nemRejtett(ts.scale).filter(([, t]) => t.sizes[i + 1] !== t.sizes[i]).map(([n, t]) => `--bc-type-${n}: ${px(t.sizes[i + 1])};`);
      if (vals.length) L.push(`@media (min-width: ${px(termek.breakpoint[step])}) { :root { ${vals.join(' ')} } }`);
    });
    L.push(''); }
  return L.join('\n');
}

/* ---------- 2. Betűk ---------- */
function buildFonts() {
  const src = fs.readFileSync(path.join(ROOT, 'web/css/fonts.css'), 'utf8');
  // Ugyanaz a @font-face, mint a játékoké – csak az útvonal a csomagon belüli
  return `/* ${HEAD} */\n` + src.replace(/url\(\.\.\/assets\/fonts\//g, 'url(../../web/assets/fonts/');
}

/* ---------- 3. SCSS ---------- */
function buildScss() {
  const L = [`// ${HEAD}`, '// A változók a CSS-változókra mutatnak (így a sötét mód magától működik). Előbb töltsd be a beeco-tokens.css-t.', ''];
  const roles = Object.keys(termek.color.light);
  roles.forEach(r => L.push(`$bc-${r}: var(--bc-${r});`));
  L.push('', '// Primitívek – csak adatvizualizációhoz és kivételhez');
  Object.keys(core.color).forEach(n => L.push(`$bc-c-${n}: var(--bc-${n});`));
  // Hex-értékek: csak SCSS színfüggvényhez (rgba($x, .3), color.adjust) és régi kód áthidalásához –
  // sötét módban NEM váltanak, ezért új kódban a var()-os szerep a helyes
  L.push('', '// Hex (fordítási idejű) – csak színfüggvényhez és régi kód áthidalásához; sötét módban nem vált!');
  Object.entries(core.color).forEach(([n, v]) => L.push(`$bc-hex-${n}: ${v};`));
  Object.entries(termek.color.light).forEach(([r, p]) => L.push(`$bc-hex-role-${r}: ${hex(p)};`));
  L.push('', `$bc-font-display: var(--bc-font-display);`, `$bc-font-body: var(--bc-font-body);`);
  // Minden skálaelem egyenként is (pl. $bc-fw-bold, $bc-bw-hair, $bc-lh-normal), és mapként is (a függvényekhez)
  const map = (name, obj, fn) => {
    const keys = Object.keys(obj).filter(k => !k.startsWith('_'));
    keys.forEach(k => L.push(`$bc-${name}-${k}: ${fn(k)};`));
    L.push(`$bc-${name}: (${keys.map(k => `"${k}": ${fn(k)}`).join(', ')});`);
  };
  map('lh', core.lineHeight, k => `var(--bc-lh-${k})`);
  map('ls', core.letterSpacing, k => `var(--bc-ls-${k})`);
  map('fs', core.fontSize, k => `var(--bc-fs-${k})`);
  map('fw', core.fontWeight, k => `var(--bc-fw-${k})`);
  map('sp', core.space, k => `var(--bc-sp-${k})`);
  map('r', termek.radius, k => `var(--bc-r-${k})`);
  map('bw', termek.border, k => `var(--bc-bw-${k})`);
  map('shadow', { ...termek.shadow, soft: 1, 'soft-mobile': 1 }, k => `var(--bc-shadow-${k})`);
  map('t', core.duration, k => `var(--bc-t-${k})`);
  map('z', core.z, k => `var(--bc-z-${k})`);
  map('ease', core.easing, k => `var(--bc-ease-${k})`);
  map('icon', termek.icon, k => `var(--bc-icon-${k})`);
  map('text', termek.textStyle, k => `var(--bc-text-${k})`);
  // Töréspont: valódi px (SCSS-ben @media-ban is használható – a CSS-változó ott nem működne)
  map('bp', termek.breakpoint, k => px(termek.breakpoint[k]));
  L.push(`$bc-focus-w: var(--bc-focus-w);`, `$bc-focus-offset: var(--bc-focus-offset);`, `$bc-hover-mix: var(--bc-hover-mix);`, `$bc-disabled-opacity: var(--bc-disabled-opacity);`);
  L.push('', '@function fs($k) { @return map-get($bc-fs, "#{$k}"); }', '@function sp($k) { @return map-get($bc-sp, "#{$k}"); }',
    '@function r($k) { @return map-get($bc-r, "#{$k}"); }', '@function shadow($k) { @return map-get($bc-shadow, "#{$k}"); }',
    '@function fw($k) { @return map-get($bc-fw, "#{$k}"); }', '@function bw($k) { @return map-get($bc-bw, "#{$k}"); }',
    '@function bp($k) { @return map-get($bc-bp, "#{$k}"); }',
    '// Szövegstílus: @include bc.text(heading-1);  Töréspont: @media (min-width: bc.bp(md)) { … }',
    '@mixin text($k) { font: var(--bc-text-#{$k}); letter-spacing: var(--bc-text-#{$k}-ls); }',
    '@mixin focus-ring { outline: var(--bc-focus-w) solid var(--bc-focus); outline-offset: var(--bc-focus-offset); }', '');
  return L.join('\n');
}

/* ---------- 4. Tailwind preset ---------- */
function buildTailwind() {
  const col = {};
  Object.keys(termek.color.light).forEach(r => { col[r] = `rgb(var(--bc-${r}-rgb) / <alpha-value>)`; });
  const prim = {};
  Object.keys(core.color).forEach(n => { prim[n] = `rgb(var(--bc-${n}-rgb) / <alpha-value>)`; });
  const obj = (o, fn) => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k, fn(k, v)]));
  const preset = {
    darkMode: ['variant', ['&:where(.dark, .dark *)', '&:where([data-theme="dark"], [data-theme="dark"] *)']],
    theme: {
      // A Tailwind saját palettája KI – csak beeco szín létezik (így nyers szín nem csúszhat be)
      colors: { transparent: 'transparent', current: 'currentColor', inherit: 'inherit', ...col, c: prim },
      fontFamily: { display: ['var(--bc-font-display)'], body: ['var(--bc-font-body)'], sans: ['var(--bc-font-body)'] },
      fontSize: {
        ...obj(core.fontSize, k => [`var(--bc-fs-${k})`, { lineHeight: ['xl', '2xl', '3xl'].includes(k) ? `var(--bc-lh-tight)` : `var(--bc-lh-normal)` }]),
        // Szövegstílus (text-heading-1…): méret + sormagasság + vastagság + betűköz; a családot a font-display / font-body adja
        ...obj(termek.textStyle, (k, t) => [`var(--bc-fs-${t.size})`, { lineHeight: `var(--bc-lh-${t.lineHeight})`, fontWeight: `var(--bc-fw-${t.weight})`, letterSpacing: `var(--bc-ls-${t.letterSpacing})` }]),
      },
      fontWeight: obj(core.fontWeight, k => `var(--bc-fw-${k})`),
      borderRadius: { none: '0', ...obj(termek.radius, k => `var(--bc-r-${k})`), DEFAULT: 'var(--bc-r-m)', full: '9999px' },
      borderWidth: { 0: '0', ...obj(termek.border, k => `var(--bc-bw-${k})`), DEFAULT: 'var(--bc-bw-hair)' },
      boxShadow: { none: 'none', ...obj({ ...termek.shadow, soft: 1, 'soft-mobile': 1 }, k => `var(--bc-shadow-${k})`) },
      extend: {
        spacing: { tap: 'var(--bc-tap)', ...Object.fromEntries(nemRejtett(termek.icon).map(([k]) => [`icon-${k}`, `var(--bc-icon-${k})`])) },
        // Töréspont: a Tailwind saját sm/md/lg-je NEM változik (a partner erre épít) – a DS-é bc-sm / bc-md / bc-lg
        screens: Object.fromEntries(nemRejtett(termek.breakpoint).map(([k, v]) => [`bc-${k}`, px(v)])),
        letterSpacing: obj(core.letterSpacing, k => `var(--bc-ls-${k})`),
        opacity: { disabled: 'var(--bc-disabled-opacity)' },
        outlineOffset: { focus: 'var(--bc-focus-offset)' },
        minHeight: { tap: 'var(--bc-tap)' }, minWidth: { tap: 'var(--bc-tap)' },
        zIndex: obj(core.z, k => `var(--bc-z-${k})`),
        transitionDuration: obj(core.duration, k => `var(--bc-t-${k})`),
        transitionTimingFunction: obj(core.easing, k => `var(--bc-ease-${k})`),
      },
    },
  };
  return `// ${HEAD}\n// Használat (tailwind.config.js): presets: [require('@beeco/design-system/tailwind')]\n// és a CSS-ben: @import '@beeco/design-system/css/beeco-tokens.css';\nmodule.exports = ${JSON.stringify(preset, null, 2)};\n`;
}


/* ---------- 4b. tailwind-merge kiegészítés (Javaslat 16) ----------
   A tailwind-merge alapból nem ismeri a preset neveit (text-s, shadow-s, z-modal, min-h-tap…): a `text-s`-t színnek hiszi,
   így cn('text-s', 'text-ink')-ből csendben eltűnik egyik; a `z-modal z-[1200]`-ből mindkettő marad. Ez a kiegészítés
   ugyanabból a tokenforrásból adja a neveket. A `rounded-l` SZÁNDÉKOSAN kimarad: Tailwindben a bal oldali sarkok
   osztálya is (kétértelmű a DS `l` sarok-nevével) – a nagy sarokhoz inkább `rounded-pill` / `rounded-m`.
   Keretvastagság (border-base, border-t-hair, divide-y-base…): enélkül színnek látszik, és a `border-accent` mellől eltűnik. */
function buildTwMerge() {
  const kulcsok = o => Object.keys(o).filter(k => !k.startsWith('_'));
  const borderWidths = kulcsok(termek.border);
  const borderSides = ['x', 'y', 's', 'e', 't', 'r', 'b', 'l'];
  const cfg = {
    extend: {
      classGroups: {
        'font-size': [{ text: [...kulcsok(core.fontSize), ...kulcsok(termek.textStyle)] }],
        'tracking': [{ tracking: kulcsok(core.letterSpacing) }],
        'opacity': [{ opacity: ['disabled'] }],
        'outline-offset': [{ 'outline-offset': ['focus'] }],
        'w': [{ w: ['tap', ...kulcsok(termek.icon).map(k => `icon-${k}`)] }],
        'h': [{ h: ['tap', ...kulcsok(termek.icon).map(k => `icon-${k}`)] }],
        'size': [{ size: ['tap', ...kulcsok(termek.icon).map(k => `icon-${k}`)] }],
        'font-weight': [{ font: kulcsok(core.fontWeight) }],
        'font-family': [{ font: ['display', 'body', 'sans'] }],
        'shadow': [{ shadow: ['none', ...kulcsok(termek.shadow), 'soft', 'soft-mobile'] }],
        'rounded': [{ rounded: kulcsok(termek.radius).filter(k => k !== 'l') }],
        'z': [{ z: kulcsok(core.z) }],
        'min-h': [{ 'min-h': ['tap'] }],
        'min-w': [{ 'min-w': ['tap'] }],
        'border-w': [{ border: borderWidths }],
        ...Object.fromEntries(borderSides.map(side => [`border-w-${side}`, [{ [`border-${side}`]: borderWidths }]])),
        ...Object.fromEntries(['x', 'y'].map(axis => [`divide-${axis}`, [{ [`divide-${axis}`]: borderWidths }]])),
      },
    },
  };
  return `// ${HEAD}
// Használat: import { extendTailwindMerge } from 'tailwind-merge';
//            import beecoTwMerge from '@beeco/design-system/tailwind-merge';
//            const twMerge = extendTailwindMerge(beecoTwMerge);
// A rounded-l kimarad (Tailwindben a bal oldali sarkok osztálya is).
const beecoTwMerge = ${JSON.stringify(cfg, null, 2)};
export default beecoTwMerge;
`;
}
const TWMERGE_DTS = `// ${HEAD}
/** tailwind-merge kiegészítés a beeco DS Tailwind-presetjéhez – extendTailwindMerge(beecoTwMerge) */
declare const beecoTwMerge: {
  extend: { classGroups: Record<string, Array<Record<string, string[]>>> };
};
export default beecoTwMerge;
`;

/* ---------- 5. Dart (Flutter) ---------- */
function buildDart() {
  const camel = s => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(\d)/, 'n$1');
  const dc = h => `Color(0xFF${h.slice(1).toUpperCase()})`;
  const L = [`// ${HEAD}`, '// Bence: ez a fájl a beeco-design-system dist/dart mappájából jön – ne szerkeszd kézzel.', "import 'package:flutter/material.dart';", ''];
  L.push('/// Primitívek – a felületen a szerepeket (BeecoRoles) használd.', 'abstract final class BeecoPalette {');
  Object.entries(core.color).forEach(([n, v]) => L.push(`  static const ${camel(n)} = ${dc(v)};`));
  L.push('}', '');
  L.push('/// Termékbőr szín-szerepei (világos / sötét).', 'class BeecoRoles {');
  const roles = Object.keys(termek.color.light);
  // 1.54.0-tól jött szerepek nem kötelezők (alapérték: a világos primitív) – így a saját BeecoRoles(...) példány nem törik
  const UJ_SZEREP = new Set(['focus-on-accent', 'accent-soft', 'surface-deep', 'surface-deeper', 'on-deep', 'line-deep', 'accent-ink', 'surface-paper']);
  L.push(`  const BeecoRoles({${roles.map(r => UJ_SZEREP.has(r) ? `this.${camel(r)} = BeecoPalette.${camel(termek.color.light[r])}` : `required this.${camel(r)}`).join(', ')}});`);
  roles.forEach(r => L.push(`  final Color ${camel(r)};`));
  ['light', 'dark'].forEach(m => {
    L.push(`  static const ${m} = BeecoRoles(`);
    roles.forEach(r => L.push(`    ${camel(r)}: BeecoPalette.${camel(termek.color[m][r])},`));
    L.push('  );');
  });
  L.push('}', '');
  L.push('abstract final class BeecoTokens {');
  L.push(`  static const fontDisplay = '${core.font.display[0]}';`, `  static const fontBody = 'OpenSans';`);
  Object.entries(core.fontSize).forEach(([n, v]) => L.push(`  static const fs${camel('-' + n)} = ${v}.0;`));
  Object.entries(core.space).forEach(([n, v]) => L.push(`  static const sp${n} = ${v}.0;`));
  Object.entries(termek.radius).forEach(([n, v]) => L.push(`  static const r${camel('-' + n)} = ${v}.0;`));
  Object.entries(termek.border).forEach(([n, v]) => L.push(`  static const bw${camel('-' + n)} = ${v}.0;`));
  Object.entries(termek.shadow).filter(([k]) => !k.startsWith('_')).forEach(([n, v]) => L.push(`  static const shadow${camel('-' + n)} = Offset(${v[0]}, ${v[1]});`));
  Object.entries(core.duration).forEach(([n, v]) => L.push(`  static const t${camel('-' + n)} = Duration(milliseconds: ${v});`));
  L.push(`  static const easeOut = Cubic(.23, 1, .32, 1);`, `  static const tap = ${core.tap}.0;`);
  { const sm = termek.shadowSoftMobile; L.push(`  static const shadowSoftMobile = Offset(${sm.x}, ${sm.y});`, `  static const shadowSoftMobileBlur = ${sm.blur}.0;`, `  static const shadowSoftMobileAlpha = ${sm.alpha / 100};`); }
  // 1.54.0 (Javaslat 26): fókuszgyűrű, ikonméret, állapot, töréspont
  L.push(`  static const focusW = ${termek.focusRing.width}.0;`, `  static const focusOffset = ${termek.focusRing.offset}.0;`);
  nemRejtett(termek.icon).forEach(([n, v]) => L.push(`  static const icon${camel('-' + n)} = ${v}.0;`));
  L.push(`  static const hoverMix = ${termek.state.hoverMix / 100};`, `  static const disabledOpacity = ${termek.state.disabledOpacity};`);
  nemRejtett(termek.breakpoint).forEach(([n, v]) => L.push(`  static const bp${camel('-' + n)} = ${v}.0;`));
  L.push('}', '');
  // Szövegstílus: a betűköz Flutterben px (em × méret)
  const fw = w => `FontWeight.w${core.fontWeight[w]}`;
  L.push('/// Szövegstílusok (termékbőr) – a családot a pubspec betűnevei adják (Lalezar, OpenSans).', 'abstract final class BeecoText {');
  nemRejtett(termek.textStyle).forEach(([n, t]) => {
    const size = core.fontSize[t.size], ls = Math.round(core.letterSpacing[t.letterSpacing] * size * 100) / 100;
    L.push(`  static const ${camel(n.replace(/^/, 'x-')).slice(1).replace(/^./, c => c.toLowerCase())} = TextStyle(fontFamily: '${t.font === 'display' ? core.font.display[0] : 'OpenSans'}', fontSize: ${size}.0, fontWeight: ${fw(t.weight)}, height: ${core.lineHeight[t.lineHeight]}, letterSpacing: ${ls});`);
  });
  L.push('}', '');
  return L.join('\n');
}

/* ---------- 6. Lapos JSON ---------- */
function buildJson() {
  const res = m => Object.fromEntries(Object.entries(termek.color[m]).map(([r, p]) => [r, hex(p)]));
  return JSON.stringify({ version: VERSION, color: core.color, termek: { light: res('light'), dark: res('dark'), radius: termek.radius, border: termek.border, shadow: termek.shadow }, font: core.font, fontWeight: core.fontWeight, fontSize: core.fontSize, space: core.space, duration: core.duration, easing: core.easing, data: { ...core.data, categorical },
    // 1.54.0 (Javaslat 26) – a régi kulcsok változatlanok, ezek újak
    letterSpacing: Object.fromEntries(nemRejtett(core.letterSpacing)), focusRing: Object.fromEntries(nemRejtett(termek.focusRing)), icon: Object.fromEntries(nemRejtett(termek.icon)),
    state: Object.fromEntries(nemRejtett(termek.state)), shadowSoftMobile: Object.fromEntries(nemRejtett(termek.shadowSoftMobile)), breakpoint: Object.fromEntries(nemRejtett(termek.breakpoint)), textStyle: Object.fromEntries(nemRejtett(termek.textStyle)),
    // 1.58.0 – reszponzív betűméret-lépcső (mobile first)
    typeScale: { steps: termek.typeScale.steps, scale: Object.fromEntries(nemRejtett(termek.typeScale.scale)) } }, null, 2) + '\n';
}

// Szerepek ellenőrzése: minden szerep létező primitívre mutasson (különben a build megáll)
['light', 'dark'].forEach(m => Object.values(termek.color[m]).forEach(hex));

// Szövegkészlet (Javaslat 05) TS-modulként a React-komponenseknek – egy forrás: tokens/hangnem.json
function buildHangnem() {
  const h = read('hangnem.json');
  return `// ${HEAD}\n// A méhes pillanatok szövegei – forrás: tokens/hangnem.json\nexport default ${JSON.stringify({ szerepek: h.szerepek, pillanatok: h.pillanatok }, null, 2)} as const;\n`;
}

/* ---------- 10. shadcn-híd és mozgás-preset (Javaslat 53, próba) ----------
   Opt-in: a shadcn/ui elemek a saját neveiket használják (bg-primary, text-muted-foreground, border-input, ring-ring…).
   A híd ezeket a beeco-szerepekre képezi; a szerepek sötét módban maguktól váltanak, ezért a híd egy helyen él.
   Névütközés: a shadcn `accent` halvány rámutatási háttér, a beeco `accent` a méz. A beeco-név nem változhat, ezért a
   shadcn-elemek kiemelése (szellemgomb, menüsor) is mézes lesz; új csak az `accent-foreground` (= on-accent).
   '#név' = primitív (core.color), minden más szerep (theme-termek.json) – a build megáll, ha nem létezik. */
const SHADCN = {
  background: 'bg', foreground: 'ink',
  card: 'surface', 'card-foreground': 'ink',
  popover: 'surface', 'popover-foreground': 'ink',
  primary: 'accent', 'primary-foreground': 'on-accent',
  secondary: 'surface-2', 'secondary-foreground': 'ink',
  muted: 'surface-2', 'muted-foreground': 'ink-soft',
  accent: 'accent', 'accent-foreground': 'on-accent',
  destructive: 'danger', 'destructive-foreground': '#black', // a DS veszély-gombja is fekete tintát kap (bc-controls.css)
  border: 'line', input: 'line', ring: 'focus',
  sidebar: 'surface', 'sidebar-foreground': 'ink', 'sidebar-primary': 'accent', 'sidebar-primary-foreground': 'on-accent',
  'sidebar-accent': 'accent-soft', 'sidebar-accent-foreground': 'ink', 'sidebar-border': 'line', 'sidebar-ring': 'focus',
};
const shadcnVar = (v) => {
  const prim = v.startsWith('#');
  const n = prim ? v.slice(1) : v;
  if (prim ? !core.color[n] : !termek.color.light[n]) throw new Error(`shadcn-híd: ismeretlen ${prim ? 'primitív' : 'szerep'}: ${n}`);
  return `--bc-${n}`;
};
const SHADCN_CHARTS = 5;
function buildShadcnCss() {
  const L = [`/* ${HEAD} */`,
    '/* shadcn/ui → beeco híd (Javaslat 53). Opt-in: @import "@beeco/design-system/css/shadcn.css". Teljes színértékek (a shadcn v4-es',
    '   alakja); a Tailwind 3-as projektek a @beeco/design-system/tailwind-shadcn presetet is kérik. Sötét mód: a beeco-szerepek váltanak. */',
    ':root {'];
  for (const [k, v] of Object.entries(SHADCN)) L.push(`  --${k}: var(${shadcnVar(v)});`);
  for (let i = 1; i <= SHADCN_CHARTS; i++) L.push(`  --chart-${i}: var(--bc-data-cat-${i});`);
  L.push('  --radius: var(--bc-r-m);', '}', '');
  return L.join('\n');
}
function buildShadcnTailwind() {
  // a beeco preset után: presets: [beecoPreset, beecoShadcn]. A már létező beeco-nevet (accent) nem írja felül.
  // `presets: []` kötelező: nélküle a Tailwind a saját alapbeállítását is betölti mögé, és az felülírja a beeco-színeket.
  const colors = {};
  for (const [k, v] of Object.entries(SHADCN)) if (!termek.color.light[k]) colors[k] = `rgb(var(${shadcnVar(v)}-rgb) / <alpha-value>)`;
  for (let i = 1; i <= SHADCN_CHARTS; i++) colors[`chart-${i}`] = `var(--bc-data-cat-${i})`;
  return `// ${HEAD}\n// shadcn/ui-nevek a beeco-szerepekre (Javaslat 53). Használat: presets: [beecoPreset, beecoShadcn]\nmodule.exports = ${JSON.stringify({ presets: [], theme: { extend: { colors } } }, null, 2)};\n`;
}
// Mozgás-preset JS-ből (Motion/Animate UI): ugyanazok a számok, mint a --bc-t-* és --bc-ease-* tokenek
function buildMotion() {
  const bez = (s) => s.match(/cubic-bezier\(([^)]+)\)/)[1].split(',').map(Number);
  const camel = (k) => k.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const m = {
    duration: Object.fromEntries(Object.entries(core.duration).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k, v / 1000])),
    ease: Object.fromEntries(Object.entries(core.easing).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [camel(k), bez(v)])),
    // UI-mozgás: rugó túllövés nélkül (bounce 0, „papír” hatás), a base időtartammal
    spring: { type: 'spring', bounce: 0, duration: core.duration.base / 1000 },
    tween: { type: 'tween', ease: bez(core.easing.out), duration: core.duration.base / 1000 },
    reducedMotion: 'user',
    // Animate UI 2.5.1: a leghosszabb UI-mozgása 450 ms → ×0,67 ≈ 300 ms (a beeco felső korlátja); csökkentett mozgásnál ki
    animateUi: { tempo: 0.67, reducedMotion: 'user' },
  };
  return `// ${HEAD}\n// Mozgás-preset (Javaslat 53): másodpercben, Motion-kompatibilis alakban. Forrás: tokens/core.json duration, easing.\nexport const beecoMotion = ${JSON.stringify(m, null, 2)};\nexport default beecoMotion;\n`;
}
const MOTION_DTS = `// ${HEAD}
export type BeecoEase = [number, number, number, number];
export declare const beecoMotion: {
  duration: Record<'fast' | 'base' | 'slow' | 'press' | 'decor' | 'hero', number>;
  ease: Record<'out' | 'inOut' | 'drawer' | 'bounce', BeecoEase>;
  spring: { type: 'spring'; bounce: number; duration: number };
  tween: { type: 'tween'; ease: BeecoEase; duration: number };
  reducedMotion: 'user';
  animateUi: { tempo: number; reducedMotion: 'user' };
};
export default beecoMotion;
`;

const OUT = {
  'react/src/meh/hangnem.gen.ts': buildHangnem(),
  'dist/css/beeco-tokens.css': buildCss(),
  'dist/css/beeco-fonts.css': buildFonts(),
  'dist/scss/_beeco.scss': buildScss(),
  'dist/tailwind/preset.cjs': buildTailwind(),
  'dist/tailwind/twmerge.mjs': buildTwMerge(),
  'dist/tailwind/twmerge.d.ts': TWMERGE_DTS,
  'dist/dart/beeco_tokens.dart': buildDart(),
  'dist/tokens.json': buildJson(),
  'dist/css/shadcn.css': buildShadcnCss(),
  'dist/tailwind/shadcn.cjs': buildShadcnTailwind(),
  'dist/motion.mjs': buildMotion(),
  'dist/motion.d.ts': MOTION_DTS,
};
const check = process.argv.includes('--check');
let stale = 0;
for (const [f, content] of Object.entries(OUT)) {
  const p = path.join(ROOT, f);
  const old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (old === content) continue;
  if (check) { console.log(`ELAVULT: ${f}`); stale++; continue; }
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  console.log(`írva: ${f}`);
}
if (check && stale) { console.log('→ futtasd: node tools/tokens-build.js'); process.exit(1); }
if (check) console.log('tokens-build: a dist/ friss');

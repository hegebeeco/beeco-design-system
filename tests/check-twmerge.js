#!/usr/bin/env node
/* ============================================================
   check-twmerge – a tailwind-merge kiegészítés (dist/tailwind/twmerge.mjs) a valódi tailwind-merge csomaggal (Javaslat 16)
     A várt nevek a Tailwind-presetből jönnek (borderWidth), így egy új keretvastagság-token teszt nélkül nem maradhat ki.
     · a keretvastagság (border-base, border-t-hair, divide-y-base…) nem szín: a szín mellett megmarad, sorrendtől függetlenül
     · két vastagság közül a későbbi nyer; a mindenoldali ugyanúgy írja felül az oldalankéntit, mint a gyári számoknál
     · a már ismert nevek (text-s, shadow-s, z-modal…) viselkedése nem változik
   ============================================================ */
const path = require('path');
const { pathToFileURL } = require('url');
const { extendTailwindMerge, twMerge } = require('tailwind-merge');

const ROOT = path.join(__dirname, '..');
const preset = require(path.join(ROOT, 'dist/tailwind/preset.cjs'));

(async () => {
  const { default: beecoTwMerge } = await import(pathToFileURL(path.join(ROOT, 'dist/tailwind/twmerge.mjs')));
  const cn = extendTailwindMerge(beecoTwMerge);
  const errors = []; let count = 0;
  const eq = (input, expected) => {
    count++;
    const got = cn(input);
    if (got !== expected) errors.push(`cn('${input}') → '${got}', várt: '${expected}'`);
  };

  const widths = Object.keys(preset.theme.borderWidth).filter((k) => k !== 'DEFAULT' && k !== '0');
  if (!widths.includes('hair') || !widths.includes('base')) errors.push(`a preset keretvastagságai közül hiányzik a hair vagy a base: ${widths.join(', ')}`);
  const sides = ['', '-x', '-y', '-s', '-e', '-t', '-r', '-b', '-l'];
  for (const w of widths) {
    for (const s of sides) {
      eq(`border${s}-${w} border-accent`, `border${s}-${w} border-accent`);
      eq(`border-accent border${s}-${w}`, `border-accent border${s}-${w}`);
      eq(`border${s}-${w} border${s}-0`, `border${s}-0`);
      eq(`border${s}-2 border${s}-${w}`, `border${s}-${w}`);
      if (!s) continue;
      // oldalankénti + mindenoldali: pontosan úgy, ahogy a gyári számoknál (a 2.6 az -x/-y vastagságot a mindenoldali mellett is megtartja)
      const native = twMerge(`border${s}-2 border-4`).replace(`border${s}-2`, `border${s}-${w}`).replace('border-4', `border-${w}`);
      eq(`border${s}-${w} border-${w}`, native);
      eq(`border-${w} border${s}-${w}`, `border-${w} border${s}-${w}`);
    }
    for (const axis of ['x', 'y']) {
      eq(`divide-${axis}-${w} divide-line-soft`, `divide-${axis}-${w} divide-line-soft`);
      eq(`divide-line-soft divide-${axis}-${w}`, `divide-line-soft divide-${axis}-${w}`);
      eq(`divide-${axis}-${w} divide-${axis}-0`, `divide-${axis}-0`);
      eq(`divide-${axis} divide-${axis}-${w}`, `divide-${axis}-${w}`);
    }
  }
  eq('border-hair border-base', 'border-base');
  eq('border-line border-accent', 'border-accent'); // a színek továbbra is egymást írják felül
  eq('border-t-base sm:border-t-hair border-accent', 'border-t-base sm:border-t-hair border-accent');

  // regresszió: a korábban is ismert nevek
  eq('text-s text-ink', 'text-s text-ink');
  eq('text-s text-m', 'text-m');
  eq('shadow-s shadow-soft', 'shadow-soft');
  eq('z-modal z-[1200]', 'z-[1200]');
  eq('min-h-tap min-h-0', 'min-h-0');
  eq('rounded-s rounded-pill', 'rounded-pill');

  if (errors.length) { errors.forEach((e) => console.log('✗ ' + e)); console.log(`check-twmerge: ${errors.length} hiba / ${count}`); process.exit(1); }
  console.log(`check-twmerge: rendben – ${count} összefésülés, vastagságok: ${widths.join(', ')}`);
})().catch((e) => { console.error(e); process.exit(1); });

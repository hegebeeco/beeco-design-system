// beeco design system – GENERÁLT FÁJL, ne szerkeszd kézzel. Forrás: tokens/*.json, eszköz: tools/tokens-build.js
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

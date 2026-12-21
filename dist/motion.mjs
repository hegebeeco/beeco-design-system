// beeco design system – GENERÁLT FÁJL, ne szerkeszd kézzel. Forrás: tokens/*.json, eszköz: tools/tokens-build.js
// Mozgás-preset (Javaslat 53): másodpercben, Motion-kompatibilis alakban. Forrás: tokens/core.json duration, easing.
export const beecoMotion = {
  "duration": {
    "fast": 0.12,
    "base": 0.2,
    "slow": 0.4,
    "press": 0.12,
    "decor": 0.6,
    "hero": 0.9
  },
  "ease": {
    "out": [
      0.23,
      1,
      0.32,
      1
    ],
    "inOut": [
      0.77,
      0,
      0.175,
      1
    ],
    "drawer": [
      0.32,
      0.72,
      0,
      1
    ],
    "bounce": [
      0.34,
      1.56,
      0.64,
      1
    ]
  },
  "spring": {
    "type": "spring",
    "bounce": 0,
    "duration": 0.2
  },
  "tween": {
    "type": "tween",
    "ease": [
      0.23,
      1,
      0.32,
      1
    ],
    "duration": 0.2
  },
  "reducedMotion": "user",
  "animateUi": {
    "tempo": 0.67,
    "reducedMotion": "user"
  }
};
export default beecoMotion;

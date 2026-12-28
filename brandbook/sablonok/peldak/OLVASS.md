# Példa-tartalmak a sablon-építőhöz

Egy fájl = egy (vagy több) kész anyag tartalma. Az építő ezekből PNG-t vagy PDF-et rajzol, és közben ellenőrzi őket:

```bash
node tools/sablon.js brandbook/sablonok/peldak/poszt-kulacs.json
```

A mezők nevét és a kitölthető vázat ez adja: `node tools/sablon.js mezok <sablon-id>`.
A szövegek csak példák: nincs bennük szám vagy állítás, mert azt csak forrással tesszük ki.
A `tests/check-sablonok.js` minden példát lefuttat; ha egy sablon változik, és egy példa már nem fér el, az őr piros.

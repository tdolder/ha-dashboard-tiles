# Testpagina en afbeeldingen

`page.html` tekent één tegel met nagebootste Home Assistant-gegevens (`mock.js`, per tegel in `scenes.js`). De pagina gebruikt de voorbeelden uit `../examples/` en de bundel uit `../dist/`.

Voorbereiden:

```bash
npm install playwright @mdi/js js-yaml
npx playwright install chromium
node make-assets.js        # maakt mdi-all.js en configs.js
```

Afbeeldingen maken (komen in `tools/out/`):

```bash
node shoot.js                       # alle tegels, licht en donker
node shoot.js itho-fan-card         # alleen deze tegel
```

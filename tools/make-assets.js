// Maakt mdi-all.js (alle MDI-iconen) en configs.js (de voorbeelden als JSON) voor page.html
const fs = require('fs'), path = require('path'), yaml = require('js-yaml'), m = require('@mdi/js');
const icons = {}; for (const k in m) if (k.startsWith('mdi')) icons[k.slice(3).toLowerCase()] = m[k];
fs.writeFileSync(path.join(__dirname, 'mdi-all.js'), 'window.MDI=' + JSON.stringify(icons));
const dir = path.join(__dirname, '../examples'), cfg = {};
for (const f of fs.readdirSync(dir)) if (f.endsWith('.yaml')) cfg[f.slice(0, -5)] = yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'));
fs.writeFileSync(path.join(__dirname, 'configs.js'), 'window.CFG=' + JSON.stringify(cfg, null, 1));
console.log(Object.keys(icons).length + ' iconen, ' + Object.keys(cfg).length + ' voorbeelden');

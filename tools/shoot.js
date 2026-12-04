const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const only = process.argv.slice(2);
const WIDE = { 'energy-flow-card': 460, 'power-price-card': 460, 'solar-forecast-card': 460, 'security-card': 460, 'camera-sensor-card': 460, 'ev-car-card': 460 };
(async () => {
  const cards = only.length ? only : fs.readdirSync(path.join(__dirname, '../cards')).map(f => f.replace('.js', ''));
  const b = await chromium.launch(); const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
  for (const c of cards) for (const dark of [0, 1]) {
    const ctx = await b.newContext({ viewport: { width: 520, height: 1400 }, deviceScaleFactor: 2, locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', colorScheme: dark ? 'dark' : 'light' });
    const p = await ctx.newPage(); const errs = [];
    await p.clock.setFixedTime(new Date('2026-06-17T13:40:00+02:00'));
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto('file://' + path.join(__dirname, 'page.html') + `?card=${c}&dark=${dark}&w=${WIDE[c] || 400}`);
    await p.waitForTimeout(1600);
    const el = await p.$(c);
    await el.screenshot({ path: `${OUT}/${c}${dark ? '-dark' : ''}.png`, omitBackground: false });
    if (errs.length) console.log(c, dark, errs.slice(0, 3));
    await ctx.close();
  }
  await b.close(); console.log('klaar');
})();

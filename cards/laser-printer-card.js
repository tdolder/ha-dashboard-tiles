/* Printer-tegel: status van de laserprinter met de tonercartridges. v1.0.0 */
(() => {
  const OK = '34,160,107', BUSY = '59,130,246', WARN = '245,166,35', BAD = '229,72,77', OFF = '100,116,139';
  const COL = { black: ['Zwart', '75,85,99'], cyan: ['Cyaan', '6,174,212'], magenta: ['Magenta', '226,58,140'], yellow: ['Geel', '234,179,8'] };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const guess = (s) => { const n = String(s || '').toLowerCase(); return n.includes('cyan') || n.includes('cyaan') ? 'cyan' : n.includes('magenta') ? 'magenta' : n.includes('yellow') || n.includes('geel') ? 'yellow' : 'black'; };
  const REASONS = [['media-empty', 'Het papier is op'], ['media-needed', 'Papier bijvullen'], ['media-jam', 'Het papier is vastgelopen'], ['door-open', 'Er staat een klep open'], ['cover-open', 'Er staat een klep open'], ['toner-empty', 'Een toner is op'], ['marker-supply-empty', 'Een toner is op'], ['toner-low', 'Een toner is bijna op'], ['marker-supply-low', 'Een toner is bijna op'], ['input-tray-missing', 'De papierlade ontbreekt'], ['output-area-full', 'De uitvoerlade is vol'], ['paused', 'De printer is gepauzeerd'], ['offline', 'De printer is offline']];
  const reason = (r, msg) => { const n = String(r || '').toLowerCase(); const hit = REASONS.find(([k]) => n.includes(k)); return hit ? hit[1] : msg || ''; };
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1]);

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="pr-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f7f9"/><stop offset="1" stop-color="#dfe3e8"/></linearGradient>
    <clipPath id="pr-clip"><rect x="26" y="63" width="68" height="44"/></clipPath>
  </defs>
  <ellipse cx="60" cy="103" rx="46" ry="4.500" fill="#000" opacity=".1"/>
  <rect class="glow" x="8" y="26" width="104" height="70" rx="14"/>
  <g class="in"><rect x="37" y="9" width="46" height="34" rx="2.500" fill="#fff" stroke="#c9ced6" stroke-width="1"/><rect x="43" y="16" width="26" height="2.200" rx="1.100" fill="#d5d9e0"/><rect x="43" y="21.500" width="34" height="2.200" rx="1.100" fill="#d5d9e0"/><rect x="43" y="27" width="20" height="2.200" rx="1.100" fill="#d5d9e0"/></g>
  <rect x="12" y="34" width="96" height="58" rx="10" fill="url(#pr-body)" stroke="#c3c8d0" stroke-width="1"/>
  <path d="M12 44a10 10 0 0 1 10-10h76a10 10 0 0 1 10 10v8H12z" fill="#3a414b"/>
  <rect class="disp" x="80" y="39" width="20" height="9" rx="2.500"/>
  <circle class="led" cx="22" cy="43.500" r="2.200"/>
  <g class="dots"><circle class="d-black" cx="24" cy="82" r="2.600"/><circle class="d-cyan" cx="32" cy="82" r="2.600"/><circle class="d-magenta" cx="40" cy="82" r="2.600"/><circle class="d-yellow" cx="48" cy="82" r="2.600"/></g>
  <rect x="24" y="59" width="72" height="7" rx="3.500" fill="#1b1e24"/>
  <g clip-path="url(#pr-clip)"><g class="out"><rect x="32" y="56" width="56" height="40" rx="2" fill="#fff" stroke="#c9ced6" stroke-width="1"/><rect x="38" y="64" width="20" height="9" rx="1.500" fill="rgb(6,174,212)" opacity=".8"/><rect x="62" y="64" width="20" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="62" y="69" width="14" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="38" y="78" width="44" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="38" y="83.500" width="36" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="38" y="89" width="12" height="3" rx="1.500" fill="rgb(226,58,140)" opacity=".8"/><rect x="53" y="89" width="12" height="3" rx="1.500" fill="rgb(234,179,8)" opacity=".9"/></g></g>
  <rect x="20" y="93" width="80" height="7" rx="3.500" fill="#c9ced6"/>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OFF};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--sc),.18),transparent 62%)}
ha-card[data-tint="1"]::before{opacity:1}
.top{display:flex;gap:14px;min-height:112px;position:relative;cursor:pointer}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode="print"] .dot{animation:pr-blink 1s ease-in-out infinite}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 2px -4px;position:relative}
.tks{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:6px;position:relative}
.tk{position:relative;border-radius:12px;background:var(--chip);display:flex;flex-direction:column;gap:7px;padding:7px 7px 8px;min-width:0;--tc:${OFF};transition:transform .1s,box-shadow .25s}
.tank{position:relative;height:58px;border-radius:7px;overflow:hidden;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent)}
.tk:active{transform:scale(.97)}
.fill{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,rgba(var(--tc),.95),rgba(var(--tc),.72));transition:height .6s}
.fill::after{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:rgba(255,255,255,.45)}
.pc{position:relative;display:flex;align-items:center;gap:4px;padding:0 3px;font-size:18px;line-height:1.1;font-weight:600;font-variant-numeric:tabular-nums;color:var(--primary-text-color)}
.pc ha-icon{--mdc-icon-size:16px;display:none}
.ft{position:relative;display:flex;flex-direction:column;gap:1px;min-width:0;padding:0 3px;margin-top:-4px}
.nm{display:flex;align-items:center;font-size:12px;font-weight:600;color:var(--primary-text-color);min-width:0}
.nm span,.cd{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd{font-size:10.5px;color:var(--secondary-text-color)}
.tk[data-lv="warn"]{box-shadow:inset 0 0 0 1.5px rgba(${WARN},.85)}
.tk[data-lv="warn"] .pc ha-icon{display:flex;color:rgb(${WARN})}
.tk[data-lv="low"]{box-shadow:inset 0 0 0 1.5px rgba(${BAD},.9)}
.tk[data-lv="low"] .pc ha-icon{display:flex;color:rgb(${BAD})}
/* afbeelding */
.glow{fill:rgb(var(--sc));opacity:0;filter:blur(8px);transition:opacity .6s}
ha-card[data-mode="print"] .glow{opacity:.3;animation:pr-glow 2.4s ease-in-out infinite}
ha-card[data-mode="stop"] .glow{opacity:.28}
.disp{fill:#15181d;transition:fill .5s}
ha-card[data-mode="idle"] .disp,ha-card[data-mode="print"] .disp{fill:#5aa2f7}
ha-card[data-mode="stop"] .disp{fill:rgb(${BAD})}
.led{fill:#6b7280}
ha-card[data-mode="idle"] .led{fill:#4ade80}
ha-card[data-mode="print"] .led{fill:#60a5fa;animation:pr-blink .7s ease-in-out infinite}
ha-card[data-mode="stop"] .led{fill:rgb(${BAD});animation:pr-blink 1.1s ease-in-out infinite}
.d-black{fill:#4b5563}.d-cyan{fill:rgb(6,174,212)}.d-magenta{fill:rgb(226,58,140)}.d-yellow{fill:rgb(234,179,8)}
.dots circle{transition:opacity .4s}
.dots circle.dim{opacity:.22}
ha-card[data-mode="off"] .dots circle{opacity:.22}
.out{display:none}
ha-card[data-mode="print"] .out{display:block;animation:pr-out 2.6s cubic-bezier(.3,0,.3,1) infinite}
ha-card[data-mode="print"] .in{animation:pr-in 2.6s cubic-bezier(.3,0,.3,1) infinite}
ha-card[data-mode="off"] .art{opacity:.6}
@keyframes pr-out{0%{transform:translateY(-34px)}62%,88%{transform:translateY(0);opacity:1}100%{transform:translateY(0);opacity:0}}
@keyframes pr-in{0%,100%{transform:translateY(0)}45%{transform:translateY(5px)}70%{transform:translateY(0)}}
@keyframes pr-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes pr-glow{0%,100%{opacity:.2}50%{opacity:.38}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:19px}.dot{display:none}.pill{padding:5px 8px}.tk{padding:6px 6px 8px}.pc{font-size:16.5px}.nm{font-size:11.5px}}
@media (prefers-reduced-motion:reduce){.out,.in,.led,.glow,.dot{animation:none!important}}
`;

  class LaserPrinterCard extends HTMLElement {
    static getStubConfig() { return { name: 'Printer', entity: '', toners: [] }; }

    setConfig(config) {
      if (!config || !config.entity) throw new Error('Geef de statussensor van de printer op (entity)');
      this._config = { warn: 20, ...config, toners: (config.toners || []).map((t) => (typeof t === 'string' ? { entity: t } : t)) };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    getCardSize() { return 5; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" data-tint="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  ${c.toners.length ? `<div class="lbl">${esc(c.toners_label || 'Toner')}</div><div class="tks" style="--n:${Math.min(c.toners.length, 4)}">${c.toners.map((t, i) => `<button class="tk" type="button" data-i="${i}"><span class="tank"><span class="fill"></span></span><span class="pc"><span class="pv"></span><ha-icon icon="mdi:alert-circle-outline"></ha-icon></span><span class="ft"><span class="nm"><span></span></span><span class="cd"></span></span></button>`).join('')}</div>` : ''}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), tks: $$('.tk') };
      $('.top').addEventListener('click', () => this._info(c.entity));
      this._el.tks.forEach((b) => b.addEventListener('click', () => this._info(c.toners[+b.dataset.i].entity)));
      this._built = true;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const o = h.states[c.entity], a = (o && o.attributes) || {};
      const key = [o ? o.state : '-', a.state_reason, a.state_message, ...c.toners.map((t) => (h.states[t.entity] ? h.states[t.entity].state : '-'))].join('|');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const toners = c.toners.map((t) => {
        const s = h.states[t.entity], sa = (s && s.attributes) || {}, fn = sa.friendly_name || '';
        const color = t.color || guess(t.entity + ' ' + fn), def = COL[color] || COL.black;
        const v = s ? parseFloat(s.state) : NaN, pct = isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : null;
        const low = t.low != null ? t.low : sa.marker_low_level != null ? sa.marker_low_level : 10;
        const codes = fn.match(/\b[A-Z]{1,3}\d{3,4}[A-Z]{0,2}\b/g);
        return { color, name: t.name || def[0], rgb: t.rgb || def[1], pct, code: t.code || (codes ? codes[codes.length - 1] : ''), lv: pct == null ? '' : pct <= low ? 'low' : pct <= c.warn ? 'warn' : '' };
      });
      const st = o ? o.state : 'unavailable';
      const mode = st === 'printing' ? 'print' : st === 'stopped' ? 'stop' : st === 'idle' ? 'idle' : 'off';
      const flagged = toners.filter((t) => t.lv), anyLow = flagged.some((t) => t.lv === 'low');
      const known = toners.filter((t) => t.pct != null), min = known.length ? known.reduce((m, t) => (t.pct < m.pct ? t : m)) : null;
      const sc = mode === 'print' ? BUSY : mode === 'stop' ? BAD : mode === 'off' ? OFF : anyLow ? BAD : flagged.length ? WARN : OK;
      e.card.style.setProperty('--sc', sc);
      e.card.dataset.mode = mode;
      e.card.dataset.tint = mode === 'print' || mode === 'stop' || (mode === 'idle' && flagged.length) ? '1' : '0';
      e.name.textContent = c.name || a.friendly_name || 'Printer';
      e.pill.textContent = mode === 'print' ? 'Print' : mode === 'stop' ? 'Gestopt' : mode === 'off' ? 'Niet bereikbaar' : flagged.length ? 'Toner laag' : 'Klaar';
      e.big.textContent = mode === 'print' ? 'Bezig met printen' : mode === 'stop' ? 'Printer is gestopt' : mode === 'off' ? 'Printer staat uit' : 'Klaar om te printen';
      const tonerTxt = flagged.length === 1 ? `${flagged[0].name} bijna op${flagged[0].code ? ' · bestel ' + flagged[0].code : ''}` : flagged.length ? `${list(flagged.map((t, i) => (i ? t.name.toLowerCase() : t.name)))} bijna op` : min ? `Laagste toner: ${min.name.toLowerCase()} ${min.pct}%` : '';
      e.sub.textContent = mode === 'stop' ? reason(a.state_reason, a.state_message) || 'Kijk op het scherm van de printer' : mode === 'off' ? 'Geen verbinding met de printer' : tonerTxt;
      toners.forEach((t, i) => {
        const b = e.tks[i];
        b.style.setProperty('--tc', t.rgb);
        b.dataset.lv = t.lv;
        b.querySelector('.fill').style.height = (t.pct == null ? 0 : Math.max(t.pct, 3)) + '%';
        b.querySelector('.fill').style.opacity = t.pct == null ? 0 : 1;
        b.querySelector('.pv').textContent = t.pct == null ? '–' : t.pct + '%';
        b.querySelector('.nm span').textContent = t.name;
        b.querySelector('.cd').textContent = t.code;
        b.setAttribute('aria-label', `${t.name} ${t.pct == null ? 'onbekend' : t.pct + ' procent'}`);
        const d = this.shadowRoot.querySelector('.d-' + t.color);
        if (d) d.classList.toggle('dim', t.lv === 'low');
      });
    }
  }

  if (!customElements.get('laser-printer-card')) {
    customElements.define('laser-printer-card', LaserPrinterCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'laser-printer-card', name: 'Printer-tegel', description: 'Status van de printer met het niveau van de tonercartridges.' });
  }
})();

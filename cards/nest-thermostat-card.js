/* Thermostaat-tegel: witte thermostaat met puntjes-display, kamertemperatuur, doeltemperatuur, eco en aan/uit. Met look: heater een infraroodpaneel. v1.1.0 */
(() => {
  const COLOR = { heat: '#ef6a2a', idle: '#6f7f8f', eco: '#3aa856' };
  const PILL = { off: 'Uit', heat: 'Verwarmt', idle: 'Stand-by', eco: 'Eco' };
  const FONT = {
    0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], 1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'], 3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], 5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], 7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], 9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    '.': ['0', '0', '0', '0', '0', '0', '1'], '*': ['000', '000', '000', '111', '101', '101', '111'],
    U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], I: ['111', '010', '010', '010', '010', '010', '111'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  };
  const matrix = (str, maxW, cy) => {
    const gl = String(str).split('').map((ch) => FONT[ch]).filter(Boolean);
    if (!gl.length) return '';
    const cols = gl.reduce((n, g) => n + g[0].length, 0) + gl.length - 1;
    const p = Math.min(3, maxW / cols), r = p * 0.4;
    let x = -((cols - 1) * p) / 2, out = '';
    gl.forEach((g) => {
      g.forEach((row, ry) => row.split('').forEach((b, cx) => {
        if (b === '1') out += `<circle cx="${(x + cx * p).toFixed(2)}" cy="${(cy + (ry - 3) * p).toFixed(2)}" r="${r.toFixed(2)}"/>`;
      }));
      x += (g[0].length + 1) * p;
    });
    return out;
  };

  const ART = `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="bodyw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f6f7"/><stop offset="1" stop-color="#dfe1e5"/></linearGradient>
    <radialGradient id="sheen" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="82" y="23.500" width="13" height="5" rx="1.500" fill="#8b9199"/>
  <rect class="bodyw" x="11" y="26" width="98" height="98" rx="26" fill="url(#bodyw)" stroke="#d2d5da" stroke-width=".8"/>
  <g transform="translate(60 75)">
    <circle class="pulse" r="36.500"/>
    <circle class="lens" r="33"/>
    <circle r="33" fill="url(#sheen)"/>
    <circle class="ring" r="33"/>
    <g class="wv"><path d="M-4.500-21c-1.300 1.500 1.300 3 0 4.500s1.300 3 0 4.500"/><path d="M0-21c-1.300 1.500 1.300 3 0 4.500s1.300 3 0 4.500"/><path d="M4.500-21c-1.300 1.500 1.300 3 0 4.500s1.300 3 0 4.500"/></g>
    <path class="leaf" d="M-4.500-12.500c0-5 4-8 9.500-8c0 6-3 9.500-7.500 9.500c-.800 0-1.500-.300-2-.700z"/>
    <g class="dm"></g>
  </g>
</svg>`;

  const ART_H = `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="hpanel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fcfcfd"/><stop offset="1" stop-color="#e3e6ea"/></linearGradient>
    <radialGradient id="hwarm" cx=".5" cy=".46" r=".72"><stop offset="0" stop-color="#ff6a1f" stop-opacity=".95"/><stop offset=".55" stop-color="#ff8f4a" stop-opacity=".6"/><stop offset="1" stop-color="#ffb787" stop-opacity=".18"/></radialGradient>
  </defs>
  <rect class="hglow" x="22" y="22" width="76" height="106" rx="14"/>
  <rect x="33" y="17.500" width="9" height="5" rx="1.500" fill="#8b9199"/><rect x="78" y="17.500" width="9" height="5" rx="1.500" fill="#8b9199"/>
  <rect class="bodyw" x="22" y="20" width="76" height="108" rx="5" fill="url(#hpanel)" stroke="#cdd1d6" stroke-width="1"/>
  <rect x="25.500" y="23.500" width="69" height="101" rx="2.500" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="1"/>
  <rect class="hwarm" x="22" y="20" width="76" height="108" rx="5" fill="url(#hwarm)"/>
  <path d="M30 28L52 28L30 62Z" fill="#fff" opacity=".22"/>
  <g class="wv hw"><path d="M15 50l-8-3.500M14 74h-9M15 98l-8 3.500M105 50l8-3.500M106 74h9M105 98l8 3.500M42 134l-3 8M60 135v9M78 134l3 8"/></g>
  <circle class="hled" cx="89" cy="119" r="2.600"/>
  <g class="dm" display="none"></g>
</svg>`;

  const CSS = `
:host{display:block;height:100%}
ha-card{height:100%;box-sizing:border-box;display:flex;gap:14px;padding:12px 14px 12px 12px;overflow:hidden;cursor:pointer;position:relative;--la:var(--flow);--flow:#6f7f8f;
  --chip:color-mix(in srgb,var(--secondary-text-color) 13%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,color-mix(in srgb,var(--la) 16%,transparent),transparent 62%)}
ha-card[data-kind=heat]::before{opacity:1}
ha-card[data-kind=off]{--la:var(--disabled-text-color,#9e9e9e)}
.art{flex:0 0 auto;height:100%;min-height:110px;aspect-ratio:120/150;position:relative}
.art svg{display:block;height:100%;width:100%;transition:opacity .6s}
ha-card[data-kind=off] .art svg{opacity:.75}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;position:relative}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;
  color:var(--la);background:color-mix(in srgb,var(--la) 15%,transparent);white-space:nowrap}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-kind=heat] .dot{animation:nt-blink 1.6s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.now{display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;font-size:14px;font-weight:500;color:var(--primary-text-color);min-width:0}
.nowtxt{flex:0 0 auto;font-size:34px;line-height:1.05;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
.nowtxt small{font-size:17px;font-weight:500;color:var(--secondary-text-color);margin-left:2px;letter-spacing:0}
.hum{flex:0 0 auto;display:flex;align-items:center;gap:4px;margin-left:2px;padding-top:9px;white-space:nowrap}
.hum ha-icon{--mdc-icon-size:16px;color:var(--la);display:flex}
.trow{display:flex;align-items:center;gap:6px;margin-top:2px}
.tgt{font-size:19px;line-height:1.1;font-weight:600;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums;min-width:56px;text-align:center}
.tgt small{font-size:13px;font-weight:500;color:var(--secondary-text-color);margin-left:1px}
.tgt.pend{color:var(--la)}
.sub{font-size:12.5px;line-height:1.3;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent}
.rb{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--secondary-text-color);background:var(--chip);transition:background .2s,color .2s,transform .1s}
.rb ha-icon{--mdc-icon-size:18px;display:flex;pointer-events:none}
.rb:active,.eco:active{transform:scale(.92)}
.rb:disabled{opacity:.4;cursor:default}
.tb{width:28px;height:28px}
.tb ha-icon{--mdc-icon-size:16px}
.foot{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:32px}
.eco{flex:0 0 auto;display:flex;align-items:center;gap:5px;height:32px;padding:0 12px 0 9px;border-radius:16px;border:0;cursor:pointer;background:var(--chip);
  color:var(--secondary-text-color);font-size:12.5px;font-weight:600;transition:background .2s,color .2s,transform .1s}
.eco ha-icon{--mdc-icon-size:16px;display:flex;pointer-events:none}
.eco.sel{background:#3aa856;color:#fff}
.gap{flex:1 1 auto}
.pw{color:var(--la);background:color-mix(in srgb,var(--la) 16%,transparent)}
ha-card[data-kind=off] .pw{color:var(--secondary-text-color);background:var(--chip)}
[hidden]{display:none!important}
/* afbeelding */
.leaf{fill:#fff;display:none}
ha-card[data-eco="1"] .leaf{display:inline}
.bodyw{filter:drop-shadow(0 2px 3px rgba(0,0,0,.2))}
.lens{fill:#a9b0ba;transition:fill .8s}
ha-card[data-kind=heat] .lens{fill:#ee6f31}
ha-card[data-kind=eco] .lens{fill:#48b062}
ha-card[data-kind=off] .lens{fill:#c9cdd3}
.ring{fill:none;stroke:#fff;stroke-width:1.400}
.pulse{fill:none;stroke:var(--flow);stroke-width:2;opacity:0}
ha-card[data-kind=heat] .pulse{animation:nt-ring 2.400s ease-in-out infinite}
.dm circle{fill:#fff}
.dm{filter:drop-shadow(0 .5px .6px rgba(40,50,65,.3))}
.wv{display:none;fill:none;stroke:#fff;stroke-width:1.500;stroke-linecap:round}
ha-card[data-kind=heat] .wv{display:inline;animation:nt-wv 1.900s ease-in-out infinite}
.hwarm{opacity:0;transition:opacity 1.200s}
ha-card[data-kind=heat] .hwarm{opacity:1;animation:nt-warm 2.400s ease-in-out infinite}
.hled{fill:#b8bdc4;transition:fill .8s}
ha-card[data-kind=heat] .hled{fill:#ee6f31}
ha-card[data-kind=idle] .hled{fill:#3aa856}
.hglow{fill:#ee6f31;opacity:0;filter:blur(7px)}
ha-card[data-kind=heat] .hglow{animation:nt-ring 2.400s ease-in-out infinite}
.wv.hw{stroke:#ee6f31;stroke-width:2.200}
@keyframes nt-warm{0%,100%{opacity:.78}50%{opacity:1}}
@keyframes nt-ring{0%,100%{opacity:.1}50%{opacity:.75}}
@keyframes nt-wv{0%,100%{opacity:.5;transform:translateY(1px)}50%{opacity:1;transform:translateY(-1px)}}
@keyframes nt-blink{0%,100%{opacity:1}50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.dot,.pulse,.wv,.hglow,.hwarm{animation:none!important}ha-card[data-kind=heat] .hglow{opacity:.5}ha-card[data-kind=heat] .pulse{opacity:.6}}
`;

  class NestThermostatCard extends HTMLElement {
    static getStubConfig() { return { entity: 'climate.living_room' }; }

    setConfig(config) {
      if (!config || !config.entity) throw new Error('Geef een climate-entiteit op (entity: climate....)');
      this._config = { ...config };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
    }

    disconnectedCallback() {
      clearTimeout(this._tSend);
      clearTimeout(this._tClear);
      this._pt = null;
    }

    getCardSize() { return 3; }

    getGridOptions() { return { columns: 12, rows: 3, min_columns: 9, min_rows: 3 }; }

    _call(service, data) {
      const h = this._hass;
      if (!h) return;
      Promise.resolve(h.callService('climate', service, { entity_id: this._config.entity, ...data })).catch(() => {});
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-kind="off" data-look="${c.look === 'heater' ? 'heater' : 'nest'}" role="button" tabindex="0">
  <div class="art">${c.look === 'heater' ? ART_H : ART}</div>
  <div class="info">
    <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
    <div class="main">
      <div class="now"><span class="nowtxt" title="Kamertemperatuur"></span><span class="hum" title="Luchtvochtigheid"><ha-icon icon="mdi:water-percent"></ha-icon><span class="humtxt"></span></span></div>
      <div class="trow">
        <button class="rb tb tdn" type="button" aria-label="Lager"><ha-icon icon="mdi:minus"></ha-icon></button>
        <div class="tgt" title="Ingestelde temperatuur"></div>
        <button class="rb tb tup" type="button" aria-label="Hoger"><ha-icon icon="mdi:plus"></ha-icon></button>
      </div>
      <div class="sub"></div>
    </div>
    <div class="foot">
      <button class="eco" type="button" title="Eco-stand"><ha-icon icon="mdi:leaf"></ha-icon><span>Eco</span></button>
      <div class="gap"></div>
      <button class="rb pw" type="button" aria-label="Aan/uit"><ha-icon icon="mdi:power"></ha-icon></button>
    </div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = {
        card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), now: $('.now'), nowtxt: $('.nowtxt'), hum: $('.hum'), humtxt: $('.humtxt'),
        trow: $('.trow'), tgt: $('.tgt'), tdn: $('.tdn'), tup: $('.tup'), sub: $('.sub'), eco: $('.eco'), pw: $('.pw'),
        dm: $('.dm'),
      };
      const e = this._el;
      this._dmTxt = null;
      const open = () => this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: c.entity } }));
      e.card.addEventListener('click', open);
      e.card.addEventListener('keydown', (ev) => { if (ev.target === e.card && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); open(); } });
      const stop = (el, fn) => el.addEventListener('click', (ev) => { ev.stopPropagation(); fn(ev); });
      const st = () => this._hass && this._hass.states[c.entity];
      stop(e.tdn, () => this._step(-1));
      stop(e.tup, () => this._step(1));
      stop(e.eco, () => { const o = st(); if (o && o.state !== 'unavailable') this._call('set_preset_mode', { preset_mode: o.attributes.preset_mode === 'eco' ? 'none' : 'eco' }); });
      stop(e.pw, () => { const o = st(); if (o && o.state !== 'unavailable') this._call(o.state === 'off' ? 'turn_on' : 'turn_off', {}); });
      this._built = true;
    }

    _step(dir) {
      const o = this._hass && this._hass.states[this._config.entity];
      if (!o || o.state === 'unavailable') return;
      const a = o.attributes || {};
      const base = this._pt != null ? this._pt : a.temperature;
      if (typeof base !== 'number') return;
      const step = a.target_temp_step || 0.5;
      const lo = typeof a.min_temp === 'number' ? a.min_temp : 10, hi = typeof a.max_temp === 'number' ? a.max_temp : 32;
      this._pt = Math.min(hi, Math.max(lo, Math.round((base + dir * step) / step) * step));
      clearTimeout(this._tSend);
      clearTimeout(this._tClear);
      this._sending = true;
      this._tSend = setTimeout(() => {
        this._sending = false;
        this._call('set_temperature', { temperature: this._pt });
        this._tClear = setTimeout(() => { this._pt = null; this._update(true); }, 6000);
      }, 800);
      this._update(true);
    }

    _update(force) {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const o0 = h.states[c.entity];
      const key = o0 ? o0.state + '|' + o0.last_updated : '-';
      if (!force && this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const lang = (h.locale && h.locale.language) || 'nl';
      const num = (v, d) => new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
      const deg = (v) => num(v, Number.isInteger(v) ? 0 : 1);
      const o = o0, offline = !o || o.state === 'unavailable' || o.state === 'unknown';
      const a = (o && o.attributes) || {};
      const mode = offline ? 'off' : o.state;
      const eco = !offline && a.preset_mode === 'eco';
      let kind = 'off';
      // geeft het apparaat zelf niet door of het brandt, dan volgt dat uit kamer- en doeltemperatuur
      const guess = a.hvac_action == null && typeof a.current_temperature === 'number' && typeof a.temperature === 'number' && a.current_temperature < a.temperature;
      if (mode !== 'off') kind = a.hvac_action === 'heating' || a.hvac_action === 'preheating' || guess ? 'heat' : (eco ? 'eco' : 'idle');

      if (this._pt != null && !this._sending && a.temperature === this._pt) { this._pt = null; clearTimeout(this._tClear); }
      const target = this._pt != null ? this._pt : a.temperature;
      const hasTarget = !offline && mode !== 'off' && typeof target === 'number';
      const cur = typeof a.current_temperature === 'number' ? a.current_temperature : null;
      const unit = (h.config && h.config.unit_system && h.config.unit_system.temperature) || '°C';

      const e = this._el;
      e.card.dataset.kind = kind;
      e.card.dataset.eco = eco ? '1' : '0';
      e.card.style.setProperty('--flow', COLOR[kind] || COLOR.idle);
      const heater = c.look === 'heater';
      e.name.textContent = c.name || a.friendly_name || (heater ? 'Verwarming' : 'Thermostaat');
      e.pill.textContent = PILL[kind];

      e.now.hidden = offline || cur == null;
      if (cur != null) e.nowtxt.innerHTML = `${deg(cur)}<small>${unit}</small>`;
      e.hum.hidden = typeof a.current_humidity !== 'number';
      if (typeof a.current_humidity === 'number') e.humtxt.textContent = `${num(a.current_humidity, 0)}%`;

      e.trow.hidden = !hasTarget;
      if (hasTarget) {
        e.tgt.innerHTML = `${deg(target)}<small>${unit}</small>`;
        e.tgt.classList.toggle('pend', this._pt != null);
        e.tdn.disabled = typeof a.min_temp === 'number' && target <= a.min_temp;
        e.tup.disabled = typeof a.max_temp === 'number' && target >= a.max_temp;
      }
      const sub = offline ? 'Niet verbonden' : (mode === 'off' ? 'Verwarming uit' : (hasTarget ? '' : 'Geen doeltemperatuur'));
      e.sub.hidden = !sub;
      e.sub.textContent = sub;

      e.eco.hidden = offline || !(a.preset_modes || []).includes('eco');
      e.eco.classList.toggle('sel', eco);
      e.pw.hidden = offline;
      e.pw.title = mode === 'off' ? 'Aanzetten' : 'Uitzetten';

      const txt = offline ? '' : (hasTarget ? String(Math.round(target * 10) / 10) + '*' : (mode === 'off' ? 'UIT' : ''));
      if (txt !== this._dmTxt) { this._dmTxt = txt; e.dm.innerHTML = heater ? matrix(txt, 32, 0) : matrix(txt, 50, 4); }
    }
  }

  if (!customElements.get('nest-thermostat-card')) {
    customElements.define('nest-thermostat-card', NestThermostatCard);
    window.customCards = window.customCards || [];
    window.customCards.push({
      type: 'nest-thermostat-card',
      name: 'Thermostaat-tegel',
      description: 'Witte thermostaat met puntjes-display, kamertemperatuur, doeltemperatuur, eco en aan/uit.',
    });
  }
})();

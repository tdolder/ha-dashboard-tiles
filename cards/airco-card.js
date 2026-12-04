/* Airco-tegel: wandunit met geanimeerde luchtstroom, temperatuur, standen, ventilator en aan/uit. v1.2.0 */
(() => {
  const COLOR = { cool: '#2b8fe6', heat: '#ef6a2a', dry: '#12a3a8', fan: '#6f7f8f', auto: '#8a63d2', idle: '#7b8794' };
  const ACTION = { cooling: 'cool', heating: 'heat', preheating: 'heat', defrosting: 'heat', drying: 'dry', fan: 'fan', idle: 'idle' };
  const MODE_KIND = { cool: 'cool', heat: 'heat', dry: 'dry', fan_only: 'fan', heat_cool: 'auto', auto: 'auto' };
  const PILL = { off: 'Uit', cool: 'Koelt', heat: 'Verwarmt', dry: 'Droogt', fan: 'Ventileert', auto: 'Auto', idle: 'Stand-by' };
  const MODES = [
    ['cool', 'mdi:snowflake', 'Koelen'], ['heat', 'mdi:fire', 'Verwarmen'], ['heat_cool', 'mdi:sun-snowflake-variant', 'Automatisch'],
    ['auto', 'mdi:thermostat-auto', 'Automatisch'], ['dry', 'mdi:water-percent', 'Drogen'], ['fan_only', 'mdi:fan', 'Ventileren'],
  ];
  const FAN_NL = { auto: 'Auto', silence: 'Stil', quiet: 'Stil', low: 'Laag', medium: 'Midden', high: 'Hoog' };
  const SPEED = { silence: 2.6, quiet: 2.6, low: 2.1, medium: 1.5, high: 1, 1: 2.2, 2: 1.8, 3: 1.45, 4: 1.15, 5: 0.9, auto: 1.5 };
  const fanLabel = (m) => FAN_NL[String(m).toLowerCase()] || String(m);

  const ART = `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dde2e8"/></linearGradient>
    <linearGradient id="flow" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="90"><stop offset="0" class="f0"/><stop offset=".7" class="f1"/><stop offset="1" class="f2"/></linearGradient>
  </defs>
  <ellipse cx="60" cy="58.5" rx="49" ry="3" fill="#000" opacity=".1"/>
  <rect x="6" y="12" width="108" height="43" rx="11" fill="url(#body)" stroke="#bfc6ce"/>
  <path d="M18 19.5h84" stroke="#d2d8de" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M8.5 41.5h103" stroke="#cdd3d9"/>
  <rect x="16" y="45" width="88" height="6.5" rx="3.2" fill="#20262d"/>
  <rect class="flap" x="13" y="44.2" width="94" height="7.8" rx="3.9" fill="#f2f4f7" stroke="#c3cad1"/>
  <circle class="led" cx="101" cy="34.5" r="1.8"/>
  <g class="streams" transform="translate(60 56)"><g class="sway" fill="none" stroke="url(#flow)" stroke-width="3.2" stroke-linecap="round">
    <path class="st" d="M-30 7C-34 32-46 52-50 84"/>
    <path class="st" d="M-15 7C-17 34-24 56-28 88"/>
    <path class="st" d="M0 7V90"/>
    <path class="st" d="M15 7C17 34 24 56 28 88"/>
    <path class="st" d="M30 7C34 32 46 52 50 84"/>
  </g></g>
</svg>`;

  const CSS = `
:host{display:block;height:100%}
ha-card{height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:12px 14px 12px 12px;overflow:hidden;cursor:pointer;position:relative;--la:var(--flow);--flow:#7b8794;--spd:1.5s;
  --chip:color-mix(in srgb,var(--secondary-text-color) 13%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,color-mix(in srgb,var(--la) 16%,transparent),transparent 62%)}
ha-card[data-on="1"]::before{opacity:1}
ha-card[data-kind=off]{--la:var(--disabled-text-color,#9e9e9e)}
.top{flex:1 1 auto;min-height:0;display:flex;gap:14px}
.art{flex:0 0 auto;height:100%;min-height:110px;aspect-ratio:120/150;position:relative}
.art svg{display:block;height:100%;width:100%;transition:filter .6s,opacity .6s}
ha-card[data-kind=off] .art svg{filter:grayscale(1);opacity:.6}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;position:relative}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;
  color:var(--la);background:color-mix(in srgb,var(--la) 15%,transparent);white-space:nowrap}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-on="1"] .dot{animation:ac-blink 1.6s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:3px}
.prog{display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;font-size:14px;font-weight:500;color:var(--primary-text-color);min-width:0}
.prog .nowtxt{flex:0 0 auto;font-size:34px;line-height:1.05;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums;overflow:visible}
.nowtxt small{font-size:17px;font-weight:500;color:var(--secondary-text-color);margin-left:2px;letter-spacing:0}
.prog ha-icon{--mdc-icon-size:16px;color:var(--la);flex:0 0 auto;display:flex}
.prog span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.prog .hum{flex:0 0 auto;display:flex;align-items:center;gap:4px;margin-left:2px;padding-top:9px;overflow:visible;cursor:pointer}
.trow{display:flex;align-items:center;gap:6px;margin-top:2px}
.big{font-size:19px;line-height:1.1;font-weight:600;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums;min-width:50px;text-align:center}
.big small{font-size:13px;font-weight:500;color:var(--secondary-text-color);margin-left:1px}
.big.pend{color:var(--la)}
ha-card[data-kind=off] .big{color:var(--secondary-text-color)}
.sub{font-size:12.5px;line-height:1.3;color:var(--secondary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
button{font:inherit;-webkit-tap-highlight-color:transparent}
.rb{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--secondary-text-color);background:var(--chip);transition:background .2s,color .2s,transform .1s}
.rb ha-icon{--mdc-icon-size:18px;display:flex;pointer-events:none}
.rb:active{transform:scale(.9)}
.rb:disabled{opacity:.4;cursor:default}
.tb{width:28px;height:28px}
.tb ha-icon{--mdc-icon-size:16px}
.strip{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:32px}
.mb.sel{background:var(--mc);color:#fff}
.gap{flex:1 1 auto}
.fanchip{position:relative;flex:0 1 auto;min-width:0;display:flex;align-items:center;gap:5px;height:32px;padding:0 11px 0 9px;border-radius:16px;background:var(--chip);
  color:var(--primary-text-color);font-size:12.5px;font-weight:600;white-space:nowrap;cursor:pointer}
.fanchip ha-icon{--mdc-icon-size:16px;display:flex;color:var(--secondary-text-color);pointer-events:none}
.fansel{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;margin:0;font-size:16px;-webkit-appearance:none;appearance:none}
.pw{color:var(--la);background:color-mix(in srgb,var(--la) 16%,transparent)}
ha-card[data-kind=off] .pw{color:var(--secondary-text-color);background:var(--chip)}
[hidden]{display:none!important}
/* afbeelding */
.f0{stop-color:var(--flow);stop-opacity:.95}
.f1{stop-color:var(--flow);stop-opacity:.4}
.f2{stop-color:var(--flow);stop-opacity:0}
.led{fill:#c3cad1;transition:fill .4s}
ha-card:not([data-kind=off]) .led{fill:var(--flow)}
.flap{transition:transform .8s ease}
ha-card:not([data-kind=off]) .flap{transform:translateY(7.2px)}
.streams{opacity:0;transition:opacity .6s}
ha-card:not([data-kind=off]) .streams{opacity:1}
ha-card[data-kind=idle] .streams{opacity:.35}
.st{stroke-dasharray:9 8}
.sway{transform-origin:0 0}
ha-card[data-on="1"] .st{animation:ac-flow var(--spd) linear infinite}
ha-card[data-on="1"][data-swing="1"] .sway{animation:ac-sway 3.8s ease-in-out infinite alternate}
@keyframes ac-flow{to{stroke-dashoffset:-34}}
@keyframes ac-sway{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
@keyframes ac-blink{0%,100%{opacity:1}50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.st,.sway,.dot{animation:none!important}}
`;

  class AircoCard extends HTMLElement {
    static getStubConfig() { return { entity: 'climate.keuken' }; }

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

    getCardSize() { return 4; }

    getGridOptions() { return { columns: 12, rows: 4, min_columns: 9, min_rows: 4 }; }

    _call(service, data) {
      const h = this._hass;
      if (!h) return;
      Promise.resolve(h.callService('climate', service, { entity_id: this._config.entity, ...data })).catch(() => {});
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-kind="off" role="button" tabindex="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main">
        <div class="prog"><span class="nowtxt" title="Kamertemperatuur"></span><span class="hum" title="Luchtvochtigheid"><ha-icon icon="mdi:water-percent"></ha-icon><span class="humtxt"></span></span></div>
        <div class="trow">
          <button class="rb tb tdn" type="button" aria-label="Kouder"><ha-icon icon="mdi:minus"></ha-icon></button>
          <div class="big" title="Ingestelde temperatuur"></div>
          <button class="rb tb tup" type="button" aria-label="Warmer"><ha-icon icon="mdi:plus"></ha-icon></button>
        </div>
        <div class="sub"></div>
      </div>
    </div>
  </div>
  <div class="strip">
    <div class="modes" style="display:contents"></div>
    <div class="gap"></div>
    <label class="fanchip" title="Ventilatorsnelheid"><ha-icon icon="mdi:weather-windy"></ha-icon><span class="fantxt"></span><select class="fansel" aria-label="Ventilatorsnelheid"></select></label>
    <button class="rb pw" type="button" aria-label="Aan/uit"><ha-icon icon="mdi:power"></ha-icon></button>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = {
        card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), prog: $('.prog'), now: $('.nowtxt'), hum: $('.hum'), humtxt: $('.humtxt'), trow: $('.trow'), big: $('.big'),
        tdn: $('.tdn'), tup: $('.tup'), sub: $('.sub'), modes: $('.modes'), fanchip: $('.fanchip'), fantxt: $('.fantxt'), fansel: $('.fansel'), pw: $('.pw'),
      };
      const e = this._el;
      const info = (id) => this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } }));
      const open = () => info(c.entity);
      e.card.addEventListener('click', open);
      e.card.addEventListener('keydown', (ev) => { if (ev.target === e.card && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); open(); } });
      const stop = (el, fn) => el.addEventListener('click', (ev) => { ev.stopPropagation(); if (fn) fn(ev); });
      stop(e.tdn, () => this._step(-1));
      stop(e.tup, () => this._step(1));
      stop(e.fanchip);
      stop(e.hum, () => info(c.humidity));
      e.fansel.addEventListener('change', () => { const v = e.fansel.value; e.fantxt.textContent = fanLabel(v); this._call('set_fan_mode', { fan_mode: v }); });
      stop(e.pw, () => {
        const o = this._hass && this._hass.states[c.entity];
        if (!o || o.state === 'unavailable') return;
        this._call(o.state === 'off' ? 'turn_on' : 'turn_off', {});
      });
      stop(e.modes, (ev) => {
        const b = ev.target.closest ? ev.target.closest('.mb') : null;
        const o = this._hass && this._hass.states[c.entity];
        if (!b || !o || o.state === b.dataset.mode) return;
        this._call('set_hvac_mode', { hvac_mode: b.dataset.mode });
      });
      this._modeKey = '';
      this._fanKey = '';
      this._built = true;
    }

    _step(dir) {
      const o = this._hass && this._hass.states[this._config.entity];
      if (!o || o.state === 'unavailable') return;
      const a = o.attributes || {};
      const base = this._pt != null ? this._pt : a.temperature;
      if (typeof base !== 'number') return;
      const step = a.target_temp_step || 0.5;
      const lo = typeof a.min_temp === 'number' ? a.min_temp : 7, hi = typeof a.max_temp === 'number' ? a.max_temp : 35;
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
      const ids = [c.entity, c.outside, c.humidity, c.energy].filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state + '|' + o.last_updated : '-'; }).join('~');
      if (!force && this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const S = (id) => (id ? h.states[id] : undefined);
      const bad = (o) => !o || o.state === 'unavailable' || o.state === 'unknown' || o.state === '';
      const lang = (h.locale && h.locale.language) || 'nl';
      const num = (v, d) => new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
      const deg = (v) => num(v, Number.isInteger(v) ? 0 : 1);

      const o = S(c.entity), offline = bad(o), a = (o && o.attributes) || {};
      const mode = offline ? 'off' : o.state;
      let kind = 'off';
      if (!offline && mode !== 'off') kind = ACTION[a.hvac_action] || MODE_KIND[mode] || 'fan';
      const active = kind !== 'off' && kind !== 'idle';
      const flowKind = kind === 'idle' || kind === 'off' ? (MODE_KIND[mode] || 'idle') : kind;

      if (this._pt != null && !this._sending && a.temperature === this._pt) { this._pt = null; clearTimeout(this._tClear); }
      const target = this._pt != null ? this._pt : a.temperature;
      const hasTarget = !offline && typeof target === 'number';
      const unit = (h.config && h.config.unit_system && h.config.unit_system.temperature) || '°C';

      const e = this._el;
      e.card.dataset.kind = kind;
      e.card.dataset.on = active ? '1' : '0';
      e.card.dataset.swing = a.swing_mode && String(a.swing_mode).toLowerCase() !== 'off' ? '1' : '0';
      e.card.style.setProperty('--flow', COLOR[flowKind] || COLOR.idle);
      e.card.style.setProperty('--spd', (SPEED[String(a.fan_mode).toLowerCase()] || 1.5) + 's');
      e.name.textContent = c.name || a.friendly_name || 'Airco';
      e.pill.textContent = PILL[kind] || PILL.off;

      const hum = S(c.humidity);
      const hasNow = typeof a.current_temperature === 'number';
      e.prog.hidden = offline || (!hasNow && bad(hum));
      e.now.innerHTML = hasNow ? `${deg(a.current_temperature)}<small>${unit}</small>` : '';
      e.hum.hidden = bad(hum);
      if (!bad(hum)) e.humtxt.textContent = `${num(parseFloat(hum.state), 0)}%`;

      e.trow.hidden = !hasTarget;
      if (hasTarget) {
        e.big.innerHTML = `${deg(target)}<small>${unit}</small>`;
        e.big.classList.toggle('pend', this._pt != null);
        e.tdn.disabled = typeof a.min_temp === 'number' && target <= a.min_temp;
        e.tup.disabled = typeof a.max_temp === 'number' && target >= a.max_temp;
      }

      const out = S(c.outside), en = S(c.energy), subParts = [];
      if (offline) subParts.push('Niet verbonden');
      else {
        if (!bad(out)) subParts.push(`Buiten ${deg(parseFloat(out.state))} ${unit}`);
        if (!bad(en)) subParts.push(`Vandaag ${num(parseFloat(en.state), 1)} ${(en.attributes && en.attributes.unit_of_measurement) || 'kWh'}`);
      }
      e.sub.hidden = !subParts.length;
      e.sub.textContent = subParts.join(' · ');

      const modes = (a.hvac_modes || []).filter((m) => m !== 'off');
      const mk = modes.join(',');
      if (mk !== this._modeKey) {
        this._modeKey = mk;
        e.modes.innerHTML = MODES.filter(([m]) => modes.includes(m)).map(([m, icon, label]) =>
          `<button class="rb mb" type="button" data-mode="${m}" title="${label}" aria-label="${label}" style="--mc:${COLOR[MODE_KIND[m]]}"><ha-icon icon="${icon}"></ha-icon></button>`).join('');
      }
      e.modes.querySelectorAll('.mb').forEach((b) => { b.classList.toggle('sel', b.dataset.mode === mode); b.disabled = offline; });

      const fans = a.fan_modes || [];
      const fk = fans.join('|');
      if (fk !== this._fanKey) {
        this._fanKey = fk;
        e.fansel.innerHTML = fans.map((f) => `<option value="${String(f).replace(/"/g, '&quot;')}">${fanLabel(f)}</option>`).join('');
      }
      e.fanchip.hidden = offline || !fans.length || a.fan_mode == null;
      if (a.fan_mode != null) {
        if (this.shadowRoot.activeElement !== e.fansel) e.fansel.value = a.fan_mode;
        e.fantxt.textContent = fanLabel(a.fan_mode);
      }
      e.pw.hidden = offline;
      e.pw.title = mode === 'off' ? 'Aanzetten' : 'Uitzetten';
    }
  }

  if (!customElements.get('airco-card')) {
    customElements.define('airco-card', AircoCard);
    window.customCards = window.customCards || [];
    window.customCards.push({
      type: 'airco-card',
      name: 'Airco-tegel',
      description: 'Airco met geanimeerde luchtstroom, doeltemperatuur, standen, ventilatorsnelheid en aan/uit.',
    });
  }
})();

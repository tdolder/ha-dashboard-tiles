/* Weer-tegel: actueel weer met bewegende afbeelding en een vooruitzicht per dag of per uur. v1.0.0 */
(() => {
  const COND = {
    sunny: ['Zonnig', 'mdi:weather-sunny', 'sun', ['sunbig']],
    'clear-night': ['Helder', 'mdi:weather-night', 'night', ['moon', 'stars']],
    partlycloudy: ['Half bewolkt', 'mdi:weather-partly-cloudy', 'sun', ['sun', 'cloud']],
    cloudy: ['Bewolkt', 'mdi:weather-cloudy', 'cloud', ['cloud2', 'cloud']],
    rainy: ['Regen', 'mdi:weather-rainy', 'rain', ['cloud2', 'cloud', 'rain']],
    pouring: ['Zware regen', 'mdi:weather-pouring', 'rain', ['cloud2', 'cloud', 'dark', 'rain', 'heavy']],
    lightning: ['Onweer', 'mdi:weather-lightning', 'storm', ['cloud2', 'cloud', 'dark', 'bolt']],
    'lightning-rainy': ['Onweer met regen', 'mdi:weather-lightning-rainy', 'storm', ['cloud2', 'cloud', 'dark', 'bolt', 'rain']],
    snowy: ['Sneeuw', 'mdi:weather-snowy', 'snow', ['cloud2', 'cloud', 'snow']],
    'snowy-rainy': ['Natte sneeuw', 'mdi:weather-snowy-rainy', 'snow', ['cloud2', 'cloud', 'snow', 'rain']],
    hail: ['Hagel', 'mdi:weather-hail', 'snow', ['cloud2', 'cloud', 'dark', 'snow', 'heavy']],
    fog: ['Mist', 'mdi:weather-fog', 'cloud', ['cloud', 'fog']],
    windy: ['Winderig', 'mdi:weather-windy', 'cloud', ['cloud', 'wind']],
    'windy-variant': ['Winderig', 'mdi:weather-windy-variant', 'cloud', ['cloud2', 'cloud', 'wind']],
    exceptional: ['Bijzonder weer', 'mdi:alert-circle-outline', 'storm', ['sun', 'cloud']],
  };
  const TINT = { sun: '245,166,35', night: '99,102,241', rain: '56,152,236', cloud: '125,138,150', snow: '110,185,235', storm: '139,92,246' };
  const DIRS = ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'];

  const cloud = (cls, tf) => `<g class="${cls}" transform="${tf}"><g class="cl"><circle cx="20" cy="30" r="13"/><circle cx="40" cy="21" r="18"/><circle cx="61" cy="29" r="14"/><rect x="8" y="28" width="66" height="15" rx="7.5"/></g></g>`;
  const rays = Array.from({ length: 8 }, (_, i) => `<rect x="-1.6" y="-29" width="3.2" height="8" rx="1.6" transform="rotate(${i * 45})"/>`).join('');
  const drops = [32, 45, 58, 71, 84, 97].map((x, i) => `<path class="drop" d="M${x} 87l-4 11" style="animation-delay:-${(i * 0.23).toFixed(2)}s"/>`).join('');
  const flakes = [34, 49, 64, 79, 94].map((x, i) => `<circle class="flake" cx="${x}" cy="89" r="2.6" style="animation-delay:-${(i * 0.45).toFixed(2)}s"/>`).join('');
  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <g class="p-stars"><circle class="star" cx="88" cy="20" r="2.2"/><circle class="star s2" cx="102" cy="48" r="1.7"/><circle class="star s3" cx="74" cy="64" r="1.5"/><circle class="star s2" cx="22" cy="78" r="1.7"/><circle class="star s3" cx="16" cy="26" r="1.4"/></g>
  <g class="p-moon"><path d="M58 18a26 26 0 1 0 17 46a22 22 0 0 1-17-46z" fill="#d3dcee" stroke="#9fb0cc" stroke-width="1"/></g>
  <g class="p-sun" transform="translate(40 36) scale(1.1)"><g class="rays" fill="#ffb21f">${rays}</g><circle r="16" fill="#ffc233"/></g>
  <g class="p-sunbig" transform="translate(60 56) scale(1.5)"><g class="rays" fill="#ffb21f">${rays}</g><circle r="16" fill="#ffc233"/></g>
  ${cloud('p-cloud2', 'translate(2 10) scale(.74)')}
  ${cloud('p-cloud', 'translate(12 28) scale(1.24)')}
  <path class="p-bolt" d="M68 74l-12 18h9l-6 16l18-23h-9l7-11z" fill="#ffcf33" stroke="#e0a800" stroke-width=".6" stroke-linejoin="round"/>
  <g class="p-rain">${drops}</g>
  <g class="p-snow">${flakes}</g>
  <g class="p-fog"><path d="M18 90h66M32 99h70M20 108h54"/></g>
  <g class="p-wind"><path d="M10 92h56q8 0 8-7t-7-6"/><path d="M26 102h64q7 0 7 6"/></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:125,138,150;--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:1;
  background:linear-gradient(120deg,rgba(var(--sc),.2),transparent 62%)}
.top{display:flex;gap:14px;height:124px;position:relative}
.art{flex:0 0 auto;height:100%;aspect-ratio:120/112;cursor:pointer}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 1 auto;min-width:0;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.pill span:last-child{overflow:hidden;text-overflow:ellipsis}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.big{font-size:34px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.big small{font-size:16px;font-weight:500;color:var(--secondary-text-color);margin-left:1px;letter-spacing:0}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foot{display:flex;gap:6px}
.fc{flex:1 1 0;min-width:0;height:32px;border-radius:16px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 8px}
.fc ha-icon{--mdc-icon-size:16px;display:flex;flex:0 0 auto;color:var(--secondary-text-color);transition:transform .6s}
.fc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fc.wind{flex:1.6 1 0}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0}
.lblrow{display:flex;align-items:center;justify-content:space-between;margin:0 0 -4px 2px;min-height:24px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.seg{display:flex;background:var(--chip);border-radius:12px;padding:2px}
.sg{height:20px;padding:0 10px;border-radius:10px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);background:transparent;transition:background .25s,color .25s}
.sg.on{background:var(--card-background-color,#fff);color:var(--primary-text-color);box-shadow:0 1px 2px rgba(0,0,0,.18)}
.fcast{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;min-height:118px}
.fd{border-radius:12px;background:var(--chip);display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 2px 6px;min-width:0}
.fd.now{background:rgba(var(--sc),.2);box-shadow:inset 0 0 0 1.5px rgba(var(--sc),.55)}
.fl{font-size:11.5px;font-weight:600;color:var(--secondary-text-color);line-height:1.2}
.fd.now .fl{color:var(--primary-text-color)}
.fd ha-icon{--mdc-icon-size:22px;display:flex;color:rgb(var(--ic,125,138,150))}
.fh{font-size:13.5px;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;line-height:1.2}
.fn{font-size:12px;color:var(--secondary-text-color);font-variant-numeric:tabular-nums;line-height:1.2;min-height:14px}
.rg{position:relative;width:4px;height:22px;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 22%,transparent)}
.rg i{position:absolute;left:0;right:0;border-radius:2px;background:linear-gradient(180deg,#f5a623,#3898ec)}
.fp{font-size:10.5px;font-weight:600;color:rgb(56,152,236);line-height:1.2;min-height:13px;white-space:nowrap;font-variant-numeric:tabular-nums}
.empty{grid-column:1/-1;display:flex;align-items:center;justify-content:center;font-size:12.5px;color:var(--secondary-text-color)}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
/* afbeelding */
.art [class^="p-"]{opacity:0;transition:opacity .8s}
.cl{fill:#eaeff4;stroke:#b4bfca;stroke-width:1.1;paint-order:stroke;transition:fill .8s}
.p-cloud2 .cl{fill:#d6dde5}
ha-card[data-parts~="dark"] .cl{fill:#9aa5b1;stroke:#7f8a96}
ha-card[data-parts~="dark"] .p-cloud2 .cl{fill:#838e9a}
ha-card[data-parts~="sun"] .p-sun,ha-card[data-parts~="sunbig"] .p-sunbig,ha-card[data-parts~="moon"] .p-moon,ha-card[data-parts~="stars"] .p-stars,
ha-card[data-parts~="cloud"] .p-cloud,ha-card[data-parts~="cloud2"] .p-cloud2,ha-card[data-parts~="rain"] .p-rain,ha-card[data-parts~="snow"] .p-snow,
ha-card[data-parts~="bolt"] .p-bolt,ha-card[data-parts~="fog"] .p-fog,ha-card[data-parts~="wind"] .p-wind{opacity:1}
.rays{animation:wx-spin 24s linear infinite;transform-box:fill-box;transform-origin:center}
.star{fill:#f2c94c}
.star{animation:wx-twinkle 2.6s ease-in-out infinite}
.s2{animation-delay:-.9s}.s3{animation-delay:-1.7s}
ha-card[data-parts~="cloud"] .p-cloud .cl{animation:wx-drift 7s ease-in-out infinite}
ha-card[data-parts~="cloud2"] .p-cloud2 .cl{animation:wx-drift 9s ease-in-out infinite reverse}
.drop{stroke:#3898ec;stroke-width:2.6;stroke-linecap:round;fill:none}
ha-card[data-parts~="rain"] .drop{animation:wx-rain .9s linear infinite}
ha-card[data-parts~="heavy"] .drop{animation-duration:.5s;stroke-width:3.2}
.flake{fill:#fff;stroke:#9dc3e6;stroke-width:.9}
ha-card[data-parts~="snow"] .flake{animation:wx-snow 2.6s linear infinite}
ha-card[data-parts~="heavy"] .flake{animation-duration:.8s}
ha-card[data-parts~="bolt"] .p-bolt{animation:wx-flash 2.8s steps(1,end) infinite}
.p-fog path,.p-wind path{fill:none;stroke:#9aa5b1;stroke-width:3.2;stroke-linecap:round}
ha-card[data-parts~="fog"] .p-fog path{animation:wx-drift 5s ease-in-out infinite}
ha-card[data-parts~="wind"] .p-wind path{stroke-dasharray:60 120;animation:wx-wind 2.2s linear infinite}
@keyframes wx-spin{to{transform:rotate(360deg)}}
@keyframes wx-twinkle{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes wx-drift{0%,100%{transform:translateX(-2.5px)}50%{transform:translateX(2.5px)}}
@keyframes wx-rain{0%{transform:translate(2px,-5px);opacity:0}25%{opacity:1}100%{transform:translate(-4px,14px);opacity:0}}
@keyframes wx-snow{0%{transform:translate(0,-4px);opacity:0}20%{opacity:1}100%{transform:translate(-5px,22px);opacity:0}}
@keyframes wx-flash{0%,62%,70%,78%,100%{opacity:0}64%,72%{opacity:1}}
@keyframes wx-wind{from{stroke-dashoffset:180}to{stroke-dashoffset:0}}
@container (max-width:380px){.top{height:112px;gap:12px}.big{font-size:30px}.fc{font-size:12px;padding:0 5px;gap:3px}.fh{font-size:13px}}
@media (prefers-reduced-motion:reduce){.rays,.star,.cl,.drop,.flake,.p-bolt,.p-fog path,.p-wind path{animation:none!important}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const num = (v, d = 0) => Number(v).toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const DAYS = ['Zo', 'Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za'];

  class WeatherSceneCard extends HTMLElement {
    static getStubConfig() { return { name: 'Weer', entity: 'weather.home' }; }

    setConfig(config) {
      if (!config || !config.entity) throw new Error('Geef een weer-entiteit op (entity: weather.xxx)');
      this._config = { sun: 'sun.sun', days: 6, hours: 8, hour_step: 2, ...config };
      this._store = 'weather-scene:' + this._config.entity;
      this._view = 'daily';
      try { const v = localStorage.getItem(this._store); if (v === 'hourly' || v === 'daily') this._view = v; } catch (e) { /* geen opslag beschikbaar */ }
      this._fc = { daily: null, hourly: null };
      this._built = false;
      this._key = '';
      this._unsubscribe();
      if (this._hass) { this._subscribe(); this._update(); }
    }

    set hass(hass) {
      const first = !this._hass || this._hass.connection !== hass.connection;
      this._hass = hass;
      if (first && this.isConnected) { this._unsubscribe(); this._subscribe(); }
      this._update();
    }

    connectedCallback() { if (this._hass && this._config) this._subscribe(); }

    disconnectedCallback() { this._unsubscribe(); }

    getCardSize() { return 6; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _subscribe() {
      const h = this._hass, c = this._config;
      if (!h || !c || !h.connection || this._subs) return;
      this._subs = ['daily', 'hourly'].map((type) => {
        try {
          return h.connection.subscribeMessage((ev) => { this._fc[type] = (ev && ev.forecast) || []; this._key = ''; this._update(); },
            { type: 'weather/subscribe_forecast', forecast_type: type, entity_id: c.entity });
        } catch (e) { return null; }
      });
      this._subs.forEach((p) => p && p.catch && p.catch(() => {}));
    }

    _unsubscribe() {
      (this._subs || []).forEach((p) => p && p.then && p.then((un) => { try { un(); } catch (e) { /* al gestopt */ } }).catch(() => {}));
      this._subs = null;
    }

    _info() { this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: this._config.entity } })); }

    _build() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-parts="">
  <div class="top">
    <div class="art" title="Meer weerinformatie">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot">
        <div class="fc wind"><ha-icon icon="mdi:navigation"></ha-icon><span></span></div>
        <div class="fc hum"><ha-icon icon="mdi:water-percent"></ha-icon><span></span></div>
      </div>
    </div>
  </div>
  <div class="lblrow"><span class="lbl">Vooruitzicht</span><div class="seg"><button class="sg" type="button" data-v="daily">Dagen</button><button class="sg" type="button" data-v="hourly">Uren</button></div></div>
  <div class="fcast"></div>
  <div class="stats">
    <div class="fc st1"><ha-icon></ha-icon><span></span></div>
    <div class="fc st2"><ha-icon icon="mdi:white-balance-sunny"></ha-icon><span></span></div>
    <div class="fc st3"><ha-icon icon="mdi:gauge"></ha-icon><span></span></div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), wind: $('.wind'), hum: $('.hum'), fcast: $('.fcast'),
        s1: $('.st1'), s2: $('.st2'), s3: $('.st3'), sgs: [...this.shadowRoot.querySelectorAll('.sg')] };
      $('.art').addEventListener('click', () => this._info());
      this._el.sgs.forEach((b) => b.addEventListener('click', () => {
        this._view = b.dataset.v;
        try { localStorage.setItem(this._store, this._view); } catch (e) { /* geen opslag beschikbaar */ }
        this._key = '';
        this._update();
      }));
      this._built = true;
    }

    _night(date) {
      const s = this._hass.states[this._config.sun];
      if (!s) return false;
      if (!date) return s.state === 'below_horizon';
      const tod = (iso) => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); };
      const up = tod(s.attributes.next_rising), down = tod(s.attributes.next_setting), t = date.getHours() * 60 + date.getMinutes();
      return t < up || t >= down;
    }

    _icon(cond, night) {
      if (night && cond === 'partlycloudy') return 'mdi:weather-night-partly-cloudy';
      if (night && cond === 'sunny') return 'mdi:weather-night';
      return (COND[cond] || COND.cloudy)[1];
    }

    _tint(cond, night) {
      const t = (COND[cond] || COND.cloudy)[2];
      return TINT[night && t === 'sun' ? 'night' : t];
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const o = h.states[c.entity], sun = h.states[c.sun];
      const key = [o ? o.state + '|' + o.last_updated : '-', sun ? sun.state : '-', this._view, (this._fc.daily || []).length, (this._fc.hourly || []).length, this._fc.daily && this._fc.daily[0] ? this._fc.daily[0].datetime : ''].join('~');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el;
      const ok = o && o.state !== 'unavailable' && o.state !== 'unknown';
      const a = (o && o.attributes) || {};
      const night = this._night();
      let cond = ok ? o.state : 'cloudy';
      if (!COND[cond]) cond = 'cloudy';
      let parts = COND[cond][3].slice();
      if (night) parts = parts.map((p) => (p === 'sun' ? 'moon' : p === 'sunbig' ? 'moon' : p)).concat(cond === 'sunny' ? ['stars'] : []);
      e.card.dataset.parts = ok ? parts.join(' ') : 'cloud';
      e.card.style.setProperty('--sc', this._tint(cond, night));
      e.name.textContent = c.name || 'Weer';
      e.pill.textContent = !ok ? 'Niet beschikbaar' : (night && cond === 'sunny' ? 'Helder' : COND[cond][0]);
      const unit = a.temperature_unit || '°C';
      e.big.innerHTML = typeof a.temperature === 'number' ? `${num(a.temperature, 1)}<small>${esc(unit)}</small>` : '–';

      const today = (this._fc.daily || [])[0];
      const bits = [];
      if (today && typeof today.templow === 'number') bits.push(`Vandaag ${num(today.templow)}° / ${num(today.temperature)}°`);
      if (today && today.precipitation > 0) bits.push(`${num(today.precipitation, 1)} mm`);
      if (!bits.length && typeof a.dew_point === 'number') bits.push(`Dauwpunt ${num(a.dew_point, 1)}°`);
      e.sub.textContent = bits.join(' · ');

      const wi = e.wind.querySelector('ha-icon');
      if (typeof a.wind_bearing === 'number') wi.style.transform = `rotate(${Math.round(a.wind_bearing + 180)}deg)`;
      const dir = typeof a.wind_bearing === 'number' ? DIRS[Math.round(a.wind_bearing / 45) % 8] + ' ' : '';
      e.wind.querySelector('span').textContent = typeof a.wind_speed === 'number' ? `${dir}${num(a.wind_speed)} ${(a.wind_speed_unit || 'km/h').replace('km/h', 'km/u')}` : 'Wind –';
      e.hum.querySelector('span').textContent = typeof a.humidity === 'number' ? `${num(a.humidity)}%` : '–';

      // vooruitzicht
      e.sgs.forEach((b) => b.classList.toggle('on', b.dataset.v === this._view));
      const list = this._fc[this._view];
      if (!list) e.fcast.innerHTML = '<div class="empty">Vooruitzicht laden...</div>';
      else if (!list.length) e.fcast.innerHTML = '<div class="empty">Geen vooruitzicht beschikbaar</div>';
      else if (this._view === 'daily') {
        const days = list.slice(0, c.days);
        const lo = Math.min(...days.map((d) => (typeof d.templow === 'number' ? d.templow : d.temperature)));
        const hi = Math.max(...days.map((d) => d.temperature));
        const span = Math.max(1, hi - lo);
        e.fcast.innerHTML = days.map((d, i) => {
          const dt = new Date(d.datetime), low = typeof d.templow === 'number' ? d.templow : d.temperature;
          const top = ((hi - d.temperature) / span) * 100, bot = ((low - lo) / span) * 100;
          return `<div class="fd${i === 0 ? ' now' : ''}" style="--ic:${this._tint(d.condition, false)}"><span class="fl">${i === 0 ? 'Nu' : DAYS[dt.getDay()]}</span><ha-icon icon="${this._icon(d.condition, false)}"></ha-icon>
            <span class="fh">${num(d.temperature)}°</span><span class="rg"><i style="top:${top.toFixed(0)}%;bottom:${bot.toFixed(0)}%"></i></span><span class="fn">${num(low)}°</span>
            <span class="fp">${d.precipitation > 0 ? num(d.precipitation, d.precipitation < 10 ? 1 : 0) + ' mm' : ''}</span></div>`;
        }).join('');
      } else {
        const hrs = list.filter((x, i) => i % c.hour_step === 0).slice(0, c.hours);
        const lo = Math.min(...hrs.map((d) => d.temperature)), hi = Math.max(...hrs.map((d) => d.temperature)), span = Math.max(1, hi - lo);
        e.fcast.innerHTML = hrs.map((d, i) => {
          const dt = new Date(d.datetime), n = this._night(dt);
          const pos = ((hi - d.temperature) / span) * 82;
          return `<div class="fd${i === 0 ? ' now' : ''}" style="--ic:${this._tint(d.condition, n)}"><span class="fl">${String(dt.getHours()).padStart(2, '0')}u</span><ha-icon icon="${this._icon(d.condition, n)}"></ha-icon>
            <span class="fh">${num(d.temperature)}°</span><span class="rg"><i style="top:${pos.toFixed(0)}%;height:18%"></i></span><span class="fn"></span>
            <span class="fp">${d.precipitation > 0 ? num(d.precipitation, 1) + ' mm' : ''}</span></div>`;
        }).join('');
      }

      // extra's
      const set = (el, icon, text) => { const ic = el.querySelector('ha-icon'); if (icon && ic.getAttribute('icon') !== icon) { ic.setAttribute('icon', icon); ic.icon = icon; } el.querySelector('span').textContent = text; };
      if (sun && sun.attributes.next_setting) {
        const up = sun.state === 'above_horizon';
        set(e.s1, up ? 'mdi:weather-sunset-down' : 'mdi:weather-sunset-up', (up ? 'Onder ' : 'Op ') + hhmm(new Date(up ? sun.attributes.next_setting : sun.attributes.next_rising)));
      } else set(e.s1, 'mdi:weather-sunset', '–');
      set(e.s2, null, typeof a.uv_index === 'number' ? `UV ${num(a.uv_index, 1)}` : 'UV –');
      set(e.s3, null, typeof a.pressure === 'number' ? `${Math.round(a.pressure)} ${a.pressure_unit || 'hPa'}` : '–');
    }
  }

  if (!customElements.get('weather-scene-card')) {
    customElements.define('weather-scene-card', WeatherSceneCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'weather-scene-card', name: 'Weer-tegel', description: 'Actueel weer met bewegende afbeelding en vooruitzicht per dag of uur.' });
  }
})();

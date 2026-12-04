/* Afzuiging-tegel: Itho centrale afzuiging (IthoWiFi) met stand, timers, toerental en luchtvochtigheid. v1.4.1 */
(() => {
  const setH = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; } };
  const AIR = '56,152,236', WET = '99,102,241', OFF = '120,128,140', OK = '46,184,114';
  const nl = (v, d) => v.toFixed(d).replace('.', ',');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const MODES = [['auto', 'Auto', 'mdi:fan-auto'], ['autonight', 'Nacht', 'mdi:weather-night'], ['low', 'Laag', 'mdi:fan-speed-1'], ['medium', 'Midden', 'mdi:fan-speed-2'], ['high', 'Hoog', 'mdi:fan-speed-3']];
  const TIMERS = [['timer_1', 10], ['timer_2', 20], ['timer_3', 30]];

  const blades = () => [0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="M0-3C5-6 9-13 6-19C2-20-1-15-1.5-3Z"/>`).join('');
  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="it-box" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset="1" stop-color="#d9dee4"/></linearGradient>
    <linearGradient id="it-pipe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c3cad2"/><stop offset=".5" stop-color="#eef1f4"/><stop offset="1" stop-color="#b7bfc8"/></linearGradient>
    <radialGradient id="it-hole" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a3038"/><stop offset="1" stop-color="#454d57"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="106" rx="44" ry="4" fill="#000" opacity=".1"/>
  <g class="air">
    <path class="fl f1" d="M27 2V24"/><path class="fl f2" d="M48 2V24"/><path class="fl f3" d="M72 2V24"/><path class="fl f4 out" d="M94 24V2"/>
  </g>
  <rect x="21" y="14" width="12" height="16" rx="2" fill="url(#it-pipe)" stroke="#a9b1ba" stroke-width=".6"/>
  <rect x="42" y="14" width="12" height="16" rx="2" fill="url(#it-pipe)" stroke="#a9b1ba" stroke-width=".6"/>
  <rect x="66" y="14" width="12" height="16" rx="2" fill="url(#it-pipe)" stroke="#a9b1ba" stroke-width=".6"/>
  <rect x="86" y="10" width="16" height="20" rx="2.5" fill="url(#it-pipe)" stroke="#a9b1ba" stroke-width=".6"/>
  <rect x="14" y="28" width="92" height="72" rx="7" fill="url(#it-box)" stroke="#b4bcc5"/>
  <path d="M14 40H106" stroke="#c9d0d7" stroke-width="1"/>
  <circle cx="60" cy="70" r="24" fill="url(#it-hole)"/>
  <circle class="ring" cx="60" cy="70" r="24.5" fill="none" stroke-width="2"/>
  <g transform="translate(60 70)"><g class="rot"><g class="bl">${blades()}</g><circle r="4.2" fill="#d5dae0"/><circle r="1.6" fill="#8d96a1"/></g></g>
  <circle cx="60" cy="70" r="24" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3" stroke-dasharray="10 140" transform="rotate(-120 60 70)"/>
  <circle class="led" cx="97" cy="34" r="1.6"/>
  <g class="drops"><path d="M24 50c0 2.5 4 2.5 4 0 0-1.6-2-3.6-2-3.6s-2 2-2 3.6z"/><path d="M92 54c0 2.2 3.5 2.2 3.5 0 0-1.4-1.75-3.1-1.75-3.1S92 52.6 92 54z"/></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OFF};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--sc),.17),transparent 62%)}
ha-card[data-run="1"]::before{opacity:1}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;background:none;padding:0}
.top{display:flex;gap:14px;min-height:112px;position:relative;cursor:pointer}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-run="1"] .dot{animation:it-blink 1.6s ease-in-out infinite}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.big small{font-size:15px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:5px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub b{font-weight:600;color:var(--primary-text-color)}
.modes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.md{height:48px;border-radius:12px;background:var(--chip);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11.5px;font-weight:600;color:var(--primary-text-color);min-width:0;transition:transform .1s,background .2s,color .2s,box-shadow .2s}
.md ha-icon{--mdc-icon-size:19px;display:flex;width:19px;height:19px;color:var(--secondary-text-color)}
.md span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.md.on{background:rgba(var(--sc),.18);color:rgb(var(--sc));box-shadow:inset 0 0 0 1.5px rgba(var(--sc),.75)}
.md.on ha-icon{color:rgb(var(--sc))}
.md.pend{opacity:.6}
.md:active,.tm:active{transform:scale(.95)}
.trow{display:flex;align-items:center;gap:6px}
.tl{flex:0 0 auto;display:flex;align-items:center;gap:5px;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:0 4px 0 2px}
.tl ha-icon{--mdc-icon-size:15px;display:flex;width:15px;height:15px}
.tms{flex:1 1 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.tm{position:relative;height:34px;border-radius:11px;background:var(--chip);font-size:12.5px;font-weight:600;color:var(--primary-text-color);overflow:hidden;font-variant-numeric:tabular-nums;transition:transform .1s,background .2s}
.tm i{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(var(--sc),.22);transition:width .8s}
.tm span{position:relative}
.tm.on{color:rgb(var(--sc));box-shadow:inset 0 0 0 1.5px rgba(var(--sc),.75)}
.sld{display:flex;align-items:center;gap:6px}
.sld .tl{min-width:0}
.tl{width:84px;box-sizing:border-box}
.str{margin:0 10px}
.str{position:relative;flex:1 1 auto;height:30px;touch-action:none;cursor:pointer}
.stb{position:absolute;left:0;right:0;top:12px;height:6px;border-radius:3px;background:color-mix(in srgb,var(--secondary-text-color) 20%,transparent)}
.stf{position:absolute;left:0;top:12px;height:6px;border-radius:3px;background:rgb(var(--sc));transition:width .3s}
.stk{position:absolute;top:5px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);border:2px solid rgb(var(--sc));box-sizing:border-box;transition:left .3s}
.str.drag .stf,.str.drag .stk{transition:none}
.str:focus-visible{outline:2px solid rgb(var(--sc));outline-offset:3px;border-radius:6px}
.sv{flex:0 0 auto;min-width:40px;text-align:right;font-size:13px;font-weight:700;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.dch{display:flex;align-items:center;gap:9px;border-radius:12px;background:var(--chip);padding:7px 8px 7px 10px;min-width:0;transition:background .3s,box-shadow .3s}
.dch[data-run="1"]{background:rgba(${AIR},.14);box-shadow:inset 0 0 0 1.5px rgba(${AIR},.6)}
.dch[data-off="1"]{opacity:.6}
.dch>ha-icon{--mdc-icon-size:18px;display:flex;width:18px;height:18px;flex:0 0 auto;color:rgb(${AIR})}
.dcx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px;cursor:pointer}
.dct{display:flex;align-items:baseline;gap:6px;min-width:0}
.dct b{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap}
.dct span{font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dcb{position:relative;height:4px;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 20%,transparent)}
.dcb i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:rgb(${AIR});transition:width .6s}
.dcb u{position:absolute;top:-3px;width:2px;height:10px;margin-left:-1px;border-radius:1px;background:var(--primary-text-color);opacity:.55}
.dcs{flex:0 0 auto;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums}
.dch[data-run="1"] .dcs{color:rgb(${AIR})}
.sw{flex:0 0 auto;position:relative;width:38px;height:22px;border-radius:11px;background:color-mix(in srgb,var(--secondary-text-color) 30%,transparent);transition:background .25s}
.sw::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .25s}
.sw.on{background:rgb(${AIR})}
.sw.on::after{transform:translateX(16px)}
.hum{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--secondary-text-color);cursor:pointer}
.hum .hl{flex:0 0 auto;width:96px;white-space:nowrap}
.hum.box ha-icon{color:var(--secondary-text-color);opacity:.7}
.hum ha-icon{--mdc-icon-size:15px;display:flex;width:15px;height:15px;color:rgb(var(--hc,${AIR}))}
.hbar{flex:1 1 auto;position:relative;height:6px;border-radius:3px;background:linear-gradient(90deg,rgba(${OK},.5) 0%,rgba(${OK},.5) 60%,rgba(${WET},.55) 75%,rgba(${WET},.85) 100%)}
.hbar b{position:absolute;top:-3px;width:4px;height:12px;margin-left:-2px;border-radius:2px;background:var(--primary-text-color);transition:left .8s}
.hv{flex:0 0 auto;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
[hidden]{display:none!important}
/* afbeelding */
.rot{animation:it-spin var(--sp,0s) linear infinite}
ha-card[data-run="0"] .rot{animation:none}
.bl path{fill:#c9cfd6}
.ring{stroke:rgb(var(--sc));opacity:0;transition:opacity .5s}
ha-card[data-run="1"] .ring{opacity:.8}
.led{fill:#9aa3ad}
ha-card[data-run="1"] .led{fill:#4ade80}
.fl{fill:none;stroke:rgb(${AIR});stroke-width:3.2;stroke-linecap:round;stroke-dasharray:.01 7;opacity:0;transition:opacity .5s}
.fl.out{stroke:color-mix(in srgb,var(--secondary-text-color) 70%,transparent)}
ha-card[data-run="1"] .fl{opacity:.85;animation:it-flow var(--fd,1.2s) linear infinite}
.drops path{fill:rgb(${WET});opacity:0;transition:opacity .6s}
ha-card[data-wet="1"] .drops path{opacity:.75}
@keyframes it-spin{to{transform:rotate(360deg)}}
@keyframes it-flow{to{stroke-dashoffset:-7.01}}
@keyframes it-blink{0%,100%{opacity:1}50%{opacity:.3}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:27px}.dot{display:none}.md{font-size:10.5px}.md ha-icon{--mdc-icon-size:17px}}
@media (prefers-reduced-motion:reduce){.rot,.fl,.dot{animation:none!important}}
`;

  class IthoFanCard extends HTMLElement {
    static getStubConfig() { return { name: 'Afzuiging', prefix: '' }; }

    setConfig(config) {
      if (!config || !config.prefix) throw new Error('Geef het voorvoegsel van de Itho op (prefix)');
      const p = config.prefix;
      this._e = { fan: `fan.${p}`, remote: `fan.${p}_virtual_remote_remote0`, mode: `sensor.${p}_ventilator_stand`, pct: `sensor.${p}_snelheidsstatus`, rpm: `sensor.${p}_ventilatorsnelheid`, hum: `sensor.${p}_luchtvochtigheid`, temp: `sensor.${p}_temperatuur`, left: `sensor.${p}_resterende_tijd`, last: `sensor.${p}_last_command`, demand: `number.${p}_fan_demand`,
        auto: `button.${p}_auto`, autonight: `button.${p}_auto_night`, low: `button.${p}_low`, medium: `button.${p}_medium`, high: `button.${p}_high`, timer_1: `button.${p}_timer_1`, timer_2: `button.${p}_timer_2`, timer_3: `button.${p}_timer_3`, ...(config.entities || {}) };
      this._config = { wet: 70, medium_speed: 120, base_speed: 20, shower_at: 5, ...config };
      this._built = false;
      this._key = '';
      this._pend = null;
      this._tmax = 0;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    disconnectedCallback() { clearTimeout(this._pendT); clearTimeout(this._spendT); clearTimeout(this._baseT); }

    getCardSize() { return 5; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    // standen en timers via de gekoppelde virtuele afstandsbediening, zodat de box zijn stand zelf meldt;
    // Midden kent die afstandsbediening niet, dat gaat via de knop van de module (vaste snelheid over I2C).
    _press(k) {
      const h = this._hass, E = this._e, rem = h.states[E.remote];
      const pm = { auto: 'auto', autonight: 'autonight', low: 'low', high: 'high', timer_1: 'timer1', timer_2: 'timer2', timer_3: 'timer3' }[k];
      this._pend = k;
      clearTimeout(this._pendT);
      this._pendT = setTimeout(() => { this._pend = null; this._key = ''; this._update(); }, 8000);
      if (this._config.control !== 'buttons' && rem && pm && (rem.attributes.preset_modes || []).includes(pm)) {
        h.callService('fan', 'set_preset_mode', { entity_id: E.remote, preset_mode: pm });
        // de box onthoudt de laatst ingestelde vaste snelheid als basis voor auto; bij Auto en Nacht die basis terugzetten
        if ((k === 'auto' || k === 'autonight') && h.states[E.low]) { clearTimeout(this._baseT); this._baseT = setTimeout(() => h.callService('button', 'press', { entity_id: E.low }), 1500); }
      } else if (E[k] && h.states[E[k]]) h.callService('button', 'press', { entity_id: E[k] });
      this._key = ''; this._update();
    }

    _build() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-run="0" data-wet="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  <div class="modes">${MODES.map(([k, l, ic]) => `<button class="md" type="button" data-k="${k}"><ha-icon icon="${ic}"></ha-icon><span>${l}</span></button>`).join('')}</div>
  <div class="trow"><span class="tl"><ha-icon icon="mdi:timer-outline"></ha-icon>Timer</span><div class="tms">${TIMERS.map(([k, m]) => `<button class="tm" type="button" data-k="${k}" data-m="${m}"><i></i><span>${m} min</span></button>`).join('')}</div></div>
  <div class="sld"><span class="tl"><ha-icon icon="mdi:fan"></ha-icon>Snelheid</span><div class="str" role="slider" tabindex="0" aria-label="Snelheid afzuiging" aria-valuemin="0" aria-valuemax="100"><div class="stb"></div><div class="stf"></div><div class="stk"></div></div><span class="sv"></span></div>
  <div class="hum"><ha-icon icon="mdi:water-percent"></ha-icon><span class="hl">Vocht</span><span class="hbar"><b></b></span><span class="hv"></span></div>
  <div class="hum box" hidden><ha-icon icon="mdi:water-percent"></ha-icon><span class="hl">Vocht in de box</span><span class="hbar"><b class="hb2"></b></span><span class="hv hv2"></span></div>
  <div class="dch" hidden><ha-icon icon="mdi:shower-head"></ha-icon><div class="dcx"><div class="dct"><b>Na douchen</b><span class="dcm"></span></div><div class="dcb"><i></i><u></u></div></div><span class="dcs"></span><button class="sw" type="button" role="switch" aria-label="Automatisch afzuigen na douchen"></button></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), art: $('.art'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), mds: $$('.md'), tms: $$('.tm'), hb: $('.hbar b'), hv: $('.hv'), rot: $('.rot'), str: $('.str'), stf: $('.stf'), stk: $('.stk'), sv: $('.sv'), hl: $('.hl'), hbox: $('.hum.box'), hb2: $('.hb2'), hv2: $('.hv2'), dch: $('.dch'), dcm: $('.dcm'), dci: $('.dcb i'), dcu: $('.dcb u'), dcs: $('.dcs'), sw: $('.sw') };
      $('.top').addEventListener('click', () => this._info(this._e.fan));
      // klik op de afbeelding opent de webinterface van de IthoWiFi-module (optie url)
      $('.art').addEventListener('click', (ev) => { const u = this._config.url; if (!u) return; ev.stopPropagation(); window.open(u, '_blank', 'noopener'); });
      $('.hum').addEventListener('click', () => this._info(this._config.humidity || this._e.hum));
      $('.hum.box').addEventListener('click', () => this._info(this._e.hum));
      $('.dcx').addEventListener('click', () => this._info(this._config.shower_rise || this._config.shower));
      this._el.sw.addEventListener('click', () => { const id = this._config.shower, o = id && this._hass.states[id]; if (o) this._hass.callService('automation', o.state === 'on' ? 'turn_off' : 'turn_on', { entity_id: id }); });
      this._el.mds.forEach((b) => b.addEventListener('click', () => this._press(b.dataset.k)));
      this._el.tms.forEach((b) => b.addEventListener('click', () => this._press(b.dataset.k)));
      // schuif: tijdens slepen alleen tonen, bij loslaten de snelheid instellen
      const tr = this._el.str;
      const at = (x) => { const r = tr.getBoundingClientRect(); return Math.round(clamp((x - r.left) / (r.width || 1), 0, 1) * 100); };
      const commit = (v) => { const id = this._e.demand; if (id && this._hass.states[id]) { this._spend = v; clearTimeout(this._spendT); this._spendT = setTimeout(() => { this._spend = null; this._key = ''; this._update(); }, 30000); this._hass.callService('number', 'set_value', { entity_id: id, value: v }); } this._key = ''; this._update(); };
      tr.addEventListener('pointerdown', (ev) => { ev.preventDefault(); tr.setPointerCapture(ev.pointerId); this._drag = at(ev.clientX); tr.classList.add('drag'); this._slider(); });
      tr.addEventListener('pointermove', (ev) => { if (this._drag == null) return; this._drag = at(ev.clientX); this._slider(); });
      const end = () => { if (this._drag == null) return; const v = this._drag; this._drag = null; tr.classList.remove('drag'); commit(v); };
      tr.addEventListener('pointerup', end);
      tr.addEventListener('pointercancel', end);
      tr.addEventListener('keydown', (ev) => { const d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[ev.key]; if (!d) return; ev.preventDefault(); commit(clamp((this._spend != null ? this._spend : this._pct || 0) + d, 0, 100)); });
      this._built = true;
    }

    _slider() {
      const e = this._el, v = this._drag != null ? this._drag : this._spend != null ? this._spend : this._pct;
      const w = v == null ? 0 : clamp(v, 0, 100);
      e.stf.style.width = w + '%'; e.stk.style.left = w + '%';
      e.sv.textContent = v == null ? '–' : `${Math.round(v)}%`;
      e.str.setAttribute('aria-valuenow', v == null ? '' : Math.round(v));
    }

    _update() {
      const h = this._hass, E = this._e;
      if (!h || !E) return;
      const S = (k) => h.states[E[k]];
      const ids = ['fan', 'remote', 'mode', 'pct', 'rpm', 'hum', 'temp', 'left', 'last', 'demand'].map((k) => E[k]).concat([this._config.humidity, this._config.shower, this._config.shower_rise].filter(Boolean));
      const so = this._config.shower && h.states[this._config.shower];
      const key = ids.map((id) => (h.states[id] ? h.states[id].state : '-')).join('|') + '|' + this._pend + '|' + (so ? (so.attributes.current || 0) + so.attributes.last_triggered : '');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el, c = this._config;
      const num = (k) => { const o = S(k); const v = o ? parseFloat(o.state) : NaN; return isNaN(v) ? null : v; };
      const fo = S('fan'), offline = !fo || fo.state === 'unavailable';
      const pct = num('pct') != null ? num('pct') : fo && fo.attributes.percentage, rpm = num('rpm'), hum = c.humidity && h.states[c.humidity] && !isNaN(parseFloat(h.states[c.humidity].state)) ? parseFloat(h.states[c.humidity].state) : num('hum'), tmp = num('temp'), left = num('left') || 0;
      const raw = String((S('mode') && S('mode').state) || (S('remote') && S('remote').attributes.preset_mode) || '').toLowerCase();
      // de box meldt Nacht en een vaste snelheid (Midden) allebei als 'auto'; het laatste commando maakt het onderscheid
      const lc = String((S('last') && S('last').state) || '').toLowerCase(), rl = String((S('remote') && S('remote').attributes.last_cmd) || '').toLowerCase();
      const fixed = lc.startsWith('speed') && lc !== `speed:${c.base_speed}`;
      const mode = left > 0 || raw.includes('timer') ? 'timer' : raw.includes('night') ? 'autonight' : raw.includes('auto') ? (lc === `speed:${c.medium_speed}` ? 'medium' : fixed || this._spend != null ? 'manual' : rl.includes('night') || lc.includes('night') ? 'autonight' : 'auto') : raw.includes('low') ? 'low' : raw.includes('med') ? 'medium' : raw.includes('high') ? 'high' : '';
      if (this._pend && (this._pend === mode || (this._pend.startsWith('timer') && mode === 'timer'))) { this._pend = null; clearTimeout(this._pendT); }
      const wet = hum != null && hum >= c.wet;
      const run = !offline && ((pct || 0) > 0 || (rpm || 0) > 50);
      const sc = offline ? OFF : mode === 'timer' || mode === 'high' ? AIR : wet ? WET : run ? AIR : OFF;
      e.card.style.setProperty('--sc', sc);
      e.card.dataset.run = run ? '1' : '0';
      e.card.dataset.wet = wet ? '1' : '0';
      // ventilator draait sneller bij een hogere stand
      const p = clamp(pct || 0, 0, 100);
      e.card.style.setProperty('--sp', run ? (2.4 - 2.0 * p / 100).toFixed(2) + 's' : '0s');
      e.card.style.setProperty('--fd', p > 0 ? (1.8 - 1.2 * p / 100).toFixed(2) + 's' : '1.2s');
      e.name.textContent = c.name || 'Afzuiging';
      e.art.title = c.url ? 'Webinterface van de module openen' : '';
      const ML = { auto: 'Auto', autonight: 'Nacht', low: 'Laag', medium: 'Midden', high: 'Hoog', manual: 'Handmatig', timer: `Timer ${Math.ceil(left)} min` };
      e.pill.textContent = offline ? 'Offline' : ML[mode] || 'Aan';
      setH(e.big, offline ? 'Niet verbonden' : `${pct == null ? '–' : pct < 3 ? 'Min.' : Math.round(pct) + '%'}${rpm != null ? `<small>${Math.round(rpm)} tpm</small>` : ''}`);
      e.sub.innerHTML = offline ? 'Controleer de IthoWiFi-module' : mode === 'timer' ? `Hoog nog <b>${Math.ceil(left)} min</b> · daarna auto` : [wet ? 'Vochtig, zuigt harder af' : mode === 'autonight' ? 'Regelt op vocht, stiller' : mode === 'auto' ? 'Regelt zelf op vocht' : mode === 'low' ? 'Laagste stand' : mode === 'manual' ? 'Zelf ingesteld met de schuif' : 'Vaste stand', tmp != null ? `${nl(tmp, 1)}°` : ''].filter(Boolean).join(' · ');
      e.mds.forEach((b) => { b.classList.toggle('on', b.dataset.k === mode); b.classList.toggle('pend', b.dataset.k === this._pend); b.disabled = offline; });
      if (mode === 'timer' && left > this._tmax) this._tmax = left;
      if (mode !== 'timer') this._tmax = 0;
      const tmax = this._tmax;
      e.tms.forEach((b) => {
        const m = +b.dataset.m, active = mode === 'timer' && tmax > 0 && Math.abs(m - tmax) <= 1.5;
        b.classList.toggle('on', active);
        b.querySelector('i').style.width = active ? clamp(left / m * 100, 0, 100) + '%' : '0%';
        b.querySelector('span').textContent = active ? `nog ${Math.ceil(left)} min` : `${m} min`;
        b.disabled = offline;
      });
      // schuif volgt de werkelijke stand; een net ingestelde waarde blijft staan tot de box hem overneemt
      this._pct = pct;
      if (this._spend != null && pct != null && Math.abs(pct - this._spend) <= 5) this._spend = null;
      if (this._spend != null && mode !== 'manual' && !fixed) this._spend = null;
      e.str.classList.toggle('off', offline);
      this._slider();
      e.hb.style.left = clamp(hum == null ? 0 : hum, 0, 100) + '%';
      e.hv.textContent = hum == null ? '–' : `${Math.round(hum)}%`;
      e.card.style.setProperty('--hc', wet ? WET : OK);
      e.hl.textContent = c.humidity ? 'Vocht badkamer' : 'Vocht';
      // tweede regel: wat de sensor in de box zelf meet, om het verschil met de badkamer te zien
      const bh = num('hum');
      e.hbox.hidden = !c.humidity;
      e.hb2.style.left = clamp(bh == null ? 0 : bh, 0, 100) + '%';
      e.hv2.textContent = bh == null ? '–' : `${Math.round(bh)}%`;
      // automatisering na het douchen: aan/uit, stijging tot de drempel en laatste keer
      e.dch.hidden = !so;
      if (so) {
        const on = so.state === 'on', busy = (so.attributes.current || 0) > 0, ro = c.shower_rise && h.states[c.shower_rise];
        const rise = ro && !isNaN(parseFloat(ro.state)) ? Math.max(0, parseFloat(ro.state)) : null, at = c.shower_at;
        const lt = so.attributes.last_triggered ? new Date(so.attributes.last_triggered) : null;
        const today = lt && lt.toDateString() === new Date().toDateString();
        const tm = lt ? lt.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '';
        e.dch.dataset.run = busy ? '1' : '0';
        e.dch.dataset.off = on ? '0' : '1';
        e.sw.classList.toggle('on', on);
        e.sw.setAttribute('aria-checked', on ? 'true' : 'false');
        e.dcm.textContent = !on ? 'staat uit' : busy ? 'afzuigen na het douchen' : rise == null ? 'wacht op meting' : `stijging ${Math.round(rise)}% van ${at}%`;
        e.dci.style.width = (rise == null ? 0 : clamp(rise / (at * 1.4) * 100, 0, 100)) + '%';
        e.dcu.style.left = (100 / 1.4).toFixed(1) + '%';
        e.dcs.textContent = busy ? 'bezig' : lt ? (today ? `laatst ${tm}` : `laatst ${lt.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}`) : 'nog niet';
      }
    }
  }

  if (!customElements.get('itho-fan-card')) {
    customElements.define('itho-fan-card', IthoFanCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'itho-fan-card', name: 'Afzuiging-tegel', description: 'Itho centrale afzuiging via IthoWiFi: stand, timers, toerental en luchtvochtigheid.' });
  }
})();

/* 3D-printer-tegel: voortgang, bediening, temperaturen, filament en camera van de 3D-printer in een tegel, met foutomschrijving en noodstop. v1.3.0 */
(() => {
  const ACC = '20,184,166', OK = '34,160,107', WARN = '245,166,35', BAD = '229,72,77', OFF = '100,116,139', HOT = '249,115,22';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const NONE = ['', 'unknown', 'unavailable', 'none', 'null', '-', '—', 'empty', 'n/a'];
  const has = (o) => !!o && !NONE.includes(String(o.state).toLowerCase());
  const num = (o) => { if (!has(o)) return null; const v = parseFloat(o.state); return isFinite(v) ? v : null; };
  const secs = (o) => { const v = num(o); if (v == null) return null; const u = String(o.attributes.unit_of_measurement || 's').toLowerCase(); return v * (u === 'h' ? 3600 : u === 'min' ? 60 : u === 'd' ? 86400 : 1); };
  const dur = (s) => { const m = Math.max(0, Math.round(s / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} u ${String(m % 60).padStart(2, '0')} min`; };
  const hex = (s) => { const c = ('000000' + String(s || '').replace(/[^0-9a-f]/gi, '')).slice(-6); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)); };
  const nl = (v, d) => v.toFixed(d).replace('.', ',');

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="p3-cham" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2128"/><stop offset="1" stop-color="#0f1115"/></linearGradient>
    <linearGradient id="p3-lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6577"/><stop offset="1" stop-color="#2a303b"/></linearGradient>
    <pattern id="p3-lay" width="4" height="2.400" patternUnits="userSpaceOnUse"><rect width="4" height=".7" fill="#000" opacity=".2"/></pattern>
    <clipPath id="p3-clip"><rect x="20" y="34" width="80" height="56" rx="4"/></clipPath>
  </defs>
  <ellipse cx="60" cy="106" rx="46" ry="4.500" fill="#000" opacity=".1"/>
  <rect class="glow" x="10" y="26" width="100" height="80" rx="14"/>
  <rect x="24" y="5" width="72" height="24" rx="6" fill="#2b3038"/>
  <g class="spools"><g class="sp" data-s="0"><circle cx="36" cy="16.500" r="7.400"/><path d="M36 16.500v-7.400"/><circle class="hub" cx="36" cy="16.500" r="2.400"/></g><g class="sp" data-s="1"><circle cx="52" cy="16.500" r="7.400"/><path d="M52 16.500v-7.400"/><circle class="hub" cx="52" cy="16.500" r="2.400"/></g><g class="sp" data-s="2"><circle cx="68" cy="16.500" r="7.400"/><path d="M68 16.500v-7.400"/><circle class="hub" cx="68" cy="16.500" r="2.400"/></g><g class="sp" data-s="3"><circle cx="84" cy="16.500" r="7.400"/><path d="M84 16.500v-7.400"/><circle class="hub" cx="84" cy="16.500" r="2.400"/></g></g>
  <rect x="14" y="27" width="92" height="76" rx="8" fill="#2b3038"/>
  <rect class="cham" x="20" y="34" width="80" height="56" rx="4"/>
  <g clip-path="url(#p3-clip)">
    <rect x="25" y="34" width="1.600" height="56" fill="#fff" opacity=".1"/><rect x="93.400" y="34" width="1.600" height="56" fill="#fff" opacity=".1"/>
    <g class="bedg"><rect class="obj" x="44" y="52" width="32" height="0" rx="1.500"/><rect class="objl" x="44" y="52" width="32" height="0" rx="1.500" fill="url(#p3-lay)"/><rect class="bed" x="28" y="52" width="64" height="3.600" rx="1.200" fill="#8b93a1"/></g>
    <rect x="22" y="38.500" width="76" height="2.600" rx="1.300" fill="#596170"/>
    <g class="phead"><rect x="53" y="36" width="14" height="12" rx="2.500" fill="#39404b"/><rect x="55" y="38.500" width="10" height="2" rx="1" fill="rgb(${ACC})"/><path d="M57 48h6l-3 4z" fill="#aab1bd"/><circle class="tip" cx="60" cy="52" r="2.600"/></g>
    <path d="M20 34H52L32 90H20z" fill="#fff" opacity=".05"/>
  </g>
  <rect x="20" y="94" width="80" height="3.200" rx="1.600" fill="#444b56"/>
  <rect class="bar" x="20" y="94" width="0" height="3.200" rx="1.600"/>
  <circle class="led" cx="100" cy="30.500" r="1.300"/>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OFF};--fc:${ACC};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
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
ha-card[data-mode="print"] .dot,ha-card[data-mode="prep"] .dot,ha-card[data-mode="boot"] .dot{animation:p3-blink 1s ease-in-out infinite}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.prog{position:relative;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:none;align-items:center;justify-content:space-between;gap:8px;padding:0 12px}
ha-card[data-prog="1"] .prog{display:flex}
.pfill{position:absolute;left:0;top:0;bottom:0;background:rgba(var(--sc),.28);border-right:2.5px solid rgb(var(--sc));transition:width .8s}
.pl,.pr{position:relative;font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums}
.ctl{display:grid;grid-template-columns:1.25fr 1fr 1fr 1fr;gap:6px;position:relative}
.cb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);min-width:0;transition:transform .1s,background .2s,opacity .3s,color .2s}
.cb ha-icon{flex:0 0 auto;--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color)}
.cb span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cb:active,.sl:active,.tg:active{transform:scale(.96)}
.cb[disabled]{opacity:.4;pointer-events:none}
.cb.pw.on{background:rgba(var(--sc),.2);color:rgb(var(--sc))}
.cb.pw.on ha-icon{color:rgb(var(--sc))}
.cb.lt.on{background:rgba(255,193,7,.22);color:var(--primary-text-color)}
.cb.lt.on ha-icon{color:rgb(240,170,0)}
.cb.arm,.cb.pw.arm{background:rgb(${BAD});color:#fff}
.cb.arm ha-icon,.cb.pw.arm ha-icon{color:#fff}
.es{height:44px;border-radius:12px;background:rgb(${BAD});color:#fff;display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;font-weight:600;position:relative;text-align:center;transition:transform .1s,background .2s}
.es ha-icon{flex:0 0 auto;--mdc-icon-size:19px;display:flex}
.es:active{transform:scale(.97)}
.es.arm{background:rgb(165,30,36)}
.es.run{background:rgba(${BAD},.14);color:rgb(${BAD});box-shadow:inset 0 0 0 1px rgba(${BAD},.5);justify-content:space-between;padding:0 12px;cursor:default}
.es .esl{display:flex;align-items:center;gap:8px;white-space:nowrap}
.esr{font-size:11.5px;font-weight:500;opacity:.85;white-space:nowrap}
.body{display:flex;flex-direction:column;gap:10px;position:relative}
ha-card[data-mode="off"] .body{display:none}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px -4px;min-height:20px;position:relative}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbr{font-size:11.5px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap}
.tps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.tp{position:relative;border-radius:12px;background:var(--chip);padding:8px 10px 11px;min-width:0;overflow:hidden;display:flex;flex-direction:column;gap:1px;transition:background .4s}
.tp[data-hot="1"]{background:rgba(${HOT},.14)}
.tk{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);min-width:0}
.tk ha-icon{flex:0 0 auto;--mdc-icon-size:15px;display:flex}
.tp[data-hot="1"] .tk ha-icon{color:rgb(${HOT})}
.tk span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tv{font-size:19px;line-height:1.15;font-weight:600;font-variant-numeric:tabular-nums;color:var(--primary-text-color)}
.ts{font-size:10.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb{position:absolute;left:0;bottom:0;height:3px;background:rgb(${HOT});border-radius:0 2px 2px 0;transition:width .8s}
.sls{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));gap:6px}
.sl{position:relative;border-radius:12px;background:var(--chip);padding:8px 4px 8px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;--fc:${OFF};transition:transform .1s,box-shadow .25s}
.sl[data-act="1"]{box-shadow:inset 0 0 0 1.5px rgba(var(--sc),.85);background:rgba(var(--sc),.12)}
.sl svg{display:block;width:44px;height:44px}
.sl .trk{fill:none;stroke:color-mix(in srgb,var(--secondary-text-color) 22%,transparent);stroke-width:4}
.sl .arc{fill:none;stroke:rgb(var(--fc));stroke-width:4;stroke-linecap:butt;transform:rotate(-90deg);transform-origin:22px 22px;transition:stroke-dasharray .8s}
.sl .arcb{fill:none;stroke:var(--primary-text-color);stroke-opacity:.3;stroke-width:5.400;transform:rotate(-90deg);transform-origin:22px 22px;transition:stroke-dasharray .8s}
.sl .disc{fill:rgb(var(--fc));stroke:var(--primary-text-color);stroke-opacity:.3;stroke-width:1}
.sl[data-empty="1"] .disc{fill:none;stroke-dasharray:2.500 2.500}
.sl .sn{font-size:11px;font-weight:700;fill:var(--tx,#fff);text-anchor:middle;dominant-baseline:central}
.sl[data-empty="1"] .sn{fill:var(--secondary-text-color)}
.sp1{font-size:13px;line-height:1.1;font-weight:600;font-variant-numeric:tabular-nums;color:var(--primary-text-color)}
.sp2{max-width:100%;font-size:10.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sl[data-empty="1"] .sp1{color:var(--secondary-text-color);font-weight:500}
.sl[data-low="1"] .sp1{color:rgb(${BAD})}
.tg{flex:0 0 auto;height:24px;padding:0 9px 0 11px;border-radius:12px;background:var(--chip);font-size:11.5px;font-weight:600;color:var(--secondary-text-color);display:flex;align-items:center;gap:2px;transition:transform .1s,background .25s,color .25s}
.tg ha-icon{--mdc-icon-size:16px;display:flex;transition:transform .25s}
.tg.on{background:rgba(var(--sc),.18);color:rgb(var(--sc))}
.tg.on ha-icon{transform:rotate(180deg)}
.cam{display:none;position:relative;border-radius:12px;overflow:hidden;background:#0c0e12;aspect-ratio:16/9;cursor:pointer}
.cam.on{display:block}
.cam img{display:block;width:100%;height:100%;object-fit:cover}
.cam .live{position:absolute;left:8px;top:8px;display:flex;align-items:center;gap:5px;padding:4px 8px;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;font-size:10.5px;font-weight:600;letter-spacing:.04em}
.cam .live i{width:6px;height:6px;border-radius:50%;background:rgb(${BAD});animation:p3-blink 1.4s ease-in-out infinite}
.cam .none{position:absolute;inset:0;display:none;align-items:center;justify-content:center;color:#9aa0a6;font-size:12px}
.cam[data-err="1"] .none{display:flex}
.cam[data-err="1"] img,.cam[data-err="1"] .live{display:none}
/* afbeelding */
.glow{fill:rgb(var(--sc));opacity:0;filter:blur(8px);transition:opacity .6s}
ha-card[data-mode="print"] .glow{opacity:.3;animation:p3-glow 3s ease-in-out infinite}
ha-card[data-mode="pause"] .glow,ha-card[data-mode="error"] .glow,ha-card[data-mode="done"] .glow{opacity:.26}
.cham{fill:url(#p3-cham);transition:fill .5s}
ha-card[data-light="1"] .cham{fill:url(#p3-lit)}
.sp circle:first-child{fill:#3a414b;stroke:#000;stroke-opacity:.25;stroke-width:.6}
.sp path{stroke:#000;stroke-opacity:.3;stroke-width:1.200;fill:none}
.sp .hub{fill:#15181d}
.sp{transform-box:fill-box;transform-origin:50% 50%}
ha-card[data-mode="print"] .sp.act{animation:p3-spin 3s linear infinite}
.obj{fill:rgb(var(--fc))}
.bedg{transition:transform .8s}
.phead{transition:transform .8s}
ha-card[data-mode="print"] .phead{animation:p3-head 1.7s ease-in-out infinite alternate}
.tip{fill:rgb(${HOT});opacity:0;filter:blur(1.2px);transition:opacity .5s}
ha-card[data-tip="1"] .tip{opacity:.9}
.bar{fill:rgb(var(--sc));transition:width .8s}
.led{fill:#6b7280}
ha-card:not([data-mode="off"]) .led{fill:#4ade80}
ha-card[data-mode="error"] .led{fill:rgb(${BAD})}
ha-card[data-mode="off"] .art{opacity:.6}
@keyframes p3-head{from{transform:translateX(-13px)}to{transform:translateX(13px)}}
@keyframes p3-spin{to{transform:rotate(360deg)}}
@keyframes p3-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes p3-glow{0%,100%{opacity:.2}50%{opacity:.36}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:19px}.dot{display:none}.pill{padding:5px 8px}.cb{font-size:12px;gap:4px}.cb ha-icon{--mdc-icon-size:18px}.tv{font-size:17.500px}.sl svg{width:40px;height:40px}.sp1{font-size:12.500px}}
@media (prefers-reduced-motion:reduce){.phead,.sp,.glow,.dot,.cam .live i{animation:none!important}}
`;

  const C = 2 * Math.PI * 18;

  class Printer3dCard extends HTMLElement {
    static getStubConfig() { return { name: '3D-printer', prefix: '' }; }

    setConfig(config) {
      if (!config || (!config.prefix && !config.entities)) throw new Error('Geef het voorvoegsel van de printer op (prefix)');
      const p = config.prefix || '';
      const slot = (n, key) => ({ name: n, filament: `sensor.${p}_cfs_${key}_filament`, color: `sensor.${p}_cfs_${key}_color`, remaining: `sensor.${p}_cfs_${key}_remaining` });
      this._e = { status: `sensor.${p}_print_status`, progress: `sensor.${p}_print_progress`, time_left: `sensor.${p}_print_time_left`, job_time: `sensor.${p}_print_job_time`, layer: `sensor.${p}_working_layer`, layers: `sensor.${p}_total_layers`, material: `sensor.${p}_used_material_length`, nozzle: `sensor.${p}_nozzle_temperature`, bed: `sensor.${p}_bed_temperature`, chamber: `sensor.${p}_chamber_temperature`, nozzle_target: `number.${p}_nozzle_target`, bed_target: `number.${p}_bed_target`, chamber_target: `number.${p}_chamber_target`, light: `light.${p}_light`, camera: `camera.${p}_printer_camera`, pause: `button.${p}_pause_print`, resume: `button.${p}_resume_print`, stop: `button.${p}_stop_print`, active_slot: `sensor.${p}_active_filament_slot`, cfs_temperature: `sensor.${p}_cfs_box_1_temperature`, cfs_humidity: `sensor.${p}_cfs_box_1_humidity`, error_info: config.error_entity || 'sensor.3d_printer_foutmelding', estop: config.emergency || '', ...(config.entities || {}) };
      this._slots = config.slots || [slot('1', 'box_1_slot_1'), slot('2', 'box_1_slot_2'), slot('3', 'box_1_slot_3'), slot('4', 'box_1_slot_4'), slot('Ext', 'external')];
      this._config = { low: 15, ...config };
      this._built = false;
      this._key = '';
      this._arm = 0;
      this._parm = 0;
      this._earm = 0;
      this._camKey = 'print3d-cam-' + (p || 'x');
      let open = !!config.camera_open;
      try { const v = localStorage.getItem(this._camKey); if (v != null && config.camera_open == null) open = v === '1'; } catch (err) { /* geen opslag */ }
      this._cam = open;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    connectedCallback() { clearInterval(this._tick); this._tick = setInterval(() => this._camRefresh(true), 5000); }

    disconnectedCallback() { clearInterval(this._tick); clearTimeout(this._armT); clearTimeout(this._parmT); this._parm = 0; }

    getCardSize() { return 9; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) { return this._hass.callService(domain, service, data); }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _build() {
      const c = this._config, E = this._e;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const temps = [['nozzle', 'mdi:printer-3d-nozzle-outline', 'Nozzle'], ['bed', 'mdi:radiator', 'Bed'], ['chamber', 'mdi:cube-outline', 'Kamer']];
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" data-tint="0" data-prog="0" data-light="0" data-tip="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  <div class="prog"><span class="pfill"></span><span class="pl"></span><span class="pr"></span></div>
  <div class="ctl">
    <button class="cb pw" type="button" data-k="power"><ha-icon icon="mdi:power"></ha-icon><span></span></button>
    <button class="cb" type="button" data-k="pause"><ha-icon icon="mdi:pause"></ha-icon><span></span></button>
    <button class="cb" type="button" data-k="stop"><ha-icon icon="mdi:stop"></ha-icon><span></span></button>
    <button class="cb lt" type="button" data-k="light"><ha-icon icon="mdi:lightbulb-outline"></ha-icon><span>Licht</span></button>
  </div>
  <button class="es" type="button" style="display:none"><span class="esl"><ha-icon icon="mdi:alert-octagon"></ha-icon><span class="est">Noodstop</span></span><span class="esr"></span></button>
  <div class="body">
    <div class="lblrow"><span class="lbl">Temperatuur</span></div>
    <div class="tps">${temps.map(([k, icon, label]) => `<button class="tp" type="button" data-k="${k}"><span class="tk"><ha-icon icon="${icon}"></ha-icon><span>${label}</span></span><span class="tv"></span><span class="ts"></span><span class="tb"></span></button>`).join('')}</div>
    <div class="lblrow"><span class="lbl">Filament</span><span class="lbr cfs"></span></div>
    <div class="sls" style="--n:${this._slots.length}">${this._slots.map((s, i) => `<button class="sl" type="button" data-i="${i}"><svg viewBox="0 0 44 44"><g><circle class="trk" cx="22" cy="22" r="18"/><circle class="arcb" cx="22" cy="22" r="18"/><circle class="arc" cx="22" cy="22" r="18"/></g><circle class="disc" cx="22" cy="22" r="12.500"/><text class="sn" x="22" y="22.500">${esc(s.name)}</text></svg><span class="sp1"></span><span class="sp2"></span></button>`).join('')}</div>
    <div class="lblrow crow"><span class="lbl">Camera</span><button class="tg" type="button"><span class="tgl"></span><ha-icon icon="mdi:chevron-down"></ha-icon></button></div>
    <div class="cam"><img alt=""><span class="live"><i></i>LIVE</span><span class="none">Geen camerabeeld</span></div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), pfill: $('.pfill'), pl: $('.pl'), pr: $('.pr'), cbs: Object.fromEntries($$('.cb').map((b) => [b.dataset.k, b])), tps: Object.fromEntries($$('.tp').map((b) => [b.dataset.k, b])), sls: $$('.sl'), cfs: $('.cfs'), crow: $('.crow'), tg: $('.tg'), tgl: $('.tgl'), cam: $('.cam'), img: $('.cam img'), obj: $('.obj'), objl: $('.objl'), bedg: $('.bedg'), head: $('.phead'), bar: $('.bar'), sps: $$('.sp'), es: $('.es'), est: $('.est'), esr: $('.esr'), esi: $('.es ha-icon') };
      const e = this._el;
      $('.top').addEventListener('click', () => this._info(E.status));
      e.cbs.power.addEventListener('click', () => {
        if (!c.power) return;
        if (!this._powerOn) { this._parm = 0; this._svc('homeassistant', 'turn_on', { entity_id: c.power }); return; }
        clearTimeout(this._parmT);
        if (Date.now() < this._parm) { this._parm = 0; this._svc('homeassistant', 'turn_off', { entity_id: c.power }); }
        else { this._parm = Date.now() + 3500; this._parmT = setTimeout(() => { this._parm = 0; this._key = ''; this._update(); }, 3600); }
        this._key = ''; this._update();
      });
      e.cbs.pause.addEventListener('click', () => this._svc('button', 'press', { entity_id: this._mode === 'pause' ? E.resume : E.pause }));
      e.cbs.stop.addEventListener('click', () => {
        if (Date.now() < this._arm) { this._arm = 0; clearTimeout(this._armT); this._svc('button', 'press', { entity_id: E.stop }); }
        else { this._arm = Date.now() + 3500; clearTimeout(this._armT); this._armT = setTimeout(() => { this._arm = 0; this._key = ''; this._update(); }, 3600); }
        this._key = ''; this._update();
      });
      e.cbs.light.addEventListener('click', () => this._svc('light', 'toggle', { entity_id: E.light }));
      e.es.addEventListener('click', () => {
        if (!E.estop || this._estopOn) return;
        clearTimeout(this._earmT);
        if (Date.now() < this._earm) { this._earm = 0; this._svc('script', 'turn_on', { entity_id: E.estop }); }
        else { this._earm = Date.now() + 3500; this._earmT = setTimeout(() => { this._earm = 0; this._key = ''; this._update(); }, 3600); }
        this._key = ''; this._update();
      });
      Object.entries(e.tps).forEach(([k, b]) => b.addEventListener('click', () => this._info(this._hass.states[E[k + '_target']] ? E[k + '_target'] : E[k])));
      e.sls.forEach((b) => b.addEventListener('click', () => this._info(this._slots[+b.dataset.i].remaining)));
      e.tg.addEventListener('click', () => { this._cam = !this._cam; try { localStorage.setItem(this._camKey, this._cam ? '1' : '0'); } catch (err) { /* geen opslag */ } this._key = ''; this._update(); });
      e.cam.addEventListener('click', () => this._info(E.camera));
      e.img.addEventListener('error', () => { e.cam.dataset.err = '1'; });
      e.img.addEventListener('load', () => { e.cam.dataset.err = '0'; });
      this._built = true;
    }

    _camRefresh(force) {
      if (!this._built || !this._hass) return;
      const e = this._el, o = this._hass.states[this._e.camera];
      if (!this._cam || this._mode === 'off' || !o || !o.attributes.entity_picture) return;
      const pic = o.attributes.entity_picture, live = /^(\/|https?:)/.test(pic);
      if (!live) { if (e.img.getAttribute('src') !== pic) e.img.setAttribute('src', pic); return; }
      if (!force && e.img.dataset.base === pic) return;
      e.img.dataset.base = pic;
      e.img.setAttribute('src', (this._hass.hassUrl ? this._hass.hassUrl(pic) : pic) + '&t=' + Date.now());
    }

    _update() {
      const h = this._hass, c = this._config, E = this._e;
      if (!h || !c) return;
      const S = (k) => h.states[E[k]];
      const pw = c.power ? h.states[c.power] : null;
      const ids = Object.values(E).concat(this._slots.flatMap((s) => [s.filament, s.color, s.remaining]));
      const key = ids.map((id) => (h.states[id] ? h.states[id].state : '-')).join('|') + '|' + (pw ? pw.state : '') + '|' + this._cam + '|' + (Date.now() < this._arm) + '|' + (Date.now() < this._parm) + '|' + (Date.now() < this._earm) + '|' + (S('camera') ? S('camera').attributes.entity_picture : '');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const st = S('status'), raw = has(st) ? String(st.state).toLowerCase() : '';
      const powerOn = pw ? pw.state === 'on' : !!raw && raw !== 'off';
      this._powerOn = powerOn;
      const mode = !powerOn ? 'off' : !raw || raw === 'off' ? (pw ? 'boot' : 'off') : raw.includes('paus') ? 'pause' : /complet|finish|done/.test(raw) ? 'done' : /err|fail/.test(raw) ? 'error' : /self|test|process|prepar|heat|level|calib/.test(raw) ? 'prep' : raw.includes('print') ? 'print' : 'idle';
      this._mode = mode;
      const job = mode === 'print' || mode === 'pause' || mode === 'prep';
      const pv = num(S('progress')), pct = mode === 'done' ? 100 : pv == null ? 0 : clamp(Math.round(pv), 0, 100);
      const left = secs(S('time_left')), spent = secs(S('job_time')), lay = num(S('layer')), lays = num(S('layers')), mat = num(S('material'));
      const matTxt = mat == null || mat <= 0 ? '' : `${nl(mat * (String(S('material').attributes.unit_of_measurement || 'cm').toLowerCase() === 'cm' ? 0.01 : String(S('material').attributes.unit_of_measurement).toLowerCase() === 'mm' ? 0.001 : 1), 1)} m filament`;
      const T = (k) => num(S(k)), tn = T('nozzle'), tbd = T('bed');
      const sc = mode === 'print' || mode === 'prep' || mode === 'boot' ? ACC : mode === 'pause' ? WARN : mode === 'done' ? OK : mode === 'error' ? BAD : OFF;
      e.card.style.setProperty('--sc', sc);
      e.card.dataset.mode = mode;
      e.card.dataset.tint = ['print', 'prep', 'pause', 'done', 'error'].includes(mode) ? '1' : '0';
      e.card.dataset.prog = job || mode === 'done' ? '1' : '0';
      e.name.textContent = c.name || '3D-printer';
      e.pill.textContent = { print: 'Print', pause: 'Pauze', done: 'Klaar', error: 'Fout', prep: 'Bereidt voor', idle: 'Stand-by', boot: 'Start op', off: 'Uit' }[mode];
      let eta = '';
      const file = String((st && st.attributes.file) || '').split('/').pop().replace(/\.(gcode|3mf|bgcode)$/i, '').replace(/_/g, ' ').trim();
      if (left != null && left > 0) { const d = new Date(Date.now() + left * 1000), tm = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }); eta = (d.toDateString() === new Date().toDateString() ? 'Klaar om ' : 'Klaar morgen ') + tm; }
      e.big.textContent = mode === 'print' ? (left != null && left > 0 ? `${pct}% · nog ${dur(left)}` : `${pct}% geprint`) : mode === 'pause' ? `Gepauzeerd op ${pct}%` : mode === 'done' ? 'Print is klaar' : mode === 'error' ? 'Printer meldt een fout' : mode === 'prep' ? 'Print wordt voorbereid' : mode === 'idle' ? 'Klaar voor gebruik' : mode === 'boot' ? 'Printer start op' : 'Printer staat uit';
      e.sub.textContent = mode === 'print' ? [eta, file || (spent ? `${dur(spent)} bezig` : '')].filter(Boolean).join(' · ') : mode === 'pause' ? 'Tik op Hervat om verder te gaan' : mode === 'done' ? [spent ? `Duurde ${dur(spent)}` : '', matTxt].filter(Boolean).join(' · ') || 'Haal de print van het bed' : mode === 'error' ? 'Kijk op het scherm van de printer' : mode === 'prep' ? (tn != null ? `Nozzle ${Math.round(tn)}°${tbd != null ? ` · bed ${Math.round(tbd)}°` : ''}` : 'Even geduld') : mode === 'idle' ? (tn != null ? `Nozzle ${Math.round(tn)}°${tbd != null ? ` · bed ${Math.round(tbd)}°` : ''}` : '') : mode === 'boot' ? 'Even geduld' : c.power ? 'Tik op Aan om op te starten' : 'Geen verbinding met de printer';
      // foutomschrijving en noodstop
      const eo = S('error_info'), eso = S('estop'), estopOn = !!eso && eso.state === 'on';
      this._estopOn = estopOn;
      const ferr = st && st.attributes.err, fk = ferr && ferr.key ? parseInt(ferr.key, 10) || 0 : 0;
      if (mode === 'error' && has(eo) && eo.state !== 'Geen fout') { const t = String(eo.state), i = t.indexOf('. '); e.big.textContent = i > 0 ? t.slice(0, i) : t.replace(/\.$/, ''); e.sub.textContent = i > 0 ? t.slice(i + 2).replace(/\.$/, '') : 'Kijk op het scherm van de printer'; }
      if (mode === 'error' && fk) e.pill.textContent = `Fout ${fk}`;
      if (estopOn) { e.card.style.setProperty('--sc', BAD); e.card.dataset.tint = '1'; e.pill.textContent = 'Noodstop'; e.big.textContent = 'Print gestopt, koelt af'; e.sub.textContent = 'Stroom gaat uit onder 50°'; }
      const earmed = !estopOn && Date.now() < this._earm;
      e.es.style.display = E.estop && powerOn ? '' : 'none';
      e.es.classList.toggle('run', estopOn); e.es.classList.toggle('arm', earmed);
      const ei = estopOn ? 'mdi:thermometer-chevron-down' : 'mdi:alert-octagon';
      if (e.esi.getAttribute('icon') !== ei) { e.esi.setAttribute('icon', ei); e.esi.icon = ei; }
      e.est.textContent = estopOn ? (tn != null ? `Nozzle ${Math.round(tn)}° → 50°` : 'Koelt af') : earmed ? 'Zeker? Tik nogmaals' : 'Noodstop';
      e.esr.textContent = estopOn ? 'daarna stroom uit' : '';
      e.pfill.style.width = pct + '%';
      e.pfill.style.opacity = pct ? 1 : 0;
      e.pl.textContent = lay != null && lays ? `Laag ${Math.round(lay)} van ${Math.round(lays)}` : 'Voortgang';
      e.pr.textContent = `${pct}%`;
      // knoppen
      const hot = tn != null && tn >= 60, armed = Date.now() < this._arm;
      const pwb = e.cbs.power;
      pwb.style.display = c.power ? '' : 'none';
      e.cbs.power.parentNode.style.gridTemplateColumns = c.power ? '' : 'repeat(3,minmax(0,1fr))';
      pwb.classList.toggle('on', powerOn);
      const blocked = powerOn && (job || hot);
      if (!powerOn || blocked) this._parm = 0;
      const parmed = Date.now() < this._parm;
      pwb.querySelector('span').textContent = !powerOn ? 'Aan' : hot && !job ? 'Koelt af' : parmed ? 'Zeker?' : 'Uit';
      pwb.classList.toggle('arm', parmed);
      pwb.toggleAttribute('disabled', blocked);
      const pb = e.cbs.pause, pi = mode === 'pause' ? 'mdi:play' : 'mdi:pause';
      pb.querySelector('span').textContent = mode === 'pause' ? 'Hervat' : 'Pauze';
      if (pb.querySelector('ha-icon').getAttribute('icon') !== pi) { pb.querySelector('ha-icon').setAttribute('icon', pi); pb.querySelector('ha-icon').icon = pi; }
      pb.toggleAttribute('disabled', !(mode === 'print' || mode === 'pause'));
      e.cbs.stop.querySelector('span').textContent = armed ? 'Zeker?' : 'Stop';
      e.cbs.stop.classList.toggle('arm', armed && job);
      e.cbs.stop.toggleAttribute('disabled', !job);
      const lo = S('light'), lightOn = !!lo && lo.state === 'on';
      e.cbs.light.classList.toggle('on', lightOn);
      e.cbs.light.toggleAttribute('disabled', !lo || lo.state === 'unavailable');
      e.card.dataset.light = lightOn ? '1' : '0';
      // temperaturen
      ['nozzle', 'bed', 'chamber'].forEach((k) => {
        const b = e.tps[k], t = T(k), tgt = num(S(k + '_target'));
        b.querySelector('.tv').textContent = t == null ? '–' : `${Math.round(t)}°`;
        b.querySelector('.ts').textContent = t == null ? '' : tgt && tgt > 0 ? (t < tgt - 3 ? `warmt op naar ${Math.round(tgt)}°` : `doel ${Math.round(tgt)}°`) : t >= 50 ? 'koelt af' : 'uit';
        b.querySelector('.tb').style.width = (t != null && tgt && tgt > 0 ? clamp((t / tgt) * 100, 0, 100) : 0) + '%';
        b.dataset.hot = t != null && (t >= 50 || (tgt && tgt > 0)) ? '1' : '0';
      });
      e.card.dataset.tip = tn != null && tn >= 150 ? '1' : '0';
      // filament
      const ao = S('active_slot'), av = has(ao) ? String(ao.state).trim().toLowerCase() : '';
      const m = av.match(/([a-d])$/), dg = av.match(/(\d)(?!.*\d)/);
      const active = !av ? -1 : av.includes('ext') ? this._slots.length - 1 : m ? 'abcd'.indexOf(m[1]) : dg ? +dg[1] - 1 : -1;
      let fc = null, sel = -1;
      const slotInfo = [];
      this._slots.forEach((s, i) => {
        const b = e.sls[i], fo = h.states[s.filament], co = h.states[s.color], ro = h.states[s.remaining];
        const empty = !has(fo), rem = num(ro), fa = (fo && fo.attributes) || {}, rgb = has(co) ? hex(co.state) : fa.color_hex ? hex(fa.color_hex) : null;
        const strip = (t) => { const v = String(fa.vendor || '').trim(), x = String(t || '').trim(); return v && x.toLowerCase().startsWith(v.toLowerCase() + ' ') ? x.slice(v.length + 1) : x; };
        const label = empty ? '' : [strip(fa.name), strip(fo.state)].find((x) => x && x.length <= 10) || fa.type || strip(fa.name) || strip(fo.state);
        if (!empty && (fa.selected === 1 || fa.selected === true)) sel = i;
        b.dataset.empty = empty ? '1' : '0';
        slotInfo.push({ b, empty, rgb });
        b.dataset.low = !empty && rem != null && rem <= c.low ? '1' : '0';
        b.style.setProperty('--fc', !empty && rgb ? rgb.join(',') : OFF);
        b.style.setProperty('--tx', !empty && rgb && (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) > 150 ? '#1c1c1c' : '#fff');
        const frac = empty ? 0 : rem == null ? 1 : clamp(rem, 0, 100) / 100;
        b.querySelector('.arc').style.strokeDasharray = `${(frac * C).toFixed(1)} ${C.toFixed(1)}`; b.querySelector('.arcb').style.strokeDasharray = `${(frac * C).toFixed(1)} ${C.toFixed(1)}`;
        b.querySelector('.sp1').textContent = empty ? 'Leeg' : rem == null ? '–' : `${Math.round(rem)}%`;
        b.querySelector('.sp2').textContent = label;
        b.setAttribute('aria-label', `Slot ${s.name}: ${empty ? 'leeg' : fo.state + ' ' + (rem == null ? '' : Math.round(rem) + ' procent')}`);
      });
      const act = sel >= 0 ? sel : active;
      slotInfo.forEach((x, i) => {
        const on = i === act && !x.empty;
        x.b.dataset.act = on ? '1' : '0';
        if (on && x.rgb) fc = x.rgb;
        const sp = e.sps[i];
        if (sp) { sp.querySelector('circle').style.fill = !x.empty && x.rgb ? `rgb(${x.rgb.join(',')})` : ''; sp.classList.toggle('act', on); }
      });
      e.card.style.setProperty('--fc', fc ? fc.join(',') : ACC);
      const ct = T('cfs_temperature'), ch = T('cfs_humidity');
      e.cfs.textContent = [ct ? `${Math.round(ct)}°` : '', ch ? `${Math.round(ch)}% vocht` : ''].filter(Boolean).join(' · ');
      // afbeelding: het object groeit mee en het bed zakt
      const showObj = job || mode === 'done', hgt = showObj ? 3 + 27 * (pct / 100) : 0;
      e.obj.setAttribute('height', hgt.toFixed(1)); e.objl.setAttribute('height', hgt.toFixed(1));
      e.bedg.querySelector('.bed').setAttribute('y', (52 + hgt).toFixed(1));
      e.bedg.style.transform = showObj ? '' : 'translateY(22px)';
      e.head.style.transform = mode === 'print' ? '' : 'translateX(-22px)';
      e.bar.setAttribute('width', (showObj ? 80 * (pct / 100) : 0).toFixed(1));
      // camera
      const co = S('camera'), camOk = !!co && co.state !== 'unavailable' && !!co.attributes.entity_picture;
      e.crow.style.display = co ? '' : 'none';
      e.tg.classList.toggle('on', this._cam); e.tgl.textContent = this._cam ? 'Verberg' : 'Toon';
      e.cam.classList.toggle('on', this._cam && !!co);
      if (this._cam && !camOk) e.cam.dataset.err = '1';
      this._camRefresh(false);
    }
  }

  if (!customElements.get('printer-3d-card')) {
    customElements.define('printer-3d-card', Printer3dCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'printer-3d-card', name: '3D-printer-tegel', description: 'Voortgang, bediening, temperaturen, filament en camera van de 3D-printer.' });
  }
})();

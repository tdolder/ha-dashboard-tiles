/* Apparaat-tegel: wasmachine / droger / vaatwasser met geanimeerde afbeelding, programma, resttijd en aan/uit-knop. v1.2.0 */
(() => {
  const KIND = {
    washer: { accent: '#2b8fe6', icon: 'mdi:washing-machine', name: 'Wasmachine' },
    dryer: { accent: '#f08a24', icon: 'mdi:tumble-dryer', name: 'Droger' },
    dishwasher: { accent: '#12a3a8', icon: 'mdi:dishwasher', name: 'Vaatwasser' },
  };
  const MODE = {
    run: 'run', pause: 'pause', finished: 'done', ready: 'ready', delayedstart: 'delay',
    actionrequired: 'warn', error: 'warn', aborting: 'warn', inactive: 'off',
  };
  const PILL = { pause: 'Pauze', delay: 'Uitgesteld', warn: 'Melding', ready: 'Gereed', off: 'Uit' };
  const MODE_ACCENT = {
    pause: 'var(--warning-color, #f0a020)',
    done: 'var(--success-color, #43a047)',
    warn: 'var(--error-color, #db4437)',
  };

  const holes = () => {
    let s = '';
    for (let a = 0; a < 360; a += 30) s += `<circle r="1.25" cx="${(21 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(21 * Math.sin(a * Math.PI / 180)).toFixed(2)}"/>`;
    for (let a = 15; a < 360; a += 45) s += `<circle r="1.1" cx="${(13 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(13 * Math.sin(a * Math.PI / 180)).toFixed(2)}"/>`;
    return s;
  };

  const laundryArt = (kind) => `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dde2e8"/></linearGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fafbfc"/><stop offset=".55" stop-color="#a9b1ba"/><stop offset="1" stop-color="#eceff2"/></linearGradient>
    <radialGradient id="drum" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#65717d"/><stop offset="1" stop-color="#20262d"/></radialGradient>
    <radialGradient id="heat" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#ffb347" stop-opacity=".85"/><stop offset="1" stop-color="#ff7a18" stop-opacity="0"/></radialGradient>
    <clipPath id="glass"><circle cx="60" cy="90" r="27"/></clipPath>
  </defs>
  <ellipse cx="60" cy="146.5" rx="47" ry="3" fill="#000" opacity=".13"/>
  <rect x="17" y="139" width="13" height="6" rx="1.5" fill="#69727b"/>
  <rect x="90" y="139" width="13" height="6" rx="1.5" fill="#69727b"/>
  <rect x="8" y="4" width="104" height="138" rx="9" fill="url(#body)" stroke="#bfc6ce"/>
  <path d="M8.5 37h103" stroke="#c6cdd4"/>
  ${kind === 'washer'
    ? '<rect x="15" y="12" width="30" height="17" rx="3" fill="#eef1f4" stroke="#c6cdd4"/><path d="M22 24.5h16" stroke="#aab2ba" stroke-width="1.6" stroke-linecap="round"/>'
    : '<rect x="15" y="12" width="30" height="17" rx="3" fill="#eef1f4" stroke="#c6cdd4"/><path d="M30 16.5c2.2 3 3.3 4.6 3.3 6a3.3 3.3 0 0 1-6.6 0c0-1.4 1.1-3 3.3-6z" fill="#b9c1c9"/>'}
  <circle cx="60" cy="20.5" r="9.5" fill="url(#ring)" stroke="#a3abb4" stroke-width=".8"/>
  <circle cx="60" cy="20.5" r="5.8" fill="#f8f9fb" stroke="#cfd5db" stroke-width=".6"/>
  <path class="dial" d="M60 13.2v3.6" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="75" y="12" width="30" height="17" rx="3" fill="#161d26"/>
  <text class="disp" x="90" y="24" text-anchor="middle"></text>
  <circle cx="60" cy="90" r="41" fill="url(#ring)" stroke="#98a1aa" stroke-width=".8"/>
  <circle class="glow" cx="60" cy="90" r="41.5"/>
  <circle cx="60" cy="90" r="33" fill="#2a3139"/>
  <circle cx="60" cy="90" r="27" fill="url(#drum)"/>
  <g clip-path="url(#glass)">
    <g transform="translate(60 90)"><g class="rot">
      <g fill="#0f1418" opacity=".55">${holes()}</g>
      <rect x="-3" y="-27" width="6" height="8" rx="3" fill="#7d8893"/>
      <rect x="-3" y="-27" width="6" height="8" rx="3" fill="#7d8893" transform="rotate(120)"/>
      <rect x="-3" y="-27" width="6" height="8" rx="3" fill="#7d8893" transform="rotate(240)"/>
      <g class="clothes">
        <ellipse cx="-9" cy="12" rx="11" ry="7" fill="#f2c14e" transform="rotate(-22 -9 12)"/>
        <ellipse cx="9" cy="13" rx="10" ry="6.5" fill="#e76f51" transform="rotate(18 9 13)"/>
        <ellipse cx="1" cy="5" rx="8.5" ry="5.5" fill="#8fd0ee" transform="rotate(-6 1 5)"/>
      </g>
    </g></g>
    ${kind === 'washer' ? `
    <g class="fx water">
      <path class="wave w2" d="M-56 90q7-3.5 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0V130H-56z"/>
      <path class="wave" d="M-56 93q7-4 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0 14 0V130H-56z"/>
      <circle class="bub b1" cx="48" cy="108" r="1.8"/><circle class="bub b2" cx="62" cy="111" r="1.3"/><circle class="bub b3" cx="73" cy="106" r="1.6"/>
    </g>` : '<circle class="fx heat" cx="60" cy="90" r="27" fill="url(#heat)"/>'}
  </g>
  <path d="M39.5 78a24 24 0 0 1 20-13.5" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".32" fill="none"/>
  <rect x="96.5" y="81" width="5" height="18" rx="2.5" fill="#b4bcc4" stroke="#98a1aa" stroke-width=".6"/>
  <g class="badge" transform="translate(97 127)">
    <circle r="11" stroke="#fff" stroke-width="2"/>
    <path class="b-done" d="M-5 .3l3.4 3.4L5-3.6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="b-pause" fill="#fff"><rect x="-4.6" y="-5" width="3.2" height="10" rx="1"/><rect x="1.4" y="-5" width="3.2" height="10" rx="1"/></g>
    <path class="b-warn" d="M0-5.6v6.2M0 4.6v.2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
  </g>
</svg>`;

  const jets = (y, xs) => xs.map((x, i) => `<circle class="jet" cx="${x}" cy="${y}" r="1.5" style="animation-delay:${(i * 0.37 % 1.5).toFixed(2)}s"/>`).join('');

  const dishArt = () => `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dde2e8"/></linearGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fafbfc"/><stop offset=".55" stop-color="#a9b1ba"/><stop offset="1" stop-color="#eceff2"/></linearGradient>
    <linearGradient id="tub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5661"/><stop offset="1" stop-color="#20262d"/></linearGradient>
    <clipPath id="glass"><rect x="22" y="56" width="76" height="72" rx="6"/></clipPath>
  </defs>
  <ellipse cx="60" cy="146.5" rx="47" ry="3" fill="#000" opacity=".13"/>
  <rect x="8" y="4" width="104" height="140" rx="9" fill="url(#body)" stroke="#bfc6ce"/>
  <path d="M8.5 37h103" stroke="#c6cdd4"/>
  <path d="M8.5 135.5h103v-.5" stroke="#c6cdd4"/>
  <rect x="9" y="136" width="102" height="7.5" rx="3" fill="#cfd5db"/>
  <circle class="dial" cx="21" cy="20.5" r="4" fill="#f8f9fb" stroke-width="1.6"/>
  <path class="dial" d="M21 18.2v2.6" stroke-width="1.4" stroke-linecap="round"/>
  <g fill="#c3cad1"><circle cx="34" cy="20.5" r="2.6"/><circle cx="44" cy="20.5" r="2.6"/><circle cx="54" cy="20.5" r="2.6"/><circle cx="64" cy="20.5" r="2.6"/></g>
  <rect x="75" y="12" width="30" height="17" rx="3" fill="#161d26"/>
  <text class="disp" x="90" y="24" text-anchor="middle"></text>
  <rect x="32" y="42" width="56" height="5" rx="2.5" fill="url(#ring)" stroke="#98a1aa" stroke-width=".6"/>
  <rect x="18" y="52" width="84" height="80" rx="10" fill="url(#ring)" stroke="#98a1aa" stroke-width=".8"/>
  <rect class="glow" x="17.5" y="51.5" width="85" height="81" rx="10.5"/>
  <rect x="22" y="56" width="76" height="72" rx="6" fill="url(#tub)"/>
  <g clip-path="url(#glass)">
    <path d="M24 86h72M24 120h72" stroke="#8d97a1" stroke-width="1.3"/>
    <path d="M30 86v-3M42 86v-3M54 86v-3M66 86v-3M78 86v-3M90 86v-3M30 120v-3M90 120v-3" stroke="#8d97a1" stroke-width="1"/>
    <g class="clothes">
      <path d="M31 85.3l1.6-12h7.8l1.6 12z" fill="#e3f1fa" opacity=".92"/>
      <path d="M45 85.3l1.6-12h7.8l1.6 12z" fill="#e3f1fa" opacity=".92"/>
      <path d="M61 76.5h13a6.5 8.8 0 0 1-13 0z" fill="#f6f7f9"/>
      <path d="M77 85.3v-9h10v9zM87 78h2.6a2 2 0 0 1 0 5H87" fill="#f2c14e" stroke="#f2c14e" stroke-width="1.2" stroke-linejoin="round"/>
      <g fill="#f6f7f9" stroke="#c3cad1" stroke-width=".7">
        <ellipse cx="34" cy="107.5" rx="3.2" ry="11.5"/><ellipse cx="43" cy="107.5" rx="3.2" ry="11.5"/><ellipse cx="52" cy="107.5" rx="3.2" ry="11.5"/><ellipse cx="61" cy="107.5" rx="3.2" ry="11.5"/><ellipse cx="70" cy="107.5" rx="3.2" ry="11.5"/>
      </g>
      <path d="M76 119.3v-8.5a7 7 0 0 1 14 0v8.5z" fill="#e76f51"/>
    </g>
    <g class="fx">
      <rect class="mist" x="22" y="56" width="76" height="72"/>
      ${jets(89, [36, 48, 60, 72, 84])}${jets(123, [32, 44, 56, 68, 80, 90])}
    </g>
    <g transform="translate(60 90)"><rect class="arm" x="-20" y="-1.4" width="40" height="2.8" rx="1.4" fill="#aab3bc"/></g>
    <g transform="translate(60 124)"><rect class="arm" x="-28" y="-1.6" width="56" height="3.2" rx="1.6" fill="#aab3bc"/></g>
    <circle cx="60" cy="90" r="2.4" fill="#cfd5db"/><circle cx="60" cy="124" r="2.8" fill="#cfd5db"/>
  </g>
  <path d="M27 68q1.5-6 8-7.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".3" fill="none"/>
  <g class="spark" fill="#fff"><path d="M88 62l1.3 3.2 3.2 1.3-3.2 1.3L88 71l-1.3-3.2-3.2-1.3 3.2-1.3z"/><path d="M29 96l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/></g>
  <g class="badge" transform="translate(97 127)">
    <circle r="11" stroke="#fff" stroke-width="2"/>
    <path class="b-done" d="M-5 .3l3.4 3.4L5-3.6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="b-pause" fill="#fff"><rect x="-4.6" y="-5" width="3.2" height="10" rx="1"/><rect x="1.4" y="-5" width="3.2" height="10" rx="1"/></g>
    <path class="b-warn" d="M0-5.6v6.2M0 4.6v.2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
  </g>
</svg>`;

  const art = (kind) => (kind === 'dishwasher' ? dishArt() : laundryArt(kind));

  const CSS = `
:host{display:block;height:100%}
ha-card{height:100%;box-sizing:border-box;display:flex;gap:14px;padding:12px 14px 12px 12px;overflow:hidden;cursor:pointer;position:relative;--la:var(--la-kind)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,color-mix(in srgb,var(--la) 16%,transparent),transparent 62%)}
ha-card[data-mode=run]::before,ha-card[data-mode=pause]::before,ha-card[data-mode=done]::before,ha-card[data-mode=warn]::before{opacity:1}
ha-card[data-mode=off]{--la:var(--disabled-text-color,#9e9e9e)}
.art{flex:0 0 auto;height:100%;min-height:120px;aspect-ratio:120/150;position:relative}
.art svg{display:block;height:100%;width:100%;transition:filter .6s,opacity .6s}
ha-card[data-mode=off] .art svg{filter:grayscale(1);opacity:.55}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;position:relative}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;
  color:var(--la);background:color-mix(in srgb,var(--la) 15%,transparent);white-space:nowrap}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode=run] .dot{animation:la-blink 1.6s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.prog{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:500;color:var(--primary-text-color);min-width:0}
.prog ha-icon{--mdc-icon-size:16px;color:var(--la);flex:0 0 auto;display:flex}
.prog span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.big{font-size:26px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.big small{font-size:15px;font-weight:500;color:var(--secondary-text-color);margin:0 5px 0 2px;letter-spacing:0}
ha-card[data-mode=done] .big,ha-card[data-mode=warn] .big{color:var(--la)}
.sub{font-size:12.5px;line-height:1.3;color:var(--secondary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.foot{display:flex;align-items:center;gap:8px;min-height:16px;font-size:12px;color:var(--secondary-text-color)}
.bar{flex:1 1 auto;height:6px;border-radius:3px;background:color-mix(in srgb,var(--la) 20%,transparent);overflow:hidden;position:relative}
.fill{height:100%;width:0;border-radius:3px;background:var(--la);transition:width 1s ease;position:relative;overflow:hidden}
ha-card[data-mode=run] .fill::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-100%);animation:la-shine 2.2s ease-in-out infinite}
.bar.ind .fill{width:35%!important;animation:la-ind 1.8s ease-in-out infinite}
.pct{flex:0 0 auto;font-weight:600;font-variant-numeric:tabular-nums;color:var(--primary-text-color)}
.door{display:flex;align-items:center;gap:5px}
.door ha-icon{--mdc-icon-size:15px;display:flex}
.door{flex:1 1 auto;min-width:0}
.sp{flex:1 1 auto}
.sub.cf{color:var(--error-color,#db4437);font-weight:600}
.pw{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:0;padding:0;margin-left:2px;display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--la);background:color-mix(in srgb,var(--la) 16%,transparent);transition:background .2s,color .2s,transform .1s}
.pw ha-icon{--mdc-icon-size:18px;display:flex;pointer-events:none}
.pw:active{transform:scale(.92)}
.pw.cf{background:var(--error-color,#db4437);color:#fff}
[hidden]{display:none!important}
/* afbeelding */
.disp{font:600 9px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:var(--la);letter-spacing:.3px}
.dial{stroke:var(--la)}
.arm{transform-origin:0 0}
.mist{fill:var(--la-kind);opacity:.2}
.jet{fill:#d9f4ff;opacity:0}
.spark{display:none}
.glow{fill:none;stroke:var(--la);stroke-width:2.6;opacity:0;transition:opacity .5s}
.rot{transform-origin:0 0}
.clothes,.fx,.badge,.badge>path,.badge>g{display:none}
.badge circle{fill:var(--la)}
.wave{fill:var(--la-kind);opacity:.62}
.wave.w2{opacity:.34}
.bub{fill:#fff;opacity:0}
ha-card[data-mode=run] .clothes,ha-card[data-mode=pause] .clothes,ha-card[data-mode=done] .clothes,ha-card[data-mode=delay] .clothes{display:inline}
ha-card[data-mode=run] .fx,ha-card[data-mode=pause] .fx{display:inline}
ha-card[data-mode=run] .glow{animation:la-glow 2.4s ease-in-out infinite}
ha-card[data-mode=pause] .glow,ha-card[data-mode=done] .glow,ha-card[data-mode=warn] .glow{opacity:.85}
ha-card[data-mode=run][data-kind=dryer] .rot{animation:la-spin 3.4s linear infinite}
ha-card[data-mode=run][data-kind=washer] .rot{animation:la-wash 7s ease-in-out infinite}
ha-card[data-mode=run] .wave{animation:la-wave 2.4s linear infinite}
ha-card[data-mode=run] .wave.w2{animation-duration:3.7s;animation-direction:reverse}
ha-card[data-mode=run] .bub{animation:la-bub 2.6s ease-in infinite}
ha-card[data-mode=run] .b2{animation-delay:.9s}
ha-card[data-mode=run] .b3{animation-delay:1.7s}
ha-card[data-mode=run] .heat{animation:la-heat 2.8s ease-in-out infinite}
ha-card[data-mode=pause] .heat{opacity:.45}
ha-card[data-mode=run] .arm{animation:la-arm 2.2s linear infinite}
ha-card[data-mode=run] .jet{animation-name:la-jet;animation-duration:1.5s;animation-timing-function:ease-out;animation-iteration-count:infinite}
ha-card[data-mode=run] .mist{animation:la-mist 2.6s ease-in-out infinite}
ha-card[data-mode=done] .spark{display:inline;animation:la-blink 1.8s ease-in-out infinite}
ha-card[data-mode=done] .badge,ha-card[data-mode=pause] .badge,ha-card[data-mode=warn] .badge{display:inline}
ha-card[data-mode=done] .b-done,ha-card[data-mode=pause] .b-pause,ha-card[data-mode=warn] .b-warn{display:inline}
@keyframes la-spin{to{transform:rotate(360deg)}}
@keyframes la-wash{0%{transform:rotate(0)}42%{transform:rotate(540deg)}50%{transform:rotate(540deg)}92%{transform:rotate(0)}100%{transform:rotate(0)}}
@keyframes la-wave{to{transform:translateX(-28px)}}
@keyframes la-bub{0%{transform:translateY(0);opacity:0}20%{opacity:.8}100%{transform:translateY(-16px);opacity:0}}
@keyframes la-arm{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}100%{transform:scaleX(1)}}
@keyframes la-jet{0%{transform:translateY(0);opacity:0}15%{opacity:.95}100%{transform:translateY(-27px);opacity:0}}
@keyframes la-mist{0%,100%{opacity:.12}50%{opacity:.3}}
@keyframes la-heat{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes la-glow{0%,100%{opacity:.25}50%{opacity:.95}}
@keyframes la-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes la-shine{0%{transform:translateX(-100%)}60%,100%{transform:translateX(100%)}}
@keyframes la-ind{0%{margin-left:-35%}100%{margin-left:100%}}
@media (prefers-reduced-motion:reduce){.rot,.wave,.bub,.heat,.glow,.dot,.arm,.jet,.mist,.spark,.fill::after,.bar.ind .fill{animation:none!important}ha-card[data-mode=run] .glow{opacity:.85}}
`;

  class LaundryApplianceCard extends HTMLElement {
    static getStubConfig() {
      return { appliance: 'washer', status: 'sensor.wasmachine_status' };
    }

    setConfig(config) {
      if (!config || !config.status) throw new Error('Geef een status-entiteit op (status: sensor....)');
      this._config = { appliance: 'washer', ...config };
      if (!KIND[this._config.appliance]) this._config.appliance = 'washer';
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
    }

    connectedCallback() {
      this._timer = setInterval(() => this._update(true), 15000);
      this._update(true);
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      clearTimeout(this._armTimer);
      this._armed = false;
    }

    getCardSize() { return 3; }

    getGridOptions() { return { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }

    _build() {
      const c = this._config, k = KIND[c.appliance];
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-kind="${c.appliance}" data-mode="off" style="--la-kind:${c.color || k.accent}" role="button" tabindex="0">
  <div class="art">${art(c.appliance)}</div>
  <div class="info">
    <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
    <div class="main">
      <div class="prog"><ha-icon icon="${c.icon || k.icon}"></ha-icon><span class="progtxt"></span></div>
      <div class="big"></div>
      <div class="sub"></div>
    </div>
    <div class="foot">
      <div class="bar"><div class="fill"></div></div><div class="pct"></div>
      <div class="door"><ha-icon icon="mdi:door"></ha-icon><span class="doortxt"></span></div>
      <div class="sp"></div>
      <button class="pw" type="button" aria-label="Aan/uit"><ha-icon icon="mdi:power"></ha-icon></button>
    </div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = {
        card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), prog: $('.prog'), progtxt: $('.progtxt'),
        big: $('.big'), sub: $('.sub'), bar: $('.bar'), fill: $('.fill'), pct: $('.pct'),
        door: $('.door'), doortxt: $('.doortxt'), disp: $('.disp'), sp: $('.sp'), pw: $('.pw'),
      };
      const open = () => this.dispatchEvent(new CustomEvent('hass-more-info', {
        bubbles: true, composed: true, detail: { entityId: c.more_info || c.status },
      }));
      this._el.card.addEventListener('click', open);
      this._el.card.addEventListener('keydown', (e) => { if (e.target === this._el.card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
      this._el.pw.addEventListener('click', (e) => { e.stopPropagation(); this._toggle(); });
      this._built = true;
    }

    _toggle() {
      const h = this._hass, id = this._config.power, o = h && h.states[id];
      if (!o || o.state === 'unavailable' || o.state === 'unknown') return;
      const call = (svc) => Promise.resolve(h.callService('homeassistant', svc, { entity_id: id })).catch(() => {});
      if (o.state !== 'on') { call('turn_on'); return; }
      clearTimeout(this._armTimer);
      if (this._armed) { this._armed = false; call('turn_off'); } else {
        this._armed = true;
        this._armTimer = setTimeout(() => { this._armed = false; this._update(true); }, 4000);
      }
      this._update(true);
    }

    _update(force) {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [c.status, c.program, c.selected_program, c.end_time, c.progress, c.door, c.power].filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state + '|' + o.last_changed : '-'; }).join('~');
      if (!force && this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const S = (id) => (id ? h.states[id] : undefined);
      const bad = (o) => !o || o.state === 'unavailable' || o.state === 'unknown' || o.state === '';
      const pretty = (o) => String(o.state).replace(/^.*_program_/, '').replace(/_/g, ' ').replace(/^./, (m) => m.toUpperCase());
      const fmt = (o) => (bad(o) ? '' : (typeof h.formatEntityState === 'function' ? h.formatEntityState(o) : pretty(o)));
      const lang = (h.locale && h.locale.language) || 'nl';

      const st = S(c.status);
      const pw = S(c.power);
      const asleep = !bad(st) && st.state === 'ready' && !!pw && pw.state === 'off';
      const mode = bad(st) || asleep ? 'off' : (MODE[st.state] || 'ready');
      const busy = mode === 'run' || mode === 'pause' || mode === 'delay';
      const progObj = !bad(S(c.program)) ? S(c.program) : S(c.selected_program);
      const program = mode === 'off' ? '' : fmt(progObj);
      const door = S(c.door);
      const now = Date.now();

      let end = NaN, mins = NaN;
      if (busy && !bad(S(c.end_time))) {
        end = Date.parse(S(c.end_time).state);
        if (!isNaN(end)) mins = Math.max(0, Math.ceil((end - now) / 60000));
      }

      let pct = NaN, est = false;
      if (mode === 'done') pct = 100;
      else if (busy) {
        const p = bad(S(c.progress)) ? NaN : parseFloat(S(c.progress).state);
        if (p > 0) pct = Math.min(100, p);
        else if (mode !== 'delay' && !isNaN(end)) {
          const src = !bad(S(c.program)) ? S(c.program) : st;
          const start = Date.parse(src.last_changed);
          if (end > start) { pct = Math.min(99, Math.max(0, (now - start) / (end - start) * 100)); est = true; }
        }
      }

      const clock = isNaN(end) ? '' : new Date(end).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
      let big = '', sub = '', disp = '';
      if (busy) {
        if (mins === 0) big = 'Bijna klaar';
        else if (!isNaN(mins)) {
          const hh = Math.floor(mins / 60), mm = mins % 60;
          big = hh ? `${hh}<small>u</small>${mm}<small>min</small>` : `${mm}<small>min</small>`;
          disp = `${hh}:${String(mm).padStart(2, '0')}`;
        }
        if (isNaN(mins)) sub = 'Resttijd nog onbekend';
        else if (mode === 'pause') sub = 'resterend';
        else if (mode === 'delay') sub = `klaar om ${clock}`;
        else sub = mins === 0 ? `klaar om ${clock}` : `resterend · klaar om ${clock}`;
      } else if (mode === 'done') {
        big = 'Klaar'; sub = 'Programma voltooid'; disp = '0:00';
      } else if (mode === 'warn') {
        big = 'Let op'; sub = fmt(st);
      } else if (mode === 'ready') {
        sub = 'Klaar om te starten'; disp = '--:--';
      } else {
        sub = bad(st) ? 'Uit of niet verbonden' : 'Uitgeschakeld';
      }

      const canPw = !!c.power && !bad(pw);
      if (this._armed && (!canPw || pw.state !== 'on')) { this._armed = false; clearTimeout(this._armTimer); }
      if (this._armed) sub = 'Tik nogmaals om uit te zetten';

      const e = this._el;
      e.card.dataset.mode = mode;
      e.card.style.setProperty('--la', MODE_ACCENT[mode] || '');
      if (!MODE_ACCENT[mode]) e.card.style.removeProperty('--la');
      e.name.textContent = c.name || KIND[c.appliance].name;
      e.pill.textContent = PILL[mode] || fmt(st);
      e.prog.hidden = !program;
      e.progtxt.textContent = program;
      e.big.hidden = !big;
      e.big.innerHTML = big;
      e.sub.hidden = !sub;
      e.sub.textContent = sub;
      e.sub.classList.toggle('cf', !!this._armed);
      e.pw.classList.toggle('cf', !!this._armed);
      e.pw.hidden = !canPw;
      e.pw.title = canPw && pw.state === 'on' ? 'Uitzetten' : 'Aanzetten';
      e.disp.textContent = disp;

      const showBar = mode === 'run' || mode === 'pause' || mode === 'done';
      e.bar.hidden = !showBar;
      e.pct.hidden = !showBar || isNaN(pct);
      e.bar.classList.toggle('ind', showBar && isNaN(pct) && mode === 'run');
      e.fill.style.width = isNaN(pct) ? '0%' : pct.toFixed(1) + '%';
      e.pct.textContent = isNaN(pct) ? '' : (est ? '≈ ' : '') + Math.round(pct) + '%';
      e.pct.title = est ? 'Geschat op basis van start- en eindtijd' : '';
      const showDoor = !showBar && !bad(door);
      e.door.hidden = !showDoor;
      e.doortxt.textContent = showDoor ? `Deur ${fmt(door).toLowerCase()}` : '';
      e.sp.hidden = showBar || showDoor;
    }
  }

  if (!customElements.get('laundry-appliance-card')) {
    customElements.define('laundry-appliance-card', LaundryApplianceCard);
    window.customCards = window.customCards || [];
    window.customCards.push({
      type: 'laundry-appliance-card',
      name: 'Apparaat-tegel',
      description: 'Wasmachine, droger of vaatwasser met geanimeerde afbeelding, programma, resttijd en voortgang.',
    });
  }
})();

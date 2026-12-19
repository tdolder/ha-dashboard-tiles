/* Tv-tegel: televisie (eventueel met Apple TV en soundbar) of een losse speaker: aan/uit, afspelen, volume, apps, radio en een uitklapbare afstandsbediening. v1.5.1 */
(() => {
  const ON = '139,92,246', OFF = '100,116,139';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const srcIcon = (s) => { const n = String(s || '').toLowerCase(); return n.includes('hdmi') ? 'mdi:video-input-hdmi' : n.includes('netflix') ? 'mdi:netflix' : n.includes('youtube') ? 'mdi:youtube' : n.includes('apple') || n === 'tv' ? 'mdi:apple' : n.includes('disney') ? 'mdi:movie-open-star' : n.includes('videoland') ? 'mdi:play-box' : n.includes('nlziet') ? 'mdi:television-play' : n.includes('path') ? 'mdi:filmstrip' : n.includes('muziek') || n.includes('music') ? 'mdi:music' : n.includes('podcast') ? 'mdi:podcast' : n.includes('foto') ? 'mdi:image-multiple' : n.includes('av') || n.includes('component') || n.includes('scart') ? 'mdi:video-input-component' : 'mdi:television-classic'; };

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="tv-scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cf6"/><stop offset=".55" stop-color="#3b82f6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>
    <linearGradient id="tv-off" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f38"/><stop offset="1" stop-color="#14171c"/></linearGradient>
    <clipPath id="tv-clip"><rect x="11" y="15" width="98" height="60" rx="3"/></clipPath>
  </defs>
  <ellipse cx="60" cy="102" rx="46" ry="4.500" fill="#000" opacity=".1"/>
  <rect class="glow" x="4" y="8" width="112" height="74" rx="10"/>
  <rect x="54" y="80" width="12" height="9" fill="#3a414b"/><rect x="34" y="88" width="52" height="5" rx="2.500" fill="#4a525d"/>
  <rect x="8" y="12" width="104" height="66" rx="5" fill="#15181d"/>
  <rect class="scr" x="11" y="15" width="98" height="60" rx="3"/>
  <g clip-path="url(#tv-clip)">
    <image class="pic" x="11" y="15" width="98" height="60" preserveAspectRatio="xMidYMid slice"/>
    <path class="refl" d="M11 15H52L30 75H11z"/>
    <g class="eq"><rect x="46" y="38" width="5" height="16" rx="2.500"/><rect x="54" y="32" width="5" height="22" rx="2.500"/><rect x="62" y="40" width="5" height="14" rx="2.500"/><rect x="70" y="35" width="5" height="19" rx="2.500"/></g>
    <g class="pau"><rect x="51" y="35" width="6.500" height="20" rx="2"/><rect x="62.500" y="35" width="6.500" height="20" rx="2"/></g>
    <path class="hom" d="M60 34l-13 11h4v11h7v-8h4v8h7V45h4z"/>
    <g class="mut"><circle cx="97" cy="27" r="8"/><path d="M93 24.500l8 5M101 24.500l-8 5"/></g>
  </g>
  <circle class="led" cx="60" cy="76.500" r="1.100"/>
  <g class="box"><rect x="90" y="86" width="22" height="8" rx="2.800" fill="#1b1e24"/><circle class="bled" cx="108" cy="90" r="1"/></g>
  <g class="bar"><rect class="bglow" x="16" y="94" width="88" height="13" rx="6.500"/><rect class="bbody" x="18" y="96" width="84" height="9" rx="4.500"/><g class="bw"><rect x="50" y="98.500" width="2.400" height="4" rx="1.200"/><rect x="55" y="98.500" width="2.400" height="4" rx="1.200"/><rect x="60" y="98.500" width="2.400" height="4" rx="1.200"/><rect x="65" y="98.500" width="2.400" height="4" rx="1.200"/><rect x="70" y="98.500" width="2.400" height="4" rx="1.200"/></g></g>
</svg>`;

  const ART_SPK = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="sp-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset="1" stop-color="#d3d8de"/></linearGradient>
    <pattern id="sp-fab" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.500" cy="1.500" r=".55" fill="#000" opacity=".1"/></pattern>
  </defs>
  <ellipse cx="60" cy="92" rx="42" ry="5" fill="#000" opacity=".12"/>
  <ellipse class="glow" cx="60" cy="62" rx="50" ry="32"/>
  <path class="wav w1" d="M10 46a20 20 0 0 0 0 26"/><path class="wav w2" d="M3 40a30 30 0 0 0 0 38"/>
  <path class="wav w1" d="M110 46a20 20 0 0 1 0 26"/><path class="wav w2" d="M117 40a30 30 0 0 1 0 38"/>
  <path d="M16 58v10c0 13.300 19.700 24 44 24s44-10.700 44-24V58z" fill="#aeb4bd"/>
  <ellipse cx="60" cy="58" rx="44" ry="24" fill="url(#sp-top)" stroke="#bfc5cd" stroke-width="1"/>
  <ellipse cx="60" cy="58" rx="44" ry="24" fill="url(#sp-fab)"/>
  <g class="sleds"><circle class="sled" cx="46.500" cy="58" r="2.300"/><circle class="sled" cx="55.500" cy="58" r="2.300"/><circle class="sled" cx="64.500" cy="58" r="2.300"/><circle class="sled" cx="73.500" cy="58" r="2.300"/></g>
  <g class="mut"><circle cx="94" cy="38" r="8"/><path d="M90 35.500l8 5M98 35.500l-8 5"/></g>
</svg>`;

  // Sonos Play:1: korte, brede toren met kap, rondom een rooster en een voet; in wit (zilver rooster) of zwart
  const sonosArt = (black) => {
    const k = black
      ? { b: ['#17191d', '#3a3e45', '#2a2d33', '#0e1013'], g: ['#1c1e22', '#4a4e56', '#33363c', '#121417'], top: '#2c2f35', edge: '#0c0d0f', mark: '#7b818a', dot: '#000', dop: '.4', logo: '#f2f3f5' }
      : { b: ['#dfe2e6', '#fcfcfd', '#f1f3f5', '#c9ced4'], g: ['#8f96a0', '#cdd2d8', '#b6bcc4', '#7c838d'], top: '#f6f7f8', edge: '#c3c8cf', mark: '#aab0b8', dot: '#000', dop: '.2', logo: '#4f5660' };
    const grad = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset=".3" stop-color="${c[1]}"/><stop offset=".7" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient>`;
    return `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>${grad('so-body', k.b)}${grad('so-gr', k.g)}
    <pattern id="so-fab" width="2.400" height="2.400" patternUnits="userSpaceOnUse"><circle cx="1.200" cy="1.200" r=".55" fill="${k.dot}" opacity="${k.dop}"/></pattern>
  </defs>
  <ellipse cx="60" cy="102" rx="37" ry="4.500" fill="#000" opacity=".13"/>
  <ellipse class="glow" cx="60" cy="57" rx="45" ry="48"/>
  <path class="wav w1" d="M21 43a20 20 0 0 0 0 28"/><path class="wav w2" d="M13 36a30 30 0 0 0 0 42"/>
  <path class="wav w1" d="M99 43a20 20 0 0 1 0 28"/><path class="wav w2" d="M107 36a30 30 0 0 1 0 42"/>
  <path d="M29 18V92a31 7 0 0 0 62 0V18Z" fill="url(#so-body)" stroke="${k.edge}" stroke-width="1"/>
  <path d="M29 27a31 7 0 0 0 62 0V85a31 7 0 0 1-62 0Z" fill="url(#so-gr)"/><path d="M29 27a31 7 0 0 0 62 0V85a31 7 0 0 1-62 0Z" fill="url(#so-fab)"/>
  <path d="M29 27a31 7 0 0 0 62 0M29 85a31 7 0 0 0 62 0" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".8"/>
  <ellipse cx="60" cy="18" rx="31" ry="7" fill="${k.top}" stroke="${k.edge}" stroke-width="1"/>
  <ellipse cx="60" cy="19.500" rx="3.600" ry="1.500" fill="none" stroke="${k.mark}" stroke-width=".9"/>
  <path d="M46.500 18.500h4.500M69 18.500h4.500M71.200 17.400v2.200" fill="none" stroke="${k.mark}" stroke-width=".9" stroke-linecap="round"/>
  <g class="sleds"><circle class="sled" cx="60" cy="15" r="1.200"/></g>
  <text x="60" y="45.500" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="5" font-weight="700" letter-spacing="1" fill="${k.logo}" opacity=".85">SONOS</text>
  <g class="mut"><circle cx="96" cy="15" r="8"/><path d="M92 12.500l8 5M100 12.500l-8 5"/></g>
</svg>`;
  };

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OFF};--on:${ON};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-on="1"]{--sc:${ON}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--on),.18),transparent 62%)}
ha-card[data-on="1"]::before{opacity:1}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:120/112;cursor:pointer}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;cursor:pointer}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.ctl{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:6px;position:relative}
.cb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);min-width:0;transition:transform .1s,background .2s,opacity .3s}
.cb ha-icon{--mdc-icon-size:20px;display:flex;color:var(--secondary-text-color)}
.cb:active,.src:active,.mt:active,.rb:active,.tg:active{transform:scale(.96)}
.cb.pw{background:rgba(var(--sc),.2);color:rgb(var(--sc))}
.cb.pw ha-icon{color:rgb(var(--sc))}
ha-card[data-tvon="1"] .cb.pw{background:rgb(var(--on));color:#fff}
ha-card[data-tvon="1"] .cb.pw ha-icon{color:#fff}
ha-card[data-on="0"] .cb:not(.pw){opacity:.4;pointer-events:none}
.body{display:flex;flex-direction:column;gap:10px;position:relative}
ha-card[data-on="0"][data-bar="0"] .body{display:none}
.sr{display:flex;gap:6px;position:relative}
.sl{position:relative;flex:1 1 0;min-width:0;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 12px 0 9px;cursor:ew-resize;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.fill{position:absolute;left:0;top:0;bottom:0;background:rgba(var(--on),.28);border-right:2.5px solid rgb(var(--on));transition:width .4s}
.sl.drag .fill{transition:none}
.sl ha-icon{--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color);position:relative}
.slk{position:relative;flex:1 1 auto;min-width:0;font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap}
.slv{position:relative;font-size:12.5px;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.mt{flex:0 0 auto;width:44px;height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;color:var(--secondary-text-color);transition:transform .1s,background .25s,color .25s}
.mt ha-icon{--mdc-icon-size:20px;display:flex}
.mt.on{background:rgba(229,72,77,.18);color:rgb(229,72,77)}
.vr{display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:relative}
ha-card[data-vol="0"] .vr{display:grid}
ha-card[data-vol="0"] .sr{display:none}
.note{display:none;align-items:center;gap:8px;min-height:36px;border-radius:12px;padding:6px 11px 6px 9px;background:rgba(245,166,35,.16);font-size:12px;font-weight:500;color:var(--primary-text-color);line-height:1.3;position:relative}
.note ha-icon{flex:0 0 auto;--mdc-icon-size:18px;display:flex;color:rgb(245,166,35)}
ha-card[data-tverr="1"] .note{display:flex}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 -4px 2px;min-height:24px;position:relative}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbl.solo{margin:2px 2px -4px}
.srcs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.srcs[data-two]{grid-template-columns:repeat(2,minmax(0,1fr))}
.src{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;gap:6px;padding:0 9px 0 8px;min-width:0;font-size:12px;font-weight:600;color:var(--primary-text-color);transition:transform .1s,background .25s,box-shadow .25s}
.src ha-icon{flex:0 0 auto;--mdc-icon-size:18px;display:flex;color:var(--secondary-text-color)}
.src span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.src.sel{background:rgba(var(--on),.18);box-shadow:inset 0 0 0 1.5px rgba(var(--on),.7)}
.src.sel ha-icon{color:rgb(var(--on))}
.tg{flex:0 0 auto;height:24px;padding:0 9px 0 11px;border-radius:12px;background:var(--chip);font-size:11.5px;font-weight:600;color:var(--secondary-text-color);display:flex;align-items:center;gap:2px;transition:transform .1s,background .25s,color .25s}
.tg ha-icon{--mdc-icon-size:16px;display:flex;transition:transform .25s}
.tg.on{background:rgba(var(--on),.18);color:rgb(var(--on))}
.tg.on ha-icon{transform:rotate(180deg)}
.pad{display:none;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.pad.on{display:grid}
.rb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:600;color:var(--primary-text-color);min-width:0;transition:transform .1s,background .2s}
.rb ha-icon{--mdc-icon-size:20px;display:flex;color:var(--secondary-text-color)}
.rb.ok{background:rgba(var(--on),.18);color:rgb(var(--on));font-size:13.5px}
.fl{background:rgba(var(--on),.3)!important}
/* afbeelding */
.scr{fill:url(#tv-off);transition:fill .5s}
ha-card[data-tvon="1"] .scr{fill:url(#tv-scr)}
ha-card[data-tvon="1"][data-pic="0"] .scr{animation:tv-hue 14s linear infinite}
.pic{display:none}
ha-card[data-tvon="1"][data-pic="1"] .pic{display:block}
.refl{fill:#fff;opacity:.05}
ha-card[data-tvon="1"] .refl{opacity:.1}
.glow{fill:rgb(var(--on));opacity:0;filter:blur(7px);transition:opacity .6s}
ha-card[data-tvon="1"] .glow{opacity:.3;animation:tv-glow 5s ease-in-out infinite}
.eq,.pau,.hom,.mut{display:none}
.eq rect,.pau rect,.hom{fill:#fff;opacity:.92}
ha-card[data-tvon="1"][data-st="playing"][data-pic="0"] .eq{display:block}
ha-card[data-tvon="1"][data-st="paused"] .pau{display:block}
ha-card[data-tvon="1"][data-st="idle"][data-pic="0"] .hom{display:block}
.eq rect{transform-box:fill-box;transform-origin:50% 100%;animation:tv-eq .9s ease-in-out infinite}
.eq rect:nth-child(2){animation-delay:-.3s}.eq rect:nth-child(3){animation-delay:-.6s}.eq rect:nth-child(4){animation-delay:-.15s}
ha-card[data-mute="1"][data-tvon="1"] .mut{display:block}
.mut circle{fill:rgb(229,72,77)}
.mut path{stroke:#fff;stroke-width:2;stroke-linecap:round}
.bar{display:none}
ha-card[data-bar="1"] .bar{display:block}
.bbody{fill:#23272e}
.bglow{fill:rgb(var(--on));opacity:0;filter:blur(4px);transition:opacity .5s}
ha-card[data-snd="1"] .bglow{opacity:.5}
.bw rect{fill:#6b7280;transform-box:fill-box;transform-origin:50% 50%}
ha-card[data-snd="1"] .bw rect{fill:#fff;animation:tv-bw .8s ease-in-out infinite}
.bw rect:nth-child(2){animation-delay:-.2s!important}.bw rect:nth-child(3){animation-delay:-.45s!important}.bw rect:nth-child(4){animation-delay:-.1s!important}.bw rect:nth-child(5){animation-delay:-.6s!important}
ha-card[data-tvon="0"] .rrow,ha-card[data-tvon="0"] .pad{display:none!important}
.box{display:none}
ha-card[data-box="1"] .box{display:block}
.bled{fill:#5b6370}
ha-card[data-box="1"][data-src="1"] .bled{fill:#fff}
.led{fill:#e5484d;opacity:.9}
ha-card[data-tv="1"] .led{fill:#4ade80}
/* speaker */
.art{position:relative}
.cover{display:none;position:absolute;left:50%;top:50%;width:100px;height:100px;transform:translate(-50%,-50%);border-radius:14px;background:#15181d center/cover no-repeat;box-shadow:0 4px 14px rgba(0,0,0,.25)}
ha-card[data-kind="speaker"][data-pic="1"] .cover{display:block}
ha-card[data-kind="speaker"][data-pic="1"] .art svg{visibility:hidden}
ha-card[data-kind="speaker"] .ctl{display:flex}
ha-card[data-kind="speaker"] .cb{flex:1 1 0}
ha-card[data-kind="speaker"] .cb.pw{flex:1.5 1 0}
.cb.hid{display:none}
ha-card[data-nopw="1"] .cb.pw{display:none}
ha-card[data-idle="1"]{--sc:${OFF}}
ha-card[data-idle="1"]::before{opacity:0}
ha-card[data-idle="1"] .glow{opacity:0;animation:none}
.sled{fill:#b4bac3;transition:fill .4s}
ha-card[data-tvon="1"] .sled{fill:#fff;filter:drop-shadow(0 0 2px rgba(var(--on),.9))}
ha-card[data-tvon="1"][data-st="playing"] .sled{animation:sp-led 1.4s ease-in-out infinite}
ha-card[data-idle="1"] .sled{fill:#b4bac3;filter:none}
.sled:nth-child(2){animation-delay:.18s!important}.sled:nth-child(3){animation-delay:.36s!important}.sled:nth-child(4){animation-delay:.54s!important}
.wav{fill:none;stroke:rgb(var(--on));stroke-width:2.400;stroke-linecap:round;opacity:0}
ha-card[data-tvon="1"][data-st="playing"] .wav{animation:sp-wav 1.8s ease-out infinite}
.wav.w2{animation-delay:.35s!important}
@keyframes sp-led{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes sp-wav{0%{opacity:0}30%{opacity:.75}100%{opacity:0}}
@keyframes tv-eq{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1)}}
@keyframes tv-bw{0%,100%{transform:scaleY(.5)}50%{transform:scaleY(1.5)}}
@keyframes tv-hue{to{filter:hue-rotate(360deg)}}
@keyframes tv-glow{0%,100%{opacity:.22}50%{opacity:.38}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:19px}.dot{display:none}.pill{padding:5px 8px}.src{font-size:11.5px;padding:0 7px}.asrcs{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){.eq rect,.scr,.glow,.bw rect,.sled,.wav{animation:none!important}}
`;

  const PAD_APPLE = [['menu', 'mdi:arrow-u-left-top', 'Terug'], ['up', 'mdi:chevron-up', ''], ['home', 'mdi:television', 'Home'], ['left', 'mdi:chevron-left', ''], ['select', '', 'OK'], ['right', 'mdi:chevron-right', ''], ['skip_backward', 'mdi:rewind-10', ''], ['down', 'mdi:chevron-down', ''], ['skip_forward', 'mdi:fast-forward-10', '']];
  const PAD = [['Return', 'mdi:arrow-u-left-top', 'Terug'], ['Up', 'mdi:chevron-up', ''], ['Home', 'mdi:home-outline', 'Home'], ['Left', 'mdi:chevron-left', ''], ['Confirm', '', 'OK'], ['Right', 'mdi:chevron-right', ''], ['Options', 'mdi:dots-horizontal', 'Opties'], ['Down', 'mdi:chevron-down', ''], ['Netflix', 'mdi:netflix', 'Netflix']];

  class RoomTvCard extends HTMLElement {
    static getStubConfig() { return { name: 'Tv', entity: '' }; }

    setConfig(config) {
      if (!config || !config.entity) throw new Error('Geef de mediaspeler op (entity)');
      this._config = { max_sources: 6, ...config };
      this._built = false;
      this._key = '';
      this._pad = !!config.remote_open;
      this._tvErr = false;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    getCardSize() { return 6; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) { return this._hass.callService(domain, service, data); }

    // opdracht naar de tv zonder foutmelding van Home Assistant; lukt het niet, dan meldt de tegel dat zelf
    _tvCall(service, data) {
      let p;
      try { p = this._hass.callService('media_player', service, data, undefined, false); } catch (err) { p = Promise.reject(err); }
      return Promise.resolve(p).then(() => { if (this._tvErr) { this._tvErr = false; this._key = ''; this._update(); } }, () => { if (!this._tvErr) { this._tvErr = true; this._key = ''; this._update(); } });
    }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _sources(o) {
      const c = this._config, list = (o && o.attributes.source_list) || [];
      if (Array.isArray(c.sources) && c.sources.length) return c.sources.map((s) => (typeof s === 'string' ? { source: s } : s)).map((s) => ({ source: s.source, name: s.name || s.source, icon: s.icon || srcIcon(s.name || s.source) }));
      return list.slice(0, c.max_sources).map((s) => ({ source: s, name: s, icon: c.kind === 'speaker' ? 'mdi:radio' : srcIcon(s) }));
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const pad = (c.remote_keys || (c.remote_type === 'appletv' ? PAD_APPLE : PAD)).map(([cmd, icon, label]) => `<button class="rb${cmd === 'Confirm' || cmd === 'select' ? ' ok' : ''}" type="button" data-c="${esc(cmd)}"${label ? '' : ` aria-label="${esc(cmd)}"`}>${icon ? `<ha-icon icon="${icon}"></ha-icon>` : ''}${label ? esc(label) : ''}</button>`).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-kind="${c.kind === 'speaker' ? 'speaker' : 'tv'}" data-on="0" data-tvon="0" data-st="off" data-pic="0" data-mute="0" data-box="0" data-src="0" data-tv="0" data-bar="0" data-snd="0">
  <div class="top">
    <div class="art">${c.kind === 'speaker' ? (c.model === 'sonos' ? sonosArt(c.color === 'black') : ART_SPK) : ART}<div class="cover"></div></div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  <div class="ctl">
    <button class="cb pw" type="button" data-k="power"><ha-icon icon="mdi:power"></ha-icon><span class="pwl"></span></button>
    <button class="cb" type="button" data-k="prev" aria-label="Vorige"><ha-icon icon="mdi:skip-previous"></ha-icon></button>
    <button class="cb" type="button" data-k="play" aria-label="Afspelen of pauzeren"><ha-icon class="ppi" icon="mdi:play-pause"></ha-icon></button>
    <button class="cb" type="button" data-k="next" aria-label="Volgende"><ha-icon icon="mdi:skip-next"></ha-icon></button>
    <button class="cb hid" type="button" data-k="stop" aria-label="Stop"><ha-icon icon="mdi:stop"></ha-icon></button>
  </div>
  <div class="body">
    <div class="sr">
      <div class="sl" role="slider" tabindex="0" aria-label="Volume"><span class="fill"></span><ha-icon class="vi" icon="mdi:volume-high"></ha-icon><span class="slk">Volume</span><span class="slv"></span></div>
      <button class="mt" type="button" aria-label="Geluid uit"><ha-icon icon="mdi:volume-off"></ha-icon></button>
    </div>
    <div class="vr">
      <button class="cb vb" type="button" data-v="down" aria-label="Zachter"><ha-icon icon="mdi:volume-minus"></ha-icon>Zachter</button>
      <button class="cb vb" type="button" data-v="up" aria-label="Harder"><ha-icon icon="mdi:volume-plus"></ha-icon>Harder</button>
    </div>
    <div class="note"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span></span></div>
    <div class="lbl solo sl2">${esc(c.sources_label || (c.tv ? 'Apps' : c.kind === 'speaker' ? 'Radio' : 'Bronnen'))}</div>
    <div class="srcs"></div>
    ${c.audio ? '<div class="lbl solo al2"></div><div class="srcs asrcs"></div>' : ''}
    ${c.remote ? `<div class="lblrow rrow"><span class="lbl">Afstandsbediening</span><button class="tg" type="button"><span class="tgl"></span><ha-icon icon="mdi:chevron-down"></ha-icon></button></div><div class="pad">${pad}</div>` : ''}
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), pwl: $('.pwl'), ppi: $('.ppi'), sl: $('.sl'), fill: $('.fill'), slv: $('.slv'), vi: $('.vi'), mt: $('.mt'), srcs: $('.srcs'), asrcs: $('.asrcs'), al2: $('.al2'), sl2: $('.sl2'), tg: $('.tg'), tgl: $('.tgl'), pad: $('.pad'), pic: $('.pic'), note: $('.note span'), cover: $('.cover'), prev: $('.cb[data-k="prev"]'), next: $('.cb[data-k="next"]'), stop: $('.cb[data-k="stop"]') };
      const flash = (b) => { b.classList.add('fl'); setTimeout(() => b.classList.remove('fl'), 350); };
      const id = c.entity, vid = c.audio || c.tv || c.entity;
      const vol = (service, data) => (c.audio ? this._svc('media_player', service, data) : c.tv ? this._tvCall(service, data) : this._svc('media_player', service, data));
      const quiet = (domain, service, data) => { try { Promise.resolve(this._hass.callService(domain, service, data, undefined, false)).catch(() => {}); } catch (err) { /* stil */ } };
      const wake = () => { this._svc('media_player', 'turn_on', { entity_id: id }); if (c.tv) this._tvCall('turn_on', { entity_id: c.tv }); if (c.audio) quiet('media_player', 'select_source', { entity_id: c.audio, source: c.audio_tv_source || 'TV' }); };
      $$('.ctl .cb').forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.k, on = this._el.card.dataset.tvon === '1';
        if (k === 'power') { if (on) { this._svc('media_player', 'turn_off', { entity_id: id }); if (c.tv) this._tvCall('turn_off', { entity_id: c.tv }); } else wake(); }
        else this._svc('media_player', k === 'prev' ? 'media_previous_track' : k === 'next' ? 'media_next_track' : k === 'stop' ? 'media_stop' : 'media_play_pause', { entity_id: this._music ? c.audio : id });
        flash(b);
      }));
      this._el.mt.addEventListener('click', () => { const o = this._hass.states[vid]; vol('volume_mute', { entity_id: vid, is_volume_muted: !(o && o.attributes.is_volume_muted) }); });
      $$('.vb').forEach((b) => b.addEventListener('click', () => { if (c.remote && c.remote_type === 'appletv') this._svc('remote', 'send_command', { entity_id: c.remote, command: b.dataset.v === 'up' ? 'volume_up' : 'volume_down' }); else vol(b.dataset.v === 'up' ? 'volume_up' : 'volume_down', { entity_id: vid }); flash(b); }));
      this._el.srcs.addEventListener('click', (ev) => {
        const b = ev.target.closest('.src');
        if (!b) return;
        const go = () => this._svc('media_player', 'select_source', { entity_id: id, source: b.dataset.s });
        if (this._el.card.dataset.src === '1') go(); else { wake(); setTimeout(go, 3000); }
        flash(b);
      });
      if (this._el.asrcs) this._el.asrcs.addEventListener('click', (ev) => { const b = ev.target.closest('.src'); if (!b) return; this._svc('media_player', 'select_source', { entity_id: c.audio, source: b.dataset.s }); flash(b); });
      if (this._el.tg) this._el.tg.addEventListener('click', () => { this._pad = !this._pad; this._key = ''; this._update(); });
      if (this._el.pad) this._el.pad.addEventListener('click', (ev) => { const b = ev.target.closest('.rb'); if (!b) return; this._svc('remote', 'send_command', { entity_id: c.remote, command: b.dataset.c }); flash(b); });
      $('.art').addEventListener('click', () => this._info(id));
      $('.info').addEventListener('click', () => this._info(id));
      this._bindSlider(this._el.sl, vid, vol);
      this._built = true;
    }

    _bindSlider(el, id, vol) {
      let sx = 0, sy = 0, start = 0, drag = false, active = false, lastSent = 0, lastPct = -1, pendT = null;
      const send = (force) => { if (!force && this._dragPct === lastPct) return; lastSent = Date.now(); lastPct = this._dragPct; vol('volume_set', { entity_id: id, volume_level: this._dragPct / 100 }); };
      const live = () => { const wait = 200 - (Date.now() - lastSent); if (wait <= 0) send(); else if (!pendT) pendT = setTimeout(() => { pendT = null; send(); }, wait); };
      const begin = (x, y) => { active = true; drag = false; sx = x; sy = y; const o = this._hass.states[id]; start = o && o.attributes.volume_level != null ? Math.round(o.attributes.volume_level * 100) : 0; };
      const move = (x, y) => {
        if (!active) return false;
        const dx = x - sx, dy = y - sy;
        if (!drag) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { active = false; return false; }
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return false;
          drag = true; el.classList.add('drag');
        }
        this._dragPct = clamp(Math.round(start + (dx / el.clientWidth) * 100), 0, 100);
        this._paintVol();
        live();
        return true;
      };
      const stop = (cancelled) => {
        if (!active) return;
        const was = drag;
        active = false; drag = false; el.classList.remove('drag');
        if (was && !cancelled) { clearTimeout(pendT); pendT = null; send(true); lastPct = -1; this._holdVol = { until: Date.now() + 2000, pct: this._dragPct }; setTimeout(() => { this._key = ''; this._update(); }, 2100); }
        this._dragPct = null;
        this._paintVol();
      };
      el.addEventListener('pointerdown', (ev) => { if (ev.pointerType === 'touch' || ev.button > 0) return; begin(ev.clientX, ev.clientY); if (el.setPointerCapture) { try { el.setPointerCapture(ev.pointerId); } catch (e) { /* niet ondersteund */ } } });
      el.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'touch') move(ev.clientX, ev.clientY); });
      el.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'touch') stop(false); });
      el.addEventListener('pointercancel', (ev) => { if (ev.pointerType !== 'touch') stop(true); });
      el.addEventListener('touchstart', (ev) => { if (ev.touches.length !== 1) { stop(true); return; } begin(ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: true });
      el.addEventListener('touchmove', (ev) => { const t = ev.touches[0]; if (t && move(t.clientX, t.clientY)) { if (ev.cancelable) ev.preventDefault(); ev.stopPropagation(); } }, { passive: false });
      el.addEventListener('touchend', (ev) => { if (active && drag && ev.cancelable) ev.preventDefault(); stop(false); });
      el.addEventListener('touchcancel', () => stop(true));
      el.addEventListener('keydown', (ev) => { if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return; ev.preventDefault(); vol(ev.key === 'ArrowRight' ? 'volume_up' : 'volume_down', { entity_id: id }); });
    }

    _paintVol() {
      const e = this._el, o = this._hass.states[this._config.audio || this._config.tv || this._config.entity], a = (o && o.attributes) || {};
      const hold = this._holdVol && Date.now() < this._holdVol.until ? this._holdVol.pct : null;
      const v = this._dragPct != null ? this._dragPct : hold != null ? hold : a.volume_level != null ? Math.round(a.volume_level * 100) : null;
      const muted = !!a.is_volume_muted;
      e.fill.style.width = (v == null ? 0 : v) + '%';
      e.fill.style.opacity = v ? (muted ? 0.4 : 1) : 0;
      e.slv.textContent = v == null ? '–' : muted ? `${v}% · gedempt` : `${v}%`;
      const icon = muted || v === 0 ? 'mdi:volume-mute' : v != null && v < 35 ? 'mdi:volume-medium' : 'mdi:volume-high';
      if (e.vi.getAttribute('icon') !== icon) { e.vi.setAttribute('icon', icon); e.vi.icon = icon; }
      e.mt.classList.toggle('on', muted);
      e.card.dataset.mute = muted ? '1' : '0';
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const o = h.states[c.entity], a = (o && o.attributes) || {};
      const t = c.tv ? h.states[c.tv] : null, ta = (t && t.attributes) || {};
      const au = c.audio ? h.states[c.audio] : null, aa = (au && au.attributes) || {}, va = c.audio ? aa : c.tv ? ta : a;
      const isOn = (x) => !!x && !['off', 'standby', 'unavailable', 'unknown'].includes(x.state);
      const key = [o ? o.state : '-', a.supported_features, a.media_album_name, t ? t.state : '-', ta.volume_level, ta.is_volume_muted, a.media_artist, a.media_series_title, a.volume_level, a.is_volume_muted, a.source, a.media_title, a.media_channel, a.app_name, a.entity_picture, (a.source_list || []).length, this._pad, this._tvErr, au ? au.state : '-', aa.volume_level, aa.is_volume_muted, aa.media_title, aa.media_artist, aa.media_channel, aa.source, aa.media_content_id, (aa.source_list || []).length].join('|');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const st = o ? o.state : 'unavailable', srcOn = isOn(o), tvOn = c.tv ? isOn(t) : srcOn, tvAny = srcOn || tvOn;
      // muziek op de soundbar of Sonos (radio, Spotify) telt als muziek, ook als de Apple TV nog op 'idle' staat; alleen geluid via de tv-ingang hoort bij de tv
      const tvIn = aa.source === (c.audio_tv_source || 'TV') || /htastream|spdif/.test(String(aa.media_content_id || ''));
      const music = !!au && ['playing', 'paused', 'buffering'].includes(au.state) && (!tvIn || !tvAny), on = tvAny || music;
      this._music = music;
      const cst = music ? au.state : st, ca = music ? aa : a;
      const mode = cst === 'playing' || cst === 'buffering' ? 'playing' : cst === 'paused' ? 'paused' : 'idle';
      e.card.dataset.on = on ? '1' : '0';
      e.card.dataset.tvon = tvAny ? '1' : '0';
      e.card.dataset.bar = c.audio ? '1' : '0';
      e.card.dataset.snd = au && au.state === 'playing' ? '1' : '0';
      e.card.dataset.box = c.tv ? '1' : '0';
      e.card.dataset.src = srcOn ? '1' : '0';
      e.card.dataset.tv = tvOn ? '1' : '0';
      e.card.dataset.st = on ? mode : 'off';
      const pic = tvAny && a.entity_picture ? (h.hassUrl ? h.hassUrl(a.entity_picture) : a.entity_picture) : '';
      e.card.dataset.pic = pic ? '1' : '0';
      if (pic && e.pic && e.pic.getAttribute('href') !== pic) e.pic.setAttribute('href', pic);
      const spk = c.kind === 'speaker', feat = a.supported_features || 0;
      // een speaker zonder aan/uit (Sonos) staat altijd klaar: zonder muziek is de tegel rustig, de bediening blijft bruikbaar
      const noPw = spk && (c.model === 'sonos' || !(feat & 384)), quiet = noPw && srcOn && mode === 'idle';
      e.card.dataset.nopw = noPw ? '1' : '0';
      e.card.dataset.idle = quiet ? '1' : '0';
      if (spk) { e.cover.style.backgroundImage = pic ? `url("${pic}")` : ''; e.prev.classList.toggle('hid', !(feat & 16)); e.next.classList.toggle('hid', !(feat & 32)); e.stop.classList.toggle('hid', !(feat & 4096) || !!(feat & 48)); }
      e.name.textContent = c.name || a.friendly_name || (c.kind === 'speaker' ? 'Speaker' : 'Tv');
      e.pill.textContent = st === 'unavailable' && !on ? 'Niet bereikbaar' : !on ? 'Uit' : music ? (mode === 'playing' ? 'Muziek' : 'Gepauzeerd') : mode === 'playing' ? 'Speelt' : mode === 'paused' ? 'Gepauzeerd' : quiet ? 'Stil' : 'Aan';
      const srcs = this._sources(o), cur = srcs.find((s) => s.source === a.source);
      const title = music ? (aa.media_title || aa.media_channel || aa.source || 'Muziek') : spk ? a.media_title || a.media_channel || (mode !== 'idle' ? a.app_name : '') || '' : a.media_title || a.media_channel || a.app_name || (cur ? cur.name : a.source) || '';
      const selApp = a.source || a.app_name;
      e.big.textContent = !on ? (st === 'unavailable' ? 'Niet bereikbaar' : c.audio ? 'Alles staat uit' : spk ? 'Speaker staat uit' : 'Tv staat uit') : title || (spk ? 'Klaar om af te spelen' : 'Tv staat aan');
      const srcName = a.app_name || (cur ? cur.name : a.source);
      const mism = c.tv && tvAny && srcOn !== tvOn && !ta.assumed_state && !this._tvErr ? (tvOn ? 'Apple TV slaapt' : 'tv staat uit') : '';
      const volTxt = va.volume_level != null ? `volume ${Math.round(va.volume_level * 100)}%` : '';
      e.sub.textContent = !on ? (c.audio ? 'Kies een app of een zender' : spk ? (st === 'unavailable' ? 'Controleer stroom en wifi' : 'Cast muziek of zeg "Hey Google"') : 'Tik op Aan om te kijken') : spk ? [a.media_artist || a.media_album_name || '', a.media_channel && a.media_channel !== title ? a.media_channel : a.app_name && a.app_name !== title && title ? a.app_name : ''].filter(Boolean).join(' · ') || (mode === 'idle' ? (srcs.length ? 'Kies een zender' : 'Cast muziek om te beginnen') : '') : music ? [aa.media_artist || '', aa.media_channel && aa.media_channel !== title ? aa.media_channel : ''].filter(Boolean).join(' · ') : [srcName && srcName !== title ? srcName : '', a.media_series_title || a.media_artist || '', mism, !mism && va.volume_level != null ? `volume ${Math.round(va.volume_level * 100)}%` : ''].filter(Boolean).join(' · ');
      e.pwl.textContent = c.audio ? (tvAny ? 'Tv uit' : 'Tv aan') : tvAny ? 'Uit' : 'Aan';
      const ppi = mode === 'playing' ? 'mdi:pause' : 'mdi:play';
      if (e.ppi.getAttribute('icon') !== ppi) { e.ppi.setAttribute('icon', ppi); e.ppi.icon = ppi; }
      this._paintVol();
      e.card.dataset.vol = va.volume_level == null ? '0' : '1';
      e.card.dataset.tverr = this._tvErr ? '1' : '0';
      e.note.textContent = 'De tv reageert niet op Home Assistant. De Apple TV wordt wel bediend.';
      const isSel = (s) => (spk ? mode !== 'idle' && (a.source === s.source || a.media_channel === s.source) : tvAny && s.source === selApp);
      e.srcs.toggleAttribute('data-two', spk && (srcs.length === 2 || srcs.length === 4));
      e.srcs.innerHTML = srcs.map((s) => `<button class="src${isSel(s) ? ' sel' : ''}" type="button" data-s="${esc(s.source)}"><ha-icon icon="${esc(s.icon)}"></ha-icon><span>${esc(s.name)}</span></button>`).join('');
      e.sl2.style.display = srcs.length ? '' : 'none';
      e.srcs.style.display = srcs.length ? '' : 'none';
      if (e.asrcs) {
        const tvSrc = c.audio_tv_source || 'TV';
        const list = (Array.isArray(c.audio_sources) && c.audio_sources.length ? c.audio_sources : (aa.source_list || []).filter((x) => x !== tvSrc)).slice(0, c.max_audio_sources || 6);
        const playing = au && ['playing', 'buffering'].includes(au.state);
        e.al2.textContent = c.audio_label || 'Radio';
        e.asrcs.innerHTML = list.map((x) => `<button class="src${playing && (aa.source === x || aa.media_channel === x) ? ' sel' : ''}" type="button" data-s="${esc(x)}"><ha-icon icon="mdi:radio"></ha-icon><span>${esc(x)}</span></button>`).join('');
        e.al2.style.display = list.length ? '' : 'none';
        e.asrcs.style.display = list.length ? '' : 'none';
        e.asrcs.toggleAttribute('data-two', list.length === 2 || list.length === 4);
      }
      if (e.tg) { e.tg.classList.toggle('on', this._pad); e.tgl.textContent = this._pad ? 'Verberg' : 'Toon'; e.pad.classList.toggle('on', this._pad); }
    }
  }

  if (!customElements.get('room-tv-card')) {
    customElements.define('room-tv-card', RoomTvCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'room-tv-card', name: 'Tv-tegel', description: 'Televisie met aan/uit, afspelen, volume, bronnen en een uitklapbare afstandsbediening.' });
  }
})();

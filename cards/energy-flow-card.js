/* Energie-tegel: zon, net, huis, batterijen en auto in een doorsnede met bewegende stroom. v1.1.3 */
(() => {
  const setH = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; } };
  const SUN = '245,166,35', BAT = '46,184,114', GRID = '99,125,255';
  const nl = (v, d) => v.toFixed(d).replace('.', ',');
  const fW = (p) => { const a = Math.abs(p); return a >= 9950 ? nl(a / 1000, 1) + ' kW' : a >= 1000 ? nl(a / 1000, 2) + ' kW' : Math.round(a) + ' W'; };
  const fE = (e) => (e == null ? '–' : nl(e, e >= 100 ? 0 : 1) + ' kWh');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  const CAR = 'M222.7 25.3L221.9 24.1L208.6 11.6L208.9 11L211.1 10.6L211.3 10.4L211.2 9.8L209.2 8.9L202.5 6.9L195.2 5.4L179.6 3L164.4 1.4L163.5 1.1L162.8 1.3L161.6 0.8L160.7 1.2L160.2 0.8L141.8 0L121.8 0.6L107 2.2L106.2 2.7L105.5 2.5L97.4 4.9L90.8 7.8L85.2 10.8L71.1 19.5L70.8 20.3L70 20.8L69.4 20.8L61.8 26.5L54.9 26L50.5 26.1L38.1 27.7L22.8 30.6L15.5 33.1L11 35L4.8 38.4L1.2 41.2L0.2 44.9L0.2 48L1.2 51.5L0.2 53.7L0.1 56.5L0.5 57L2.6 57.9L0 63.5L0.3 63.9L0.2 64.5L0.8 65.2L1.3 68.6L0.7 69.2L0.7 69.8L2.3 70.9L5.1 71.7L8.3 72.2L9.1 72L10.7 72.5L11.6 72.1L12.2 72.5L12.9 72.2L19.9 72.8L20.5 73.2L20.5 75.6L20.8 76.3L21.4 76.5L24 76.3L24.5 75.5L24.5 73.6L25.2 73.3L27.8 76.9L31.5 80.2L35.3 82.2L40.5 83.4L44.1 83.4L46.7 83L49.5 82.2L52.3 80.7L54.2 79.3L56.8 76.8L59.2 73.5L59.9 71.8L61 71.2L63.2 71.3L64 72.8L66.1 72.8L66.5 73L67.2 72.7L67.8 72.9L68.2 72.7L105.2 72.5L121.9 72.7L122.5 72.4L123.2 72.7L123.6 72.4L124.2 72.6L160.2 72.4L160.7 72.8L160.8 73.9L161.2 74.2L161.6 73.9L161.7 72.3L162 72L164.6 72.1L165.6 72.6L167.6 76L170.1 78.7L172.1 80.2L174.8 81.8L178.3 83L180.8 83.5L187.6 83.2L188.6 82.5L189.7 82.4L192.2 81.2L195.8 78.6L198.6 75.4L201.5 69.8L204.7 69.3L205.2 69.7L205.3 70.4L206.2 70.9L214.8 70.3L215.2 69.6L213.7 68.4L214.1 67.7L217 66.3L221.7 65.3L222.7 64.8L222.2 63.5L222.4 62.1L224.1 61.2L224.8 59.2L222.9 51.4L223.8 50.8L224.9 48.9L223 42.8L223 41.5L223.5 39.6Z';
  const SCENE = `
<svg viewBox="0 0 320 196" aria-hidden="true">
  <defs>
    <linearGradient id="en-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(96,165,250)" stop-opacity=".30"/><stop offset="1" stop-color="rgb(96,165,250)" stop-opacity=".05"/></linearGradient>
    <linearGradient id="en-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(99,102,241)" stop-opacity=".28"/><stop offset="1" stop-color="rgb(251,146,60)" stop-opacity=".30"/></linearGradient>
    <linearGradient id="en-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(30,27,75)" stop-opacity=".62"/><stop offset="1" stop-color="rgb(49,46,129)" stop-opacity=".22"/></linearGradient>
    <linearGradient id="en-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <linearGradient id="en-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b78"/><stop offset="1" stop-color="#aab6c0"/></linearGradient>
    <clipPath id="en-body"><path d="${CAR}"/></clipPath>
  </defs>
  <rect class="sky" x="0" y="0" width="320" height="128"/>
  <g class="stars"><circle cx="24" cy="22" r="1.1"/><circle cx="70" cy="38" r=".9"/><circle cx="176" cy="18" r="1.1"/><circle cx="214" cy="42" r=".9"/><circle cx="298" cy="54" r="1"/><circle cx="52" cy="14" r=".8"/><circle cx="238" cy="14" r=".8"/>
    <path class="moon" d="M268 20a10 10 0 1 0 10 13.500a8 8 0 0 1-10-13.500z"/></g>
  <g class="sun"><circle class="sglow" r="19"/><g class="rays"><path d="M0-15V-19M0 15V19M-15 0H-19M15 0H19M-10.600-10.600L-13.400-13.400M10.600 10.600L13.400 13.400M-10.600 10.600L-13.400 13.400M10.600-10.600L13.400-13.400"/></g><circle class="score" r="10.500"/></g>
  <rect class="soil" x="0" y="128" width="320" height="68"/>
  <!-- net -->
  <g class="pylon">
    <path d="M17 80Q7 87 0 83M47 80Q56 90 62 96M20 94Q9 100 0 97"/>
    <path d="M22 128L29 70M42 128L35 70M29 70L32 60L35 70M16 79H48M19 93H45M23.500 116L39 100M40.500 116L25 100M26 100L37 86M38 100L27 86M28 86L35 74M36 86L29 74"/>
    <circle cx="17" cy="81.500" r="1.800"/><circle cx="47" cy="81.500" r="1.800"/><circle cx="20" cy="95.500" r="1.800"/><circle cx="44" cy="95.500" r="1.800"/>
  </g>
  <!-- boom -->
  <path d="M63 128V112" stroke="#8a6b4a" stroke-width="2.600" stroke-linecap="round"/>
  <g class="tree"><circle cx="63" cy="104" r="9.500"/><circle cx="57" cy="109" r="6.500"/><circle cx="69" cy="109" r="6.500"/></g>
  <!-- huis -->
  <g class="house">
    <rect class="chim" x="141" y="62" width="8" height="16" rx="1"/>
    <rect class="wall" x="86" y="88" width="72" height="40"/>
    <path class="roof" d="M122 56L76 91.500H168z"/>
    <rect class="win" x="93" y="99" width="14" height="12" rx="1.500"/><rect class="win" x="137" y="99" width="14" height="12" rx="1.500"/>
    <rect class="door" x="115.500" y="106" width="13" height="22" rx="1.500"/>
    <path class="pglow pg0" d="M82.600 83.300L116.100 57.400"/><path class="pglow pg1" d="M161.400 83.300L127.900 57.400"/>
    <path class="pan" d="M82.600 83.300L116.100 57.400M161.400 83.300L127.900 57.400"/>
    <text class="sl s0" x="72" y="85" text-anchor="middle"></text><text class="sl s1" x="172" y="85" text-anchor="middle"></text>
  </g>
  <text class="spt" x="122" y="84" text-anchor="middle"></text>
  <!-- batterijen -->
  <g class="pack">
    <rect class="pcap" x="199" y="68.500" width="14" height="5" rx="1.500"/>
    <rect class="pbody" x="188" y="72" width="36" height="56" rx="5"/>
    <g class="slots"></g>
  </g>
  <!-- laadpaal en auto -->
  <g class="wb"><path d="M307 128V108" /><rect x="302" y="96" width="10" height="13.500" rx="2.500"/><circle class="led" cx="307" cy="101" r="1.700"/></g>
  <g class="car" transform="translate(228 102.030) scale(.311)">
    <path class="cbody" d="${CAR}"/>
    <path d="${CAR}" fill="url(#en-shade)"/>
    <g clip-path="url(#en-body)">
      <g fill="#1b1e23"><path d="M62.2 61.6L163 61L163 75.2L62.2 75.2Z"/><path d="M-0.8 51.8L14.8 51.5L15.8 56.1L4.4 56.7L5.3 63.6L22.2 64.7L22.2 75.2L-2.4 75.2Z"/><path d="M202.5 54.4L205 58.1L213.8 57.2L222.5 52.1L226.8 55.2L226.8 75.2L202.5 75.2Z"/><rect x="20.7" y="63.2" width="3.4" height="13.8" rx="0.5"/><circle cx="42.3" cy="64" r="22.5" fill="#0b0d10"/><circle cx="182.9" cy="64.2" r="22.5" fill="#0b0d10"/></g>
      <path d="M63.2 25.5L66.8 26.5L93 26.5L126.8 25.2L135.3 24.7L165.3 23.5L178.8 20.8L181.5 16.7L182.1 12.4L201.5 12.4L208.7 11L211.5 9.6L211.5 -3.3L60.7 -3.3Z" fill="#14171c"/>
      <path d="M200.4 12.4L211 9.6L220.7 22.5L208.7 23Z" fill="#14171c"/>
    </g>
    <path d="M72.7 21L96.1 7.8L97.9 8.5L75 22.1Z" fill="url(#en-glass)" opacity=".8"/>
    <path d="M89 25L97.3 16.7L106.8 10.5L113.3 8.5L127.2 7.5L123.5 25Z" fill="url(#en-glass)"/><path d="M137.9 7.5L163.8 8.4L164.4 22.4L135.8 23.6Z" fill="url(#en-glass)"/><path d="M166.5 9L173.8 9.2L178.4 11.8L180.1 15.2L179.2 17.2L166.2 20.8Z" fill="url(#en-glass)"/>
    <path d="M208.8 11.6L210.7 10.7L219.5 21.9L217.6 22.4Z" fill="url(#en-glass)" opacity=".7"/>
    <path class="tail" d="M203.2 13.8L205.5 13.3L213.2 21.3L211 22.2Z" stroke="none"/>
    <rect x="207.5" y="25" width="11.1" height="12.9" rx="1.8" fill="#14171c"/>
    <g class="tail"><rect x="210.5" y="26.1" width="7.1" height="11.1" rx="1.2"/></g><rect x="213.6" y="28.5" width="4.3" height="6.2" rx="0.8" fill="#14171c"/>
    <path d="M82.2 21.6L86.5 19.5L91.2 21.6L91.8 26.2L89.3 28.4L88.8 31.5L84.1 31.5L83.8 28.1L82.1 25.9Z" fill="#14171c"/>
    <path d="M3.5 42.8L6.2 39.8L11.8 37.9L26.2 36.2L24.7 39.3L17.6 42.7L14.2 44.8L4.1 44.8Z" fill="#3a424b"/>
    <g transform="translate(42.3 64)"><g><circle r="19.2" fill="#17191d"/><circle r="18.1" fill="none" stroke="#2a2e35" stroke-width=".8"/><circle r="14.200" fill="#dfe3e7"/><path transform="rotate(0)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(72)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(144)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(216)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(288)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><circle r="3.500" fill="#17191d"/><circle r="1.400" fill="#9aa3a8"/></g></g><g transform="translate(182.9 64.2)"><g><circle r="19.2" fill="#17191d"/><circle r="18.1" fill="none" stroke="#2a2e35" stroke-width=".8"/><circle r="14.200" fill="#dfe3e7"/><path transform="rotate(0)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(72)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(144)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(216)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(288)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><circle r="3.500" fill="#17191d"/><circle r="1.400" fill="#9aa3a8"/></g></g>
  </g>
  <path class="cable" d="M302 105C298 116 291 117 287 112.800"/>
  <path class="cflow" d="M302 105C298 116 291 117 287 112.800"/>
  <path class="ground" d="M0 128H320"/>
  <!-- kabels -->
  <path class="bus" d="M32 128V143H307V128M122 143V128M206 143V128"/>
  <path class="fl f0" d="M32 128V143"/><path class="fl f1" d="M32 143H122"/><path class="fl f2" d="M122 128V143"/><path class="fl f3" d="M122 143H206"/>
  <path class="fl f4" d="M206 128V143"/><path class="fl f5" d="M206 143H307"/><path class="fl f6" d="M307 143V128"/>
  <g class="nodes">
    <g class="nd n0"><text class="nn" x="32" y="160">NET</text><text class="nv" x="32" y="175"></text><text class="ns" x="32" y="187"></text></g>
    <g class="nd n1"><text class="nn" x="122" y="160">HUIS</text><text class="nv" x="122" y="175"></text><text class="ns" x="122" y="187"></text></g>
    <g class="nd n2"><text class="nn" x="206" y="160">BATTERIJ</text><text class="nv" x="206" y="175"></text><text class="ns" x="206" y="187"></text></g>
    <g class="nd n3"><text class="nn" x="275" y="160">AUTO</text><text class="nv" x="275" y="175"></text><text class="ns" x="275" y="187"></text></g>
  </g>
  <rect class="hit" data-k="grid" x="0" y="56" width="70" height="140"/><rect class="hit" data-k="solar" x="76" y="28" width="92" height="60"/><rect class="hit" data-k="house" x="76" y="88" width="92" height="108"/>
  <rect class="hit" data-k="bat" x="172" y="60" width="62" height="136"/><rect class="hit" data-k="car" x="230" y="80" width="90" height="116"/>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;padding:12px 14px 14px;overflow:hidden;position:relative;
  --sc:${SUN};--sun:${SUN};--bat:${BAT};--grid:${GRID};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent);--car:#8293a1}
ha-card[data-mode="bat"]{--sc:${BAT}}
ha-card[data-mode="grid"]{--sc:${GRID}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(140deg,rgba(var(--sc),.16),transparent 55%);transition:background .6s}
.wrap{position:relative;display:flex;flex-direction:column;gap:10px}
.left,.right{display:flex;flex-direction:column;gap:10px;min-width:0}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{display:flex;flex-direction:column;gap:2px;margin-top:-4px}
.big{font-size:21px;height:26px;line-height:26px;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scene{border-radius:14px;overflow:hidden;position:relative}
.scene svg{display:block;width:100%;height:auto;aspect-ratio:320/196}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.lblrow{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 2px -4px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbl.solo{margin:2px 2px -4px}
.lblv{font-size:12px;font-weight:600;color:var(--primary-text-color);white-space:nowrap}
.lblv span{font-weight:500;color:var(--secondary-text-color)}
.mods{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:6px}
.bm{border-radius:12px;background:var(--chip);padding:7px 8px 8px;display:flex;flex-direction:column;gap:4px;min-width:0;transition:transform .1s,background .3s;--mc:var(--bat)}
.bm[data-s="chg"]{background:rgba(var(--bat),.16)}
.bm[data-s="dis"]{background:rgba(var(--sun),.16);--mc:var(--sun)}
.bm:active,.strat:active,.st:active{transform:scale(.97)}
.bmh{display:flex;align-items:center;justify-content:space-between;font-size:10.5px;font-weight:600;color:var(--secondary-text-color);line-height:1;height:14px}
.bmh ha-icon{--mdc-icon-size:14px;display:flex;width:14px;height:14px;flex:0 0 14px;color:rgb(var(--mc))}
.bm[data-s="idle"] .bmh ha-icon{color:var(--secondary-text-color);opacity:.6}
.bmv{font-size:17px;font-weight:600;line-height:1.1;min-height:1.1em;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.bmb{height:5px;border-radius:3px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden}
.bmb i{display:block;height:100%;border-radius:3px;background:rgb(var(--lc,var(--bat)));transition:width .6s}
.bmp{font-size:11px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;line-height:1.1;min-height:1.1em;overflow:hidden;text-overflow:ellipsis}
.bm[data-s="chg"] .bmp,.bm[data-s="dis"] .bmp{color:rgb(var(--mc));font-weight:600;filter:brightness(.82)}
.bmp i{display:none;font-style:normal}
.bme{display:none;font-size:11px;color:var(--secondary-text-color);line-height:1.1}
.strat{min-height:40px;border-radius:14px;background:var(--chip);display:flex;align-items:center;gap:8px;padding:5px 8px 5px 6px;min-width:0;transition:transform .1s}
.si{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:rgba(var(--bat),.2);color:rgb(var(--bat));display:flex;align-items:center;justify-content:center}
.si ha-icon{--mdc-icon-size:16px;display:flex;width:16px;height:16px}
.sx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.sk{font-size:10.5px;font-weight:600;color:var(--secondary-text-color)}
.sv2{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.se{flex:0 0 auto;font-size:12px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap}
.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.st{min-height:46px;border-radius:12px;background:var(--chip);display:flex;align-items:center;gap:8px;padding:5px 8px 5px 6px;min-width:0;transition:transform .1s;--c:var(--sun)}
.sti{flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:rgba(var(--c),.18);color:rgb(var(--c));display:flex;align-items:center;justify-content:center}
.sti ha-icon{--mdc-icon-size:18px;display:flex;width:18px;height:18px}
.stx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.stv{font-size:14px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.sts{font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* scene */
.sky{fill:url(#en-day);transition:fill .8s}
ha-card[data-sky="dusk"] .sky{fill:url(#en-dusk)}
ha-card[data-sky="night"] .sky{fill:url(#en-night)}
.soil{fill:color-mix(in srgb,var(--secondary-text-color) 9%,transparent)}
.ground{stroke:color-mix(in srgb,var(--secondary-text-color) 55%,transparent);stroke-width:1.2;fill:none}
.stars{opacity:0;transition:opacity .8s}
.stars circle{fill:#fff;animation:en-tw 3.2s ease-in-out infinite}
.stars circle:nth-child(2n){animation-delay:-1.4s}
.stars circle:nth-child(3n){animation-delay:-2.3s}
.moon{fill:#eef1f8}
ha-card[data-sky="night"] .stars{opacity:1}
.sun{transition:opacity .8s}
ha-card[data-sky="night"] .sun{opacity:0}
.score{fill:#ffc531}
.sglow{fill:#ffc531;opacity:.22}
.rays{stroke:#ffc531;stroke-width:2;stroke-linecap:round;transform-box:fill-box;transform-origin:center;animation:en-spin 36s linear infinite;opacity:var(--ray,.6)}
.pylon path{fill:none;stroke:color-mix(in srgb,var(--secondary-text-color) 80%,transparent);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.pylon path:first-child{stroke-width:1;opacity:.7}
.pylon circle{fill:rgb(var(--grid));opacity:.35;transition:opacity .4s}
ha-card[data-grid="in"] .pylon circle,ha-card[data-grid="out"] .pylon circle{opacity:1}
.tree circle{fill:rgb(96,168,104)}
ha-card[data-sky="night"] .tree circle{fill:rgb(62,110,82)}
.wall{fill:color-mix(in srgb,var(--card-background-color) 86%,var(--primary-text-color));stroke:color-mix(in srgb,var(--secondary-text-color) 50%,transparent);stroke-width:1}
.roof{fill:color-mix(in srgb,var(--card-background-color) 48%,var(--primary-text-color));stroke:color-mix(in srgb,var(--card-background-color) 48%,var(--primary-text-color));stroke-width:2;stroke-linejoin:round}
.chim{fill:color-mix(in srgb,var(--card-background-color) 55%,var(--primary-text-color))}
.door{fill:color-mix(in srgb,var(--card-background-color) 50%,var(--primary-text-color))}
.win{fill:color-mix(in srgb,rgb(96,165,250) 45%,var(--card-background-color));transition:fill .6s}
ha-card[data-lit="1"] .win{fill:#ffd45e}
.pan{fill:none;stroke:#1d3557;stroke-width:4.6;stroke-dasharray:9.8 1.4}
.pglow{fill:none;stroke:rgb(var(--sun));stroke-width:10;stroke-linecap:round;opacity:var(--g,0);transition:opacity .6s}
.sl{font-size:7.5px;font-weight:700;fill:var(--secondary-text-color)}
.spt{font-size:10.5px;font-weight:700;fill:#fff;letter-spacing:-.01em}
ha-card[data-solar="0"] .spt{opacity:.55}
.pbody{fill:color-mix(in srgb,var(--card-background-color) 80%,var(--primary-text-color));stroke:color-mix(in srgb,var(--secondary-text-color) 55%,transparent);stroke-width:1}
.pcap{fill:color-mix(in srgb,var(--secondary-text-color) 70%,transparent)}
.slot{fill:color-mix(in srgb,var(--card-background-color) 55%,var(--secondary-text-color));opacity:.45}
.sfill{fill:rgb(var(--lc,var(--bat)));transition:width .6s}
.sfill.act{animation:en-pulse 1.4s ease-in-out infinite}
.wb path{stroke:#3a424d;stroke-width:2.4;stroke-linecap:round;fill:none}
.wb rect{fill:#2c333d}
.led{fill:#7b8794}
ha-card[data-car="plug"] .led{fill:#60a5fa}
ha-card[data-car="charge"] .led{fill:#4ade80;animation:en-pulse 1.2s ease-in-out infinite}
.cable,.cflow{fill:none;stroke-linecap:round;display:none}
.cable{stroke:#2c333d;stroke-width:2}
.cflow{stroke:rgb(var(--bat));stroke-width:2;stroke-dasharray:.01 5;animation:en-cf .7s linear infinite}
ha-card[data-car="plug"] .cable,ha-card[data-car="charge"] .cable,ha-card[data-car="charge"] .cflow{display:block}
.car{transition:opacity .6s}
ha-card[data-car="away"] .car{opacity:.2}
.cbody{fill:var(--car)}
.tail{fill:#c2372f}
.bus{fill:none;stroke:color-mix(in srgb,var(--secondary-text-color) 30%,transparent);stroke-width:5.6;stroke-linecap:round;stroke-linejoin:round}
.fl{fill:none;stroke-linecap:round;stroke-dasharray:.01 9;stroke-width:var(--w,3.6);animation:en-fl var(--d,.5s) linear infinite;opacity:0;transition:opacity .4s,stroke .4s}
.fl[data-on="1"]{opacity:1}
.fl[data-dir="r"]{animation-direction:reverse}
.nd text{text-anchor:middle}
.nn{font-size:7.6px;font-weight:700;letter-spacing:.08em;fill:var(--secondary-text-color)}
.nv{font-size:13.5px;font-weight:700;fill:var(--primary-text-color);letter-spacing:-.01em}
.ns{font-size:9.4px;font-weight:500;fill:var(--secondary-text-color)}
.ns[data-c="sun"]{fill:rgb(var(--sun));font-weight:700}
.ns[data-c="bat"]{fill:rgb(var(--bat));font-weight:700}
.ns[data-c="grid"]{fill:rgb(var(--grid));font-weight:700}
.hit{fill:transparent;cursor:pointer}
@keyframes en-fl{to{stroke-dashoffset:-9.01}}
@keyframes en-cf{to{stroke-dashoffset:-5.01}}
@keyframes en-spin{to{transform:rotate(360deg)}}
@keyframes en-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes en-tw{0%,100%{opacity:.9}50%{opacity:.3}}
@container (min-width:680px){.wrap{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:16px;align-items:start}.big{font-size:24px}.right{padding-top:2px;justify-content:space-between}.mods{grid-template-columns:repeat(2,minmax(0,1fr))}.bm{padding:8px 11px 9px;gap:4px}.bmv{font-size:21px}.bme{display:block}.bmp i{display:inline}}
@container (max-width:350px){.big{font-size:19px}.bmv{font-size:16px}.bm{padding:7px 7px 8px}}
@media (prefers-reduced-motion:reduce){.fl,.cflow,.rays,.sfill.act,.led,.stars circle{animation:none!important}}
`;

  const levelColor = (soc) => (soc == null ? null : soc < 20 ? '229,72,77' : soc < 40 ? SUN : BAT);

  class EnergyFlowCard extends HTMLElement {
    static getStubConfig() { return { name: 'Energie', solar: {}, grid: {}, batteries: [] }; }

    setConfig(config) {
      if (!config) throw new Error('Geen configuratie');
      this._config = { reserve: 12, ...config, solar: config.solar || {}, grid: config.grid || {}, batteries: config.batteries || [], car: config.car || null };
      this._built = false;
      this._key = '';
      this._base = null;
      this._baseDay = 0;
      this._baseTry = 0;
      if (this._hass) { this._maybeBase(); this._update(); }
    }

    set hass(hass) { this._hass = hass; this._maybeBase(); this._update(); }

    getCardSize() { return 10; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _num(id) { const o = id && this._hass.states[id]; const v = o ? parseFloat(o.state) : NaN; return isNaN(v) ? null : v; }

    _pw(id) {
      const o = id && this._hass.states[id];
      if (!o) return null;
      const v = parseFloat(o.state);
      if (isNaN(v)) return null;
      return (o.attributes.unit_of_measurement || '').toLowerCase() === 'kw' ? v * 1000 : v;
    }

    _st(id) { const o = id && this._hass.states[id]; return o ? o.state : null; }

    // tellerstand van middernacht ophalen, zodat 'vandaag' uit de levensduurtellers berekend kan worden
    _maybeBase() {
      const h = this._hass, c = this._config;
      if (!h || !h.callWS) return;
      const ids = c.batteries.flatMap((b) => [b.charged_total, b.discharged_total]).filter(Boolean);
      if (!ids.length) return;
      const d = new Date(), day = d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
      if (this._baseDay === day || this._baseBusy) return;
      if (this._base && this._base.day !== day) { this._base = null; this._key = ''; }
      if (Date.now() - this._baseTry < 300000) return;
      this._baseTry = Date.now();
      this._baseBusy = true;
      const mid = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      Promise.resolve(h.callWS({ type: 'recorder/statistics_during_period', start_time: new Date(mid - 900000).toISOString(), end_time: new Date(mid + 900000).toISOString(), statistic_ids: ids, period: '5minute', types: ['state', 'change'] }))
        .then((res) => {
          const base = { day };
          ids.forEach((id) => {
            const rows = (res && res[id]) || [];
            const before = rows.filter((r) => new Date(r.start).getTime() < mid).pop(), after = rows.find((r) => new Date(r.start).getTime() >= mid);
            if (before && before.state != null) base[id] = before.state;
            else if (after && after.state != null) base[id] = after.state - (after.change || 0);
          });
          this._base = base;
          this._baseDay = day;
          this._baseBusy = false;
          this._key = '';
          this._update();
        })
        .catch(() => { this._baseBusy = false; });
    }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const stat = (k, icon, col) => `<button class="st" type="button" data-k="${k}" style="--c:${col}"><span class="sti"><ha-icon icon="${icon}"></ha-icon></span><span class="stx"><span class="stv"></span><span class="sts"></span></span></button>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="sun" data-sky="day" data-car="home">
  <div class="wrap">
    <div class="left">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="scene">${SCENE}</div>
    </div>
    <div class="right">
      <div class="lblrow"><span class="lbl">Batterijen</span><span class="lblv bt"></span></div>
      <div class="mods"></div>
      <button class="strat" type="button"><span class="si"><ha-icon icon="mdi:battery-sync"></ha-icon></span><span class="sx"><span class="sk">Strategie</span><span class="sv2"></span></span><span class="se"></span></button>
      <div class="lbl solo">Vandaag</div>
      <div class="stats">${stat('sun', 'mdi:solar-power-variant', 'var(--sun)')}${stat('bat', 'mdi:home-battery', 'var(--bat)')}${stat('grid', 'mdi:transmission-tower', 'var(--grid)')}${stat('cost', 'mdi:currency-eur', 'var(--grid)')}</div>
    </div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), mods: $('.mods'), bt: $('.bt'), strat: $('.strat'), sv2: $('.sv2'), se: $('.se'),
        sun: $('.sun'), slots: $('.slots'), spt: $('.spt'), fl: $$('.fl'), nv: $$('.nv'), ns: $$('.ns'), sl: $$('.sl'), st: {} };
      $$('.st').forEach((b) => { this._el.st[b.dataset.k] = [b.querySelector('.stv'), b.querySelector('.sts')]; });
      const car = c.car || {};
      if (car.color) this._el.card.style.setProperty('--car', car.color);
      const map = { grid: c.grid.power, solar: c.solar.power, house: c.grid.power, bat: (c.batteries[0] || {}).soc, car: car.soc };
      $$('.hit').forEach((r) => r.addEventListener('click', () => this._info(map[r.dataset.k])));
      const smap = { sun: c.solar.today, bat: (c.batteries[0] || {}).charged_total || (c.batteries[0] || {}).charged, grid: c.grid.import_today, cost: c.grid.price };
      $$('.st').forEach((b) => b.addEventListener('click', () => this._info(smap[b.dataset.k])));
      this._el.strat.addEventListener('click', () => this._info(c.strategy));
      this._el.mods.addEventListener('click', (ev) => { const m = ev.target.closest('.bm'); if (m) this._info(m.dataset.e); });
      if (!c.strategy) this._el.strat.style.display = 'none';
      this._built = true;
    }

    // kop altijd op één regel: lettergrootte verkleinen tot de tekst past, zodat de tegelhoogte nooit verandert
    _fit() {
      const b = this._el && this._el.big;
      if (!b) return;
      b.style.fontSize = '';
      const w = b.clientWidth;
      if (!w) return;
      let fs = parseFloat(getComputedStyle(b).fontSize) || 21;
      while (b.scrollWidth > w + 0.5 && fs > 14) { fs -= 1; b.style.fontSize = fs + 'px'; }
    }

    connectedCallback() {
      if (!this._ro && window.ResizeObserver) {
        let lw = 0;
        this._ro = new ResizeObserver((en) => { const w = Math.round(en[0].contentRect.width); if (w !== lw) { lw = w; this._fit(); } });
      }
      if (this._ro) this._ro.observe(this);
    }

    disconnectedCallback() { if (this._ro) this._ro.disconnect(); }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const car = c.car || {};
      const ids = [c.solar.power, c.solar.today, c.solar.forecast, c.solar.remaining, ...(c.solar.strings || []).map((s) => s.entity), c.grid.power, c.grid.import_today, c.grid.export_today, c.grid.cost_today, c.grid.price, c.grid.price_ref,
        ...c.batteries.flatMap((b) => [b.soc, b.power, b.energy, b.capacity, b.charged, b.discharged, b.charged_total, b.discharged_total, typeof b.reserve === 'string' ? b.reserve : null]), c.strategy, c.sub_strategy, car.soc, car.range, car.power, car.plug, car.charging, car.tracker, 'sun.sun'].filter(Boolean);
      const key = ids.map((id) => (h.states[id] ? h.states[id].state : '-')).join('|') + '|' + ((h.states['sun.sun'] || { attributes: {} }).attributes.elevation || 0) + '|' + (this._base ? 1 : 0);
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;

      // vermogens (W). net: + = afname; batterij: + = ontladen
      const solar = Math.max(0, this._pw(c.solar.power) || 0);
      const grid = (this._pw(c.grid.power) || 0) * (c.grid.invert ? -1 : 1);
      const bats = c.batteries.map((b) => {
        const raw = this._pw(b.power) || 0, soc = this._num(b.soc), cap = this._num(b.capacity) || b.kwh || 0;
        const energy = this._num(b.energy);
        const res = typeof b.reserve === 'string' ? this._num(b.reserve) : b.reserve;
        return { cfg: b, soc, dis: c.charge_positive ? -raw : raw, cap, energy: energy != null ? energy : (soc != null ? cap * soc / 100 : 0), res: res == null ? c.reserve : res };
      });
      const batDis = bats.reduce((a, b) => a + b.dis, 0);
      const carHome = !car.tracker || this._st(car.tracker) === 'home';
      const carP = carHome ? Math.max(0, this._pw(car.power) || 0) : 0;
      const house = Math.max(0, solar + grid + batDis - carP);
      const chg = Math.max(0, -batDis), dis = Math.max(0, batDis);

      // lucht
      const sun = (h.states['sun.sun'] || { attributes: {} }).attributes;
      const el = sun.elevation == null ? 30 : sun.elevation, az = sun.azimuth == null ? 180 : sun.azimuth;
      const sky = el > 5 ? 'day' : el > -6 ? 'dusk' : 'night';
      e.card.dataset.sky = sky;
      const setT = Date.parse(sun.next_setting), riseT = Date.parse(sun.next_rising) - 86400000;
      const t = clamp(!isNaN(setT) && !isNaN(riseT) && setT > riseT && el > -6 ? (Date.now() - riseT) / (setT - riseT) : (az - 90) / 180, 0, 1);
      e.sun.setAttribute('transform', `translate(${(296 - t * 272).toFixed(1)} ${(102 - Math.sin(Math.PI * t) * 78).toFixed(1)})`);
      const ratio = clamp(solar / (c.solar.max || 5000), 0, 1);
      e.sun.style.setProperty('--ray', (0.2 + 0.8 * ratio).toFixed(2));
      e.card.dataset.lit = sky !== 'day' || house > 2500 ? '1' : '0';

      // zon op het dak
      const strs = c.solar.strings || [];
      [0, 1].forEach((i) => {
        const s = strs[i], p = s ? Math.max(0, this._pw(s.entity) || 0) : solar / 2;
        this.shadowRoot.querySelector('.pg' + i).style.setProperty('--g', clamp(p / ((c.solar.max || 5000) / 2), 0, 1) * 0.75 + (p > 20 ? 0.12 : 0));
        e.sl[i].textContent = s ? (s.short || (s.name || '').charAt(0)) : '';
      });
      e.spt.textContent = solar > 5 ? fW(solar) : '0 W';
      e.card.dataset.solar = solar > 5 ? '1' : '0';

      // batterijkast
      const n = Math.max(1, bats.length), sh = (50 - (n - 1) * 2.5) / n;
      setH(e.slots, bats.map((b, i) => {
        const y = 75 + i * (sh + 2.5), wv = 28 * clamp((b.soc || 0) / 100, 0, 1), col = levelColor(b.soc);
        return `<rect class="slot" x="192" y="${y.toFixed(2)}" width="28" height="${sh.toFixed(2)}" rx="2.5"/><rect class="sfill${Math.abs(b.dis) > 20 ? ' act' : ''}" x="192" y="${y.toFixed(2)}" width="${wv.toFixed(1)}" height="${sh.toFixed(2)}" rx="2.5" style="--lc:${col}"/>`;
      }).join(''));
      const capT = bats.reduce((a, b) => a + b.cap, 0), enT = bats.reduce((a, b) => a + b.energy, 0);
      const socT = capT ? Math.round(enT / capT * 100) : (bats.length ? Math.round(bats.reduce((a, b) => a + (b.soc || 0), 0) / bats.length) : null);

      // auto
      const cs = this._num(car.soc), plug = ['on', 'connected'].includes(this._st(car.plug)), charging = carP > 50 || ['on', 'charging'].includes(this._st(car.charging));
      e.card.dataset.car = !c.car ? 'none' : !carHome ? 'away' : charging ? 'charge' : plug ? 'plug' : 'home';

      // stromen
      const hInj = solar - house;
      const src = [{ v: Math.max(grid, 0), c: GRID, pos: 0 }, { v: Math.max(hInj, 0), c: SUN, pos: 1 }, { v: dis, c: BAT, pos: 2 }];
      const top = (list) => { const s = list.filter((x) => x.v > 15).sort((a, b) => b.v - a.v)[0]; return s ? s.c : (src.slice().sort((a, b) => b.v - a.v)[0] || {}).c || SUN; };
      const seg = (f, a) => top(f >= 0 ? src.filter((x) => x.pos <= a) : src.filter((x) => x.pos > a));
      const f1 = grid, f3 = grid + hInj, f5 = f3 + batDis;
      const flows = [
        [grid, grid > 0 ? GRID : top(src.filter((x) => x.pos !== 0))], [f1, seg(f1, 0)],
        [hInj, hInj > 0 ? SUN : top(src.filter((x) => x.pos !== 1))], [f3, seg(f3, 1)],
        [batDis, batDis > 0 ? BAT : top(src.filter((x) => x.pos !== 2))], [f5, seg(f5, 2)], [carP, seg(f5, 2)],
      ];
      flows.forEach(([f, col], i) => {
        const p = e.fl[i], a = Math.abs(f);
        p.dataset.on = a >= 20 ? '1' : '0';
        p.dataset.dir = f >= 0 ? 'f' : 'r';
        p.style.stroke = `rgb(${col})`;
        p.style.setProperty('--d', (9.01 / (13 + 17 * Math.log10(1 + a / 100))).toFixed(2) + 's');
        p.style.setProperty('--w', (3.2 + Math.min(1.3, Math.log10(1 + a / 300))).toFixed(2));
      });

      // waarden onder de grond
      const set = (i, v, s, col) => { e.nv[i].textContent = v; e.ns[i].textContent = s; e.ns[i].dataset.c = col || ''; };
      e.card.dataset.grid = grid > 40 ? 'in' : grid < -40 ? 'out' : 'bal';
      set(0, fW(grid), grid > 40 ? 'afname' : grid < -40 ? 'teruglevering' : 'in balans', grid > 40 ? 'grid' : grid < -40 ? 'sun' : '');
      set(1, fW(house), 'verbruik');
      set(2, socT == null ? '–' : socT + '%', chg > 20 ? `laadt ${fW(chg)}` : dis > 20 ? `ontlaadt ${fW(dis)}` : 'stand-by', chg > 20 ? 'bat' : dis > 20 ? 'sun' : '');
      const rng = this._num(car.range);
      set(3, !c.car ? '–' : cs == null ? '–' : Math.round(cs) + '%', !c.car ? '' : !carHome ? 'niet thuis' : charging ? `laadt ${fW(carP)}` : rng != null ? `${Math.round(rng)} km${plug ? ' · stekker' : ''}` : (plug ? 'stekker erin' : ''), charging ? 'bat' : '');

      // kop
      const used = house + carP + chg, self = used > 20 ? clamp(1 - Math.max(grid, 0) / used, 0, 1) : 1;
      const mode = grid > 150 && grid >= dis && grid >= solar ? 'grid' : dis > 50 && dis >= solar ? 'bat' : 'sun';
      e.card.dataset.mode = mode;
      e.name.textContent = c.name || 'Energie';
      e.pill.textContent = `${Math.round(self * 100)}% eigen stroom`;
      let big;
      if (carP > 100) big = solar >= carP * 0.8 && grid < 300 ? 'Auto laadt op zonnestroom' : grid > carP * 0.5 ? (chg > 200 ? 'Auto en batterijen laden van het net' : 'Auto laadt van het net') : dis > carP * 0.5 ? 'Auto laadt op de batterijen' : 'Auto laadt';
      else if (grid < -100) big = 'Zon levert terug aan het net';
      else if (chg > 50) big = grid > chg * 0.5 ? 'Batterijen laden van het net' : 'Zon laadt de batterijen';
      else if (dis > 50 && dis >= grid) big = 'Huis draait op de batterijen';
      else if (solar > 50 && grid < 100) big = 'Huis draait op zonnestroom';
      else if (grid > 100) big = 'Stroom van het net';
      else big = 'Alles in balans';
      if (e.big.textContent !== big) { e.big.textContent = big; this._fit(); }
      const hm = (hrs) => { const d = new Date(Date.now() + hrs * 3600000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
      let eta = '';
      if (chg > 30 && capT && capT - enT > 0.05) {
        const hrs = (capT - enT) / (chg / 1000), fromGrid = grid > chg * 0.5;
        eta = hrs < 24 && (fromGrid || isNaN(setT) || Date.now() + hrs * 3600000 < setT - 1800000) ? `vol ± ${hm(hrs)}` : `nog ${nl(capT - enT, 1)} kWh`;
      } else if (dis > 30 && capT) { const hrs = (enT - bats.reduce((a, b) => a + b.cap * b.res / 100, 0)) / (dis / 1000); eta = hrs > 0.05 && hrs < 48 ? `leeg ± ${hm(hrs)}` : ''; }
      const parts = solar > 5 ? (strs.length ? strs.map((s) => `${s.name} ${fW(Math.max(0, this._pw(s.entity) || 0))}`) : [`Zon ${fW(solar)}`]) : ['Geen zon', `batterijen ${socT == null ? '–' : socT + '%'}`];
      e.sub.textContent = parts.join(' · ');

      // batterijmodules
      e.mods.style.setProperty('--n', Math.min(4, Math.max(2, bats.length)));
      setH(e.bt, capT ? `${nl(enT, 1)} <span>/ ${nl(capT, 1)} kWh</span>` : '');
      if (!e.bms || e.bms.length !== bats.length) {
        e.mods.innerHTML = bats.map((b, i) => `<button class="bm" type="button" data-s="idle" data-e="${esc(b.cfg.soc || '')}"><span class="bmh"><span>${esc(b.cfg.name || 'B' + (i + 1))}</span><ha-icon icon="mdi:power-sleep"></ha-icon></span>
          <span class="bmv"></span><span class="bmb"><i></i></span><span class="bmp"></span><span class="bme"></span></button>`).join('');
        e.bms = [...e.mods.querySelectorAll('.bm')].map((m) => ({ m, ic: m.querySelector('ha-icon'), v: m.querySelector('.bmv'), bar: m.querySelector('.bmb i'), p: m.querySelector('.bmp'), en: m.querySelector('.bme') }));
      }
      bats.forEach((b, i) => {
        const s = b.dis < -20 ? 'chg' : b.dis > 20 ? 'dis' : 'idle', x = e.bms[i];
        const icon = s === 'chg' ? 'mdi:arrow-down-bold' : s === 'dis' ? 'mdi:arrow-up-bold' : 'mdi:power-sleep';
        if (x.m.dataset.s !== s) x.m.dataset.s = s;
        if (x.ic.getAttribute('icon') !== icon) x.ic.setAttribute('icon', icon);
        x.v.textContent = b.soc == null ? '–' : Math.round(b.soc) + '%';
        x.bar.style.width = clamp(b.soc || 0, 0, 100) + '%';
        x.bar.style.setProperty('--lc', levelColor(b.soc));
        setH(x.p, s === 'idle' ? 'stand-by' : (s === 'chg' ? '<i>laadt </i>' : '<i>ontlaadt </i>') + fW(b.dis));
        x.en.textContent = `${nl(b.energy, 1)} kWh`;
      });
      const strat = this._st(c.strategy), subs = this._st(c.sub_strategy);
      e.sv2.textContent = [strat, subs && subs !== strat ? subs : null].filter(Boolean).join(' · ') || '–';
      e.se.textContent = eta;

      // vandaag
      const sv = (k, a, b) => { e.st[k][0].textContent = a; e.st[k][1].textContent = b; };
      const fc = this._num(c.solar.forecast);
      sv('sun', fE(this._num(c.solar.today)), fc == null ? 'opgewekt' : `van ${nl(fc, 1)} voorspeld`);
      const base = this._base || {};
      const sum = (f) => {
        const v = bats.map((b) => { const id = b.cfg[f + '_total'], cur = this._num(id); return id && cur != null && base[id] != null ? Math.max(0, cur - base[id]) : this._num(b.cfg[f]); }).filter((x) => x != null);
        return v.length ? v.reduce((a, b) => a + b, 0) : null;
      };
      const cin = sum('charged'), cout = sum('discharged');
      sv('bat', cin == null ? '–' : fE(cin), cout == null ? 'geladen' : `geladen · ${nl(cout, 1)} uit`);
      const imp = this._num(c.grid.import_today), exp = this._num(c.grid.export_today);
      sv('grid', fE(imp), exp == null ? 'afname' : `afname · ${nl(exp, 1)} terug`);
      const cost = this._num(c.grid.cost_today), price = this._num(c.grid.price), ref = c.grid.price_ref && h.states[c.grid.price_ref];
      let lvl = '';
      if (price != null && ref && ref.attributes.min != null && ref.attributes.max > ref.attributes.min) { const r = (price - ref.attributes.min) / (ref.attributes.max - ref.attributes.min); lvl = r < 0.34 ? ' · laag' : r < 0.67 ? ' · normaal' : ' · hoog'; }
      sv('cost', cost == null ? '–' : '€ ' + nl(cost, 2), price == null ? 'kosten' : `nu € ${nl(price, 2)}${lvl}`);
    }
  }

  if (!customElements.get('energy-flow-card')) {
    customElements.define('energy-flow-card', EnergyFlowCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'energy-flow-card', name: 'Energie-tegel', description: 'Zon, net, huis, batterijen en auto in een doorsnede met bewegende stroom.' });
  }
})();

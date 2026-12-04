/* Auto-tegel: elektrische auto samen met de laadpaal: accu, bereik, laden, bediening en meldingen. v1.2.0 */
(() => {
  const PUR = '139,92,246', BLUE = '56,132,255', OK = '34,160,107', WARN = '245,166,35', BAD = '229,72,77', OFF = '100,116,139', TEAL = '20,184,166';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const NONE = ['', 'unknown', 'unavailable', 'none', 'null'];
  const has = (o) => !!o && !NONE.includes(String(o.state).toLowerCase());
  const num = (o) => { if (!has(o)) return null; const v = parseFloat(o.state); return isFinite(v) ? v : null; };
  const nl = (v, d = 0) => v.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const WB = [['charging', 'Laadt'], ['discharging', 'Ontlaadt'], ['paused', 'Gepauzeerd'], ['scheduled', 'Ingepland'], ['eco-smart', 'Wacht op zon'], ['power sharing', 'Wacht op vermogen'], ['power boost', 'Wacht op vermogen'], ['car demand', 'Wacht op de auto'], ['locked, car', 'Vergrendeld, auto aangesloten'], ['locked', 'Vergrendeld'], ['updating', 'Bezig met update'], ['disconnected', 'Offline'], ['error', 'Storing'], ['waiting', 'Wacht'], ['ready', 'Klaar voor gebruik']];
  const wbText = (s) => { const n = String(s || '').toLowerCase(); const hit = WB.find(([k]) => n.includes(k)); return hit ? hit[1] : s || 'Onbekend'; };
  const SOLAR = { off: 'Uit', eco_mode: 'Eco', full_solar: 'Vol zon' };
  const OPENS = [['deur_linksvoor', 'Deur linksvoor'], ['deur_rechtsvoor', 'Deur rechtsvoor'], ['deur_linksachter', 'Deur linksachter'], ['deur_rechtsachter', 'Deur rechtsachter'], ['raam_linksvoor', 'Raam linksvoor'], ['raam_rechtsvoor', 'Raam rechtsvoor'], ['raam_linksachter', 'Raam linksachter'], ['raam_rechtsachter', 'Raam rechtsachter'], ['achterklep', 'Achterklep'], ['motorkap', 'Motorkap'], ['zonnedak', 'Zonnedak'], ['tankdop', 'Laadklep']];
  const WARNS = [['wiel_linksvoor', 'Band linksvoor'], ['wiel_rechtsvoor', 'Band rechtsvoor'], ['wiel_linksachter', 'Band linksachter'], ['wiel_rechtsachter', 'Band rechtsachter'], ['remvloeistof', 'Remvloeistof'], ['ruitensproeiervloeistof', 'Ruitensproeiervloeistof']];
  const BODY = 'M222.7 25.3L221.9 24.1L208.6 11.6L208.9 11L211.1 10.6L211.3 10.4L211.2 9.8L209.2 8.9L202.5 6.9L195.2 5.4L179.6 3L164.4 1.4L163.5 1.1L162.8 1.3L161.6 0.8L160.7 1.2L160.2 0.8L141.8 0L121.8 0.6L107 2.2L106.2 2.7L105.5 2.5L97.4 4.9L90.8 7.8L85.2 10.8L71.1 19.5L70.8 20.3L70 20.8L69.4 20.8L61.8 26.5L54.9 26L50.5 26.1L38.1 27.7L22.8 30.6L15.5 33.1L11 35L4.8 38.4L1.2 41.2L0.2 44.9L0.2 48L1.2 51.5L0.2 53.7L0.1 56.5L0.5 57L2.6 57.9L0 63.5L0.3 63.9L0.2 64.5L0.8 65.2L1.3 68.6L0.7 69.2L0.7 69.8L2.3 70.9L5.1 71.7L8.3 72.2L9.1 72L10.7 72.5L11.6 72.1L12.2 72.5L12.9 72.2L19.9 72.8L20.5 73.2L20.5 75.6L20.8 76.3L21.4 76.5L24 76.3L24.5 75.5L24.5 73.6L25.2 73.3L27.8 76.9L31.5 80.2L35.3 82.2L40.5 83.4L44.1 83.4L46.7 83L49.5 82.2L52.3 80.7L54.2 79.3L56.8 76.8L59.2 73.5L59.9 71.8L61 71.2L63.2 71.3L64 72.8L66.1 72.8L66.5 73L67.2 72.7L67.8 72.9L68.2 72.7L105.2 72.5L121.9 72.7L122.5 72.4L123.2 72.7L123.6 72.4L124.2 72.6L160.2 72.4L160.7 72.8L160.8 73.9L161.2 74.2L161.6 73.9L161.7 72.3L162 72L164.6 72.1L165.6 72.6L167.6 76L170.1 78.7L172.1 80.2L174.8 81.8L178.3 83L180.8 83.5L187.6 83.2L188.6 82.5L189.7 82.4L192.2 81.2L195.8 78.6L198.6 75.4L201.5 69.8L204.7 69.3L205.2 69.7L205.3 70.4L206.2 70.9L214.8 70.3L215.2 69.6L213.7 68.4L214.1 67.7L217 66.3L221.7 65.3L222.7 64.8L222.2 63.5L222.4 62.1L224.1 61.2L224.8 59.2L222.9 51.4L223.8 50.8L224.9 48.9L223 42.8L223 41.5L223.5 39.6Z';

  const ART = `
<svg viewBox="0 0 360 126" aria-hidden="true">
  <defs>
    <linearGradient id="ev-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <linearGradient id="ev-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b78"/><stop offset="1" stop-color="#aab6c0"/></linearGradient>
    <clipPath id="ev-body"><path d="${BODY}"/></clipPath>
  </defs>
  <path class="floor" d="M6 112.500H354"/>
  <path class="road" d="M6 119H354"/>
  <g class="wb">
    <rect x="321" y="34" width="10" height="78" rx="3" fill="#4a525d"/>
    <rect class="wbglow" x="306" y="26" width="40" height="46" rx="12"/>
    <rect x="308" y="28" width="36" height="42" rx="10" fill="#1b1e24"/>
    <rect class="wbled" x="313" y="33" width="26" height="32" rx="7"/>
    <path d="M322 44.500l-3 6h4l-1.500 5 5-7h-4l2-4z" class="wbbolt"/>
  </g>
  <g class="car" transform="translate(14 28.500)">
    <ellipse cx="112" cy="84.500" rx="112" ry="4.500" fill="#000" opacity=".14"/>
    <path class="cbody" d="${BODY}"/>
    <path d="${BODY}" fill="url(#ev-shade)"/>
    <g clip-path="url(#ev-body)">
      <g fill="#1b1e23"><path d="M62.2 61.6L163 61L163 75.2L62.2 75.2Z"/><path d="M-0.8 51.8L14.8 51.5L15.8 56.1L4.4 56.7L5.3 63.6L22.2 64.7L22.2 75.2L-2.4 75.2Z"/><path d="M202.5 54.4L205 58.1L213.8 57.2L222.5 52.1L226.8 55.2L226.8 75.2L202.5 75.2Z"/><rect x="20.7" y="63.2" width="3.4" height="13.8" rx="0.5"/><circle cx="42.3" cy="64" r="22.5" fill="#0b0d10"/><circle cx="182.9" cy="64.2" r="22.5" fill="#0b0d10"/></g>
      <path class="roof" d="M63.2 25.5L66.8 26.5L93 26.5L126.8 25.2L135.3 24.7L165.3 23.5L178.8 20.8L181.5 16.7L182.1 12.4L201.5 12.4L208.7 11L211.5 9.6L211.5 -3.3L60.7 -3.3Z" fill="#14171c"/>
      <path d="M200.4 12.4L211 9.6L220.7 22.5L208.7 23Z" fill="#14171c"/>
    </g>
    <path d="M72.7 21L96.1 7.8L97.9 8.5L75 22.1Z" fill="url(#ev-glass)" opacity=".8"/>
    <path d="M89 25L97.3 16.7L106.8 10.5L113.3 8.5L127.2 7.5L123.5 25Z" fill="url(#ev-glass)"/><path d="M137.9 7.5L163.8 8.4L164.4 22.4L135.8 23.6Z" fill="url(#ev-glass)"/><path d="M166.5 9L173.8 9.2L178.4 11.8L180.1 15.2L179.2 17.2L166.2 20.8Z" fill="url(#ev-glass)"/>
    <path d="M100.7 15.2L111.5 9L117.6 8.5L102.2 24.4L93 24.8Z" fill="#fff" opacity=".14"/>
    <path d="M208.8 11.6L210.7 10.7L219.5 21.9L217.6 22.4Z" fill="url(#ev-glass)" opacity=".7"/>
    <path class="tail tl2" d="M203.2 13.8L205.5 13.3L213.2 21.3L211 22.2Z" stroke="none"/>
    <rect x="207.5" y="25" width="11.1" height="12.9" rx="1.8" fill="#14171c"/>
    <g class="tail"><rect x="210.5" y="26.1" width="7.1" height="11.1" rx="1.2"/></g><rect x="213.6" y="28.5" width="4.3" height="6.2" rx="0.8" fill="#14171c"/>
    <path d="M82.2 21.6L86.5 19.5L91.2 21.6L91.8 26.2L89.3 28.4L88.8 31.5L84.1 31.5L83.8 28.1L82.1 25.9Z" fill="#14171c"/>
    <path d="M3.5 42.8L6.2 39.8L11.8 37.9L26.2 36.2L24.7 39.3L17.6 42.7L14.2 44.8L4.1 44.8Z" fill="#3a424b"/>
    <g class="drl"><rect x="7.5" y="39.8" width="3.4" height="1.4" rx="0.5" transform="rotate(-22 7.5 39.8)"/><rect x="11.8" y="38.4" width="3.4" height="1.4" rx="0.5" transform="rotate(-10 11.8 38.4)"/><rect x="16.1" y="37.8" width="3.4" height="1.4" rx="0.5" transform="rotate(-6 16.1 37.8)"/><rect x="20.4" y="37.2" width="3.4" height="1.4" rx="0.5" transform="rotate(-6 20.4 37.2)"/></g>
    <path d="M69.9 26.7L69 39.8L68.5 53.6L66.8 61.3M126.5 25.2L125.5 39.8L124.7 61.3M179.6 21L177 38.2L171.5 43.2L163.8 46.7L161.5 61.3" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1"/>
    <rect x="180.7" y="27.8" width="14.8" height="9.8" rx="2.3" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1" class="portdoor"/>
    <rect x="108.7" y="30.4" width="14.8" height="3.4" rx="1.4" fill="#fff" opacity=".34"/><rect x="108.7" y="32.7" width="14.8" height="1.1" rx="0.5" fill="#000" opacity=".28"/>
    <rect x="158.8" y="28.7" width="14.5" height="3.4" rx="1.4" fill="#fff" opacity=".34"/><rect x="158.8" y="31" width="14.5" height="1.1" rx="0.5" fill="#000" opacity=".28"/>
    <path d="M71.5 61.3L102.2 59.2L148.4 58.8L159.2 60.7" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.200"/>
    <path d="M27.6 34.8L62.2 27.8" fill="none" stroke="#000" stroke-opacity=".18" stroke-width=".8"/>
    <g class="plug"><rect x="183.600" y="29.300" width="9.500" height="7" rx="2.500" fill="#14171c"/><circle class="pled" cx="188.300" cy="32.800" r="1.500"/></g>
    <path class="beam" d="M-1 42L-38 34V58L-1 48Z"/>
    <g class="heatg"><g transform="translate(108 -5)"><path class="heat" d="M0 0c-3.500-3 3.500-5.500 0-8.500s3.500-5.500 0-8.500"/></g><g transform="translate(137 -6)"><path class="heat h2" d="M0 0c-3.500-3 3.500-5.500 0-8.500s3.500-5.500 0-8.500"/></g><g transform="translate(166 -5)"><path class="heat h3" d="M0 0c-3.500-3 3.500-5.500 0-8.500s3.500-5.500 0-8.500"/></g></g>
    <g transform="translate(42.3 64)"><g class="wheel"><circle r="19.2" fill="#17191d"/><circle r="18.1" fill="none" stroke="#2a2e35" stroke-width=".8"/><circle r="14.200" fill="#dfe3e7"/><path transform="rotate(0)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(72)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(144)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(216)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(288)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><circle r="3.500" fill="#17191d"/><circle r="1.400" fill="#9aa3a8"/></g></g><g transform="translate(182.9 64.2)"><g class="wheel"><circle r="19.2" fill="#17191d"/><circle r="18.1" fill="none" stroke="#2a2e35" stroke-width=".8"/><circle r="14.200" fill="#dfe3e7"/><path transform="rotate(0)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(72)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(144)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(216)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><path transform="rotate(288)" d="M-1.7 -3L-6.7 -12Q-2.100 -14.400 4.500 -13.300L2.800 -2.400Z" fill="#17191d"/><circle r="3.500" fill="#17191d"/><circle r="1.400" fill="#9aa3a8"/></g></g>
  </g>
  <path class="cable" d="M326 70C326 108 314 116 296 116H250C228 116 222 100 216 84S210 66 205.500 62.500"/>
  <path class="flow" d="M326 70C326 108 314 116 296 116H250C228 116 222 100 216 84S210 66 205.500 62.500"/>
  <g class="upd" transform="translate(148 15)"><circle class="updbg" r="11"/><circle class="updring" r="7"/><path d="M0-3.200V2.800M-2.600 0.400L0 3L2.600 0.400"/></g>
  <g class="pin"><circle class="pinp" cx="40" cy="16" r="7"/><path d="M40 5.500a8 8 0 0 0-8 8c0 5.800 8 14 8 14s8-8.200 8-14a8 8 0 0 0-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OFF};--car:130,147,161;--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--sc),.18),transparent 62%)}
ha-card[data-tint="1"]::before{opacity:1}
.head{display:flex;align-items:center;gap:8px;min-width:0;position:relative}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode="charge"] .dot{animation:ev-blink 1s ease-in-out infinite}
ha-card[data-mode="ota"] .dot{animation:ev-blink 1.6s ease-in-out infinite}
.scene{position:relative;margin:-2px -4px -4px;cursor:pointer}
.scene svg{display:block;width:100%;height:auto;overflow:visible}
.main{display:flex;flex-direction:column;gap:2px;position:relative;cursor:pointer}
.big{font-size:23px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.big small{font-size:14px;font-weight:500;color:var(--secondary-text-color);margin-left:1px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.soc{position:relative;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px;cursor:pointer}
.sfill{position:absolute;left:0;top:0;bottom:0;background:rgba(var(--bc),.3);border-right:2.5px solid rgb(var(--bc));transition:width .8s}
ha-card[data-mode="charge"] .sfill::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.3),transparent);transform:translateX(-100%);animation:ev-sheen 2.2s ease-in-out infinite}
.tgt{position:absolute;top:0;bottom:0;width:2.500px;margin-left:-1px;--tc:color-mix(in srgb,var(--primary-text-color) 55%,transparent);background:linear-gradient(to bottom,var(--tc) 0 9px,transparent 9px calc(100% - 9px),var(--tc) calc(100% - 9px));transition:left .8s}
.sl,.sr{position:relative;font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums}
.ctl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;position:relative}
.cb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);min-width:0;padding:0 6px;transition:transform .1s,background .2s,opacity .3s,color .2s}
.cb ha-icon{flex:0 0 auto;--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color)}
.cb span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cb:active,.sg button:active,.pz:active{transform:scale(.96)}
.cb[disabled],.pz[disabled]{opacity:.4;pointer-events:none}
.cb.lk[data-s="locked"] ha-icon{color:rgb(${OK})}
.cb.lk[data-s="unlocked"]{background:rgba(${WARN},.2)}
.cb.lk[data-s="unlocked"] ha-icon{color:rgb(${WARN})}
.cb.arm{background:rgb(${BAD})!important;color:#fff}
.cb.arm ha-icon{color:#fff!important}
.fl{background:rgba(var(--sc),.3)!important}
.cb.on{background:rgba(${WARN},.2)}
.cb.on ha-icon{color:rgb(${WARN});animation:ev-fan 2.4s linear infinite}
.cb.busy{pointer-events:none}
.cb.busy span{color:var(--secondary-text-color)}
.cb.busy ha-icon{animation:ev-blink 1s ease-in-out infinite}
.cb.err{background:rgba(${BAD},.18)}
.cb.err ha-icon{color:rgb(${BAD})}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px -4px;min-height:20px;position:relative}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbr{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;min-width:0}
.lbr i{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:rgb(var(--wc))}
.sts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;position:relative}
.st{border-radius:12px;background:var(--chip);padding:8px 10px 9px;min-width:0;display:flex;flex-direction:column;gap:1px}
.sk{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);min-width:0}
.sk ha-icon{flex:0 0 auto;--mdc-icon-size:15px;display:flex}
.sk span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sv{font-size:18px;line-height:1.15;font-weight:600;font-variant-numeric:tabular-nums;color:var(--primary-text-color);white-space:nowrap}
.sv small{font-size:11.5px;font-weight:500;color:var(--secondary-text-color);margin-left:2px}
.ss{font-size:10.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st[data-on="1"]{background:rgba(var(--sc),.14)}
.srow{display:flex;gap:6px;position:relative}
.sg{flex:1 1 0;min-width:0;display:flex;gap:3px;padding:3px;border-radius:12px;background:var(--chip);height:44px;box-sizing:border-box}
.sg button{flex:1 1 0;min-width:0;border-radius:9px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:12px;font-weight:600;color:var(--secondary-text-color);transition:transform .1s,background .2s,color .2s}
.sg button ha-icon{--mdc-icon-size:16px;display:flex}
.sg button.on{background:var(--card-background-color,#fff);color:var(--primary-text-color);box-shadow:0 1px 3px rgba(0,0,0,.18)}
.sg button.on ha-icon{color:rgb(${WARN})}
.pz{flex:0 0 auto;width:44px;height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;color:var(--secondary-text-color);transition:transform .1s,opacity .3s}
.pz ha-icon{--mdc-icon-size:20px;display:flex}
.chips{display:flex;flex-wrap:wrap;gap:6px;position:relative}
.chip{display:flex;align-items:center;gap:6px;min-height:30px;padding:0 11px 0 8px;border-radius:999px;background:var(--chip);font-size:12px;font-weight:600;color:var(--secondary-text-color)}
.chip ha-icon{--mdc-icon-size:16px;display:flex}
.chip.open{background:rgba(${WARN},.18);color:var(--primary-text-color)}
.chip.open ha-icon{color:rgb(${WARN})}
.chip.bad{background:rgba(${BAD},.16);color:var(--primary-text-color)}
.chip.bad ha-icon{color:rgb(${BAD})}
.chip.ok ha-icon{color:rgb(${OK})}
/* afbeelding */
.floor{stroke:color-mix(in srgb,var(--secondary-text-color) 30%,transparent);stroke-width:1.500;stroke-linecap:round}
.road{stroke:color-mix(in srgb,var(--secondary-text-color) 45%,transparent);stroke-width:2;stroke-dasharray:14 12;stroke-linecap:round;opacity:0;transition:opacity .5s}
ha-card[data-mode="drive"] .road{opacity:1;animation:ev-road .5s linear infinite}
.cbody{fill:rgb(var(--car))}
.drl rect{fill:#e6eaee;transition:fill .4s}
ha-card[data-awake="1"] .drl rect{fill:#fff;filter:drop-shadow(0 0 2px #fff)}
.beam{fill:#fff;opacity:0;transition:opacity .5s}
ha-card[data-mode="drive"] .beam{opacity:.22}
.tail{fill:#c2372f;stroke:#c2372f}
ha-card[data-awake="1"] .tail{fill:#ff4136;stroke:#ff4136;filter:drop-shadow(0 0 2px rgba(255,65,54,.8))}
.plug{opacity:0;transition:opacity .4s}
ha-card[data-plug="1"] .plug{opacity:1}
.pled{fill:rgb(var(--sc))}
ha-card[data-mode="charge"] .pled{animation:ev-blink 1s ease-in-out infinite}
.wheel{transform-box:fill-box;transform-origin:50% 50%}
ha-card[data-mode="drive"] .wheel{animation:ev-spin .7s linear infinite}
.heat{fill:none;stroke:rgb(${WARN});stroke-width:2.200;stroke-linecap:round;opacity:0}
ha-card[data-clim="1"] .heat{opacity:.7;animation:ev-heat 2.6s ease-in-out infinite}
ha-card[data-clim="1"] .heat.h2{animation-delay:.8s}
ha-card[data-clim="1"] .heat.h3{animation-delay:1.6s}
.car{transition:opacity .6s}
.wb{transition:opacity .6s}
ha-card[data-home="0"] .wb{opacity:.18}
.wbled{fill:none;stroke:rgb(var(--wc));stroke-width:2.200;transition:stroke .4s}
.wbbolt{fill:rgb(var(--wc));transition:fill .4s}
.wbglow{fill:rgb(var(--wc));opacity:0;filter:blur(7px);transition:opacity .5s}
ha-card[data-mode="charge"] .wbglow{opacity:.5;animation:ev-glow 2s ease-in-out infinite}
ha-card[data-plug="1"] .wbglow{opacity:.3}
.cable{fill:none;stroke:#4a525d;stroke-width:3.200;stroke-linecap:round;opacity:0;transition:opacity .5s}
ha-card[data-plug="1"] .cable{opacity:1}
.flow{fill:none;stroke:rgb(var(--sc));stroke-width:2;stroke-linecap:round;stroke-dasharray:3 13;opacity:0}
ha-card[data-mode="charge"] .flow{opacity:1;animation:ev-flow .9s linear infinite}
.pin{opacity:0;transition:opacity .5s;fill:rgb(var(--sc))}
.pin .pinp{opacity:.25}
ha-card[data-home="0"] .pin{opacity:1}
ha-card[data-home="0"] .pinp{transform-box:fill-box;transform-origin:50% 50%;animation:ev-ping 2s ease-out infinite}
.upd{opacity:0;transition:opacity .5s}
ha-card[data-mode="ota"] .upd{opacity:1}
.updbg{fill:rgb(var(--sc))}
.updring{fill:none;stroke:#fff;stroke-width:1.800;stroke-linecap:round;stroke-dasharray:33 11;transform-box:fill-box;transform-origin:50% 50%}
ha-card[data-mode="ota"] .updring{animation:ev-fan 1.6s linear infinite}
.upd path{fill:none;stroke:#fff;stroke-width:1.800;stroke-linecap:round;stroke-linejoin:round}
@keyframes ev-flow{to{stroke-dashoffset:-16}}
@keyframes ev-heat{0%{opacity:0;transform:translateY(5px)}35%{opacity:.9}100%{opacity:0;transform:translateY(-6px)}}
@keyframes ev-fan{to{transform:rotate(360deg)}}
@keyframes ev-road{to{stroke-dashoffset:-26}}
@keyframes ev-spin{to{transform:rotate(-360deg)}}
@keyframes ev-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes ev-glow{0%,100%{opacity:.3}50%{opacity:.6}}
@keyframes ev-sheen{0%{transform:translateX(-100%)}60%,100%{transform:translateX(100%)}}
@keyframes ev-ping{0%{transform:scale(1);opacity:.35}100%{transform:scale(2.4);opacity:0}}
@container (max-width:350px){.big{font-size:21px}.dot{display:none}.pill{padding:5px 8px}.cb{font-size:12px;gap:4px}.cb ha-icon{--mdc-icon-size:18px}.sv{font-size:16.500px}.sg button{font-size:11.500px}}
@media (prefers-reduced-motion:reduce){.wheel,.flow,.road,.wbglow,.pled,.dot,.sfill::after,.pinp,.heat,.cb ha-icon,.updring{animation:none!important}}
`;

  class EvCarCard extends HTMLElement {
    static getStubConfig() { return { name: 'Auto', car: '', wallbox: '' }; }

    setConfig(config) {
      if (!config || (!config.car && !config.entities)) throw new Error('Geef het voorvoegsel van de auto op (car)');
      const p = config.car || '', w = config.wallbox || '';
      this._e = { soc: `sensor.${p}_batterij`, range: `sensor.${p}_afstand_tot_lege_batterij`, target: `sensor.${p}_streefniveau_batterij`, capacity: `sensor.${p}_batterijcapaciteit`, charge_state: `sensor.${p}_oplaadstatus_2`, plug: `sensor.${p}_verbindingsstatus_oplader`, charge_time: `sensor.${p}_verwachtte_oplaadtijd`, link: `sensor.${p}_verbinding_voertuig`, engine: `binary_sensor.${p}_status_motor`, lock: `lock.${p}_slot`, tracker: `device_tracker.${p}_location`, odo: `sensor.${p}_kilometerstand`, cons: `sensor.${p}_gemiddeld_energieverbruik_automatische_dagteller`, service_days: `sensor.${p}_tijd_tot_onderhoud`, service_km: `sensor.${p}_afstand_tot_service`, service: `sensor.${p}_onderhoud`, climate_start: `button.${p}_start_klimaatregeling`, climate_stop: `button.${p}_stop_klimaatregeling`, wb_status: `sensor.${w}_statusbeschrijving`, wb_power: `sensor.${w}_laadvermogen`, wb_energy: `sensor.${w}_toegevoegde_energie`, wb_range: `sensor.${w}_toegevoegd_bereik`, wb_solar: `select.${w}_solar_charging`, wb_pause: `switch.${w}_pauzeren_hervatten`, wb_current: `number.${w}_maximale_laadstroom`, ...(config.entities || {}) };
      this._bin = (k) => `binary_sensor.${p}_${k}`;
      this._config = { ...config };
      this._built = false;
      this._key = '';
      this._arm = 0;
      this._busy = '';
      this._err = '';
      this._fail = {};
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    disconnectedCallback() { clearTimeout(this._armT); clearTimeout(this._climT); clearTimeout(this._errT); clearTimeout(this._busyT); }

    // De auto meldt zelf niet of de klimaatregeling loopt; de tegel leidt dat af uit het moment waarop de knoppen in Home Assistant zijn ingedrukt.
    _clim(k) {
      const id = this._e[k === 'cstart' ? 'climate_start' : 'climate_stop'];
      if (this._busy || !this._hass.states[id]) return;
      const redraw = () => { this._key = ''; this._update(); };
      const end = (ok) => {
        if (this._busy !== k) return;
        clearTimeout(this._busyT); this._busy = '';
        const o = this._hass.states[id];
        if (ok) delete this._fail[k];
        else { this._fail[k] = (o && Date.parse(o.state)) || 0; this._err = k; clearTimeout(this._errT); this._errT = setTimeout(() => { this._err = ''; redraw(); }, 5000); }
        redraw();
      };
      this._hold = !!this._el && this._el.card.dataset.clim === '1';
      this._busy = k; this._err = '';
      clearTimeout(this._busyT); this._busyT = setTimeout(() => end(true), 45000);
      redraw();
      Promise.resolve().then(() => this._svc('button', 'press', { entity_id: id })).then(() => end(true), () => end(false));
    }

    getCardSize() { return 10; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) { return this._hass.callService(domain, service, data); }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _build() {
      const c = this._config, E = this._e;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const st = (k, icon, label) => `<button class="st" type="button" data-k="${k}"><span class="sk"><ha-icon icon="${icon}"></ha-icon><span>${label}</span></span><span class="sv"></span><span class="ss"></span></button>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="home" data-tint="0" data-plug="0" data-home="1" data-awake="0">
  <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
  <div class="scene">${ART}</div>
  <div class="main"><div class="big"></div><div class="sub"></div></div>
  <div class="soc"><span class="sfill"></span><span class="tgt"></span><span class="sl"></span><span class="sr"></span></div>
  <div class="ctl">
    <button class="cb lk" type="button" data-k="lock"><ha-icon icon="mdi:lock"></ha-icon><span></span></button>
    <button class="cb" type="button" data-k="cstart"><ha-icon icon="mdi:fan"></ha-icon><span>Klimaat aan</span></button>
    <button class="cb" type="button" data-k="cstop"><ha-icon icon="mdi:fan-off"></ha-icon><span>Klimaat uit</span></button>
  </div>
  <div class="lblrow"><span class="lbl">${esc(c.wallbox_label || 'Laadpaal')}</span><span class="lbr"><i></i><span class="wbs"></span></span></div>
  <div class="sts">${st('wb_power', 'mdi:flash', 'Vermogen')}${st('wb_energy', 'mdi:ev-station', 'Geladen')}${st('target', 'mdi:bullseye-arrow', 'Tot doel')}</div>
  <div class="srow"><div class="sg"></div><button class="pz" type="button" aria-label="Laden pauzeren of hervatten"><ha-icon icon="mdi:pause"></ha-icon></button></div>
  <div class="lblrow"><span class="lbl">Auto</span></div>
  <div class="sts">${st('odo', 'mdi:counter', 'Km-stand')}${st('cons', 'mdi:leaf', 'Verbruik')}${st('service_days', 'mdi:wrench-outline', 'Onderhoud')}</div>
  <div class="chips"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), sfill: $('.sfill'), tgt: $('.tgt'), sl: $('.sl'), sr: $('.sr'), lock: $('.cb.lk'), cstart: $('.cb[data-k="cstart"]'), cstop: $('.cb[data-k="cstop"]'), wbs: $('.wbs'), sts: Object.fromEntries($$('.st').map((b) => [b.dataset.k, b])), sg: $('.sg'), pz: $('.pz'), chips: $('.chips'), car: $('.car') };
      const e = this._el, flash = (b) => { b.classList.add('fl'); setTimeout(() => b.classList.remove('fl'), 400); };
      $('.scene').addEventListener('click', () => this._info(E.tracker));
      $('.main').addEventListener('click', () => this._info(E.soc));
      $('.soc').addEventListener('click', () => this._info(E.soc));
      e.lock.addEventListener('click', () => {
        const o = this._hass.states[E.lock];
        if (!o) return;
        if (o.state !== 'locked') { this._svc('lock', 'lock', { entity_id: E.lock }); flash(e.lock); return; }
        if (Date.now() < this._arm) { this._arm = 0; clearTimeout(this._armT); this._svc('lock', 'unlock', { entity_id: E.lock }); }
        else { this._arm = Date.now() + 3500; clearTimeout(this._armT); this._armT = setTimeout(() => { this._arm = 0; this._key = ''; this._update(); }, 3600); }
        this._key = ''; this._update();
      });
      e.cstart.addEventListener('click', () => this._clim('cstart'));
      e.cstop.addEventListener('click', () => this._clim('cstop'));
      e.sg.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) this._svc('select', 'select_option', { entity_id: E.wb_solar, option: b.dataset.o }); });
      e.pz.addEventListener('click', () => this._svc('switch', 'toggle', { entity_id: E.wb_pause }));
      Object.entries(e.sts).forEach(([k, b]) => b.addEventListener('click', () => this._info(E[k])));
      e.chips.addEventListener('click', (ev) => { const b = ev.target.closest('.chip'); if (b && b.dataset.e) this._info(b.dataset.e); });
      this._built = true;
    }

    _update() {
      const h = this._hass, c = this._config, E = this._e;
      if (!h || !c) return;
      const S = (k) => h.states[E[k]];
      const bins = OPENS.concat(WARNS).map(([k]) => this._bin(k));
      const ts = (k, f) => { const o = S(k), t = o ? Date.parse(o.state) || 0 : 0; return t && t === this._fail[f] ? 0 : t; };
      const tOn = ts('climate_start', 'cstart'), tOff = ts('climate_stop', 'cstop'), dur = (Number(c.climate_minutes) || 30) * 60000, now = Date.now();
      // tijdens het verzenden blijft de vorige stand staan tot de auto het commando heeft aangenomen
      const climLeft = (this._busy && !this._hold) || !tOn || !(this._busy === 'cstop' || tOn > tOff) || now - tOn >= dur ? 0 : Math.max(1, Math.ceil((dur - (now - tOn)) / 60000));
      clearTimeout(this._climT);
      if (climLeft) this._climT = setTimeout(() => this._update(), 20000);
      const key = Object.values(E).concat(bins).map((id) => (h.states[id] ? h.states[id].state : '-')).join('|') + '|' + (Date.now() < this._arm) + '|' + climLeft + '|' + this._busy + '|' + this._err;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const soc = num(S('soc')), range = num(S('range')), target = num(S('target')), cap = num(S('capacity'));
      const tr = S('tracker'), home = !tr || tr.state === 'home';
      const cs = has(S('charge_state')) ? S('charge_state').state : '', wbRaw = has(S('wb_status')) ? S('wb_status').state : '', wbl = wbRaw.toLowerCase();
      const power = num(S('wb_power')) || 0;
      const plugged = (has(S('plug')) && S('plug').state === 'connected') || (home && /charging|paused|scheduled|waiting|car connected|car demand/.test(wbl));
      const charging = cs === 'charging' || (home && (wbl.includes('charging') && !wbl.includes('dis') || power > 0.1));
      // tijdens een software-update meldt de auto 'ota_installation_in_progress' en is hij niet te bedienen
      const link = has(S('link')) ? S('link').state : '', ota = link === 'ota_installation_in_progress';
      const driving = !ota && ((S('engine') && S('engine').state === 'on') || link === 'car_in_use');
      const done = cs === 'done' || (soc != null && target != null && plugged && soc >= target);
      const mode = ota ? 'ota' : charging ? 'charge' : driving ? 'drive' : plugged ? (done ? 'done' : 'plug') : home ? 'home' : 'away';
      const sc = mode === 'ota' ? PUR : mode === 'charge' ? BLUE : mode === 'done' ? OK : mode === 'plug' ? TEAL : mode === 'drive' ? BLUE : OFF;
      const bc = soc == null ? OFF : soc <= 15 ? BAD : soc <= 30 ? WARN : OK;
      const wc = !wbRaw || wbl.includes('disconnected') ? OFF : wbl.includes('error') ? BAD : wbl.includes('charging') ? BLUE : wbl.includes('locked') || wbl.includes('paused') ? WARN : wbl.includes('ready') ? OK : TEAL;
      e.card.style.setProperty('--sc', sc); e.card.style.setProperty('--bc', bc); e.card.style.setProperty('--wc', wc);
      if (c.body_color) { const x = ('000000' + String(c.body_color).replace(/[^0-9a-f]/gi, '')).slice(-6); e.card.style.setProperty('--car', [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).join(',')); }
      e.card.dataset.mode = mode;
      e.card.dataset.tint = mode === 'home' || mode === 'away' ? '0' : '1';
      e.card.dataset.plug = plugged && home ? '1' : '0';
      e.card.dataset.home = home ? '1' : '0';
      e.card.dataset.awake = driving ? '1' : '0';
      e.card.dataset.clim = climLeft ? '1' : '0';
      e.name.textContent = c.name || 'Auto';
      e.pill.textContent = { ota: 'Update', charge: 'Laadt', done: 'Vol', plug: 'Aangesloten', drive: 'Rijdt', home: 'Thuis', away: 'Onderweg' }[mode];
      e.big.innerHTML = `${soc == null ? '–' : Math.round(soc)}<small>%</small>${range != null ? ` · ${nl(Math.round(range))}<small> km</small>` : ''}`;
      const lo = S('lock'), locked = lo ? lo.state === 'locked' : null, lockTxt = locked == null ? '' : locked ? 'op slot' : 'niet op slot';
      const mins = num(S('charge_time')), eta = charging && mins ? new Date(Date.now() + mins * 60000).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '';
      const where = home ? 'Thuis' : tr && !['not_home', 'unknown', 'unavailable'].includes(tr.state) ? tr.state : 'Niet thuis';
      e.sub.textContent = mode === 'ota' ? 'Software-update wordt geïnstalleerd · auto even niet te gebruiken' : mode === 'charge' ? [`Laadt met ${nl(power, 1)} kW`, eta ? `${target != null ? Math.round(target) + '% ' : 'klaar '}om ${eta}` : ''].filter(Boolean).join(' · ') : mode === 'done' ? `Geladen tot ${Math.round(soc)}% · ${lockTxt}` : mode === 'plug' ? `Aangesloten · ${wbText(wbRaw).toLowerCase()}` : mode === 'drive' ? 'Onderweg' : [where, lockTxt].filter(Boolean).join(' · ');
      if (climLeft && mode !== 'charge' && mode !== 'drive' && mode !== 'ota') e.sub.textContent += ' · klimaat aan';
      e.sfill.style.width = (soc == null ? 0 : clamp(soc, 0, 100)) + '%';
      e.sfill.style.opacity = soc ? 1 : 0;
      e.tgt.style.left = (target == null ? 100 : clamp(target, 0, 100)) + '%';
      e.tgt.style.display = target == null || target >= 100 ? 'none' : '';
      e.sl.textContent = soc != null && cap ? `Accu · ${nl((soc / 100) * cap, 1)} kWh` : 'Accu';
      e.sr.textContent = target != null ? `doel ${Math.round(target)}%` : '';
      e.car.style.opacity = ota ? .75 : 1;
      // knoppen
      const armed = Date.now() < this._arm, lk = e.lock, li = locked === false ? 'mdi:lock-open-variant' : 'mdi:lock';
      lk.dataset.s = locked == null ? '' : locked ? 'locked' : 'unlocked';
      lk.querySelector('span').textContent = locked == null ? 'Slot' : !locked ? 'Op slot doen' : armed ? 'Ontgrendelen?' : 'Op slot';
      lk.classList.toggle('arm', armed && locked === true);
      lk.toggleAttribute('disabled', !lo || lo.state === 'unavailable' || ota);
      if (lk.querySelector('ha-icon').getAttribute('icon') !== li) { lk.querySelector('ha-icon').setAttribute('icon', li); lk.querySelector('ha-icon').icon = li; }
      e.cstart.toggleAttribute('disabled', !S('climate_start') || S('climate_start').state === 'unavailable' || ota);
      e.cstop.toggleAttribute('disabled', !S('climate_stop') || S('climate_stop').state === 'unavailable' || ota);
      [['cstart', 'Klimaat aan'], ['cstop', 'Klimaat uit']].forEach(([k, t]) => {
        const b = e[k], busy = this._busy === k, err = this._err === k, on = k === 'cstart' && !!climLeft && !busy && !err;
        b.classList.toggle('busy', busy); b.classList.toggle('err', err); b.classList.toggle('on', on);
        b.querySelector('span').textContent = busy ? 'Verzenden…' : err ? 'Mislukt' : on ? `Aan · ${climLeft} min` : t;
      });
      // laadpaal
      e.wbs.textContent = wbText(wbRaw);
      const set = (k, v, unit, sub, on) => { const b = e.sts[k]; b.querySelector('.sv').innerHTML = `${v}${unit ? `<small>${unit}</small>` : ''}`; b.querySelector('.ss').textContent = sub || ''; b.dataset.on = on ? '1' : '0'; };
      const cur = num(S('wb_current')), en = num(S('wb_energy')), ar = num(S('wb_range'));
      set('wb_power', nl(power, power >= 10 || power === 0 ? 0 : 1), 'kW', eta ? `klaar om ${eta}` : cur != null ? `max ${Math.round(cur)} A` : '', charging);
      set('wb_energy', en == null ? '–' : nl(en, en >= 100 || en === 0 ? 0 : 1), 'kWh', ar ? `+${nl(Math.round(ar))} km bereik` : 'deze sessie', false);
      const need = soc != null && target != null && cap ? Math.max(0, ((target - soc) / 100) * cap) : null;
      set('target', need == null ? '–' : nl(need, need >= 10 || need === 0 ? 0 : 1), 'kWh', target != null ? (need === 0 ? `doel ${Math.round(target)}% gehaald` : `naar ${Math.round(target)}%`) : '', false);
      const so = S('wb_solar'), opts = (so && so.attributes.options) || [];
      e.sg.parentNode.style.display = so ? '' : 'none';
      e.sg.innerHTML = opts.map((o) => `<button type="button" data-o="${esc(o)}" class="${so.state === o ? 'on' : ''}">${o !== 'off' ? `<ha-icon icon="${o === 'full_solar' ? 'mdi:white-balance-sunny' : 'mdi:leaf'}"></ha-icon>` : ''}${esc(o === 'off' ? 'Zon uit' : SOLAR[o] || o)}</button>`).join('');
      const po = S('wb_pause'), pok = !!po && ['on', 'off'].includes(po.state), pi = pok && po.state === 'off' ? 'mdi:play' : 'mdi:pause';
      e.pz.toggleAttribute('disabled', !pok);
      if (e.pz.querySelector('ha-icon').getAttribute('icon') !== pi) { e.pz.querySelector('ha-icon').setAttribute('icon', pi); e.pz.querySelector('ha-icon').icon = pi; }
      // auto
      const odo = num(S('odo')), cons = num(S('cons')), sd = num(S('service_days')), sk = num(S('service_km')), sv = has(S('service')) ? S('service').state : 'no_warning';
      set('odo', odo == null ? '–' : nl(Math.round(odo)), 'km', '', false);
      set('cons', cons == null ? '–' : nl(cons, 1), '', 'kWh per 100 km', false);
      set('service_days', sd == null ? '–' : sd > 60 ? nl(Math.round(sd / 30.4)) : nl(Math.round(sd)), sd == null ? '' : sd > 60 ? 'mnd' : 'd', sk != null ? `of ${nl(Math.round(sk))} km` : '', false);
      // meldingen
      const isOn = (k) => { const o = h.states[this._bin(k)]; return !!o && o.state === 'on'; };
      const open = OPENS.filter(([k]) => isOn(k) && !(k === 'tankdop' && plugged)), bad = WARNS.filter(([k]) => isOn(k));
      const chip = (cls, icon, text, id) => `<button class="chip ${cls}" type="button"${id ? ` data-e="${esc(id)}"` : ''}><ha-icon icon="${icon}"></ha-icon>${esc(text)}</button>`;
      const svc = sv !== 'no_warning' ? chip('bad', 'mdi:wrench', 'Onderhoud nodig', E.service) : '';
      const lnk = link === 'no_internet' ? chip('open', 'mdi:wifi-off', 'Auto niet bereikbaar', E.link) : link === 'power_saving_mode' ? chip('open', 'mdi:sleep', 'Auto in energiebesparing', E.link) : '';
      e.chips.innerHTML = open.map(([k, t]) => chip('open', k.startsWith('raam') ? 'mdi:car-door' : 'mdi:car-door', `${t} open`, this._bin(k))).join('') + bad.map(([k, t]) => chip('bad', 'mdi:alert-circle-outline', k.startsWith('wiel') ? `${t}: spanning` : `${t} bijvullen`, this._bin(k))).join('') + svc + lnk || chip('ok', 'mdi:check-circle-outline', 'Alles dicht, geen meldingen', '');
    }
  }

  if (!customElements.get('ev-car-card')) {
    customElements.define('ev-car-card', EvCarCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'ev-car-card', name: 'Auto-tegel', description: 'Elektrische auto met laadpaal: accu, bereik, laden, bediening en meldingen.' });
  }
})();

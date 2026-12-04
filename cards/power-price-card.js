/* Stroomprijs-tegel: prijs per kwartier, goedkoopste en duurste momenten en de kosten, met batterijsturing van Home Battery Control. v1.4.3 */
(() => {
  const setH = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; } };
  const LOW = '46,184,114', MID = '245,166,35', HIGH = '229,72,77', GRID = '99,125,255';
  const COL = { low: LOW, mid: MID, high: HIGH };
  const STRATS = {
    'Self-consumption': ['Zelfverbruik', 'mdi:home-battery-outline'], Dynamic: ['Dynamisch', 'mdi:chart-timeline-variant-shimmer'], Timed: ['Tijdschema', 'mdi:clock-outline'],
    Charge: ['Laden', 'mdi:battery-charging-high'], 'Charge PV': ['Laden zon', 'mdi:solar-power-variant'], Sell: ['Verkopen', 'mdi:transmission-tower-export'],
    'Zero import': ['Nul afname', 'mdi:transmission-tower-off'], 'Standby / peak shave': ['Stand-by', 'mdi:pause-circle-outline'], 'Full stop': ['Stop', 'mdi:stop-circle-outline'],
  };
  const ORDER = Object.keys(STRATS);
  const sLbl = (v) => (STRATS[v] ? STRATS[v][0] : String(v || ''));
  const nl = (v, d) => v.toFixed(d).replace('.', ',');
  const eur = (v, d) => (v == null || isNaN(v) ? '–' : (v < 0 ? '−' : '') + '€ ' + nl(Math.abs(v), d == null ? 2 : d));
  const fW = (p) => { const a = Math.abs(p); return a >= 9950 ? nl(a / 1000, 1) + ' kW' : a >= 1000 ? nl(a / 1000, 2) + ' kW' : Math.round(a) + ' W'; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hhmm = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const pol = (cx, cy, r, deg) => { const a = deg * Math.PI / 180; return [(cx + r * Math.cos(a)).toFixed(2), (cy - r * Math.sin(a)).toFixed(2)]; };
  const arc = (a0, a1) => { const p0 = pol(60, 72, 42, a0), p1 = pol(60, 72, 42, a1); return `M${p0[0]} ${p0[1]}A42 42 0 0 1 ${p1[0]} ${p1[1]}`; };

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <path class="seg s-low" d="${arc(180, 123)}"/><path class="seg s-mid" d="${arc(118, 62)}"/><path class="seg s-high" d="${arc(57, 0)}"/>
  <g class="needle"><path d="M60 72L27 72" /><circle cx="60" cy="72" r="7.500"/><path class="bolt" d="M61.600 66.500l-5 6.300h3.300l-1.400 4.700 5-6.300h-3.300z"/></g>
  <text class="rl" x="18" y="92" text-anchor="middle"></text><text class="rh" x="102" y="92" text-anchor="middle"></text>
  <text class="rc" x="60" y="104" text-anchor="middle"></text>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${MID};--low:${LOW};--mid:${MID};--high:${HIGH};--grid:${GRID};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-lvl="low"]{--sc:${LOW}}
ha-card[data-lvl="high"]{--sc:${HIGH}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(120deg,rgba(var(--sc),.17),transparent 62%);transition:background .6s}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.big span{font-size:15px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:4px}
.cst{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;min-width:0;position:relative}
.cst button{min-width:0;border-radius:12px;background:var(--chip);padding:6px 10px 7px;display:flex;flex-direction:column;line-height:1.15;transition:transform .1s}
.cst button:active{transform:scale(.97)}
.cst small{font-size:10.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cst button.bk{background:rgba(var(--low),.14)}
.cst button.bk b{color:rgb(var(--low))}
.cst em{font-style:normal;font-size:10.5px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap}
.cst b{font-size:15px;font-weight:700;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis}
.cst[hidden],.cst [hidden],.stats[hidden],.lbl.solo[hidden]{display:none!important}
.sub b{font-weight:700;color:var(--primary-text-color)}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 -4px 2px;min-height:24px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbl.solo{margin:2px 2px -4px}
.seg2{display:flex;gap:2px;padding:2px;border-radius:13px;background:var(--chip)}
.seg2 button{height:22px;padding:0 10px;border-radius:11px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);transition:background .25s,color .25s}
.seg2 button.on{background:var(--card-background-color,#fff);color:var(--primary-text-color);box-shadow:0 1px 2px rgba(0,0,0,.14)}
.chart{border-radius:14px;background:var(--chip);padding:6px 4px 2px;position:relative}
.chart svg{display:block;width:100%;height:auto;overflow:visible}
.cvb{position:relative;width:100%}
.cvb>svg{position:absolute;inset:0;width:100%;height:100%}
.none{font-size:12.5px;color:var(--secondary-text-color);text-align:center;padding:44px 16px 48px;line-height:1.4}
.gl{stroke:color-mix(in srgb,var(--secondary-text-color) 22%,transparent);stroke-width:1;stroke-dasharray:2 4}
.gt{font-size:9.5px;font-weight:600;fill:var(--secondary-text-color)}
.xt{font-size:9.5px;font-weight:500;fill:var(--secondary-text-color);text-anchor:middle}
.avg{stroke:var(--primary-text-color);stroke-width:1;stroke-dasharray:4 3;opacity:.5}
.avb{fill:var(--card-background-color,#fff);opacity:.92}
.avt{font-size:9px;font-weight:700;fill:var(--primary-text-color);text-anchor:middle}
.ref{stroke:rgb(var(--grid));stroke-width:1.6}
.rfb{fill:rgb(var(--grid))}
.rft{font-size:9px;font-weight:700;fill:#fff;text-anchor:middle}
.b{fill:rgb(var(--c))}
.b.past{opacity:.38}
.b.cur{stroke:var(--primary-text-color);stroke-width:1.1}
.nowl{stroke:var(--primary-text-color);stroke-width:1;stroke-dasharray:2 3;opacity:.55}
.nowt{font-size:9.5px;font-weight:700;fill:var(--primary-text-color);text-anchor:middle}
.chg{fill:rgba(var(--low),.13)}
.chb{fill:rgb(var(--low))}
.chb.now{animation:pp-pulse 1.6s ease-in-out infinite}
.chi{fill:none;stroke:#fff;stroke-width:1.3;stroke-linejoin:round}
.chi.cap{fill:#fff;stroke:none}
.chz{fill:#fff}
@keyframes pp-pulse{0%,100%{opacity:1}50%{opacity:.55}}
.wl{stroke:rgb(var(--low));stroke-width:3;stroke-linecap:round}
.wh{stroke:rgb(var(--high));stroke-width:3;stroke-linecap:round}
.wins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.win{min-height:46px;border-radius:12px;background:rgba(var(--c),.14);display:flex;align-items:center;gap:8px;padding:5px 8px 5px 6px;min-width:0;--c:var(--low)}
.win.hi{--c:var(--high)}
.wi{flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:rgba(var(--c),.2);color:rgb(var(--c));display:flex;align-items:center;justify-content:center}
.wi ha-icon{--mdc-icon-size:18px;display:flex}
.wx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.wk{font-size:10.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wv{font-size:13.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums}
.ws{font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.st{min-height:46px;border-radius:12px;background:var(--chip);display:flex;align-items:center;gap:8px;padding:5px 8px 5px 6px;min-width:0;transition:transform .1s}
.st:active{transform:scale(.98)}
.sti{flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:rgba(var(--grid),.18);color:rgb(var(--grid));display:flex;align-items:center;justify-content:center}
.sti ha-icon{--mdc-icon-size:18px;display:flex}
.stx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.stv{font-size:14px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.sts{font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* meter */
.seg{fill:none;stroke-width:11;opacity:.28;transition:opacity .6s}
.s-low{stroke:rgb(var(--low))}.s-mid{stroke:rgb(var(--mid))}.s-high{stroke:rgb(var(--high))}
ha-card[data-lvl="low"] .s-low,ha-card[data-lvl="mid"] .s-mid,ha-card[data-lvl="high"] .s-high{opacity:1}
.needle{transform-origin:60px 72px;transform:rotate(var(--a,90deg));transition:transform 1.2s cubic-bezier(.3,1.4,.5,1)}
.needle>path:first-child{stroke:var(--primary-text-color);stroke-width:3.4;stroke-linecap:round}
.needle circle{fill:var(--primary-text-color)}
.bolt{fill:var(--card-background-color,#fff);transform-origin:60px 72px;transform:rotate(calc(-1 * var(--a,90deg)))}
.rl,.rh{font-size:9px;font-weight:600;fill:var(--secondary-text-color)}
.rc{font-size:8.5px;font-weight:600;fill:var(--secondary-text-color);letter-spacing:.04em}
.hbc{display:flex;flex-direction:column;gap:8px;position:relative}
.hbc .hb-hrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px -2px}
.hbc .hb-hl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.hbc .hb-hn{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap}
.hbc .hb-hn i{width:7px;height:7px;border-radius:50%;background:rgb(var(--hc,46,184,114))}
.hbc .hb-chips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.hbc .hb-ch{height:40px;border:0;border-radius:12px;background:color-mix(in srgb,var(--secondary-text-color) 12%,transparent);display:flex;align-items:center;justify-content:center;gap:6px;padding:0 6px;font:inherit;font-size:12px;font-weight:600;color:var(--primary-text-color);min-width:0;cursor:pointer;transition:transform .1s,background .2s,color .2s}
.hbc .hb-ch ha-icon{flex:0 0 auto;--mdc-icon-size:17px;display:flex;color:var(--secondary-text-color)}
.hbc .hb-ch span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hbc .hb-ch:active{transform:scale(.96)}
.hbc .hb-ch.on{background:rgba(46,184,114,.2);color:rgb(30,150,90);box-shadow:inset 0 0 0 1.5px rgba(46,184,114,.75)}
.hbc .hb-ch.on ha-icon{color:rgb(46,184,114)}
.hbc .hb-ch.arm{background:rgb(46,184,114);color:#fff}
.hbc .hb-ch.arm ha-icon{color:#fff}
.hbc .hb-sl{border-radius:12px;background:color-mix(in srgb,var(--secondary-text-color) 12%,transparent);padding:9px 12px 10px;display:flex;flex-direction:column;gap:6px}
.hbc .hb-st{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.hbc .hb-sk{font-size:12.5px;font-weight:600;color:var(--primary-text-color)}
.hbc .hb-sv{font-size:15px;font-weight:700;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.hbc .hb-sv small{font-size:11px;font-weight:600;color:var(--secondary-text-color);margin-left:2px}
.hbc .hb-tr{position:relative;height:28px;touch-action:none;cursor:pointer}
.hbc .hb-tb{position:absolute;left:0;right:0;top:12px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--secondary-text-color) 22%,transparent)}
.hbc .hb-tf{position:absolute;left:0;top:12px;height:5px;border-radius:3px;background:rgb(46,184,114)}
.hbc .hb-tk{position:absolute;top:5px;width:19px;height:19px;margin-left:-9.5px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);border:2px solid rgb(46,184,114);box-sizing:border-box}
.hbc .hb-tm{position:absolute;top:6px;width:2px;height:17px;margin-left:-1px;border-radius:1px;background:var(--primary-text-color);opacity:.55}
.hbc .hb-tml{position:absolute;top:-8px;transform:translateX(-50%);font-size:9.5px;font-weight:700;color:var(--secondary-text-color);white-space:nowrap}
.hbc .hb-ts{display:flex;justify-content:space-between;font-size:10.5px;color:var(--secondary-text-color);font-variant-numeric:tabular-nums;margin-top:-4px}
.hbc .hb-hint{font-size:11.5px;line-height:1.35;color:var(--secondary-text-color);display:flex;gap:6px;align-items:flex-start}
.hbc .hb-hint ha-icon{--mdc-icon-size:15px;flex:0 0 auto;display:flex;margin-top:1px}
.hbc .hb-hint.ok ha-icon{color:rgb(46,184,114)}
.hbc .hb-hint.no ha-icon{color:rgb(245,166,35)}
.hbc[hidden],.hbc [hidden]{display:none!important}
.hbc .hb-tk{transition:left .15s}.hbc .hb-tr.drag .hb-tk{transition:none}
.hbc .hb-tr:focus-visible{outline:2px solid rgb(46,184,114);outline-offset:3px;border-radius:6px}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:27px}.dot{display:none}.pill{padding:5px 8px}}
@media (prefers-reduced-motion:reduce){.needle{transition:none}.chb.now{animation:none}}
`;

  class PowerPriceCard extends HTMLElement {
    static getStubConfig() { return { name: 'Stroomprijs', prices: '' }; }

    setConfig(config) {
      if (!config || !config.prices) throw new Error('Geef de sensor met de kwartierprijzen op (prices)');
      this._config = { window_hours: 3, peak_hours: 1, ...config };
      const bd = { marks: 'sensor.hbc_energy_prices_data', strategy: 'input_select.house_battery_strategy', cheap: 'input_select.house_battery_strategy_dynamic_cheapest', active: 'input_text.house_battery_strategy_active_sub_strategy', threshold: 'input_number.house_battery_strategy_dynamic_threshold_delta', controls: true, min: 10, max: 20 };
      this._bat = config.battery ? { ...bd, ...(typeof config.battery === 'object' ? config.battery : {}) } : null;
      this._built = false;
      this._key = '';
      this._tab = 'today';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    disconnectedCallback() { clearTimeout(this._hbT); if (this._hb) this._hb.arm = null; }

    getCardSize() { return 9; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _now() { return this._config.now ? new Date(this._config.now) : new Date(); }

    _num(id) { const o = id && this._hass.states[id]; const v = o ? parseFloat(o.state) : NaN; return isNaN(v) ? null : v; }

    _pw(id) { const o = id && this._hass.states[id]; if (!o) return null; const v = parseFloat(o.state); if (isNaN(v)) return null; return (o.attributes.unit_of_measurement || '').toLowerCase() === 'kw' ? v * 1000 : v; }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _list(key) {
      const o = this._hass.states[this._config.prices], raw = o && o.attributes && o.attributes[key];
      if (!Array.isArray(raw)) return [];
      return raw.map((x) => ({ s: new Date(x.start).getTime(), e: new Date(x.end).getTime(), v: parseFloat(x.value) })).filter((x) => !isNaN(x.s) && !isNaN(x.v)).sort((a, b) => a.s - b.s);
    }

    // goedkoopste of duurste aaneengesloten blok van 'hours' uur
    _window(list, hours, sign) {
      if (!list.length) return null;
      const step = (list[0].e - list[0].s) || 900000, n = Math.max(1, Math.min(list.length, Math.round(hours * 3600000 / step)));
      let best = null, sum = 0;
      for (let i = 0; i < list.length; i += 1) {
        sum += list[i].v;
        if (i >= n) sum -= list[i - n].v;
        if (i >= n - 1 && (best == null || sign * (sum / n) < sign * best.avg)) best = { s: list[i - n + 1].s, e: list[i].e, avg: sum / n };
      }
      return best;
    }

    // laadblokken van Home Battery Control (strategie Dynamic, goedkope kwartieren)
    _charge() {
      const B = this._bat, h = this._hass;
      if (!B) return { blocks: [], active: false };
      const st = h.states[B.strategy], ch = h.states[B.cheap], mo = h.states[B.marks], ac = h.states[B.active];
      if (!st || st.state !== 'Dynamic' || !ch || !/^charge/i.test(ch.state) || !mo) return { blocks: [], active: false };
      const marks = Array.isArray(mo.attributes.marks) ? mo.attributes.marks : [];
      const out = [];
      marks.filter((m) => String(m.mark).toLowerCase() === 'low').map((m) => ({ s: new Date(m.start).getTime(), e: new Date(m.end).getTime() })).filter((m) => !isNaN(m.s) && !isNaN(m.e)).sort((a, b) => a.s - b.s)
        .forEach((m) => { const l = out[out.length - 1]; if (l && m.s <= l.e) l.e = Math.max(l.e, m.e); else out.push({ ...m }); });
      return { blocks: out, active: !!ac && /^charge/i.test(ac.state) };
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const stat = (k, icon) => `<button class="st" type="button" data-k="${k}"><span class="sti"><ha-icon icon="${icon}"></ha-icon></span><span class="stx"><span class="stv"></span><span class="sts"></span></span></button>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-lvl="mid">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  <div class="cst" hidden><button type="button" data-k="day"><small>Kosten vandaag</small><b></b></button><button type="button" data-k="back" class="bk"><small>Teruggeleverd</small><b></b></button><button type="button" data-k="month"><small>Kosten maand</small><b></b></button></div>
  <div class="lblrow"><span class="lbl cl"></span><span class="seg2"><button type="button" data-t="today" class="on">Vandaag</button><button type="button" data-t="tomorrow">Morgen</button></span></div>
  <div class="chart"><div class="cvb"></div></div>
  <div class="wins">
    <div class="win lo"><span class="wi"><ha-icon icon="mdi:arrow-down-bold"></ha-icon></span><span class="wx"><span class="wk"></span><span class="wv"></span><span class="ws"></span></span></div>
    <div class="win hi"><span class="wi"><ha-icon icon="mdi:arrow-up-bold"></ha-icon></span><span class="wx"><span class="wk"></span><span class="wv"></span><span class="ws"></span></span></div>
  </div>
  <div class="hbc" hidden>
    <div class="hb-hrow"><span class="hb-hl">Batterijsturing</span><span class="hb-hn"><i></i><span class="hb-now"></span></span></div>
    <div class="hb-chips"></div>
    <div class="hb-sl">
      <div class="hb-st"><span class="hb-sk">Min. prijsverschil</span><span class="hb-sv"><b class="hb-val"></b><small>ct</small></span></div>
      <div class="hb-tr" role="slider" tabindex="0" aria-label="Minimaal prijsverschil"><div class="hb-tb"></div><div class="hb-tf"></div><div class="hb-tm"></div><div class="hb-tml"></div><div class="hb-tk"></div></div>
      <div class="hb-ts"><span class="hb-t0"></span><span class="hb-t1"></span><span class="hb-t2"></span></div>
      <div class="hb-hint"><ha-icon icon="mdi:information-outline"></ha-icon><span></span></div>
    </div>
    <div class="hb-hint hb-off"><ha-icon icon="mdi:information-outline"></ha-icon><span>Min. prijsverschil hoort bij Dynamisch</span></div>
  </div>
  <div class="lbl solo">Kosten</div>
  <div class="stats">${stat('day', 'mdi:calendar-today')}${stat('month', 'mdi:calendar-month')}${stat('back', 'mdi:transmission-tower-export')}${stat('now', 'mdi:flash')}</div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), cl: $('.cl'), chart: $('.chart'), cvb: $('.cvb'), seg: $$('.seg2 button'), needle: $('.needle'), rl: $('.rl'), rh: $('.rh'), rc: $('.rc'),
        lo: ['.wk', '.wv', '.ws'].map((s) => $('.win.lo ' + s)), hi: ['.wk', '.wv', '.ws'].map((s) => $('.win.hi ' + s)), wins: $('.wins'), st: {} };
      $$('.st').forEach((b) => { this._el.st[b.dataset.k] = [b.querySelector('.stv'), b.querySelector('.sts'), b]; });
      this._el.seg.forEach((b) => b.addEventListener('click', () => { this._tab = b.dataset.t; this._key = ''; this._update(); }));
      $('.top').addEventListener('click', () => this._info(c.price || c.prices));
      this._el.chart.addEventListener('click', () => this._info(c.prices));
      const smap = { day: c.cost_today, month: c.cost_month, back: c.export_today, now: c.power };
      $$('.st').forEach((b) => b.addEventListener('click', () => this._info(smap[b.dataset.k])));
      const cmap = { day: c.cost_today, month: c.cost_month, back: c.reward_today || c.export_today };
      $$('.cst button').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); this._info(cmap[b.dataset.k]); }));
      this._hbBuild();
      this._built = true;
    }

    // batterijsturing: strategie kiezen (twee tikken) en het minimale prijsverschil
    _hbBuild() {
      const $ = (s) => this.shadowRoot.querySelector(s);
      const H = this._hb = { box: $('.hbc'), now: $('.hb-now'), chips: $('.hb-chips'), sl: $('.hb-sl'), off: $('.hb-off'), val: $('.hb-val'), tr: $('.hb-tr'), tf: $('.hb-tf'), tk: $('.hb-tk'), tm: $('.hb-tm'), tml: $('.hb-tml'),
        t: [$('.hb-t0'), $('.hb-t1'), $('.hb-t2')], hint: $('.hb-sl .hb-hint'), drag: null, arm: null, opts: '' };
      H.chips.addEventListener('click', (ev) => {
        const b = ev.target.closest('.hb-ch'), B = this._bat;
        if (!b || !B) return;
        ev.stopPropagation();
        const v = b.dataset.v, cur = this._hass.states[B.strategy];
        if (!cur || cur.state === v) return;
        clearTimeout(this._hbT);
        if (H.arm === v) { H.arm = null; this._hass.callService('input_select', 'select_option', { entity_id: B.strategy, option: v }); }
        else { H.arm = v; this._hbT = setTimeout(() => { H.arm = null; this._key = ''; this._update(); }, 3500); }
        this._key = ''; this._update();
      });
      const lim = () => { const B = this._bat, o = this._hass.states[B.threshold], a = (o && o.attributes) || {}; return [Math.max(B.min, a.min != null ? +a.min : -1e9), Math.min(B.max, a.max != null ? +a.max : 1e9), +(a.step || 1)]; };
      const at = (x) => { const [mn, mx, st] = lim(), r = H.tr.getBoundingClientRect(); const f = clamp((x - r.left) / (r.width || 1), 0, 1); return clamp(Math.round((mn + f * (mx - mn)) / st) * st, mn, mx); };
      const commit = (v) => { const o = this._hass.states[this._bat.threshold]; if (o && parseFloat(o.state) !== v) this._hass.callService('input_number', 'set_value', { entity_id: this._bat.threshold, value: v }); };
      H.tr.addEventListener('pointerdown', (ev) => { ev.preventDefault(); H.tr.setPointerCapture(ev.pointerId); H.drag = at(ev.clientX); H.tr.classList.add('drag'); this._hbSlider(); });
      H.tr.addEventListener('pointermove', (ev) => { if (H.drag == null) return; H.drag = at(ev.clientX); this._hbSlider(); });
      const end = () => { if (H.drag == null) return; const v = H.drag; H.tr.classList.remove('drag'); H.pend = v; H.drag = null; commit(v); this._hbSlider(); };
      H.tr.addEventListener('pointerup', end);
      H.tr.addEventListener('pointercancel', end);
      H.tr.addEventListener('click', (ev) => ev.stopPropagation());
      H.tr.addEventListener('keydown', (ev) => {
        const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
        if (!d) return;
        ev.preventDefault();
        const [mn, mx, st] = lim(), o = this._hass.states[this._bat.threshold], cur = H.pend != null ? H.pend : parseFloat(o && o.state);
        const v = clamp((isNaN(cur) ? mn : cur) + d * st, mn, mx); H.pend = v; commit(v); this._hbSlider();
      });
    }

    _hbSlider() {
      const H = this._hb, B = this._bat, o = B && this._hass.states[B.threshold];
      if (!H || !o) return;
      const a = o.attributes || {}, mn = Math.max(B.min, a.min != null ? +a.min : -1e9), mx = Math.min(B.max, a.max != null ? +a.max : 1e9);
      const real = parseFloat(o.state);
      if (H.pend != null && real === H.pend) H.pend = null;
      const v = H.drag != null ? H.drag : H.pend != null ? H.pend : real;
      const pct = (x) => (mx > mn ? (clamp(x, mn, mx) - mn) / (mx - mn) * 100 : 0).toFixed(1) + '%';
      H.val.textContent = isNaN(v) ? '–' : Math.round(v);
      H.tf.style.width = isNaN(v) ? '0%' : pct(v);
      H.tk.style.left = isNaN(v) ? '0%' : pct(v);
      H.tr.setAttribute('aria-valuemin', mn); H.tr.setAttribute('aria-valuemax', mx); H.tr.setAttribute('aria-valuenow', isNaN(v) ? '' : v);
      H.t[0].textContent = `${mn} ct`; H.t[1].textContent = `${Math.round((mn + mx) / 2)} ct`; H.t[2].textContent = `${mx} ct`;
    }

    _hbUpdate() {
      const H = this._hb, B = this._bat, h = this._hass;
      const so = B && h.states[B.strategy];
      const show = !!(B && B.controls !== false && so);
      H.box.hidden = !show;
      if (!show) return;
      const opts = (so.attributes.options || []).slice().sort((a, b) => (ORDER.indexOf(a) < 0 ? 99 : ORDER.indexOf(a)) - (ORDER.indexOf(b) < 0 ? 99 : ORDER.indexOf(b)));
      if (H.opts !== opts.join('|')) {
        H.opts = opts.join('|');
        setH(H.chips, opts.map((v) => `<button class="hb-ch" type="button" data-v="${String(v).replace(/"/g, '&quot;')}"><ha-icon icon="${STRATS[v] ? STRATS[v][1] : 'mdi:battery'}"></ha-icon><span></span></button>`).join(''));
      }
      if (H.arm && (H.arm === so.state || !opts.includes(H.arm))) H.arm = null;
      [...H.chips.children].forEach((b) => {
        const v = b.dataset.v;
        b.classList.toggle('on', v === so.state);
        b.classList.toggle('arm', v === H.arm);
        b.querySelector('span').textContent = v === H.arm ? 'Zeker?' : sLbl(v);
        b.title = v === so.state ? 'Actief' : `Tik twee keer voor ${sLbl(v)}`;
      });
      const ao = h.states[B.active];
      H.now.textContent = ao && ao.state && !['unknown', 'unavailable', ''].includes(ao.state) ? `nu ${sLbl(ao.state)}` : '';
      const dyn = so.state === 'Dynamic' && !!h.states[B.threshold];
      H.sl.hidden = !dyn; H.off.hidden = dyn || !h.states[B.threshold];
      if (!dyn) return;
      this._hbSlider();
      // prijsverschil zoals Home Battery Control het zelf berekent (gross_spread); 0 of leeg = geen plan, dan geen getal tonen
      const mo = h.states[B.marks], nt = this._now().getTime();
      const gs = mo ? parseFloat(mo.attributes.gross_spread) : NaN;
      const sp = !isNaN(gs) && gs > 0 ? Math.round(gs) : null;
      const o = h.states[B.threshold], a = o.attributes || {}, mn = Math.max(B.min, a.min != null ? +a.min : -1e9), mx = Math.min(B.max, a.max != null ? +a.max : 1e9);
      const show2 = sp != null;
      const pp = show2 ? (mx > mn ? (clamp(sp, mn, mx) - mn) / (mx - mn) * 100 : 0) : 0;
      H.tm.hidden = !show2; H.tml.hidden = !show2;
      H.tm.style.left = pp.toFixed(1) + '%'; H.tml.style.left = clamp(pp, 14, 86).toFixed(1) + '%';
      H.tml.textContent = show2 ? `verschil ${sp} ct` : '';
      const chg = this._charge(), next = chg.blocks.find((b) => b.e > nt);
      const ok = !!next;
      H.hint.classList.toggle('ok', ok); H.hint.classList.toggle('no', !ok);
      const ic = ok ? 'mdi:battery-charging' : 'mdi:information-outline';
      const hi = H.hint.querySelector('ha-icon'); if (hi.getAttribute('icon') !== ic) hi.setAttribute('icon', ic);
      H.hint.querySelector('span').textContent = ok
        ? (nt >= next.s ? `Laadt nu, tot ${hhmm(next.e) === '00:00' ? '24:00' : hhmm(next.e)}` : `Laadt van ${hhmm(next.s)} tot ${hhmm(next.e) === '00:00' ? '24:00' : hhmm(next.e)}`)
        : 'Geen laadmoment gepland';
    }

    _chart(list, now, today, wLow, wHigh, ref, chg) {
      const cbs = (chg && chg.blocks) || [], dy = cbs.length ? 14 : 0;
      const W = 340, H = 132 + dy, L = 6, R = 334, T = 14 + dy, B = 104 + dy;
      const vals = list.map((p) => p.v), mn = Math.min(...vals), mx = Math.max(...vals), avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      const top = Math.ceil(Math.max(mx, ref || 0, 0.05) * 1.04 / 0.05) * 0.05, bot = mn < 0 ? Math.floor(mn / 0.05) * 0.05 : 0;
      const t0 = list[0].s, t1 = list[list.length - 1].e;
      const x = (t) => L + (clamp(t, t0, t1) - t0) / (t1 - t0) * (R - L), y = (v) => B - (clamp(v, bot, top) - bot) / (top - bot) * (B - T);
      const lvl = (v) => { const r = mx > mn ? (v - mn) / (mx - mn) : 0.5; return r < 0.34 ? LOW : r < 0.67 ? MID : HIGH; };
      const nt = now.getTime(), y0 = y(0);
      const bars = list.map((p) => {
        const x0 = x(p.s), bw = Math.max(1, x(p.e) - x0 - 0.7), yv = y(p.v), cur = today && nt >= p.s && nt < p.e;
        return `<rect class="b${today && p.e <= nt ? ' past' : ''}${cur ? ' cur' : ''}" x="${(x0 + 0.35).toFixed(2)}" y="${Math.min(yv, y0).toFixed(1)}" width="${bw.toFixed(2)}" height="${Math.max(1.5, Math.abs(y0 - yv)).toFixed(1)}" rx="1" style="--c:${lvl(p.v)}"/>`;
      }).join('');
      let xt = '';
      for (let t = t0; t <= t1; t += 6 * 3600000) { const d = new Date(t), end = t >= t1; xt += `<text class="xt" x="${clamp(x(t), 14, W - 14).toFixed(1)}" y="${H - 6}">${end ? '24' : String(d.getHours()).padStart(2, '0')}:00</text>`; }
      const mark = (w, cls) => (w ? `<path class="${cls}" d="M${(x(w.s) + 1.5).toFixed(1)} ${B + 5}H${(x(w.e) - 1.5).toFixed(1)}"/>` : '');
      const nx = x(nt), hit = cbs.some((b) => b.e > t0 && b.s < t1 && Math.abs(clamp((x(b.s) + x(b.e)) / 2, L + 14, R - 14) - nx) < 24);
      const nowm = today && nt >= t0 && nt <= t1 ? `<path class="nowl" d="M${x(nt).toFixed(1)} ${T - 3}V${B}"/>${hit ? '' : `<text class="nowt" x="${clamp(x(nt), 16, W - 16).toFixed(1)}" y="${T - 9}">nu</text>`}` : '';
      const cb = cbs.filter((b) => b.e > t0 && b.s < t1);
      const band = cb.map((b) => `<rect class="chg" x="${x(b.s).toFixed(1)}" y="${T - 5}" width="${Math.max(2, x(b.e) - x(b.s)).toFixed(1)}" height="${B - T + 5}" rx="2"/>`).join('');
      const icons = cb.map((b) => {
        const cx = clamp((x(b.s) + x(b.e)) / 2, L + 14, R - 14), cy = T - 13, on = chg.active && nt >= b.s && nt < b.e;
        return `<g><rect class="chb${on ? ' now' : ''}" x="${(cx - 13).toFixed(1)}" y="${cy - 8}" width="26" height="16" rx="8"/><rect class="chi" x="${(cx - 7.5).toFixed(1)}" y="${cy - 4.2}" width="13" height="8.4" rx="1.8"/><rect class="chi cap" x="${(cx + 5.6).toFixed(1)}" y="${cy - 2}" width="2" height="4" rx=".6"/><path class="chz" d="M${(cx + .3).toFixed(1)} ${(cy - 3.3).toFixed(1)}l-3 3.8h2.2l-.8 2.8 3-3.8h-2.2z"/></g>`;
      }).join('');
      return `<svg viewBox="0 0 ${W} ${H}" style="aspect-ratio:${W}/${H}">
        ${band}
        <path class="gl" d="M${L} ${y(top).toFixed(1)}H${R}M${L} ${y((top + bot) / 2).toFixed(1)}H${R}"/>
        ${bars}
        <path d="M${L} ${y0.toFixed(1)}H${R}" stroke="color-mix(in srgb,var(--secondary-text-color) 35%,transparent)" stroke-width="1"/>
        <path class="avg" d="M${L} ${y(avg).toFixed(1)}H${R}"/><rect class="avb" x="${R - 62}" y="${(y(avg) - 7.5).toFixed(1)}" width="60" height="15" rx="7.5"/><text class="avt" x="${R - 32}" y="${(y(avg) + 3.3).toFixed(1)}">gem. ${eur(avg, 2)}</text>
        ${ref != null ? `<path class="ref" d="M${L} ${y(ref).toFixed(1)}H${R}"/><rect class="rfb" x="${L + 2}" y="${(y(ref) - 7.5).toFixed(1)}" width="42" height="15" rx="7.5"/><text class="rft" x="${L + 23}" y="${(y(ref) + 3.3).toFixed(1)}">${eur(ref, 2)}</text>` : ''}
        <text class="gt" x="${L + 2}" y="${(y(top) + 11).toFixed(1)}">${eur(top, 2)}</text>
        ${mark(wLow, 'wl')}${mark(wHigh, 'wh')}${xt}${nowm}${icons}</svg>`;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const B = this._bat || {};
      const ids = [B.marks, B.strategy, B.cheap, B.active, B.threshold, c.prices, c.price, c.cost_today, c.reward_today, c.import_today, c.export_today, c.cost_month, c.net_month, c.power, c.hour_estimate].filter(Boolean);
      const now = this._now(), nt = now.getTime();
      const po = h.states[c.prices];
      const key = ids.map((id) => (h.states[id] ? h.states[id].state : '-')).join('|') + '|' + this._tab + '|' + Math.floor(nt / 900000) + '|' + (po ? po.last_updated : '') + '|' + (B.marks && h.states[B.marks] ? h.states[B.marks].last_updated : '') + '|' + (this._hb ? this._hb.arm + '|' + this._hb.pend : '');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el, today = this._tab === 'today';

      const lt = this._list('raw_today'), lm = this._list('raw_tomorrow');
      const curQ = lt.find((p) => nt >= p.s && nt < p.e);
      const price = this._num(c.price) != null ? this._num(c.price) : (curQ ? curQ.v : null);
      const vals = lt.map((p) => p.v), mn = vals.length ? Math.min(...vals) : null, mx = vals.length ? Math.max(...vals) : null, avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      const r = price != null && mn != null && mx > mn ? clamp((price - mn) / (mx - mn), 0, 1) : 0.5;
      const lvl = r < 0.34 ? 'low' : r < 0.67 ? 'mid' : 'high';
      e.card.dataset.lvl = lvl;
      e.needle.style.setProperty('--a', (r * 180).toFixed(1) + 'deg');
      e.rl.textContent = mn == null ? '' : nl(mn, 2);
      e.rh.textContent = mx == null ? '' : nl(mx, 2);
      e.rc.textContent = 'BEREIK VANDAAG';
      e.name.textContent = c.name || 'Stroomprijs';
      e.pill.textContent = lvl === 'low' ? 'Laag' : lvl === 'mid' ? 'Normaal' : 'Hoog';
      setH(e.big, `${eur(price, 3)}<span>/kWh</span>`);
      const diff = price != null && avg ? Math.round((price / avg - 1) * 100) : null;
      const top = c.costs === 'top' || c.costs === 'text';
      const cd = eur(this._num(c.cost_today)), cm = eur(this._num(c.cost_month));
      const cst = this.shadowRoot.querySelector('.cst');
      cst.hidden = c.costs !== 'top';
      if (c.costs === 'top') { const rw = this._num(c.reward_today); const q = (k) => cst.querySelector(`[data-k="${k}"]`); q('day').querySelector('b').textContent = cd; q('month').querySelector('b').textContent = cm; q('back').querySelector('b').textContent = rw == null ? '–' : eur(rw); q('back').hidden = !c.reward_today; cst.style.gridTemplateColumns = c.reward_today ? '' : 'repeat(2,minmax(0,1fr))'; }
      this.shadowRoot.querySelector('.stats').hidden = top; this.shadowRoot.querySelector('.lbl.solo').hidden = top;
      e.sub.hidden = c.costs === 'top';
      if (c.costs === 'top') { /* kosten staan in de knoppen */ } else if (c.costs === 'text') { e.sub.innerHTML = `Vandaag <b>${cd}</b> · maand <b>${cm}</b>`; }
      else e.sub.textContent = avg == null ? '' : diff == null || diff === 0 ? `Gelijk aan gemiddeld (${eur(avg, 3)})` : `${Math.abs(diff)}% ${diff > 0 ? 'boven' : 'onder'} gemiddeld (${eur(avg, 3)})`;

      // grafiek en blokken
      e.seg.forEach((b) => b.classList.toggle('on', b.dataset.t === this._tab));
      e.cl.textContent = today ? 'Prijs per kwartier' : 'Prijs morgen';
      const list = today ? lt : lm;
      const scope = today ? lt.filter((p) => p.e > nt) : lm;
      const rv = typeof c.reference === 'string' && isNaN(parseFloat(c.reference)) ? this._num(c.reference) : parseFloat(c.reference), ref = rv == null || isNaN(rv) ? null : rv;
      const wLow = this._window(scope, c.window_hours, 1), wHigh = this._window(scope, c.peak_hours, -1);
      if (!list.length) {
        e.cvb.style.aspectRatio = '';
        setH(e.cvb, `<div class="none">${today ? 'Geen prijzen beschikbaar' : 'De prijzen van morgen zijn er nog niet.<br>Meestal komen ze rond 13:00 binnen.'}</div>`);
        e.wins.style.display = 'none';
      } else {
        const chg0 = this._charge(), ar = `340 / ${132 + (chg0.blocks.length ? 14 : 0)}`;
        if (e.cvb.style.aspectRatio !== ar) e.cvb.style.aspectRatio = ar;
        setH(e.cvb, this._chart(list, new Date(Math.floor(nt / 60000) * 60000), today, wLow, wHigh, ref, chg0));
        e.wins.style.display = '';
        const setW = (el, label, w) => { el[0].textContent = label; el[1].textContent = w ? `${hhmm(w.s)} – ${hhmm(w.e) === '00:00' ? '24:00' : hhmm(w.e)}` : '–'; el[2].textContent = w ? `gem. ${eur(w.avg, 3)}` : ''; };
        const hrs = (n) => (n === 1 ? 'uur' : `${nl(n, Number.isInteger(n) ? 0 : 1)} uur`);
        setW(e.lo, `Goedkoopste ${hrs(c.window_hours)}`, wLow);
        setW(e.hi, `Duurste ${hrs(c.peak_hours)}`, wHigh);
      }

      this._hbUpdate();

      // kosten
      const sv = (k, a, b) => { e.st[k][0].textContent = a; e.st[k][1].textContent = b; };
      const kwh = (v) => (v == null ? null : nl(v, v >= 100 ? 0 : 1) + ' kWh');
      const imp = this._num(c.import_today), exp = this._num(c.export_today), rew = this._num(c.reward_today), net = this._num(c.net_month);
      sv('day', eur(this._num(c.cost_today)), ['vandaag', kwh(imp)].filter(Boolean).join(' · '));
      sv('month', eur(this._num(c.cost_month)), ['maand', kwh(net)].filter(Boolean).join(' · '));
      sv('back', exp == null ? '–' : kwh(exp), ['terug', rew != null ? eur(rew) : null].filter(Boolean).join(' · '));
      const pw = this._pw(c.power), est = this._num(c.hour_estimate);
      sv('now', pw == null ? '–' : fW(pw), est != null ? `nu · uur ± ${nl(est, 2)} kWh` : 'nu van het net');
      [['day', c.cost_today], ['month', c.cost_month], ['back', c.export_today], ['now', c.power]].forEach(([k, id]) => { e.st[k][2].style.display = id ? '' : 'none'; });
    }
  }

  if (!customElements.get('power-price-card')) {
    customElements.define('power-price-card', PowerPriceCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'power-price-card', name: 'Stroomprijs-tegel', description: 'Prijs per kwartier, goedkoopste en duurste momenten en de kosten.' });
  }
})();

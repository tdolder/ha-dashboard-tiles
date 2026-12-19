/* ha-dashboard-tiles: alle tegels in een bestand. Zie https://github.com/tdolder/ha-dashboard-tiles */

/* ===== battery-savings-card ===== */
/* Batterijbesparing-tegel: wat de thuisbatterijen opleveren door goedkoop te laden en duur te ontladen, inclusief het verlies (RTE), voor een of alle strategieën, met of zonder salderen. v1.3.0 */
(() => {
  const OK = '34,160,107', CH = '46,184,114', DIS = '245,140,40', OFF = '100,116,139', BAD = '229,72,77';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eur = (v, d = 2) => (v < 0 ? '− ' : '') + '€ ' + Math.abs(v).toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const kwh = (v) => v.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pr = (v) => '€ ' + v.toLocaleString('nl-NL', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const num = (o) => { const v = o ? parseFloat(o.state) : NaN; return isFinite(v) ? v : null; };
  const DAY = 864e5;
  const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  // Nederlandse namen voor de strategieën van Home Battery Control
  const SNAME = { 'Dynamic': 'Dynamisch', 'Self-consumption': 'Zelfverbruik', 'Charge PV': 'Laden met zon', 'Timed': 'Tijdgestuurd', 'Charge': 'Laden', 'Sell': 'Verkopen', 'Zero import': 'Nul-afname', 'Full stop': 'Gestopt', 'Standby / peak shave': 'Stand-by' };
  const SCOL = ['56,132,255', '245,140,40', '46,184,114', '168,85,247', '20,184,166', '229,72,77', '100,116,139'];

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="bs-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfc"/><stop offset="1" stop-color="#dde1e5"/></linearGradient>
    <clipPath id="bs-clip"><rect x="30" y="34" width="40" height="58" rx="5"/></clipPath>
  </defs>
  <ellipse cx="54" cy="104" rx="40" ry="4" fill="#000" opacity=".1"/>
  <rect x="42" y="20" width="16" height="8" rx="2.5" fill="#aeb4bd"/>
  <rect x="24" y="26" width="52" height="74" rx="10" fill="url(#bs-body)" stroke="#c6cbd2"/>
  <rect x="30" y="34" width="40" height="58" rx="5" fill="#1d2127"/>
  <g clip-path="url(#bs-clip)"><g class="fill"><rect class="lvl" x="30" y="0" width="40" height="60"/><path class="wave" d="M30 0q5-3 10 0t10 0 10 0 10 0v4H30z"/></g></g>
  <path class="bolt" d="M52 41l-7 12.5h5.5l-2.3 9.5 7.8-13.3h-5.5z"/>
  <text class="socv" x="50" y="78" text-anchor="middle"></text>
  <g class="arr in"><path d="M8 40v26"/><path d="M3 60l5 7 5-7"/></g>
  <g class="arr out"><path d="M92 66V40"/><path d="M87 46l5-7 5 7"/></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OK};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(120deg,rgba(var(--sc),.15),transparent 62%)}
.top{display:flex;gap:14px;min-height:108px;position:relative}
.art{flex:0 0 auto;height:108px;aspect-ratio:120/112;align-self:center}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.big small{font-size:14px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:6px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub b{font-weight:600;color:var(--primary-text-color)}
.lbl{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 2px -4px}
.lbl span:last-child{letter-spacing:0;text-transform:none;font-weight:500}
.chart{position:relative;border-radius:12px;background:var(--chip);padding:8px 8px 4px}
.chart svg{display:block;width:100%;height:auto;overflow:visible}
.chart .pl{fill:none;stroke:color-mix(in srgb,var(--primary-text-color) 55%,transparent);stroke-width:1.4;stroke-linejoin:round}
.chart .pe{fill:none;stroke:color-mix(in srgb,var(--primary-text-color) 40%,transparent);stroke-width:1.2;stroke-dasharray:3 2}
.chart .ch{fill:rgb(${CH})}
.chart .dis{fill:rgb(${DIS})}
.chart .ax{stroke:color-mix(in srgb,var(--secondary-text-color) 35%,transparent);stroke-width:1}
.chart .now{stroke:var(--primary-text-color);stroke-width:1;stroke-dasharray:2 2;opacity:.6}
.chart text{font-size:9px;fill:var(--secondary-text-color);font-family:inherit}
.leg{display:flex;gap:12px;justify-content:center;font-size:10.5px;color:var(--secondary-text-color);padding:2px 0 2px}
.leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.calc{border-radius:12px;background:var(--chip);padding:8px 12px;display:flex;flex-direction:column;gap:5px;font-variant-numeric:tabular-nums}
.row{display:flex;align-items:baseline;gap:8px;font-size:12.5px;color:var(--secondary-text-color);min-width:0}
.row .k{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .k b{font-weight:600;color:var(--primary-text-color)}
.row .v{flex:0 0 auto;font-weight:600;color:var(--primary-text-color)}
.row.tot{border-top:1px solid color-mix(in srgb,var(--secondary-text-color) 25%,transparent);padding-top:6px;margin-top:1px;font-size:13.5px}
.row.tot .v{color:rgb(var(--sc))}
.row.loss{font-size:11.5px}
.row.loss .v{color:var(--secondary-text-color);font-weight:500}
.per{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.pc{border-radius:12px;background:var(--chip);padding:8px 10px 9px;min-width:0}
.pc .pk{font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap}
.pc .pv{font-size:18px;line-height:1.2;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.pc .ps{font-size:10.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[hidden]{display:none!important}
.strat{border-radius:12px;background:var(--chip);padding:8px 12px 9px;display:flex;flex-direction:column;gap:6px}
.strat .sh{font-size:11.5px;font-weight:600;color:var(--secondary-text-color)}
.sbar{display:flex;height:6px;border-radius:3px;overflow:hidden;gap:2px}
.sbar i{display:block;height:100%}
.slist{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--secondary-text-color);font-variant-numeric:tabular-nums}
.slist span{display:flex;align-items:center;gap:5px;white-space:nowrap}
.slist i{width:8px;height:8px;border-radius:50%}
.slist b{font-weight:600;color:var(--primary-text-color)}
.note{font-size:11px;color:var(--secondary-text-color);text-align:center;margin-top:-2px}
/* afbeelding */
.fill{transition:transform .8s ease}
.lvl{fill:rgb(var(--lc,${OK}));opacity:.85;transition:fill .6s}
.socv{font-size:11px;font-weight:700;fill:#fff;font-family:inherit;paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2px}
.wave{fill:#fff;opacity:.25}
.bolt{fill:#fff;opacity:.9}
.arr{fill:none;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.arr.in{stroke:rgb(${CH})}
.arr.out{stroke:rgb(${DIS})}
ha-card[data-act="ch"] .arr.in{animation:bs-dn 1.4s ease-in-out infinite}
ha-card[data-act="dis"] .arr.out{animation:bs-up 1.4s ease-in-out infinite}
ha-card[data-act="idle"] .arr{opacity:.35}
@keyframes bs-dn{0%,100%{transform:translateY(-3px);opacity:.5}50%{transform:translateY(3px);opacity:1}}
@keyframes bs-up{0%,100%{transform:translateY(3px);opacity:.5}50%{transform:translateY(-3px);opacity:1}}
@container (max-width:350px){.big{font-size:26px}.dot{display:none}.pc .pv{font-size:16px}}
@media (prefers-reduced-motion:reduce){.arr{animation:none!important}}
`;

  // Rekent de besparing uit met een voorraad (FIFO): elke geladen kWh komt met zijn prijs in de batterij,
  // en een ontladen kWh kost de laadprijs gedeeld door de RTE. Telt alleen ontladen terwijl de strategie klopt.
  function settle(slots, rte, stratAt, include, from, to = Infinity) {
    const stock = [];
    const res = { dis: 0, val: 0, cost: 0, loss: 0, ch: 0, chCost: 0, chSun: 0, disExp: 0, by: {} };
    let avgP = 0, avgN = 0;
    slots.forEach((s) => { if (s.kwh < 0) { avgP += -s.kwh * s.cp; avgN += -s.kwh; } });
    const fallback = avgN ? avgP / avgN : 0;
    for (const s of slots) {
      if (s.kwh < 0) {
        stock.push({ e: -s.kwh * rte, p: s.cp / rte });
        if (s.t >= from && s.t < to && include(stratAt(s.t))) { res.ch += -s.kwh; res.chCost += -s.kwh * s.cp; res.chSun += s.sun || 0; }
      } else if (s.kwh > 0) {
        let need = s.kwh, cost = 0;
        while (need > 1e-9 && stock.length) { const b = stock[0], u = Math.min(b.e, need); cost += u * b.p; b.e -= u; need -= u; if (b.e <= 1e-9) stock.shift(); }
        if (need > 1e-9) cost += need * fallback / rte;
        const st = stratAt(s.t);
        if (s.t >= from && s.t < to && include(st)) { res.dis += s.kwh; res.val += s.kwh * s.dp; res.cost += cost; res.loss += cost * (1 - rte); res.disExp += s.exp || 0; res.by[st] = (res.by[st] || 0) + s.kwh * s.dp - cost; }
      }
    }
    res.save = res.val - res.cost;
    return res;
  }

  class BatterySavingsCard extends HTMLElement {
    static getStubConfig() { return { name: 'Batterijbesparing', batteries: [], price: '' }; }

    setConfig(config) {
      if (!config || !config.batteries || !config.price) throw new Error('Geef batteries (vermogenssensoren) en price op');
      this._config = { name: 'Batterijbesparing', strategy_value: 'Dynamic', strategy_label: 'Dynamisch', discharge_positive: true, rte: 'auto', threshold: 20, ...config };
      this._built = false;
      this._data = null;
      this._last = 0;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    connectedCallback() { this._timer = setInterval(() => { this._last = 0; this._update(); }, 300000); }

    disconnectedCallback() { clearInterval(this._timer); }

    getCardSize() { return 8; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    // terugleverprijs: eigen sensor, of de beursprijs zonder btw teruggerekend uit de inkoopprijs
    _exportFrom(pi) {
      const c = this._config, h = this._hass;
      if (!this._net()) return pi;
      const ps = h && h.states[c.prices || c.price];
      const fixed = typeof c.fixed_costs === 'number' ? c.fixed_costs : ps && isFinite(ps.attributes.additional_costs_current_hour) ? ps.attributes.additional_costs_current_hour : 0;
      return (pi - fixed) / (1 + (c.vat == null ? 0.21 : c.vat)) + (c.export_offset || 0);
    }

    _net() { const c = this._config; return !!(c.grid || (c.grid_import && c.grid_export)) && c.net_metering !== true; }

    // Wat de batterij in dit tijdvak kost of oplevert: netkosten zonder batterij min netkosten met batterij.
    // Afname kost de inkoopprijs, teruglevering levert de terugleverprijs op.
    _value(kwh, g, pi, pe) {
      const o = { kwh, cp: pi, dp: pi, sun: 0, exp: 0 };
      if (!this._net() || g == null || !kwh) return o;
      const cost = (x) => (x > 0 ? x * pi : x * pe);
      const g0 = g + kwh; // net zonder batterij (laden: minder afname, ontladen: meer afname)
      const d = cost(g0) - cost(g);
      if (kwh < 0) { o.cp = -d / -kwh; o.sun = Math.min(-kwh, Math.max(0, -g0)); }
      else { o.dp = d / kwh; o.exp = Math.min(kwh, Math.max(0, -g)); }
      return o;
    }

    _all() { const v = String(this._config.strategy_value || '').toLowerCase(); return !this._config.strategy || v === 'all' || v === 'alle'; }

    _sname(s) { return (this._config.strategy_names || {})[s] || SNAME[s] || s || 'Onbekend'; }

    // RTE: vast getal, of gemeten uit de levenslange laad- en ontlaadtellers
    _rte() {
      const c = this._config, h = this._hass;
      if (typeof c.rte === 'number') return { v: clamp(c.rte > 1 ? c.rte / 100 : c.rte, .5, 1), measured: false };
      const sum = (ids) => (ids || []).reduce((a, id) => a + (num(h.states[id]) || 0), 0);
      const ci = sum(c.lifetime_charge), co = sum(c.lifetime_discharge);
      if (ci > 10 && co > 0) return { v: clamp(co / ci, .5, 1), measured: true };
      return { v: 0.85, measured: false };
    }

    async _fetch() {
      const h = this._hass, c = this._config, now = Date.now();
      const today = startOfDay(now), d = new Date(today), dow = (d.getDay() + 6) % 7;
      const week = today - dow * DAY, month = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      const longFrom = Math.min(week, month) - 3 * DAY, shortFrom = today - 2 * DAY;
      const ids = [...c.batteries, c.price, ...[c.grid, c.grid_import, c.grid_export, c.export_price].filter(Boolean)];
      const stats = (from, period) => h.callWS({ type: 'recorder/statistics_during_period', start_time: new Date(from).toISOString(), end_time: new Date(now).toISOString(), statistic_ids: ids, period, types: ['mean'], units: { power: 'W' } });
      const hist = c.strategy ? h.callWS({ type: 'history/history_during_period', start_time: new Date(longFrom).toISOString(), entity_ids: [c.strategy], minimal_response: true, no_attributes: true, significant_changes_only: false }) : Promise.resolve({});
      const [short, long, sh] = await Promise.all([stats(shortFrom, '5minute'), stats(longFrom, 'hour'), hist]);
      // strategie-wissels op een tijdlijn
      const changes = ((sh && sh[c.strategy]) || []).map((x) => ({ t: (x.lu || x.lc || 0) * 1000, s: x.s })).sort((a, b) => a.t - b.t);
      const stratAt = !c.strategy ? () => '' : (t) => { let s = null; for (const x of changes) { if (x.t <= t) s = x.s; else break; } if (s == null && changes.length) s = changes[0].s; return s || ''; };
      const include = this._all() ? () => true : (st) => st === c.strategy_value;
      const sign = c.discharge_positive ? 1 : -1, thr = c.threshold;
      const toSlots = (res, hours) => {
        const pmap = new Map(((res && res[c.price]) || []).map((r) => [+new Date(r.start), r.mean]));
        const bmap = new Map();
        c.batteries.forEach((id) => ((res && res[id]) || []).forEach((r) => { const t = +new Date(r.start); if (Math.abs(r.mean) >= thr) bmap.set(t, (bmap.get(t) || 0) + r.mean * sign); }));
        // net: een sensor met + afname / - teruglevering, of losse sensoren voor afname en teruglevering
        const gmap = new Map();
        const addG = (id, f) => ((res && id && res[id]) || []).forEach((r) => { const t = +new Date(r.start); gmap.set(t, (gmap.get(t) || 0) + r.mean * f); });
        if (c.grid) addG(c.grid, c.grid_import_positive === false ? -1 : 1); else { addG(c.grid_import, 1); addG(c.grid_export, -1); }
        const emap = new Map(((res && c.export_price && res[c.export_price]) || []).map((r) => [+new Date(r.start), r.mean]));
        let lastP = null, lastE = null;
        // positief vermogen = ontladen = positieve kWh, negatief = laden
        return [...new Set([...bmap.keys(), ...pmap.keys()])].sort((a, b) => a - b).map((t) => {
          const p = pmap.has(t) ? pmap.get(t) : lastP; lastP = p;
          const pi = p == null ? 0 : p;
          const pe0 = emap.has(t) ? emap.get(t) : c.export_price ? lastE : this._exportFrom(pi); lastE = pe0;
          const pe = pe0 == null ? this._exportFrom(pi) : pe0;
          const kwh = (bmap.get(t) || 0) / 1000 * hours;
          return { t, p: pi, ...this._value(kwh, gmap.has(t) ? gmap.get(t) / 1000 * hours : null, pi, pe) };
        });
      };
      const fine = toSlots(short, 1 / 12), coarse = toSlots(long, 1);
      const rte = this._rte().v;
      const yday = today - DAY;
      // week en maand: uurgegevens tot vandaag plus de precieze cijfers van vandaag
      const add = (a, b) => { const o = Object.fromEntries(Object.keys(a).filter((k) => k !== 'by').map((k) => [k, a[k] + b[k]])); o.by = { ...a.by }; Object.entries(b.by).forEach(([k, v]) => (o.by[k] = (o.by[k] || 0) + v)); return o; };
      const day = settle(fine, rte, stratAt, include, today);
      this._data = {
        t: now, today, day,
        yday: settle(fine, rte, stratAt, include, yday, today),
        week: add(settle(coarse, rte, stratAt, include, week, today), day),
        month: add(settle(coarse, rte, stratAt, include, month, today), day),
        slots: fine.filter((s) => s.t >= today),
      };
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      if (!this._built) this._build();
      if (Date.now() - this._last > 290000 && !this._busy) {
        this._last = Date.now(); this._busy = true;
        this._fetch().then(() => { this._busy = false; this._render(); }, (e) => { this._busy = false; this._err = String(e && e.message || e); this._render(); });
      }
      this._render();
    }

    _build() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-act="idle">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  <div class="lbl"><span>Vandaag</span><span class="pnow"></span></div>
  <div class="chart"><svg viewBox="0 0 300 104"></svg><div class="leg"><span><i style="background:rgb(${CH})"></i>laden</span><span><i style="background:rgb(${DIS})"></i>ontladen</span><span><i style="background:color-mix(in srgb,var(--primary-text-color) 55%,transparent);height:2px;vertical-align:3px"></i>inkoop</span><span class="lege"><i style="background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--primary-text-color) 40%,transparent) 0 3px,transparent 3px 5px);height:2px;vertical-align:3px"></i>teruglevering</span></div></div>
  <div class="calc"></div>
  <div class="per"></div>
  <div class="strat" hidden></div>
  <div class="note"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { fill: $('.fill'), socv: $('.socv'), card: $('ha-card'), name: $('.name'), pt: $('.pt'), big: $('.big'), sub: $('.sub'), pnow: $('.pnow'), svg: $('.chart svg'), calc: $('.calc'), per: $('.per'), strat: $('.strat'), note: $('.note') };
      $('.top').addEventListener('click', () => this._info(this._config.strategy || this._config.price));
      $('.chart').addEventListener('click', () => this._info(this._config.price));
      this._built = true;
    }

    _chart(d) {
      const W = 300, H = 104, top = 12, mid = 64, bot = 92, h = this._hass, c = this._config;
      const ps = h.states[c.prices || c.price], raw = (ps && (ps.attributes.raw_today || ps.attributes.prices_today)) || [];
      let prices = raw.map((r) => ({ t: +new Date(r.start || r.startsAt), p: r.value != null ? r.value : r.total })).filter((r) => isFinite(r.t) && r.p != null);
      if (!prices.length) { const m = new Map(); d.slots.forEach((s) => { const q = Math.floor((s.t - d.today) / 9e5); if (!m.has(q)) m.set(q, s.p); }); prices = [...m].map(([q, p]) => ({ t: d.today + q * 9e5, p })); }
      const x = (t) => ((t - d.today) / DAY) * W;
      const net = this._net(), pv = prices.map((r) => r.p).concat(net ? prices.map((r) => this._exportFrom(r.p)) : []), pmin = Math.min(...pv), pmax = Math.max(...pv, pmin + .01);
      const py = (p) => top + (1 - (p - pmin) / ((pmax - pmin) || 1)) * (mid - top - 4);
      const q = new Map(); d.slots.forEach((s) => { const k = Math.floor((s.t - d.today) / 9e5); q.set(k, (q.get(k) || 0) + s.kwh); });
      const vmax = Math.max(.2, ...[...q.values()].map(Math.abs));
      const bars = [...q].map(([k, v]) => { const bh = Math.abs(v) / vmax * 24, bx = k * W / 96; return v > 0 ? `<rect class="dis" x="${(bx + .3).toFixed(1)}" y="${(mid - bh).toFixed(1)}" width="2.5" height="${bh.toFixed(1)}" rx=".8"/>` : `<rect class="ch" x="${(bx + .3).toFixed(1)}" y="${mid}" width="2.5" height="${bh.toFixed(1)}" rx=".8"/>`; }).join('');
      const line = prices.length ? 'M' + prices.map((r, i) => `${x(r.t).toFixed(1)} ${py(r.p).toFixed(1)}H${(x(r.t) + W / 96).toFixed(1)}`).join('L') : '';
      const eline = net && prices.length ? 'M' + prices.map((r) => `${x(r.t).toFixed(1)} ${py(this._exportFrom(r.p)).toFixed(1)}H${(x(r.t) + W / 96).toFixed(1)}`).join('L') : '';
      const nx = x(Date.now());
      const ticks = [0, 6, 12, 18, 24].map((hh) => `<text x="${hh * W / 24}" y="${H - 1}" text-anchor="${hh === 0 ? 'start' : hh === 24 ? 'end' : 'middle'}">${String(hh).padStart(2, '0')}:00</text>`).join('');
      const fmt = (p) => '€ ' + p.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      this.shadowRoot.querySelector('.lege').hidden = !net;
      this._el.svg.innerHTML = `<line class="ax" x1="0" x2="${W}" y1="${mid}" y2="${mid}"/>${bars}<path class="pl" d="${line}"/>${eline ? `<path class="pe" d="${eline}"/>` : ''}<line class="now" x1="${nx}" x2="${nx}" y1="${top}" y2="${bot}"/><text x="2" y="${top + 4}">${fmt(pmin)} – ${fmt(pmax)}</text>${ticks}`;
    }

    _render() {
      const h = this._hass, c = this._config, e = this._el, d = this._data;
      if (!e) return;
      const so = c.strategy && h.states[c.strategy], active = !so || so.state === c.strategy_value;
      const pw = c.batteries.reduce((a, id) => a + (num(h.states[id]) || 0), 0) * (c.discharge_positive ? 1 : -1);
      e.card.dataset.act = pw > c.threshold ? 'dis' : pw < -c.threshold ? 'ch' : 'idle';
      e.name.textContent = c.name;
      const rte = this._rte();
      const now = num(h.states[c.price]);
      // laadtoestand: gemiddelde van de batterijen, gewogen naar capaciteit
      const socs = (c.soc || []).map((id, i) => [num(h.states[id]), num(h.states[(c.capacity || [])[i]]) || 1]).filter(([v]) => v != null);
      const wsum = socs.reduce((a, [, w]) => a + w, 0), soc = socs.length ? socs.reduce((a, [v, w]) => a + v * w, 0) / wsum : null;
      const sr = soc == null ? null : Math.round(soc), lvl = sr == null ? 40 : clamp(soc, 0, 100);
      e.fill.style.transform = `translateY(${(34 + 58 * (1 - lvl / 100)).toFixed(1)}px)`;
      e.card.style.setProperty('--lc', sr == null ? OK : sr < 15 ? BAD : sr < 30 ? '245,166,35' : OK);
      e.socv.textContent = sr == null ? '' : `${sr}%`;
      // alleen opnieuw tekenen als er iets veranderd is
      const key = [d && d.t, so && so.state, now, e.card.dataset.act, rte.v.toFixed(3), this._err].join('|');
      if (key === this._key) return;
      this._key = key;
      e.pnow.textContent = now != null ? `nu ${pr(now)} per kWh` : '';
      if (!d) { e.big.textContent = '…'; e.sub.textContent = this._err ? 'Geen gegevens: ' + this._err : 'Gegevens ophalen'; e.card.style.setProperty('--sc', OFF); e.pt.textContent = this._all() ? (so ? this._sname(so.state) : 'Alle strategieën') : active ? c.strategy_label : 'Andere strategie'; return; }
      const day = d.day, good = day.save >= 0;
      const all = this._all();
      e.card.style.setProperty('--sc', !all && !active ? OFF : good ? OK : BAD);
      e.pt.textContent = all ? (so ? this._sname(so.state) : 'Alle strategieën') : active ? c.strategy_label : `${this._sname(so.state)} actief`;
      e.big.innerHTML = `${eur(day.save)}<small>bespaard vandaag</small>`;
      e.sub.innerHTML = day.dis > 0.05 ? `<b>${kwh(day.dis)} kWh</b> verschoven · ${pr(day.cost / day.dis * rte.v)} → ${pr(day.val / day.dis)}` : day.ch > 0.05 ? `<b>${kwh(day.ch)} kWh</b> goedkoop geladen voor later` : 'Nog niet geladen of ontladen';
      const chP = day.dis > 0 ? day.cost / day.dis * rte.v : 0, disP = day.dis > 0 ? day.val / day.dis : 0, need = rte.v ? day.dis / rte.v : 0;
      e.calc.innerHTML = `
<div class="row"><span class="k">Ontladen <b>${kwh(day.dis)} kWh</b> × ${pr(disP)}</span><span class="v">${eur(day.val)}</span></div>
<div class="row"><span class="k">Geladen <b>${kwh(need)} kWh</b> × ${pr(chP)}</span><span class="v">${eur(-day.cost)}</span></div>
<div class="row tot"><span class="k">Besparing</span><span class="v">${eur(day.save)}</span></div>
<div class="row loss"><span class="k">waarvan verlies door RTE ${Math.round(rte.v * 100)}%${rte.measured ? ' (gemeten)' : ''}</span><span class="v">${eur(-day.loss)}</span></div>
${this._net() && day.ch > 0.05 ? `<div class="row loss"><span class="k">vandaag geladen: ${kwh(day.ch - day.chSun)} kWh net${day.chSun > 0.05 ? ` + ${kwh(day.chSun)} kWh zon` : ''}</span><span class="v"></span></div>` : ''}${this._net() && day.disExp > 0.2 ? `<div class="row loss"><span class="k">uit de batterij teruggeleverd tegen beursprijs</span><span class="v">${kwh(day.disExp)} kWh</span></div>` : ''}`;
      const pc = (k, r, s) => `<div class="pc"><div class="pk">${k}</div><div class="pv">${eur(r.save)}</div><div class="ps">${s || (r.dis > 0.05 ? kwh(r.dis) + ' kWh ontladen' : 'niets ontladen')}</div></div>`;
      e.per.innerHTML = pc('Gisteren', d.yday) + pc('Deze week', d.week) + pc('Deze maand', d.month);
      // verdeling per strategie (deze maand)
      const by = Object.entries(d.month.by || {}).filter(([, v]) => Math.abs(v) >= 0.005).sort((a, b) => b[1] - a[1]);
      e.strat.hidden = !all || !c.strategy || !by.length;
      if (!e.strat.hidden) {
        const pos = by.reduce((a, [, v]) => a + Math.max(0, v), 0) || 1;
        e.strat.innerHTML = `<div class="sh">Deze maand per strategie</div><div class="sbar">${by.filter(([, v]) => v > 0).map(([k, v], i) => `<i style="flex:${v / pos};background:rgb(${SCOL[i % SCOL.length]})"></i>`).join('')}</div><div class="slist">${by.map(([k, v], i) => `<span><i style="background:rgb(${v > 0 ? SCOL[i % SCOL.length] : BAD})"></i>${this._sname(k)} <b>${eur(v)}</b></span>`).join('')}</div>`;
      }
      const nm = this._net() ? 'zonder salderen' : 'met salderen';
      e.note.textContent = (all ? `Alle strategieën · ${nm}` : `Alleen strategie ${c.strategy_label.toLowerCase()} · ${nm}`) + ' · laadprijs ÷ RTE';
      this._chart(d);
    }
  }

  if (!customElements.get('battery-savings-card')) {
    customElements.define('battery-savings-card', BatterySavingsCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'battery-savings-card', name: 'Batterijbesparing-tegel', description: 'Wat de thuisbatterij oplevert door goedkoop te laden en duur te ontladen, inclusief RTE-verlies.' });
  }
})();

/* ===== energy-flow-card ===== */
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

/* ===== power-price-card ===== */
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

/* ===== solar-forecast-card ===== */
/* Zonnepanelen-tegel: opbrengst per dakhelft naast de Solcast-voorspelling. v1.0.1 */
(() => {
  const setH = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; } };
  const SUN = '245,166,35', OK = '46,184,114', LOW = '99,125,255';
  const nl = (v, d) => v.toFixed(d).replace('.', ',');
  const fW = (p) => { const a = Math.abs(p); return a >= 9950 ? nl(a / 1000, 1) + ' kW' : a >= 1000 ? nl(a / 1000, 2) + ' kW' : Math.round(a) + ' W'; };
  const fE = (e) => (e == null ? '–' : e >= 1000 ? nl(e / 1000, e >= 10000 ? 1 : 2) + ' MWh' : nl(e, e >= 100 ? 0 : 1) + ' kWh');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="so-pan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f5d9e"/><stop offset="1" stop-color="#16294a"/></linearGradient>
    <clipPath id="so-clip"><path d="M12 94H82L104 50H34z"/></clipPath>
  </defs>
  <ellipse cx="58" cy="104" rx="50" ry="5" fill="#000" opacity=".1"/>
  <g class="stars"><circle cx="20" cy="18" r="1.2"/><circle cx="52" cy="10" r="1"/><circle cx="70" cy="30" r="1"/><circle cx="14" cy="42" r=".9"/><path class="moon" d="M94 12a11 11 0 1 0 11 15a9 9 0 0 1-11-15z"/></g>
  <g class="sun" transform="translate(94 24)"><circle class="sglow" r="21"/><g class="rays"><path d="M0-16V-21M0 16V21M-16 0H-21M16 0H21M-11.300-11.300L-14.800-14.800M11.300 11.300L14.800 14.800M-11.300 11.300L-14.800 14.800M11.300-11.300L14.800-14.800"/></g><circle class="score" r="11.500"/></g>
  <path class="leg" d="M26 96v6M74 96v6M92 78l6 24"/>
  <path class="pglow" d="M12 94H82L104 50H34z"/>
  <path class="pbody" d="M12 94H82L104 50H34z"/>
  <g clip-path="url(#so-clip)"><path class="shine" d="M-30 100L-6 44H8L-16 100z"/></g>
  <path class="pgrid" d="M35.300 94L57.300 50M58.700 94L80.700 50M23 72H93"/>
  <path class="pframe" d="M12 94H82L104 50H34z"/>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${SUN};--sun:${SUN};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-lvl="up"]{--sc:${OK}}
ha-card[data-lvl="down"]{--sc:${LOW}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--sun),.18),transparent 62%)}
ha-card[data-on="1"]::before{opacity:1}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
ha-card[data-on="0"] .pill{color:var(--secondary-text-color);background:var(--chip)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.big span{font-size:17px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:3px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 -4px 2px;min-height:24px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbl.solo{margin:2px 2px -4px}
.seg{display:flex;gap:2px;padding:2px;border-radius:13px;background:var(--chip)}
.seg button{height:22px;padding:0 10px;border-radius:11px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);transition:background .25s,color .25s}
.seg button.on{background:var(--card-background-color,#fff);color:var(--primary-text-color);box-shadow:0 1px 2px rgba(0,0,0,.14)}
.chart{border-radius:14px;background:var(--chip);padding:6px 4px 2px;position:relative}
.chart svg{display:block;width:100%;height:auto;overflow:visible}
.cv{position:relative;width:100%;aspect-ratio:340/132}
.cv>svg{position:absolute;inset:0;width:100%;height:100%}
.gl{stroke:color-mix(in srgb,var(--secondary-text-color) 22%,transparent);stroke-width:1;stroke-dasharray:2 4}
.gt{font-size:9.5px;font-weight:600;fill:var(--secondary-text-color)}
.xt{font-size:9.5px;font-weight:500;fill:var(--secondary-text-color);text-anchor:middle}
.band{fill:color-mix(in srgb,var(--secondary-text-color) 16%,transparent)}
.fc{fill:none;stroke:color-mix(in srgb,var(--secondary-text-color) 85%,transparent);stroke-width:1.6;stroke-dasharray:4 3;stroke-linecap:round;stroke-linejoin:round}
.aa{fill:url(#so-area)}
.al{fill:none;stroke:rgb(var(--sun));stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.tm .fc{stroke:rgb(var(--sun));stroke-width:2}
.tm .band{fill:rgba(var(--sun),.14)}
.nowl{stroke:var(--primary-text-color);stroke-width:1;stroke-dasharray:2 3;opacity:.55}
.nowd{fill:rgb(var(--sun));stroke:var(--card-background-color,#fff);stroke-width:2}
.nowt{font-size:9.5px;font-weight:700;fill:var(--primary-text-color);text-anchor:middle}
.leg2{display:flex;gap:12px;justify-content:center;font-size:10.5px;font-weight:500;color:var(--secondary-text-color);padding:0 0 4px}
.leg2 span{display:flex;align-items:center;gap:5px}
.leg2 i{display:block;width:14px;height:0;border-top:2.2px solid rgb(var(--sun));border-radius:2px}
.leg2 i.f{border-top:1.6px dashed color-mix(in srgb,var(--secondary-text-color) 85%,transparent)}
.leg2 i.b{height:8px;border:0;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 22%,transparent)}
.prog{border-radius:14px;background:var(--chip);padding:8px 11px 9px;display:flex;flex-direction:column;gap:6px;transition:transform .1s}
.prog:active,.iv:active,.st:active{transform:scale(.98)}
.pr1{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.pk{font-size:12px;font-weight:600;color:var(--secondary-text-color)}
.pv{font-size:15px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums}
.pv span{font-size:12px;font-weight:500;color:var(--secondary-text-color)}
.bar{position:relative;height:7px;border-radius:4px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent)}
.bar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:rgb(var(--sun));transition:width .6s}
.bar b{position:absolute;top:-3px;bottom:-3px;width:2px;border-radius:1px;background:var(--primary-text-color);opacity:.7;transform:translateX(-1px)}
.ps{font-size:11.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ivs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.iv{border-radius:12px;background:var(--chip);padding:8px 10px 9px;display:flex;flex-direction:column;gap:4px;min-width:0;transition:transform .1s,background .3s}
.iv[data-on="1"]{background:rgba(var(--sun),.15)}
.ivh{display:flex;align-items:center;justify-content:space-between;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);line-height:1}
.ivh em{font-style:normal;font-weight:600;letter-spacing:0;text-transform:none;display:flex;align-items:center;gap:4px}
.ivh em::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--secondary-text-color);opacity:.5}
.iv[data-on="1"] .ivh em::before{background:rgb(${OK});opacity:1}
.ivv{font-size:19px;font-weight:600;line-height:1.1;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.ivb{height:5px;border-radius:3px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden}
.ivb i{display:block;height:100%;border-radius:3px;background:rgb(var(--sun));transition:width .6s}
.ivs2{font-size:11.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.st{min-height:46px;border-radius:12px;background:var(--chip);display:flex;align-items:center;gap:8px;padding:5px 8px 5px 6px;min-width:0;transition:transform .1s}
.sti{flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:rgba(var(--sun),.18);color:rgb(var(--sun));display:flex;align-items:center;justify-content:center}
.sti ha-icon{--mdc-icon-size:18px;display:flex}
.stx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.stv{font-size:14px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.sts{font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* afbeelding */
.score{fill:#ffc531}
.sglow{fill:#ffc531;opacity:.2}
.rays{stroke:#ffc531;stroke-width:2.4;stroke-linecap:round;transform-box:fill-box;transform-origin:center;animation:so-spin 30s linear infinite;opacity:var(--ray,.5)}
.sun{transition:opacity .8s}
.stars{opacity:0;transition:opacity .8s}
.stars circle{fill:var(--secondary-text-color)}
.moon{fill:color-mix(in srgb,var(--secondary-text-color) 70%,transparent)}
ha-card[data-night="1"] .sun{opacity:0}
ha-card[data-night="1"] .stars{opacity:1}
.leg{stroke:#7b8794;stroke-width:3;stroke-linecap:round;fill:none}
.pbody{fill:url(#so-pan)}
.pglow{fill:none;stroke:rgb(var(--sun));stroke-width:9;stroke-linejoin:round;opacity:var(--g,0);transition:opacity .6s}
.pgrid{stroke:#8fb0e0;stroke-width:1;opacity:.55;fill:none}
.pframe{fill:none;stroke:#d5dce5;stroke-width:2.4;stroke-linejoin:round}
.shine{fill:#fff;opacity:0}
ha-card[data-on="1"] .shine{animation:so-shine 4.5s ease-in-out infinite}
@keyframes so-spin{to{transform:rotate(360deg)}}
@keyframes so-shine{0%,55%{transform:translateX(0);opacity:0}60%{opacity:.28}95%{opacity:.28}100%{transform:translateX(150px);opacity:0}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:27px}.dot{display:none}.pill{padding:5px 8px}}
@media (prefers-reduced-motion:reduce){.rays,.shine{animation:none!important}}
`;

  class SolarForecastCard extends HTMLElement {
    static getStubConfig() { return { name: 'Zonnepanelen', power: '', strings: [] }; }

    setConfig(config) {
      if (!config || !config.power) throw new Error('Geef de sensor voor het vermogen op (power)');
      this._config = { strings: [], ...config };
      this._built = false;
      this._key = '';
      this._tab = 'today';
      this._act = null;
      this._loadedAt = 0;
      if (this._hass) { this._maybeLoad(); this._update(); }
    }

    set hass(hass) { this._hass = hass; this._maybeLoad(); this._update(); }

    getCardSize() { return 9; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _now() { return this._config.now ? new Date(this._config.now) : new Date(); }

    _num(id) { const o = id && this._hass.states[id]; const v = o ? parseFloat(o.state) : NaN; return isNaN(v) ? null : v; }

    _pw(id) { const o = id && this._hass.states[id]; if (!o) return null; const v = parseFloat(o.state); if (isNaN(v)) return null; return (o.attributes.unit_of_measurement || '').toLowerCase() === 'kw' ? v * 1000 : v; }

    _kwh(id) { const o = id && this._hass.states[id]; if (!o) return null; const v = parseFloat(o.state); if (isNaN(v)) return null; const u = (o.attributes.unit_of_measurement || '').toLowerCase(); return u === 'wh' ? v / 1000 : u === 'mwh' ? v * 1000 : v; }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _maybeLoad() {
      const h = this._hass, c = this._config;
      if (!h || !h.callWS || this._loading || Date.now() - this._loadedAt < 300000) return;
      this._loading = true;
      this._loadedAt = Date.now();
      const n = this._now(), mid = new Date(n.getFullYear(), n.getMonth(), n.getDate());
      Promise.resolve(h.callWS({ type: 'recorder/statistics_during_period', start_time: mid.toISOString(), end_time: n.toISOString(), statistic_ids: [c.power], period: '5minute', types: ['mean'] }))
        .then((res) => {
          this._act = ((res && res[c.power]) || []).filter((r) => r.mean != null).map((r) => ({ t: new Date(r.start).getTime() + 150000, w: Math.max(0, r.mean) }));
          this._loading = false;
          this._key = '';
          this._update();
        })
        .catch(() => { this._loading = false; });
    }

    _fc(id) {
      const o = id && this._hass.states[id], list = o && o.attributes && o.attributes.detailedForecast;
      if (!Array.isArray(list)) return [];
      return list.map((x) => ({ t: new Date(x.period_start).getTime() + 900000, e: +x.pv_estimate || 0, lo: x.pv_estimate10 == null ? +x.pv_estimate || 0 : +x.pv_estimate10, hi: x.pv_estimate90 == null ? +x.pv_estimate || 0 : +x.pv_estimate90 })).filter((x) => !isNaN(x.t));
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const stat = (k, icon) => `<button class="st" type="button" data-k="${k}"><span class="sti"><ha-icon icon="${icon}"></ha-icon></span><span class="stx"><span class="stv"></span><span class="sts"></span></span></button>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-on="0" data-night="0" data-lvl="">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  <div class="lblrow"><span class="lbl cl"></span><span class="seg"><button type="button" data-t="today" class="on">Vandaag</button><button type="button" data-t="tomorrow">Morgen</button></span></div>
  <div class="chart"><div class="cv"></div><div class="leg2"></div></div>
  <button class="prog" type="button"><span class="pr1"><span class="pk"></span><span class="pv"></span></span><span class="bar"><i></i><b></b></span><span class="ps"></span></button>
  <div class="lbl solo">Omvormers</div>
  <div class="ivs"></div>
  <div class="lbl solo">Totalen</div>
  <div class="stats">${stat('tomorrow', 'mdi:weather-sunset-up')}${stat('month', 'mdi:calendar-month')}${stat('year', 'mdi:calendar-star')}${stat('total', 'mdi:sigma')}</div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), cl: $('.cl'), cv: $('.cv'), leg: $('.leg2'), prog: $('.prog'), pk: $('.pk'), pv: $('.pv'), pbar: $('.bar i'), pmark: $('.bar b'), ps: $('.ps'),
        ivs: $('.ivs'), seg: $$('.seg button'), rays: $('.sun'), glow: $('.pglow'), st: {} };
      $$('.st').forEach((b) => { this._el.st[b.dataset.k] = [b.querySelector('.stv'), b.querySelector('.sts'), b]; });
      this._el.seg.forEach((b) => b.addEventListener('click', () => { this._tab = b.dataset.t; this._key = ''; this._update(); }));
      $('.art').addEventListener('click', () => this._info(c.power));
      $('.info').addEventListener('click', () => this._info(c.power));
      this._el.prog.addEventListener('click', () => this._info(this._tab === 'today' ? c.forecast_today : c.forecast_tomorrow));
      this._el.ivs.addEventListener('click', (ev) => { const m = ev.target.closest('.iv'); if (m) this._info(m.dataset.e); });
      const smap = { tomorrow: c.forecast_tomorrow, month: c.month, year: c.year, total: c.total };
      $$('.st').forEach((b) => b.addEventListener('click', () => this._info(smap[b.dataset.k])));
      this._built = true;
    }

    _chart(fc, act, now, today) {
      const W = 340, H = 132, L = 6, R = 334, T = 12, B = 106;
      const lit = fc.filter((p) => p.hi > 0.004 || p.e > 0.004);
      const day = new Date(today ? now : now.getTime() + 86400000), d0 = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
      let t0 = lit.length ? lit[0].t - 2700000 : d0 + 6 * 3600000, t1 = lit.length ? lit[lit.length - 1].t + 2700000 : d0 + 20 * 3600000;
      if (today && act.length) { const on = act.filter((p) => p.w > 5); if (on.length) { t0 = Math.min(t0, on[0].t - 900000); t1 = Math.max(t1, on[on.length - 1].t + 900000); } }
      t0 = Math.floor((t0 - d0) / 3600000) * 3600000 + d0; t1 = Math.ceil((t1 - d0) / 3600000) * 3600000 + d0;
      const peak = Math.max(0.2, ...fc.map((p) => Math.max(p.hi, p.e)), ...(today ? act.map((p) => p.w / 1000) : []));
      const ymax = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 15, 20].find((s) => s >= peak * 1.06) || Math.ceil(peak);
      const x = (t) => L + (clamp(t, t0, t1) - t0) / (t1 - t0) * (R - L), y = (v) => B - clamp(v / ymax, 0, 1) * (B - T);
      const smooth = (pts) => { if (!pts.length) return ''; let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`; for (let i = 1; i < pts.length - 1; i += 1) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; } const l = pts[pts.length - 1]; return d + `L${l[0].toFixed(1)} ${l[1].toFixed(1)}`; };
      const inR = fc.filter((p) => p.t >= t0 - 1 && p.t <= t1 + 1);
      const est = smooth(inR.map((p) => [x(p.t), y(p.e)]));
      const hi = inR.map((p) => [x(p.t), y(p.hi)]), lo = inR.map((p) => [x(p.t), y(p.lo)]).reverse();
      const band = hi.length ? smooth(hi) + 'L' + lo.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'z' : '';
      let area = '', line = '', nowm = '';
      if (today) {
        // 5-minutenwaarden middelen per 10 minuten voor een rustige lijn
        const bins = new Map();
        act.filter((p) => p.t >= t0 && p.t <= Math.min(t1, now.getTime())).forEach((p) => { const k = Math.floor(p.t / 600000); const b = bins.get(k) || [0, 0]; b[0] += p.w; b[1] += 1; bins.set(k, b); });
        const pts = [...bins.entries()].sort((a, b) => a[0] - b[0]).map(([k, b]) => [x(k * 600000 + 300000), y(b[0] / b[1] / 1000)]);
        const live = this._pw(this._config.power);
        if (now.getTime() >= t0 && now.getTime() <= t1) {
          if (live != null) pts.push([x(now.getTime()), y(Math.max(0, live) / 1000)]);
          const nx = x(now.getTime()), ny = live != null ? y(Math.max(0, live) / 1000) : B;
          nowm = `<path class="nowl" d="M${nx.toFixed(1)} ${T - 2}V${B}"/><circle class="nowd" cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="4"/><text class="nowt" x="${clamp(nx, 16, W - 16).toFixed(1)}" y="${T - 5}">nu</text>`;
        }
        if (pts.length > 1) { line = smooth(pts); area = line + `L${pts[pts.length - 1][0].toFixed(1)} ${B}L${pts[0][0].toFixed(1)} ${B}z`; }
      }
      const hrs = (t1 - t0) / 3600000, step = hrs > 13 ? 3 : 2;
      let xt = '';
      for (let t = t0; t <= t1; t += 3600000) { const hh = new Date(t).getHours(); if (hh % step === 0) xt += `<text class="xt" x="${clamp(x(t), 14, W - 14).toFixed(1)}" y="${H - 8}">${String(hh).padStart(2, '0')}:00</text>`; }
      const lab = (v) => (v >= 1 ? nl(v, Number.isInteger(v) ? 0 : Number.isInteger(v * 10) ? 1 : 2) + ' kW' : Math.round(v * 1000) + ' W');
      return `<svg viewBox="0 0 ${W} ${H}" style="aspect-ratio:${W}/${H}" class="${today ? '' : 'tm'}"><defs><linearGradient id="so-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(${SUN})" stop-opacity=".5"/><stop offset="1" stop-color="rgb(${SUN})" stop-opacity=".06"/></linearGradient></defs>
        <path class="gl" d="M${L} ${y(ymax).toFixed(1)}H${R}M${L} ${y(ymax / 2).toFixed(1)}H${R}"/><path d="M${L} ${B}H${R}" stroke="color-mix(in srgb,var(--secondary-text-color) 35%,transparent)" stroke-width="1"/>
        <path class="band" d="${band}"/><path class="aa" d="${area}"/><path class="fc" d="${est}"/><path class="al" d="${line}"/>
        <text class="gt" x="${L + 2}" y="${(y(ymax) + 11).toFixed(1)}">${lab(ymax)}</text><text class="gt" x="${L + 2}" y="${(y(ymax / 2) + 11).toFixed(1)}">${lab(ymax / 2)}</text>${xt}${nowm}</svg>`;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [c.power, c.today, c.forecast_today, c.forecast_tomorrow, c.remaining, c.peak_today, c.peak_time_today, c.peak_tomorrow, c.peak_time_tomorrow, c.month, c.year, c.total, 'sun.sun', ...c.strings.flatMap((s) => [s.power, s.today, s.temp, s.status])].filter(Boolean);
      const now = this._now();
      const key = ids.map((id) => (h.states[id] ? h.states[id].state : '-')).join('|') + '|' + this._tab + '|' + (this._act ? this._act.length : -1) + '|' + Math.floor(now.getTime() / 300000);
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el, today = this._tab === 'today';

      const p = Math.max(0, this._pw(c.power) || 0), on = p > 5;
      const sunSt = h.states['sun.sun'], night = !on && !!sunSt && sunSt.state === 'below_horizon';
      const fcT = this._fc(c.forecast_today), fcM = this._fc(c.forecast_tomorrow);
      const at = (list, t) => { for (let i = 0; i < list.length - 1; i += 1) { if (t >= list[i].t && t <= list[i + 1].t) { const f = (t - list[i].t) / (list[i + 1].t - list[i].t); return list[i].e + (list[i + 1].e - list[i].e) * f; } } return 0; };
      const expNow = at(fcT, now.getTime()) * 1000;
      const prod = this._kwh(c.today), fT = this._kwh(c.forecast_today), rem = this._kwh(c.remaining), fM = this._kwh(c.forecast_tomorrow);
      const expSoFar = fT != null && rem != null ? Math.max(0, fT - rem) : null;
      const ratio = prod != null && expSoFar != null && expSoFar > 0.3 ? prod / expSoFar : null;
      const lvl = ratio == null ? '' : ratio > 1.1 ? 'up' : ratio < 0.9 ? 'down' : '';

      e.card.dataset.on = on ? '1' : '0';
      e.card.dataset.night = night ? '1' : '0';
      e.card.dataset.lvl = on ? lvl : '';
      const cap = c.max || c.strings.reduce((a, s) => a + (s.max || 0), 0) || 5000;
      e.rays.style.setProperty('--ray', (0.25 + 0.75 * clamp(p / cap, 0, 1)).toFixed(2));
      e.glow.style.setProperty('--g', on ? (0.15 + 0.6 * clamp(p / cap, 0, 1)).toFixed(2) : 0);
      e.name.textContent = c.name || 'Zonnepanelen';
      e.pill.textContent = !on ? (night ? 'Nacht' : 'Geen opbrengst') : lvl === 'up' ? 'Boven schema' : lvl === 'down' ? 'Onder schema' : 'Op schema';
      const big = fW(p).split(' ');
      setH(e.big, `${big[0]}<span>${big[1]}</span>`);
      const pkT = c.peak_time_tomorrow && h.states[c.peak_time_tomorrow] ? new Date(h.states[c.peak_time_tomorrow].state) : null;
      e.sub.textContent = on ? (expNow > 5 ? `Solcast verwacht nu ${fW(expNow)}` : 'Solcast verwacht nu niets meer') : (fM != null ? `Morgen ${fE(fM)} verwacht` : 'Geen zon');

      // grafiek
      e.seg.forEach((b) => b.classList.toggle('on', b.dataset.t === this._tab));
      e.cl.textContent = today ? 'Verloop vandaag' : 'Voorspelling morgen';
      setH(e.cv, this._chart(today ? fcT : fcM, this._act || [], now, today));
      setH(e.leg, (today ? '<span><i></i>opgewekt</span>' : '') + '<span><i class="f"></i>voorspeld</span><span><i class="b"></i>marge</span>');

      // voortgang
      const pkv = today ? this._pw(c.peak_today) : this._pw(c.peak_tomorrow);
      const pkt = today ? (c.peak_time_today && h.states[c.peak_time_today] ? new Date(h.states[c.peak_time_today].state) : null) : pkT;
      const pkTxt = pkv != null ? `piek ${fW(pkv)}${pkt && !isNaN(pkt) ? ' om ' + hhmm(pkt) : ''}` : '';
      if (today) {
        e.pk.textContent = 'Opgewekt vandaag';
        setH(e.pv, `${prod == null ? '–' : nl(prod, 1)} <span>/ ${fT == null ? '–' : nl(fT, 1)} kWh</span>`);
        e.pbar.style.width = (fT ? clamp(prod / fT, 0, 1) * 100 : 0) + '%';
        e.pmark.style.display = expSoFar != null && fT ? '' : 'none';
        e.pmark.style.left = (fT ? clamp(expSoFar / fT, 0, 1) * 100 : 0) + '%';
        e.ps.textContent = [rem != null ? (rem > 0.05 ? `nog ${nl(rem, 1)} kWh verwacht` : 'dag is rond') : '', pkTxt].filter(Boolean).join(' · ');
      } else {
        e.pk.textContent = 'Verwacht morgen';
        setH(e.pv, `${fM == null ? '–' : nl(fM, 1)} <span>kWh</span>`);
        const fo = c.forecast_tomorrow && h.states[c.forecast_tomorrow] ? h.states[c.forecast_tomorrow].attributes : {};
        const lo = parseFloat(fo.estimate10), hi2 = parseFloat(fo.estimate90);
        e.pbar.style.width = (fT && fM != null ? clamp(fM / Math.max(fT, fM), 0, 1) * 100 : 0) + '%';
        e.pmark.style.display = 'none';
        e.ps.textContent = [!isNaN(lo) && !isNaN(hi2) ? `tussen ${nl(lo, 1)} en ${nl(hi2, 1)} kWh` : '', pkTxt].filter(Boolean).join(' · ');
      }

      // omvormers
      setH(e.ivs, c.strings.map((s) => {
        const sp = Math.max(0, this._pw(s.power) || 0), so = sp > 5, td = this._kwh(s.today), tmp = this._num(s.temp);
        return `<button class="iv" type="button" data-on="${so ? 1 : 0}" data-e="${esc(s.power || '')}"><span class="ivh"><span>${esc(s.name || '')}</span><em>${so ? 'actief' : 'rust'}</em></span>
          <span class="ivv">${fW(sp)}</span><span class="ivb"><i style="width:${clamp(sp / (s.max || cap / 2), 0, 1) * 100}%"></i></span>
          <span class="ivs2">${[td != null ? `${nl(td, 1)} kWh vandaag` : '', tmp != null ? `${Math.round(tmp)}°` : ''].filter(Boolean).join(' · ')}</span></button>`;
      }).join(''));

      // totalen
      const sv = (k, a, b) => { e.st[k][0].textContent = a; e.st[k][1].textContent = b; };
      sv('tomorrow', fE(fM), pkT && !isNaN(pkT) ? `morgen · piek ${hhmm(pkT)}` : 'morgen verwacht');
      sv('month', fE(this._kwh(c.month)), 'deze maand');
      sv('year', fE(this._kwh(c.year)), 'dit jaar');
      sv('total', fE(this._kwh(c.total)), c.since ? `sinds ${c.since}` : 'totaal');
      ['month', 'year', 'total'].forEach((k) => { e.st[k][2].style.display = c[k] ? '' : 'none'; });
    }
  }

  if (!customElements.get('solar-forecast-card')) {
    customElements.define('solar-forecast-card', SolarForecastCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'solar-forecast-card', name: 'Zonnepanelen-tegel', description: 'Opbrengst per dakhelft naast de Solcast-voorspelling.' });
  }
})();

/* ===== ev-car-card ===== */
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

/* ===== itho-fan-card ===== */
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

/* ===== airco-card ===== */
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

/* ===== climate-hub-card ===== */
/* Klimaat-tegel: kies een verwarming of airco en bedien die in dezelfde tegel. Verwarming en airco elk op een eigen regel. v1.1.0 */
(() => {
  const COLOR = { cool: '#2b8fe6', heat: '#ef6a2a', dry: '#12a3a8', fan: '#6f7f8f', auto: '#8a63d2', eco: '#3aa856', idle: '#7b8794', off: '#9aa2ab', gone: '#9aa2ab' };
  const ACTION = { cooling: 'cool', heating: 'heat', preheating: 'heat', defrosting: 'heat', drying: 'dry', fan: 'fan', idle: 'idle' };
  const KINDS = {
    nest: { tag: 'nest-thermostat-card', icon: 'mdi:thermostat', height: 184, label: 'Verwarming' },
    airco: { tag: 'airco-card', icon: 'mdi:air-conditioner', height: 248, label: 'Airco' },
  };
  const WORD = { heat: 'verwarmt', cool: 'koelt', dry: 'droogt', fan: 'ventileert' };

  const CSS = `
:host{display:block}
ha-card{box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative;--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
.topw{position:relative}
.tint{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,color-mix(in srgb,var(--tc,transparent) 16%,transparent),transparent 62%)}
.hd{position:relative;display:flex;align-items:center;gap:8px;min-width:0;padding:12px 14px 0 14px}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:var(--pc,var(--secondary-text-color));background:color-mix(in srgb,var(--pc,var(--secondary-text-color)) 15%,transparent)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0}
.zones{position:relative;padding:10px 12px 2px 12px}
.row{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:6px}
.lab{display:flex;align-items:center;gap:4px;margin:0 2px 5px 2px;font-size:11px;line-height:1.2;font-weight:500;color:var(--secondary-text-color)}
.lab ha-icon{--mdc-icon-size:13px;display:flex}
.row+.lab{margin-top:9px}
.zn{position:relative;height:50px;border-radius:12px;background:var(--chip);padding:0 4px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
  --zc:#9aa2ab;transition:transform .1s,background .3s,box-shadow .3s}
.zn:active{transform:scale(.96)}
.zn.act{background:color-mix(in srgb,var(--zc) 16%,transparent)}
.zn.sel{box-shadow:inset 0 0 0 2px var(--zc);background:color-mix(in srgb,var(--zc) 20%,transparent)}
.zn.sel:not(.act){box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--primary-text-color) 55%,transparent);background:color-mix(in srgb,var(--primary-text-color) 9%,transparent)}
.zl{max-width:100%;font-size:11.5px;line-height:1.2;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zn.sel .zl{color:var(--primary-text-color);font-weight:600}
.zv{display:flex;align-items:center;gap:3px;font-size:15px;line-height:1.15;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.zv ha-icon{--mdc-icon-size:15px;display:flex;color:var(--zc)}
.zn.gone{opacity:.5}
.body{position:relative;transition:height .25s ease;--ha-card-border-width:0px;--ha-card-background:transparent;--ha-card-box-shadow:none;--ha-card-border-radius:0px}
.body>*{display:block;height:100%}
.miss{box-sizing:border-box;height:100%;display:flex;align-items:center;justify-content:center;padding:16px;text-align:center;font-size:13px;color:var(--secondary-text-color)}
@container (max-width:340px){.zl{font-size:10.5px}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  class ClimateHubCard extends HTMLElement {
    static getStubConfig() { return { name: 'Klimaat', zones: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.zones) || !config.zones.length) throw new Error('Geef minimaal een zone op (zones: [...])');
      config.zones.forEach((z) => {
        if (!z || !z.entity) throw new Error('Elke zone heeft een entity nodig');
        if (!KINDS[z.kind || 'nest']) throw new Error('Onbekend soort zone: ' + z.kind + ' (kies nest of airco)');
      });
      this._config = { ...config, zones: config.zones.map((z) => ({ kind: 'nest', ...z })) };
      this._store = 'climate-hub:' + this._config.zones.map((z) => z.entity).join(',');
      this._kids = [];
      this._sel = null;
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
      const kid = this._kids && this._kids[this._sel];
      if (kid) kid.hass = hass;
    }

    getCardSize() { return 6; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _kindOf(o) {
      if (!o || o.state === 'unavailable' || o.state === 'unknown') return 'gone';
      if (o.state === 'off') return 'off';
      const a = o.attributes || {};
      const k = ACTION[a.hvac_action];
      if (k && k !== 'idle') return k;
      if (a.preset_mode === 'eco') return 'eco';
      return 'idle';
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const btn = (z, i) => `<button class="zn" type="button" data-i="${i}" title="${esc(KINDS[z.kind].label)}"><span class="zl"></span><span class="zv"><ha-icon icon="${esc(z.icon || KINDS[z.kind].icon)}"></ha-icon><span class="zt"></span></span></button>`;
      const groups = [];
      c.zones.forEach((z, i) => {
        let g = groups.find((x) => x.kind === z.kind);
        if (!g) { g = { kind: z.kind, items: [] }; groups.push(g); }
        g.items.push(i);
      });
      const multi = groups.length > 1;
      const rows = groups.map((g) => {
        const k = KINDS[g.kind];
        const lab = multi ? `<div class="lab"><ha-icon icon="${esc(k.icon)}"></ha-icon><span>${esc(k.label)}</span></div>` : '';
        return `${lab}<div class="row" style="--n:${Math.min(g.items.length, 4)}">${g.items.map((i) => btn(c.zones[i], i)).join('')}</div>`;
      }).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card>
  <div class="topw"><div class="tint"></div>
  <div class="hd"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
  <div class="zones">${rows}</div></div>
  <div class="body"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      const zns = [];
      this.shadowRoot.querySelectorAll('.zn').forEach((b) => { zns[+b.dataset.i] = b; });
      this._el = { card: $('ha-card'), name: $('.name'), pillBox: $('.pill'), pill: $('.pilltxt'), body: $('.body'), tint: $('.tint'), zns };
      zns.forEach((b) => b.addEventListener('click', () => this._select(+b.dataset.i, true)));
      this._built = true;
    }

    _select(i, user) {
      if (i === this._sel && this._el.body.firstChild) return;
      this._sel = i;
      if (user) { try { localStorage.setItem(this._store, String(i)); } catch (e) { /* geen opslag beschikbaar */ } }
      this._mount();
      this._key = '';
      this._update();
    }

    _mount() {
      const c = this._config, z = c.zones[this._sel], kind = KINDS[z.kind], body = this._el.body;
      body.style.height = (z.height || kind.height) + 'px';
      let kid = this._kids[this._sel];
      if (!kid) {
        if (customElements.get(kind.tag)) {
          kid = document.createElement(kind.tag);
          const { kind: _k, height: _h, icon: _i, ...cfg } = z;
          try { kid.setConfig(cfg); } catch (err) { kid = null; this._err = String(err && err.message ? err.message : err); }
        }
        if (!kid) {
          kid = document.createElement('div');
          kid.className = 'miss';
          kid.textContent = this._err || `De kaart "${kind.tag}" wordt geladen...`;
          if (!this._err) {
            const idx = this._sel, cfgRef = c;
            customElements.whenDefined(kind.tag).then(() => {
              if (this._config !== cfgRef) return;
              this._kids[idx] = null;
              if (this._sel === idx && this._built) this._mount();
            });
          }
          this._err = null;
        }
        this._kids[this._sel] = kid;
      }
      if (this._hass && 'setConfig' in kid) kid.hass = this._hass;
      body.replaceChildren(kid);
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const key = c.zones.map((z) => { const o = h.states[z.entity]; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + this._sel;
      if (this._built && key === this._key) return;
      if (!this._built) this._build();
      const e = this._el;
      const kinds = c.zones.map((z) => this._kindOf(h.states[z.entity]));

      if (this._sel == null) {
        let i = -1;
        try { const s = localStorage.getItem(this._store); if (s != null && c.zones[+s]) i = +s; } catch (err) { /* geen opslag beschikbaar */ }
        if (i < 0) i = kinds.findIndex((k) => WORD[k]);
        if (i < 0) i = kinds.findIndex((k) => k !== 'off' && k !== 'gone');
        this._sel = Math.max(0, i);
        this._mount();
      }
      this._key = c.zones.map((z) => { const o = h.states[z.entity]; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + this._sel;

      const active = [];
      c.zones.forEach((z, i) => {
        const o = h.states[z.entity], k = kinds[i], el = e.zns[i];
        const name = z.name || (o && o.attributes.friendly_name) || z.entity;
        const t = o && o.attributes && typeof o.attributes.current_temperature === 'number' ? o.attributes.current_temperature : null;
        el.style.setProperty('--zc', COLOR[k] || COLOR.idle);
        el.classList.toggle('sel', i === this._sel);
        el.classList.toggle('act', !!WORD[k]);
        el.classList.toggle('gone', k === 'gone');
        el.querySelector('.zl').textContent = name;
        el.querySelector('.zt').textContent = t == null ? '–' : t.toLocaleString('nl-NL', { maximumFractionDigits: 1 }) + '°';
        if (WORD[k]) active.push([name, k]);
      });
      const zs = c.zones[this._sel], ks = kinds[this._sel], os = h.states[zs.entity];
      const MODE = { cool: 'cool', heat: 'heat', dry: 'dry', fan_only: 'fan', heat_cool: 'auto', auto: 'auto' };
      const tc = zs.kind === 'airco' ? (ks === 'off' || ks === 'gone' ? null : (WORD[ks] ? COLOR[ks] : COLOR[MODE[os.state]] || COLOR.idle)) : (ks === 'heat' ? COLOR.heat : null);
      e.tint.style.opacity = tc ? '1' : '0';
      if (tc) e.tint.style.setProperty('--tc', tc);
      const on = kinds.filter((k) => k !== 'off' && k !== 'gone').length;
      e.name.textContent = c.name || 'Klimaat';
      e.pill.textContent = active.length === 1 ? `${active[0][0]} ${WORD[active[0][1]]}` : (active.length > 1 ? `${active.length} actief` : (on ? `${on} aan · in rust` : 'Alles uit'));
      if (active.length) e.pillBox.style.setProperty('--pc', active.length === 1 ? COLOR[active[0][1]] : COLOR.heat); else e.pillBox.style.removeProperty('--pc');
    }
  }

  if (!customElements.get('climate-hub-card')) {
    customElements.define('climate-hub-card', ClimateHubCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'climate-hub-card', name: 'Klimaat-tegel', description: 'Kies een verwarming of airco en bedien die in dezelfde tegel.' });
  }
})();

/* ===== nest-thermostat-card ===== */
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

/* ===== room-lights-card ===== */
/* Kamerverlichting-tegel: lampen, scenes en schakelaars van een kamer in een tegel, met lamp-afbeelding die meekleurt en optioneel het gemeten licht (lux) in de ruimte. v1.5.0 */
(() => {
  const WARM = [255, 180, 107];
  const COOL = [96, 165, 250];
  const SCENE_ICON = [
    [/helder|fel|bright/i, 'mdi:white-balance-sunny'], [/gedimd|dim/i, 'mdi:brightness-4'], [/ontspan|relax/i, 'mdi:sofa'],
    [/lezen|read/i, 'mdi:book-open-variant'], [/energie|energ/i, 'mdi:lightning-bolt'], [/nacht|night/i, 'mdi:weather-night'],
    [/film|tv|movie/i, 'mdi:movie-open'], [/nevel|mist/i, 'mdi:weather-fog'],
  ];

  const OFF_SUFFIX = ['led-strip-variant', 'lightbulb-cfl-spiral', 'track-light', 'string-lights', 'lightbulb-group', 'desk-lamp', 'lightbulb-spot'];
  const OUTLINE_SUFFIX = ['ceiling-light-multiple', 'ceiling-light', 'floor-lamp-torchiere-variant', 'floor-lamp', 'floor-lamp-dual', 'wall-sconce-flat', 'wall-sconce',
    'wall-sconce-round', 'lamp', 'lamps', 'globe-light'];
  const OFF_SPECIAL = { 'spotlight-beam': 'spotlight', lightbulb: 'lightbulb-outline', 'lightbulb-on': 'lightbulb-outline' };
  const offIcon = (icon) => {
    const n = String(icon).replace(/^mdi:/, '');
    if (OFF_SPECIAL[n]) return 'mdi:' + OFF_SPECIAL[n];
    if (OFF_SUFFIX.includes(n)) return 'mdi:' + n + '-off';
    if (OUTLINE_SUFFIX.includes(n)) return 'mdi:' + n + '-outline';
    return icon;
  };

  const ART = `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c0"/><stop offset="1" class="c1"/></linearGradient>
    <radialGradient id="pool" cx=".5" cy=".5" r=".5"><stop offset="0" class="c0"/><stop offset="1" class="c1"/></radialGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a646f"/><stop offset="1" stop-color="#2c333b"/></linearGradient>
  </defs>
  <g class="glow">
    <path d="M40 62L16 138h88L80 62z" fill="url(#cone)"/>
    <ellipse cx="60" cy="138" rx="46" ry="8" fill="url(#pool)"/>
  </g>
  <path d="M60 0v30" stroke="#59626c" stroke-width="1.6"/>
  <rect x="55" y="28" width="10" height="7" rx="2" fill="#6d7782"/>
  <path d="M51 35h18c9 4 15 14 16 27H35c1-13 7-23 16-27z" fill="url(#shade)"/>
  <path d="M35 62h50" stroke="#1d2228" stroke-width="1.4" stroke-linecap="round"/>
  <ellipse class="bulb" cx="60" cy="64" rx="10" ry="6.5"/>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;--lc:255,180,107;--lv:0;
  --la:rgb(var(--lc));--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:calc(var(--lv) * .9);transition:opacity .6s;
  background:linear-gradient(120deg,rgba(var(--lc),.2),transparent 60%)}
.top{display:flex;gap:14px;height:132px;position:relative}
.art{flex:0 0 auto;height:100%;aspect-ratio:120/150}
.art svg{display:block;width:100%;height:100%}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:var(--pc,var(--secondary-text-color));background:color-mix(in srgb,var(--pc,var(--secondary-text-color)) 15%,transparent)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-on="1"] .pill{--pc:#d98a1c}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.big{font-size:30px;line-height:1.1;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.big small{font-size:15px;font-weight:500;color:var(--secondary-text-color);margin-left:4px;letter-spacing:0}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foot{display:flex;gap:6px}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit}
.act{flex:1 1 0;height:32px;border-radius:16px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;transition:transform .1s}
.act ha-icon{--mdc-icon-size:16px;display:flex;color:var(--secondary-text-color)}
.act:active,.sc:active{transform:scale(.96)}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 0 -4px 2px}
.scenes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.sc{height:36px;border-radius:12px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 8px;min-width:0;transition:transform .1s,background .3s,color .3s}
.sc ha-icon{--mdc-icon-size:16px;display:flex;flex:0 0 auto;color:var(--secondary-text-color);transition:color .3s}
.sc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sc.hit{background:#d98a1c;color:#fff}
.sc.hit ha-icon{color:#fff}
.lights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.lt{position:relative;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 10px 0 7px;min-width:0;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--c:255,180,107}
.fillbar{position:absolute;inset:0 auto 0 0;width:0;background:rgba(var(--c),.3);transition:width .25s ease}
.lt.drag .fillbar{transition:none}
.ic{position:relative;flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent);color:var(--secondary-text-color);transition:background .3s,color .3s}
.ic ha-icon{--mdc-icon-size:19px;display:flex}
.lt.on .ic{background:rgb(var(--c));color:var(--ict,#3b2a10)}
.tx{position:relative;flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.ln{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv{font-size:11.5px;color:var(--secondary-text-color);font-variant-numeric:tabular-nums}
.lux{display:flex;align-items:center;gap:9px;width:100%;box-sizing:border-box;height:40px;border-radius:12px;background:var(--chip);padding:0 14px 0 9px;margin:0;text-align:left;position:relative;transition:transform .1s}
.lux:active{transform:scale(.98)}
.lux ha-icon{flex:0 0 auto;--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color)}
.lxt{flex:0 0 auto;font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;font-variant-numeric:tabular-nums}
.lxt small{font-size:12px;font-weight:500;color:var(--secondary-text-color);margin-left:5px}
.lxbar{flex:1 1 auto;min-width:40px;height:6px;border-radius:3px;position:relative;background:linear-gradient(90deg,#27324f,#5a6aa0 28%,#e2b65c 66%,#ffe38f)}
.lxdot{position:absolute;top:50%;left:var(--p,0%);width:13px;height:13px;border-radius:50%;box-sizing:border-box;background:var(--card-background-color,#fff);border:3px solid var(--primary-text-color);transform:translate(-50%,-50%);transition:left .6s}
.lux[data-na="1"] .lxbar{opacity:.3}
.lux[data-na="1"] .lxdot{display:none}
/* afbeelding */
.c0{stop-color:rgb(var(--lc));stop-opacity:.9}
.c1{stop-color:rgb(var(--lc));stop-opacity:0}
.glow{opacity:calc(var(--lv) * .95);transition:opacity .6s}
ha-card[data-on="1"] .glow{animation:rl-breathe 4s ease-in-out infinite}
.bulb{fill:#8d96a0;transition:fill .6s}
ha-card[data-on="1"] .bulb{fill:rgb(var(--lc));filter:drop-shadow(0 0 5px rgba(var(--lc),.9))}
@keyframes rl-breathe{0%,100%{opacity:calc(var(--lv) * .95)}50%{opacity:calc(var(--lv) * .75)}}
@media (prefers-reduced-motion:reduce){.glow{animation:none!important}}
`;

  // gemeten licht: grens in lux, omschrijving
  const LUX = [[3, 'Donker'], [20, 'Schemerig'], [100, 'Zacht licht'], [400, 'Licht'], [Infinity, 'Helder']];
  const luxWord = (v) => LUX.find(([max]) => v < max)[1];
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  class RoomLightsCard extends HTMLElement {
    static getStubConfig() { return { name: 'Kamer', lights: [], scenes: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.lights) || !config.lights.length) throw new Error('Geef minimaal een lamp op (lights: [...])');
      const norm = (x) => (typeof x === 'string' ? { entity: x } : x);
      this._config = { ...config, lights: config.lights.map(norm), scenes: (config.scenes || []).map(norm), switches: (config.switches || []).map(norm) };
      this._lux = config.lux ? (typeof config.lux === 'string' ? config.lux : config.lux.entity) : '';
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
    }

    getCardSize() { const c = this._config; return 4 + Math.ceil(c.lights.length / 2) + Math.ceil(c.scenes.length / 3) + Math.ceil(c.switches.length / 2); }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _label(item, o) {
      if (item.name) return item.name;
      const room = this._config.name || '';
      let n = (o && o.attributes && o.attributes.friendly_name) || item.entity;
      if (room) n = n.replace(new RegExp('\\s*\\b' + room.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b\\s*', 'ig'), ' ').replace(/\s+/g, ' ').trim() || n;
      return n.charAt(0).toUpperCase() + n.slice(1);
    }

    _svc(domain, service, data) {
      const h = this._hass;
      if (h) Promise.resolve(h.callService(domain, service, data)).catch(() => {});
    }

    _build() {
      const c = this._config, h = this._hass;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const scenes = c.scenes.map((s, i) => {
        const label = this._label(s, h.states[s.entity]);
        const icon = s.icon || (SCENE_ICON.find(([re]) => re.test(label)) || [0, 'mdi:palette'])[1];
        return `<button class="sc" type="button" data-i="${i}"><ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span></button>`;
      }).join('');
      const lights = c.lights.map((l, i) => `<div class="lt" data-i="${i}" role="button" tabindex="0"><div class="fillbar"></div><div class="ic"><ha-icon></ha-icon></div><div class="tx"><span class="ln"></span><span class="lv"></span></div></div>`).join('');
      const switches = c.switches.map((l, i) => `<div class="lt sw" data-i="${i}" role="button" tabindex="0"><div class="fillbar"></div><div class="ic"><ha-icon></ha-icon></div><div class="tx"><span class="ln"></span><span class="lv"></span></div></div>`).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-on="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot">
        <button class="act off" type="button"><ha-icon icon="mdi:lightbulb-off-outline"></ha-icon>Alles uit</button>
        <button class="act on" type="button"><ha-icon icon="mdi:lightbulb-on-outline"></ha-icon>Alles aan</button>
      </div>
    </div>
  </div>
  ${this._lux && c.lux_style !== 'text' ? '<button class="lux" type="button"><ha-icon icon="mdi:brightness-5"></ha-icon><span class="lxt"></span><span class="lxbar"><span class="lxdot"></span></span></button>' : ''}
  ${scenes ? `<div class="lbl">Scènes</div><div class="scenes">${scenes}</div>` : ''}
  <div class="lbl">Lampen</div>
  <div class="lights">${lights}</div>
  ${switches ? `<div class="lbl">${esc(c.switches_title || 'Schakelaars')}</div><div class="lights sws">${switches}</div>` : ''}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), lux: $('.lux'), lxt: $('.lxt'), lts: [...this.shadowRoot.querySelectorAll('.lt:not(.sw)')], sws: [...this.shadowRoot.querySelectorAll('.lt.sw')] };
      const all = c.lights.map((l) => l.entity);
      $('.act.off').addEventListener('click', () => this._svc('homeassistant', 'turn_off', { entity_id: all }));
      $('.act.on').addEventListener('click', () => this._svc('homeassistant', 'turn_on', { entity_id: all }));
      this.shadowRoot.querySelectorAll('.sc').forEach((b) => b.addEventListener('click', () => {
        this._svc('scene', 'turn_on', { entity_id: c.scenes[+b.dataset.i].entity });
        this.shadowRoot.querySelectorAll('.sc.hit').forEach((x) => x.classList.remove('hit'));
        b.classList.add('hit');
        clearTimeout(this._hitT);
        this._hitT = setTimeout(() => b.classList.remove('hit'), 2500);
      }));
      if (this._el.lux) this._el.lux.addEventListener('click', () => this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: this._lux } })));
      this._el.lts.forEach((el) => this._bindLight(el, c.lights[+el.dataset.i].entity));
      this._el.sws.forEach((el) => {
        const id = c.switches[+el.dataset.i].entity;
        el.addEventListener('click', () => this._svc('homeassistant', 'toggle', { entity_id: id }));
        el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this._svc('homeassistant', 'toggle', { entity_id: id }); } });
      });
      this._built = true;
    }

    _bindLight(el, id) {
      let sx = 0, sy = 0, startPct = 0, drag = false, active = false, lastSent = 0, lastPct = -1, pendT = null;
      const send = (force) => {
        if (!force && this._dragPct === lastPct) return;
        lastSent = Date.now(); lastPct = this._dragPct;
        this._svc('light', 'turn_on', { entity_id: id, brightness_pct: this._dragPct, transition: 0 });
      };
      const live = () => {
        const wait = 150 - (Date.now() - lastSent);
        if (wait <= 0) send(); else if (!pendT) pendT = setTimeout(() => { pendT = null; send(); }, wait);
      };
      const finish = () => {
        clearTimeout(pendT); pendT = null; send(true); lastPct = -1;
        el._holdUntil = Date.now() + 2000;
        setTimeout(() => { this._key = ''; this._update(); }, 2100);
      };
      const dimmable = () => {
        const o = this._hass.states[id];
        if (!o || !id.startsWith('light.')) return false;
        const m = o.attributes.supported_color_modes || [];
        return m.some((x) => x !== 'onoff');
      };
      const start = (x, y) => {
        active = true; drag = false; sx = x; sy = y;
        const o = this._hass.states[id];
        startPct = o && o.state === 'on' ? Math.round(((o.attributes.brightness || 255) / 255) * 100) : 0;
      };
      const move = (x, y) => {
        if (!active) return false;
        const dx = x - sx, dy = y - sy;
        if (!drag) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { active = false; return false; }
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) || !dimmable()) return false;
          drag = true; el.classList.add('drag');
        }
        const pct = Math.max(1, Math.min(100, Math.round(startPct + (dx / el.clientWidth) * 100)));
        this._dragPct = pct;
        el.querySelector('.fillbar').style.width = pct + '%';
        el.querySelector('.lv').textContent = pct + '%';
        el.classList.add('on');
        live();
        return true;
      };
      const stop = (cancelled) => {
        if (!active) return;
        const wasDrag = drag;
        active = false; drag = false; el.classList.remove('drag');
        if (wasDrag) finish(); else if (!cancelled) this._svc('homeassistant', 'toggle', { entity_id: id });
      };
      // muis en pen
      el.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'touch' || ev.button > 0) return;
        start(ev.clientX, ev.clientY);
        if (el.setPointerCapture) { try { el.setPointerCapture(ev.pointerId); } catch (e) { /* niet ondersteund */ } }
      });
      el.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'touch') move(ev.clientX, ev.clientY); });
      el.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'touch') stop(false); });
      el.addEventListener('pointercancel', (ev) => { if (ev.pointerType !== 'touch') stop(true); });
      // aanraakscherm
      el.addEventListener('touchstart', (ev) => {
        if (ev.touches.length !== 1) { stop(true); return; }
        start(ev.touches[0].clientX, ev.touches[0].clientY);
      }, { passive: true });
      el.addEventListener('touchmove', (ev) => {
        const t = ev.touches[0];
        if (t && move(t.clientX, t.clientY)) { if (ev.cancelable) ev.preventDefault(); ev.stopPropagation(); }
      }, { passive: false });
      el.addEventListener('touchend', (ev) => { if (active && ev.cancelable) ev.preventDefault(); stop(false); });
      el.addEventListener('touchcancel', () => stop(true));
      el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this._svc('homeassistant', 'toggle', { entity_id: id }); } });
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const key = c.lights.concat(c.switches).map((l) => { const o = h.states[l.entity]; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + (this._lux && h.states[this._lux] ? h.states[this._lux].state : '');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el;
      let on = 0, sum = 0, rgb = [0, 0, 0], avail = 0;
      c.lights.forEach((l, i) => {
        const o = h.states[l.entity], el = e.lts[i];
        const ok = o && o.state !== 'unavailable' && o.state !== 'unknown';
        const isOn = ok && o.state === 'on';
        const a = (o && o.attributes) || {};
        const pct = isOn ? (typeof a.brightness === 'number' ? Math.max(1, Math.round((a.brightness / 255) * 100)) : 100) : 0;
        const col = isOn && Array.isArray(a.rgb_color) ? a.rgb_color : WARM;
        if (ok) avail += 1;
        if (isOn) { on += 1; sum += pct; rgb = rgb.map((v, k) => v + col[k]); }
        const frozen = el.classList.contains('drag') || (el._holdUntil || 0) > Date.now();
        if (!frozen) el.classList.toggle('on', isOn);
        const icOn = l.icon || 'mdi:lightbulb', icName = isOn ? icOn : (l.icon_off || offIcon(icOn)), ic = el.querySelector('ha-icon');
        if (ic.getAttribute('icon') !== icName) { ic.setAttribute('icon', icName); ic.icon = icName; }
        el.style.setProperty('--c', col.join(','));
        el.style.setProperty('--ict', 0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2] < 140 ? '#fff' : '#3b2a10');
        el.style.opacity = ok ? '' : '.45';
        el.querySelector('.ln').textContent = this._label(l, o);
        if (!frozen) {
          el.querySelector('.fillbar').style.width = pct + '%';
          el.querySelector('.lv').textContent = !ok ? 'Niet beschikbaar' : (isOn ? (typeof a.brightness === 'number' ? pct + '%' : 'Aan') : 'Uit');
        }
      });
      c.switches.forEach((l, i) => {
        const o = h.states[l.entity], el = e.sws[i];
        const ok = o && o.state !== 'unavailable' && o.state !== 'unknown';
        const isOn = ok && o.state === 'on';
        el.classList.toggle('on', isOn);
        const icOn = l.icon || 'mdi:toggle-switch-variant', icName = isOn ? icOn : (l.icon_off || (l.icon ? offIcon(icOn) : 'mdi:toggle-switch-variant-off')), ic = el.querySelector('ha-icon');
        if (ic.getAttribute('icon') !== icName) { ic.setAttribute('icon', icName); ic.icon = icName; }
        el.style.setProperty('--c', COOL.join(','));
        el.style.setProperty('--ict', '#fff');
        el.style.opacity = ok ? '' : '.45';
        el.querySelector('.ln').textContent = this._label(l, o);
        el.querySelector('.fillbar').style.width = isOn ? '100%' : '0';
        el.querySelector('.lv').textContent = !ok ? 'Niet beschikbaar' : (isOn ? 'Aan' : 'Uit');
      });
      const n = c.lights.length, avg = on ? Math.round(sum / on) : 0;
      const mix = on ? rgb.map((v) => Math.round(v / on)) : WARM;
      e.card.dataset.on = on ? '1' : '0';
      e.card.style.setProperty('--lc', mix.join(','));
      e.card.style.setProperty('--lv', on ? (0.35 + 0.65 * (avg / 100) * Math.min(1, 0.4 + on / n)).toFixed(2) : '0');
      e.name.textContent = (c.title || 'Verlichting') + (c.name ? ' ' + c.name.toLowerCase() : '');
      e.pill.textContent = on ? `${on} van ${n} aan` : 'Alles uit';
      e.big.innerHTML = on ? `${avg}<small>% gemiddeld</small>` : 'Uit';
      const lo = this._lux ? h.states[this._lux] : null, lx = lo && isFinite(parseFloat(lo.state)) ? Math.max(0, parseFloat(lo.state)) : null;
      const lxTxt = lx == null ? '' : `${Math.round(lx).toLocaleString('nl-NL')} lx`;
      e.sub.textContent = avail < n ? `${n - avail} niet beschikbaar` : this._lux && c.lux_style === 'text' && lx != null ? `${n === 1 ? '1 lamp' : n + ' lampen'} · gemeten licht ${lxTxt}` : (on ? 'Tik = aan/uit · sleep = dimmen' : (n === 1 ? '1 lamp' : `${n} lampen`));
      if (e.lux) {
        e.lux.dataset.na = lx == null ? '1' : '0';
        e.lxt.innerHTML = lx == null ? 'Licht niet gemeten' : `${luxWord(lx)}<small>${lxTxt}</small>`;
        // logaritmische schaal van 1 tot 1000 lux: het oog ervaart licht ook zo
        e.lux.style.setProperty('--p', (lx == null ? 0 : Math.min(100, Math.max(0, (Math.log10(lx + 1) / 3) * 100))).toFixed(1) + '%');
        e.lux.setAttribute('aria-label', lx == null ? 'Gemeten licht niet beschikbaar' : `Gemeten licht: ${lxTxt}, ${luxWord(lx).toLowerCase()}`);
      }
    }
  }

  if (!customElements.get('room-lights-card')) {
    customElements.define('room-lights-card', RoomLightsCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'room-lights-card', name: 'Kamerverlichting-tegel', description: 'Lampen, scenes en schakelaars van een kamer in een tegel.' });
  }
})();

/* ===== family-agenda-card ===== */
/* Agenda-tegel: familie-agenda met afvalophaaldagen, aanklikbare dagen en een lijst met komende afspraken. v1.1.1 */
(() => {
  const WD = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  const WDL = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  const MO = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const WASTE = [
    [/organic|gft|groente/i, 'GFT', '70,160,90', 'mdi:leaf'],
    [/non-recyclable|rest/i, 'Restafval', '110,120,130', 'mdi:trash-can'],
    [/paper|papier/i, 'Papier', '56,132,220', 'mdi:newspaper-variant'],
    [/packag|verpak|pmd|plastic/i, 'Verpakkingen', '240,140,40', 'mdi:recycle'],
    [/christmas|kerstboom/i, 'Kerstboom', '47,143,78', 'mdi:pine-tree'],
  ];
  const wasteOf = (s) => WASTE.find(([re]) => re.test(s || '')) || [null, s || 'Afval', '110,120,130', 'mdi:trash-can'];

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <ellipse cx="58" cy="104" rx="52" ry="5" fill="#000" opacity=".1"/>
  <g class="bin" transform="translate(82 50)">
    <circle cx="9" cy="50" r="4.5" fill="#2b3138"/>
    <path class="bb" d="M3 13h27l-2.8 33a3.5 3.5 0 0 1-3.5 3.200H9.300a3.5 3.5 0 0 1-3.5-3.200z"/>
    <path d="M11 20l-.8 22M22 20l.8 22M16.5 20v22" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>
    <rect class="bl" x="0" y="7" width="33" height="7" rx="2.5"/>
    <rect class="bl" x="19" y="3" width="10" height="5" rx="2"/>
  </g>
  <g class="cal">
    <rect x="10" y="20" width="72" height="80" rx="11" fill="#fff" stroke="#c6cdd5"/>
    <path class="hd" d="M10 31a11 11 0 0 1 11-11h50a11 11 0 0 1 11 11v12H10z"/>
    <rect x="27" y="13" width="5.5" height="14" rx="2.750" fill="#4a5461"/><rect x="59.5" y="13" width="5.5" height="14" rx="2.750" fill="#4a5461"/>
    <text class="tmo" x="46" y="38.5" text-anchor="middle"></text>
    <text class="tdn" x="46" y="79" text-anchor="middle"></text>
    <text class="twd" x="46" y="92" text-anchor="middle"></text>
  </g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --ac:99,102,241;--wc:110,120,130;--wn:230,150,30;--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,rgba(var(--ac),.18),transparent 62%)}
ha-card[data-busy="1"]::before{opacity:1}
.top{display:flex;gap:14px;min-height:124px;position:relative}
.art{flex:0 0 auto;height:124px;align-self:center;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:var(--secondary-text-color);background:var(--chip)}
ha-card[data-busy="1"] .pill{color:rgb(var(--ac));background:rgba(var(--ac),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:5px 0}
.big{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foot{display:flex;gap:6px}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.ws{flex:1 1 0;min-width:0;height:32px;border-radius:16px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:6px;padding:0 10px 0 4px;transition:transform .1s,background .3s}
.ws.waste{background:rgba(var(--wc),.18)}
.ws:active,.ev:active,.dy:active,.nv:active,.back:active{transform:scale(.97)}
.wi{flex:0 0 auto;width:24px;height:24px;border-radius:50%;background:color-mix(in srgb,var(--secondary-text-color) 55%,transparent);color:#fff;display:flex;align-items:center;justify-content:center;transition:background .3s}
.ws.waste .wi{background:rgb(var(--wc))}
.wi ha-icon{--mdc-icon-size:15px;display:flex}
.ws.two{height:auto;min-height:38px;border-radius:14px;padding:5px 10px 5px 6px;gap:8px}
.ws.two .wt{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.wx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.wk{font-size:10.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wk:empty{display:none}
.wt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wd{flex:0 0 auto;font-weight:500;color:var(--secondary-text-color);white-space:nowrap}
ha-card[data-soon="1"] .wd{color:rgb(var(--wn));font-weight:700}
.lblrow{display:flex;align-items:center;justify-content:space-between;margin:0 0 -4px 2px;min-height:24px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbl.solo{margin:2px 0 -4px 2px}
.nav{display:flex;gap:4px}
.nv{width:26px;height:24px;border-radius:12px;background:var(--chip);color:var(--primary-text-color);display:flex;align-items:center;justify-content:center;transition:transform .1s,opacity .3s}
.nv ha-icon{--mdc-icon-size:18px;display:flex}
.nv[disabled]{opacity:.35;cursor:default}
.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.dy{height:50px;border-radius:12px;background:var(--chip);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:0;transition:transform .1s,background .25s,box-shadow .25s}
.dy.today{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--secondary-text-color) 50%,transparent)}
.dy.sel{background:rgba(var(--ac),.22);box-shadow:inset 0 0 0 2px rgba(var(--ac),.75)}
.dw{font-size:10.5px;font-weight:600;color:var(--secondary-text-color);line-height:1.1;text-transform:capitalize}
.dn{font-size:14px;font-weight:600;color:var(--primary-text-color);line-height:1.15;font-variant-numeric:tabular-nums}
.dts{display:flex;gap:3px;height:6px;align-items:center}
.dts i{width:5px;height:5px;border-radius:50%;background:rgb(var(--c,var(--ac)))}
.list{display:flex;flex-direction:column;gap:6px}
.ev{position:relative;min-height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;gap:9px;padding:5px 10px 5px 6px;min-width:0;--c:var(--ac);transition:transform .1s}
.ev.now{background:rgba(var(--c),.16)}
.dtb{flex:0 0 auto;width:34px;display:flex;flex-direction:column;align-items:center;line-height:1.1}
.dtb b{font-size:15px;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.dtb span{font-size:10.5px;font-weight:600;color:var(--secondary-text-color);text-transform:capitalize}
.dtb.same{visibility:hidden}
.bar{flex:0 0 auto;width:4px;align-self:stretch;border-radius:2px;background:rgb(var(--c))}
.tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.25}
.ln{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv{font-size:11.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ev.open .ln,.ev.open .lv{white-space:normal}
.evi{flex:0 0 auto;display:flex;color:rgb(var(--c))}
.evi ha-icon{--mdc-icon-size:18px;display:flex}
.more,.empty{font-size:12px;color:var(--secondary-text-color);text-align:center;padding:2px 0 0}
.empty{padding:12px 0}
.back{align-self:center;height:30px;padding:0 14px 0 8px;border-radius:15px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:4px;transition:transform .1s}
.back ha-icon{--mdc-icon-size:18px;display:flex;color:var(--secondary-text-color)}
/* afbeelding */
.hd{fill:rgb(var(--ac))}
.tmo{font-size:11px;font-weight:700;fill:#fff;letter-spacing:.12em}
.tdn{font-size:36px;font-weight:700;fill:#1f2630;letter-spacing:-.03em}
.twd{font-size:9.5px;font-weight:600;fill:#6a7480}
.bb,.bl{fill:rgb(var(--wc));transition:fill .6s}
.bl{filter:brightness(.82)}
.bin{transform-box:fill-box;transform-origin:50% 100%;opacity:0;transition:opacity .5s}
ha-card[data-bin="1"] .bin{opacity:1}
ha-card[data-soon="1"] .bin{animation:ag-wiggle 1.6s ease-in-out infinite}
@keyframes ag-wiggle{0%,60%,100%{transform:translate(82px,50px) rotate(0)}70%{transform:translate(82px,50px) rotate(-5deg)}80%{transform:translate(82px,50px) rotate(4deg)}90%{transform:translate(82px,50px) rotate(-2deg)}}
@container (max-width:350px){.top{min-height:112px;gap:12px}.art{height:112px}.big{font-size:19px}.dot{display:none}.pill{padding:5px 8px}}
@media (prefers-reduced-motion:reduce){.bin{animation:none!important}}
`;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const dayKey = (d) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const norm = (x) => (typeof x === 'string' ? { entity: x } : x);
  const dm = (d) => `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`;

  class FamilyAgendaCard extends HTMLElement {
    static getStubConfig() { return { name: 'Agenda', calendars: [] }; }

    setConfig(config) {
      if (!config || (!Array.isArray(config.calendars) && !config.waste)) throw new Error('Geef minimaal een agenda op (calendars: [...])');
      this._config = { days: 21, max: 6, ...config, calendars: (config.calendars || []).map(norm) };
      this._events = null;
      this._open = new Set();
      this._sel = null;
      this._page = 0;
      this._loadedAt = 0;
      this._sig = '';
      this._built = false;
      this._key = '';
      if (this._hass) { this._maybeLoad(); this._update(); }
    }

    set hass(hass) { this._hass = hass; this._maybeLoad(); this._update(); }

    getCardSize() { return 8; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _now() { return this._config.now ? new Date(this._config.now) : new Date(); }

    _ids() { const c = this._config; return [...c.calendars.map((x) => x.entity), c.waste].filter(Boolean); }

    _pages() { return Math.max(1, Math.ceil(this._config.days / 7)); }

    _maybeLoad() {
      const h = this._hass;
      if (!h || !h.callApi) return;
      const sig = this._ids().map((id) => { const o = h.states[id]; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + dayKey(this._now());
      if (this._events && sig === this._sig && Date.now() - this._loadedAt < 600000) return;
      if (this._loading && sig === this._sig) return;
      this._sig = sig;
      this._load();
    }

    _load() {
      const h = this._hass, c = this._config;
      const start = midnight(this._now()), end = addDays(start, this._pages() * 7);
      const q = `?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
      this._loading = true;
      this._loadedAt = Date.now();
      Promise.all(this._ids().map((id) => Promise.resolve(h.callApi('GET', `calendars/${id}${q}`)).then((r) => [id, r || []]).catch(() => [id, null])))
        .then((res) => {
          const out = [];
          res.forEach(([id, list]) => (list || []).forEach((ev) => {
            const allDay = !!(ev.start && ev.start.date);
            const s = allDay ? new Date(ev.start.date + 'T00:00:00') : new Date(ev.start && ev.start.dateTime);
            const e2 = allDay ? new Date(ev.end.date + 'T00:00:00') : new Date(ev.end && ev.end.dateTime);
            if (isNaN(s)) return;
            out.push({ id, title: ev.summary || '(geen titel)', loc: ev.location || '', allDay, start: s, end: isNaN(e2) ? s : e2, waste: id === c.waste });
          }));
          out.sort((a, b) => dayKey(a.start) - dayKey(b.start) || (b.allDay - a.allDay) || (a.start - b.start));
          this._events = out;
          this._failed = res.every(([, list]) => list === null);
          this._loading = false;
          this._key = '';
          this._update();
        });
    }

    _pick(date) {
      const today = midnight(this._now());
      const k = date ? dayKey(date) : null;
      this._sel = !date || k === dayKey(today) || (this._sel && dayKey(this._sel) === k) ? null : midnight(date);
      if (this._sel) {
        const diff = Math.round((this._sel - today) / 86400000);
        this._page = Math.max(0, Math.min(this._pages() - 1, Math.floor(diff / 7)));
      } else this._page = 0;
      this._key = '';
      this._update();
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-busy="0" data-soon="0" data-bin="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot"><button class="ws" type="button"><span class="wi"><ha-icon icon="mdi:calendar-arrow-right"></ha-icon></span><span class="wx"><span class="wk"></span><span class="wt"></span></span><span class="wd"></span></button></div>
    </div>
  </div>
  <div class="lblrow"><span class="lbl wl"></span><span class="nav"><button class="nv prev" type="button" aria-label="Vorige week"><ha-icon icon="mdi:chevron-left"></ha-icon></button><button class="nv next" type="button" aria-label="Volgende week"><ha-icon icon="mdi:chevron-right"></ha-icon></button></span></div>
  <div class="week"></div>
  <div class="lbl solo ll"></div>
  <div class="list"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), ws: $('.ws'), week: $('.week'), list: $('.list'),
        wl: $('.wl'), ll: $('.ll'), prev: $('.prev'), next: $('.next'), tmo: $('.tmo'), tdn: $('.tdn'), twd: $('.twd') };
      this._el.ws.addEventListener('click', () => {
        if (this._jump) this._pick(this._jump);
        else if (c.waste && this._el.ws.classList.contains('waste')) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: c.waste } }));
      });
      this._el.prev.addEventListener('click', () => { if (this._page > 0) { this._page -= 1; this._key = ''; this._update(); } });
      this._el.next.addEventListener('click', () => { if (this._page < this._pages() - 1) { this._page += 1; this._key = ''; this._update(); } });
      this._el.week.addEventListener('click', (ev) => {
        const cell = ev.target.closest('.dy');
        if (cell) this._pick(new Date(+cell.dataset.t));
      });
      this._el.list.addEventListener('click', (ev) => {
        if (ev.target.closest('.back')) { this._pick(null); return; }
        const row = ev.target.closest('.ev');
        if (!row) return;
        const k = row.dataset.k;
        if (this._open.has(k)) this._open.delete(k); else this._open.add(k);
        row.classList.toggle('open');
      });
      this._built = true;
    }

    _when(ev) {
      if (ev.allDay) {
        const days = Math.round((midnight(ev.end) - midnight(ev.start)) / 86400000), last = addDays(ev.end, -1);
        return days > 1 ? `Hele dag · t/m ${dm(last)}` : 'Hele dag';
      }
      return `${hhmm(ev.start)} – ${hhmm(ev.end)}`;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const now = this._now(), today = midnight(now), tk = dayKey(today);
      if (this._sel && dayKey(this._sel) <= tk) this._sel = null;
      const sel = this._sel || today, sk = dayKey(sel), isToday = sk === tk;
      const key = [tk, sk, this._page, this._events ? this._events.length : -1, this._loadedAt, this._failed ? 1 : 0].join('~');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el, evs = this._events || [];
      const colorOf = (ev) => (ev.waste ? wasteOf(ev.title)[2] : ((c.calendars.find((x) => x.entity === ev.id) || {}).color || 'var(--ac)'));
      const titleOf = (ev) => (ev.waste ? wasteOf(ev.title)[1] + ' aan de weg' : ev.title);
      const diffDays = (d) => Math.round((midnight(d) - today) / 86400000);
      const lastKey = (x) => dayKey(x.allDay ? addDays(x.end, -1) : x.end);
      const onDay = (x, k) => dayKey(x.start) <= k && lastKey(x) >= k;
      const setIcon = (el, icon) => { if (el.getAttribute('icon') !== icon) { el.setAttribute('icon', icon); el.icon = icon; } };

      // afbeelding: de gekozen dag
      e.tmo.textContent = MO[sel.getMonth()].toUpperCase();
      e.tdn.textContent = sel.getDate();
      e.twd.textContent = WDL[sel.getDay()];

      // gekozen dag
      const mine = evs.filter((x) => !x.waste);
      const dayEvs = mine.filter((x) => onDay(x, sk));
      e.card.dataset.busy = dayEvs.length ? '1' : '0';
      e.name.textContent = c.name || 'Agenda';
      e.pill.textContent = !this._events ? 'Laden...' : (isToday ? (dayEvs.length ? `${dayEvs.length} vandaag` : 'Vrij vandaag') : (dayEvs.length ? `${dayEvs.length} ${dayEvs.length === 1 ? 'afspraak' : 'afspraken'}` : 'Vrij'));
      const nextAfter = mine.filter((x) => dayKey(x.start) > sk)[0];
      if (!this._events) { e.big.textContent = 'Agenda laden...'; e.sub.textContent = ''; }
      else if (this._failed) { e.big.textContent = 'Agenda niet bereikbaar'; e.sub.textContent = ''; }
      else if (dayEvs.length) {
        const first = (isToday && dayEvs.find((x) => !x.allDay && x.end >= now)) || dayEvs[0];
        e.big.textContent = first.title;
        e.sub.textContent = (isToday ? '' : `${dm(sel)} · `) + this._when(first) + (dayEvs.length > 1 ? ` · +${dayEvs.length - 1} meer` : '');
      } else {
        e.big.textContent = 'Niets gepland';
        e.sub.textContent = isToday ? 'Vandaag geen afspraken' : `${WDL[sel.getDay()]} ${sel.getDate()} ${MO[sel.getMonth()]}`;
      }

      // afval: alleen op de dag zelf, of vandaag als het morgen wordt opgehaald
      const wasteDay = evs.find((x) => x.waste && dayKey(x.start) === sk);
      const wasteTomorrow = isToday ? evs.find((x) => x.waste && diffDays(x.start) === 1) : null;
      const w = wasteDay || wasteTomorrow;
      const wi = e.ws.querySelector('ha-icon'), wt = e.ws.querySelector('.wt'), wd = e.ws.querySelector('.wd'), wk = e.ws.querySelector('.wk');
      e.ws.classList.toggle('waste', !!w);
      e.card.dataset.bin = w ? '1' : '0';
      e.card.dataset.soon = w && isToday ? '1' : '0';
      this._jump = null;
      wk.textContent = '';
      e.ws.classList.toggle('two', !w && !!nextAfter);
      if (w) {
        const info = wasteOf(w.title);
        e.card.style.setProperty('--wc', info[2]);
        setIcon(wi, info[3]);
        wt.textContent = info[1];
        wd.textContent = wasteDay ? (isToday ? 'vandaag' : 'ophaaldag') : 'morgen';
      } else {
        setIcon(wi, 'mdi:calendar-arrow-right');
        wd.textContent = '';
        if (nextAfter) { wk.textContent = `Volgende · ${dm(nextAfter.start)}`; wt.textContent = nextAfter.title; this._jump = nextAfter.start; } else wt.textContent = this._events ? 'Geen afspraken in zicht' : 'Laden...';
      }

      // weekstrook
      const pages = this._pages();
      if (this._page > pages - 1) this._page = pages - 1;
      const first = addDays(today, this._page * 7), lastDay = addDays(first, 6);
      e.wl.textContent = this._page === 0 ? 'Komende 7 dagen' : `${first.getDate()} ${MO[first.getMonth()]} – ${lastDay.getDate()} ${MO[lastDay.getMonth()]}`;
      e.prev.disabled = this._page === 0;
      e.next.disabled = this._page >= pages - 1;
      e.week.innerHTML = Array.from({ length: 7 }, (_, i) => {
        const d = addDays(first, i), k = dayKey(d);
        const dots = evs.filter((x) => (x.waste ? dayKey(x.start) === k : onDay(x, k))).slice(0, 4).map((x) => `<i style="--c:${colorOf(x)}"></i>`).join('');
        return `<button class="dy${k === sk ? ' sel' : ''}${k === tk ? ' today' : ''}" type="button" data-t="${d.getTime()}" aria-label="${WDL[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}"><span class="dw">${WD[d.getDay()]}</span><span class="dn">${d.getDate()}</span><span class="dts">${dots}</span></button>`;
      }).join('');

      // lijst: overzicht bij vandaag, anders alleen de gekozen dag
      const row = (x, d, same, nowRow) => {
        const rk = x.id + '|' + x.start.getTime() + '|' + x.title;
        const n = diffDays(d);
        const sub = x.waste ? (n <= 0 ? 'Vandaag is de ophaaldag' : n === 1 ? 'Vanavond buiten zetten' : 'De avond ervoor buiten zetten') : this._when(x) + (x.loc ? ` · ${x.loc}` : '');
        return `<button class="ev${nowRow ? ' now' : ''}${this._open.has(rk) ? ' open' : ''}" type="button" data-k="${esc(rk)}" style="--c:${colorOf(x)}">
          <span class="dtb${same ? ' same' : ''}"><span>${dayKey(d) === tk ? 'nu' : WD[d.getDay()]}</span><b>${d.getDate()}</b></span><span class="bar"></span>
          <span class="tx"><span class="ln">${esc(titleOf(x))}</span><span class="lv">${esc(sub)}</span></span>${x.waste ? `<span class="evi"><ha-icon icon="${wasteOf(x.title)[3]}"></ha-icon></span>` : ''}</button>`;
      };
      if (!this._events) { e.ll.textContent = 'Komende afspraken'; e.list.innerHTML = '<div class="empty">Afspraken laden...</div>'; }
      else if (isToday) {
        const rows = evs.filter((x) => (x.waste ? dayKey(x.start) >= tk : lastKey(x) >= tk));
        const shown = rows.slice(0, c.max);
        let prev = null;
        e.ll.textContent = 'Komende afspraken';
        e.list.innerHTML = !shown.length ? '<div class="empty">Geen afspraken in de komende weken</div>' : shown.map((x) => {
          const d = dayKey(x.start) < tk ? today : x.start, k = dayKey(d), same = k === prev;
          prev = k;
          return row(x, d, same, k === tk);
        }).join('') + (rows.length > shown.length ? `<div class="more">en nog ${rows.length - shown.length} in de komende ${pages} weken · tik op een dag om die te bekijken</div>` : '');
      } else {
        const rows = evs.filter((x) => (x.waste ? dayKey(x.start) === sk : onDay(x, sk)));
        e.ll.textContent = `${WDL[sel.getDay()]} ${sel.getDate()} ${MO[sel.getMonth()]}`;
        e.list.innerHTML = (rows.length ? rows.map((x, i) => row(x, sel, i > 0, true)).join('') : '<div class="empty">Niets gepland op deze dag</div>')
          + '<button class="back" type="button"><ha-icon icon="mdi:chevron-left"></ha-icon>Terug naar vandaag</button>';
      }
    }
  }

  if (!customElements.get('family-agenda-card')) {
    customElements.define('family-agenda-card', FamilyAgendaCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'family-agenda-card', name: 'Agenda-tegel', description: 'Familie-agenda met afvalophaaldagen, aanklikbare dagen en komende afspraken.' });
  }
})();

/* ===== home-controls-card ===== */
/* Bediening-tegel: garagedeur met afbeelding plus schakelaars voor sfeer, kerstverlichting en automatiseringen. v1.0.0 */
(() => {
  const COLORS = { party: '168,85,247', xmas: '214,58,58', warm: '240,160,60', auto: '56,152,236', ok: '76,175,110' };
  const BULBS = ['#e5484d', '#f2b33d', '#46a758', '#3e8ef7', '#b65fd3'];
  const wire = 'M8 39' + 'q5.8 6 11.6 0'.repeat(10);
  const bulbs = Array.from({ length: 10 }, (_, i) => `<circle class="bulb b${i % 3}" cx="${(13.8 + i * 11.6).toFixed(1)}" cy="43.6" r="2.4" fill="${BULBS[i % 5]}"/>`).join('');
  const flakes = [[14, 0], [34, 1.1], [52, 2.3], [70, 0.6], [88, 1.7], [108, 2.8], [124, 0.3], [44, 3.2], [98, 3.6]]
    .map(([x, d], i) => `<circle class="flake" cx="${x}" cy="4" r="${i % 3 ? 1.5 : 2}" style="animation-delay:-${d}s"/>`).join('');
  const confetti = [[10, '#e5484d', 0], [20, '#f2b33d', 0.7], [31, '#3e8ef7', 1.5], [42, '#46a758', 0.3], [53, '#b65fd3', 1.1], [64, '#f2b33d', 1.9], [75, '#e5484d', 0.5], [86, '#3e8ef7', 1.3], [97, '#46a758', 2.1], [108, '#b65fd3', 0.9], [119, '#f2b33d', 1.6]]
    .map(([x, col, d]) => `<rect class="conf" x="${x}" y="16" width="5.5" height="3.2" rx=".8" fill="${col}" style="animation-delay:-${d}s"/>`).join('');
  const panels = [0, 1, 2, 3].map((i) => `<rect x="27" y="${52 + i * 15}" width="78" height="15" fill="#eef1f4" stroke="#b9c1c9" stroke-width=".8"/>`).join('');
  const slots = [0, 1, 2, 3].map((i) => `<rect class="slot" x="${33 + i * 17.5}" y="71" width="13.5" height="7" rx="1.5"/>`).join('');

  const ART = `
<svg viewBox="2 18 128 100" aria-hidden="true">
  <defs>
    <clipPath id="hc-open"><rect x="27" y="52" width="78" height="60"/></clipPath>
    <linearGradient id="hc-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f7f9"/><stop offset="1" stop-color="#dfe4e9"/></linearGradient>
    <radialGradient id="hc-pg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c14bf5" stop-opacity=".55"/><stop offset="1" stop-color="#c14bf5" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="pglow" cx="66" cy="70" rx="66" ry="56" fill="url(#hc-pg)"/>
  <ellipse cx="66" cy="114" rx="62" ry="6" fill="#000" opacity=".1"/>
  <rect x="12" y="34" width="108" height="79" rx="3" fill="url(#hc-wall)" stroke="#c3cad1"/>
  <rect x="27" y="52" width="78" height="61" fill="#1b2026"/>
  <g clip-path="url(#hc-open)">
    <rect class="inlight" x="27" y="52" width="78" height="61"/>
    <g class="disco"><path d="M66 52v6" stroke="#8e99a4" stroke-width="1"/><circle cx="66" cy="63" r="5.5" fill="#d7dfe6" stroke="#9aa4ae" stroke-width=".6"/><path d="M60.5 63h11M66 57.5v11M62 59.5q4 3.5 8 0M62 66.5q4-3.5 8 0" fill="none" stroke="#9aa4ae" stroke-width=".6"/><circle class="spark" cx="64" cy="61" r="1.3" fill="#fff"/></g>
    <g class="car">
      <ellipse cx="66" cy="110" rx="27" ry="2.6" fill="#000" opacity=".4"/>
      <rect x="45" y="103" width="8" height="8" rx="2" fill="#11161b"/><rect x="79" y="103" width="8" height="8" rx="2" fill="#11161b"/>
      <path d="M43 106v-11q0-6 6-8l5-10q2-4 7-4h10q5 0 7 4l5 10q6 2 6 8v11z" fill="#c8d1d9"/>
      <path d="M52.5 86l4-8q1-2 4-2h11q3 0 4 2l4 8z" fill="#2b3640"/>
      <rect class="hl" x="45.5" y="91" width="9.5" height="4" rx="2"/><rect class="hl" x="77" y="91" width="9.5" height="4" rx="2"/>
      <rect x="58" y="98" width="16" height="4.5" rx="1.5" fill="#8e99a4"/>
    </g>
    <g class="door">${panels}${slots}<rect x="62" y="104" width="8" height="2.4" rx="1.2" fill="#9aa4ae"/></g>
  </g>
  <rect x="27" y="52" width="78" height="61" fill="none" stroke="#aab2ba" stroke-width="1.6"/>
  <rect x="6" y="26" width="120" height="11" rx="3.5" fill="#3d4650"/>
  <path class="snowcap" d="M6 30q0-5 7-5q8-4 17-1q11-5 22-1q12-5 24 0q12-5 22 0q10-3 18 1q10 0 10 6v1H6z" fill="#fff" stroke="#d3dbe3" stroke-width=".6"/>
  <circle class="lampglow" cx="19.5" cy="60" r="10"/>
  <rect class="lamp" x="17" y="55" width="5" height="9" rx="2"/>
  <g class="xmas"><path d="${wire}" fill="none" stroke="#2f3a33" stroke-width=".8"/>${bulbs}
    <rect x="113.5" y="108" width="3" height="5" fill="#7a5a3c"/><path d="M115 86l5 7.5h-2l4.5 7h-2.5l4.5 7.5h-19l4.5-7.5h-2.5l4.5-7h-2z" fill="#2f8f4e"/>
    <circle cx="115" cy="85.5" r="1.8" fill="#f2b33d"/><circle cx="113" cy="97" r="1.2" fill="#e5484d"/><circle cx="118" cy="103" r="1.2" fill="#3e8ef7"/><circle cx="111.5" cy="105" r="1.2" fill="#f2b33d"/></g>
  <g class="snow">${flakes}</g>
  <g class="confs">${confetti}</g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --ok:76,175,110;--wn:230,150,30;--mv:56,152,236;--sc:var(--ok);--op:0;
  --chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-door="open"]{--sc:var(--wn);--op:1}
ha-card[data-door="opening"]{--sc:var(--mv);--op:1}
ha-card[data-door="closing"]{--sc:var(--mv);--op:0}
ha-card[data-door="gone"]{--sc:150,158,166}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,rgba(var(--sc),.2),transparent 62%)}
ha-card[data-door="open"]::before,ha-card[data-door="opening"]::before,ha-card[data-door="closing"]::before{opacity:1}
.top{display:flex;gap:14px;height:120px;position:relative}
.art{flex:0 0 auto;height:100%;aspect-ratio:128/100}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-door="opening"] .dot,ha-card[data-door="closing"] .dot{animation:hc-pulse 1s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.big{font-size:27px;line-height:1.1;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foot{display:flex;gap:6px}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0}
.go{flex:1 1 0;min-width:0;height:32px;border-radius:16px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 8px;transition:transform .1s,background .3s,color .3s}
.go ha-icon{--mdc-icon-size:16px;display:flex;flex:0 0 auto;color:var(--secondary-text-color)}
.go span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.go:active,.it:active{transform:scale(.97)}
.go.cf{background:rgb(var(--wn));color:#fff}
.go.cf ha-icon{color:#fff}
.go[disabled]{opacity:.5;cursor:default}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 0 -4px 2px}
.grp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.grp.wide{grid-template-columns:minmax(0,1fr)}
.it{position:relative;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 10px 0 7px;min-width:0;text-align:left;--c:240,160,60;transition:transform .1s,background .3s}
.it.on{background:rgba(var(--c),.22)}
.it.gone{opacity:.45}
.ic{flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent);color:var(--secondary-text-color);transition:background .3s,color .3s}
.ic ha-icon{--mdc-icon-size:19px;display:flex}
.it.on .ic{background:rgb(var(--c));color:#fff}
.tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.ln{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv{font-size:11.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.knob{flex:0 0 auto;width:32px;height:18px;border-radius:9px;background:color-mix(in srgb,var(--secondary-text-color) 35%,transparent);position:relative;transition:background .3s}
.knob::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .25s}
.it.on .knob{background:rgb(var(--c))}
.it.on .knob::after{transform:translateX(14px)}
/* afbeelding */
.door{transform:translateY(calc(var(--op) * -59px));transition:transform 2.6s ease-in-out}
.slot{fill:#aeb9c4;transition:fill .5s}
.inlight{fill:#ffd9a0;opacity:0;transition:opacity 1.2s}
.hl{fill:#77828d;transition:fill .8s}
.lamp{fill:#8b96a1;transition:fill .6s}
.lampglow{fill:#ffcf7a;opacity:0;transition:opacity .8s}
ha-card[data-door="open"] .inlight,ha-card[data-door="opening"] .inlight{opacity:.16}
ha-card[data-door="open"] .hl,ha-card[data-door="opening"] .hl{fill:#fff3c4;filter:drop-shadow(0 0 3px #ffe9a0)}
ha-card[data-door="open"] .lamp,ha-card[data-door="opening"] .lamp,ha-card[data-door="closing"] .lamp{fill:#ffc04d}
ha-card[data-door="open"] .lampglow,ha-card[data-door="opening"] .lampglow,ha-card[data-door="closing"] .lampglow{opacity:.45}
.xmas,.snow,.snowcap,.confs,.pglow,.disco{opacity:0;transition:opacity .8s}
ha-card[data-xmas="1"] .xmas,ha-card[data-xmas="1"] .snow{opacity:1}
ha-card[data-xmas="1"] .snowcap{opacity:.95}
ha-card[data-xmas="1"] .bulb{animation:hc-twinkle 1.8s ease-in-out infinite}
ha-card[data-xmas="1"] .b1{animation-delay:-.6s}
ha-card[data-xmas="1"] .b2{animation-delay:-1.2s}
.flake{fill:#fff;stroke:#9db7d0;stroke-width:.7}
ha-card[data-xmas="1"] .flake{animation:hc-fall 4s linear infinite}
ha-card[data-party="1"] .confs,ha-card[data-party="1"] .pglow,ha-card[data-party="1"] .disco{opacity:1}
ha-card[data-party="1"] .spark{animation:hc-twinkle .6s ease-in-out infinite}
ha-card[data-party="1"] .conf{animation:hc-conf 2.4s linear infinite;transform-box:fill-box;transform-origin:center}
ha-card[data-party="1"] .pglow{animation:hc-hue 5s linear infinite}
ha-card[data-party="1"] .slot{fill:#d16bff;animation:hc-hue 2.5s linear infinite}
ha-card[data-party="1"] .inlight{fill:#c14bf5;opacity:.38;animation:hc-hue 2.5s linear infinite}
@keyframes hc-pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes hc-twinkle{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes hc-fall{0%{transform:translate(0,10px)}50%{transform:translate(4px,62px)}100%{transform:translate(-2px,114px)}}
@keyframes hc-conf{0%{transform:translateY(-4px) rotate(0);opacity:1}85%{opacity:1}100%{transform:translateY(98px) rotate(540deg);opacity:0}}
@keyframes hc-hue{to{filter:hue-rotate(360deg)}}
@container (max-width:380px){.top{height:104px;gap:12px}.big{font-size:23px}}
@media (prefers-reduced-motion:reduce){.flake,.conf,.bulb,.pglow,.slot,.inlight,.dot{animation:none!important}.door{transition:none}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const when = (d) => {
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 86400000);
    return (diff === 0 ? 'vandaag' : diff === 1 ? 'gisteren' : d.getDate() + ' ' + MONTHS[d.getMonth()]) + ' ' + hhmm(d);
  };
  const OFF_ICON = { 'mdi:hexagram': 'mdi:hexagram-outline', 'mdi:string-lights': 'mdi:string-lights-off', 'mdi:motion-sensor': 'mdi:motion-sensor-off', 'mdi:party-popper': 'mdi:party-popper' };

  class HomeControlsCard extends HTMLElement {
    static getStubConfig() { return { name: 'Bediening', cover: '', groups: [] }; }

    setConfig(config) {
      if (!config || !config.cover) throw new Error('Geef een garagedeur op (cover: cover.xxx)');
      this._config = { groups: [], ...config };
      this._items = [];
      this._config.groups.forEach((g) => (g.items || []).forEach((it) => this._items.push(typeof it === 'string' ? { entity: it } : it)));
      this._built = false;
      this._key = '';
      this._armed = false;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    disconnectedCallback() { clearTimeout(this._armT); this._armed = false; }

    getCardSize() { return 4 + this._config.groups.length; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) {
      const h = this._hass;
      if (h) Promise.resolve(h.callService(domain, service, data)).catch(() => {});
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      let n = 0;
      const groups = c.groups.map((g) => {
        const items = (g.items || []).map(() => { const i = n++; const it = this._items[i];
          return `<button class="it" type="button" data-i="${i}"><span class="ic"><ha-icon></ha-icon></span><span class="tx"><span class="ln"></span><span class="lv"></span></span>${g.wide || it.knob ? '<span class="knob"></span>' : ''}</button>`; }).join('');
        return `${g.title ? `<div class="lbl">${esc(g.title)}</div>` : ''}<div class="grp${g.wide ? ' wide' : ''}">${items}</div>`;
      }).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-door="closed" data-xmas="0" data-party="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot"><button class="go" type="button"><ha-icon icon="mdi:garage-open-variant"></ha-icon><span></span></button></div>
    </div>
  </div>
  ${groups}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), go: $('.go'), goIcon: $('.go ha-icon'), goTxt: $('.go span'), its: [...this.shadowRoot.querySelectorAll('.it')] };
      this._el.go.addEventListener('click', () => this._door());
      this._el.its.forEach((b) => b.addEventListener('click', () => this._svc('homeassistant', 'toggle', { entity_id: this._items[+b.dataset.i].entity })));
      this._built = true;
    }

    _door() {
      const c = this._config, o = this._hass.states[c.cover];
      if (!o || o.state === 'unavailable' || o.state === 'unknown' || o.state === 'opening' || o.state === 'closing') return;
      if (o.state === 'closed') {
        if (!this._armed) {
          this._armed = true;
          clearTimeout(this._armT);
          this._armT = setTimeout(() => { this._armed = false; this._key = ''; this._update(); }, 4000);
        } else {
          this._armed = false;
          clearTimeout(this._armT);
          this._svc('cover', 'open_cover', { entity_id: c.cover });
        }
      } else this._svc('cover', 'close_cover', { entity_id: c.cover });
      this._key = '';
      this._update();
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [c.cover, c.party, c.christmas, ...this._items.map((i) => i.entity)];
      const key = ids.map((id) => { const o = id ? h.states[id] : null; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + this._armed;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el, o = h.states[c.cover];
      const ok = o && o.state !== 'unavailable' && o.state !== 'unknown';
      const st = ok ? o.state : 'gone';
      const what = c.cover_name || 'Garage';
      if (st !== 'closed') this._armed = false;
      e.card.dataset.door = ['open', 'closed', 'opening', 'closing', 'gone'].includes(st) ? st : 'open';
      e.card.dataset.xmas = c.christmas && h.states[c.christmas] && h.states[c.christmas].state === 'on' ? '1' : '0';
      e.card.dataset.party = c.party && h.states[c.party] && h.states[c.party].state === 'on' ? '1' : '0';
      e.name.textContent = c.name || 'Bediening';
      e.pill.textContent = { closed: 'Dicht', open: 'Open', opening: 'Opent', closing: 'Sluit', gone: 'Offline' }[st] || 'Open';
      e.big.textContent = `${what} ${{ closed: 'dicht', open: 'open', opening: 'gaat open', closing: 'gaat dicht', gone: 'offline' }[st] || 'open'}`;
      const since = ok && o.last_changed ? new Date(o.last_changed) : null;
      e.sub.textContent = !ok ? 'Garagedeur niet beschikbaar' : (this._armed ? 'Tik nogmaals om te openen' : (since && !isNaN(since) ? `Sinds ${when(since)}` : ''));
      const moving = st === 'opening' || st === 'closing';
      e.go.disabled = !ok || moving;
      e.go.classList.toggle('cf', this._armed);
      const icon = st === 'closed' ? 'mdi:garage-open-variant' : 'mdi:garage-variant';
      if (e.goIcon.getAttribute('icon') !== icon) { e.goIcon.setAttribute('icon', icon); e.goIcon.icon = icon; }
      e.goTxt.textContent = !ok ? 'Niet beschikbaar' : (moving ? 'Bezig...' : (st === 'closed' ? (this._armed ? 'Bevestig openen' : 'Openen') : 'Sluiten'));

      this._items.forEach((it, i) => {
        const s = h.states[it.entity], el = e.its[i];
        const iok = s && s.state !== 'unavailable' && s.state !== 'unknown';
        const on = iok && s.state === 'on';
        el.classList.toggle('on', on);
        el.classList.toggle('gone', !iok);
        el.style.setProperty('--c', COLORS[it.color] || it.color || COLORS.warm);
        const icOn = it.icon || (s && s.attributes.icon) || 'mdi:toggle-switch-variant';
        const icName = on ? icOn : (it.icon_off || OFF_ICON[icOn] || icOn), ic = el.querySelector('ha-icon');
        if (ic.getAttribute('icon') !== icName) { ic.setAttribute('icon', icName); ic.icon = icName; }
        el.querySelector('.ln').textContent = it.name || (s && s.attributes.friendly_name) || it.entity;
        let sub = !iok ? 'Niet beschikbaar' : (on ? 'Aan' : 'Uit');
        if (iok && it.entity.startsWith('automation.') && s.attributes.last_triggered) {
          const lt = new Date(s.attributes.last_triggered);
          if (!isNaN(lt)) sub += ` · laatst ${when(lt)}`;
        }
        el.querySelector('.lv').textContent = sub;
      });
    }
  }

  if (!customElements.get('home-controls-card')) {
    customElements.define('home-controls-card', HomeControlsCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'home-controls-card', name: 'Bediening-tegel', description: 'Garagedeur plus schakelaars voor sfeer, kerstverlichting en automatiseringen.' });
  }
})();

/* ===== security-card ===== */
/* Beveiliging-tegel: wie is er thuis, wat staat er open en wat zien de camera's, met eigen alarm, pincode en gastmodus, in een tegel. Met compact: true een kleine alarmtegel (status en pincode). Met vacation: true de vakantiestand. Met family: [...] familie via WiFi. v2.3.0 */
(() => {
  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="sc-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f7f9"/><stop offset="1" stop-color="#dde2e8"/></linearGradient>
  </defs>
  <ellipse cx="54" cy="104" rx="50" ry="5" fill="#000" opacity=".1"/>
  <rect x="72" y="20" width="10" height="20" rx="1.5" fill="#7d8894"/>
  <path d="M6 58L54 14l48 44z" fill="#3d4650" stroke="#3d4650" stroke-width="4" stroke-linejoin="round"/>
  <rect x="16" y="54" width="76" height="49" rx="2.5" fill="url(#sc-wall)" stroke="#c3cad1"/>
  <circle class="win" cx="54" cy="40" r="6.5"/>
  <rect class="win" x="23" y="64" width="17" height="15" rx="2"/>
  <rect class="win" x="68" y="64" width="17" height="15" rx="2"/>
  <path d="M31.5 64v15M23 71.500h17M76.5 64v15M68 71.500h17" stroke="#c3cad1" stroke-width="1"/>
  <rect x="46" y="70" width="16" height="33" rx="2" fill="#5b6672"/>
  <circle cx="58.5" cy="87" r="1.3" fill="#d7dde3"/>
  <g class="pings"><circle class="ping p1" cx="96" cy="84" r="17"/><circle class="ping p2" cx="96" cy="84" r="17"/></g>
  <g class="shield" transform="translate(79 62)">
    <path class="sh" d="M17 1l15 5.500v11c0 10-6 17.5-15 21.500C8 35 2 27.5 2 17.500v-11z"/>
    <path class="sy sy-ok" d="M10 20.500l5 5l9-10.5"/>
    <path class="sy sy-warn" d="M17 11v10.500M17 27v.5"/>
    <g class="sy sy-act"><circle cx="17" cy="15.5" r="3.8"/><path d="M9.5 28q7.5-9 15 0"/></g>
    <path class="sy sy-away" d="M12 18.500v-3.500a5 5 0 0 1 10 0v3.500M10.5 18.500h13v9h-13z"/>
    <g class="sy sy-vac"><rect x="10" y="15" width="14" height="10" rx="2"/><path d="M14 15v-2.500a1.500 1.500 0 0 1 1.500-1.500h3a1.500 1.500 0 0 1 1.500 1.500V15"/></g>
  </g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --ok:76,175,110;--wn:230,150,30;--al:226,62,52;--ac:56,152,236;--aw:99,102,241;--vc:20,150,140;--sc:var(--ok);
  --chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-mode="warn"],ha-card[data-mode="entry"]{--sc:var(--wn)}
ha-card[data-mode="alarm"]{--sc:var(--al)}
ha-card[data-mode="act"],ha-card[data-mode="guest"]{--sc:var(--ac)}
ha-card[data-mode="away"]{--sc:var(--aw)}
ha-card[data-mode="vac"]{--sc:var(--vc)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,rgba(var(--sc),.2),transparent 62%)}
ha-card:not([data-mode="ok"])::before{opacity:1}
.top{display:flex;gap:14px;height:124px;position:relative}
.art{flex:0 0 auto;height:100%;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode="alarm"] .dot,ha-card[data-mode="act"] .dot,ha-card[data-mode="entry"] .dot{animation:sc-pulse 1s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.big{font-size:26px;line-height:1.12;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
ha-card[data-mode="alarm"] .big{color:rgb(var(--al))}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.foot{display:flex;gap:6px}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left}
.fc{flex:1 1 0;min-width:0;height:32px;border-radius:16px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 8px;transition:transform .1s,background .3s,color .3s}
.fc ha-icon{--mdc-icon-size:16px;display:flex;flex:0 0 auto;color:var(--secondary-text-color)}
.fc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fc:active,.it:active{transform:scale(.97)}
.fc.on{background:rgb(var(--fcc,var(--aw)));color:#fff}
.fc.on ha-icon{color:#fff}
.fc.cf{background:rgb(var(--wn));color:#fff}
.fc.cf ha-icon{color:#fff}
.fc[disabled]{opacity:.5;cursor:default}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 0 -4px 2px}
.grp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.it{position:relative;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 10px 0 7px;min-width:0;--c:var(--ok);transition:transform .1s,background .3s}
.it.warn{--c:var(--wn);background:rgba(var(--wn),.2)}
.it.act{--c:var(--ac);background:rgba(var(--ac),.2)}
.it.al{--c:var(--al);background:rgba(var(--al),.16)}
.it.gone{opacity:.5}
.ic{flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent);color:var(--secondary-text-color);transition:background .3s,color .3s}
.ic ha-icon{--mdc-icon-size:19px;display:flex}
.it.safe .ic{background:rgba(var(--ok),.2);color:rgb(var(--ok))}
.it.warn .ic,.it.act .ic,.it.al .ic{background:rgb(var(--c));color:#fff}
.it.act .ic{animation:sc-pulse 1s ease-in-out infinite}
.av{flex:0 0 auto;width:32px;height:32px;border-radius:50%;box-shadow:0 0 0 2px rgb(var(--c,150,158,166));background:color-mix(in srgb,var(--secondary-text-color) 20%,transparent) center/cover no-repeat;display:flex;align-items:center;justify-content:center;
  font-size:13px;font-weight:700;color:var(--primary-text-color);margin-left:2px;transition:filter .4s,box-shadow .4s}
.it.out .av{box-shadow:0 0 0 2px color-mix(in srgb,var(--secondary-text-color) 45%,transparent);filter:grayscale(1);opacity:.75}
.tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.ln{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv{font-size:11.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.it.warn .lv{color:rgb(var(--wn));font-weight:600}
.it.act .lv{color:rgb(var(--ac));font-weight:600}
.it.al .lv{color:rgb(var(--al));font-weight:600}
.it.vc.solo{grid-column:1/-1}
.it.fm.on{--c:var(--ac);background:rgba(var(--ac),.18)}
.it.fm.on .ic{background:rgb(var(--ac));color:#fff}
.it.fm.on .lv{color:rgb(var(--ac));font-weight:600}
.it.fp .av{box-shadow:0 0 0 2px rgb(var(--ac));background-color:rgba(var(--ac),.2)}
.it.hide{display:none}
/* familie */
.fam{display:none;flex-direction:column;gap:8px;border-radius:14px;padding:10px;background:rgba(var(--ac),.1);box-shadow:inset 0 0 0 1.5px rgba(var(--ac),.35)}
ha-card[data-fam="1"] .fam{display:flex}
.famintro{font-size:12px;line-height:1.35;color:var(--secondary-text-color)}
.famlist{display:flex;flex-direction:column;gap:6px}
.frow{display:flex;align-items:center;gap:10px;min-height:48px;border-radius:12px;padding:0 6px 0 9px;background:var(--card-background-color,#fff);box-shadow:0 0 0 1px color-mix(in srgb,var(--secondary-text-color) 18%,transparent);text-align:left;width:100%;box-sizing:border-box}
.frow .av{width:30px;height:30px;font-size:12px}
.frow.home .av{box-shadow:0 0 0 2px rgb(var(--ac));background-color:rgba(var(--ac),.2)}
.frow .tx{flex:1 1 auto}
.frow .go2{flex:0 0 auto;font-size:12.5px;font-weight:600;color:rgb(var(--ac));padding:0 6px}
.frow.cf{background:rgba(var(--wn),.18)}
.frx{flex:0 0 auto;width:36px;height:36px;border-radius:10px;background:transparent;color:var(--secondary-text-color);display:flex;align-items:center;justify-content:center}
.frx ha-icon{--mdc-icon-size:18px;display:flex}
.fempty{font-size:12.5px;color:var(--secondary-text-color);text-align:center;padding:6px 0;line-height:1.35}
.fbtn{height:44px;border-radius:12px;background:rgb(var(--ac));color:#fff;font-size:14px;font-weight:600;display:flex;align-items:center;justify-content:center;text-align:center}
.fbtn[hidden],.fname[hidden]{display:none}
.fname{display:flex;flex-direction:column;gap:8px}
.fname label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;color:var(--secondary-text-color)}
.fname input{height:40px;border-radius:10px;border:1px solid color-mix(in srgb,var(--secondary-text-color) 40%,transparent);padding:0 10px;font:inherit;font-size:14px;color:var(--primary-text-color);background:var(--card-background-color,#fff)}
.fammsg{font-size:12px;text-align:center;min-height:16px;color:rgb(var(--ok));font-weight:600}
.fammsg.err{color:rgb(var(--al))}
.it.vac{--c:var(--vc);background:rgba(var(--vc),.16)}
.it.vac .ic{background:rgb(var(--vc));color:#fff}
.it.vac .lv{color:rgb(var(--vc));font-weight:600}
.it.cf{background:rgba(var(--wn),.2)}
.it.cf .ic{background:rgb(var(--wn));color:#fff}
.it.cf .lv{color:rgb(var(--wn));font-weight:600}
/* pincode */
.pad{display:none;flex-direction:column;gap:8px;border-radius:14px;padding:10px;background:rgba(var(--sc),.1);box-shadow:inset 0 0 0 1.5px rgba(var(--sc),.35)}
ha-card[data-pad="1"] .pad{display:flex}
.padhead{display:flex;align-items:center;gap:8px;min-height:28px}
.padt{flex:1 1 auto;min-width:0;font-size:14px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd{flex:0 0 auto;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;color:#fff;background:rgb(var(--sc));padding:4px 9px;border-radius:999px}
.padx{flex:0 0 auto;width:28px;height:28px;border-radius:50%;background:var(--chip);display:flex;align-items:center;justify-content:center;color:var(--secondary-text-color)}
.padx ha-icon{--mdc-icon-size:18px;display:flex}
.cd[hidden],.padx[hidden]{display:none}
.dots{display:flex;justify-content:center;gap:12px;min-height:14px;padding:2px 0}
.dots i{width:12px;height:12px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--primary-text-color);opacity:.5;transition:background .15s,opacity .15s}
.dots i.f{background:var(--primary-text-color);opacity:1}
.keys{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.k{height:46px;border-radius:12px;background:var(--card-background-color,#fff);box-shadow:0 0 0 1px color-mix(in srgb,var(--secondary-text-color) 20%,transparent);color:var(--primary-text-color);font-size:20px;font-weight:600;font-variant-numeric:tabular-nums;display:flex;align-items:center;justify-content:center;text-align:center;transition:transform .1s}
.k ha-icon{--mdc-icon-size:22px;display:flex;color:var(--secondary-text-color)}
.k.ok{background:rgb(var(--sc));color:#fff;box-shadow:none;font-size:15px}
.k:active{transform:scale(.96)}
.k[disabled]{opacity:.5;cursor:default}
.msg{font-size:12px;line-height:1.3;text-align:center;color:var(--secondary-text-color);min-height:16px}
.msg.err{color:rgb(var(--al));font-weight:600}
/* afbeelding */
.win{fill:#2f3944;stroke:#c3cad1;stroke-width:1;transition:fill .8s}
ha-card[data-home="1"] .win{fill:#ffd27a;filter:drop-shadow(0 0 3px rgba(255,200,90,.9))}
.sh{fill:rgb(var(--sc));stroke:var(--card-background-color,#fff);stroke-width:2.5;stroke-linejoin:round;transition:fill .5s}
.sy{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:0;transition:opacity .4s}
.sy-act circle{fill:#fff;stroke:none}
.sy-away{stroke-width:2.4}
.sy-vac{stroke-width:2.2}
ha-card[data-mode="vac"] .sy-vac,ha-card[data-mode="ok"] .sy-ok,ha-card[data-mode="warn"] .sy-warn,ha-card[data-mode="entry"] .sy-warn,ha-card[data-mode="alarm"] .sy-warn,ha-card[data-mode="act"] .sy-act,ha-card[data-mode="guest"] .sy-act,ha-card[data-mode="away"] .sy-away{opacity:1}
.ping{fill:none;stroke:rgb(var(--sc));stroke-width:2.5;opacity:0;transform-box:fill-box;transform-origin:center}
ha-card[data-mode="alarm"] .ping,ha-card[data-mode="act"] .ping,ha-card[data-mode="entry"] .ping{animation:sc-ring 1.6s ease-out infinite}
ha-card[data-mode="alarm"] .p2,ha-card[data-mode="act"] .p2,ha-card[data-mode="entry"] .p2{animation-delay:.8s}
ha-card[data-mode="alarm"] .shield{animation:sc-shake .5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes sc-pulse{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes sc-ring{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.5);opacity:0}}
@keyframes sc-shake{0%,100%{transform:translate(79px,62px) rotate(-4deg)}50%{transform:translate(79px,62px) rotate(4deg)}}
@container (max-width:380px){.top{height:112px;gap:12px}.big{font-size:23px}.fc{font-size:12px;padding:0 5px;gap:3px}.k{height:42px}}
@media (prefers-reduced-motion:reduce){.ping,.shield,.dot,.it .ic{animation:none!important}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const when = (iso) => {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 86400000);
    return (diff === 0 ? '' : diff === 1 ? 'gisteren ' : d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ') + hhmm(d);
  };
  const KIND = {
    garage: ['mdi:garage-variant', 'mdi:garage-open-variant', 'Dicht', 'Open'],
    door: ['mdi:door-closed', 'mdi:door-open', 'Dicht', 'Open'],
    window: ['mdi:window-closed-variant', 'mdi:window-open-variant', 'Dicht', 'Open'],
    lock: ['mdi:lock', 'mdi:lock-open-variant', 'Op slot', 'Van slot'],
    car: ['mdi:car-key', 'mdi:car-door', 'Op slot', 'Van slot'],
  };
  const ALARM = { disarmed: 'Alarm uit', armed_home: 'Alarm thuis', armed_away: 'Alarm aan', armed_night: 'Alarm nacht', armed_vacation: 'Alarm vakantie', armed_custom_bypass: 'Alarm aan', arming: 'Alarm gaat aan', pending: 'Alarm wacht', disarming: 'Alarm gaat uit', triggered: 'ALARM' };
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
  const norm = (x) => (typeof x === 'string' ? { entity: x } : x);
  const setIcon = (ic, icon) => { if (ic && ic.getAttribute('icon') !== icon) { ic.setAttribute('icon', icon); ic.icon = icon; } };
  const PAD_OFF = () => ({ mode: 'off', code: '', huis: '', msg: '', err: false, busy: false });

  class SecurityCard extends HTMLElement {
    static getStubConfig() { return { name: 'Beveiliging', persons: [], doors: [], cameras: [] }; }

    setConfig(config) {
      if (!config) throw new Error('Geen configuratie');
      this._config = { ...config, persons: (config.persons || []).map(norm), doors: (config.doors || []).map(norm), cameras: (config.cameras || []).map(norm), family: (config.family || []).filter((x) => typeof x === 'string') };
      this._fam = { stage: 'off', msg: '', err: false, pick: '', confirm: '' };
      this._famHuis = '';
      this._built = false;
      this._key = '';
      this._armed = false;
      this._vacArmed = false;
      this._padClosed = false;
      this._pad = PAD_OFF();
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
      if (this._fam && this._fam.stage === 'pick') this._renderFam();
    }

    connectedCallback() { if (this._hass && this._config) { this._key = ''; this._update(); } }

    disconnectedCallback() {
      clearInterval(this._tick); this._tick = null;
      clearTimeout(this._armT); clearTimeout(this._chkT); clearTimeout(this._vacT); clearTimeout(this._famT);
      this._armed = false;
      this._vacArmed = false;
    }

    getCardSize() { const c = this._config; return 3 + (c.panel ? 1 : 0) + Math.ceil(c.persons.length / 2) + Math.ceil(c.doors.length / 2) + Math.ceil(c.cameras.length / 2); }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) {
      const h = this._hass;
      return h ? Promise.resolve(h.callService(domain, service, data)) : Promise.reject(new Error('geen verbinding'));
    }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _good(o) { return !!o && o.state !== 'unavailable' && o.state !== 'unknown'; }

    _panelState() {
      const c = this._config, o = c.panel && this._hass ? this._hass.states[c.panel] : null;
      return this._good(o) ? o.state : null;
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const pill = (cls, i, inner) => `<button class="it ${cls}" type="button" data-g="${cls}" data-i="${i}">${inner}<span class="tx"><span class="ln"></span><span class="lv"></span></span></button>`;
      const group = (title, cls, list, inner) => (list.length ? `<div class="lbl">${esc(title)}</div><div class="grp">${list.map((x, i) => pill(cls, i, inner)).join('')}</div>` : '');
      const icn = (i) => `<span class="ic"><ha-icon icon="${i}"></ha-icon></span>`;
      const foot = c.panel
        ? `<button class="fc arm" type="button"><ha-icon icon="mdi:shield-lock-outline"></ha-icon><span></span></button>${c.guest ? '<button class="fc guest" type="button"><ha-icon icon="mdi:account-key-outline"></ha-icon><span>Gasten</span></button>' : ''}`
        : `${c.away ? '<button class="fc away" type="button"><ha-icon icon="mdi:home-export-outline"></ha-icon><span>Afwezig</span></button>' : ''}${c.alarm ? '<button class="fc alarm" type="button"><ha-icon icon="mdi:shield-home-outline"></ha-icon><span></span></button>' : ''}`;
      const keys = KEYS.map((k) => `<button class="k${k === 'ok' ? ' ok' : ''}" type="button" data-k="${k}" aria-label="${k === 'del' ? 'Wissen' : k === 'ok' ? 'Bevestigen' : 'Cijfer ' + k}">${k === 'del' ? '<ha-icon icon="mdi:backspace-outline"></ha-icon>' : k === 'ok' ? 'OK' : k}</button>`).join('');
      const pad = c.panel ? `<div class="pad"><div class="padhead"><span class="padt"></span><span class="cd" hidden></span><button class="padx" type="button" aria-label="Sluiten"><ha-icon icon="mdi:close"></ha-icon></button></div><div class="dots" role="img"></div><div class="keys">${keys}</div><div class="msg" aria-live="polite"></div></div>` : '';
      const fam = c.panel && c.family.length > 0;
      const alarmGrp = c.panel && (c.vacation || fam || c.last_event || c.guest_code_script)
        ? `<div class="lbl">${esc(c.alarm_title || 'Alarm')}</div><div class="grp">${c.vacation ? pill('vc' + (fam ? '' : ' solo'), 0, icn('mdi:bag-suitcase-outline')) : ''}${fam ? pill('fm', 0, icn('mdi:wifi')) : ''}${c.last_event ? pill('le', 0, icn('mdi:message-alert-outline')) : ''}${c.guest_code_script ? pill('gc', 0, icn('mdi:account-key')) : ''}</div>`
        : '';
      const famPanel = fam ? `<div class="fam"><div class="padhead"><span class="padt famt"></span><button class="padx famx" type="button" aria-label="Sluiten"><ha-icon icon="mdi:close"></ha-icon></button></div><div class="famintro"></div><div class="famlist"></div>
  <div class="fname" hidden><label>Naam<input class="famin" type="text" maxlength="40" autocomplete="off"></label><button class="fbtn famsave" type="button">Opslaan</button></div>
  <button class="fbtn famadd" type="button">＋ Telefoon toevoegen</button><div class="fammsg" aria-live="polite"></div></div>` : '';
      const famPills = fam ? c.family.map((x, i) => pill('fp hide', i, '<span class="av"></span>')).join('') : '';
      const personsGrp = (c.persons.length || famPills) ? `<div class="lbl">${esc(c.persons_title || 'Aanwezigheid')}</div><div class="grp">${c.persons.map((x, i) => pill('ps', i, '<span class="av"></span>')).join('')}${famPills}</div>` : '';
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="ok" data-home="0" data-pad="0" data-fam="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot">${foot}</div>
    </div>
  </div>
  ${pad}
  ${famPanel}
  ${alarmGrp}
  ${c.compact ? '' : personsGrp}
  ${c.compact ? '' : group(c.doors_title || 'Deuren en sloten', 'dr', c.doors, '<span class="ic"><ha-icon></ha-icon></span>')}
  ${c.compact ? '' : group(c.cameras_title || "Camera's", 'cm', c.cameras, '<span class="ic"><ha-icon></ha-icon></span>')}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), away: $('.away'), alarm: $('.alarm'), arm: $('.fc.arm'), guest: $('.fc.guest'),
        pad: $('.pad'), padt: $('.padt'), cd: $('.cd'), padx: $('.padx'), dots: $('.dots'), msg: $('.msg'), ok: $('.k.ok'), keys: $$('.k'),
        le: $('.it.le'), gc: $('.it.gc'), vc: $('.it.vc'), fm: $('.it.fm'), fp: $$('.it.fp'), ps: $$('.it.ps'), dr: $$('.it.dr'), cm: $$('.it.cm'),
        famBox: $('.fam'), famt: $('.famt'), famx: $('.famx'), famintro: $('.famintro'), famlist: $('.famlist'), fname: $('.fname'), famin: $('.famin'), famsave: $('.famsave'), famadd: $('.famadd'), fammsg: $('.fammsg') };
      const e = this._el;
      if (e.away) e.away.addEventListener('click', () => this._svc('homeassistant', 'toggle', { entity_id: c.away }).catch(() => {}));
      if (e.alarm) e.alarm.addEventListener('click', () => this._info(c.alarm));
      if (e.arm) e.arm.addEventListener('click', () => this._armTap());
      if (e.guest) e.guest.addEventListener('click', () => this._svc('input_boolean', 'toggle', { entity_id: c.guest }).catch(() => {}));
      if (e.padx) e.padx.addEventListener('click', () => this._padClose(true));
      e.keys.forEach((b) => b.addEventListener('click', () => this._press(b.dataset.k)));
      if (e.le) e.le.addEventListener('click', () => this._info(c.last_event));
      if (e.gc) e.gc.addEventListener('click', () => this._padOpen('guest1'));
      if (e.vc) e.vc.addEventListener('click', () => this._vacTap());
      if (e.fm) e.fm.addEventListener('click', () => this._famOpen('list'));
      if (e.famx) e.famx.addEventListener('click', () => this._famClose());
      if (e.famadd) e.famadd.addEventListener('click', () => { this._famClose(); this._padOpen('fam1'); });
      if (e.famsave) e.famsave.addEventListener('click', () => this._famSave());
      if (e.famlist) e.famlist.addEventListener('click', (ev) => {
        const rm = ev.target.closest('[data-rm]'), pk = ev.target.closest('[data-pick]');
        if (rm) this._famRemove(rm.dataset.rm); else if (pk) this._famPick(pk.dataset.pick);
      });
      e.fp.forEach((b, i) => b.addEventListener('click', () => { const m = this._family()[i]; if (m) this._info(m.tracker); }));
      e.ps.forEach((b, i) => b.addEventListener('click', () => this._info(c.persons[i].entity)));
      e.dr.forEach((b, i) => b.addEventListener('click', () => this._info(c.doors[i].entity)));
      e.cm.forEach((b, i) => b.addEventListener('click', () => this._info(c.cameras[i].camera || c.cameras[i].motion)));
      this._built = true;
    }

    // inschakelen met bevestiging, uitschakelen via pincode
    _armTap() {
      const c = this._config, st = this._panelState();
      if (!st) return;
      if (st === 'disarmed') {
        if (!this._armed) {
          this._armed = true;
          clearTimeout(this._armT);
          this._armT = setTimeout(() => { this._armed = false; this._key = ''; this._update(); }, 4000);
        } else {
          this._armed = false;
          clearTimeout(this._armT);
          this._svc('alarm_control_panel', 'alarm_arm_away', { entity_id: c.panel }).catch(() => {});
        }
        this._key = '';
        this._update();
      } else this._padOpen('disarm');
    }

    // vakantie handmatig aanzetten met bevestiging; staat hij aan, dan uitschakelen via pincode
    _vacTap() {
      const c = this._config, st = this._panelState();
      if (!st) return;
      if (st === 'disarmed' || st === 'armed_away') {
        if (!this._vacArmed) {
          this._vacArmed = true;
          clearTimeout(this._vacT);
          this._vacT = setTimeout(() => { this._vacArmed = false; this._key = ''; this._update(); }, 4000);
        } else {
          this._vacArmed = false;
          clearTimeout(this._vacT);
          this._svc('alarm_control_panel', 'alarm_arm_vacation', { entity_id: c.panel }).catch(() => {});
        }
        this._key = '';
        this._update();
      } else this._padOpen('disarm');
    }

    // familie: telefoons die via WiFi het alarm uit- en aanzetten
    _family() {
      const h = this._hass, c = this._config;
      if (!h) return [];
      return c.family.map((slot) => {
        const o = h.states[slot], v = o ? String(o.state) : '';
        if (v.indexOf('|') < 0) return null;
        const tracker = v.slice(0, v.indexOf('|')), name = v.slice(v.indexOf('|') + 1) || tracker;
        const t = h.states[tracker], home = this._good(t) && t.state === 'home';
        return { slot, tracker, name, home, since: t && t.last_changed ? when(t.last_changed) : '', device: (t && t.attributes.friendly_name) || tracker, gone: !this._good(t) };
      });
    }

    _famCandidates() {
      const h = this._hass;
      const taken = new Set(this._family().filter(Boolean).map((m) => m.tracker));
      return Object.values(h.states)
        .filter((s) => s.entity_id.startsWith('device_tracker.') && s.attributes.source_type === 'router' && s.state === 'home' && !taken.has(s.entity_id))
        .sort((a, b) => new Date(b.last_changed) - new Date(a.last_changed))
        .slice(0, 12);
    }

    _famOpen(stage, msg, err) {
      if (this._pad.mode !== 'off') this._pad = PAD_OFF();
      this._fam = { stage, msg: msg || '', err: !!err, pick: '', confirm: '' };
      this._renderPad();
      this._renderFam();
    }

    _famClose() {
      this._fam = { stage: 'off', msg: '', err: false, pick: '', confirm: '' };
      this._famHuis = '';
      this._renderFam();
    }

    _famPick(tracker) {
      const t = this._hass.states[tracker];
      this._fam.stage = 'name';
      this._fam.pick = tracker;
      this._fam.msg = '';
      this._renderFam();
      const nm = ((t && t.attributes.friendly_name) || '').replace(/[-_]/g, ' ').replace(/\|/g, '').trim();
      this._el.famin.value = nm.slice(0, 40);
      try { this._el.famin.focus(); } catch (err) { /* geen focus */ }
    }

    _famVerify(check, okMsg, failMsg) {
      clearTimeout(this._famT);
      this._famT = setTimeout(() => {
        const ok = check();
        this._famHuis = '';
        this._famOpen('list', ok ? okMsg : failMsg, !ok);
        this._key = '';
        this._update();
      }, 900);
    }

    _famSave() {
      const c = this._config, f = this._fam, tracker = f.pick;
      const name = String(this._el.famin.value || '').replace(/\|/g, '').trim().slice(0, 40);
      if (!tracker) return;
      if (!name) { f.msg = 'Geef de telefoon een naam'; f.err = true; this._renderFam(); return; }
      f.msg = 'Opslaan...'; f.err = false; this._renderFam();
      const [dom, svc] = String(c.family_script).split('.');
      const check = () => c.family.some((s) => { const o = this._hass.states[s]; return o && String(o.state).split('|')[0] === tracker; });
      this._svc(dom, svc, { actie: 'toevoegen', apparaat: tracker, naam: name, huiscode: this._famHuis })
        .then(() => this._famVerify(check, `${name} toegevoegd`, 'Huiscode onjuist of de lijst is vol'), () => this._famVerify(check, `${name} toegevoegd`, 'Huiscode onjuist of de lijst is vol'));
    }

    _famRemove(tracker) {
      const c = this._config, f = this._fam;
      if (f.confirm !== tracker) {
        f.confirm = tracker; f.msg = ''; this._renderFam();
        clearTimeout(this._famT);
        this._famT = setTimeout(() => { if (this._fam.confirm === tracker) { this._fam.confirm = ''; this._renderFam(); } }, 4000);
        return;
      }
      const m = this._family().find((x) => x && x.tracker === tracker);
      f.confirm = ''; f.msg = 'Verwijderen...'; f.err = false; this._renderFam();
      const [dom, svc] = String(c.family_script).split('.');
      const check = () => !c.family.some((s) => { const o = this._hass.states[s]; return o && String(o.state).split('|')[0] === tracker; });
      this._svc(dom, svc, { actie: 'verwijderen', apparaat: tracker })
        .then(() => this._famVerify(check, `${m ? m.name : 'Telefoon'} verwijderd`, 'Verwijderen lukte niet'), () => this._famVerify(check, `${m ? m.name : 'Telefoon'} verwijderd`, 'Verwijderen lukte niet'));
    }

    _renderFam() {
      const e = this._el, f = this._fam;
      if (!e || !e.famBox) return;
      const open = f.stage !== 'off';
      e.card.dataset.fam = open ? '1' : '0';
      if (!open) return;
      const avatar = (n) => esc(String(n).charAt(0).toUpperCase());
      e.famt.textContent = { list: 'Familie', pick: 'Kies de telefoon', name: 'Wie is dit?' }[f.stage];
      e.famintro.textContent = {
        list: 'Deze telefoons zetten het alarm uit als ze thuiskomen op de WiFi, en weer aan als iedereen weg is.',
        pick: 'Laat de telefoon nu met de thuis-WiFi verbinden. Dit zijn de apparaten die nu verbonden zijn en nog niet in de lijst staan.',
        name: 'Geef de telefoon een naam. Die zie je in de tegel en in de melding.',
      }[f.stage];
      e.famadd.hidden = f.stage !== 'list';
      e.fname.hidden = f.stage !== 'name';
      if (f.stage === 'list') {
        const ms = this._family().filter(Boolean);
        const free = this._config.family.length - ms.length;
        e.famadd.hidden = free <= 0;
        e.famlist.innerHTML = ms.length
          ? ms.map((m) => `<div class="frow${m.home ? ' home' : ''}${f.confirm === m.tracker ? ' cf' : ''}"><span class="av">${avatar(m.name)}</span><span class="tx"><span class="ln">${esc(m.name)}</span><span class="lv">${f.confirm === m.tracker ? 'Tik nogmaals om te verwijderen' : esc(m.device) + ' · ' + (m.gone ? 'onbekend' : m.home ? 'Thuis via WiFi' : 'Weg' + (m.since ? ' · laatst ' + esc(m.since) : ''))}</span></span><button class="frx" type="button" data-rm="${esc(m.tracker)}" aria-label="${esc(m.name)} verwijderen"><ha-icon icon="mdi:close"></ha-icon></button></div>`).join('')
          : '<div class="fempty">Nog geen telefoons toegevoegd.</div>';
      } else if (f.stage === 'pick') {
        const cs = this._famCandidates();
        e.famlist.innerHTML = cs.length
          ? cs.map((s) => `<button class="frow" type="button" data-pick="${esc(s.entity_id)}"><span class="av">${avatar(s.attributes.friendly_name || s.entity_id.slice(15))}</span><span class="tx"><span class="ln">${esc(s.attributes.friendly_name || s.entity_id)}</span><span class="lv">Verbonden sinds ${esc(when(s.last_changed))}</span></span><span class="go2">Kies</span></button>`).join('')
          : '<div class="fempty">Geen nieuwe WiFi-apparaten gevonden. Staat de telefoon op de thuis-WiFi, en is de UniFi Network-integratie toegevoegd?</div>';
      } else {
        e.famlist.innerHTML = '';
      }
      e.fammsg.textContent = f.msg;
      e.fammsg.classList.toggle('err', !!f.err);
    }

    _padOpen(mode) {
      if (this._fam && this._fam.stage !== 'off') { this._fam = { stage: 'off', msg: '', err: false, pick: '', confirm: '' }; this._renderFam(); }
      this._padClosed = false;
      this._pad = { ...PAD_OFF(), mode, msg: mode === 'guest1' || mode === 'fam1' ? 'Voer eerst de huiscode in' : '' };
      this._renderPad();
    }

    _padClose(byUser) {
      const st = this._panelState();
      if (byUser && (st === 'pending' || st === 'triggered')) this._padClosed = true;
      this._pad = PAD_OFF();
      this._renderPad();
    }

    _press(k) {
      const p = this._pad;
      if (p.busy || p.mode === 'off') return;
      if (k === 'ok') { this._submit(); return; }
      if (k === 'del') p.code = p.code.slice(0, -1);
      else if (p.code.length < 8) p.code += k;
      if (p.err) { p.err = false; p.msg = ''; }
      this._renderPad();
    }

    _submit() {
      const p = this._pad, c = this._config;
      const fail = (m) => { p.msg = m; p.err = true; this._renderPad(); };
      if (p.mode === 'disarm') {
        if (p.code.length < 4) return fail('Voer minimaal 4 cijfers in');
        const code = p.code;
        p.code = ''; p.busy = true; p.msg = 'Controleren...'; p.err = false;
        this._renderPad();
        this._svc('alarm_control_panel', 'alarm_disarm', { entity_id: c.panel, code }).catch(() => {});
        clearTimeout(this._chkT);
        this._chkT = setTimeout(() => {
          if (this._pad !== p) return;
          p.busy = false;
          const st = this._panelState();
          if (st === 'disarmed') { this._padClose(); this._key = ''; this._update(); return; }
          const a = c.attempts && this._hass ? this._hass.states[c.attempts] : null;
          const left = a ? Math.max(0, 3 - (parseInt(a.state, 10) || 0)) : null;
          fail(st === 'triggered' ? 'Onjuiste code · alarm gaat af' : 'Onjuiste code' + (left !== null ? ` · nog ${left} ${left === 1 ? 'poging' : 'pogingen'}` : ''));
        }, 1500);
        return;
      }
      if (p.mode === 'fam1') {
        if (p.code.length < 4) return fail('Voer de huiscode in');
        this._famHuis = p.code;
        this._pad = PAD_OFF();
        this._famOpen('pick');
        return;
      }
      if (p.mode === 'guest1') {
        if (p.code.length < 4) return fail('Voer de huiscode in');
        p.huis = p.code; p.code = ''; p.mode = 'guest2';
        p.msg = 'Nieuwe gastcode, 4 tot 8 cijfers. Leeg laten = gastcode uit.';
        this._renderPad();
        return;
      }
      if (p.mode === 'guest2') {
        if (p.code.length > 0 && p.code.length < 4) return fail('Gebruik 4 tot 8 cijfers');
        const nieuw = p.code;
        p.busy = true; p.msg = 'Opslaan...'; p.err = false;
        this._renderPad();
        const [dom, svc] = String(c.guest_code_script).split('.');
        const wrong = () => {
          if (this._pad !== p) return;
          p.busy = false; p.mode = 'guest1'; p.code = ''; p.huis = '';
          fail('Huiscode onjuist of code ongeldig. Probeer opnieuw.');
        };
        this._svc(dom, svc, { huiscode: p.huis, nieuwe_code: nieuw }).then(() => {
          setTimeout(() => {
            if (this._pad !== p) return;
            const g = c.guest_code && this._hass ? this._hass.states[c.guest_code] : null;
            if (c.guest_code && (!g || String(g.state) !== nieuw)) { wrong(); return; }
            p.busy = false; p.code = ''; p.huis = ''; p.err = false;
            p.msg = nieuw ? 'Gastcode opgeslagen' : 'Gastcode uitgeschakeld';
            this._renderPad();
            setTimeout(() => { if (this._pad === p) this._padClose(); }, 1800);
          }, 800);
        }, wrong);
      }
    }

    _renderPad() {
      const e = this._el, p = this._pad;
      if (!e || !e.pad) return;
      const open = p.mode !== 'off';
      e.card.dataset.pad = open ? '1' : '0';
      if (open) {
        const st = this._panelState();
        e.padt.textContent = p.mode === 'fam1' ? 'Familie toevoegen · huiscode' : p.mode === 'guest1' ? 'Gastcode wijzigen · huiscode' : p.mode === 'guest2' ? 'Nieuwe gastcode' : (st === 'triggered' ? 'Alarm uitschakelen' : st === 'pending' ? 'Voer pincode in' : 'Pincode');
        e.padx.hidden = p.mode === 'disarm' && st === 'pending';
        const n = Math.max(4, p.code.length);
        e.dots.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < p.code.length ? 'f' : ''}"></i>`).join('');
        e.dots.setAttribute('aria-label', `${p.code.length} cijfers ingevoerd`);
        e.msg.textContent = p.msg;
        e.msg.classList.toggle('err', !!p.err);
        e.ok.textContent = p.mode === 'guest1' || p.mode === 'fam1' ? 'Verder' : p.mode === 'guest2' ? 'Opslaan' : 'OK';
        e.keys.forEach((b) => { b.disabled = p.busy; });
      }
      this._countdown();
    }

    _countdown() {
      const e = this._el, c = this._config, h = this._hass;
      if (!e || !c.panel || !h) return;
      const st = this._panelState();
      const t = c.entry_timer ? h.states[c.entry_timer] : null;
      let rem = null;
      if (st === 'pending' && t && t.state === 'active' && t.attributes.finishes_at) {
        rem = Math.max(0, Math.round((new Date(t.attributes.finishes_at).getTime() - Date.now()) / 1000));
      }
      if (e.cd) { e.cd.hidden = rem === null || this._pad.mode !== 'disarm'; e.cd.textContent = rem === null ? '' : mmss(rem); }
      if (st === 'pending') e.sub.textContent = rem === null ? 'Binnenkomst gedetecteerd' : `Alarm gaat af over ${mmss(rem)}`;
      if (st === 'pending' && !this._tick && this.isConnected) this._tick = setInterval(() => this._countdown(), 1000);
      else if (st !== 'pending' && this._tick) { clearInterval(this._tick); this._tick = null; }
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const famList = this._family();
      const ids = [c.alarm, c.away, c.panel, c.guest, c.entry_timer, c.attempts, c.last_event, c.guest_code, c.vacation_light, ...c.persons.map((p) => p.entity), ...c.doors.map((d) => d.entity), ...c.family, ...famList.filter(Boolean).map((m) => m.tracker)];
      c.cameras.forEach((m) => ids.push(m.camera, m.motion, m.person, m.doorbell));
      const key = ids.map((id) => { const o = id ? h.states[id] : null; return o ? o.state + '|' + o.last_changed : '-'; }).join('~') + '~' + this._armed + '~' + !!this._vacArmed;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el, S = (id) => (id ? h.states[id] : null);
      const good = (o) => this._good(o);

      // aanwezigheid
      const homeNames = [];
      c.persons.forEach((p, i) => {
        const o = S(p.entity), el = e.ps[i], ok = good(o);
        const full = (o && o.attributes.friendly_name) || p.entity, name = p.name || full.split(' ')[0];
        const home = ok && o.state === 'home';
        if (home) homeNames.push(name);
        if (!el) return;
        el.classList.toggle('out', !home);
        el.classList.toggle('gone', !ok);
        el.style.setProperty('--c', home ? 'var(--ok)' : '150,158,166');
        const av = el.querySelector('.av'), pic = p.picture || (o && o.attributes.entity_picture);
        if (pic) { av.style.backgroundImage = `url("${String(pic).replace(/"/g, '%22')}")`; av.textContent = ''; } else { av.style.backgroundImage = ''; av.textContent = name.charAt(0).toUpperCase(); }
        el.querySelector('.ln').textContent = name;
        const where = !ok ? 'Onbekend' : (home ? 'Thuis' : (o.state === 'not_home' ? 'Weg' : o.state));
        const t = ok && o.last_changed ? when(o.last_changed) : '';
        el.querySelector('.lv').textContent = where + (t ? ` · sinds ${t}` : '');
      });

      // familie via WiFi: alleen tonen als ze thuis zijn
      const famHome = [];
      famList.forEach((m, i) => {
        const el = e.fp[i], show = !!(m && m.home);
        if (show) famHome.push(m.name);
        if (!el) return;
        el.classList.toggle('hide', !show);
        if (!show) return;
        el.querySelector('.av').textContent = m.name.charAt(0).toUpperCase();
        el.querySelector('.ln').textContent = m.name;
        el.querySelector('.lv').textContent = 'Thuis via WiFi' + (m.since ? ` · ${m.since}` : '');
      });

      // deuren en sloten
      const open = [];
      c.doors.forEach((d, i) => {
        const o = S(d.entity), el = e.dr[i], ok = good(o);
        const dom = d.entity.split('.')[0];
        const kind = KIND[d.kind] || KIND[dom === 'lock' ? 'lock' : dom === 'cover' ? 'garage' : 'door'];
        const isOpen = ok && (dom === 'lock' ? o.state !== 'locked' : dom === 'cover' ? o.state !== 'closed' : o.state === 'on');
        const name = d.name || (o && o.attributes.friendly_name) || d.entity;
        if (isOpen && d.alert !== false) open.push([name, kind[3].toLowerCase()]);
        if (!el) return;
        el.classList.toggle('warn', isOpen && d.alert !== false);
        el.classList.toggle('safe', ok && !isOpen);
        el.classList.toggle('gone', !ok);
        setIcon(el.querySelector('ha-icon'), d.icon || kind[isOpen ? 1 : 0]);
        el.querySelector('.ln').textContent = name;
        const t = isOpen && o.last_changed ? when(o.last_changed) : '';
        el.querySelector('.lv').textContent = !ok ? 'Niet beschikbaar' : (isOpen ? kind[3] + (t ? ` sinds ${t}` : '') : kind[2]);
      });

      // camera's
      const acts = [];
      c.cameras.forEach((m, i) => {
        const cam = S(m.camera), mo = S(m.motion), pe = S(m.person), db = S(m.doorbell), el = e.cm[i];
        const name = m.name || (cam && cam.attributes.friendly_name) || m.camera || m.motion;
        const ring = good(db) && db.state === 'on', person = good(pe) && pe.state === 'on', moving = good(mo) && mo.state === 'on';
        const anyOk = good(cam) || good(mo) || good(pe);
        if (ring) acts.push(`Aangebeld bij ${name.toLowerCase()}`); else if (person) acts.push(`Persoon bij ${name.toLowerCase()}`);
        if (!el) return;
        el.classList.toggle('act', ring || person);
        el.classList.toggle('gone', !anyOk);
        setIcon(el.querySelector('ha-icon'), m.icon || (ring ? 'mdi:bell-ring' : person ? 'mdi:account-alert' : (m.doorbell ? 'mdi:doorbell-video' : 'mdi:cctv')));
        el.querySelector('.ln').textContent = name;
        const last = good(mo) && mo.last_changed ? when(mo.last_changed) : '';
        el.querySelector('.lv').textContent = !anyOk ? 'Offline' : (ring ? 'Er wordt aangebeld' : person ? 'Persoon gezien' : moving ? 'Beweging' : (last ? `Beweging ${last}` : 'Rustig'));
      });

      // totaalbeeld
      const al = S(c.panel || c.alarm), aw = S(c.away), gm = S(c.guest);
      const pst = good(al) ? al.state : null;
      const triggered = pst === 'triggered';
      const pending = pst === 'pending' || pst === 'arming';
      const armed = !!pst && pst.startsWith('armed');
      const away = good(aw) && aw.state === 'on';
      const guest = good(gm) && gm.state === 'on';
      const nobody = c.persons.length > 0 && homeNames.length === 0 && famHome.length === 0;
      const vac = pst === 'armed_vacation';
      const secured = c.panel ? armed : ((away || armed) && (nobody || away));
      const mode = triggered ? 'alarm' : (pending ? 'entry' : (acts.length ? 'act' : (open.length ? 'warn' : (secured ? (vac ? 'vac' : 'away') : (guest ? 'guest' : 'ok')))));
      e.card.dataset.mode = mode;
      e.card.dataset.home = homeNames.length || famHome.length ? '1' : '0';
      e.name.textContent = c.name || 'Beveiliging';
      e.pill.textContent = c.compact
        ? ({ alarm: 'Alarm', entry: 'Binnenkomst', away: 'Aan', vac: 'Vakantie', guest: 'Gasten' }[mode] || (vac ? 'Vakantie' : armed ? 'Aan' : 'Uit'))
        : { alarm: 'Alarm', entry: 'Binnenkomst', act: 'Activiteit', warn: 'Let op', away: 'Afwezig', vac: 'Vakantie', guest: 'Gasten', ok: 'Veilig' }[mode];
      e.big.textContent = triggered ? 'Alarm gaat af' : (pending ? 'Voer pincode in' : (c.compact ? (vac ? 'Op vakantie' : armed ? 'Huis beveiligd' : 'Alarm uit') : (acts.length ? acts[0] : (open.length === 1 ? `${open[0][0]} ${open[0][1]}` : (open.length > 1 ? `${open.length} dingen open` : (mode === 'vac' ? 'Op vakantie' : mode === 'away' ? 'Huis beveiligd' : 'Alles dicht'))))));
      const allHome = homeNames.concat(famHome);
      const who = !c.persons.length && !famList.some(Boolean) ? '' : (allHome.length === 0 ? 'Niemand thuis' : (allHome.length > 1 ? `${allHome.slice(0, -1).join(', ')} en ${allHome[allHome.length - 1]} thuis` : `${allHome[0]} thuis`));
      const le = S(c.last_event), leTxt = good(le) && le.state ? le.state : '';
      let sub = open.length > 1 ? open.map((x) => x[0]).join(', ') : who;
      if (guest && open.length < 2) sub = 'Gastmodus aan' + (who ? ` · ${who}` : '');
      if (c.compact && armed) { const t = al.last_changed ? when(al.last_changed) : ''; sub = (t ? `Aan sinds ${t}` : 'Aan') + (nobody ? ' · niemand thuis' : ''); }
      if (!c.compact && mode === 'vac') { const t = al.last_changed ? when(al.last_changed) : ''; sub = (t ? `Vakantie sinds ${t}` : 'Vakantie') + ' · huis lijkt bewoond'; }
      if (triggered) sub = leTxt || 'Beweging of deur terwijl het alarm aan stond';
      if (this._armed && pst === 'disarmed') sub = 'Tik nogmaals om in te schakelen';
      e.sub.textContent = sub;

      // oude knoppen (zonder eigen alarmpaneel)
      if (e.away) e.away.classList.toggle('on', away);
      if (e.alarm) {
        e.alarm.querySelector('span').textContent = good(al) ? (ALARM[al.state] || al.state) : 'Alarm onbekend';
        e.alarm.classList.toggle('on', triggered || armed);
        e.alarm.style.setProperty('--fcc', triggered ? 'var(--al)' : 'var(--ok)');
        setIcon(e.alarm.querySelector('ha-icon'), triggered ? 'mdi:shield-alert' : (armed ? 'mdi:shield-lock' : 'mdi:shield-off-outline'));
      }

      // eigen alarmpaneel
      if (e.arm) {
        const on = armed || pending || triggered;
        if (on) this._armed = false;
        e.arm.disabled = !pst;
        e.arm.classList.toggle('on', on);
        e.arm.classList.toggle('cf', this._armed && !on);
        e.arm.style.setProperty('--fcc', triggered ? 'var(--al)' : (pending ? 'var(--wn)' : (vac ? 'var(--vc)' : 'var(--aw)')));
        e.arm.querySelector('span').textContent = !pst ? 'Niet beschikbaar' : (on ? 'Uitschakelen' : (this._armed ? 'Bevestig' : 'Inschakelen'));
        setIcon(e.arm.querySelector('ha-icon'), on ? 'mdi:shield-off-outline' : 'mdi:shield-lock-outline');
      }
      if (e.guest) {
        e.guest.classList.toggle('on', guest);
        e.guest.style.setProperty('--fcc', 'var(--ac)');
        e.guest.disabled = !good(gm);
        setIcon(e.guest.querySelector('ha-icon'), guest ? 'mdi:account-key' : 'mdi:account-key-outline');
      }
      if (e.vc) {
        if (vac || pending || triggered) this._vacArmed = false;
        const lamp = S(c.vacation_light), lampOn = good(lamp) && lamp.state === 'on';
        const lampName = c.vacation_light_name || (lamp && lamp.attributes.friendly_name) || 'Woonkamer';
        e.vc.classList.toggle('vac', vac);
        e.vc.classList.toggle('cf', !!this._vacArmed && !vac);
        e.vc.classList.toggle('gone', !pst);
        e.vc.querySelector('.ln').textContent = vac ? 'Vakantie · nabootsen actief' : 'Vakantiemodus';
        e.vc.querySelector('.lv').textContent = !pst ? 'Niet beschikbaar'
          : vac ? (lampOn ? `${lampName} aan tot ±22:30` : "Lampen gaan 's avonds rond zonsondergang aan")
          : (pending || triggered) ? 'Eerst het alarm uitschakelen'
          : this._vacArmed ? 'Tik nogmaals om vakantie aan te zetten'
          : 'Uit · tik om aan te zetten (gaat ook vanzelf na 12 uur weg)';
      }
      if (e.fm) {
        const n = famList.filter(Boolean).length;
        e.fm.classList.toggle('on', famHome.length > 0);
        e.fm.querySelector('.ln').textContent = 'Familie';
        e.fm.querySelector('.lv').textContent = n ? `${n} ${n === 1 ? 'telefoon' : 'telefoons'} · ${famHome.length} thuis` : 'Nog geen telefoons · toevoegen';
      }
      if (e.le) {
        e.le.classList.toggle('al', triggered);
        e.le.querySelector('.ln').textContent = 'Laatste melding';
        e.le.querySelector('.lv').textContent = leTxt || 'Nog geen melding';
      }
      if (e.gc) {
        const g = S(c.guest_code), set = c.guest_code ? (good(g) && /^[0-9]{4,8}$/.test(String(g.state))) : null;
        e.gc.classList.toggle('safe', set === true);
        e.gc.querySelector('.ln').textContent = 'Gastcode';
        e.gc.querySelector('.lv').textContent = set === null ? 'Wijzigen' : (set ? 'Ingesteld · wijzigen' : 'Niet ingesteld');
      }

      // pincode automatisch tonen bij binnenkomst of alarm
      if (c.panel) {
        if (pst !== 'pending' && pst !== 'triggered') this._padClosed = false;
        if ((pst === 'pending' || pst === 'triggered') && this._pad.mode === 'off' && !this._padClosed) this._pad = { ...PAD_OFF(), mode: 'disarm' };
        if (pst === 'disarmed' && this._pad.mode === 'disarm' && !this._pad.busy) this._pad = PAD_OFF();
        if (this._pad.mode !== 'off' && this._fam.stage !== 'off') this._fam = { stage: 'off', msg: '', err: false, pick: '', confirm: '' };
        this._renderPad();
        this._renderFam();
      }
    }
  }

  if (!customElements.get('security-card')) {
    customElements.define('security-card', SecurityCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'security-card', name: 'Beveiliging-tegel', description: "Aanwezigheid, deuren, sloten, camera's, alarm met pincode en gastmodus in een tegel." });
  }
})();

/* ===== room-shutter-card ===== */
/* Rolluik-tegel: raam met rolluik op de echte stand, bediening, favoriete stand en stille modus. v1.0.0 */
(() => {
  const DAY = '245,166,35', SHUT = '100,116,139', MOVE = '99,125,255';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const WD = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'], MO = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  const lines = () => { let d = ''; for (let y = 22.2; y < 86; y += 5.2) d += `M15 ${y.toFixed(1)}H85`; return d; };
  const win = (i) => `
<svg viewBox="0 0 100 104" aria-hidden="true">
  <defs>
    <linearGradient id="sh-day-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#dff0ff"/></linearGradient>
    <linearGradient id="sh-dusk-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c83d8"/><stop offset="1" stop-color="#ffc08a"/></linearGradient>
    <linearGradient id="sh-night-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2146"/><stop offset="1" stop-color="#39407a"/></linearGradient>
    <clipPath id="sh-clip-${i}"><rect x="15" y="17" width="70" height="73"/></clipPath>
  </defs>
  <rect class="frm" x="10" y="17" width="80" height="78" rx="3"/>
  <rect class="glass" x="15" y="22" width="70" height="68" rx="1.500" fill="url(#sh-day-${i})"/>
  <g class="sk-day"><circle cx="69" cy="37" r="7" fill="#ffd34d"/><path d="M24 70h20a6 6 0 0 0 0-12a8 8 0 0 0-15-2a7 7 0 0 0-5 14z" fill="#fff" opacity=".85"/></g>
  <g class="sk-night"><path d="M66 30a8 8 0 1 0 8 11a6.500 6.500 0 0 1-8-11z" fill="#f1f3fb"/><circle cx="30" cy="34" r="1" fill="#fff"/><circle cx="42" cy="52" r=".9" fill="#fff"/><circle cx="26" cy="64" r=".8" fill="#fff"/><circle cx="74" cy="66" r=".9" fill="#fff"/></g>
  <path class="mul" d="M50 22V90"/>
  <g clip-path="url(#sh-clip-${i})"><g class="cur"><rect class="slat" x="15" y="17" width="70" height="73"/><path class="sline" d="${lines()}"/><rect class="sbar" x="15" y="86" width="70" height="4"/></g></g>
  <rect class="rail" x="12" y="17" width="3" height="78"/><rect class="rail" x="85" y="17" width="3" height="78"/>
  <rect class="cas" x="6" y="4" width="88" height="14" rx="3"/>
  <rect class="sill" x="5" y="95" width="90" height="5" rx="2"/>
  <g class="arr"><circle cx="50" cy="56" r="11"/><path class="au" d="M50 61v-10M45.500 55.500l4.500-4.500 4.500 4.500"/><path class="ad" d="M50 51v10M45.500 56.500l4.500 4.500 4.500-4.500"/></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${DAY};--day:${DAY};--mv:${MOVE};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent);--slat:#cfd5dc;--slat2:#aab3bd}
ha-card[data-st="closed"]{--sc:${SHUT}}
ha-card[data-st="moving"]{--sc:${MOVE}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(120deg,rgba(var(--sc),.16),transparent 62%);transition:background .6s}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:100/104}
.art svg,.wb svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0;position:relative}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-st="moving"] .dot{animation:sh-blink 1s ease-in-out infinite}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.big span{font-size:15px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:5px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.wins{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:6px;position:relative}
.wb{border-radius:14px;background:var(--chip);padding:8px 8px 7px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;transition:transform .1s,background .25s,box-shadow .25s}
.wb .ws{width:100%;max-width:var(--mw,104px);aspect-ratio:100/104}
.wb.sel{background:rgba(var(--mv),.14);box-shadow:inset 0 0 0 2px rgba(var(--mv),.75)}
.wn{font-size:11.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.wp{font-size:11px;color:var(--secondary-text-color);white-space:nowrap}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 -4px 2px;min-height:24px;position:relative}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.all{flex:0 0 auto;height:24px;padding:0 11px;border-radius:12px;background:var(--chip);font-size:11.5px;font-weight:600;color:var(--secondary-text-color);transition:background .25s,color .25s}
.all.on{background:rgb(var(--mv));color:#fff}
.ctl{display:grid;grid-template-columns:repeat(var(--b,4),minmax(0,1fr));gap:6px;position:relative}
.cb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);min-width:0;transition:transform .1s,background .2s}
.cb ha-icon{--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color)}
.cb.my ha-icon{color:rgb(var(--day))}
.cb:active,.wb:active,.qt:active,.all:active{transform:scale(.96)}
.cb.fl{background:rgba(var(--mv),.22)}
.sr{display:flex;gap:6px;position:relative}
.sl{position:relative;flex:1 1 0;min-width:0;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 12px 0 9px;cursor:ew-resize;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.fill{position:absolute;left:0;top:0;bottom:0;background:rgba(var(--day),.3);border-right:2.5px solid rgb(var(--day));transition:width .5s}
.sl.drag .fill{transition:none}
.sl ha-icon{--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color);position:relative}
.slk{position:relative;flex:1 1 auto;min-width:0;font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap}
.slv{position:relative;font-size:12.5px;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.qt{flex:0 0 auto;height:44px;padding:0 12px 0 9px;border-radius:12px;background:var(--chip);display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--secondary-text-color);transition:transform .1s,background .25s,color .25s}
.qt ha-icon{--mdc-icon-size:19px;display:flex}
.qt.on{background:rgba(var(--mv),.2);color:rgb(var(--mv))}
/* raam */
.frm{fill:color-mix(in srgb,var(--card-background-color) 82%,var(--primary-text-color));stroke:color-mix(in srgb,var(--secondary-text-color) 55%,transparent);stroke-width:1}
.mul{stroke:color-mix(in srgb,var(--card-background-color) 82%,var(--primary-text-color));stroke-width:3}
.sk-night{display:none}
svg[data-sky="night"] .sk-night{display:block}
svg[data-sky="night"] .sk-day,svg[data-sky="dusk"] .sk-day circle{display:none}
.cur{transform:translateY(calc((var(--c,0) - 1) * 73px));transition:transform .9s cubic-bezier(.4,0,.2,1)}
.nodelay .cur{transition:none}
.slat{fill:var(--slat)}
.sline{stroke:var(--slat2);stroke-width:1.1;fill:none}
.sbar{fill:var(--slat2)}
.rail{fill:color-mix(in srgb,var(--secondary-text-color) 75%,transparent)}
.cas{fill:var(--slat2);stroke:color-mix(in srgb,var(--secondary-text-color) 60%,transparent);stroke-width:.8}
.sill{fill:color-mix(in srgb,var(--secondary-text-color) 60%,transparent)}
.arr{display:none}
.arr circle{fill:rgb(var(--mv))}
.arr path{stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;fill:none;display:none}
svg[data-mv="up"] .arr,svg[data-mv="down"] .arr{display:block;animation:sh-bob 1s ease-in-out infinite}
svg[data-mv="up"] .au,svg[data-mv="down"] .ad{display:block}
@keyframes sh-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes sh-bob{0%,100%{transform:translateY(-2px)}50%{transform:translateY(2px)}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:27px}.dot{display:none}.pill{padding:5px 8px}.cb{font-size:12px;gap:4px}}
@media (prefers-reduced-motion:reduce){.cur{transition:none}.arr,.dot{animation:none!important}}
`;

  class ShutterCard extends HTMLElement {
    static getStubConfig() { return { name: 'Rolluik', covers: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.covers) || !config.covers.length) throw new Error('Geef minimaal een rolluik op (covers: [...])');
      this._config = { quiet: true, ...config };
      this._built = false;
      this._key = '';
      this._sel = 0;
      this._all = false;
      this._qkey = 'shutter-card-quiet:' + (config.name || config.covers[0].entity);
      let q = null;
      try { q = localStorage.getItem(this._qkey); } catch (e) { /* geen opslag */ }
      this._quiet = q == null ? !!this._config.quiet : q === '1';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    getCardSize() { return this._config.covers.length > 1 ? 6 : 5; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) { return this._hass.callService(domain, service, data); }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _targets() { const c = this._config; return c.covers.length === 1 ? [c.covers[0]] : this._all ? c.covers : [c.covers[this._sel]]; }

    _ent(cv) { return this._quiet && cv.quiet_entity ? cv.quiet_entity : cv.entity; }

    _pos(cv) {
      const o = this._hass.states[cv.entity] || this._hass.states[cv.quiet_entity];
      if (!o) return null;
      const p = o.attributes.current_position;
      return p == null ? (o.state === 'closed' ? 0 : o.state === 'open' ? 100 : null) : Math.round(p);
    }

    _moving(cv) {
      const s = [cv.entity, cv.quiet_entity].map((id) => (id && this._hass.states[id] ? this._hass.states[id].state : ''));
      return s.includes('opening') ? 'up' : s.includes('closing') ? 'down' : '';
    }

    _cmd(kind) {
      const t = this._targets();
      if (kind === 'my') t.forEach((cv) => { if (cv.my) this._svc('button', 'press', { entity_id: cv.my }); });
      else this._svc('cover', kind === 'open' ? 'open_cover' : kind === 'close' ? 'close_cover' : 'stop_cover', { entity_id: t.map((cv) => this._ent(cv)) });
    }

    _build() {
      const c = this._config, multi = c.covers.length > 1;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const hasMy = c.covers.some((cv) => cv.my), hasQuiet = c.covers.some((cv) => cv.quiet_entity);
      const top = multi
        ? `<div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
  <div class="wins" style="--n:${Math.min(4, c.covers.length)};--mw:${c.covers.length === 2 ? 116 : 104}px">${c.covers.map((cv, i) => `<button class="wb" type="button" data-i="${i}"><span class="ws">${win(i)}</span><span class="wn">${esc(cv.short || cv.name || '')}</span><span class="wp"></span></button>`).join('')}</div>
  <div class="lblrow"><span class="lbl cl"></span><button class="all" type="button">${c.covers.length === 2 ? 'Beide' : 'Alle'}</button></div>`
        : `<div class="top"><div class="art">${win(0)}</div><div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div></div></div>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-st="open">
  ${top}
  <div class="ctl" style="--b:${hasMy ? 4 : 3}">
    <button class="cb" type="button" data-k="open"><ha-icon icon="mdi:arrow-up"></ha-icon>Open</button>
    <button class="cb" type="button" data-k="stop"><ha-icon icon="mdi:stop"></ha-icon>Stop</button>
    <button class="cb" type="button" data-k="close"><ha-icon icon="mdi:arrow-down"></ha-icon>Dicht</button>
    ${hasMy ? '<button class="cb my" type="button" data-k="my"><ha-icon icon="mdi:star"></ha-icon><span class="myl">My</span></button>' : ''}
  </div>
  <div class="sr">
    <div class="sl" role="slider" tabindex="0" aria-label="Stand"><span class="fill"></span><ha-icon icon="mdi:window-shutter"></ha-icon><span class="slk">Stand</span><span class="slv"></span></div>
    ${hasQuiet ? '<button class="qt" type="button" aria-pressed="false"><ha-icon icon="mdi:volume-off"></ha-icon>Stil</button>' : ''}
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), svgs: $$('svg'), wbs: $$('.wb'), wps: $$('.wp'), cl: $('.cl'), all: $('.all'), myl: $('.myl'), sl: $('.sl'), fill: $('.fill'), slv: $('.slv'), qt: $('.qt') };
      $$('.cb').forEach((b) => b.addEventListener('click', () => { this._cmd(b.dataset.k); b.classList.add('fl'); setTimeout(() => b.classList.remove('fl'), 500); }));
      this._el.wbs.forEach((b) => b.addEventListener('click', () => { this._sel = +b.dataset.i; this._all = false; this._key = ''; this._update(); }));
      if (this._el.all) this._el.all.addEventListener('click', () => { this._all = !this._all; this._key = ''; this._update(); });
      if (this._el.qt) this._el.qt.addEventListener('click', () => { this._quiet = !this._quiet; try { localStorage.setItem(this._qkey, this._quiet ? '1' : '0'); } catch (e) { /* geen opslag */ } this._key = ''; this._update(); });
      if (!multi) { $('.art').addEventListener('click', () => this._info(c.covers[0].entity)); $('.info').addEventListener('click', () => this._info(c.covers[0].entity)); }
      this._bindSlider(this._el.sl);
      this._built = true;
    }

    _bindSlider(el) {
      let sx = 0, sy = 0, start = 0, drag = false, active = false;
      const begin = (x, y) => { active = true; drag = false; sx = x; sy = y; const ps = this._targets().map((cv) => this._pos(cv)).filter((p) => p != null); start = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : 0; };
      const move = (x, y) => {
        if (!active) return false;
        const dx = x - sx, dy = y - sy;
        if (!drag) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { active = false; return false; }
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return false;
          drag = true; el.classList.add('drag'); this._el.card.classList.add('nodelay');
        }
        const pct = clamp(Math.round((start + (dx / el.clientWidth) * 100) / 5) * 5, 0, 100);
        this._dragPct = pct;
        this._paint();
        return true;
      };
      const stop = (cancelled) => {
        if (!active) return;
        const was = drag;
        active = false; drag = false; el.classList.remove('drag'); this._el.card.classList.remove('nodelay');
        if (was && !cancelled && this._dragPct != null) {
          this._svc('cover', 'set_cover_position', { entity_id: this._targets().map((cv) => this._ent(cv)), position: this._dragPct });
          this._hold = { until: Date.now() + 4000, pct: this._dragPct, ids: this._targets().map((cv) => cv.entity) };
          setTimeout(() => { this._key = ''; this._update(); }, 4100);
        }
        this._dragPct = null;
        this._paint();
      };
      el.addEventListener('pointerdown', (ev) => { if (ev.pointerType === 'touch' || ev.button > 0) return; begin(ev.clientX, ev.clientY); if (el.setPointerCapture) { try { el.setPointerCapture(ev.pointerId); } catch (e) { /* niet ondersteund */ } } });
      el.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'touch') move(ev.clientX, ev.clientY); });
      el.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'touch') stop(false); });
      el.addEventListener('pointercancel', (ev) => { if (ev.pointerType !== 'touch') stop(true); });
      el.addEventListener('touchstart', (ev) => { if (ev.touches.length !== 1) { stop(true); return; } begin(ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: true });
      el.addEventListener('touchmove', (ev) => { const t = ev.touches[0]; if (t && move(t.clientX, t.clientY)) { if (ev.cancelable) ev.preventDefault(); ev.stopPropagation(); } }, { passive: false });
      el.addEventListener('touchend', (ev) => { if (active && drag && ev.cancelable) ev.preventDefault(); stop(false); });
      el.addEventListener('touchcancel', () => stop(true));
      el.addEventListener('keydown', (ev) => {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        ev.preventDefault();
        const ps = this._targets().map((cv) => this._pos(cv)).filter((p) => p != null), cur = ps.length ? ps[0] : 0;
        this._svc('cover', 'set_cover_position', { entity_id: this._targets().map((cv) => this._ent(cv)), position: clamp(cur + (ev.key === 'ArrowRight' ? 10 : -10), 0, 100) });
      });
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [...c.covers.flatMap((cv) => [cv.entity, cv.quiet_entity, cv.my_value]), 'sun.sun'].filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state + ':' + (o.attributes.current_position == null ? '' : o.attributes.current_position) + ':' + (o.attributes.elevation == null ? '' : Math.round(o.attributes.elevation)) : '-'; }).join('|') + '|' + this._sel + '|' + this._all + '|' + this._quiet;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      this._paint();
    }

    _paint() {
      const h = this._hass, c = this._config, e = this._el, multi = c.covers.length > 1;
      const sun = h.states['sun.sun'], el = sun && sun.attributes.elevation != null ? sun.attributes.elevation : 30;
      const sky = el > 5 ? 'day' : el > -6 ? 'dusk' : 'night';
      const hold = this._hold && Date.now() < this._hold.until ? this._hold : null;
      const tg = this._targets();
      const shown = c.covers.map((cv) => {
        const dragging = this._dragPct != null && tg.includes(cv);
        const p = dragging ? this._dragPct : hold && hold.ids.includes(cv.entity) && !this._moving(cv) ? hold.pct : this._pos(cv);
        return { cv, p, mv: dragging ? '' : this._moving(cv) };
      });
      shown.forEach((s, i) => {
        const svg = e.svgs[i];
        if (!svg) return;
        svg.dataset.sky = sky;
        svg.dataset.mv = s.mv;
        svg.style.setProperty('--c', s.p == null ? 0 : (1 - s.p / 100).toFixed(3));
        svg.querySelector('.glass').setAttribute('fill', `url(#sh-${sky}-${i})`);
      });
      const txt = (p) => (p == null ? 'Onbekend' : p <= 0 ? 'Dicht' : p >= 100 ? 'Open' : `${p}% open`);
      const cur = shown.filter((s) => tg.includes(s.cv));
      const ps = cur.map((s) => s.p).filter((p) => p != null), avg = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : null;

      if (multi) {
        const open = shown.filter((s) => s.p != null && s.p > 0).length;
        e.card.dataset.st = shown.some((s) => s.mv) ? 'moving' : open ? 'open' : 'closed';
        e.name.textContent = c.name || 'Rolluiken';
        e.pill.textContent = shown.some((s) => s.mv) ? 'In beweging' : open === 0 ? 'Alles dicht' : shown.every((s) => s.p >= 100) ? 'Alles open' : `${open} van ${shown.length} open`;
        shown.forEach((s, i) => { e.wps[i].textContent = s.mv === 'up' ? 'gaat open' : s.mv === 'down' ? 'gaat dicht' : txt(s.p).toLowerCase(); e.wbs[i].classList.toggle('sel', this._all || i === this._sel); });
        e.cl.textContent = this._all ? (c.covers.length === 2 ? 'Bediening · beide rolluiken' : 'Bediening · alle rolluiken') : `Bediening · ${c.covers[this._sel].name || ''}`;
        e.all.classList.toggle('on', this._all);
      } else {
        const s = shown[0], o = h.states[s.cv.entity];
        e.card.dataset.st = s.mv ? 'moving' : s.p != null && s.p <= 0 ? 'closed' : 'open';
        e.name.textContent = c.name || s.cv.name || 'Rolluik';
        e.pill.textContent = s.mv === 'up' ? 'Gaat open' : s.mv === 'down' ? 'Gaat dicht' : s.p == null ? 'Onbekend' : s.p <= 0 ? 'Dicht' : s.p >= 100 ? 'Open' : 'Deels open';
        e.big.innerHTML = s.p == null ? '–' : s.p <= 0 ? 'Dicht' : s.p >= 100 ? 'Open' : `${s.p}%<span>open</span>`;
        let when = '';
        if (o && o.last_changed) { const d = new Date(o.last_changed), n = new Date(), t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); when = d.toDateString() === n.toDateString() ? `Laatst bewogen ${t}` : `Laatst bewogen ${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`; }
        e.sub.textContent = when;
      }
      const myv = tg.length === 1 && tg[0].my_value && h.states[tg[0].my_value] ? parseFloat(h.states[tg[0].my_value].state) : NaN;
      if (e.myl) e.myl.textContent = isNaN(myv) ? 'My' : `${Math.round(myv)}%`;
      e.fill.style.width = (avg == null ? 0 : avg) + '%';
      e.fill.style.opacity = avg ? 1 : 0;
      e.slv.textContent = avg == null ? '–' : ps.some((p) => p !== ps[0]) ? 'verschillend' : txt(avg);
      e.sl.setAttribute('aria-valuenow', avg == null ? 0 : avg);
      if (e.qt) { e.qt.classList.toggle('on', this._quiet); e.qt.setAttribute('aria-pressed', this._quiet ? 'true' : 'false'); }
    }
  }

  if (!customElements.get('room-shutter-card')) {
    customElements.define('room-shutter-card', ShutterCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'room-shutter-card', name: 'Rolluik-tegel', description: 'Raam met rolluik op de echte stand, bediening, favoriete stand en stille modus.' });
  }
})();

/* ===== weather-scene-card ===== */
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

/* ===== camera-sensor-card ===== */
/* Camera-tegel: camerabeelden met de sensoren van dezelfde ruimte (deuren, beweging, trilling) en bediening van de garagedeur. Bij meer dan twee camera's een strook met kleine beelden of een raster. v1.1.0 */
(() => {
  const BLUE = '56,132,255', OK = '34,160,107', WARN = '245,166,35', BAD = '229,72,77', OFF = '100,116,139';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const NA = ['unknown', 'unavailable', ''];
  const ok = (o) => !!o && !NA.includes(String(o.state));
  // soort: [icoon uit, icoon aan, tekst uit, tekst aan, kleur]
  const KIND = {
    door: ['mdi:door-closed', 'mdi:door-open', 'Dicht', 'Open', WARN],
    garage: ['mdi:garage', 'mdi:garage-open', 'Dicht', 'Open', WARN],
    motion: ['mdi:motion-sensor-off', 'mdi:motion-sensor', 'Geen beweging', 'Beweging', BLUE],
    vibration: ['mdi:vibrate-off', 'mdi:vibrate', 'Rustig', 'Trilling', WARN],
  };
  const kindOf = (o, id) => {
    const dc = (o && o.attributes.device_class) || '';
    if (String(id).startsWith('cover.')) return 'garage';
    if (dc === 'motion' || dc === 'occupancy' || dc === 'presence') return 'motion';
    if (dc === 'vibration' || dc === 'tamper') return 'vibration';
    if (dc === 'garage_door') return 'garage';
    return 'door';
  };
  const when = (iso) => {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const t = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 86400000);
    return diff <= 0 ? t : diff === 1 ? `gisteren ${t}` : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  };

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OK};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--sc),.18),transparent 62%)}
ha-card[data-tint="1"]::before{opacity:1}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.head{display:flex;align-items:center;gap:8px;min-width:0;position:relative}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16);max-width:70%}
.pilltxt{overflow:hidden;text-overflow:ellipsis}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-tint="1"] .dot{animation:cs-blink 1.2s ease-in-out infinite}
/* camera's */
.view{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#15181d;isolation:isolate}
.cam{position:absolute;overflow:hidden;cursor:pointer;background:#15181d;display:block}
.cam.main{inset:0;z-index:1}
.cam.pip{bottom:8px;width:30%;max-width:132px;aspect-ratio:16/9;border-radius:9px;z-index:2;box-shadow:0 0 0 2px rgba(255,255,255,.9),0 4px 14px rgba(0,0,0,.45);transition:transform .12s}
.cam.pip:active{transform:scale(.96)}
.cam img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.cam img:not([src]){display:none}
.none{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:rgba(255,255,255,.55);font-size:12px;font-weight:600}
.none ha-icon{--mdc-icon-size:28px;display:flex}
.cam.pip .none span{display:none}
.cam.pip .none ha-icon{--mdc-icon-size:18px}
.cam[data-ok="1"] .none{display:none}
.cam.main::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,rgba(0,0,0,.42),transparent 26%,transparent 70%,rgba(0,0,0,.3))}
.cl{position:absolute;left:8px;top:8px;z-index:1;display:flex;align-items:center;gap:6px;height:24px;padding:0 9px 0 8px;border-radius:999px;background:rgba(0,0,0,.48);color:#fff;font-size:12px;font-weight:600;line-height:1;white-space:nowrap;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.cl i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.5)}
.cam[data-rec="1"] .cl i{background:rgb(${BAD})}
.cam.pip .cl{left:4px;top:4px;height:18px;padding:0 6px 0 5px;gap:4px;font-size:10px}
.cam.pip .cl i{width:5px;height:5px}
.cam.pip[data-det="1"]{box-shadow:0 0 0 2px rgb(${BLUE}),0 4px 14px rgba(0,0,0,.45);animation:cs-pip 1.2s ease-in-out infinite}
.det{position:absolute;right:8px;top:8px;z-index:1;display:flex;gap:5px}
.det span{display:flex;align-items:center;gap:4px;height:24px;padding:0 9px 0 6px;border-radius:999px;background:rgb(${BLUE});color:#fff;font-size:11.5px;font-weight:600;line-height:1;white-space:nowrap}
.det ha-icon{--mdc-icon-size:15px;display:flex}
.cam.pip .det{display:none}
.zoom{position:absolute;left:8px;bottom:8px;z-index:1;display:flex;align-items:center;gap:5px;color:rgba(255,255,255,.9);font-size:11px;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.zoom ha-icon{--mdc-icon-size:15px;display:flex}
.cam.pip .zoom{display:none}
/* strook: groot beeld met de andere camera's eronder; raster: alle camera's even groot */
.view[data-layout="strip"],.view[data-layout="grid"]{aspect-ratio:auto;display:grid;gap:6px;background:none;overflow:visible;border-radius:0;isolation:auto}
.view[data-layout="strip"]{grid-template-columns:repeat(var(--n,3),minmax(0,1fr))}
.view[data-layout="grid"]{grid-template-columns:repeat(2,minmax(0,1fr))}
.view[data-layout="strip"] .cam,.view[data-layout="grid"] .cam{position:relative;inset:auto;bottom:auto;width:auto;max-width:none;aspect-ratio:16/9;border-radius:10px;box-shadow:none}
.view[data-layout="strip"] .cam.main{grid-column:1/-1;grid-row:1;border-radius:12px}
.view[data-layout="strip"] .cam.pip[data-det="1"],.view[data-layout="grid"] .cam[data-det="1"]{box-shadow:0 0 0 2px rgb(${BLUE});animation:cs-ring 1.2s ease-in-out infinite}
.view[data-layout="grid"] .cam .cl{left:6px;top:6px;height:21px;font-size:11px}
/* sensoren */
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 2px -4px;position:relative}
.sns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:relative}
.sn{--kc:${OFF};display:flex;align-items:center;gap:9px;min-width:0;border-radius:12px;background:var(--chip);padding:8px 10px 8px 8px;min-height:52px;box-sizing:border-box;transition:background .3s,transform .1s}
.sn:active,.act:active{transform:scale(.97)}
.sn[data-s="on"]{background:rgba(var(--kc),.16)}
.ic{flex:0 0 auto;position:relative;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent);color:var(--secondary-text-color);transition:background .3s,color .3s}
.ic ha-icon{--mdc-icon-size:20px;display:flex}
.sn[data-s="on"] .ic{background:rgb(var(--kc));color:#fff}
.sn[data-s="off"][data-kind="door"] .ic,.sn[data-s="off"][data-kind="garage"] .ic{color:rgb(${OK})}
.sn[data-s="on"][data-kind="motion"] .ic::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgb(var(--kc));animation:cs-ping 1.4s ease-out infinite}
.sn[data-s="on"][data-kind="vibration"] .ic ha-icon{animation:cs-shake .35s linear infinite}
.sn[data-s="na"]{opacity:.55}
.stx{min-width:0;display:flex;flex-direction:column;gap:1px}
.sk{font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sv{font-size:14px;line-height:1.2;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.sv small{font-size:12px;font-weight:500;color:var(--secondary-text-color)}
/* garagedeur */
.act{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;font-weight:600;color:var(--primary-text-color);position:relative;transition:transform .1s,background .2s,color .2s,opacity .3s}
.act ha-icon{--mdc-icon-size:20px;display:flex;color:var(--secondary-text-color)}
.act[data-s="open"]{background:rgba(${WARN},.2)}
.act[data-s="open"] ha-icon{color:rgb(${WARN})}
.act.arm{background:rgb(${BAD});color:#fff}
.act.arm ha-icon{color:#fff}
.act[disabled]{opacity:.5;pointer-events:none}
.act.busy ha-icon{animation:cs-blink 1s ease-in-out infinite}
.chips{display:flex;flex-wrap:wrap;gap:6px;position:relative}
.chip{display:flex;align-items:center;gap:6px;min-height:30px;padding:0 11px 0 8px;border-radius:999px;background:var(--chip);font-size:12px;font-weight:600;color:var(--secondary-text-color)}
.chip ha-icon{--mdc-icon-size:16px;display:flex}
.chip.bad{background:rgba(${BAD},.16);color:var(--primary-text-color)}
.chip.bad ha-icon{color:rgb(${BAD})}
[hidden]{display:none!important}
@keyframes cs-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes cs-ping{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.55);opacity:0}}
@keyframes cs-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-1.5px)}75%{transform:translateX(1.5px)}}
@keyframes cs-ring{0%,100%{box-shadow:0 0 0 2px rgb(${BLUE})}50%{box-shadow:0 0 0 3.5px rgba(${BLUE},.5)}}
@keyframes cs-pip{0%,100%{box-shadow:0 0 0 2px rgb(${BLUE}),0 4px 14px rgba(0,0,0,.45)}50%{box-shadow:0 0 0 3.5px rgba(${BLUE},.55),0 4px 14px rgba(0,0,0,.45)}}
@container (max-width:350px){.sv{font-size:13px}.sn{gap:7px;padding-right:8px}.ic{width:32px;height:32px}.ic ha-icon{--mdc-icon-size:18px}.zoom span{display:none}}
@media (prefers-reduced-motion:reduce){.dot,.cam.pip,.ic::after,.ic ha-icon,.act ha-icon{animation:none!important}}
`;

  class CameraSensorCard extends HTMLElement {
    static getStubConfig() { return { name: 'Camera', cameras: [], sensors: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.cameras) || !config.cameras.length) throw new Error("Geef minstens een camera op (cameras: [{entity: camera....}])");
      const norm = (x) => (typeof x === 'string' ? { entity: x } : { ...x });
      this._config = { ...config, cameras: config.cameras.map(norm), sensors: (config.sensors || []).map(norm) };
      this._built = false;
      this._key = '';
      this._sel = Math.min(Number(config.selected) || 0, config.cameras.length - 1);
      this._arm = 0;
      this._layout = ['pip', 'strip', 'grid'].includes(config.layout) ? config.layout : config.cameras.length > 2 ? 'strip' : 'pip';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    connectedCallback() { clearInterval(this._tick); this._tick = setInterval(() => this._refresh(true), Math.max(2, Number((this._config || {}).refresh) || 5) * 1000); if (this._built) this._refresh(true); }

    disconnectedCallback() { clearInterval(this._tick); clearTimeout(this._armT); }

    getCardSize() { return 8; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-tint="0">
  <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
  <div class="view" data-layout="${this._layout}" style="--n:${Math.max(1, c.cameras.length - 1)}">${c.cameras.map((m, i) => `<button class="cam" type="button" data-i="${i}"><img alt=""><span class="none"><ha-icon icon="mdi:cctv-off"></ha-icon><span>Geen beeld</span></span><span class="cl"><i></i><span class="cn"></span></span><span class="det"></span><span class="zoom"><ha-icon icon="mdi:arrow-expand"></ha-icon><span>Tik voor live</span></span></button>`).join('')}</div>
  <div class="lbl"${c.sensors.length ? '' : ' hidden'}>${esc(c.sensors_title || 'Sensoren')}</div>
  <div class="sns"${c.sensors.length ? '' : ' hidden'}>${c.sensors.map((s, i) => `<button class="sn" type="button" data-i="${i}"><span class="ic"><ha-icon></ha-icon></span><span class="stx"><span class="sk"></span><span class="sv"></span></span></button>`).join('')}</div>
  <button class="act" type="button"${c.cover ? '' : ' hidden'}><ha-icon icon="mdi:garage"></ha-icon><span></span></button>
  <div class="chips"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), cams: $$('.cam'), sns: $$('.sn'), act: $('.act'), chips: $('.chips') };
      const e = this._el;
      e.cams.forEach((b, i) => b.addEventListener('click', () => {
        if (i === this._sel || this._layout === 'grid') { this._info(c.cameras[i].entity); return; }
        this._sel = i; this._key = ''; this._update();
      }));
      e.cams.forEach((b) => { const img = b.querySelector('img'); img.addEventListener('error', () => { b.dataset.ok = '0'; }); img.addEventListener('load', () => { b.dataset.ok = '1'; }); });
      e.sns.forEach((b, i) => b.addEventListener('click', () => this._info(c.sensors[i].entity)));
      e.chips.addEventListener('click', (ev) => { const b = ev.target.closest('.chip'); if (b && b.dataset.e) this._info(b.dataset.e); });
      e.act.addEventListener('click', () => {
        const o = this._hass.states[c.cover];
        if (!ok(o)) return;
        const redraw = () => { this._key = ''; this._update(); };
        if (o.state !== 'closed') { this._hass.callService('cover', 'close_cover', { entity_id: c.cover }); return; }
        if (Date.now() < this._arm) { this._arm = 0; clearTimeout(this._armT); this._hass.callService('cover', 'open_cover', { entity_id: c.cover }); }
        else { this._arm = Date.now() + 3500; clearTimeout(this._armT); this._armT = setTimeout(() => { this._arm = 0; redraw(); }, 3600); }
        redraw();
      });
      this._built = true;
    }

    // Beelden worden als momentopname ververst; een nieuw beeld wordt eerst geladen en pas daarna getoond, zodat het niet knippert.
    _refresh(force) {
      if (!this._built || !this._hass || (force && document.hidden)) return;
      this._config.cameras.forEach((m, i) => {
        const b = this._el.cams[i], img = b.querySelector('img'), o = this._hass.states[m.entity];
        const pic = o && o.state !== 'unavailable' ? o.attributes.entity_picture : '';
        if (!pic) { img.removeAttribute('src'); b.dataset.ok = '0'; b.dataset.base = ''; return; }
        const live = /^(\/|https?:)/.test(pic);
        if (!live) { if (img.getAttribute('src') !== pic) img.setAttribute('src', pic); b.dataset.base = pic; return; }
        // het beeld wordt opgevraagd op de grootte waarop het getoond wordt, dat scheelt dataverkeer
        const w = Math.max(320, Math.min(1920, Math.ceil(((b.clientWidth || 320) * Math.min(window.devicePixelRatio || 1, 2)) / 160) * 160)), base = pic + '|' + w;
        if (!force && b.dataset.base === base) return;
        b.dataset.base = base;
        const url = (this._hass.hassUrl ? this._hass.hassUrl(pic) : pic) + `&width=${w}&t=` + Date.now();
        if (!img.getAttribute('src')) { img.setAttribute('src', url); return; }
        const pre = new Image();
        pre.alt = '';
        pre.onload = () => { const cur = b.querySelector('img'); if (b.dataset.base === base && cur && cur !== pre) { cur.replaceWith(pre); b.dataset.ok = '1'; } };
        pre.src = url;
      });
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const st = (id) => (id ? h.states[id] : undefined), on = (id) => { const o = st(id); return !!o && o.state === 'on'; };
      const ids = [c.cover, c.light];
      c.cameras.forEach((m) => ids.push(m.entity, m.motion, m.person, m.vehicle, m.doorbell));
      c.sensors.forEach((s) => ids.push(s.entity, s.battery, s.last));
      const armed = Date.now() < this._arm;
      const key = ids.map((id) => (st(id) ? st(id).state : '-')).join('|') + '|' + this._sel + '|' + armed;
      if (this._built && key === this._key) { this._refresh(false); return; }
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      e.name.textContent = c.name || 'Camera';

      // camera's
      let pip = 0, camMotion = '', bell = '';
      c.cameras.forEach((m, i) => {
        const b = e.cams[i], o = st(m.entity), main = this._layout !== 'grid' && i === this._sel;
        const name = m.name || (o && o.attributes.friendly_name) || m.entity;
        const dets = [[m.doorbell, 'mdi:bell-ring', 'Deurbel'], [m.person, 'mdi:account', 'Persoon'], [m.vehicle, 'mdi:car', 'Voertuig'], [m.motion, 'mdi:motion-sensor', 'Beweging']].filter(([id]) => on(id));
        if (dets.length && !camMotion) camMotion = name;
        if (on(m.doorbell)) bell = name;
        b.classList.toggle('main', main); b.classList.toggle('pip', !main);
        b.style.right = main || this._layout !== 'pip' ? '' : `calc(8px + ${pip} * (min(30%, 132px) + 8px))`;
        if (!main) pip += 1;
        b.dataset.rec = o && o.state === 'recording' ? '1' : '0';
        b.dataset.det = dets.length ? '1' : '0';
        b.setAttribute('aria-label', main || this._layout === 'grid' ? `${name}: live beeld openen` : `${name} groot tonen`);
        b.querySelector('.cn').textContent = name;
        b.querySelector('.det').innerHTML = dets.slice(0, 2).map(([, icon, t]) => `<span><ha-icon icon="${icon}"></ha-icon>${t}</span>`).join('');
      });
      this._refresh(false);

      // sensoren
      const open = [], chips = [];
      let vib = '', motion = '', nMotion = 0;
      c.sensors.forEach((s, i) => {
        const o = st(s.entity), b = e.sns[i], good = ok(o), kind = KIND[s.kind] ? s.kind : kindOf(o, s.entity), K = KIND[kind];
        const name = s.name || (o && o.attributes.friendly_name) || s.entity;
        const moving = good && (o.state === 'opening' || o.state === 'closing');
        const isOn = good && (kind === 'garage' && String(s.entity).startsWith('cover.') ? o.state !== 'closed' : o.state === 'on');
        if (isOn && (kind === 'door' || kind === 'garage')) open.push(name);
        if (isOn && kind === 'vibration') vib = name;
        if (isOn && kind === 'motion') { motion = name; nMotion += 1; }
        b.dataset.s = !good ? 'na' : isOn ? 'on' : 'off';
        b.dataset.kind = kind;
        b.style.setProperty('--kc', K[4]);
        const icon = s.icon || K[isOn ? 1 : 0], ic = b.querySelector('ha-icon');
        if (ic.getAttribute('icon') !== icon) { ic.setAttribute('icon', icon); ic.icon = icon; }
        b.querySelector('.sk').textContent = name;
        // het tijdstip komt bij voorkeur uit een aparte entiteit (bijvoorbeeld de bewegingsgebeurtenis van de camera): die blijft kloppen na een herstart
        const lo = st(s.last), t = !good ? '' : s.last ? (ok(lo) ? when(lo.state) : '') : when(o.last_changed);
        const txt = !good ? 'Niet beschikbaar' : moving ? (o.state === 'opening' ? 'Gaat open…' : 'Gaat dicht…')
          : kind === 'motion' ? (isOn ? 'Beweging' : !t ? K[2] : /^\d/.test(t) ? `Laatst <small>${esc(t)}</small>` : `<small>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</small>`)
            : isOn ? `${K[3]}${t && kind !== 'vibration' ? ` <small>sinds ${esc(t)}</small>` : ''}` : K[2];
        b.querySelector('.sv').innerHTML = txt;
        const bat = st(s.battery), lvl = ok(bat) ? parseFloat(bat.state) : null;
        if (lvl != null && lvl <= (Number(c.battery_warn) || 15)) chips.push(`<button class="chip bad" type="button" data-e="${esc(s.battery)}"><ha-icon icon="mdi:battery-alert-variant-outline"></ha-icon>Batterij ${esc(name.toLowerCase())} ${Math.round(lvl)}%</button>`);
      });
      const lx = st(c.light);
      if (ok(lx)) chips.push(`<button class="chip" type="button" data-e="${esc(c.light)}"><ha-icon icon="mdi:brightness-5"></ha-icon>Licht ${esc(Math.round(parseFloat(lx.state)).toLocaleString('nl-NL'))} lx</button>`);
      e.chips.innerHTML = chips.join('');
      e.chips.hidden = !chips.length;

      // status
      const sc = open.length || vib ? WARN : bell || motion || camMotion ? BLUE : OK;
      e.card.style.setProperty('--sc', sc);
      e.card.dataset.tint = sc === OK ? '0' : '1';
      const doors = c.sensors.some((s, i) => ['door', 'garage'].includes(e.sns[i].dataset.kind));
      e.pill.textContent = open.length > 1 ? `${open.length} open` : open.length ? `${open[0]} open` : vib ? 'Trilling' : bell ? `Deurbel ${bell.toLowerCase()}` : motion ? (nMotion > 1 ? `Beweging op ${nMotion} plekken` : motion.toLowerCase() === 'beweging' ? 'Beweging' : `Beweging ${motion.toLowerCase()}`) : camMotion ? `Beweging ${camMotion.toLowerCase()}` : doors ? 'Alles dicht' : 'Rustig';

      // garagedeur
      if (c.cover) {
        const o = st(c.cover), good = ok(o), s = good ? o.state : '', busy = s === 'opening' || s === 'closing';
        const icon = s === 'closed' || s === 'closing' ? 'mdi:garage' : 'mdi:garage-open', ic = e.act.querySelector('ha-icon');
        if (ic.getAttribute('icon') !== icon) { ic.setAttribute('icon', icon); ic.icon = icon; }
        e.act.dataset.s = s === 'closed' ? 'closed' : 'open';
        e.act.classList.toggle('arm', armed && s === 'closed');
        e.act.classList.toggle('busy', busy);
        e.act.toggleAttribute('disabled', !good);
        const nm = c.cover_name || 'Garagedeur';
        e.act.querySelector('span').textContent = !good ? `${nm} niet beschikbaar` : s === 'opening' ? `${nm} gaat open…` : s === 'closing' ? `${nm} gaat dicht…` : s !== 'closed' ? `${nm} sluiten` : armed ? 'Zeker? Tik nogmaals om te openen' : `${nm} openen`;
      }
    }
  }

  if (!customElements.get('camera-sensor-card')) {
    customElements.define('camera-sensor-card', CameraSensorCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'camera-sensor-card', name: 'Camera-tegel', description: "Camerabeelden met deur-, bewegings- en trillingssensoren en bediening van de garagedeur." });
  }
})();

/* ===== smoke-detectors-card ===== */
/* Rookmelder-tegel: een of meer rookmelders in een tegel, met melder-afbeelding die de status laat zien. v1.0.0 */
(() => {
  const ART = `
<svg viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <radialGradient id="sm-body" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#eceff2"/><stop offset="1" stop-color="#cfd5db"/></radialGradient>
    <radialGradient id="sm-btn" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe4e9"/></radialGradient>
  </defs>
  <g class="rings">
    <circle class="ring r1" cx="60" cy="60" r="46"/>
    <circle class="ring r2" cx="60" cy="60" r="46"/>
    <circle class="ring r3" cx="60" cy="60" r="46"/>
  </g>
  <ellipse cx="60" cy="66" rx="43" ry="42" fill="#000" opacity=".13"/>
  <circle cx="60" cy="60" r="44" fill="url(#sm-body)" stroke="#bcc3ca" stroke-width="1"/>
  <circle cx="60" cy="60" r="34" fill="none" stroke="#7f8891" stroke-width="7" stroke-dasharray="9.2 4.15" opacity=".55"/>
  <circle cx="60" cy="60" r="34" fill="none" stroke="#3a4149" stroke-width="3.6" stroke-dasharray="9.2 4.15" opacity=".5"/>
  <circle cx="60" cy="60" r="24.5" fill="url(#sm-btn)" stroke="#c3cad1" stroke-width="1"/>
  <circle cx="60" cy="60" r="15" fill="none" stroke="#d3d9df" stroke-width="1"/>
  <circle class="ledglow" cx="60" cy="60" r="9"/>
  <circle class="led" cx="60" cy="60" r="3.6"/>
  <g class="wisps">
    <path class="wisp w1" d="M30 30c-6-7 6-11 0-19"/>
    <path class="wisp w2" d="M60 22c-6-7 6-11 0-19"/>
    <path class="wisp w3" d="M90 30c-6-7 6-11 0-19"/>
  </g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --ok:76,175,110;--wn:230,150,30;--al:226,62,52;--sc:var(--ok);
  --chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-mode="warn"],ha-card[data-mode="gone"]{--sc:var(--wn)}
ha-card[data-mode="alarm"]{--sc:var(--al)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,rgba(var(--sc),.22),transparent 62%)}
ha-card[data-mode="warn"]::before,ha-card[data-mode="gone"]::before{opacity:.7}
ha-card[data-mode="alarm"]::before{opacity:1;animation:sm-flash 1.1s ease-in-out infinite}
.top{display:flex;gap:14px;height:124px;position:relative}
.art{flex:0 0 auto;height:100%;aspect-ratio:1}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode="alarm"] .dot{animation:sm-blink .55s steps(2,start) infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.big{font-size:30px;line-height:1.1;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
ha-card[data-mode="alarm"] .big{color:rgb(var(--al))}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foot{display:flex;gap:6px}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit}
.fc{flex:1 1 0;min-width:0;height:32px;border-radius:16px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 8px}
.fc ha-icon{--mdc-icon-size:16px;display:flex;flex:0 0 auto;color:var(--secondary-text-color)}
.fc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fc.low,.fc.low ha-icon{color:rgb(var(--wn))}
.fc.bad,.fc.bad ha-icon{color:rgb(var(--al))}
.mute{display:none;background:rgb(var(--al));color:#fff;transition:transform .1s}
.mute ha-icon{color:#fff}
.mute:active{transform:scale(.96)}
ha-card[data-mute="1"] .mute{display:flex}
ha-card[data-mute="1"] .fc.stat{display:none}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 0 -4px 2px}
.list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.dt{position:relative;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 9px 0 7px;min-width:0;cursor:pointer;--dc:var(--ok);-webkit-tap-highlight-color:transparent}
.dt.warn{--dc:var(--wn)}
.dt.alarm{--dc:var(--al);background:rgba(var(--al),.22);animation:sm-flash 1.1s ease-in-out infinite}
.dt.gone{opacity:.5}
.dic{flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(var(--dc),.2);color:rgb(var(--dc))}
.dt.alarm .dic{background:rgb(var(--al));color:#fff}
.dic ha-icon{--mdc-icon-size:19px;display:flex}
.dtx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.dn{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ds{font-size:11.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt.alarm .ds{color:rgb(var(--al));font-weight:600}
.bat{flex:0 0 auto;display:flex;align-items:center;gap:1px;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);font-variant-numeric:tabular-nums}
.bat ha-icon{--mdc-icon-size:16px;display:flex}
.bat.low{color:rgb(var(--wn))}
.bat.bad{color:rgb(var(--al))}
/* compacte variant (een melder, een rij hoog) */
ha-card.compact{flex-direction:row;align-items:center;gap:10px;padding:0 10px 0 8px;height:100%;min-height:56px}
.compact .art{height:44px;width:44px;cursor:pointer}
.compact .ctx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.25;position:relative}
.compact .name{flex:0 0 auto;font-size:14px;font-weight:500;color:var(--primary-text-color)}
.compact .sub{font-size:12px}
ha-card.compact[data-mode="alarm"] .sub{color:rgb(var(--al));font-weight:600}
ha-card.compact[data-mode="warn"] .sub,ha-card.compact[data-mode="gone"] .sub{color:rgb(var(--wn))}
.compact .fc{flex:0 0 auto;height:30px;padding:0 10px;position:relative}
.compact .ring{stroke-width:5}
/* afbeelding */
.led{fill:rgb(var(--sc));transition:fill .4s}
.ledglow{fill:rgb(var(--sc));opacity:.28;transform-box:fill-box;transform-origin:center;animation:sm-breathe 3.6s ease-in-out infinite}
ha-card[data-mode="gone"] .led,ha-card[data-mode="gone"] .ledglow{fill:#9aa2ab;animation:none}
ha-card[data-mode="alarm"] .led{animation:sm-blink .55s steps(2,start) infinite}
ha-card[data-mode="alarm"] .ledglow{animation:sm-breathe .55s ease-in-out infinite;opacity:.5}
.ring{fill:none;stroke:rgb(var(--al));stroke-width:3;opacity:0;transform-box:fill-box;transform-origin:center}
ha-card[data-mode="alarm"] .ring{animation:sm-ring 1.5s ease-out infinite}
ha-card[data-mode="alarm"] .r2{animation-delay:.5s}
ha-card[data-mode="alarm"] .r3{animation-delay:1s}
.wisp{fill:none;stroke:#8a929b;stroke-width:3.2;stroke-linecap:round;opacity:0}
ha-card[data-mode="alarm"] .wisp{animation:sm-wisp 2.4s ease-in-out infinite}
ha-card[data-mode="alarm"] .w2{animation-delay:.8s}
ha-card[data-mode="alarm"] .w3{animation-delay:1.6s}
@keyframes sm-breathe{0%,100%{transform:scale(.75);opacity:.18}50%{transform:scale(1.15);opacity:.4}}
@keyframes sm-blink{to{visibility:hidden}}
@keyframes sm-ring{0%{transform:scale(.95);opacity:.75}100%{transform:scale(1.42);opacity:0}}
@keyframes sm-wisp{0%{transform:translateY(8px);opacity:0}35%{opacity:.75}100%{transform:translateY(-10px);opacity:0}}
@keyframes sm-flash{0%,100%{filter:none}50%{filter:brightness(1.12)}}
@container (max-width:380px){.top{height:108px;gap:12px}.fc{font-size:12px;padding:0 5px;gap:3px}.fc ha-icon{--mdc-icon-size:15px}.big{font-size:27px}}
@media (prefers-reduced-motion:reduce){.ring,.wisp,.led,.ledglow,ha-card::before,.dt{animation:none!important}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const batIcon = (p) => (p == null ? 'mdi:battery-unknown' : p >= 95 ? 'mdi:battery' : p < 10 ? 'mdi:battery-alert-variant-outline' : 'mdi:battery-' + Math.max(10, Math.round(p / 10) * 10));

  class SmokeDetectorsCard extends HTMLElement {
    static getStubConfig() { return { name: 'Rookmelders', detectors: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.detectors) || !config.detectors.length) throw new Error('Geef minimaal een rookmelder op (detectors: [...])');
      this._config = { battery_low: 20, battery_critical: 10, ...config };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    getCardSize() { if (this._config.compact && this._config.detectors.length === 1) return 1; return 3 + (this._config.detectors.length > 1 ? Math.ceil(this._config.detectors.length / 2) : 0); }

    getGridOptions() { const c = this._config; return c.compact && c.detectors.length === 1 ? { columns: 12, rows: 1, min_columns: 6 } : { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) {
      const h = this._hass;
      if (h) Promise.resolve(h.callService(domain, service, data)).catch(() => {});
    }

    _info(id) { this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _name(d, o) {
      if (d.name) return d.name;
      const n = ((o && o.attributes && o.attributes.friendly_name) || d.smoke).replace(/\b(shelly|smoke|rook(melder)?)\b/ig, ' ').replace(/\s+/g, ' ').trim();
      return n ? n.charAt(0).toUpperCase() + n.slice(1) : d.smoke;
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const multi = c.detectors.length > 1;
      const list = c.detectors.map((d, i) => `<div class="dt" data-i="${i}" role="button" tabindex="0"><div class="dic"><ha-icon></ha-icon></div><div class="dtx"><span class="dn"></span><span class="ds"></span></div><div class="bat"><ha-icon></ha-icon><span></span></div></div>`).join('');
      const compact = !multi && !!c.compact;
      this.shadowRoot.innerHTML = compact ? `<style>${CSS}</style>
<ha-card class="compact" data-mode="ok" data-mute="0">
  <div class="art">${ART}</div>
  <div class="ctx"><div class="name"></div><div class="sub"></div></div>
  <div class="fc stat fbat"><ha-icon></ha-icon><span></span></div>
  <button class="fc mute" type="button"><ha-icon icon="mdi:volume-off"></ha-icon><span>Dempen</span></button>
</ha-card>` : `<style>${CSS}</style>
<ha-card data-mode="ok" data-mute="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot">
        <div class="fc stat fbat"><ha-icon></ha-icon><span></span></div>
        <div class="fc stat fon"><ha-icon></ha-icon><span></span></div>
        <button class="fc mute" type="button"><ha-icon icon="mdi:volume-off"></ha-icon><span>Alarm dempen</span></button>
      </div>
    </div>
  </div>
  ${multi ? `<div class="lbl">${esc(c.list_title || 'Melders')}</div><div class="list">${list}</div>` : ''}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), fbat: $('.fbat'), fon: $('.fon'), dts: [...this.shadowRoot.querySelectorAll('.dt')] };
      $('.mute').addEventListener('click', () => {
        const ids = this._muteIds || [];
        if (ids.length) this._svc('button', 'press', { entity_id: ids });
      });
      this._el.dts.forEach((el) => el.addEventListener('click', () => this._info(c.detectors[+el.dataset.i].smoke)));
      if (!multi) $('.art').addEventListener('click', () => this._info(c.detectors[0].smoke));
      this._built = true;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const st = (id) => (id ? h.states[id] : undefined);
      const key = c.detectors.map((d) => [d.smoke, d.battery, d.mute].map((id) => { const o = st(id); return o ? o.state : '-'; }).join('|')).join('~');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el, n = c.detectors.length, compact = e.card.classList.contains('compact');
      const alarm = [], lowBat = [], gone = [], mute = [];
      let minBat = null, minName = '';
      c.detectors.forEach((d, i) => {
        const o = st(d.smoke), b = st(d.battery), m = st(d.mute);
        const name = this._name(d, o);
        const ok = o && o.state !== 'unavailable' && o.state !== 'unknown';
        const isAlarm = ok && o.state === 'on';
        const pct = b && !isNaN(parseFloat(b.state)) ? Math.round(parseFloat(b.state)) : null;
        const low = pct != null && pct <= c.battery_low, crit = pct != null && pct <= c.battery_critical;
        if (pct != null && (minBat == null || pct < minBat)) { minBat = pct; minName = name; }
        if (isAlarm) { alarm.push(name); if (m && m.state !== 'unavailable') mute.push(d.mute); }
        if (!ok) gone.push(name); else if (low) lowBat.push(name + ' ' + pct + '%');
        const el = e.dts[i];
        if (!el) return;
        el.classList.toggle('alarm', isAlarm);
        el.classList.toggle('warn', !isAlarm && ok && low);
        el.classList.toggle('gone', !ok);
        const icon = !ok ? 'mdi:smoke-detector-off' : (isAlarm ? 'mdi:smoke-detector-alert' : 'mdi:smoke-detector'), ic = el.querySelector('.dic ha-icon');
        if (ic.getAttribute('icon') !== icon) { ic.setAttribute('icon', icon); ic.icon = icon; }
        el.querySelector('.dn').textContent = name;
        el.querySelector('.ds').textContent = !ok ? 'Niet beschikbaar' : (isAlarm ? 'Rook!' : (low ? 'Batterij laag' : 'Geen rook'));
        const bat = el.querySelector('.bat'), bi = bat.querySelector('ha-icon'), bn = batIcon(pct);
        bat.className = 'bat' + (crit ? ' bad' : low ? ' low' : '');
        if (bi.getAttribute('icon') !== bn) { bi.setAttribute('icon', bn); bi.icon = bn; }
        bat.querySelector('span').textContent = pct == null ? '' : pct + '%';
      });

      const mode = alarm.length ? 'alarm' : (gone.length === n ? 'gone' : (gone.length || lowBat.length ? 'warn' : 'ok'));
      this._muteIds = mute;
      e.card.dataset.mode = mode === 'gone' ? 'warn' : mode;
      if (mode === 'gone') e.card.dataset.mode = 'gone';
      e.card.dataset.mute = mute.length ? '1' : '0';
      e.name.textContent = c.name || (n > 1 ? 'Rookmelders' : 'Rookmelder');
      if (e.pill) e.pill.textContent = mode === 'alarm' ? 'Alarm' : (mode === 'ok' ? (n > 1 ? 'Alles veilig' : 'Veilig') : (mode === 'gone' ? 'Offline' : 'Let op'));
      if (e.big) e.big.textContent = mode === 'alarm' ? 'Rook!' : (mode === 'ok' ? (n > 1 ? 'Veilig' : 'Geen rook') : (mode === 'gone' ? 'Geen contact' : 'Controleren'));
      e.sub.textContent = compact ? (mode === 'alarm' ? 'Rook gedetecteerd!' : (gone.length ? 'Niet beschikbaar' : (lowBat.length ? 'Batterij bijna leeg' : 'Geen rook')))
        : mode === 'alarm' ? alarm.join(', ')
        : gone.length ? (n > 1 ? gone.join(', ') + ' niet beschikbaar' : 'Melder niet beschikbaar')
          : lowBat.length ? (n > 1 ? 'Batterij bijna leeg: ' + lowBat.join(', ') : 'Batterij bijna leeg')
            : (n > 1 ? `${n} melders · geen rook` : 'Melder werkt normaal');
      const setChip = (el, icon, text, cls) => {
        const ic = el.querySelector('ha-icon');
        if (ic.getAttribute('icon') !== icon) { ic.setAttribute('icon', icon); ic.icon = icon; }
        el.querySelector('span').textContent = text;
        el.className = el.className.replace(/ (low|bad)\b/g, '') + (cls ? ' ' + cls : '');
      };
      setChip(e.fbat, batIcon(minBat), minBat == null ? (compact ? '?' : 'Batterij ?') : (n > 1 ? `Min. ${minBat}%` : (compact ? `${minBat}%` : `Batterij ${minBat}%`)),
        minBat != null && minBat <= c.battery_critical ? 'bad' : (minBat != null && minBat <= c.battery_low ? 'low' : ''));
      e.fbat.title = minName;
      if (e.fon) setChip(e.fon, gone.length ? 'mdi:lan-disconnect' : 'mdi:check-circle-outline', n > 1 ? `${n - gone.length}/${n} online` : (gone.length ? 'Offline' : 'Online'), gone.length ? 'low' : '');
    }
  }

  if (!customElements.get('smoke-detectors-card')) {
    customElements.define('smoke-detectors-card', SmokeDetectorsCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'smoke-detectors-card', name: 'Rookmelder-tegel', description: 'Een of meer rookmelders in een tegel.' });
  }
})();

/* ===== sensor-overview-card ===== */
/* Sensoren-tegel: verzameltegel voor deur- en bewegingssensoren, in groepen, met wat er open staat en waar het laatst bewogen is. v1.0.0 */
(() => {
  const BLUE = '56,132,255', OK = '34,160,107', WARN = '245,166,35', BAD = '229,72,77', OFF = '100,116,139';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const NA = ['unknown', 'unavailable', ''];
  const ok = (o) => !!o && !NA.includes(String(o.state));
  // soort: [icoon uit, icoon aan, tekst uit, tekst aan, kleur]
  const KIND = {
    door: ['mdi:door-closed', 'mdi:door-open', 'Dicht', 'Open', WARN],
    window: ['mdi:window-closed-variant', 'mdi:window-open-variant', 'Dicht', 'Open', WARN],
    garage: ['mdi:garage', 'mdi:garage-open', 'Dicht', 'Open', WARN],
    motion: ['mdi:motion-sensor-off', 'mdi:motion-sensor', 'Geen beweging', 'Beweging', BLUE],
    vibration: ['mdi:vibrate-off', 'mdi:vibrate', 'Rustig', 'Trilling', WARN],
  };
  const OPENS = ['door', 'window', 'garage'];
  const kindOf = (o, id) => {
    const dc = (o && o.attributes.device_class) || '';
    if (String(id).startsWith('cover.') || dc === 'garage_door') return 'garage';
    if (dc === 'motion' || dc === 'occupancy' || dc === 'presence') return 'motion';
    if (dc === 'vibration' || dc === 'tamper') return 'vibration';
    return dc === 'window' ? 'window' : 'door';
  };
  const when = (iso) => {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const t = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 86400000);
    return diff <= 0 ? t : diff === 1 ? `gisteren ${t}` : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  };

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs><linearGradient id="so-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8f9"/><stop offset="1" stop-color="#dfe3e7"/></linearGradient></defs>
  <ellipse cx="60" cy="100" rx="46" ry="4.500" fill="#000" opacity=".1"/>
  <rect class="glow" x="16" y="22" width="88" height="76" rx="16"/>
  <rect x="79" y="22" width="9" height="18" rx="1" fill="#4b535e"/>
  <path d="M26 50H94V97H26Z" fill="url(#so-wall)" stroke="#cdd2d8" stroke-width="1"/>
  <path d="M14 53L60 16L106 53L99 59.500L60 28.500L21 59.500Z" fill="#5b6470"/>
  <rect class="win" x="33" y="63" width="15" height="15" rx="2"/><path d="M40.500 63v15M33 70.500h15" fill="none" stroke="#fff" stroke-width="1.200" opacity=".8"/>
  <rect x="56" y="62" width="20" height="35" rx="1" fill="#1b1f25"/>
  <g class="door"><rect x="56" y="62" width="20" height="35" rx="1.500" fill="#8a6b4f"/><rect x="59" y="66" width="14" height="11" rx="1" fill="#000" opacity=".12"/><circle cx="72.500" cy="81" r="1.400" fill="#f1d9a0"/></g>
  <circle class="msd" cx="86" cy="60" r="2.600"/>
  <g class="mw"><path d="M80.500 62.500a6.500 6.500 0 0 0 3 8"/><path d="M75 61.500a12.500 12.500 0 0 0 5.500 14.500"/></g>
  <g class="bdg"><circle cx="98" cy="88" r="11.500"/><path class="g-ok" d="M92.500 88.300l3.800 3.900 7.400-8"/><path class="g-open" d="M98 81.500v8M98 94.300v.4"/><g class="g-mot"><circle cx="93.500" cy="88" r="1.900"/><path d="M97.300 83.800a6 6 0 0 1 0 8.400M101 80.800a10.200 10.200 0 0 1 0 14.400"/></g></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OK};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--sc),.18),transparent 62%)}
ha-card[data-tint="1"]::before{opacity:1}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-tint="1"] .dot{animation:so-blink 1.2s ease-in-out infinite}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* groepen */
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px -4px;min-height:20px;position:relative}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbr{font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap}
.lbr[data-on="1"]{color:rgb(var(--gc))}
.sns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:relative}
.sn{--kc:${OFF};display:flex;align-items:center;gap:9px;min-width:0;border-radius:12px;background:var(--chip);padding:8px 10px 8px 8px;min-height:52px;box-sizing:border-box;transition:background .3s,transform .1s}
.sn:active{transform:scale(.97)}
.sn[data-s="on"]{background:rgba(var(--kc),.16)}
.ic{flex:0 0 auto;position:relative;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent);color:var(--secondary-text-color);transition:background .3s,color .3s}
.ic ha-icon{--mdc-icon-size:20px;display:flex}
.sn[data-s="on"] .ic{background:rgb(var(--kc));color:#fff}
.sn[data-s="off"][data-open="1"] .ic{color:rgb(${OK})}
.sn[data-s="on"][data-kind="motion"] .ic::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgb(var(--kc));animation:so-ping 1.4s ease-out infinite}
.sn[data-s="on"][data-kind="vibration"] .ic ha-icon{animation:so-shake .35s linear infinite}
.sn[data-s="na"]{opacity:.55}
.stx{min-width:0;display:flex;flex-direction:column;gap:1px}
.sk{font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sv{font-size:14px;line-height:1.2;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.sv small{font-size:12px;font-weight:500;color:var(--secondary-text-color)}
.chips{display:flex;flex-wrap:wrap;gap:6px;position:relative}
.chip{display:flex;align-items:center;gap:6px;min-height:30px;padding:0 11px 0 8px;border-radius:999px;background:rgba(${BAD},.16);font-size:12px;font-weight:600;color:var(--primary-text-color)}
.chip ha-icon{--mdc-icon-size:16px;display:flex;color:rgb(${BAD})}
[hidden]{display:none!important}
/* afbeelding */
.glow{fill:rgb(var(--sc));opacity:0;filter:blur(8px);transition:opacity .6s}
ha-card[data-tint="1"] .glow{opacity:.3}
.win{fill:#b9d3e6;transition:fill .5s}
ha-card[data-state="motion"] .win{fill:#ffe08a}
.door{transform-box:fill-box;transform-origin:0 50%;transition:transform .6s}
ha-card[data-state="open"] .door{transform:scaleX(.4) skewY(-10deg)}
.msd{fill:#9aa3ad;transition:fill .4s}
ha-card[data-motion="1"] .msd{fill:rgb(${BLUE})}
.mw path{fill:none;stroke:rgb(${BLUE});stroke-width:2.200;stroke-linecap:round;opacity:0}
ha-card[data-motion="1"] .mw path{animation:so-wav 1.6s ease-out infinite}
ha-card[data-motion="1"] .mw path:nth-child(2){animation-delay:.3s}
.bdg circle{fill:rgb(var(--sc));stroke:var(--card-background-color,#fff);stroke-width:2.500;transition:fill .4s}
.bdg path{fill:none;stroke:#fff;stroke-width:2.400;stroke-linecap:round;stroke-linejoin:round}
.g-mot circle{fill:#fff;stroke:none}
.g-mot path{stroke-width:1.900}
.g-ok,.g-open,.g-mot{display:none}
ha-card[data-state="ok"] .g-ok,ha-card[data-state="open"] .g-open,ha-card[data-state="motion"] .g-mot{display:inline}
@keyframes so-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes so-ping{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.55);opacity:0}}
@keyframes so-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-1.5px)}75%{transform:translateX(1.5px)}}
@keyframes so-wav{0%{opacity:0}30%{opacity:.9}100%{opacity:0}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:19px}.dot{display:none}.pill{padding:5px 8px}.sv{font-size:13px}.sn{gap:7px;padding-right:8px}.ic{width:32px;height:32px}.ic ha-icon{--mdc-icon-size:18px}}
@media (prefers-reduced-motion:reduce){.dot,.ic::after,.ic ha-icon,.mw path{animation:none!important}ha-card[data-motion="1"] .mw path{opacity:.8}}
`;

  class SensorOverviewCard extends HTMLElement {
    static getStubConfig() { return { name: 'Sensoren', groups: [] }; }

    setConfig(config) {
      const norm = (x) => (typeof x === 'string' ? { entity: x } : { ...x });
      const groups = Array.isArray(config && config.groups) ? config.groups : config && Array.isArray(config.sensors) ? [{ title: config.sensors_title || 'Sensoren', sensors: config.sensors }] : [];
      if (!groups.length) throw new Error('Geef minstens een groep met sensoren op (groups: [{title, sensors: [...]}])');
      this._config = { ...config, groups: groups.map((g) => ({ ...g, sensors: (g.sensors || []).map(norm) })) };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    // het tijdstip van de laatste beweging schuift mee over middernacht ('gisteren'), daarom elke minuut even kijken
    connectedCallback() { clearInterval(this._tick); this._tick = setInterval(() => { this._key = ''; this._update(); }, 60000); }

    disconnectedCallback() { clearInterval(this._tick); }

    getCardSize() { return 4 + this._config.groups.reduce((n, g) => n + Math.ceil(g.sensors.length / 2), 0); }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-tint="0" data-state="ok" data-motion="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  ${c.groups.map((g, gi) => `<div class="lblrow"><span class="lbl">${esc(g.title || 'Sensoren')}</span><span class="lbr" data-g="${gi}"></span></div>
  <div class="sns">${g.sensors.map((s, si) => `<button class="sn" type="button" data-g="${gi}" data-i="${si}"><span class="ic"><ha-icon></ha-icon></span><span class="stx"><span class="sk"></span><span class="sv"></span></span></button>`).join('')}</div>`).join('')}
  <div class="chips"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), lbr: $$('.lbr'), sns: $$('.sn'), chips: $('.chips') };
      this._el.sns.forEach((b) => b.addEventListener('click', () => this._info(c.groups[b.dataset.g].sensors[b.dataset.i].entity)));
      this._el.chips.addEventListener('click', (ev) => { const b = ev.target.closest('.chip'); if (b && b.dataset.e) this._info(b.dataset.e); });
      this._built = true;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const st = (id) => (id ? h.states[id] : undefined);
      const ids = [];
      c.groups.forEach((g) => g.sensors.forEach((s) => ids.push(s.entity, s.battery, s.last)));
      const key = ids.map((id) => (st(id) ? st(id).state : '-')).join('|');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const open = [], moving = [], vib = [], chips = [];
      let latest = null, n = 0, hasOpen = false;
      c.groups.forEach((g, gi) => {
        let on = 0, na = 0, gOpen = false, gCol = OFF;
        g.sensors.forEach((s) => {
          const o = st(s.entity), b = e.sns[n], good = ok(o), kind = KIND[s.kind] ? s.kind : kindOf(o, s.entity), K = KIND[kind], opens = OPENS.includes(kind);
          n += 1;
          const name = s.name || (o && o.attributes.friendly_name) || s.entity;
          const busy = good && (o.state === 'opening' || o.state === 'closing');
          const isOn = good && (String(s.entity).startsWith('cover.') ? o.state !== 'closed' : o.state === 'on');
          if (opens) { hasOpen = true; gOpen = true; }
          if (!good) na += 1;
          if (isOn) { on += 1; gCol = K[4]; (opens ? open : kind === 'motion' ? moving : vib).push(name); }
          b.dataset.s = !good ? 'na' : isOn ? 'on' : 'off';
          b.dataset.kind = kind;
          b.dataset.open = opens ? '1' : '0';
          b.style.setProperty('--kc', K[4]);
          const icon = s.icon || K[isOn ? 1 : 0], ic = b.querySelector('ha-icon');
          if (ic.getAttribute('icon') !== icon) { ic.setAttribute('icon', icon); ic.icon = icon; }
          b.querySelector('.sk').textContent = name;
          const lo = st(s.last), iso = !good ? '' : s.last ? (ok(lo) ? lo.state : '') : o.last_changed, t = iso ? when(iso) : '';
          if (kind === 'motion' && good && !isOn && iso && (!latest || new Date(iso) > latest.d)) latest = { d: new Date(iso), name, t };
          b.querySelector('.sv').innerHTML = !good ? 'Niet beschikbaar' : busy ? (o.state === 'opening' ? 'Gaat open…' : 'Gaat dicht…')
            : kind === 'motion' ? (isOn ? 'Beweging' : !t ? K[2] : /^\d/.test(t) ? `Laatst <small>${esc(t)}</small>` : `<small>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</small>`)
              : isOn ? `${K[3]}${t && kind !== 'vibration' ? ` <small>sinds ${esc(t)}</small>` : ''}` : K[2];
          const bat = st(s.battery), lvl = ok(bat) ? parseFloat(bat.state) : null;
          if (lvl != null && lvl <= (Number(c.battery_warn) || 15)) chips.push(`<button class="chip" type="button" data-e="${esc(s.battery)}"><ha-icon icon="mdi:battery-alert-variant-outline"></ha-icon>Batterij ${esc(name.toLowerCase())} ${Math.round(lvl)}%</button>`);
        });
        const r = e.lbr[gi], total = g.sensors.length;
        r.dataset.on = on ? '1' : '0';
        r.style.setProperty('--gc', gCol);
        r.textContent = on ? (gOpen ? `${on} open` : `${on} actief`) : na === total ? 'niet beschikbaar' : gOpen ? (total - na === 1 ? 'dicht' : `${total - na} dicht`) : 'rustig';
      });
      e.chips.innerHTML = chips.join('');
      e.chips.hidden = !chips.length;

      const state = open.length || vib.length ? 'open' : moving.length ? 'motion' : 'ok';
      const sc = state === 'open' ? WARN : state === 'motion' ? BLUE : OK;
      e.card.style.setProperty('--sc', sc);
      e.card.dataset.state = state;
      e.card.dataset.tint = state === 'ok' ? '0' : '1';
      e.card.dataset.motion = moving.length ? '1' : '0';
      e.name.textContent = c.name || 'Sensoren';
      e.pill.textContent = open.length ? `${open.length} open` : vib.length ? 'Trilling' : moving.length ? 'Beweging' : 'Rustig';
      e.big.textContent = open.length === 1 ? `${open[0]} open` : open.length ? `${open.length} deuren open` : vib.length ? `Trilling ${vib[0].toLowerCase()}` : moving.length === 1 ? `Beweging ${moving[0].toLowerCase()}` : moving.length ? `Beweging op ${moving.length} plekken` : hasOpen ? 'Alles dicht' : 'Geen beweging';
      e.sub.textContent = open.length > 1 ? open.join(', ') : moving.length && open.length ? `Beweging: ${moving.join(', ').toLowerCase()}` : moving.length > 1 ? moving.join(', ') : latest ? `${moving.length ? 'Daarvoor' : 'Laatste beweging'}: ${latest.name.toLowerCase()} · ${latest.t}` : '';
    }
  }

  if (!customElements.get('sensor-overview-card')) {
    customElements.define('sensor-overview-card', SensorOverviewCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'sensor-overview-card', name: 'Sensoren-tegel', description: 'Verzameltegel voor deur- en bewegingssensoren, in groepen.' });
  }
})();

/* ===== room-tv-card ===== */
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

/* ===== perfume-genie-card ===== */
/* Perfume Genie-tegel: geurverspreider van Rituals met aan/uit, geur, hoeveelheid parfum en de cartridge-vulling (gemeten door Rituals, of geschat uit branduren). v1.2.0 */
(() => {
  const ACCENT = '#b8703f';
  const LEVELS = { 1: 'Licht', 2: 'Normaal', 3: 'Sterk' };

  const puffs = () => [0, 1, 2, 3, 4, 5].map((i) => `<ellipse class="puff p${i}" cx="50" cy="107.5" rx="9" ry="3.2" style="--dx:${[-14, 12, -6, 16, -18, 6][i]}px;animation-delay:${(i * 0.6).toFixed(2)}s"/>`).join('');

  const BODY = 'M48.4 4.6Q50 3.4 51.6 4.6C51.9 30 53.5 50 64 61C78 74 96 80 96 95C96 106 89 113 79 114H21C11 113 4 106 4 95C4 80 22 74 36 61C46.5 50 48.1 30 48.4 4Z';
  const art = () => `
<svg viewBox="0 0 100 124" aria-hidden="true">
  <defs>
    <linearGradient id="gn-cu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4426"/><stop offset=".2" stop-color="#b8703f"/><stop offset=".4" stop-color="#e9b289"/><stop offset=".58" stop-color="#c98454"/><stop offset=".85" stop-color="#9a5530"/><stop offset="1" stop-color="#6c3a20"/></linearGradient>
    <linearGradient id="gn-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".12"/><stop offset=".78" stop-color="#3a1c0c" stop-opacity=".05"/><stop offset="1" stop-color="#3a1c0c" stop-opacity=".35"/></linearGradient>
    <radialGradient id="gn-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="var(--la)" stop-opacity=".5"/><stop offset="1" stop-color="var(--la)" stop-opacity="0"/></radialGradient>
    <clipPath id="gn-clip"><path d="${BODY}"/></clipPath>
  </defs>
  <ellipse cx="50" cy="118" rx="40" ry="3" fill="#000" opacity=".15"/>
  <ellipse class="halo" cx="50" cy="114" rx="50" ry="9" fill="url(#gn-halo)"/>
  <path d="${BODY}" fill="url(#gn-cu)"/>
  <path d="${BODY}" fill="url(#gn-sh)"/>
  <g clip-path="url(#gn-clip)" fill="none" stroke-width=".45">${[60, 66, 72, 78, 84, 90, 96, 102, 108].map((y, i) => `<path d="M0 ${y}H100" stroke="${i % 2 ? '#fff' : '#3a1c0c'}" opacity=".05"/>`).join('')}
    <path d="M30 70Q16 80 15 94" stroke="#ffe6d2" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>
    <path d="M49.3 10Q49 40 45 56" stroke="#ffe6d2" stroke-width="1" stroke-linecap="round" opacity=".55"/>
    <path d="M5 102.5Q50 106.5 95 102.5" stroke="#4a2414" stroke-width=".7" opacity=".7"/>
    <path d="M5 103.3Q50 107.3 95 103.3" stroke="#ffd2b0" stroke-width=".5" opacity=".5"/>
  </g>
  <circle class="led" cx="50" cy="101" r="1"/>
  <rect x="40.5" y="106.2" width="19" height="2.8" rx="1.4" fill="#1d120c"/>
  <g class="mist">${puffs()}</g>
</svg>`;

  const CSS = `
:host{display:block;height:100%}
ha-card{height:100%;box-sizing:border-box;display:flex;gap:14px;padding:12px 14px 12px 12px;overflow:hidden;cursor:pointer;position:relative;--la:var(--la-kind)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,color-mix(in srgb,var(--la) 16%,transparent),transparent 62%)}
ha-card[data-mode=on]::before{opacity:1}
ha-card[data-mode=off]{--la:var(--disabled-text-color,#9e9e9e)}
.art{flex:0 0 auto;height:100%;min-height:110px;max-height:140px;align-self:center;aspect-ratio:100/124;position:relative}
.art svg{display:block;height:100%;width:100%;overflow:visible;transition:filter .6s,opacity .6s}
ha-card[data-off="1"] .art svg{filter:grayscale(1);opacity:.55}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;position:relative}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;
  color:var(--la);background:color-mix(in srgb,var(--la) 15%,transparent);white-space:nowrap}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode=on] .dot{animation:gn-blink 1.8s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:1px}
.coll{font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--la);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.big{font-size:20px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:12.5px;line-height:1.3;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cart{display:flex;align-items:center;gap:7px;margin-top:5px;min-width:0;font-size:11.5px;color:var(--secondary-text-color)}
.cart ha-icon{--mdc-icon-size:14px;display:flex;flex:0 0 auto;color:var(--cc,var(--la))}
.cbar{flex:1 1 auto;min-width:24px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden}
.cbar i{display:block;height:100%;border-radius:3px;background:var(--cc,var(--la));transition:width .6s}
.cpct{flex:0 0 auto;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.cart[data-low="1"]{--cc:var(--error-color,#db4437)}
.cart[data-low="1"] .cpct{color:var(--error-color,#db4437)}
.cart[data-none="1"] .cpct{color:var(--secondary-text-color);font-weight:500}
.cnew{flex:0 0 auto;height:22px;padding:0 9px;border:0;border-radius:11px;font:inherit;font-size:11px;font-weight:600;cursor:pointer;-webkit-tap-highlight-color:transparent;
  color:var(--secondary-text-color);background:color-mix(in srgb,var(--secondary-text-color) 12%,transparent);transition:background .2s,color .2s,transform .1s}
.cnew:active{transform:scale(.94)}
.cnew.arm{background:var(--error-color,#db4437);color:#fff}
.foot{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:32px}
.seg{flex:0 1 auto;min-width:0;display:grid;grid-template-columns:repeat(3,36px);gap:2px;padding:2px;border-radius:14px;background:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
.seg button{height:28px;min-width:0;border:0;border-radius:12px;background:none;font:inherit;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);cursor:pointer;
  display:flex;align-items:center;justify-content:center;gap:4px;padding:0 4px;-webkit-tap-highlight-color:transparent;transition:background .25s,color .25s}
.seg button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.seg button i{display:flex;gap:1.5px;flex:0 0 auto}
.seg button i{align-items:flex-end}.seg button i b{width:3.5px;border-radius:1.5px;background:currentColor;opacity:.35}
.seg button i b:nth-child(1){height:5px}.seg button i b:nth-child(2){height:8px}.seg button i b:nth-child(3){height:11px}
.seg button[data-v="1"] i b:nth-child(1),.seg button[data-v="2"] i b:nth-child(-n+2),.seg button[data-v="3"] i b{opacity:1}
.seg button.on{background:var(--card-background-color,#fff);color:var(--la);box-shadow:0 1px 2px rgba(0,0,0,.14)}
.seg button.pend{opacity:.6}
ha-card[data-off="1"] .seg{opacity:.55}
.pw{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--la);background:color-mix(in srgb,var(--la) 16%,transparent);transition:background .2s,color .2s,transform .1s;-webkit-tap-highlight-color:transparent}
.pw ha-icon{--mdc-icon-size:18px;display:flex;pointer-events:none}
.pw:active,.seg button:active{transform:scale(.94)}
ha-card[data-mode=on] .pw{background:var(--la);color:#fff}
[hidden]{display:none!important}
/* afbeelding */
.led{fill:#3a2216;transition:fill .5s}
ha-card[data-mode=on] .led{fill:#fff4e6;filter:drop-shadow(0 0 1.5px #ffd9b0);animation:gn-ring 3s ease-in-out infinite}
.puff{fill:color-mix(in srgb,var(--la) 30%,#fff);opacity:0;transform-box:fill-box;transform-origin:center}
ha-card[data-mode=on] .puff{animation:gn-puff var(--sp,3.6s) ease-out infinite}
ha-card[data-mode=on][data-lvl="1"] .p3,ha-card[data-mode=on][data-lvl="1"] .p4,ha-card[data-mode=on][data-lvl="1"] .p5,ha-card[data-mode=on][data-lvl="2"] .p5{display:none}
@keyframes gn-puff{0%{transform:translate(0,0) scale(.3);opacity:0}20%{opacity:.7}100%{transform:translate(var(--dx),10px) scale(1.5);opacity:0}}
ha-card[data-mode=on] .halo{opacity:1;animation:gn-ring 3s ease-in-out infinite}
ha-card[data-lvl="1"]{--sp:4.6s}ha-card[data-lvl="3"]{--sp:2.8s}
@keyframes gn-ring{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes gn-blink{0%,100%{opacity:1}50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.puff,.led,.halo,.dot{animation:none!important}}
`;

  class PerfumeGenieCard extends HTMLElement {
    static getStubConfig() {
      return { switch: 'switch.perfume_genie', perfume: 'sensor.perfume_genie_parfum', amount: 'number.perfume_genie_hoeveelheid_parfum' };
    }

    setConfig(config) {
      if (!config || !config.switch) throw new Error('Geef de switch van de Perfume Genie op');
      this._config = { cartridge_hours: 270, low: 10, ...config };
      this._built = false;
      this._key = '';
      this._pend = null;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    disconnectedCallback() { clearTimeout(this._cT); this._carm = false; }

    getCardSize() { return 3; }

    getGridOptions() { return { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const seg = [1, 2, 3].map((v) => `<button type="button" data-v="${v}" title="${LEVELS[v]}" aria-label="${LEVELS[v]}"><i><b></b><b></b><b></b></i></button>`).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" data-off="1" data-lvl="0" style="--la-kind:${c.color || ACCENT}" role="button" tabindex="0">
  <div class="art">${art()}</div>
  <div class="info">
    <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
    <div class="main"><div class="coll"></div><div class="big"></div><div class="sub"></div>
      <div class="cart" hidden><ha-icon icon="mdi:water-outline"></ha-icon><span class="cbar"><i></i></span><span class="cpct"></span><button class="cnew" type="button" hidden>Nieuw</button></div></div>
    <div class="foot"><div class="seg" role="radiogroup" aria-label="Hoeveelheid parfum">${seg}</div>
      <button class="pw" type="button" aria-label="Aan/uit"><ha-icon icon="mdi:power"></ha-icon></button></div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), coll: $('.coll'), big: $('.big'), sub: $('.sub'), cart: $('.cart'), cbar: $('.cbar i'), cpct: $('.cpct'), cnew: $('.cnew'), cic: $('.cart ha-icon'), seg: $('.seg'), btn: [...this.shadowRoot.querySelectorAll('.seg button')], pw: $('.pw') };
      const info = (id) => this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } }));
      const open = () => info(c.more_info || c.switch);
      this._el.card.addEventListener('click', open);
      this._el.card.addEventListener('keydown', (e) => { if (e.target === this._el.card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
      // tik op de vullingsbalk: geschiedenis van de gemeten vulling
      this._el.cart.addEventListener('click', (e) => {
        if (!c.fill || e.target.closest('.cnew')) return;
        e.stopPropagation();
        info(c.fill);
      });
      this._el.pw.addEventListener('click', (e) => {
        e.stopPropagation();
        const o = this._hass.states[c.switch];
        if (!o || o.state === 'unavailable') return;
        this._hass.callService('switch', o.state === 'on' ? 'turn_off' : 'turn_on', { entity_id: c.switch });
      });
      this._el.seg.addEventListener('click', (e) => {
        e.stopPropagation();
        const b = e.target.closest('button');
        const o = c.amount && this._hass.states[c.amount];
        if (!b || !o || o.state === 'unavailable') return;
        const v = Number(b.dataset.v);
        if (Number(o.state) === v) return;
        this._pend = v;
        this._hass.callService('number', 'set_value', { entity_id: c.amount, value: v });
        this._update(true);
      });
      this._el.cnew.addEventListener('click', (e) => {
        e.stopPropagation();
        const o = c.cartridge && this._hass.states[c.cartridge];
        if (!o || o.state === 'unavailable') return;
        clearTimeout(this._cT);
        if (this._carm) { this._carm = false; this._hass.callService('input_number', 'set_value', { entity_id: c.cartridge, value: 0 }); }
        else { this._carm = true; this._cT = setTimeout(() => { this._carm = false; this._update(true); }, 3500); }
        this._update(true);
      });
      this._el.seg.hidden = !c.amount;
      this._built = true;
    }

    _update(force) {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [c.switch, c.perfume, c.amount, c.cartridge, c.fill, c.cartridge_present].filter(Boolean);
      const key = ids.map((id) => (h.states[id] ? h.states[id].state : '-')).join('~') + '~' + this._pend;
      if (!force && this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const bad = (o) => !o || ['unavailable', 'unknown', ''].includes(o.state);
      const sw = h.states[c.switch], pf = c.perfume && h.states[c.perfume], am = c.amount && h.states[c.amount];
      const offline = bad(sw), on = !offline && sw.state === 'on';
      let lvl = bad(am) ? 0 : Math.round(Number(am.state));
      if (this._pend != null && lvl === this._pend) this._pend = null;
      const shown = this._pend != null ? this._pend : lvl;

      // geurnaam: collectie en geur apart tonen
      const raw = bad(pf) ? '' : pf.state.trim();
      const m = raw.match(/^(Private Collection|The Ritual of|Ritual of)\s+(.+)$/i);
      const coll = m ? m[1] : '', scent = m ? m[2] : raw;

      e.card.dataset.mode = on ? 'on' : 'off';
      e.card.dataset.off = on ? '0' : '1';
      e.card.dataset.lvl = String(shown || 0);
      e.name.textContent = c.name || 'Perfume Genie';
      e.pill.textContent = offline ? 'Offline' : on ? 'Aan' : 'Uit';
      e.coll.textContent = coll;
      e.coll.hidden = !coll;
      e.big.textContent = scent || (offline ? 'Niet verbonden' : 'Geen geur bekend');
      e.sub.textContent = offline ? 'Controleer de wifi' : on ? (shown ? `Geur ${LEVELS[shown].toLowerCase()} · stand ${shown}` : 'Aan') : 'Uitgeschakeld';
      e.btn.forEach((b) => {
        const v = Number(b.dataset.v);
        b.classList.toggle('on', v === shown);
        b.classList.toggle('pend', v === this._pend);
        b.setAttribute('aria-checked', v === shown ? 'true' : 'false');
        b.disabled = bad(am);
      });
      // cartridge: gemeten vulling van Rituals (fill), anders de schatting uit branduren (cartridge)
      const fo = c.fill && h.states[c.fill], po = c.cartridge_present && h.states[c.cartridge_present], co = c.cartridge && h.states[c.cartridge];
      const measured = !!c.fill;
      const none = measured && !bad(po) && po.state === 'off';
      let pct = null, label = '';
      if (measured) {
        if (none) label = 'Geen cartridge';
        else if (!bad(fo) && isFinite(parseFloat(fo.state))) { pct = Math.max(0, Math.min(100, Math.round(parseFloat(fo.state)))); label = `${pct}%`; }
      } else if (!bad(co)) {
        const used = Math.max(0, parseFloat(co.state) || 0);
        pct = Math.max(0, Math.min(100, Math.round(100 - used / c.cartridge_hours * 100)));
        label = `± ${pct}%`;
      }
      e.cart.hidden = !label;
      if (label) {
        const low = pct != null && pct <= c.low;
        e.cbar.style.width = (pct || 0) + '%';
        e.cpct.textContent = label;
        e.cart.dataset.low = low ? '1' : '0';
        e.cart.dataset.none = none ? '1' : '0';
        e.cart.title = measured ? (none ? 'Er zit geen cartridge in de Perfume Genie' : 'Cartridge-vulling, gemeten door Rituals') : 'Cartridge: schatting op basis van brandtijd en stand';
        const ic = none ? 'mdi:water-off-outline' : low ? 'mdi:water-alert-outline' : 'mdi:water-outline';
        if (e.cic.getAttribute('icon') !== ic) e.cic.setAttribute('icon', ic);
        e.cnew.hidden = measured;
        if (!measured) {
          e.cnew.textContent = this._carm ? 'Zeker?' : 'Nieuw';
          e.cnew.classList.toggle('arm', !!this._carm);
          e.cnew.title = this._carm ? 'Tik nogmaals: nieuwe cartridge geplaatst' : 'Nieuwe cartridge geplaatst';
        }
      }
      e.pw.hidden = offline;
      e.pw.title = on ? 'Uitzetten' : 'Aanzetten';
    }
  }

  if (!customElements.get('perfume-genie-card')) {
    customElements.define('perfume-genie-card', PerfumeGenieCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'perfume-genie-card', name: 'Perfume Genie-tegel', description: 'Rituals Perfume Genie: aan/uit, geur, hoeveelheid parfum en cartridge-vulling met geanimeerde afbeelding.' });
  }
})();

/* ===== printer-3d-card ===== */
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

/* ===== laser-printer-card ===== */
/* Printer-tegel: status van de laserprinter met de tonercartridges. v1.0.0 */
(() => {
  const OK = '34,160,107', BUSY = '59,130,246', WARN = '245,166,35', BAD = '229,72,77', OFF = '100,116,139';
  const COL = { black: ['Zwart', '75,85,99'], cyan: ['Cyaan', '6,174,212'], magenta: ['Magenta', '226,58,140'], yellow: ['Geel', '234,179,8'] };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const guess = (s) => { const n = String(s || '').toLowerCase(); return n.includes('cyan') || n.includes('cyaan') ? 'cyan' : n.includes('magenta') ? 'magenta' : n.includes('yellow') || n.includes('geel') ? 'yellow' : 'black'; };
  const REASONS = [['media-empty', 'Het papier is op'], ['media-needed', 'Papier bijvullen'], ['media-jam', 'Het papier is vastgelopen'], ['door-open', 'Er staat een klep open'], ['cover-open', 'Er staat een klep open'], ['toner-empty', 'Een toner is op'], ['marker-supply-empty', 'Een toner is op'], ['toner-low', 'Een toner is bijna op'], ['marker-supply-low', 'Een toner is bijna op'], ['input-tray-missing', 'De papierlade ontbreekt'], ['output-area-full', 'De uitvoerlade is vol'], ['paused', 'De printer is gepauzeerd'], ['offline', 'De printer is offline']];
  const reason = (r, msg) => { const n = String(r || '').toLowerCase(); const hit = REASONS.find(([k]) => n.includes(k)); return hit ? hit[1] : msg || ''; };
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1]);

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="pr-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f7f9"/><stop offset="1" stop-color="#dfe3e8"/></linearGradient>
    <clipPath id="pr-clip"><rect x="26" y="63" width="68" height="44"/></clipPath>
  </defs>
  <ellipse cx="60" cy="103" rx="46" ry="4.500" fill="#000" opacity=".1"/>
  <rect class="glow" x="8" y="26" width="104" height="70" rx="14"/>
  <g class="in"><rect x="37" y="9" width="46" height="34" rx="2.500" fill="#fff" stroke="#c9ced6" stroke-width="1"/><rect x="43" y="16" width="26" height="2.200" rx="1.100" fill="#d5d9e0"/><rect x="43" y="21.500" width="34" height="2.200" rx="1.100" fill="#d5d9e0"/><rect x="43" y="27" width="20" height="2.200" rx="1.100" fill="#d5d9e0"/></g>
  <rect x="12" y="34" width="96" height="58" rx="10" fill="url(#pr-body)" stroke="#c3c8d0" stroke-width="1"/>
  <path d="M12 44a10 10 0 0 1 10-10h76a10 10 0 0 1 10 10v8H12z" fill="#3a414b"/>
  <rect class="disp" x="80" y="39" width="20" height="9" rx="2.500"/>
  <circle class="led" cx="22" cy="43.500" r="2.200"/>
  <g class="dots"><circle class="d-black" cx="24" cy="82" r="2.600"/><circle class="d-cyan" cx="32" cy="82" r="2.600"/><circle class="d-magenta" cx="40" cy="82" r="2.600"/><circle class="d-yellow" cx="48" cy="82" r="2.600"/></g>
  <rect x="24" y="59" width="72" height="7" rx="3.500" fill="#1b1e24"/>
  <g clip-path="url(#pr-clip)"><g class="out"><rect x="32" y="56" width="56" height="40" rx="2" fill="#fff" stroke="#c9ced6" stroke-width="1"/><rect x="38" y="64" width="20" height="9" rx="1.500" fill="rgb(6,174,212)" opacity=".8"/><rect x="62" y="64" width="20" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="62" y="69" width="14" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="38" y="78" width="44" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="38" y="83.500" width="36" height="2.200" rx="1.100" fill="#c5cad2"/><rect x="38" y="89" width="12" height="3" rx="1.500" fill="rgb(226,58,140)" opacity=".8"/><rect x="53" y="89" width="12" height="3" rx="1.500" fill="rgb(234,179,8)" opacity=".9"/></g></g>
  <rect x="20" y="93" width="80" height="7" rx="3.500" fill="#c9ced6"/>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OFF};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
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
ha-card[data-mode="print"] .dot{animation:pr-blink 1s ease-in-out infinite}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 2px -4px;position:relative}
.tks{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:6px;position:relative}
.tk{position:relative;border-radius:12px;background:var(--chip);display:flex;flex-direction:column;gap:7px;padding:7px 7px 8px;min-width:0;--tc:${OFF};transition:transform .1s,box-shadow .25s}
.tank{position:relative;height:58px;border-radius:7px;overflow:hidden;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent)}
.tk:active{transform:scale(.97)}
.fill{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,rgba(var(--tc),.95),rgba(var(--tc),.72));transition:height .6s}
.fill::after{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:rgba(255,255,255,.45)}
.pc{position:relative;display:flex;align-items:center;gap:4px;padding:0 3px;font-size:18px;line-height:1.1;font-weight:600;font-variant-numeric:tabular-nums;color:var(--primary-text-color)}
.pc ha-icon{--mdc-icon-size:16px;display:none}
.ft{position:relative;display:flex;flex-direction:column;gap:1px;min-width:0;padding:0 3px;margin-top:-4px}
.nm{display:flex;align-items:center;font-size:12px;font-weight:600;color:var(--primary-text-color);min-width:0}
.nm span,.cd{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd{font-size:10.5px;color:var(--secondary-text-color)}
.tk[data-lv="warn"]{box-shadow:inset 0 0 0 1.5px rgba(${WARN},.85)}
.tk[data-lv="warn"] .pc ha-icon{display:flex;color:rgb(${WARN})}
.tk[data-lv="low"]{box-shadow:inset 0 0 0 1.5px rgba(${BAD},.9)}
.tk[data-lv="low"] .pc ha-icon{display:flex;color:rgb(${BAD})}
/* afbeelding */
.glow{fill:rgb(var(--sc));opacity:0;filter:blur(8px);transition:opacity .6s}
ha-card[data-mode="print"] .glow{opacity:.3;animation:pr-glow 2.4s ease-in-out infinite}
ha-card[data-mode="stop"] .glow{opacity:.28}
.disp{fill:#15181d;transition:fill .5s}
ha-card[data-mode="idle"] .disp,ha-card[data-mode="print"] .disp{fill:#5aa2f7}
ha-card[data-mode="stop"] .disp{fill:rgb(${BAD})}
.led{fill:#6b7280}
ha-card[data-mode="idle"] .led{fill:#4ade80}
ha-card[data-mode="print"] .led{fill:#60a5fa;animation:pr-blink .7s ease-in-out infinite}
ha-card[data-mode="stop"] .led{fill:rgb(${BAD});animation:pr-blink 1.1s ease-in-out infinite}
.d-black{fill:#4b5563}.d-cyan{fill:rgb(6,174,212)}.d-magenta{fill:rgb(226,58,140)}.d-yellow{fill:rgb(234,179,8)}
.dots circle{transition:opacity .4s}
.dots circle.dim{opacity:.22}
ha-card[data-mode="off"] .dots circle{opacity:.22}
.out{display:none}
ha-card[data-mode="print"] .out{display:block;animation:pr-out 2.6s cubic-bezier(.3,0,.3,1) infinite}
ha-card[data-mode="print"] .in{animation:pr-in 2.6s cubic-bezier(.3,0,.3,1) infinite}
ha-card[data-mode="off"] .art{opacity:.6}
@keyframes pr-out{0%{transform:translateY(-34px)}62%,88%{transform:translateY(0);opacity:1}100%{transform:translateY(0);opacity:0}}
@keyframes pr-in{0%,100%{transform:translateY(0)}45%{transform:translateY(5px)}70%{transform:translateY(0)}}
@keyframes pr-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes pr-glow{0%,100%{opacity:.2}50%{opacity:.38}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:19px}.dot{display:none}.pill{padding:5px 8px}.tk{padding:6px 6px 8px}.pc{font-size:16.5px}.nm{font-size:11.5px}}
@media (prefers-reduced-motion:reduce){.out,.in,.led,.glow,.dot{animation:none!important}}
`;

  class LaserPrinterCard extends HTMLElement {
    static getStubConfig() { return { name: 'Printer', entity: '', toners: [] }; }

    setConfig(config) {
      if (!config || !config.entity) throw new Error('Geef de statussensor van de printer op (entity)');
      this._config = { warn: 20, ...config, toners: (config.toners || []).map((t) => (typeof t === 'string' ? { entity: t } : t)) };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    getCardSize() { return 5; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" data-tint="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  ${c.toners.length ? `<div class="lbl">${esc(c.toners_label || 'Toner')}</div><div class="tks" style="--n:${Math.min(c.toners.length, 4)}">${c.toners.map((t, i) => `<button class="tk" type="button" data-i="${i}"><span class="tank"><span class="fill"></span></span><span class="pc"><span class="pv"></span><ha-icon icon="mdi:alert-circle-outline"></ha-icon></span><span class="ft"><span class="nm"><span></span></span><span class="cd"></span></span></button>`).join('')}</div>` : ''}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), tks: $$('.tk') };
      $('.top').addEventListener('click', () => this._info(c.entity));
      this._el.tks.forEach((b) => b.addEventListener('click', () => this._info(c.toners[+b.dataset.i].entity)));
      this._built = true;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const o = h.states[c.entity], a = (o && o.attributes) || {};
      const key = [o ? o.state : '-', a.state_reason, a.state_message, ...c.toners.map((t) => (h.states[t.entity] ? h.states[t.entity].state : '-'))].join('|');
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const toners = c.toners.map((t) => {
        const s = h.states[t.entity], sa = (s && s.attributes) || {}, fn = sa.friendly_name || '';
        const color = t.color || guess(t.entity + ' ' + fn), def = COL[color] || COL.black;
        const v = s ? parseFloat(s.state) : NaN, pct = isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : null;
        const low = t.low != null ? t.low : sa.marker_low_level != null ? sa.marker_low_level : 10;
        const codes = fn.match(/\b[A-Z]{1,3}\d{3,4}[A-Z]{0,2}\b/g);
        return { color, name: t.name || def[0], rgb: t.rgb || def[1], pct, code: t.code || (codes ? codes[codes.length - 1] : ''), lv: pct == null ? '' : pct <= low ? 'low' : pct <= c.warn ? 'warn' : '' };
      });
      const st = o ? o.state : 'unavailable';
      const mode = st === 'printing' ? 'print' : st === 'stopped' ? 'stop' : st === 'idle' ? 'idle' : 'off';
      const flagged = toners.filter((t) => t.lv), anyLow = flagged.some((t) => t.lv === 'low');
      const known = toners.filter((t) => t.pct != null), min = known.length ? known.reduce((m, t) => (t.pct < m.pct ? t : m)) : null;
      const sc = mode === 'print' ? BUSY : mode === 'stop' ? BAD : mode === 'off' ? OFF : anyLow ? BAD : flagged.length ? WARN : OK;
      e.card.style.setProperty('--sc', sc);
      e.card.dataset.mode = mode;
      e.card.dataset.tint = mode === 'print' || mode === 'stop' || (mode === 'idle' && flagged.length) ? '1' : '0';
      e.name.textContent = c.name || a.friendly_name || 'Printer';
      e.pill.textContent = mode === 'print' ? 'Print' : mode === 'stop' ? 'Gestopt' : mode === 'off' ? 'Niet bereikbaar' : flagged.length ? 'Toner laag' : 'Klaar';
      e.big.textContent = mode === 'print' ? 'Bezig met printen' : mode === 'stop' ? 'Printer is gestopt' : mode === 'off' ? 'Printer staat uit' : 'Klaar om te printen';
      const tonerTxt = flagged.length === 1 ? `${flagged[0].name} bijna op${flagged[0].code ? ' · bestel ' + flagged[0].code : ''}` : flagged.length ? `${list(flagged.map((t, i) => (i ? t.name.toLowerCase() : t.name)))} bijna op` : min ? `Laagste toner: ${min.name.toLowerCase()} ${min.pct}%` : '';
      e.sub.textContent = mode === 'stop' ? reason(a.state_reason, a.state_message) || 'Kijk op het scherm van de printer' : mode === 'off' ? 'Geen verbinding met de printer' : tonerTxt;
      toners.forEach((t, i) => {
        const b = e.tks[i];
        b.style.setProperty('--tc', t.rgb);
        b.dataset.lv = t.lv;
        b.querySelector('.fill').style.height = (t.pct == null ? 0 : Math.max(t.pct, 3)) + '%';
        b.querySelector('.fill').style.opacity = t.pct == null ? 0 : 1;
        b.querySelector('.pv').textContent = t.pct == null ? '–' : t.pct + '%';
        b.querySelector('.nm span').textContent = t.name;
        b.querySelector('.cd').textContent = t.code;
        b.setAttribute('aria-label', `${t.name} ${t.pct == null ? 'onbekend' : t.pct + ' procent'}`);
        const d = this.shadowRoot.querySelector('.d-' + t.color);
        if (d) d.classList.toggle('dim', t.lv === 'low');
      });
    }
  }

  if (!customElements.get('laser-printer-card')) {
    customElements.define('laser-printer-card', LaserPrinterCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'laser-printer-card', name: 'Printer-tegel', description: 'Status van de printer met het niveau van de tonercartridges.' });
  }
})();

/* ===== laundry-appliance-card ===== */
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

/* ===== wine-cooler-card ===== */
/* Wijnklimaatkast-tegel: geanimeerde afbeelding met aan/uit, verbruik en totaalverbruik. v1.0.0 */
(() => {
  const ACCENT = '#c4405c';
  const GLASS = ['#27402f', '#3d1f28', '#2b303b'];
  const CAP = ['#b0354f', '#d7b15a', '#e9e3d2', '#7a1f2e'];

  const racks = () => {
    let s = '';
    [45, 65, 85, 105, 125].forEach((y, r) => {
      [39, 53, 67, 81].forEach((x, i) => {
        const n = r * 4 + i;
        if (n === 6 || n === 13 || n === 19) return;
        s += `<circle cx="${x}" cy="${y - 6.3}" r="5.6" fill="${GLASS[(n * 2 + r) % 3]}" stroke="#11161b" stroke-width=".6"/><circle cx="${x}" cy="${y - 6.3}" r="2.5" fill="${CAP[(n * 3 + r) % 4]}"/>`;
      });
      s += `<rect x="30" y="${y}" width="60" height="2.3" fill="#b98a57"/><rect x="30" y="${y + 2.3}" width="60" height=".9" fill="#7c5a36"/>`;
    });
    return s;
  };

  const flakes = () => [35, 44, 52, 60, 68, 76, 85, 40, 64, 80]
    .map((x, i) => `<circle class="flake" cx="${x}" cy="27" r="${i % 3 ? 1.1 : 1.5}" style="animation-delay:${(i * 0.43 % 3.4).toFixed(2)}s"/>`).join('');

  const art = () => `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fafbfc"/><stop offset=".55" stop-color="#b3bac2"/><stop offset="1" stop-color="#e6e9ed"/></linearGradient>
    <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b434c"/><stop offset="1" stop-color="#1b2026"/></linearGradient>
    <radialGradient id="lamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffd58a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <clipPath id="glass"><rect x="30" y="26" width="60" height="104" rx="3"/></clipPath>
  </defs>
  <ellipse cx="60" cy="146.5" rx="41" ry="3" fill="#000" opacity=".13"/>
  <rect x="22" y="4" width="76" height="140" rx="6" fill="url(#steel)" stroke="#98a1aa"/>
  <circle class="led" cx="33" cy="14" r="1.9"/>
  <rect x="44" y="8" width="32" height="12" rx="2.5" fill="#161d26"/>
  <text class="disp" x="60" y="17" text-anchor="middle"></text>
  <rect x="27" y="23" width="66" height="110" rx="5" fill="#20262d"/>
  <rect class="glow" x="26.5" y="22.5" width="67" height="111" rx="5.5"/>
  <rect x="30" y="26" width="60" height="104" rx="3" fill="url(#cab)"/>
  <g clip-path="url(#glass)">
    <rect class="lamp" x="30" y="26" width="60" height="104" fill="url(#lamp)"/>
    ${racks()}
    <g class="fx">${flakes()}</g>
  </g>
  <path d="M34 44l9-13M34 56l5-7" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".16" fill="none"/>
  <rect x="85.5" y="58" width="3.4" height="40" rx="1.7" fill="url(#steel)" stroke="#7f8891" stroke-width=".5"/>
  <path d="M36 137.5h48M36 140.5h48" stroke="#98a1aa" stroke-width="1.1" stroke-linecap="round"/>
  <g class="badge" transform="translate(93 126)">
    <circle r="11" stroke="#fff" stroke-width="2"/>
    <g class="b-cool" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M0-6v12M-5.2-3l10.4 6M-5.2 3l10.4-6"/></g>
    <path class="b-warn" d="M0-5.6v6.2M0 4.6v.2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
  </g>
</svg>`;

  const CSS = `
:host{display:block;height:100%}
ha-card{height:100%;box-sizing:border-box;display:flex;gap:14px;padding:12px 14px 12px 12px;overflow:hidden;cursor:pointer;position:relative;--la:var(--la-kind);--cool:#2b8fe6}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,color-mix(in srgb,var(--la) 16%,transparent),transparent 62%)}
ha-card[data-mode=cool]::before,ha-card[data-mode=warn]::before{opacity:1}
ha-card[data-mode=off]{--la:var(--disabled-text-color,#9e9e9e)}
ha-card[data-mode=warn]{--la:var(--error-color,#db4437)}
.art{flex:0 0 auto;height:100%;min-height:120px;aspect-ratio:120/150;position:relative}
.art svg{display:block;height:100%;width:100%;transition:filter .6s,opacity .6s}
ha-card[data-mode=off] .art svg{filter:grayscale(1);opacity:.55}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;position:relative}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;
  color:var(--la);background:color-mix(in srgb,var(--la) 15%,transparent);white-space:nowrap}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode=cool] .dot{animation:la-blink 1.6s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.prog{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:500;color:var(--primary-text-color);min-width:0}
.prog ha-icon{--mdc-icon-size:16px;color:var(--la);flex:0 0 auto;display:flex}
.prog span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.big{font-size:26px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.big small{font-size:15px;font-weight:500;color:var(--secondary-text-color);margin:0 5px 0 3px;letter-spacing:0}
ha-card[data-mode=warn] .big{color:var(--la)}
.sub{font-size:12.5px;line-height:1.3;color:var(--secondary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub.arm{color:var(--error-color,#db4437);font-weight:600}
.foot{display:flex;align-items:center;gap:8px;min-height:30px;font-size:12px;color:var(--secondary-text-color)}
.energy{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.energy ha-icon{--mdc-icon-size:15px;display:flex;flex:0 0 auto}
.energy b{font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.pw{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--la);background:color-mix(in srgb,var(--la) 16%,transparent);transition:background .2s,color .2s,transform .1s}
.pw ha-icon{--mdc-icon-size:18px;display:flex;pointer-events:none}
.pw:active{transform:scale(.92)}
.pw.arm{background:var(--error-color,#db4437);color:#fff}
[hidden]{display:none!important}
/* afbeelding */
.disp{font:600 7.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:var(--la);letter-spacing:.2px}
.led{fill:var(--la)}
.glow{fill:none;stroke:var(--cool);stroke-width:2.4;opacity:0;transition:opacity .5s}
.lamp{opacity:.9;transition:opacity .6s}
ha-card[data-mode=off] .lamp{opacity:0}
.flake{fill:#dff3ff;opacity:0}
.fx,.badge,.badge>g,.badge>path{display:none}
.badge circle{fill:var(--cool)}
ha-card[data-mode=warn] .badge circle{fill:var(--la)}
ha-card[data-mode=cool] .fx{display:inline}
ha-card[data-mode=cool] .flake{animation-name:la-fall;animation-duration:3.4s;animation-timing-function:linear;animation-iteration-count:infinite}
ha-card[data-mode=cool] .glow{animation:la-glow 2.6s ease-in-out infinite}
ha-card[data-mode=warn] .glow{opacity:.85;stroke:var(--la)}
ha-card[data-mode=cool] .badge,ha-card[data-mode=warn] .badge{display:inline}
ha-card[data-mode=cool] .b-cool{display:inline;animation:la-spin 9s linear infinite;transform-origin:0 0}
ha-card[data-mode=warn] .b-warn{display:inline}
@keyframes la-spin{to{transform:rotate(360deg)}}
@keyframes la-fall{0%{transform:translateY(0);opacity:0}12%{opacity:.9}85%{opacity:.7}100%{transform:translateY(104px);opacity:0}}
@keyframes la-glow{0%,100%{opacity:.25}50%{opacity:.95}}
@keyframes la-blink{0%,100%{opacity:1}50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.flake,.glow,.dot,.b-cool{animation:none!important}ha-card[data-mode=cool] .glow{opacity:.85}ha-card[data-mode=cool] .flake{opacity:.7}}
`;

  class WineCoolerCard extends HTMLElement {
    static getStubConfig() {
      return { switch: 'switch.wijnkoelkast', power: 'sensor.wijnkoelkast_vermogen', energy: 'sensor.wijnkoelkast_energie' };
    }

    setConfig(config) {
      if (!config || (!config.switch && !config.power)) throw new Error('Geef minimaal een switch- of power-entiteit op');
      this._config = { active_above: 15, ...config };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
    }

    disconnectedCallback() {
      clearTimeout(this._armTimer);
      this._armed = false;
    }

    getCardSize() { return 3; }

    getGridOptions() { return { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" style="--la-kind:${c.color || ACCENT}" role="button" tabindex="0">
  <div class="art">${art()}</div>
  <div class="info">
    <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
    <div class="main">
      <div class="prog"><ha-icon icon="mdi:flash"></ha-icon><span>Verbruik nu</span></div>
      <div class="big"></div>
      <div class="sub"></div>
    </div>
    <div class="foot">
      <div class="energy"><ha-icon icon="mdi:counter"></ha-icon><span><b class="kwh"></b> totaal</span></div>
      <button class="pw" type="button" aria-label="Aan/uit"><ha-icon icon="mdi:power"></ha-icon></button>
    </div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = {
        card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), prog: $('.prog'), big: $('.big'), sub: $('.sub'),
        energy: $('.energy'), kwh: $('.kwh'), pw: $('.pw'), disp: $('.disp'),
      };
      const open = () => this.dispatchEvent(new CustomEvent('hass-more-info', {
        bubbles: true, composed: true, detail: { entityId: c.more_info || c.power || c.switch },
      }));
      this._el.card.addEventListener('click', open);
      this._el.card.addEventListener('keydown', (e) => { if (e.target === this._el.card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
      this._el.pw.addEventListener('click', (e) => { e.stopPropagation(); this._toggle(); });
      this._el.pw.hidden = !c.switch;
      this._built = true;
    }

    _toggle() {
      const h = this._hass, id = this._config.switch, o = h && h.states[id];
      if (!o || o.state === 'unavailable') return;
      const call = (svc) => h.callService('homeassistant', svc, { entity_id: id });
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
      const ids = [c.switch, c.power, c.energy].concat(c.problems || []).filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state : '-'; }).join('~');
      if (!force && this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const S = (id) => (id ? h.states[id] : undefined);
      const bad = (o) => !o || o.state === 'unavailable' || o.state === 'unknown' || o.state === '';
      const lang = (h.locale && h.locale.language) || 'nl';
      const num = (v, d) => new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);

      const sw = S(c.switch), pwr = S(c.power), en = S(c.energy);
      const watts = bad(pwr) ? NaN : parseFloat(pwr.state);
      const problem = (c.problems || []).map(S).find((o) => o && o.state === 'on');
      const offline = c.switch ? bad(sw) : bad(pwr);
      const isOn = c.switch ? (!offline && sw.state === 'on') : !offline;
      if (!isOn && this._armed) { this._armed = false; clearTimeout(this._armTimer); }

      let mode = 'off';
      if (problem) mode = 'warn';
      else if (isOn) mode = watts > Number(c.active_above) ? 'cool' : 'idle';

      const PILL = { off: 'Uit', idle: 'Aan', cool: 'Koelt', warn: 'Melding' };
      let big = '', sub = '';
      const wTxt = isNaN(watts) ? '' : `${num(watts, watts > 0 && watts < 10 ? 1 : 0)}<small>W</small>`;
      if (mode === 'warn') {
        big = 'Let op';
        sub = (problem.attributes && problem.attributes.friendly_name) || 'Storing gemeld';
      } else if (mode === 'off') {
        sub = offline ? 'Niet verbonden' : 'Uitgeschakeld';
      } else {
        big = wTxt;
        sub = mode === 'cool' ? 'Koeling actief' : 'In rust';
      }
      if (this._armed) sub = 'Tik nogmaals om uit te zetten';

      const e = this._el;
      e.card.dataset.mode = mode;
      e.name.textContent = c.name || 'Wijnklimaatkast';
      e.pill.textContent = PILL[mode];
      e.prog.hidden = mode === 'off' || mode === 'warn' || !wTxt;
      e.big.hidden = !big;
      e.big.innerHTML = big;
      e.sub.hidden = !sub;
      e.sub.textContent = sub;
      e.sub.classList.toggle('arm', !!this._armed);
      e.pw.classList.toggle('arm', !!this._armed);
      e.pw.hidden = !c.switch || offline;
      e.pw.title = isOn ? 'Uitzetten' : 'Aanzetten';
      e.disp.textContent = isOn && !isNaN(watts) ? `${Math.round(watts)}W` : '';
      e.energy.hidden = bad(en);
      if (!bad(en)) {
        const unit = (en.attributes && en.attributes.unit_of_measurement) || 'kWh';
        e.kwh.textContent = `${num(parseFloat(en.state), 2)} ${unit}`;
      }
    }
  }

  if (!customElements.get('wine-cooler-card')) {
    customElements.define('wine-cooler-card', WineCoolerCard);
    window.customCards = window.customCards || [];
    window.customCards.push({
      type: 'wine-cooler-card',
      name: 'Wijnklimaatkast-tegel',
      description: 'Wijnklimaatkast op een slimme stekker: aan/uit, actueel verbruik en totaalverbruik met geanimeerde afbeelding.',
    });
  }
})();

/* ===== garden-water-card ===== */
/* Watergeven-tegel: timer, waterklep en waterverbruik van de tuinsproeier in een tegel. v1.0.0 */
(() => {
  const tulip = (x, h, color, cls) => {
    const y = 111 - h;
    return `<g class="plant ${cls}"><path d="M${x} 111V${y + 8}" stroke="#3f8f4a" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <path d="M${x} ${(111 - h * 0.22).toFixed(1)}q-11-3-12-17q11 2 12 17z" fill="#55a85c"/><path d="M${x} ${(111 - h * 0.36).toFixed(1)}q10-3 11-15q-10 2-11 15z" fill="#4c9c54"/>
      <path d="M${x - 7.5} ${y - 4}q0 15 7.5 15q7.5 0 7.5-15l-3.75 4.8l-3.75-6l-3.75 6z" fill="${color}"/></g>`;
  };
  const ART = `
<svg viewBox="0 0 120 126" aria-hidden="true">
  <defs>
    <linearGradient id="gw-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cbb62"/><stop offset="1" stop-color="#3f8f4a"/></linearGradient>
  </defs>
  <g class="spray">
    <path class="jet j1" d="M60 54Q34-30 6 98"/>
    <path class="jet j2" d="M60 54Q44-6 24 102"/>
    <path class="jet j3" d="M60 54Q55 8 42 104"/>
    <path class="jet j4" d="M60 54Q65 8 78 104"/>
    <path class="jet j5" d="M60 54Q76-6 96 102"/>
    <path class="jet j6" d="M60 54Q86-30 114 98"/>
    <circle class="mist" cx="60" cy="50" r="9"/>
  </g>
  <ellipse cx="60" cy="117" rx="57" ry="8" fill="#000" opacity=".1"/>
  <path d="M4 112q56-10 112 0q4 7-6 9q-50 5-100 0q-10-2-6-9z" fill="url(#gw-grass)"/>
  ${tulip(13, 46, '#e8546b', 'p1')}${tulip(31, 32, '#f2b33d', 'p2')}${tulip(89, 34, '#9b6be0', 'p3')}${tulip(107, 46, '#e8546b', 'p4')}
  <path d="M42 113l2.5-10l2.5 10m26 0l2.5-9l2.5 9M50 114l2-7l2 7m12 0l2-7l2 7" stroke="#3f8f4a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <rect x="57.5" y="72" width="5" height="42" rx="2" fill="#7b858f"/>
  <rect x="46" y="62" width="28" height="13" rx="4.5" fill="#3d4650"/>
  <rect x="53.5" y="53" width="13" height="10" rx="2.5" fill="#59636e"/>
  <circle class="nozzle" cx="60" cy="53" r="3.6"/>
  <g class="drops">
    <circle class="drop d1" cx="8" cy="96" r="2.2"/><circle class="drop d2" cx="25" cy="100" r="2"/><circle class="drop d3" cx="95" cy="100" r="2"/><circle class="drop d4" cx="112" cy="96" r="2.2"/>
  </g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --wa:56,152,236;--wn:230,150,30;--al:226,62,52;--ok:76,175,110;--sc:var(--wa);
  --chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-mode="warn"]{--sc:var(--wn)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,rgba(var(--sc),.2),transparent 62%)}
ha-card[data-mode="run"]::before,ha-card[data-mode="warn"]::before{opacity:1}
.top{display:flex;gap:14px;height:132px;position:relative}
.art{flex:0 0 auto;height:100%;aspect-ratio:120/126}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:var(--secondary-text-color);background:var(--chip)}
ha-card[data-mode="run"] .pill,ha-card[data-mode="warn"] .pill{color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode="run"] .dot{animation:gw-pulse 1.4s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.big{font-size:30px;line-height:1.1;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.big small{font-size:15px;font-weight:500;color:var(--secondary-text-color);margin-left:5px;letter-spacing:0}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foot{display:flex;gap:6px}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit}
.go{flex:1 1 0;min-width:0;height:32px;border-radius:16px;background:rgb(var(--wa));color:#fff;font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 8px;transition:transform .1s,background .3s}
.go ha-icon{--mdc-icon-size:16px;display:flex;flex:0 0 auto}
.go span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.go:active,.du:active{transform:scale(.96)}
.go.stop{background:rgb(var(--al))}
.go[disabled]{opacity:.45;cursor:default}
.lblrow{display:flex;align-items:baseline;justify-content:space-between;margin:2px 2px -4px 2px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.val{font-size:12px;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.val.warn{color:rgb(var(--wn))}
.val.high{color:rgb(var(--al))}
.durs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
.du{height:36px;border-radius:12px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;transition:transform .1s,background .3s,color .3s}
.du.sel{background:rgba(var(--wa),.2);color:rgb(var(--wa));box-shadow:inset 0 0 0 1.500px rgba(var(--wa),.6)}
.prog{height:36px;border-radius:12px;background:var(--chip);position:relative;overflow:hidden;display:none;align-items:center;justify-content:space-between;padding:0 12px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.prog i{position:absolute;inset:0 auto 0 0;width:0;background:rgba(var(--sc),.3);transition:width 1s linear}
.prog span{position:relative}
ha-card[data-timer="1"] .prog{display:flex}
ha-card[data-timer="1"] .durs{display:none}
.bar{position:relative;height:10px;border-radius:5px;overflow:hidden;background:linear-gradient(90deg,rgba(var(--ok),.22) 0 var(--z1),rgba(var(--wn),.25) var(--z1) var(--z2),rgba(var(--al),.25) var(--z2) 100%)}
.bar i{position:absolute;inset:0 auto 0 0;width:0;border-radius:5px;background:rgb(var(--fc,var(--ok)));transition:width .6s ease,background .3s}
.scale{position:relative;height:12px;margin-top:-7px;font-size:10px;color:var(--secondary-text-color);font-variant-numeric:tabular-nums}
.scale span{position:absolute;top:0;transform:translateX(-50%)}
.scale span:first-child{transform:none}
.scale span:last-child{transform:translateX(-100%)}
/* afbeelding */
.jet{fill:none;stroke:rgb(var(--wa));stroke-width:3;stroke-linecap:round;stroke-dasharray:4 9;opacity:0;transition:opacity .5s}
.mist{fill:rgb(var(--wa));opacity:0}
.nozzle{fill:#8b96a1;transition:fill .4s}
.drop{fill:rgb(var(--wa));opacity:0}
ha-card[data-flow="1"] .jet{opacity:.85;animation:gw-jet .55s linear infinite}
ha-card[data-flow="1"] .j2,ha-card[data-flow="1"] .j5{opacity:.65;animation-duration:.7s}
ha-card[data-flow="1"] .j3,ha-card[data-flow="1"] .j4{opacity:.5;animation-duration:.85s}
ha-card[data-flow="1"] .mist{opacity:.25;animation:gw-pulse 1.2s ease-in-out infinite}
ha-card[data-flow="1"] .nozzle{fill:rgb(var(--wa))}
ha-card[data-flow="1"] .drop{animation:gw-drop 1.1s ease-in infinite}
ha-card[data-flow="1"] .d2{animation-delay:.3s}
ha-card[data-flow="1"] .d3{animation-delay:.55s}
ha-card[data-flow="1"] .d4{animation-delay:.8s}
.plant{transform-box:fill-box;transform-origin:50% 100%}
ha-card[data-flow="1"] .plant{animation:gw-sway 2.6s ease-in-out infinite}
ha-card[data-flow="1"] .p2,ha-card[data-flow="1"] .p4{animation-delay:-1.3s}
@keyframes gw-jet{to{stroke-dashoffset:-26}}
@keyframes gw-pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes gw-drop{0%{transform:translateY(-6px);opacity:0}30%{opacity:.9}100%{transform:translateY(9px);opacity:0}}
@keyframes gw-sway{0%,100%{transform:rotate(-2.500deg)}50%{transform:rotate(2.500deg)}}
@container (max-width:380px){.top{height:118px;gap:12px}.big{font-size:27px}}
@media (prefers-reduced-motion:reduce){.jet,.drop,.plant,.mist,.dot{animation:none!important}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const secs = (hms) => { const p = String(hms || '0').split(':').map(Number); return p.reduce((a, v) => a * 60 + (isNaN(v) ? 0 : v), 0); };
  const mmss = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const when = (d) => {
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 86400000);
    return (diff === 0 ? 'vandaag' : diff === 1 ? 'gisteren' : d.getDate() + ' ' + MONTHS[d.getMonth()]) + ' ' + hhmm(d);
  };

  class GardenWaterCard extends HTMLElement {
    static getStubConfig() { return { name: 'Water tuin', timer: '', valve: '', flow: '' }; }

    setConfig(config) {
      if (!config || !config.timer) throw new Error('Geef een timer op (timer: timer.xxx)');
      this._config = { durations: [10, 20, 30], flow_max: 30, flow_warn: 10, flow_high: 15, ...config };
      this._sel = null;
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    connectedCallback() { this._tick = setInterval(() => this._clock(), 1000); }

    disconnectedCallback() { clearInterval(this._tick); }

    getCardSize() { return 5; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) {
      const h = this._hass;
      if (h) Promise.resolve(h.callService(domain, service, data)).catch(() => {});
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const durs = c.durations.map((m, i) => `<button class="du" type="button" data-m="${+m}">${+m}&nbsp;min</button>`).join('');
      const pos = (v) => Math.max(0, Math.min(100, (v / c.flow_max) * 100));
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" data-flow="0" data-timer="0" style="--z1:${pos(c.flow_warn)}%;--z2:${pos(c.flow_high)}%">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot"><button class="go" type="button"><ha-icon icon="mdi:play"></ha-icon><span></span></button></div>
    </div>
  </div>
  <div class="lblrow"><span class="lbl tl">Duur</span><span class="val tv"></span></div>
  <div class="durs">${durs}</div>
  <div class="prog"><i></i><span class="pa"></span><span class="pb"></span></div>
  ${c.flow ? `<div class="lblrow"><span class="lbl">${esc(c.flow_title || 'Waterverbruik')}</span><span class="val fv"></span></div>
  <div class="bar"><i></i></div>
  <div class="scale"><span style="left:0">0</span><span style="left:${pos(c.flow_warn)}%">${+c.flow_warn}</span><span style="left:${pos(c.flow_high)}%">${+c.flow_high}</span><span style="left:100%">${+c.flow_max}</span></div>` : ''}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), go: $('.go'), goIcon: $('.go ha-icon'), goTxt: $('.go span'),
        tl: $('.tl'), tv: $('.tv'), pfill: $('.prog i'), pa: $('.pa'), pb: $('.pb'), fv: $('.fv'), ffill: $('.bar i'), dus: [...this.shadowRoot.querySelectorAll('.du')] };
      this._el.dus.forEach((b) => b.addEventListener('click', () => { this._sel = +b.dataset.m; this._key = ''; this._update(); }));
      this._el.go.addEventListener('click', () => {
        const t = this._hass.states[c.timer];
        if (!t || t.state === 'unavailable') return;
        const vv = c.valve ? this._hass.states[c.valve] : null;
        if (t.state === 'idle' && vv && vv.state === 'on') this._svc('switch', 'turn_off', { entity_id: c.valve });
        else if (t.state === 'idle') {
          const m = this._selected(t);
          this._svc('timer', 'start', { entity_id: c.timer, duration: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00` });
        } else this._svc('timer', 'cancel', { entity_id: c.timer });
      });
      this._built = true;
    }

    _selected(t) {
      const c = this._config;
      if (this._sel != null) return this._sel;
      const def = Math.round(secs(t && t.attributes.duration) / 60);
      return c.durations.includes(def) ? def : c.durations[c.durations.length - 1];
    }

    _remaining(t) {
      if (!t) return 0;
      if (t.state === 'active' && t.attributes.finishes_at) return Math.max(0, (new Date(t.attributes.finishes_at).getTime() - Date.now()) / 1000);
      if (t.state === 'paused') return secs(t.attributes.remaining);
      return 0;
    }

    _clock() {
      const h = this._hass, c = this._config, e = this._el;
      if (!h || !c || !this._built) return;
      const t = h.states[c.timer];
      if (!t || (t.state !== 'active' && t.state !== 'paused')) return;
      const rem = this._remaining(t), dur = secs(t.attributes.duration) || 1;
      e.big.innerHTML = `${mmss(rem)}<small>resterend</small>`;
      e.pfill.style.width = Math.max(0, Math.min(100, (1 - rem / dur) * 100)).toFixed(1) + '%';
      e.pa.textContent = `${Math.round((1 - rem / dur) * 100)}%`;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const t = h.states[c.timer], v = c.valve ? h.states[c.valve] : null, f = c.flow ? h.states[c.flow] : null;
      const key = [t, v, f].map((o) => (o ? o.state + '|' + o.last_updated : '-')).join('~') + '~' + this._sel;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el;
      const tOk = t && t.state !== 'unavailable' && t.state !== 'unknown';
      const active = tOk && t.state === 'active', paused = tOk && t.state === 'paused';
      const vOk = v && v.state !== 'unavailable' && v.state !== 'unknown';
      const open = vOk ? v.state === 'on' : active;
      const flow = f && !isNaN(parseFloat(f.state)) ? parseFloat(f.state) : null;
      const manual = open && !active && !paused;
      const stuck = active && vOk && !open;
      const mode = !tOk ? 'gone' : (manual || paused || stuck ? 'warn' : (active ? 'run' : 'off'));

      e.card.dataset.mode = mode;
      e.card.dataset.flow = open ? '1' : '0';
      e.card.dataset.timer = active || paused ? '1' : '0';
      e.name.textContent = c.name || (t && t.attributes.friendly_name) || 'Watergeven';
      e.pill.textContent = mode === 'gone' ? 'Offline' : (mode === 'run' ? 'Sproeit' : (mode === 'warn' ? 'Let op' : 'Uit'));

      const sel = this._selected(t);
      e.dus.forEach((b) => b.classList.toggle('sel', +b.dataset.m === sel));
      const running = active || paused;
      e.go.classList.toggle('stop', running || manual);
      e.go.disabled = !tOk;
      const icon = running ? 'mdi:stop' : (manual ? 'mdi:water-off' : 'mdi:play');
      if (e.goIcon.getAttribute('icon') !== icon) { e.goIcon.setAttribute('icon', icon); e.goIcon.icon = icon; }
      e.goTxt.textContent = running ? 'Stop' : (manual ? 'Klep sluiten' : `Start ${sel} min`);

      if (running) {
        const dur = secs(t.attributes.duration);
        e.tl.textContent = 'Voortgang';
        e.tv.textContent = `${Math.round(dur / 60)} min`;
        e.pb.textContent = active && t.attributes.finishes_at ? `klaar om ${hhmm(new Date(t.attributes.finishes_at))}` : 'gepauzeerd';
        e.sub.textContent = paused ? (open ? 'Timer gepauzeerd · klep nog open' : 'Timer gepauzeerd') : (stuck ? 'Timer loopt · klep is dicht' : 'Klep open');
        this._clock();
      } else {
        e.tl.textContent = 'Duur';
        e.tv.textContent = '';
        e.big.textContent = mode === 'gone' ? 'Geen contact' : (manual ? 'Klep open' : 'Uit');
        const last = vOk && v.last_changed ? new Date(v.last_changed) : null;
        e.sub.textContent = mode === 'gone' ? 'Timer niet beschikbaar' : (manual ? 'Zonder timer · sluit niet vanzelf' : (last && !isNaN(last) ? `Laatst: ${when(last)}` : 'Klep dicht'));
      }

      if (e.fv) {
        const lvl = flow == null ? '' : (flow >= c.flow_high ? 'high' : (flow >= c.flow_warn ? 'warn' : ''));
        e.fv.textContent = flow == null ? 'onbekend' : `${flow.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${(f.attributes && f.attributes.unit_of_measurement) || 'L/min'}`;
        e.fv.className = 'val fv' + (lvl ? ' ' + lvl : '');
        e.ffill.style.width = Math.max(0, Math.min(100, ((flow || 0) / c.flow_max) * 100)) + '%';
        e.ffill.style.setProperty('--fc', lvl === 'high' ? 'var(--al)' : (lvl === 'warn' ? 'var(--wn)' : 'var(--wa)'));
      }
    }
  }

  if (!customElements.get('garden-water-card')) {
    customElements.define('garden-water-card', GardenWaterCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'garden-water-card', name: 'Watergeven-tegel', description: 'Timer, waterklep en waterverbruik van de tuinsproeier in een tegel.' });
  }
})();

/* ===== battery-overview-card ===== */
/* Batterijen-tegel: overzicht van alle apparaten op batterijen, gesorteerd op wat het eerst leeg raakt. v1.0.0 */
(() => {
  const OK = '34,160,107', WARN = '245,166,35', BAD = '229,72,77', OFF = '100,116,139';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const NA = ['unknown', 'unavailable', ''];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const ART = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <defs>
    <linearGradient id="bt-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfc"/><stop offset="1" stop-color="#dde1e5"/></linearGradient>
    <clipPath id="bt-clip"><rect x="17" y="35" width="76" height="40" rx="6"/></clipPath>
  </defs>
  <ellipse cx="58" cy="96" rx="44" ry="4.500" fill="#000" opacity=".1"/>
  <rect class="glow" x="8" y="24" width="100" height="62" rx="16"/>
  <rect x="98" y="43" width="9" height="24" rx="3.500" fill="#aeb4bd"/>
  <rect x="11" y="29" width="88" height="52" rx="11" fill="url(#bt-body)" stroke="#c6cbd2" stroke-width="1"/>
  <rect x="17" y="35" width="76" height="40" rx="6" fill="#1d2127"/>
  <g clip-path="url(#bt-clip)"><rect class="fill" x="17" y="35" width="76" height="40"/><path class="shine" d="M17 35h76v13H17z"/></g>
  <g class="bdg"><circle cx="97" cy="30" r="12.500"/><path class="g-ok" d="M91.300 30.300l4 4.100 7.700-8.300"/><text class="g-n" x="97" y="35" text-anchor="middle"></text></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${OK};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,rgba(var(--sc),.18),transparent 62%)}
ha-card[data-tint="1"]::before{opacity:1}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:120/112}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.body{display:flex;flex-direction:column;gap:10px;position:relative}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px -4px;min-height:24px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color)}
.lbl b{font-weight:600;color:rgb(var(--gc));margin-left:5px;letter-spacing:0}
.tg{flex:0 0 auto;height:24px;padding:0 9px 0 11px;border-radius:12px;background:var(--chip);font-size:11.5px;font-weight:600;color:var(--secondary-text-color);display:flex;align-items:center;gap:2px;transition:transform .1s}
.tg:active,.it:active{transform:scale(.97)}
.tg ha-icon{--mdc-icon-size:16px;display:flex;transition:transform .25s}
.tg.on ha-icon{transform:rotate(180deg)}
.its{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.it{--kc:${OFF};display:flex;align-items:center;gap:9px;min-width:0;border-radius:12px;background:var(--chip);padding:7px 10px 7px 7px;min-height:54px;box-sizing:border-box;transition:transform .1s}
.it[data-s="low"]{background:rgba(${BAD},.14)}
.ic{flex:0 0 auto;position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;color:var(--secondary-text-color)}
.ic ha-icon{--mdc-icon-size:18px;display:flex;position:relative}
.it[data-s="low"] .ic{color:rgb(${BAD})}
.rg{position:absolute;inset:0;width:100%;height:100%}
.rb{fill:none;stroke:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);stroke-width:3.200}
.rv{fill:none;stroke:rgb(var(--kc));stroke-width:3.200;stroke-linecap:round;transition:stroke-dasharray .6s}
.it[data-s="na"]{opacity:.55}
.stx{min-width:0;display:flex;flex-direction:column;gap:1px}
.sk{font-size:11.5px;font-weight:600;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sv{font-size:14px;line-height:1.2;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.sv small{font-size:12px;font-weight:500;color:var(--secondary-text-color);margin-left:3px}
.empty{font-size:12.5px;color:var(--secondary-text-color);padding:4px 2px}
/* afbeelding */
.glow{fill:rgb(var(--sc));opacity:0;filter:blur(8px);transition:opacity .6s}
ha-card[data-tint="1"] .glow{opacity:.3}
.fill{fill:rgb(var(--sc));transform-box:fill-box;transform-origin:0 50%;transform:scaleX(var(--lv,1));transition:transform .8s,fill .4s}
ha-card[data-state="low"] .fill{animation:bt-blink 1.4s ease-in-out infinite}
.shine{fill:#fff;opacity:.16}
.bdg circle{fill:rgb(var(--sc));stroke:var(--card-background-color,#fff);stroke-width:2.500;transition:fill .4s}
.g-ok{fill:none;stroke:#fff;stroke-width:2.400;stroke-linecap:round;stroke-linejoin:round}
.g-n{fill:#fff;font:700 14px/1 Roboto,-apple-system,"Segoe UI",sans-serif}
ha-card[data-state="ok"] .g-n,ha-card:not([data-state="ok"]) .g-ok{display:none}
@keyframes bt-blink{0%,100%{opacity:1}50%{opacity:.45}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:19px}.dot{display:none}.pill{padding:5px 8px}.sv{font-size:13px}.it{gap:7px;padding-right:8px}.ic{width:36px;height:36px}.ic ha-icon{--mdc-icon-size:16px}}
@media (prefers-reduced-motion:reduce){.fill{animation:none!important}}
`;

  class BatteryOverviewCard extends HTMLElement {
    static getStubConfig() { return { name: 'Batterijen', entities: [] }; }

    setConfig(config) {
      if (!config || (!config.label && !(Array.isArray(config.entities) && config.entities.length))) throw new Error('Geef een label op (label: ...) of een lijst met batterijsensoren (entities: [...])');
      this._config = { ...config, entities: (config.entities || []).map((x) => (typeof x === 'string' ? { entity: x } : { ...x })) };
      this._low = Number(config.low) || 20;
      this._warn = Number(config.warn) || 40;
      this._built = false;
      this._key = '';
      this._open = config.collapsed !== true;
      this._store = 'battery-card:' + (config.name || '') + ':open';
      try { const v = localStorage.getItem(this._store); if (v != null) this._open = v === '1'; } catch (err) { /* geen opslag */ }
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    getCardSize() { return 6; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    // de lijst in de instellingen, aangevuld met alles wat in Home Assistant het opgegeven label heeft
    _members() {
      const c = this._config, h = this._hass, list = c.entities.slice(), seen = new Set(list.map((x) => x.entity));
      if (c.label && h.entities) Object.keys(h.entities).forEach((id) => { const r = h.entities[id]; if (!seen.has(id) && id.startsWith('sensor.') && r && Array.isArray(r.labels) && r.labels.includes(c.label)) { seen.add(id); list.push({ entity: id }); } });
      return list;
    }

    _build() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-tint="0" data-state="ok">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
    </div>
  </div>
  <div class="body"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), body: $('.body'), n: $('.g-n') };
      this._el.body.addEventListener('click', (ev) => {
        const t = ev.target.closest('.tg');
        if (t) { this._open = !this._open; try { localStorage.setItem(this._store, this._open ? '1' : '0'); } catch (err) { /* geen opslag */ } this._key = ''; this._update(); return; }
        const b = ev.target.closest('.it');
        if (b) this._info(b.dataset.e);
      });
      this._built = true;
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const members = this._members();
      const key = members.map((m) => m.entity + '=' + (h.states[m.entity] ? h.states[m.entity].state : '-')).join('|') + '|' + this._open;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el, low = this._low, warn = this._warn;
      const items = members.map((m) => {
        const o = h.states[m.entity], good = !!o && !NA.includes(String(o.state)) && isFinite(parseFloat(o.state));
        const lvl = good ? clamp(parseFloat(o.state), 0, 100) : null;
        const name = m.name || String((o && o.attributes.friendly_name) || m.entity).replace(/\s*(batterij|battery level|battery)\s*$/i, '');
        return { id: m.entity, name, type: m.type || '', icon: m.icon || 'mdi:battery', lvl, s: lvl == null ? 'na' : lvl < low ? 'low' : lvl < warn ? 'warn' : 'ok' };
      }).sort((a, b) => (a.lvl == null ? 101 : a.lvl) - (b.lvl == null ? 101 : b.lvl) || a.name.localeCompare(b.name, 'nl'));
      const by = (s) => items.filter((i) => i.s === s), lows = by('low'), warns = by('warn'), oks = by('ok'), nas = by('na');
      const known = items.filter((i) => i.lvl != null), min = known[0];
      const state = lows.length ? 'low' : warns.length ? 'warn' : 'ok', sc = state === 'low' ? BAD : state === 'warn' ? WARN : OK;
      e.card.style.setProperty('--sc', sc);
      e.card.style.setProperty('--lv', String(min ? Math.max(0.06, min.lvl / 100) : 1));
      e.card.dataset.state = state;
      e.card.dataset.tint = state === 'ok' ? '0' : '1';
      e.n.textContent = String(lows.length || warns.length);
      e.name.textContent = c.name || 'Batterijen';
      e.pill.textContent = lows.length ? `${lows.length} bijna leeg` : warns.length ? `${warns.length} binnenkort` : 'In orde';
      e.big.textContent = !items.length ? 'Geen apparaten' : lows.length === 1 ? `${lows[0].name} bijna leeg` : lows.length ? `${lows.length} batterijen bijna leeg` : warns.length === 1 ? `${warns[0].name} raakt leeg` : warns.length ? `${warns.length} batterijen raken leeg` : 'Alle batterijen in orde';
      e.sub.textContent = !items.length ? '' : `${items.length} apparaten${nas.length ? ` · ${nas.length} niet bereikbaar` : min ? ` · laagste ${Math.round(min.lvl)}%` : ''}`;
      const cell = (i) => `<button class="it" type="button" data-e="${esc(i.id)}" data-s="${i.s}" style="--kc:${i.s === 'low' ? BAD : i.s === 'warn' ? WARN : i.s === 'ok' ? OK : OFF}"><span class="ic"><svg class="rg" viewBox="0 0 40 40"><circle class="rb" cx="20" cy="20" r="17.500"/>${i.lvl == null ? '' : `<circle class="rv" cx="20" cy="20" r="17.500" pathLength="100" stroke-dasharray="${Math.max(2, Math.round(i.lvl))} 100" transform="rotate(-90 20 20)"/>`}</svg><ha-icon icon="${esc(i.lvl == null ? 'mdi:battery-unknown' : i.icon)}"></ha-icon></span><span class="stx"><span class="sk">${esc(i.name)}</span><span class="sv">${i.lvl == null ? 'Niet bereikbaar' : `${Math.round(i.lvl)}%`}${i.type && i.lvl != null ? `<small>${esc(i.type)}</small>` : ''}</span></span></button>`;
      const group = (title, list, col, fold) => (!list.length ? '' : `<div class="lblrow"><span class="lbl" style="--gc:${col}">${title}<b>${list.length}</b></span>${fold ? `<button class="tg${this._open ? ' on' : ''}" type="button"><span>${this._open ? 'Verberg' : 'Toon'}</span><ha-icon icon="mdi:chevron-down"></ha-icon></button>` : ''}</div>${fold && !this._open ? '' : `<div class="its">${list.map(cell).join('')}</div>`}`);
      e.body.innerHTML = (group(`Bijna leeg · onder ${low}%`, lows, BAD) + group(`Binnenkort · onder ${warn}%`, warns, WARN) + group('Niet bereikbaar', nas, OFF) + group('In orde', oks, OK, true)) || '<div class="empty">Er zijn nog geen batterijsensoren gekoppeld.</div>';
    }
  }

  if (!customElements.get('battery-overview-card')) {
    customElements.define('battery-overview-card', BatteryOverviewCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'battery-overview-card', name: 'Batterijen-tegel', description: 'Overzicht van alle apparaten op batterijen, laagste eerst.' });
  }
})();

/* ===== ha-beheer-card ===== */
/* Beheer HA-tegel: op welke Proxmox-node HA draait, de nodes met CPU/RAM/temperatuur, replicatie, back-up en updates. v1.6.0 */
(() => {
  const OK = '34,160,107', WARN = '245,166,35', OFF = '107,111,119';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const MO = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const hm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const when = (d) => {
    if (!d || isNaN(d)) return '–';
    const n = new Date(), y = new Date(n); y.setDate(n.getDate() - 1);
    if (d.toDateString() === n.toDateString()) return `vandaag ${hm(d)}`;
    if (d.toDateString() === y.toDateString()) return `gisteren ${hm(d)}`;
    return `${d.getDate()} ${MO[d.getMonth()]} ${hm(d)}`;
  };
  const ago = (sec) => {
    if (sec == null || isNaN(sec)) return '–';
    const m = Math.max(0, Math.round(sec / 60));
    return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} uur` : `${Math.round(m / 1440)} d`;
  };
  const pct = (v) => (v == null || isNaN(v) ? null : Math.max(0, Math.min(100, Math.round(v))));

  const art = (nodes, active, online) => {
    const rows = nodes.slice(0, 3).map((n, i) => {
      const y = 10 + i * 29, on = online(n.id), act = n.id === active;
      const led = act ? (i === 0 ? `rgb(${OK})` : `rgb(${WARN})`) : on ? '#64748b' : '#3a3c41';
      const glow = act ? `<circle cx="79" cy="${y + 12}" r="7" fill="${led}" opacity=".25"/>` : '';
      return `<rect class="box${on ? '' : ' off'}" x="10" y="${y}" width="80" height="24" rx="5"/>
<rect class="vent${on ? '' : ' off'}" x="16" y="${y + 6}" width="34" height="3" rx="1.5"/>
${glow}<circle cx="79" cy="${y + 12}" r="3.5" fill="${led}"/>
<text class="lbl${on ? '' : ' off'}" x="56" y="${y + 15}">${esc(n.id)}</text>`;
    }).join('');
    return `<svg viewBox="0 0 100 104" role="img" aria-label="Proxmox-nodes">${rows}<rect class="base" x="4" y="96" width="92" height="4" rx="2"/></svg>`;
  };

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;--sc:${OK};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-st="warn"]{--sc:${WARN}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(120deg,rgba(var(--sc),.16),transparent 62%);transition:background .6s}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;aspect-ratio:100/104;align-self:center;cursor:pointer}
.art svg{display:block;width:100%;height:100%}
.box{fill:color-mix(in srgb,var(--card-background-color) 82%,var(--primary-text-color));stroke:color-mix(in srgb,var(--secondary-text-color) 45%,transparent);stroke-width:1}
.box.off{opacity:.45}
.vent{fill:color-mix(in srgb,var(--secondary-text-color) 45%,transparent)}.vent.off{opacity:.45}
.lbl{font:600 8px Roboto,sans-serif;fill:var(--secondary-text-color)}.lbl.off{opacity:.5}
.base{fill:color-mix(in srgb,var(--secondary-text-color) 45%,transparent)}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;cursor:pointer}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color)}
.big span{font-size:15px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:6px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nodes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;position:relative}
.nd{border-radius:14px;padding:9px;background:var(--chip);display:flex;flex-direction:column;gap:5px;min-width:0;cursor:pointer}
.nd.off{opacity:.55}
.nh{display:flex;align-items:center;gap:6px;min-width:0}
.nh b{font-size:12.5px;font-weight:600;color:var(--primary-text-color)}
.nh i{font-style:normal;font-size:11px;color:var(--secondary-text-color);margin-left:auto;white-space:nowrap}
.led{width:7px;height:7px;border-radius:50%;background:#64748b;flex:0 0 auto}
.led.on{background:rgb(${OK})}.led.act{background:rgb(var(--sc));box-shadow:0 0 0 3px rgba(var(--sc),.25)}.led.dead{background:rgb(${OFF})}
.kv{display:flex;justify-content:space-between;font-size:11.5px;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.kv span:first-child{color:var(--secondary-text-color)}
.bar{height:4px;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden}
.bar div{height:100%;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 70%,transparent);transition:width .6s}
.nd.act .bar div{background:rgb(var(--sc))}
.ofl{font-size:11.5px;color:var(--secondary-text-color)}
.tb{position:relative;overflow:visible}
.nd .tb div{background:rgb(var(--tc))!important}
.tb i{position:absolute;top:-2px;width:1px;height:8px}
.tb .t1{background:rgba(245,166,35,.8)}.tb .t2{background:rgba(239,83,80,.9)}
.kv .tv{color:rgb(var(--tc))}
.sec{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 0 -4px 2px;position:relative}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:relative}
.st{background:var(--chip);border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:2px;min-width:0;cursor:pointer}
.st span:first-child{font-size:11.5px;color:var(--secondary-text-color)}
.st span:last-child{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st .w{color:rgb(${WARN})!important}
.grid>.st:last-child:nth-child(odd){grid-column:1/-1}
.gl{display:flex;flex-direction:column;gap:6px;position:relative}.gl[hidden]{display:none}
.gr{display:flex;align-items:flex-start;gap:10px;background:var(--chip);border-radius:12px;padding:9px 11px;min-width:0;cursor:pointer}
.gr>b{flex:0 0 38px;font-size:12.5px;font-weight:600;line-height:18px;color:var(--primary-text-color)}
.gc{display:flex;flex-wrap:wrap;gap:2px 12px;min-width:0;flex:1 1 auto}
.gv{display:flex;align-items:center;gap:6px;font-size:12.5px;line-height:18px;color:var(--primary-text-color);white-space:nowrap;min-width:0;max-width:100%}
.gv u{text-decoration:none;overflow:hidden;text-overflow:ellipsis}
.gv i{font-style:normal;font-size:11px;color:var(--secondary-text-color)}
.gv.stop{opacity:.55}
.gn{font-size:12px;line-height:18px;color:var(--secondary-text-color)}
.gr:active{transform:scale(.98)}
.note{background:rgba(${WARN},.12);border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.45;color:var(--primary-text-color);position:relative}
.btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:relative}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;background:none;padding:0}
.cb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);transition:transform .1s}
.cb ha-icon{--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color)}
.cb:active,.nd:active,.st:active{transform:scale(.96)}
.ver{font-size:11.5px;color:var(--secondary-text-color);margin:-4px 0 0 2px;position:relative}
.cb.ud,.cb.px{width:100%;position:relative}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:27px}.nd{padding:8px}}
`;

  class HaBeheerCard extends HTMLElement {
    static getStubConfig() {
      return { node_entity: 'sensor.ha_draait_op_node', nodes_entity: 'sensor.proxmox_nodes_online', nodes: [{ id: 'pve3', model: 'NUC12' }, { id: 'pve1', model: 'NUC6' }, { id: 'pve2', model: 'NUC6' }] };
    }

    setConfig(config) {
      if (!config || !Array.isArray(config.nodes) || !config.nodes.length) throw new Error('Geef de nodes op (nodes: [...])');
      this._config = {
        name: 'Beheer HA',
        node_entity: 'sensor.ha_draait_op_node',
        nodes_entity: 'sensor.proxmox_nodes_online',
        replication_entity: 'sensor.ha_replicatie',
        backup_entity: 'sensor.backup_last_successful_automatic_backup',
        temp_warn: 70,
        temp_alarm: 85,
        cpu_entity: 'sensor.system_monitor_processor_use',
        mem_entity: 'sensor.system_monitor_memory_use',
        disk_use_entity: 'sensor.system_monitor_disk_use_config',
        disk_free_entity: 'sensor.system_monitor_disk_free_config',
        disk_warn: 85,
        coord_link_entity: 'binary_sensor.slzb_mr3u_ethernet',
        zigbee_entity: 'sensor.slzb_mr3u_zigbee_type',
        thread_entity: 'sensor.slzb_mr3u_zigbee_type_2',
        coord_temp_entity: 'sensor.slzb_mr3u_core_chip_temp',
        guests_entity: 'sensor.proxmox_gasten',
        ...config,
      };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(h) { this._hass = h; this._update(); }
    getCardSize() { return 7; }
    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }
    _nav(path) { history.pushState(null, '', path); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-st="ok">
  <div class="top"><div class="art"></div><div class="info">
    <div class="head"><div class="name">${esc(c.name)}</div><div class="pill"><span class="dot"></span><span class="pt"></span></div></div>
    <div class="main"><div class="big"></div><div class="sub"></div></div></div></div>
  <div class="nodes">${c.nodes.slice(0, 3).map((n, i) => `<div class="nd" data-i="${i}"></div>`).join('')}</div>
  <div class="note" hidden></div>
  <div class="sec">Status HA</div>
  <div class="grid">
    <div class="st" data-e="mem_entity"><span>HA-VM</span><span class="vm"></span></div>
    <div class="st" data-e="disk_use_entity"><span>HA-opslag</span><span class="dk"></span></div>
    <div class="st" data-e="replication_entity"><span>Replicatie</span><span class="rep"></span></div>
    <div class="st" data-e="backup_entity"><span>Laatste back-up</span><span class="bk"></span></div>
    <div class="st upd"><span>Updates</span><span class="up"></span></div>
    <div class="st" data-e="coord_link_entity"><span class="zl">Zigbee / Thread</span><span class="zt"></span></div>
  </div>
  <div class="ver"></div>
  <button class="cb ud" type="button"><ha-icon icon="mdi:update"></ha-icon>Updates</button>
  <div class="sec gsec" hidden>VM's en containers</div>
  <div class="gl" hidden></div>
  <button class="cb px" type="button"><ha-icon icon="mdi:open-in-new"></ha-icon>Proxmox</button>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), art: $('.art'), pt: $('.pt'), big: $('.big'), sub: $('.sub'), nds: [...this.shadowRoot.querySelectorAll('.nd')], note: $('.note'), rep: $('.rep'), vm: $('.vm'), dk: $('.dk'), zt: $('.zt'), zl: $('.zl'), gsec: $('.gsec'), gl: $('.gl'), bk: $('.bk'), up: $('.up'), ver: $('.ver') };
      $('.art').addEventListener('click', () => this._info(c.node_entity));
      $('.info').addEventListener('click', () => this._info(c.node_entity));
      this._el.nds.forEach((el) => el.addEventListener('click', () => { const n = c.nodes[+el.dataset.i]; this._info(n.temp || c.nodes_entity); }));
      this.shadowRoot.querySelectorAll('.st[data-e]').forEach((el) => el.addEventListener('click', () => this._info(c[el.dataset.e])));
      $('.upd').addEventListener('click', () => this._nav('/config/updates'));
      $('.gl').addEventListener('click', () => this._info(c.guests_entity));
      $('.ud').addEventListener('click', () => this._nav('/config/updates'));
      $('.px').addEventListener('click', () => {
        const act = this._active(), n = c.nodes.find((x) => x.id === act) || c.nodes.find((x) => x.ip);
        const ip = n && n.ip ? n.ip : (c.nodes.find((x) => x.ip) || {}).ip;
        if (ip) window.open(`https://${ip}:8006`, '_blank', 'noopener');
      });
      this._built = true;
    }

    _active() { const o = this._hass.states[this._config.node_entity]; return o && !['unknown', 'unavailable', 'onbekend'].includes(o.state) ? o.state : null; }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ups = Object.keys(h.states).filter((id) => id.startsWith('update.') && h.states[id].state === 'on');
      const ids = [c.node_entity, c.nodes_entity, c.replication_entity, c.backup_entity, c.cpu_entity, c.mem_entity, c.disk_use_entity, c.disk_free_entity, c.coord_link_entity, c.zigbee_entity, c.thread_entity, c.coord_temp_entity, c.guests_entity, ...c.nodes.flatMap((n) => [n.temp, n.cpu, n.mem])].filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state + '@' + o.last_updated : '-'; }).join('|') + '|' + ups.length;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      this._paint(ups);
    }

    _paint(ups) {
      const h = this._hass, c = this._config, e = this._el;
      const nodesObj = h.states[c.nodes_entity];
      const data = nodesObj && Array.isArray(nodesObj.attributes.data) ? nodesObj.attributes.data : [];
      const byId = (id) => data.find((d) => d.node === id);
      const sv = (id) => (id && h.states[id] && !isNaN(parseFloat(h.states[id].state)) ? parseFloat(h.states[id].state) : null);
      const online = (id) => {
        const d = byId(id);
        if (data.length) return !!(d && d.status === 'online');
        const n = c.nodes.find((x) => x.id === id);
        return n && n.cpu ? sv(n.cpu) != null : true;
      };
      const act = this._active(), primary = c.nodes[0].id;
      const nOnline = c.nodes.filter((n) => online(n.id)).length;

      const repObj = h.states[c.replication_entity];
      const jobs = repObj && Array.isArray(repObj.attributes.data) ? repObj.attributes.data : [];
      const repFail = jobs.some((j) => j.fail_count > 0 || j.error);

      const failover = act && act !== primary;
      const warn = failover || nOnline < c.nodes.length || repFail || !act;
      e.card.dataset.st = warn ? 'warn' : 'ok';
      e.pt.textContent = !act ? 'Onbekend' : failover ? 'Failover' : nOnline < c.nodes.length ? 'Node offline' : repFail ? 'Replicatie' : 'Alles in orde';
      e.art.innerHTML = art(c.nodes, act, online);
      const an = c.nodes.find((n) => n.id === act);
      e.big.innerHTML = act ? `${esc(act)}${an && an.model ? `<span>${esc(an.model)}</span>` : ''}` : '–';
      const vm = h.states[c.node_entity];
      const up = vm && vm.attributes.uptime != null ? new Date(Date.now() - vm.attributes.uptime * 1000) : null;
      const off = c.nodes.filter((n) => !online(n.id)).map((n) => n.id);
      e.sub.textContent = `${up ? 'Sinds ' + when(up) : 'HA draait hier'} · ${off.length ? off.join(', ') + ' offline' : `${nOnline}/${c.nodes.length} online`}`;

      c.nodes.slice(0, 3).forEach((n, i) => {
        const el = e.nds[i], d = byId(n.id), on = online(n.id), isAct = n.id === act;
        const job = jobs.find((j) => j.target === n.id);
        const tag = isAct ? 'HA' : job && job.last_sync ? ago(Date.now() / 1000 - job.last_sync) : n.tag || '';
        el.className = 'nd' + (isAct ? ' act' : '') + (on ? '' : ' off');
        if (!on) { el.innerHTML = `<div class="nh"><span class="led dead"></span><b>${esc(n.id)}</b></div><div class="ofl">Offline</div>`; return; }
        const cpu = n.cpu ? pct(sv(n.cpu)) : d && d.maxcpu ? pct(d.cpu * 100) : null;
        const ram = n.mem ? pct(sv(n.mem)) : d && d.maxmem ? pct((d.mem / d.maxmem) * 100) : null;
        const to = n.temp && h.states[n.temp] ? parseFloat(h.states[n.temp].state) : NaN;
        const tc = isNaN(to) ? '160,164,171' : to >= c.temp_alarm ? '239,83,80' : to >= c.temp_warn ? '245,166,35' : '61,220,151';
        el.innerHTML = `<div class="nh"><span class="led ${isAct ? 'act' : 'on'}"></span><b>${esc(n.id)}</b><i>${esc(tag)}</i></div>
<div class="kv"><span>CPU</span><span>${cpu == null ? '–' : cpu + '%'}</span></div><div class="bar"><div style="width:${cpu || 0}%"></div></div>
<div class="kv"><span>RAM</span><span>${ram == null ? '–' : ram + '%'}</span></div><div class="bar"><div style="width:${ram || 0}%"></div></div>
${n.temp ? `<div class="kv" style="--tc:${tc}"><span>Temp</span><span class="tv">${isNaN(to) ? '–' : Math.round(to) + ' °C'}</span></div><div class="bar tb" style="--tc:${tc}"><div style="width:${isNaN(to) ? 0 : pct(to)}%"></div><i class="t1" style="left:${c.temp_warn}%"></i><i class="t2" style="left:${c.temp_alarm}%"></i></div>` : ''}`;
      });

      const gObj = c.guests_entity ? h.states[c.guests_entity] : null;
      const guests = gObj && Array.isArray(gObj.attributes.data) ? gObj.attributes.data.filter((g) => !g.template && (g.type === 'qemu' || g.type === 'lxc')) : null;
      e.gsec.hidden = e.gl.hidden = !guests;
      if (guests) {
        const order = [...c.nodes.map((n) => n.id), ...guests.map((g) => g.node).filter((x) => x && !c.nodes.some((n) => n.id === x))].filter((x, i, a) => a.indexOf(x) === i);
        e.gl.innerHTML = order.map((nid) => {
          const list = guests.filter((g) => g.node === nid).sort((a, b) => a.vmid - b.vmid);
          const chips = list.length ? list.map((g) => { const run = g.status === 'running'; return `<span class="gv${run ? '' : ' stop'}"><span class="led${run ? ' on' : ''}"></span><u>${esc(g.name || 'vm ' + g.vmid)}</u><i>${esc(g.vmid)} · ${g.type === 'lxc' ? 'CT' : 'VM'}${run ? '' : ' · uit'}</i></span>`; }).join('') : '<span class="gn">Geen</span>';
          return `<div class="gr"><b>${esc(nid)}</b><div class="gc">${chips}</div></div>`;
        }).join('');
      }

      if (failover) {
        e.note.hidden = false;
        e.note.innerHTML = `HA draait op <b>${esc(act)}</b> in plaats van <b>${esc(primary)}</b>. Komt ${esc(primary)} terug, dan verhuist HA vanzelf terug.`;
      } else e.note.hidden = true;

      const now = Date.now() / 1000;
      e.rep.textContent = jobs.length ? jobs.map((j) => `${j.target} ${j.fail_count > 0 || j.error ? 'fout' : ago(now - j.last_sync)}`).join(' · ') : '–';
      e.rep.className = repFail ? 'rep w' : 'rep';
      const cpuS = h.states[c.cpu_entity], memS = h.states[c.mem_entity];
      const memGb = memS ? parseFloat(memS.state) / (String(memS.attributes.unit_of_measurement || '').toLowerCase().startsWith('g') ? 1 : 1024) : NaN;
      const maxGb = vm && vm.attributes.maxmem ? vm.attributes.maxmem / 1073741824 : c.vm_ram_gb || null;
      e.vm.textContent = `CPU ${cpuS ? Math.round(parseFloat(cpuS.state)) + '%' : '–'} · RAM ${isNaN(memGb) ? '–' : memGb.toFixed(1).replace('.', ',')}${maxGb ? ' / ' + Math.round(maxGb) : ''} GB`;
      const gib = (st) => { if (!st || isNaN(parseFloat(st.state))) return NaN; const u = String(st.attributes.unit_of_measurement || '').toLowerCase(); const v = parseFloat(st.state); return u.startsWith('m') ? v / 1024 : u.startsWith('t') ? v * 1024 : v; };
      const dUse = gib(h.states[c.disk_use_entity]), dFree = gib(h.states[c.disk_free_entity]);
      const dTot = dUse + dFree, dPct = dTot > 0 ? (dUse / dTot) * 100 : NaN;
      const f1 = (x) => x.toFixed(1).replace('.', ',');
      e.dk.textContent = isNaN(dUse) ? '–' : `${f1(dUse)}${isNaN(dFree) ? '' : ' / ' + Math.round(dTot)} GB${isNaN(dPct) ? '' : ' (' + Math.round(dPct) + '%)'}`;
      e.dk.className = !isNaN(dPct) && dPct >= c.disk_warn ? 'dk w' : 'dk';
      const okS = (id) => { const st = h.states[id]; return !!st && !['unavailable', 'unknown'].includes(st.state); };
      const link = h.states[c.coord_link_entity];
      const linkOk = !!link && link.state === 'on';
      const zOk = linkOk && okS(c.zigbee_entity), tOk = linkOk && okS(c.thread_entity);
      const ct = h.states[c.coord_temp_entity] ? parseFloat(h.states[c.coord_temp_entity].state) : NaN;
      e.zt.textContent = !link ? '–' : !linkOk ? 'Coördinator offline' : `Zigbee ${zOk ? '✓' : '✗'} · Thread ${tOk ? '✓' : '✗'}`;
      e.zl.textContent = 'Zigbee / Thread' + (linkOk && !isNaN(ct) ? ' · ' + Math.round(ct) + ' °C' : '');
      e.zt.className = link && (!linkOk || !zOk || !tOk) ? 'zt w' : 'zt';
      const bk = h.states[c.backup_entity];
      const bd = bk ? new Date(bk.state) : null;
      e.bk.textContent = bd && !isNaN(bd) ? when(bd).replace(/^./, (x) => x.toUpperCase()) : '–';
      e.bk.className = bd && !isNaN(bd) && Date.now() - bd > 2 * 86400000 ? 'bk w' : 'bk';
      e.up.textContent = ups.length ? `${ups.length} beschikbaar` : 'Alles bijgewerkt';
      e.up.className = ups.length ? 'up w' : 'up';
      const core = h.states['update.home_assistant_core_update'], os = h.states['update.home_assistant_operating_system_update'];
      e.ver.textContent = [core && core.attributes.installed_version ? 'Core ' + core.attributes.installed_version : '', os && os.attributes.installed_version ? 'OS ' + os.attributes.installed_version : ''].filter(Boolean).join(' · ');
    }
  }

  if (!customElements.get('ha-beheer-card')) {
    customElements.define('ha-beheer-card', HaBeheerCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'ha-beheer-card', name: 'Beheer HA-tegel', description: 'Op welke Proxmox-node HA draait, met nodes, replicatie, back-up en updates.' });
  }
})();

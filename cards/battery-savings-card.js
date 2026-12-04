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

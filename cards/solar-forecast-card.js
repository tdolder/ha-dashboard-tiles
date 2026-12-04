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

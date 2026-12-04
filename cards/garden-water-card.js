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

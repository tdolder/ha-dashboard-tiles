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

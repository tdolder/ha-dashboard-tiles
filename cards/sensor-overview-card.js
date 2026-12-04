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

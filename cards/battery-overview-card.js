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

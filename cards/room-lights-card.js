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

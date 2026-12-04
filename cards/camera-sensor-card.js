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

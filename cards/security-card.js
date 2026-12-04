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

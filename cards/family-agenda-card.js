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

/* Rolluik-tegel: raam met rolluik op de echte stand, bediening, favoriete stand en stille modus. v1.0.0 */
(() => {
  const DAY = '245,166,35', SHUT = '100,116,139', MOVE = '99,125,255';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const WD = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'], MO = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  const lines = () => { let d = ''; for (let y = 22.2; y < 86; y += 5.2) d += `M15 ${y.toFixed(1)}H85`; return d; };
  const win = (i) => `
<svg viewBox="0 0 100 104" aria-hidden="true">
  <defs>
    <linearGradient id="sh-day-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#dff0ff"/></linearGradient>
    <linearGradient id="sh-dusk-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c83d8"/><stop offset="1" stop-color="#ffc08a"/></linearGradient>
    <linearGradient id="sh-night-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2146"/><stop offset="1" stop-color="#39407a"/></linearGradient>
    <clipPath id="sh-clip-${i}"><rect x="15" y="17" width="70" height="73"/></clipPath>
  </defs>
  <rect class="frm" x="10" y="17" width="80" height="78" rx="3"/>
  <rect class="glass" x="15" y="22" width="70" height="68" rx="1.500" fill="url(#sh-day-${i})"/>
  <g class="sk-day"><circle cx="69" cy="37" r="7" fill="#ffd34d"/><path d="M24 70h20a6 6 0 0 0 0-12a8 8 0 0 0-15-2a7 7 0 0 0-5 14z" fill="#fff" opacity=".85"/></g>
  <g class="sk-night"><path d="M66 30a8 8 0 1 0 8 11a6.500 6.500 0 0 1-8-11z" fill="#f1f3fb"/><circle cx="30" cy="34" r="1" fill="#fff"/><circle cx="42" cy="52" r=".9" fill="#fff"/><circle cx="26" cy="64" r=".8" fill="#fff"/><circle cx="74" cy="66" r=".9" fill="#fff"/></g>
  <path class="mul" d="M50 22V90"/>
  <g clip-path="url(#sh-clip-${i})"><g class="cur"><rect class="slat" x="15" y="17" width="70" height="73"/><path class="sline" d="${lines()}"/><rect class="sbar" x="15" y="86" width="70" height="4"/></g></g>
  <rect class="rail" x="12" y="17" width="3" height="78"/><rect class="rail" x="85" y="17" width="3" height="78"/>
  <rect class="cas" x="6" y="4" width="88" height="14" rx="3"/>
  <rect class="sill" x="5" y="95" width="90" height="5" rx="2"/>
  <g class="arr"><circle cx="50" cy="56" r="11"/><path class="au" d="M50 61v-10M45.500 55.500l4.500-4.500 4.500 4.500"/><path class="ad" d="M50 51v10M45.500 56.500l4.500 4.500 4.500-4.500"/></g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --sc:${DAY};--day:${DAY};--mv:${MOVE};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent);--slat:#cfd5dc;--slat2:#aab3bd}
ha-card[data-st="closed"]{--sc:${SHUT}}
ha-card[data-st="moving"]{--sc:${MOVE}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(120deg,rgba(var(--sc),.16),transparent 62%);transition:background .6s}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;align-self:center;aspect-ratio:100/104}
.art svg,.wb svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0;position:relative}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-st="moving"] .dot{animation:sh-blink 1s ease-in-out infinite}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.big span{font-size:15px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:5px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;text-align:left;background:none;padding:0}
.wins{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:6px;position:relative}
.wb{border-radius:14px;background:var(--chip);padding:8px 8px 7px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;transition:transform .1s,background .25s,box-shadow .25s}
.wb .ws{width:100%;max-width:var(--mw,104px);aspect-ratio:100/104}
.wb.sel{background:rgba(var(--mv),.14);box-shadow:inset 0 0 0 2px rgba(var(--mv),.75)}
.wn{font-size:11.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.wp{font-size:11px;color:var(--secondary-text-color);white-space:nowrap}
.lblrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 -4px 2px;min-height:24px;position:relative}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.all{flex:0 0 auto;height:24px;padding:0 11px;border-radius:12px;background:var(--chip);font-size:11.5px;font-weight:600;color:var(--secondary-text-color);transition:background .25s,color .25s}
.all.on{background:rgb(var(--mv));color:#fff}
.ctl{display:grid;grid-template-columns:repeat(var(--b,4),minmax(0,1fr));gap:6px;position:relative}
.cb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);min-width:0;transition:transform .1s,background .2s}
.cb ha-icon{--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color)}
.cb.my ha-icon{color:rgb(var(--day))}
.cb:active,.wb:active,.qt:active,.all:active{transform:scale(.96)}
.cb.fl{background:rgba(var(--mv),.22)}
.sr{display:flex;gap:6px;position:relative}
.sl{position:relative;flex:1 1 0;min-width:0;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 12px 0 9px;cursor:ew-resize;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.fill{position:absolute;left:0;top:0;bottom:0;background:rgba(var(--day),.3);border-right:2.5px solid rgb(var(--day));transition:width .5s}
.sl.drag .fill{transition:none}
.sl ha-icon{--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color);position:relative}
.slk{position:relative;flex:1 1 auto;min-width:0;font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap}
.slv{position:relative;font-size:12.5px;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.qt{flex:0 0 auto;height:44px;padding:0 12px 0 9px;border-radius:12px;background:var(--chip);display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--secondary-text-color);transition:transform .1s,background .25s,color .25s}
.qt ha-icon{--mdc-icon-size:19px;display:flex}
.qt.on{background:rgba(var(--mv),.2);color:rgb(var(--mv))}
/* raam */
.frm{fill:color-mix(in srgb,var(--card-background-color) 82%,var(--primary-text-color));stroke:color-mix(in srgb,var(--secondary-text-color) 55%,transparent);stroke-width:1}
.mul{stroke:color-mix(in srgb,var(--card-background-color) 82%,var(--primary-text-color));stroke-width:3}
.sk-night{display:none}
svg[data-sky="night"] .sk-night{display:block}
svg[data-sky="night"] .sk-day,svg[data-sky="dusk"] .sk-day circle{display:none}
.cur{transform:translateY(calc((var(--c,0) - 1) * 73px));transition:transform .9s cubic-bezier(.4,0,.2,1)}
.nodelay .cur{transition:none}
.slat{fill:var(--slat)}
.sline{stroke:var(--slat2);stroke-width:1.1;fill:none}
.sbar{fill:var(--slat2)}
.rail{fill:color-mix(in srgb,var(--secondary-text-color) 75%,transparent)}
.cas{fill:var(--slat2);stroke:color-mix(in srgb,var(--secondary-text-color) 60%,transparent);stroke-width:.8}
.sill{fill:color-mix(in srgb,var(--secondary-text-color) 60%,transparent)}
.arr{display:none}
.arr circle{fill:rgb(var(--mv))}
.arr path{stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;fill:none;display:none}
svg[data-mv="up"] .arr,svg[data-mv="down"] .arr{display:block;animation:sh-bob 1s ease-in-out infinite}
svg[data-mv="up"] .au,svg[data-mv="down"] .ad{display:block}
@keyframes sh-blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes sh-bob{0%,100%{transform:translateY(-2px)}50%{transform:translateY(2px)}}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:27px}.dot{display:none}.pill{padding:5px 8px}.cb{font-size:12px;gap:4px}}
@media (prefers-reduced-motion:reduce){.cur{transition:none}.arr,.dot{animation:none!important}}
`;

  class ShutterCard extends HTMLElement {
    static getStubConfig() { return { name: 'Rolluik', covers: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.covers) || !config.covers.length) throw new Error('Geef minimaal een rolluik op (covers: [...])');
      this._config = { quiet: true, ...config };
      this._built = false;
      this._key = '';
      this._sel = 0;
      this._all = false;
      this._qkey = 'shutter-card-quiet:' + (config.name || config.covers[0].entity);
      let q = null;
      try { q = localStorage.getItem(this._qkey); } catch (e) { /* geen opslag */ }
      this._quiet = q == null ? !!this._config.quiet : q === '1';
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    getCardSize() { return this._config.covers.length > 1 ? 6 : 5; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) { return this._hass.callService(domain, service, data); }

    _info(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }

    _targets() { const c = this._config; return c.covers.length === 1 ? [c.covers[0]] : this._all ? c.covers : [c.covers[this._sel]]; }

    _ent(cv) { return this._quiet && cv.quiet_entity ? cv.quiet_entity : cv.entity; }

    _pos(cv) {
      const o = this._hass.states[cv.entity] || this._hass.states[cv.quiet_entity];
      if (!o) return null;
      const p = o.attributes.current_position;
      return p == null ? (o.state === 'closed' ? 0 : o.state === 'open' ? 100 : null) : Math.round(p);
    }

    _moving(cv) {
      const s = [cv.entity, cv.quiet_entity].map((id) => (id && this._hass.states[id] ? this._hass.states[id].state : ''));
      return s.includes('opening') ? 'up' : s.includes('closing') ? 'down' : '';
    }

    _cmd(kind) {
      const t = this._targets();
      if (kind === 'my') t.forEach((cv) => { if (cv.my) this._svc('button', 'press', { entity_id: cv.my }); });
      else this._svc('cover', kind === 'open' ? 'open_cover' : kind === 'close' ? 'close_cover' : 'stop_cover', { entity_id: t.map((cv) => this._ent(cv)) });
    }

    _build() {
      const c = this._config, multi = c.covers.length > 1;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const hasMy = c.covers.some((cv) => cv.my), hasQuiet = c.covers.some((cv) => cv.quiet_entity);
      const top = multi
        ? `<div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
  <div class="wins" style="--n:${Math.min(4, c.covers.length)};--mw:${c.covers.length === 2 ? 116 : 104}px">${c.covers.map((cv, i) => `<button class="wb" type="button" data-i="${i}"><span class="ws">${win(i)}</span><span class="wn">${esc(cv.short || cv.name || '')}</span><span class="wp"></span></button>`).join('')}</div>
  <div class="lblrow"><span class="lbl cl"></span><button class="all" type="button">${c.covers.length === 2 ? 'Beide' : 'Alle'}</button></div>`
        : `<div class="top"><div class="art">${win(0)}</div><div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div></div></div>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-st="open">
  ${top}
  <div class="ctl" style="--b:${hasMy ? 4 : 3}">
    <button class="cb" type="button" data-k="open"><ha-icon icon="mdi:arrow-up"></ha-icon>Open</button>
    <button class="cb" type="button" data-k="stop"><ha-icon icon="mdi:stop"></ha-icon>Stop</button>
    <button class="cb" type="button" data-k="close"><ha-icon icon="mdi:arrow-down"></ha-icon>Dicht</button>
    ${hasMy ? '<button class="cb my" type="button" data-k="my"><ha-icon icon="mdi:star"></ha-icon><span class="myl">My</span></button>' : ''}
  </div>
  <div class="sr">
    <div class="sl" role="slider" tabindex="0" aria-label="Stand"><span class="fill"></span><ha-icon icon="mdi:window-shutter"></ha-icon><span class="slk">Stand</span><span class="slv"></span></div>
    ${hasQuiet ? '<button class="qt" type="button" aria-pressed="false"><ha-icon icon="mdi:volume-off"></ha-icon>Stil</button>' : ''}
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s), $$ = (s) => [...this.shadowRoot.querySelectorAll(s)];
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), svgs: $$('svg'), wbs: $$('.wb'), wps: $$('.wp'), cl: $('.cl'), all: $('.all'), myl: $('.myl'), sl: $('.sl'), fill: $('.fill'), slv: $('.slv'), qt: $('.qt') };
      $$('.cb').forEach((b) => b.addEventListener('click', () => { this._cmd(b.dataset.k); b.classList.add('fl'); setTimeout(() => b.classList.remove('fl'), 500); }));
      this._el.wbs.forEach((b) => b.addEventListener('click', () => { this._sel = +b.dataset.i; this._all = false; this._key = ''; this._update(); }));
      if (this._el.all) this._el.all.addEventListener('click', () => { this._all = !this._all; this._key = ''; this._update(); });
      if (this._el.qt) this._el.qt.addEventListener('click', () => { this._quiet = !this._quiet; try { localStorage.setItem(this._qkey, this._quiet ? '1' : '0'); } catch (e) { /* geen opslag */ } this._key = ''; this._update(); });
      if (!multi) { $('.art').addEventListener('click', () => this._info(c.covers[0].entity)); $('.info').addEventListener('click', () => this._info(c.covers[0].entity)); }
      this._bindSlider(this._el.sl);
      this._built = true;
    }

    _bindSlider(el) {
      let sx = 0, sy = 0, start = 0, drag = false, active = false;
      const begin = (x, y) => { active = true; drag = false; sx = x; sy = y; const ps = this._targets().map((cv) => this._pos(cv)).filter((p) => p != null); start = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : 0; };
      const move = (x, y) => {
        if (!active) return false;
        const dx = x - sx, dy = y - sy;
        if (!drag) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { active = false; return false; }
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return false;
          drag = true; el.classList.add('drag'); this._el.card.classList.add('nodelay');
        }
        const pct = clamp(Math.round((start + (dx / el.clientWidth) * 100) / 5) * 5, 0, 100);
        this._dragPct = pct;
        this._paint();
        return true;
      };
      const stop = (cancelled) => {
        if (!active) return;
        const was = drag;
        active = false; drag = false; el.classList.remove('drag'); this._el.card.classList.remove('nodelay');
        if (was && !cancelled && this._dragPct != null) {
          this._svc('cover', 'set_cover_position', { entity_id: this._targets().map((cv) => this._ent(cv)), position: this._dragPct });
          this._hold = { until: Date.now() + 4000, pct: this._dragPct, ids: this._targets().map((cv) => cv.entity) };
          setTimeout(() => { this._key = ''; this._update(); }, 4100);
        }
        this._dragPct = null;
        this._paint();
      };
      el.addEventListener('pointerdown', (ev) => { if (ev.pointerType === 'touch' || ev.button > 0) return; begin(ev.clientX, ev.clientY); if (el.setPointerCapture) { try { el.setPointerCapture(ev.pointerId); } catch (e) { /* niet ondersteund */ } } });
      el.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'touch') move(ev.clientX, ev.clientY); });
      el.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'touch') stop(false); });
      el.addEventListener('pointercancel', (ev) => { if (ev.pointerType !== 'touch') stop(true); });
      el.addEventListener('touchstart', (ev) => { if (ev.touches.length !== 1) { stop(true); return; } begin(ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: true });
      el.addEventListener('touchmove', (ev) => { const t = ev.touches[0]; if (t && move(t.clientX, t.clientY)) { if (ev.cancelable) ev.preventDefault(); ev.stopPropagation(); } }, { passive: false });
      el.addEventListener('touchend', (ev) => { if (active && drag && ev.cancelable) ev.preventDefault(); stop(false); });
      el.addEventListener('touchcancel', () => stop(true));
      el.addEventListener('keydown', (ev) => {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        ev.preventDefault();
        const ps = this._targets().map((cv) => this._pos(cv)).filter((p) => p != null), cur = ps.length ? ps[0] : 0;
        this._svc('cover', 'set_cover_position', { entity_id: this._targets().map((cv) => this._ent(cv)), position: clamp(cur + (ev.key === 'ArrowRight' ? 10 : -10), 0, 100) });
      });
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [...c.covers.flatMap((cv) => [cv.entity, cv.quiet_entity, cv.my_value]), 'sun.sun'].filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state + ':' + (o.attributes.current_position == null ? '' : o.attributes.current_position) + ':' + (o.attributes.elevation == null ? '' : Math.round(o.attributes.elevation)) : '-'; }).join('|') + '|' + this._sel + '|' + this._all + '|' + this._quiet;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      this._paint();
    }

    _paint() {
      const h = this._hass, c = this._config, e = this._el, multi = c.covers.length > 1;
      const sun = h.states['sun.sun'], el = sun && sun.attributes.elevation != null ? sun.attributes.elevation : 30;
      const sky = el > 5 ? 'day' : el > -6 ? 'dusk' : 'night';
      const hold = this._hold && Date.now() < this._hold.until ? this._hold : null;
      const tg = this._targets();
      const shown = c.covers.map((cv) => {
        const dragging = this._dragPct != null && tg.includes(cv);
        const p = dragging ? this._dragPct : hold && hold.ids.includes(cv.entity) && !this._moving(cv) ? hold.pct : this._pos(cv);
        return { cv, p, mv: dragging ? '' : this._moving(cv) };
      });
      shown.forEach((s, i) => {
        const svg = e.svgs[i];
        if (!svg) return;
        svg.dataset.sky = sky;
        svg.dataset.mv = s.mv;
        svg.style.setProperty('--c', s.p == null ? 0 : (1 - s.p / 100).toFixed(3));
        svg.querySelector('.glass').setAttribute('fill', `url(#sh-${sky}-${i})`);
      });
      const txt = (p) => (p == null ? 'Onbekend' : p <= 0 ? 'Dicht' : p >= 100 ? 'Open' : `${p}% open`);
      const cur = shown.filter((s) => tg.includes(s.cv));
      const ps = cur.map((s) => s.p).filter((p) => p != null), avg = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : null;

      if (multi) {
        const open = shown.filter((s) => s.p != null && s.p > 0).length;
        e.card.dataset.st = shown.some((s) => s.mv) ? 'moving' : open ? 'open' : 'closed';
        e.name.textContent = c.name || 'Rolluiken';
        e.pill.textContent = shown.some((s) => s.mv) ? 'In beweging' : open === 0 ? 'Alles dicht' : shown.every((s) => s.p >= 100) ? 'Alles open' : `${open} van ${shown.length} open`;
        shown.forEach((s, i) => { e.wps[i].textContent = s.mv === 'up' ? 'gaat open' : s.mv === 'down' ? 'gaat dicht' : txt(s.p).toLowerCase(); e.wbs[i].classList.toggle('sel', this._all || i === this._sel); });
        e.cl.textContent = this._all ? (c.covers.length === 2 ? 'Bediening · beide rolluiken' : 'Bediening · alle rolluiken') : `Bediening · ${c.covers[this._sel].name || ''}`;
        e.all.classList.toggle('on', this._all);
      } else {
        const s = shown[0], o = h.states[s.cv.entity];
        e.card.dataset.st = s.mv ? 'moving' : s.p != null && s.p <= 0 ? 'closed' : 'open';
        e.name.textContent = c.name || s.cv.name || 'Rolluik';
        e.pill.textContent = s.mv === 'up' ? 'Gaat open' : s.mv === 'down' ? 'Gaat dicht' : s.p == null ? 'Onbekend' : s.p <= 0 ? 'Dicht' : s.p >= 100 ? 'Open' : 'Deels open';
        e.big.innerHTML = s.p == null ? '–' : s.p <= 0 ? 'Dicht' : s.p >= 100 ? 'Open' : `${s.p}%<span>open</span>`;
        let when = '';
        if (o && o.last_changed) { const d = new Date(o.last_changed), n = new Date(), t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); when = d.toDateString() === n.toDateString() ? `Laatst bewogen ${t}` : `Laatst bewogen ${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`; }
        e.sub.textContent = when;
      }
      const myv = tg.length === 1 && tg[0].my_value && h.states[tg[0].my_value] ? parseFloat(h.states[tg[0].my_value].state) : NaN;
      if (e.myl) e.myl.textContent = isNaN(myv) ? 'My' : `${Math.round(myv)}%`;
      e.fill.style.width = (avg == null ? 0 : avg) + '%';
      e.fill.style.opacity = avg ? 1 : 0;
      e.slv.textContent = avg == null ? '–' : ps.some((p) => p !== ps[0]) ? 'verschillend' : txt(avg);
      e.sl.setAttribute('aria-valuenow', avg == null ? 0 : avg);
      if (e.qt) { e.qt.classList.toggle('on', this._quiet); e.qt.setAttribute('aria-pressed', this._quiet ? 'true' : 'false'); }
    }
  }

  if (!customElements.get('room-shutter-card')) {
    customElements.define('room-shutter-card', ShutterCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'room-shutter-card', name: 'Rolluik-tegel', description: 'Raam met rolluik op de echte stand, bediening, favoriete stand en stille modus.' });
  }
})();

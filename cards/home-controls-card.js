/* Bediening-tegel: garagedeur met afbeelding plus schakelaars voor sfeer, kerstverlichting en automatiseringen. v1.0.0 */
(() => {
  const COLORS = { party: '168,85,247', xmas: '214,58,58', warm: '240,160,60', auto: '56,152,236', ok: '76,175,110' };
  const BULBS = ['#e5484d', '#f2b33d', '#46a758', '#3e8ef7', '#b65fd3'];
  const wire = 'M8 39' + 'q5.8 6 11.6 0'.repeat(10);
  const bulbs = Array.from({ length: 10 }, (_, i) => `<circle class="bulb b${i % 3}" cx="${(13.8 + i * 11.6).toFixed(1)}" cy="43.6" r="2.4" fill="${BULBS[i % 5]}"/>`).join('');
  const flakes = [[14, 0], [34, 1.1], [52, 2.3], [70, 0.6], [88, 1.7], [108, 2.8], [124, 0.3], [44, 3.2], [98, 3.6]]
    .map(([x, d], i) => `<circle class="flake" cx="${x}" cy="4" r="${i % 3 ? 1.5 : 2}" style="animation-delay:-${d}s"/>`).join('');
  const confetti = [[10, '#e5484d', 0], [20, '#f2b33d', 0.7], [31, '#3e8ef7', 1.5], [42, '#46a758', 0.3], [53, '#b65fd3', 1.1], [64, '#f2b33d', 1.9], [75, '#e5484d', 0.5], [86, '#3e8ef7', 1.3], [97, '#46a758', 2.1], [108, '#b65fd3', 0.9], [119, '#f2b33d', 1.6]]
    .map(([x, col, d]) => `<rect class="conf" x="${x}" y="16" width="5.5" height="3.2" rx=".8" fill="${col}" style="animation-delay:-${d}s"/>`).join('');
  const panels = [0, 1, 2, 3].map((i) => `<rect x="27" y="${52 + i * 15}" width="78" height="15" fill="#eef1f4" stroke="#b9c1c9" stroke-width=".8"/>`).join('');
  const slots = [0, 1, 2, 3].map((i) => `<rect class="slot" x="${33 + i * 17.5}" y="71" width="13.5" height="7" rx="1.5"/>`).join('');

  const ART = `
<svg viewBox="2 18 128 100" aria-hidden="true">
  <defs>
    <clipPath id="hc-open"><rect x="27" y="52" width="78" height="60"/></clipPath>
    <linearGradient id="hc-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f7f9"/><stop offset="1" stop-color="#dfe4e9"/></linearGradient>
    <radialGradient id="hc-pg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c14bf5" stop-opacity=".55"/><stop offset="1" stop-color="#c14bf5" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="pglow" cx="66" cy="70" rx="66" ry="56" fill="url(#hc-pg)"/>
  <ellipse cx="66" cy="114" rx="62" ry="6" fill="#000" opacity=".1"/>
  <rect x="12" y="34" width="108" height="79" rx="3" fill="url(#hc-wall)" stroke="#c3cad1"/>
  <rect x="27" y="52" width="78" height="61" fill="#1b2026"/>
  <g clip-path="url(#hc-open)">
    <rect class="inlight" x="27" y="52" width="78" height="61"/>
    <g class="disco"><path d="M66 52v6" stroke="#8e99a4" stroke-width="1"/><circle cx="66" cy="63" r="5.5" fill="#d7dfe6" stroke="#9aa4ae" stroke-width=".6"/><path d="M60.5 63h11M66 57.5v11M62 59.5q4 3.5 8 0M62 66.5q4-3.5 8 0" fill="none" stroke="#9aa4ae" stroke-width=".6"/><circle class="spark" cx="64" cy="61" r="1.3" fill="#fff"/></g>
    <g class="car">
      <ellipse cx="66" cy="110" rx="27" ry="2.6" fill="#000" opacity=".4"/>
      <rect x="45" y="103" width="8" height="8" rx="2" fill="#11161b"/><rect x="79" y="103" width="8" height="8" rx="2" fill="#11161b"/>
      <path d="M43 106v-11q0-6 6-8l5-10q2-4 7-4h10q5 0 7 4l5 10q6 2 6 8v11z" fill="#c8d1d9"/>
      <path d="M52.5 86l4-8q1-2 4-2h11q3 0 4 2l4 8z" fill="#2b3640"/>
      <rect class="hl" x="45.5" y="91" width="9.5" height="4" rx="2"/><rect class="hl" x="77" y="91" width="9.5" height="4" rx="2"/>
      <rect x="58" y="98" width="16" height="4.5" rx="1.5" fill="#8e99a4"/>
    </g>
    <g class="door">${panels}${slots}<rect x="62" y="104" width="8" height="2.4" rx="1.2" fill="#9aa4ae"/></g>
  </g>
  <rect x="27" y="52" width="78" height="61" fill="none" stroke="#aab2ba" stroke-width="1.6"/>
  <rect x="6" y="26" width="120" height="11" rx="3.5" fill="#3d4650"/>
  <path class="snowcap" d="M6 30q0-5 7-5q8-4 17-1q11-5 22-1q12-5 24 0q12-5 22 0q10-3 18 1q10 0 10 6v1H6z" fill="#fff" stroke="#d3dbe3" stroke-width=".6"/>
  <circle class="lampglow" cx="19.5" cy="60" r="10"/>
  <rect class="lamp" x="17" y="55" width="5" height="9" rx="2"/>
  <g class="xmas"><path d="${wire}" fill="none" stroke="#2f3a33" stroke-width=".8"/>${bulbs}
    <rect x="113.5" y="108" width="3" height="5" fill="#7a5a3c"/><path d="M115 86l5 7.5h-2l4.5 7h-2.5l4.5 7.5h-19l4.5-7.5h-2.5l4.5-7h-2z" fill="#2f8f4e"/>
    <circle cx="115" cy="85.5" r="1.8" fill="#f2b33d"/><circle cx="113" cy="97" r="1.2" fill="#e5484d"/><circle cx="118" cy="103" r="1.2" fill="#3e8ef7"/><circle cx="111.5" cy="105" r="1.2" fill="#f2b33d"/></g>
  <g class="snow">${flakes}</g>
  <g class="confs">${confetti}</g>
</svg>`;

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;
  --ok:76,175,110;--wn:230,150,30;--mv:56,152,236;--sc:var(--ok);--op:0;
  --chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-door="open"]{--sc:var(--wn);--op:1}
ha-card[data-door="opening"]{--sc:var(--mv);--op:1}
ha-card[data-door="closing"]{--sc:var(--mv);--op:0}
ha-card[data-door="gone"]{--sc:150,158,166}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,rgba(var(--sc),.2),transparent 62%)}
ha-card[data-door="open"]::before,ha-card[data-door="opening"]::before,ha-card[data-door="closing"]::before{opacity:1}
.top{display:flex;gap:14px;height:120px;position:relative}
.art{flex:0 0 auto;height:100%;aspect-ratio:128/100}
.art svg{display:block;width:100%;height:100%;overflow:visible}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-door="opening"] .dot,ha-card[data-door="closing"] .dot{animation:hc-pulse 1s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.big{font-size:27px;line-height:1.1;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foot{display:flex;gap:6px}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0}
.go{flex:1 1 0;min-width:0;height:32px;border-radius:16px;background:var(--chip);color:var(--primary-text-color);font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 8px;transition:transform .1s,background .3s,color .3s}
.go ha-icon{--mdc-icon-size:16px;display:flex;flex:0 0 auto;color:var(--secondary-text-color)}
.go span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.go:active,.it:active{transform:scale(.97)}
.go.cf{background:rgb(var(--wn));color:#fff}
.go.cf ha-icon{color:#fff}
.go[disabled]{opacity:.5;cursor:default}
.lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 0 -4px 2px}
.grp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.grp.wide{grid-template-columns:minmax(0,1fr)}
.it{position:relative;height:44px;border-radius:12px;background:var(--chip);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 10px 0 7px;min-width:0;text-align:left;--c:240,160,60;transition:transform .1s,background .3s}
.it.on{background:rgba(var(--c),.22)}
.it.gone{opacity:.45}
.ic{flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent);color:var(--secondary-text-color);transition:background .3s,color .3s}
.ic ha-icon{--mdc-icon-size:19px;display:flex}
.it.on .ic{background:rgb(var(--c));color:#fff}
.tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2}
.ln{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lv{font-size:11.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.knob{flex:0 0 auto;width:32px;height:18px;border-radius:9px;background:color-mix(in srgb,var(--secondary-text-color) 35%,transparent);position:relative;transition:background .3s}
.knob::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .25s}
.it.on .knob{background:rgb(var(--c))}
.it.on .knob::after{transform:translateX(14px)}
/* afbeelding */
.door{transform:translateY(calc(var(--op) * -59px));transition:transform 2.6s ease-in-out}
.slot{fill:#aeb9c4;transition:fill .5s}
.inlight{fill:#ffd9a0;opacity:0;transition:opacity 1.2s}
.hl{fill:#77828d;transition:fill .8s}
.lamp{fill:#8b96a1;transition:fill .6s}
.lampglow{fill:#ffcf7a;opacity:0;transition:opacity .8s}
ha-card[data-door="open"] .inlight,ha-card[data-door="opening"] .inlight{opacity:.16}
ha-card[data-door="open"] .hl,ha-card[data-door="opening"] .hl{fill:#fff3c4;filter:drop-shadow(0 0 3px #ffe9a0)}
ha-card[data-door="open"] .lamp,ha-card[data-door="opening"] .lamp,ha-card[data-door="closing"] .lamp{fill:#ffc04d}
ha-card[data-door="open"] .lampglow,ha-card[data-door="opening"] .lampglow,ha-card[data-door="closing"] .lampglow{opacity:.45}
.xmas,.snow,.snowcap,.confs,.pglow,.disco{opacity:0;transition:opacity .8s}
ha-card[data-xmas="1"] .xmas,ha-card[data-xmas="1"] .snow{opacity:1}
ha-card[data-xmas="1"] .snowcap{opacity:.95}
ha-card[data-xmas="1"] .bulb{animation:hc-twinkle 1.8s ease-in-out infinite}
ha-card[data-xmas="1"] .b1{animation-delay:-.6s}
ha-card[data-xmas="1"] .b2{animation-delay:-1.2s}
.flake{fill:#fff;stroke:#9db7d0;stroke-width:.7}
ha-card[data-xmas="1"] .flake{animation:hc-fall 4s linear infinite}
ha-card[data-party="1"] .confs,ha-card[data-party="1"] .pglow,ha-card[data-party="1"] .disco{opacity:1}
ha-card[data-party="1"] .spark{animation:hc-twinkle .6s ease-in-out infinite}
ha-card[data-party="1"] .conf{animation:hc-conf 2.4s linear infinite;transform-box:fill-box;transform-origin:center}
ha-card[data-party="1"] .pglow{animation:hc-hue 5s linear infinite}
ha-card[data-party="1"] .slot{fill:#d16bff;animation:hc-hue 2.5s linear infinite}
ha-card[data-party="1"] .inlight{fill:#c14bf5;opacity:.38;animation:hc-hue 2.5s linear infinite}
@keyframes hc-pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes hc-twinkle{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes hc-fall{0%{transform:translate(0,10px)}50%{transform:translate(4px,62px)}100%{transform:translate(-2px,114px)}}
@keyframes hc-conf{0%{transform:translateY(-4px) rotate(0);opacity:1}85%{opacity:1}100%{transform:translateY(98px) rotate(540deg);opacity:0}}
@keyframes hc-hue{to{filter:hue-rotate(360deg)}}
@container (max-width:380px){.top{height:104px;gap:12px}.big{font-size:23px}}
@media (prefers-reduced-motion:reduce){.flake,.conf,.bulb,.pglow,.slot,.inlight,.dot{animation:none!important}.door{transition:none}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const hhmm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const when = (d) => {
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 86400000);
    return (diff === 0 ? 'vandaag' : diff === 1 ? 'gisteren' : d.getDate() + ' ' + MONTHS[d.getMonth()]) + ' ' + hhmm(d);
  };
  const OFF_ICON = { 'mdi:hexagram': 'mdi:hexagram-outline', 'mdi:string-lights': 'mdi:string-lights-off', 'mdi:motion-sensor': 'mdi:motion-sensor-off', 'mdi:party-popper': 'mdi:party-popper' };

  class HomeControlsCard extends HTMLElement {
    static getStubConfig() { return { name: 'Bediening', cover: '', groups: [] }; }

    setConfig(config) {
      if (!config || !config.cover) throw new Error('Geef een garagedeur op (cover: cover.xxx)');
      this._config = { groups: [], ...config };
      this._items = [];
      this._config.groups.forEach((g) => (g.items || []).forEach((it) => this._items.push(typeof it === 'string' ? { entity: it } : it)));
      this._built = false;
      this._key = '';
      this._armed = false;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    disconnectedCallback() { clearTimeout(this._armT); this._armed = false; }

    getCardSize() { return 4 + this._config.groups.length; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _svc(domain, service, data) {
      const h = this._hass;
      if (h) Promise.resolve(h.callService(domain, service, data)).catch(() => {});
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      let n = 0;
      const groups = c.groups.map((g) => {
        const items = (g.items || []).map(() => { const i = n++; const it = this._items[i];
          return `<button class="it" type="button" data-i="${i}"><span class="ic"><ha-icon></ha-icon></span><span class="tx"><span class="ln"></span><span class="lv"></span></span>${g.wide || it.knob ? '<span class="knob"></span>' : ''}</button>`; }).join('');
        return `${g.title ? `<div class="lbl">${esc(g.title)}</div>` : ''}<div class="grp${g.wide ? ' wide' : ''}">${items}</div>`;
      }).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-door="closed" data-xmas="0" data-party="0">
  <div class="top">
    <div class="art">${ART}</div>
    <div class="info">
      <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
      <div class="main"><div class="big"></div><div class="sub"></div></div>
      <div class="foot"><button class="go" type="button"><ha-icon icon="mdi:garage-open-variant"></ha-icon><span></span></button></div>
    </div>
  </div>
  ${groups}
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), big: $('.big'), sub: $('.sub'), go: $('.go'), goIcon: $('.go ha-icon'), goTxt: $('.go span'), its: [...this.shadowRoot.querySelectorAll('.it')] };
      this._el.go.addEventListener('click', () => this._door());
      this._el.its.forEach((b) => b.addEventListener('click', () => this._svc('homeassistant', 'toggle', { entity_id: this._items[+b.dataset.i].entity })));
      this._built = true;
    }

    _door() {
      const c = this._config, o = this._hass.states[c.cover];
      if (!o || o.state === 'unavailable' || o.state === 'unknown' || o.state === 'opening' || o.state === 'closing') return;
      if (o.state === 'closed') {
        if (!this._armed) {
          this._armed = true;
          clearTimeout(this._armT);
          this._armT = setTimeout(() => { this._armed = false; this._key = ''; this._update(); }, 4000);
        } else {
          this._armed = false;
          clearTimeout(this._armT);
          this._svc('cover', 'open_cover', { entity_id: c.cover });
        }
      } else this._svc('cover', 'close_cover', { entity_id: c.cover });
      this._key = '';
      this._update();
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [c.cover, c.party, c.christmas, ...this._items.map((i) => i.entity)];
      const key = ids.map((id) => { const o = id ? h.states[id] : null; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + this._armed;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const e = this._el, o = h.states[c.cover];
      const ok = o && o.state !== 'unavailable' && o.state !== 'unknown';
      const st = ok ? o.state : 'gone';
      const what = c.cover_name || 'Garage';
      if (st !== 'closed') this._armed = false;
      e.card.dataset.door = ['open', 'closed', 'opening', 'closing', 'gone'].includes(st) ? st : 'open';
      e.card.dataset.xmas = c.christmas && h.states[c.christmas] && h.states[c.christmas].state === 'on' ? '1' : '0';
      e.card.dataset.party = c.party && h.states[c.party] && h.states[c.party].state === 'on' ? '1' : '0';
      e.name.textContent = c.name || 'Bediening';
      e.pill.textContent = { closed: 'Dicht', open: 'Open', opening: 'Opent', closing: 'Sluit', gone: 'Offline' }[st] || 'Open';
      e.big.textContent = `${what} ${{ closed: 'dicht', open: 'open', opening: 'gaat open', closing: 'gaat dicht', gone: 'offline' }[st] || 'open'}`;
      const since = ok && o.last_changed ? new Date(o.last_changed) : null;
      e.sub.textContent = !ok ? 'Garagedeur niet beschikbaar' : (this._armed ? 'Tik nogmaals om te openen' : (since && !isNaN(since) ? `Sinds ${when(since)}` : ''));
      const moving = st === 'opening' || st === 'closing';
      e.go.disabled = !ok || moving;
      e.go.classList.toggle('cf', this._armed);
      const icon = st === 'closed' ? 'mdi:garage-open-variant' : 'mdi:garage-variant';
      if (e.goIcon.getAttribute('icon') !== icon) { e.goIcon.setAttribute('icon', icon); e.goIcon.icon = icon; }
      e.goTxt.textContent = !ok ? 'Niet beschikbaar' : (moving ? 'Bezig...' : (st === 'closed' ? (this._armed ? 'Bevestig openen' : 'Openen') : 'Sluiten'));

      this._items.forEach((it, i) => {
        const s = h.states[it.entity], el = e.its[i];
        const iok = s && s.state !== 'unavailable' && s.state !== 'unknown';
        const on = iok && s.state === 'on';
        el.classList.toggle('on', on);
        el.classList.toggle('gone', !iok);
        el.style.setProperty('--c', COLORS[it.color] || it.color || COLORS.warm);
        const icOn = it.icon || (s && s.attributes.icon) || 'mdi:toggle-switch-variant';
        const icName = on ? icOn : (it.icon_off || OFF_ICON[icOn] || icOn), ic = el.querySelector('ha-icon');
        if (ic.getAttribute('icon') !== icName) { ic.setAttribute('icon', icName); ic.icon = icName; }
        el.querySelector('.ln').textContent = it.name || (s && s.attributes.friendly_name) || it.entity;
        let sub = !iok ? 'Niet beschikbaar' : (on ? 'Aan' : 'Uit');
        if (iok && it.entity.startsWith('automation.') && s.attributes.last_triggered) {
          const lt = new Date(s.attributes.last_triggered);
          if (!isNaN(lt)) sub += ` · laatst ${when(lt)}`;
        }
        el.querySelector('.lv').textContent = sub;
      });
    }
  }

  if (!customElements.get('home-controls-card')) {
    customElements.define('home-controls-card', HomeControlsCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'home-controls-card', name: 'Bediening-tegel', description: 'Garagedeur plus schakelaars voor sfeer, kerstverlichting en automatiseringen.' });
  }
})();

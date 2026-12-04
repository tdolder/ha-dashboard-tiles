/* Perfume Genie-tegel: geurverspreider van Rituals met aan/uit, geur, hoeveelheid parfum en de cartridge-vulling (gemeten door Rituals, of geschat uit branduren). v1.2.0 */
(() => {
  const ACCENT = '#b8703f';
  const LEVELS = { 1: 'Licht', 2: 'Normaal', 3: 'Sterk' };

  const puffs = () => [0, 1, 2, 3, 4, 5].map((i) => `<ellipse class="puff p${i}" cx="50" cy="107.5" rx="9" ry="3.2" style="--dx:${[-14, 12, -6, 16, -18, 6][i]}px;animation-delay:${(i * 0.6).toFixed(2)}s"/>`).join('');

  const BODY = 'M48.4 4.6Q50 3.4 51.6 4.6C51.9 30 53.5 50 64 61C78 74 96 80 96 95C96 106 89 113 79 114H21C11 113 4 106 4 95C4 80 22 74 36 61C46.5 50 48.1 30 48.4 4Z';
  const art = () => `
<svg viewBox="0 0 100 124" aria-hidden="true">
  <defs>
    <linearGradient id="gn-cu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4426"/><stop offset=".2" stop-color="#b8703f"/><stop offset=".4" stop-color="#e9b289"/><stop offset=".58" stop-color="#c98454"/><stop offset=".85" stop-color="#9a5530"/><stop offset="1" stop-color="#6c3a20"/></linearGradient>
    <linearGradient id="gn-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".12"/><stop offset=".78" stop-color="#3a1c0c" stop-opacity=".05"/><stop offset="1" stop-color="#3a1c0c" stop-opacity=".35"/></linearGradient>
    <radialGradient id="gn-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="var(--la)" stop-opacity=".5"/><stop offset="1" stop-color="var(--la)" stop-opacity="0"/></radialGradient>
    <clipPath id="gn-clip"><path d="${BODY}"/></clipPath>
  </defs>
  <ellipse cx="50" cy="118" rx="40" ry="3" fill="#000" opacity=".15"/>
  <ellipse class="halo" cx="50" cy="114" rx="50" ry="9" fill="url(#gn-halo)"/>
  <path d="${BODY}" fill="url(#gn-cu)"/>
  <path d="${BODY}" fill="url(#gn-sh)"/>
  <g clip-path="url(#gn-clip)" fill="none" stroke-width=".45">${[60, 66, 72, 78, 84, 90, 96, 102, 108].map((y, i) => `<path d="M0 ${y}H100" stroke="${i % 2 ? '#fff' : '#3a1c0c'}" opacity=".05"/>`).join('')}
    <path d="M30 70Q16 80 15 94" stroke="#ffe6d2" stroke-width="3.2" stroke-linecap="round" opacity=".5"/>
    <path d="M49.3 10Q49 40 45 56" stroke="#ffe6d2" stroke-width="1" stroke-linecap="round" opacity=".55"/>
    <path d="M5 102.5Q50 106.5 95 102.5" stroke="#4a2414" stroke-width=".7" opacity=".7"/>
    <path d="M5 103.3Q50 107.3 95 103.3" stroke="#ffd2b0" stroke-width=".5" opacity=".5"/>
  </g>
  <circle class="led" cx="50" cy="101" r="1"/>
  <rect x="40.5" y="106.2" width="19" height="2.8" rx="1.4" fill="#1d120c"/>
  <g class="mist">${puffs()}</g>
</svg>`;

  const CSS = `
:host{display:block;height:100%}
ha-card{height:100%;box-sizing:border-box;display:flex;gap:14px;padding:12px 14px 12px 12px;overflow:hidden;cursor:pointer;position:relative;--la:var(--la-kind)}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,color-mix(in srgb,var(--la) 16%,transparent),transparent 62%)}
ha-card[data-mode=on]::before{opacity:1}
ha-card[data-mode=off]{--la:var(--disabled-text-color,#9e9e9e)}
.art{flex:0 0 auto;height:100%;min-height:110px;max-height:140px;align-self:center;aspect-ratio:100/124;position:relative}
.art svg{display:block;height:100%;width:100%;overflow:visible;transition:filter .6s,opacity .6s}
ha-card[data-off="1"] .art svg{filter:grayscale(1);opacity:.55}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;position:relative}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;
  color:var(--la);background:color-mix(in srgb,var(--la) 15%,transparent);white-space:nowrap}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode=on] .dot{animation:gn-blink 1.8s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:1px}
.coll{font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--la);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.big{font-size:20px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:12.5px;line-height:1.3;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cart{display:flex;align-items:center;gap:7px;margin-top:5px;min-width:0;font-size:11.5px;color:var(--secondary-text-color)}
.cart ha-icon{--mdc-icon-size:14px;display:flex;flex:0 0 auto;color:var(--cc,var(--la))}
.cbar{flex:1 1 auto;min-width:24px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden}
.cbar i{display:block;height:100%;border-radius:3px;background:var(--cc,var(--la));transition:width .6s}
.cpct{flex:0 0 auto;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.cart[data-low="1"]{--cc:var(--error-color,#db4437)}
.cart[data-low="1"] .cpct{color:var(--error-color,#db4437)}
.cart[data-none="1"] .cpct{color:var(--secondary-text-color);font-weight:500}
.cnew{flex:0 0 auto;height:22px;padding:0 9px;border:0;border-radius:11px;font:inherit;font-size:11px;font-weight:600;cursor:pointer;-webkit-tap-highlight-color:transparent;
  color:var(--secondary-text-color);background:color-mix(in srgb,var(--secondary-text-color) 12%,transparent);transition:background .2s,color .2s,transform .1s}
.cnew:active{transform:scale(.94)}
.cnew.arm{background:var(--error-color,#db4437);color:#fff}
.foot{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:32px}
.seg{flex:0 1 auto;min-width:0;display:grid;grid-template-columns:repeat(3,36px);gap:2px;padding:2px;border-radius:14px;background:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
.seg button{height:28px;min-width:0;border:0;border-radius:12px;background:none;font:inherit;font-size:11.5px;font-weight:600;color:var(--secondary-text-color);cursor:pointer;
  display:flex;align-items:center;justify-content:center;gap:4px;padding:0 4px;-webkit-tap-highlight-color:transparent;transition:background .25s,color .25s}
.seg button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.seg button i{display:flex;gap:1.5px;flex:0 0 auto}
.seg button i{align-items:flex-end}.seg button i b{width:3.5px;border-radius:1.5px;background:currentColor;opacity:.35}
.seg button i b:nth-child(1){height:5px}.seg button i b:nth-child(2){height:8px}.seg button i b:nth-child(3){height:11px}
.seg button[data-v="1"] i b:nth-child(1),.seg button[data-v="2"] i b:nth-child(-n+2),.seg button[data-v="3"] i b{opacity:1}
.seg button.on{background:var(--card-background-color,#fff);color:var(--la);box-shadow:0 1px 2px rgba(0,0,0,.14)}
.seg button.pend{opacity:.6}
ha-card[data-off="1"] .seg{opacity:.55}
.pw{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--la);background:color-mix(in srgb,var(--la) 16%,transparent);transition:background .2s,color .2s,transform .1s;-webkit-tap-highlight-color:transparent}
.pw ha-icon{--mdc-icon-size:18px;display:flex;pointer-events:none}
.pw:active,.seg button:active{transform:scale(.94)}
ha-card[data-mode=on] .pw{background:var(--la);color:#fff}
[hidden]{display:none!important}
/* afbeelding */
.led{fill:#3a2216;transition:fill .5s}
ha-card[data-mode=on] .led{fill:#fff4e6;filter:drop-shadow(0 0 1.5px #ffd9b0);animation:gn-ring 3s ease-in-out infinite}
.puff{fill:color-mix(in srgb,var(--la) 30%,#fff);opacity:0;transform-box:fill-box;transform-origin:center}
ha-card[data-mode=on] .puff{animation:gn-puff var(--sp,3.6s) ease-out infinite}
ha-card[data-mode=on][data-lvl="1"] .p3,ha-card[data-mode=on][data-lvl="1"] .p4,ha-card[data-mode=on][data-lvl="1"] .p5,ha-card[data-mode=on][data-lvl="2"] .p5{display:none}
@keyframes gn-puff{0%{transform:translate(0,0) scale(.3);opacity:0}20%{opacity:.7}100%{transform:translate(var(--dx),10px) scale(1.5);opacity:0}}
ha-card[data-mode=on] .halo{opacity:1;animation:gn-ring 3s ease-in-out infinite}
ha-card[data-lvl="1"]{--sp:4.6s}ha-card[data-lvl="3"]{--sp:2.8s}
@keyframes gn-ring{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes gn-blink{0%,100%{opacity:1}50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.puff,.led,.halo,.dot{animation:none!important}}
`;

  class PerfumeGenieCard extends HTMLElement {
    static getStubConfig() {
      return { switch: 'switch.perfume_genie', perfume: 'sensor.perfume_genie_parfum', amount: 'number.perfume_genie_hoeveelheid_parfum' };
    }

    setConfig(config) {
      if (!config || !config.switch) throw new Error('Geef de switch van de Perfume Genie op');
      this._config = { cartridge_hours: 270, low: 10, ...config };
      this._built = false;
      this._key = '';
      this._pend = null;
      if (this._hass) this._update();
    }

    set hass(hass) { this._hass = hass; this._update(); }

    disconnectedCallback() { clearTimeout(this._cT); this._carm = false; }

    getCardSize() { return 3; }

    getGridOptions() { return { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const seg = [1, 2, 3].map((v) => `<button type="button" data-v="${v}" title="${LEVELS[v]}" aria-label="${LEVELS[v]}"><i><b></b><b></b><b></b></i></button>`).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" data-off="1" data-lvl="0" style="--la-kind:${c.color || ACCENT}" role="button" tabindex="0">
  <div class="art">${art()}</div>
  <div class="info">
    <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
    <div class="main"><div class="coll"></div><div class="big"></div><div class="sub"></div>
      <div class="cart" hidden><ha-icon icon="mdi:water-outline"></ha-icon><span class="cbar"><i></i></span><span class="cpct"></span><button class="cnew" type="button" hidden>Nieuw</button></div></div>
    <div class="foot"><div class="seg" role="radiogroup" aria-label="Hoeveelheid parfum">${seg}</div>
      <button class="pw" type="button" aria-label="Aan/uit"><ha-icon icon="mdi:power"></ha-icon></button></div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), coll: $('.coll'), big: $('.big'), sub: $('.sub'), cart: $('.cart'), cbar: $('.cbar i'), cpct: $('.cpct'), cnew: $('.cnew'), cic: $('.cart ha-icon'), seg: $('.seg'), btn: [...this.shadowRoot.querySelectorAll('.seg button')], pw: $('.pw') };
      const info = (id) => this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } }));
      const open = () => info(c.more_info || c.switch);
      this._el.card.addEventListener('click', open);
      this._el.card.addEventListener('keydown', (e) => { if (e.target === this._el.card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
      // tik op de vullingsbalk: geschiedenis van de gemeten vulling
      this._el.cart.addEventListener('click', (e) => {
        if (!c.fill || e.target.closest('.cnew')) return;
        e.stopPropagation();
        info(c.fill);
      });
      this._el.pw.addEventListener('click', (e) => {
        e.stopPropagation();
        const o = this._hass.states[c.switch];
        if (!o || o.state === 'unavailable') return;
        this._hass.callService('switch', o.state === 'on' ? 'turn_off' : 'turn_on', { entity_id: c.switch });
      });
      this._el.seg.addEventListener('click', (e) => {
        e.stopPropagation();
        const b = e.target.closest('button');
        const o = c.amount && this._hass.states[c.amount];
        if (!b || !o || o.state === 'unavailable') return;
        const v = Number(b.dataset.v);
        if (Number(o.state) === v) return;
        this._pend = v;
        this._hass.callService('number', 'set_value', { entity_id: c.amount, value: v });
        this._update(true);
      });
      this._el.cnew.addEventListener('click', (e) => {
        e.stopPropagation();
        const o = c.cartridge && this._hass.states[c.cartridge];
        if (!o || o.state === 'unavailable') return;
        clearTimeout(this._cT);
        if (this._carm) { this._carm = false; this._hass.callService('input_number', 'set_value', { entity_id: c.cartridge, value: 0 }); }
        else { this._carm = true; this._cT = setTimeout(() => { this._carm = false; this._update(true); }, 3500); }
        this._update(true);
      });
      this._el.seg.hidden = !c.amount;
      this._built = true;
    }

    _update(force) {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [c.switch, c.perfume, c.amount, c.cartridge, c.fill, c.cartridge_present].filter(Boolean);
      const key = ids.map((id) => (h.states[id] ? h.states[id].state : '-')).join('~') + '~' + this._pend;
      if (!force && this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      const e = this._el;
      const bad = (o) => !o || ['unavailable', 'unknown', ''].includes(o.state);
      const sw = h.states[c.switch], pf = c.perfume && h.states[c.perfume], am = c.amount && h.states[c.amount];
      const offline = bad(sw), on = !offline && sw.state === 'on';
      let lvl = bad(am) ? 0 : Math.round(Number(am.state));
      if (this._pend != null && lvl === this._pend) this._pend = null;
      const shown = this._pend != null ? this._pend : lvl;

      // geurnaam: collectie en geur apart tonen
      const raw = bad(pf) ? '' : pf.state.trim();
      const m = raw.match(/^(Private Collection|The Ritual of|Ritual of)\s+(.+)$/i);
      const coll = m ? m[1] : '', scent = m ? m[2] : raw;

      e.card.dataset.mode = on ? 'on' : 'off';
      e.card.dataset.off = on ? '0' : '1';
      e.card.dataset.lvl = String(shown || 0);
      e.name.textContent = c.name || 'Perfume Genie';
      e.pill.textContent = offline ? 'Offline' : on ? 'Aan' : 'Uit';
      e.coll.textContent = coll;
      e.coll.hidden = !coll;
      e.big.textContent = scent || (offline ? 'Niet verbonden' : 'Geen geur bekend');
      e.sub.textContent = offline ? 'Controleer de wifi' : on ? (shown ? `Geur ${LEVELS[shown].toLowerCase()} · stand ${shown}` : 'Aan') : 'Uitgeschakeld';
      e.btn.forEach((b) => {
        const v = Number(b.dataset.v);
        b.classList.toggle('on', v === shown);
        b.classList.toggle('pend', v === this._pend);
        b.setAttribute('aria-checked', v === shown ? 'true' : 'false');
        b.disabled = bad(am);
      });
      // cartridge: gemeten vulling van Rituals (fill), anders de schatting uit branduren (cartridge)
      const fo = c.fill && h.states[c.fill], po = c.cartridge_present && h.states[c.cartridge_present], co = c.cartridge && h.states[c.cartridge];
      const measured = !!c.fill;
      const none = measured && !bad(po) && po.state === 'off';
      let pct = null, label = '';
      if (measured) {
        if (none) label = 'Geen cartridge';
        else if (!bad(fo) && isFinite(parseFloat(fo.state))) { pct = Math.max(0, Math.min(100, Math.round(parseFloat(fo.state)))); label = `${pct}%`; }
      } else if (!bad(co)) {
        const used = Math.max(0, parseFloat(co.state) || 0);
        pct = Math.max(0, Math.min(100, Math.round(100 - used / c.cartridge_hours * 100)));
        label = `± ${pct}%`;
      }
      e.cart.hidden = !label;
      if (label) {
        const low = pct != null && pct <= c.low;
        e.cbar.style.width = (pct || 0) + '%';
        e.cpct.textContent = label;
        e.cart.dataset.low = low ? '1' : '0';
        e.cart.dataset.none = none ? '1' : '0';
        e.cart.title = measured ? (none ? 'Er zit geen cartridge in de Perfume Genie' : 'Cartridge-vulling, gemeten door Rituals') : 'Cartridge: schatting op basis van brandtijd en stand';
        const ic = none ? 'mdi:water-off-outline' : low ? 'mdi:water-alert-outline' : 'mdi:water-outline';
        if (e.cic.getAttribute('icon') !== ic) e.cic.setAttribute('icon', ic);
        e.cnew.hidden = measured;
        if (!measured) {
          e.cnew.textContent = this._carm ? 'Zeker?' : 'Nieuw';
          e.cnew.classList.toggle('arm', !!this._carm);
          e.cnew.title = this._carm ? 'Tik nogmaals: nieuwe cartridge geplaatst' : 'Nieuwe cartridge geplaatst';
        }
      }
      e.pw.hidden = offline;
      e.pw.title = on ? 'Uitzetten' : 'Aanzetten';
    }
  }

  if (!customElements.get('perfume-genie-card')) {
    customElements.define('perfume-genie-card', PerfumeGenieCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'perfume-genie-card', name: 'Perfume Genie-tegel', description: 'Rituals Perfume Genie: aan/uit, geur, hoeveelheid parfum en cartridge-vulling met geanimeerde afbeelding.' });
  }
})();

/* Wijnklimaatkast-tegel: geanimeerde afbeelding met aan/uit, verbruik en totaalverbruik. v1.0.0 */
(() => {
  const ACCENT = '#c4405c';
  const GLASS = ['#27402f', '#3d1f28', '#2b303b'];
  const CAP = ['#b0354f', '#d7b15a', '#e9e3d2', '#7a1f2e'];

  const racks = () => {
    let s = '';
    [45, 65, 85, 105, 125].forEach((y, r) => {
      [39, 53, 67, 81].forEach((x, i) => {
        const n = r * 4 + i;
        if (n === 6 || n === 13 || n === 19) return;
        s += `<circle cx="${x}" cy="${y - 6.3}" r="5.6" fill="${GLASS[(n * 2 + r) % 3]}" stroke="#11161b" stroke-width=".6"/><circle cx="${x}" cy="${y - 6.3}" r="2.5" fill="${CAP[(n * 3 + r) % 4]}"/>`;
      });
      s += `<rect x="30" y="${y}" width="60" height="2.3" fill="#b98a57"/><rect x="30" y="${y + 2.3}" width="60" height=".9" fill="#7c5a36"/>`;
    });
    return s;
  };

  const flakes = () => [35, 44, 52, 60, 68, 76, 85, 40, 64, 80]
    .map((x, i) => `<circle class="flake" cx="${x}" cy="27" r="${i % 3 ? 1.1 : 1.5}" style="animation-delay:${(i * 0.43 % 3.4).toFixed(2)}s"/>`).join('');

  const art = () => `
<svg viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fafbfc"/><stop offset=".55" stop-color="#b3bac2"/><stop offset="1" stop-color="#e6e9ed"/></linearGradient>
    <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b434c"/><stop offset="1" stop-color="#1b2026"/></linearGradient>
    <radialGradient id="lamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffd58a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <clipPath id="glass"><rect x="30" y="26" width="60" height="104" rx="3"/></clipPath>
  </defs>
  <ellipse cx="60" cy="146.5" rx="41" ry="3" fill="#000" opacity=".13"/>
  <rect x="22" y="4" width="76" height="140" rx="6" fill="url(#steel)" stroke="#98a1aa"/>
  <circle class="led" cx="33" cy="14" r="1.9"/>
  <rect x="44" y="8" width="32" height="12" rx="2.5" fill="#161d26"/>
  <text class="disp" x="60" y="17" text-anchor="middle"></text>
  <rect x="27" y="23" width="66" height="110" rx="5" fill="#20262d"/>
  <rect class="glow" x="26.5" y="22.5" width="67" height="111" rx="5.5"/>
  <rect x="30" y="26" width="60" height="104" rx="3" fill="url(#cab)"/>
  <g clip-path="url(#glass)">
    <rect class="lamp" x="30" y="26" width="60" height="104" fill="url(#lamp)"/>
    ${racks()}
    <g class="fx">${flakes()}</g>
  </g>
  <path d="M34 44l9-13M34 56l5-7" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".16" fill="none"/>
  <rect x="85.5" y="58" width="3.4" height="40" rx="1.7" fill="url(#steel)" stroke="#7f8891" stroke-width=".5"/>
  <path d="M36 137.5h48M36 140.5h48" stroke="#98a1aa" stroke-width="1.1" stroke-linecap="round"/>
  <g class="badge" transform="translate(93 126)">
    <circle r="11" stroke="#fff" stroke-width="2"/>
    <g class="b-cool" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M0-6v12M-5.2-3l10.4 6M-5.2 3l10.4-6"/></g>
    <path class="b-warn" d="M0-5.6v6.2M0 4.6v.2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
  </g>
</svg>`;

  const CSS = `
:host{display:block;height:100%}
ha-card{height:100%;box-sizing:border-box;display:flex;gap:14px;padding:12px 14px 12px 12px;overflow:hidden;cursor:pointer;position:relative;--la:var(--la-kind);--cool:#2b8fe6}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;
  background:linear-gradient(120deg,color-mix(in srgb,var(--la) 16%,transparent),transparent 62%)}
ha-card[data-mode=cool]::before,ha-card[data-mode=warn]::before{opacity:1}
ha-card[data-mode=off]{--la:var(--disabled-text-color,#9e9e9e)}
ha-card[data-mode=warn]{--la:var(--error-color,#db4437)}
.art{flex:0 0 auto;height:100%;min-height:120px;aspect-ratio:120/150;position:relative}
.art svg{display:block;height:100%;width:100%;transition:filter .6s,opacity .6s}
ha-card[data-mode=off] .art svg{filter:grayscale(1);opacity:.55}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;position:relative}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;
  color:var(--la);background:color-mix(in srgb,var(--la) 15%,transparent);white-space:nowrap}
.dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;background:currentColor}
ha-card[data-mode=cool] .dot{animation:la-blink 1.6s ease-in-out infinite}
.main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.prog{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:500;color:var(--primary-text-color);min-width:0}
.prog ha-icon{--mdc-icon-size:16px;color:var(--la);flex:0 0 auto;display:flex}
.prog span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.big{font-size:26px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.big small{font-size:15px;font-weight:500;color:var(--secondary-text-color);margin:0 5px 0 3px;letter-spacing:0}
ha-card[data-mode=warn] .big{color:var(--la)}
.sub{font-size:12.5px;line-height:1.3;color:var(--secondary-text-color);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.sub.arm{color:var(--error-color,#db4437);font-weight:600}
.foot{display:flex;align-items:center;gap:8px;min-height:30px;font-size:12px;color:var(--secondary-text-color)}
.energy{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.energy ha-icon{--mdc-icon-size:15px;display:flex;flex:0 0 auto}
.energy b{font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.pw{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;
  color:var(--la);background:color-mix(in srgb,var(--la) 16%,transparent);transition:background .2s,color .2s,transform .1s}
.pw ha-icon{--mdc-icon-size:18px;display:flex;pointer-events:none}
.pw:active{transform:scale(.92)}
.pw.arm{background:var(--error-color,#db4437);color:#fff}
[hidden]{display:none!important}
/* afbeelding */
.disp{font:600 7.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:var(--la);letter-spacing:.2px}
.led{fill:var(--la)}
.glow{fill:none;stroke:var(--cool);stroke-width:2.4;opacity:0;transition:opacity .5s}
.lamp{opacity:.9;transition:opacity .6s}
ha-card[data-mode=off] .lamp{opacity:0}
.flake{fill:#dff3ff;opacity:0}
.fx,.badge,.badge>g,.badge>path{display:none}
.badge circle{fill:var(--cool)}
ha-card[data-mode=warn] .badge circle{fill:var(--la)}
ha-card[data-mode=cool] .fx{display:inline}
ha-card[data-mode=cool] .flake{animation-name:la-fall;animation-duration:3.4s;animation-timing-function:linear;animation-iteration-count:infinite}
ha-card[data-mode=cool] .glow{animation:la-glow 2.6s ease-in-out infinite}
ha-card[data-mode=warn] .glow{opacity:.85;stroke:var(--la)}
ha-card[data-mode=cool] .badge,ha-card[data-mode=warn] .badge{display:inline}
ha-card[data-mode=cool] .b-cool{display:inline;animation:la-spin 9s linear infinite;transform-origin:0 0}
ha-card[data-mode=warn] .b-warn{display:inline}
@keyframes la-spin{to{transform:rotate(360deg)}}
@keyframes la-fall{0%{transform:translateY(0);opacity:0}12%{opacity:.9}85%{opacity:.7}100%{transform:translateY(104px);opacity:0}}
@keyframes la-glow{0%,100%{opacity:.25}50%{opacity:.95}}
@keyframes la-blink{0%,100%{opacity:1}50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.flake,.glow,.dot,.b-cool{animation:none!important}ha-card[data-mode=cool] .glow{opacity:.85}ha-card[data-mode=cool] .flake{opacity:.7}}
`;

  class WineCoolerCard extends HTMLElement {
    static getStubConfig() {
      return { switch: 'switch.wijnkoelkast', power: 'sensor.wijnkoelkast_vermogen', energy: 'sensor.wijnkoelkast_energie' };
    }

    setConfig(config) {
      if (!config || (!config.switch && !config.power)) throw new Error('Geef minimaal een switch- of power-entiteit op');
      this._config = { active_above: 15, ...config };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
    }

    disconnectedCallback() {
      clearTimeout(this._armTimer);
      this._armed = false;
    }

    getCardSize() { return 3; }

    getGridOptions() { return { columns: 12, rows: 3, min_columns: 6, min_rows: 3 }; }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-mode="off" style="--la-kind:${c.color || ACCENT}" role="button" tabindex="0">
  <div class="art">${art()}</div>
  <div class="info">
    <div class="head"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
    <div class="main">
      <div class="prog"><ha-icon icon="mdi:flash"></ha-icon><span>Verbruik nu</span></div>
      <div class="big"></div>
      <div class="sub"></div>
    </div>
    <div class="foot">
      <div class="energy"><ha-icon icon="mdi:counter"></ha-icon><span><b class="kwh"></b> totaal</span></div>
      <button class="pw" type="button" aria-label="Aan/uit"><ha-icon icon="mdi:power"></ha-icon></button>
    </div>
  </div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = {
        card: $('ha-card'), name: $('.name'), pill: $('.pilltxt'), prog: $('.prog'), big: $('.big'), sub: $('.sub'),
        energy: $('.energy'), kwh: $('.kwh'), pw: $('.pw'), disp: $('.disp'),
      };
      const open = () => this.dispatchEvent(new CustomEvent('hass-more-info', {
        bubbles: true, composed: true, detail: { entityId: c.more_info || c.power || c.switch },
      }));
      this._el.card.addEventListener('click', open);
      this._el.card.addEventListener('keydown', (e) => { if (e.target === this._el.card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
      this._el.pw.addEventListener('click', (e) => { e.stopPropagation(); this._toggle(); });
      this._el.pw.hidden = !c.switch;
      this._built = true;
    }

    _toggle() {
      const h = this._hass, id = this._config.switch, o = h && h.states[id];
      if (!o || o.state === 'unavailable') return;
      const call = (svc) => h.callService('homeassistant', svc, { entity_id: id });
      if (o.state !== 'on') { call('turn_on'); return; }
      clearTimeout(this._armTimer);
      if (this._armed) { this._armed = false; call('turn_off'); } else {
        this._armed = true;
        this._armTimer = setTimeout(() => { this._armed = false; this._update(true); }, 4000);
      }
      this._update(true);
    }

    _update(force) {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ids = [c.switch, c.power, c.energy].concat(c.problems || []).filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state : '-'; }).join('~');
      if (!force && this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();

      const S = (id) => (id ? h.states[id] : undefined);
      const bad = (o) => !o || o.state === 'unavailable' || o.state === 'unknown' || o.state === '';
      const lang = (h.locale && h.locale.language) || 'nl';
      const num = (v, d) => new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);

      const sw = S(c.switch), pwr = S(c.power), en = S(c.energy);
      const watts = bad(pwr) ? NaN : parseFloat(pwr.state);
      const problem = (c.problems || []).map(S).find((o) => o && o.state === 'on');
      const offline = c.switch ? bad(sw) : bad(pwr);
      const isOn = c.switch ? (!offline && sw.state === 'on') : !offline;
      if (!isOn && this._armed) { this._armed = false; clearTimeout(this._armTimer); }

      let mode = 'off';
      if (problem) mode = 'warn';
      else if (isOn) mode = watts > Number(c.active_above) ? 'cool' : 'idle';

      const PILL = { off: 'Uit', idle: 'Aan', cool: 'Koelt', warn: 'Melding' };
      let big = '', sub = '';
      const wTxt = isNaN(watts) ? '' : `${num(watts, watts > 0 && watts < 10 ? 1 : 0)}<small>W</small>`;
      if (mode === 'warn') {
        big = 'Let op';
        sub = (problem.attributes && problem.attributes.friendly_name) || 'Storing gemeld';
      } else if (mode === 'off') {
        sub = offline ? 'Niet verbonden' : 'Uitgeschakeld';
      } else {
        big = wTxt;
        sub = mode === 'cool' ? 'Koeling actief' : 'In rust';
      }
      if (this._armed) sub = 'Tik nogmaals om uit te zetten';

      const e = this._el;
      e.card.dataset.mode = mode;
      e.name.textContent = c.name || 'Wijnklimaatkast';
      e.pill.textContent = PILL[mode];
      e.prog.hidden = mode === 'off' || mode === 'warn' || !wTxt;
      e.big.hidden = !big;
      e.big.innerHTML = big;
      e.sub.hidden = !sub;
      e.sub.textContent = sub;
      e.sub.classList.toggle('arm', !!this._armed);
      e.pw.classList.toggle('arm', !!this._armed);
      e.pw.hidden = !c.switch || offline;
      e.pw.title = isOn ? 'Uitzetten' : 'Aanzetten';
      e.disp.textContent = isOn && !isNaN(watts) ? `${Math.round(watts)}W` : '';
      e.energy.hidden = bad(en);
      if (!bad(en)) {
        const unit = (en.attributes && en.attributes.unit_of_measurement) || 'kWh';
        e.kwh.textContent = `${num(parseFloat(en.state), 2)} ${unit}`;
      }
    }
  }

  if (!customElements.get('wine-cooler-card')) {
    customElements.define('wine-cooler-card', WineCoolerCard);
    window.customCards = window.customCards || [];
    window.customCards.push({
      type: 'wine-cooler-card',
      name: 'Wijnklimaatkast-tegel',
      description: 'Wijnklimaatkast op een slimme stekker: aan/uit, actueel verbruik en totaalverbruik met geanimeerde afbeelding.',
    });
  }
})();

/* Klimaat-tegel: kies een verwarming of airco en bedien die in dezelfde tegel. Verwarming en airco elk op een eigen regel. v1.1.0 */
(() => {
  const COLOR = { cool: '#2b8fe6', heat: '#ef6a2a', dry: '#12a3a8', fan: '#6f7f8f', auto: '#8a63d2', eco: '#3aa856', idle: '#7b8794', off: '#9aa2ab', gone: '#9aa2ab' };
  const ACTION = { cooling: 'cool', heating: 'heat', preheating: 'heat', defrosting: 'heat', drying: 'dry', fan: 'fan', idle: 'idle' };
  const KINDS = {
    nest: { tag: 'nest-thermostat-card', icon: 'mdi:thermostat', height: 184, label: 'Verwarming' },
    airco: { tag: 'airco-card', icon: 'mdi:air-conditioner', height: 248, label: 'Airco' },
  };
  const WORD = { heat: 'verwarmt', cool: 'koelt', dry: 'droogt', fan: 'ventileert' };

  const CSS = `
:host{display:block}
ha-card{box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative;--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
.topw{position:relative}
.tint{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:linear-gradient(120deg,color-mix(in srgb,var(--tc,transparent) 16%,transparent),transparent 62%)}
.hd{position:relative;display:flex;align-items:center;gap:8px;min-width:0;padding:12px 14px 0 14px}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;
  color:var(--pc,var(--secondary-text-color));background:color-mix(in srgb,var(--pc,var(--secondary-text-color)) 15%,transparent)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0}
.zones{position:relative;padding:10px 12px 2px 12px}
.row{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:6px}
.lab{display:flex;align-items:center;gap:4px;margin:0 2px 5px 2px;font-size:11px;line-height:1.2;font-weight:500;color:var(--secondary-text-color)}
.lab ha-icon{--mdc-icon-size:13px;display:flex}
.row+.lab{margin-top:9px}
.zn{position:relative;height:50px;border-radius:12px;background:var(--chip);padding:0 4px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
  --zc:#9aa2ab;transition:transform .1s,background .3s,box-shadow .3s}
.zn:active{transform:scale(.96)}
.zn.act{background:color-mix(in srgb,var(--zc) 16%,transparent)}
.zn.sel{box-shadow:inset 0 0 0 2px var(--zc);background:color-mix(in srgb,var(--zc) 20%,transparent)}
.zn.sel:not(.act){box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--primary-text-color) 55%,transparent);background:color-mix(in srgb,var(--primary-text-color) 9%,transparent)}
.zl{max-width:100%;font-size:11.5px;line-height:1.2;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zn.sel .zl{color:var(--primary-text-color);font-weight:600}
.zv{display:flex;align-items:center;gap:3px;font-size:15px;line-height:1.15;font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums;white-space:nowrap}
.zv ha-icon{--mdc-icon-size:15px;display:flex;color:var(--zc)}
.zn.gone{opacity:.5}
.body{position:relative;transition:height .25s ease;--ha-card-border-width:0px;--ha-card-background:transparent;--ha-card-box-shadow:none;--ha-card-border-radius:0px}
.body>*{display:block;height:100%}
.miss{box-sizing:border-box;height:100%;display:flex;align-items:center;justify-content:center;padding:16px;text-align:center;font-size:13px;color:var(--secondary-text-color)}
@container (max-width:340px){.zl{font-size:10.5px}}
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  class ClimateHubCard extends HTMLElement {
    static getStubConfig() { return { name: 'Klimaat', zones: [] }; }

    setConfig(config) {
      if (!config || !Array.isArray(config.zones) || !config.zones.length) throw new Error('Geef minimaal een zone op (zones: [...])');
      config.zones.forEach((z) => {
        if (!z || !z.entity) throw new Error('Elke zone heeft een entity nodig');
        if (!KINDS[z.kind || 'nest']) throw new Error('Onbekend soort zone: ' + z.kind + ' (kies nest of airco)');
      });
      this._config = { ...config, zones: config.zones.map((z) => ({ kind: 'nest', ...z })) };
      this._store = 'climate-hub:' + this._config.zones.map((z) => z.entity).join(',');
      this._kids = [];
      this._sel = null;
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
      const kid = this._kids && this._kids[this._sel];
      if (kid) kid.hass = hass;
    }

    getCardSize() { return 6; }

    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _kindOf(o) {
      if (!o || o.state === 'unavailable' || o.state === 'unknown') return 'gone';
      if (o.state === 'off') return 'off';
      const a = o.attributes || {};
      const k = ACTION[a.hvac_action];
      if (k && k !== 'idle') return k;
      if (a.preset_mode === 'eco') return 'eco';
      return 'idle';
    }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      const btn = (z, i) => `<button class="zn" type="button" data-i="${i}" title="${esc(KINDS[z.kind].label)}"><span class="zl"></span><span class="zv"><ha-icon icon="${esc(z.icon || KINDS[z.kind].icon)}"></ha-icon><span class="zt"></span></span></button>`;
      const groups = [];
      c.zones.forEach((z, i) => {
        let g = groups.find((x) => x.kind === z.kind);
        if (!g) { g = { kind: z.kind, items: [] }; groups.push(g); }
        g.items.push(i);
      });
      const multi = groups.length > 1;
      const rows = groups.map((g) => {
        const k = KINDS[g.kind];
        const lab = multi ? `<div class="lab"><ha-icon icon="${esc(k.icon)}"></ha-icon><span>${esc(k.label)}</span></div>` : '';
        return `${lab}<div class="row" style="--n:${Math.min(g.items.length, 4)}">${g.items.map((i) => btn(c.zones[i], i)).join('')}</div>`;
      }).join('');
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card>
  <div class="topw"><div class="tint"></div>
  <div class="hd"><div class="name"></div><div class="pill"><span class="dot"></span><span class="pilltxt"></span></div></div>
  <div class="zones">${rows}</div></div>
  <div class="body"></div>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      const zns = [];
      this.shadowRoot.querySelectorAll('.zn').forEach((b) => { zns[+b.dataset.i] = b; });
      this._el = { card: $('ha-card'), name: $('.name'), pillBox: $('.pill'), pill: $('.pilltxt'), body: $('.body'), tint: $('.tint'), zns };
      zns.forEach((b) => b.addEventListener('click', () => this._select(+b.dataset.i, true)));
      this._built = true;
    }

    _select(i, user) {
      if (i === this._sel && this._el.body.firstChild) return;
      this._sel = i;
      if (user) { try { localStorage.setItem(this._store, String(i)); } catch (e) { /* geen opslag beschikbaar */ } }
      this._mount();
      this._key = '';
      this._update();
    }

    _mount() {
      const c = this._config, z = c.zones[this._sel], kind = KINDS[z.kind], body = this._el.body;
      body.style.height = (z.height || kind.height) + 'px';
      let kid = this._kids[this._sel];
      if (!kid) {
        if (customElements.get(kind.tag)) {
          kid = document.createElement(kind.tag);
          const { kind: _k, height: _h, icon: _i, ...cfg } = z;
          try { kid.setConfig(cfg); } catch (err) { kid = null; this._err = String(err && err.message ? err.message : err); }
        }
        if (!kid) {
          kid = document.createElement('div');
          kid.className = 'miss';
          kid.textContent = this._err || `De kaart "${kind.tag}" wordt geladen...`;
          if (!this._err) {
            const idx = this._sel, cfgRef = c;
            customElements.whenDefined(kind.tag).then(() => {
              if (this._config !== cfgRef) return;
              this._kids[idx] = null;
              if (this._sel === idx && this._built) this._mount();
            });
          }
          this._err = null;
        }
        this._kids[this._sel] = kid;
      }
      if (this._hass && 'setConfig' in kid) kid.hass = this._hass;
      body.replaceChildren(kid);
    }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const key = c.zones.map((z) => { const o = h.states[z.entity]; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + this._sel;
      if (this._built && key === this._key) return;
      if (!this._built) this._build();
      const e = this._el;
      const kinds = c.zones.map((z) => this._kindOf(h.states[z.entity]));

      if (this._sel == null) {
        let i = -1;
        try { const s = localStorage.getItem(this._store); if (s != null && c.zones[+s]) i = +s; } catch (err) { /* geen opslag beschikbaar */ }
        if (i < 0) i = kinds.findIndex((k) => WORD[k]);
        if (i < 0) i = kinds.findIndex((k) => k !== 'off' && k !== 'gone');
        this._sel = Math.max(0, i);
        this._mount();
      }
      this._key = c.zones.map((z) => { const o = h.states[z.entity]; return o ? o.state + '|' + o.last_updated : '-'; }).join('~') + '~' + this._sel;

      const active = [];
      c.zones.forEach((z, i) => {
        const o = h.states[z.entity], k = kinds[i], el = e.zns[i];
        const name = z.name || (o && o.attributes.friendly_name) || z.entity;
        const t = o && o.attributes && typeof o.attributes.current_temperature === 'number' ? o.attributes.current_temperature : null;
        el.style.setProperty('--zc', COLOR[k] || COLOR.idle);
        el.classList.toggle('sel', i === this._sel);
        el.classList.toggle('act', !!WORD[k]);
        el.classList.toggle('gone', k === 'gone');
        el.querySelector('.zl').textContent = name;
        el.querySelector('.zt').textContent = t == null ? '–' : t.toLocaleString('nl-NL', { maximumFractionDigits: 1 }) + '°';
        if (WORD[k]) active.push([name, k]);
      });
      const zs = c.zones[this._sel], ks = kinds[this._sel], os = h.states[zs.entity];
      const MODE = { cool: 'cool', heat: 'heat', dry: 'dry', fan_only: 'fan', heat_cool: 'auto', auto: 'auto' };
      const tc = zs.kind === 'airco' ? (ks === 'off' || ks === 'gone' ? null : (WORD[ks] ? COLOR[ks] : COLOR[MODE[os.state]] || COLOR.idle)) : (ks === 'heat' ? COLOR.heat : null);
      e.tint.style.opacity = tc ? '1' : '0';
      if (tc) e.tint.style.setProperty('--tc', tc);
      const on = kinds.filter((k) => k !== 'off' && k !== 'gone').length;
      e.name.textContent = c.name || 'Klimaat';
      e.pill.textContent = active.length === 1 ? `${active[0][0]} ${WORD[active[0][1]]}` : (active.length > 1 ? `${active.length} actief` : (on ? `${on} aan · in rust` : 'Alles uit'));
      if (active.length) e.pillBox.style.setProperty('--pc', active.length === 1 ? COLOR[active[0][1]] : COLOR.heat); else e.pillBox.style.removeProperty('--pc');
    }
  }

  if (!customElements.get('climate-hub-card')) {
    customElements.define('climate-hub-card', ClimateHubCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'climate-hub-card', name: 'Klimaat-tegel', description: 'Kies een verwarming of airco en bedien die in dezelfde tegel.' });
  }
})();

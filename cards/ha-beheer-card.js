/* Beheer HA-tegel: op welke Proxmox-node HA draait, de nodes met CPU/RAM/temperatuur, replicatie, back-up en updates. v1.6.0 */
(() => {
  const OK = '34,160,107', WARN = '245,166,35', OFF = '107,111,119';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const MO = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const hm = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const when = (d) => {
    if (!d || isNaN(d)) return '–';
    const n = new Date(), y = new Date(n); y.setDate(n.getDate() - 1);
    if (d.toDateString() === n.toDateString()) return `vandaag ${hm(d)}`;
    if (d.toDateString() === y.toDateString()) return `gisteren ${hm(d)}`;
    return `${d.getDate()} ${MO[d.getMonth()]} ${hm(d)}`;
  };
  const ago = (sec) => {
    if (sec == null || isNaN(sec)) return '–';
    const m = Math.max(0, Math.round(sec / 60));
    return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} uur` : `${Math.round(m / 1440)} d`;
  };
  const pct = (v) => (v == null || isNaN(v) ? null : Math.max(0, Math.min(100, Math.round(v))));

  const art = (nodes, active, online) => {
    const rows = nodes.slice(0, 3).map((n, i) => {
      const y = 10 + i * 29, on = online(n.id), act = n.id === active;
      const led = act ? (i === 0 ? `rgb(${OK})` : `rgb(${WARN})`) : on ? '#64748b' : '#3a3c41';
      const glow = act ? `<circle cx="79" cy="${y + 12}" r="7" fill="${led}" opacity=".25"/>` : '';
      return `<rect class="box${on ? '' : ' off'}" x="10" y="${y}" width="80" height="24" rx="5"/>
<rect class="vent${on ? '' : ' off'}" x="16" y="${y + 6}" width="34" height="3" rx="1.5"/>
${glow}<circle cx="79" cy="${y + 12}" r="3.5" fill="${led}"/>
<text class="lbl${on ? '' : ' off'}" x="56" y="${y + 15}">${esc(n.id)}</text>`;
    }).join('');
    return `<svg viewBox="0 0 100 104" role="img" aria-label="Proxmox-nodes">${rows}<rect class="base" x="4" y="96" width="92" height="4" rx="2"/></svg>`;
  };

  const CSS = `
:host{display:block}
ha-card{container-type:inline-size;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px 14px 14px 12px;overflow:hidden;position:relative;--sc:${OK};--chip:color-mix(in srgb,var(--secondary-text-color) 12%,transparent)}
ha-card[data-st="warn"]{--sc:${WARN}}
ha-card::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(120deg,rgba(var(--sc),.16),transparent 62%);transition:background .6s}
.top{display:flex;gap:14px;min-height:112px;position:relative}
.art{flex:0 0 auto;height:112px;aspect-ratio:100/104;align-self:center;cursor:pointer}
.art svg{display:block;width:100%;height:100%}
.box{fill:color-mix(in srgb,var(--card-background-color) 82%,var(--primary-text-color));stroke:color-mix(in srgb,var(--secondary-text-color) 45%,transparent);stroke-width:1}
.box.off{opacity:.45}
.vent{fill:color-mix(in srgb,var(--secondary-text-color) 45%,transparent)}.vent.off{opacity:.45}
.lbl{font:600 8px Roboto,sans-serif;fill:var(--secondary-text-color)}.lbl.off{opacity:.5}
.base{fill:color-mix(in srgb,var(--secondary-text-color) 45%,transparent)}
.info{flex:1 1 0;min-width:0;display:flex;flex-direction:column;cursor:pointer}
.head{display:flex;align-items:center;gap:8px;min-width:0}
.name{flex:1 1 auto;min-width:0;font-size:14px;font-weight:500;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{flex:0 0 auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;line-height:1;padding:5px 9px;border-radius:999px;white-space:nowrap;color:rgb(var(--sc));background:rgba(var(--sc),.16)}
.dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.main{flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:4px 0}
.big{font-size:30px;line-height:1.05;font-weight:600;letter-spacing:-.02em;color:var(--primary-text-color)}
.big span{font-size:15px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:6px}
.sub{font-size:12.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nodes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;position:relative}
.nd{border-radius:14px;padding:9px;background:var(--chip);display:flex;flex-direction:column;gap:5px;min-width:0;cursor:pointer}
.nd.off{opacity:.55}
.nh{display:flex;align-items:center;gap:6px;min-width:0}
.nh b{font-size:12.5px;font-weight:600;color:var(--primary-text-color)}
.nh i{font-style:normal;font-size:11px;color:var(--secondary-text-color);margin-left:auto;white-space:nowrap}
.led{width:7px;height:7px;border-radius:50%;background:#64748b;flex:0 0 auto}
.led.on{background:rgb(${OK})}.led.act{background:rgb(var(--sc));box-shadow:0 0 0 3px rgba(var(--sc),.25)}.led.dead{background:rgb(${OFF})}
.kv{display:flex;justify-content:space-between;font-size:11.5px;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
.kv span:first-child{color:var(--secondary-text-color)}
.bar{height:4px;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden}
.bar div{height:100%;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 70%,transparent);transition:width .6s}
.nd.act .bar div{background:rgb(var(--sc))}
.ofl{font-size:11.5px;color:var(--secondary-text-color)}
.tb{position:relative;overflow:visible}
.nd .tb div{background:rgb(var(--tc))!important}
.tb i{position:absolute;top:-2px;width:1px;height:8px}
.tb .t1{background:rgba(245,166,35,.8)}.tb .t2{background:rgba(239,83,80,.9)}
.kv .tv{color:rgb(var(--tc))}
.sec{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--secondary-text-color);margin:2px 0 -4px 2px;position:relative}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:relative}
.st{background:var(--chip);border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:2px;min-width:0;cursor:pointer}
.st span:first-child{font-size:11.5px;color:var(--secondary-text-color)}
.st span:last-child{font-size:12.5px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st .w{color:rgb(${WARN})!important}
.grid>.st:last-child:nth-child(odd){grid-column:1/-1}
.gl{display:flex;flex-direction:column;gap:6px;position:relative}.gl[hidden]{display:none}
.gr{display:flex;align-items:flex-start;gap:10px;background:var(--chip);border-radius:12px;padding:9px 11px;min-width:0;cursor:pointer}
.gr>b{flex:0 0 38px;font-size:12.5px;font-weight:600;line-height:18px;color:var(--primary-text-color)}
.gc{display:flex;flex-wrap:wrap;gap:2px 12px;min-width:0;flex:1 1 auto}
.gv{display:flex;align-items:center;gap:6px;font-size:12.5px;line-height:18px;color:var(--primary-text-color);white-space:nowrap;min-width:0;max-width:100%}
.gv u{text-decoration:none;overflow:hidden;text-overflow:ellipsis}
.gv i{font-style:normal;font-size:11px;color:var(--secondary-text-color)}
.gv.stop{opacity:.55}
.gn{font-size:12px;line-height:18px;color:var(--secondary-text-color)}
.gr:active{transform:scale(.98)}
.note{background:rgba(${WARN},.12);border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.45;color:var(--primary-text-color);position:relative}
.btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;position:relative}
button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;color:inherit;margin:0;background:none;padding:0}
.cb{height:44px;border-radius:12px;background:var(--chip);display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--primary-text-color);transition:transform .1s}
.cb ha-icon{--mdc-icon-size:19px;display:flex;color:var(--secondary-text-color)}
.cb:active,.nd:active,.st:active{transform:scale(.96)}
.ver{font-size:11.5px;color:var(--secondary-text-color);margin:-4px 0 0 2px;position:relative}
.cb.ud,.cb.px{width:100%;position:relative}
@container (max-width:350px){.top{min-height:104px;gap:12px}.art{height:104px}.big{font-size:27px}.nd{padding:8px}}
`;

  class HaBeheerCard extends HTMLElement {
    static getStubConfig() {
      return { node_entity: 'sensor.ha_draait_op_node', nodes_entity: 'sensor.proxmox_nodes_online', nodes: [{ id: 'pve3', model: 'NUC12' }, { id: 'pve1', model: 'NUC6' }, { id: 'pve2', model: 'NUC6' }] };
    }

    setConfig(config) {
      if (!config || !Array.isArray(config.nodes) || !config.nodes.length) throw new Error('Geef de nodes op (nodes: [...])');
      this._config = {
        name: 'Beheer HA',
        node_entity: 'sensor.ha_draait_op_node',
        nodes_entity: 'sensor.proxmox_nodes_online',
        replication_entity: 'sensor.ha_replicatie',
        backup_entity: 'sensor.backup_last_successful_automatic_backup',
        temp_warn: 70,
        temp_alarm: 85,
        cpu_entity: 'sensor.system_monitor_processor_use',
        mem_entity: 'sensor.system_monitor_memory_use',
        disk_use_entity: 'sensor.system_monitor_disk_use_config',
        disk_free_entity: 'sensor.system_monitor_disk_free_config',
        disk_warn: 85,
        coord_link_entity: 'binary_sensor.slzb_mr3u_ethernet',
        zigbee_entity: 'sensor.slzb_mr3u_zigbee_type',
        thread_entity: 'sensor.slzb_mr3u_zigbee_type_2',
        coord_temp_entity: 'sensor.slzb_mr3u_core_chip_temp',
        guests_entity: 'sensor.proxmox_gasten',
        ...config,
      };
      this._built = false;
      this._key = '';
      if (this._hass) this._update();
    }

    set hass(h) { this._hass = h; this._update(); }
    getCardSize() { return 7; }
    getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 9 }; }

    _info(id) { if (id && this._hass.states[id]) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: id } })); }
    _nav(path) { history.pushState(null, '', path); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }

    _build() {
      const c = this._config;
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<ha-card data-st="ok">
  <div class="top"><div class="art"></div><div class="info">
    <div class="head"><div class="name">${esc(c.name)}</div><div class="pill"><span class="dot"></span><span class="pt"></span></div></div>
    <div class="main"><div class="big"></div><div class="sub"></div></div></div></div>
  <div class="nodes">${c.nodes.slice(0, 3).map((n, i) => `<div class="nd" data-i="${i}"></div>`).join('')}</div>
  <div class="note" hidden></div>
  <div class="sec">Status HA</div>
  <div class="grid">
    <div class="st" data-e="mem_entity"><span>HA-VM</span><span class="vm"></span></div>
    <div class="st" data-e="disk_use_entity"><span>HA-opslag</span><span class="dk"></span></div>
    <div class="st" data-e="replication_entity"><span>Replicatie</span><span class="rep"></span></div>
    <div class="st" data-e="backup_entity"><span>Laatste back-up</span><span class="bk"></span></div>
    <div class="st upd"><span>Updates</span><span class="up"></span></div>
    <div class="st" data-e="coord_link_entity"><span class="zl">Zigbee / Thread</span><span class="zt"></span></div>
  </div>
  <div class="ver"></div>
  <button class="cb ud" type="button"><ha-icon icon="mdi:update"></ha-icon>Updates</button>
  <div class="sec gsec" hidden>VM's en containers</div>
  <div class="gl" hidden></div>
  <button class="cb px" type="button"><ha-icon icon="mdi:open-in-new"></ha-icon>Proxmox</button>
</ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._el = { card: $('ha-card'), art: $('.art'), pt: $('.pt'), big: $('.big'), sub: $('.sub'), nds: [...this.shadowRoot.querySelectorAll('.nd')], note: $('.note'), rep: $('.rep'), vm: $('.vm'), dk: $('.dk'), zt: $('.zt'), zl: $('.zl'), gsec: $('.gsec'), gl: $('.gl'), bk: $('.bk'), up: $('.up'), ver: $('.ver') };
      $('.art').addEventListener('click', () => this._info(c.node_entity));
      $('.info').addEventListener('click', () => this._info(c.node_entity));
      this._el.nds.forEach((el) => el.addEventListener('click', () => { const n = c.nodes[+el.dataset.i]; this._info(n.temp || c.nodes_entity); }));
      this.shadowRoot.querySelectorAll('.st[data-e]').forEach((el) => el.addEventListener('click', () => this._info(c[el.dataset.e])));
      $('.upd').addEventListener('click', () => this._nav('/config/updates'));
      $('.gl').addEventListener('click', () => this._info(c.guests_entity));
      $('.ud').addEventListener('click', () => this._nav('/config/updates'));
      $('.px').addEventListener('click', () => {
        const act = this._active(), n = c.nodes.find((x) => x.id === act) || c.nodes.find((x) => x.ip);
        const ip = n && n.ip ? n.ip : (c.nodes.find((x) => x.ip) || {}).ip;
        if (ip) window.open(`https://${ip}:8006`, '_blank', 'noopener');
      });
      this._built = true;
    }

    _active() { const o = this._hass.states[this._config.node_entity]; return o && !['unknown', 'unavailable', 'onbekend'].includes(o.state) ? o.state : null; }

    _update() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      const ups = Object.keys(h.states).filter((id) => id.startsWith('update.') && h.states[id].state === 'on');
      const ids = [c.node_entity, c.nodes_entity, c.replication_entity, c.backup_entity, c.cpu_entity, c.mem_entity, c.disk_use_entity, c.disk_free_entity, c.coord_link_entity, c.zigbee_entity, c.thread_entity, c.coord_temp_entity, c.guests_entity, ...c.nodes.flatMap((n) => [n.temp, n.cpu, n.mem])].filter(Boolean);
      const key = ids.map((id) => { const o = h.states[id]; return o ? o.state + '@' + o.last_updated : '-'; }).join('|') + '|' + ups.length;
      if (this._built && key === this._key) return;
      this._key = key;
      if (!this._built) this._build();
      this._paint(ups);
    }

    _paint(ups) {
      const h = this._hass, c = this._config, e = this._el;
      const nodesObj = h.states[c.nodes_entity];
      const data = nodesObj && Array.isArray(nodesObj.attributes.data) ? nodesObj.attributes.data : [];
      const byId = (id) => data.find((d) => d.node === id);
      const sv = (id) => (id && h.states[id] && !isNaN(parseFloat(h.states[id].state)) ? parseFloat(h.states[id].state) : null);
      const online = (id) => {
        const d = byId(id);
        if (data.length) return !!(d && d.status === 'online');
        const n = c.nodes.find((x) => x.id === id);
        return n && n.cpu ? sv(n.cpu) != null : true;
      };
      const act = this._active(), primary = c.nodes[0].id;
      const nOnline = c.nodes.filter((n) => online(n.id)).length;

      const repObj = h.states[c.replication_entity];
      const jobs = repObj && Array.isArray(repObj.attributes.data) ? repObj.attributes.data : [];
      const repFail = jobs.some((j) => j.fail_count > 0 || j.error);

      const failover = act && act !== primary;
      const warn = failover || nOnline < c.nodes.length || repFail || !act;
      e.card.dataset.st = warn ? 'warn' : 'ok';
      e.pt.textContent = !act ? 'Onbekend' : failover ? 'Failover' : nOnline < c.nodes.length ? 'Node offline' : repFail ? 'Replicatie' : 'Alles in orde';
      e.art.innerHTML = art(c.nodes, act, online);
      const an = c.nodes.find((n) => n.id === act);
      e.big.innerHTML = act ? `${esc(act)}${an && an.model ? `<span>${esc(an.model)}</span>` : ''}` : '–';
      const vm = h.states[c.node_entity];
      const up = vm && vm.attributes.uptime != null ? new Date(Date.now() - vm.attributes.uptime * 1000) : null;
      const off = c.nodes.filter((n) => !online(n.id)).map((n) => n.id);
      e.sub.textContent = `${up ? 'Sinds ' + when(up) : 'HA draait hier'} · ${off.length ? off.join(', ') + ' offline' : `${nOnline}/${c.nodes.length} online`}`;

      c.nodes.slice(0, 3).forEach((n, i) => {
        const el = e.nds[i], d = byId(n.id), on = online(n.id), isAct = n.id === act;
        const job = jobs.find((j) => j.target === n.id);
        const tag = isAct ? 'HA' : job && job.last_sync ? ago(Date.now() / 1000 - job.last_sync) : n.tag || '';
        el.className = 'nd' + (isAct ? ' act' : '') + (on ? '' : ' off');
        if (!on) { el.innerHTML = `<div class="nh"><span class="led dead"></span><b>${esc(n.id)}</b></div><div class="ofl">Offline</div>`; return; }
        const cpu = n.cpu ? pct(sv(n.cpu)) : d && d.maxcpu ? pct(d.cpu * 100) : null;
        const ram = n.mem ? pct(sv(n.mem)) : d && d.maxmem ? pct((d.mem / d.maxmem) * 100) : null;
        const to = n.temp && h.states[n.temp] ? parseFloat(h.states[n.temp].state) : NaN;
        const tc = isNaN(to) ? '160,164,171' : to >= c.temp_alarm ? '239,83,80' : to >= c.temp_warn ? '245,166,35' : '61,220,151';
        el.innerHTML = `<div class="nh"><span class="led ${isAct ? 'act' : 'on'}"></span><b>${esc(n.id)}</b><i>${esc(tag)}</i></div>
<div class="kv"><span>CPU</span><span>${cpu == null ? '–' : cpu + '%'}</span></div><div class="bar"><div style="width:${cpu || 0}%"></div></div>
<div class="kv"><span>RAM</span><span>${ram == null ? '–' : ram + '%'}</span></div><div class="bar"><div style="width:${ram || 0}%"></div></div>
${n.temp ? `<div class="kv" style="--tc:${tc}"><span>Temp</span><span class="tv">${isNaN(to) ? '–' : Math.round(to) + ' °C'}</span></div><div class="bar tb" style="--tc:${tc}"><div style="width:${isNaN(to) ? 0 : pct(to)}%"></div><i class="t1" style="left:${c.temp_warn}%"></i><i class="t2" style="left:${c.temp_alarm}%"></i></div>` : ''}`;
      });

      const gObj = c.guests_entity ? h.states[c.guests_entity] : null;
      const guests = gObj && Array.isArray(gObj.attributes.data) ? gObj.attributes.data.filter((g) => !g.template && (g.type === 'qemu' || g.type === 'lxc')) : null;
      e.gsec.hidden = e.gl.hidden = !guests;
      if (guests) {
        const order = [...c.nodes.map((n) => n.id), ...guests.map((g) => g.node).filter((x) => x && !c.nodes.some((n) => n.id === x))].filter((x, i, a) => a.indexOf(x) === i);
        e.gl.innerHTML = order.map((nid) => {
          const list = guests.filter((g) => g.node === nid).sort((a, b) => a.vmid - b.vmid);
          const chips = list.length ? list.map((g) => { const run = g.status === 'running'; return `<span class="gv${run ? '' : ' stop'}"><span class="led${run ? ' on' : ''}"></span><u>${esc(g.name || 'vm ' + g.vmid)}</u><i>${esc(g.vmid)} · ${g.type === 'lxc' ? 'CT' : 'VM'}${run ? '' : ' · uit'}</i></span>`; }).join('') : '<span class="gn">Geen</span>';
          return `<div class="gr"><b>${esc(nid)}</b><div class="gc">${chips}</div></div>`;
        }).join('');
      }

      if (failover) {
        e.note.hidden = false;
        e.note.innerHTML = `HA draait op <b>${esc(act)}</b> in plaats van <b>${esc(primary)}</b>. Komt ${esc(primary)} terug, dan verhuist HA vanzelf terug.`;
      } else e.note.hidden = true;

      const now = Date.now() / 1000;
      e.rep.textContent = jobs.length ? jobs.map((j) => `${j.target} ${j.fail_count > 0 || j.error ? 'fout' : ago(now - j.last_sync)}`).join(' · ') : '–';
      e.rep.className = repFail ? 'rep w' : 'rep';
      const cpuS = h.states[c.cpu_entity], memS = h.states[c.mem_entity];
      const memGb = memS ? parseFloat(memS.state) / (String(memS.attributes.unit_of_measurement || '').toLowerCase().startsWith('g') ? 1 : 1024) : NaN;
      const maxGb = vm && vm.attributes.maxmem ? vm.attributes.maxmem / 1073741824 : c.vm_ram_gb || null;
      e.vm.textContent = `CPU ${cpuS ? Math.round(parseFloat(cpuS.state)) + '%' : '–'} · RAM ${isNaN(memGb) ? '–' : memGb.toFixed(1).replace('.', ',')}${maxGb ? ' / ' + Math.round(maxGb) : ''} GB`;
      const gib = (st) => { if (!st || isNaN(parseFloat(st.state))) return NaN; const u = String(st.attributes.unit_of_measurement || '').toLowerCase(); const v = parseFloat(st.state); return u.startsWith('m') ? v / 1024 : u.startsWith('t') ? v * 1024 : v; };
      const dUse = gib(h.states[c.disk_use_entity]), dFree = gib(h.states[c.disk_free_entity]);
      const dTot = dUse + dFree, dPct = dTot > 0 ? (dUse / dTot) * 100 : NaN;
      const f1 = (x) => x.toFixed(1).replace('.', ',');
      e.dk.textContent = isNaN(dUse) ? '–' : `${f1(dUse)}${isNaN(dFree) ? '' : ' / ' + Math.round(dTot)} GB${isNaN(dPct) ? '' : ' (' + Math.round(dPct) + '%)'}`;
      e.dk.className = !isNaN(dPct) && dPct >= c.disk_warn ? 'dk w' : 'dk';
      const okS = (id) => { const st = h.states[id]; return !!st && !['unavailable', 'unknown'].includes(st.state); };
      const link = h.states[c.coord_link_entity];
      const linkOk = !!link && link.state === 'on';
      const zOk = linkOk && okS(c.zigbee_entity), tOk = linkOk && okS(c.thread_entity);
      const ct = h.states[c.coord_temp_entity] ? parseFloat(h.states[c.coord_temp_entity].state) : NaN;
      e.zt.textContent = !link ? '–' : !linkOk ? 'Coördinator offline' : `Zigbee ${zOk ? '✓' : '✗'} · Thread ${tOk ? '✓' : '✗'}`;
      e.zl.textContent = 'Zigbee / Thread' + (linkOk && !isNaN(ct) ? ' · ' + Math.round(ct) + ' °C' : '');
      e.zt.className = link && (!linkOk || !zOk || !tOk) ? 'zt w' : 'zt';
      const bk = h.states[c.backup_entity];
      const bd = bk ? new Date(bk.state) : null;
      e.bk.textContent = bd && !isNaN(bd) ? when(bd).replace(/^./, (x) => x.toUpperCase()) : '–';
      e.bk.className = bd && !isNaN(bd) && Date.now() - bd > 2 * 86400000 ? 'bk w' : 'bk';
      e.up.textContent = ups.length ? `${ups.length} beschikbaar` : 'Alles bijgewerkt';
      e.up.className = ups.length ? 'up w' : 'up';
      const core = h.states['update.home_assistant_core_update'], os = h.states['update.home_assistant_operating_system_update'];
      e.ver.textContent = [core && core.attributes.installed_version ? 'Core ' + core.attributes.installed_version : '', os && os.attributes.installed_version ? 'OS ' + os.attributes.installed_version : ''].filter(Boolean).join(' · ');
    }
  }

  if (!customElements.get('ha-beheer-card')) {
    customElements.define('ha-beheer-card', HaBeheerCard);
    window.customCards = window.customCards || [];
    window.customCards.push({ type: 'ha-beheer-card', name: 'Beheer HA-tegel', description: 'Op welke Proxmox-node HA draait, met nodes, replicatie, back-up en updates.' });
  }
})();

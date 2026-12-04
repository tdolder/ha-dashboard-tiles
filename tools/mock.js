// Nagebootste Home Assistant voor de schermafbeeldingen
(() => {
const NOW = Date.now(), iso = (ms) => new Date(NOW + ms).toISOString(), H = 3600e3, M = 60e3;
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const title = (id) => id.split('.')[1].replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
// cameraplaatje: eenvoudige getekende oprit
const cam = (hue) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},45%,70%)"/><stop offset="1" stop-color="hsl(${hue},30%,88%)"/></linearGradient></defs><rect width="320" height="180" fill="url(#s)"/><path d="M0 120L320 105V180H0Z" fill="#7d8a6a"/><path d="M120 180L170 108H210L250 180Z" fill="#9a9a96"/><rect x="20" y="60" width="90" height="62" fill="#c9b9a3"/><path d="M14 62L65 30L116 62Z" fill="#8a4b3a"/><rect x="48" y="86" width="30" height="36" fill="#5b4636"/><rect x="230" y="70" width="70" height="44" fill="#d8d3cb"/><circle cx="270" cy="40" r="14" fill="#fff6c8" opacity=".8"/></svg>`);
function guess(id) {
  const [d, n] = id.split('.'), h = hash(id), A = { friendly_name: title(id) };
  const kw = (re) => re.test(n);
  switch (d) {
    case 'light': return ['on', { ...A, brightness: 120 + (h % 120), supported_color_modes: ['brightness'] }];
    case 'switch': case 'input_boolean': return [h % 3 ? 'off' : 'on', A];
    case 'cover': return ['open', { ...A, current_position: 100 }];
    case 'lock': return ['locked', A];
    case 'binary_sensor': return ['off', { ...A, device_class: kw(/door|deur|raam|window/) ? 'door' : kw(/motion|beweging/) ? 'motion' : undefined }];
    case 'climate': return ['heat', { ...A, current_temperature: 20.4, temperature: 21, hvac_modes: ['off', 'heat', 'cool', 'auto', 'dry', 'fan_only'], fan_modes: ['auto', 'low', 'medium', 'high'], fan_mode: 'auto', preset_modes: ['none', 'eco'], preset_mode: 'none', min_temp: 9, max_temp: 30 }];
    case 'camera': return ['idle', { ...A, entity_picture: cam(200 + h % 40) }];
    case 'person': return ['home', A];
    case 'device_tracker': return ['home', { ...A, source_type: 'gps' }];
    case 'button': return ['unknown', A];
    case 'scene': return ['unknown', A];
    case 'automation': return ['on', { ...A, last_triggered: iso(-2 * H), current: 0 }];
    case 'timer': return ['idle', { ...A, duration: '0:20:00' }];
    case 'number': return [kw(/position/) ? '35' : '50', { ...A, min: 0, max: 100 }];
    case 'input_number': return ['20', { ...A, min: 0, max: 100 }];
    case 'select': case 'input_select': return ['off', { ...A, options: ['off'] }];
    case 'media_player': return ['idle', { ...A, volume_level: .3 }];
    case 'calendar': return ['off', A];
    case 'update': return ['off', { ...A, installed_version: '2026.12.0', latest_version: '2026.12.0' }];
  }
  const U = (u, v) => [String(v), { ...A, unit_of_measurement: u }];
  if (kw(/batter|battery/) && !kw(/power|energy/)) return U('%', 55 + h % 45);
  if (kw(/temp/)) return U('°C', 20 + (h % 30) / 10);
  if (kw(/humid|vocht/)) return U('%', 52 + h % 8);
  if (kw(/power|vermogen/)) return U('W', 300 + h % 900);
  if (kw(/energy|energie/)) return U('kWh', (h % 90) / 10);
  if (kw(/illumin|licht|lux/)) return U('lx', 120 + h % 300);
  return ['unknown', A];
}
window.mkHass = (over, opt = {}) => {
  const store = {};
  const states = new Proxy(store, { get(t, id) { if (typeof id !== 'string' || !id.includes('.')) return t[id];
      if (!(id in t)) { if (over[id] === null) return undefined; const [s, a] = guess(id); t[id] = { entity_id: id, state: s, attributes: a, last_changed: iso(-25 * M), last_updated: iso(-25 * M) }; }
      return t[id]; } });
  for (const [id, v] of Object.entries(over)) { if (v === null) continue; const [s, a] = Array.isArray(v) ? v : [v, {}]; const base = guess(id); store[id] = { entity_id: id, state: String(s), attributes: { ...base[1], ...a }, last_changed: iso(-(a && a._ago || 25) * M), last_updated: iso(-25 * M) }; }
  return { states, callService: () => Promise.resolve(), callWS: async (m) => (opt.ws ? opt.ws(m) : {}), callApi: async (meth, path) => (opt.api ? opt.api(path) : []),
    connection: { subscribeMessage: async (cb, msg) => { setTimeout(() => cb({ forecast: opt.forecast ? opt.forecast(msg.forecast_type) : [] }), 30); return () => {}; } },
    locale: { language: 'nl', number_format: 'language' }, language: 'nl', config: { unit_system: { temperature: '°C', length: 'km' }, time_zone: 'Europe/Amsterdam' },
    hassUrl: (p) => p, formatEntityState: (o) => (opt.fmt && opt.fmt[o.state]) || o.state, entities: opt.entities || {}, themes: { darkMode: !!opt.dark }, user: { is_admin: true, name: 'Demo' } };
};
window.T = { NOW, iso, H, M };
})();

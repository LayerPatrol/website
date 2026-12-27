// Splunk RUM, loaded only after the visitor accepts.
const { realm, token } = document.currentScript.dataset;
const panel = document.querySelector('.consent'), KEY = 'usage';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const save = value => { try { localStorage.setItem(KEY, value); } catch { /* asks again next time */ } };

function start() {
  const s = document.createElement('script');
  s.src = 'https://cdn.observability.splunkcloud.com/o11y-gdi-rum/v3.3.0/splunk-otel-web.js';
  s.integrity = 'sha384-OG01afcuuCbYXNxaOoclhJ2meVx473VbyCdI6VyrNMW98YWzcEOaHYpPVfJFRM87';
  s.crossOrigin = 'anonymous';
  s.onload = () => {
    if (read() === 'no') return;
    SplunkRum.init({ realm, rumAccessToken: token, applicationName: 'layerpatrol-website', deploymentEnvironment: 'production', user: { trackingMode: 'noTracking' }, privacy: { maskAllText: true } });
    const tracer = SplunkRum.provider.getTracer('shop');
    const send = (name, detail = {}) => {
      const attributes = { 'workflow.name': name, 'shop.language': document.documentElement.lang };
      for (const [k, value] of Object.entries(detail)) attributes[`shop.${k}`] = value;
      tracer.startSpan(name, { attributes }).end();
    };
    document.addEventListener('shop', ({ detail: { name, ...rest } }) => send(name, rest));
    document.querySelector('nav a').addEventListener('click', () => send('shop.language_switch'));
  };
  document.head.append(s);
}
function stop() {
  window.SplunkRum?.deinit?.();
  for (const name of ['_splunk_rum_sid', '_splunk_rum_user_anonymous'])
    for (const domain of ['', `; domain=${location.hostname}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
}
panel.addEventListener('click', ({ target }) => {
  const choice = target.closest('button')?.value;
  if (!choice) return;
  const before = read();
  save(choice);
  panel.hidden = true;
  if (choice === 'yes' && !window.SplunkRum) start();
  else if (choice === 'yes' && before !== 'yes') location.reload();
  if (choice === 'no') stop();
});
document.querySelector('#choices').addEventListener('click', () => { panel.hidden = false; panel.focus(); });
if (read() === 'yes') start(); else if (read() !== 'no') panel.hidden = false;

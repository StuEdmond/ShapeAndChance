/* Shape & Chance offline support. BUILD and CORE are filled in by build.sh.
   Pages and code: newest from the network, saved copy when offline. Pictures, fonts and sound: saved copy first. */
const BUILD = 'ee29908452cb', CORE = ["/","/bank.js","/extras.js","/figs.js","/fonts.css","/labs.js","/manifest.webmanifest","/parents.js","/puppet.js","/quest.js","/s80.js","/site.js","/study.js","/tutor-core.js","/tutor.js","/views.css","/views.js","/why.js","/words.js","/stories/algebra.js","/stories/geometry.js","/stories/number.js","/stories/probability.js","/stories/ratio.js","/stories/statistics.js"], MEDIA = 'sc-media-v1', APP = 'sc-app-' + BUILD;
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sc-app-') && n !== APP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || r.headers.has('range')) return;
  const keep = (n, res) => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(n).then(x => x.put(r, c)).catch(() => {}); } return res; };
  if (/^\/(aud|art|fonts)\//.test(u.pathname)) {
    /* saved copy straight away, refreshed quietly for next time */
    e.respondWith(caches.match(r).then(hit => { const net = fetch(r).then(x => keep(MEDIA, x)); if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net; })); return;
  }
  e.respondWith(fetch(r).then(x => keep(APP, x)).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || (r.mode === 'navigate' ? caches.match('/') : Response.error()))));
});

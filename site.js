/* Website only: offline support, and the bits that only make sense on the website. */
(function () {
  'use strict';
  document.querySelectorAll('.webonly').forEach(e => { e.hidden = false; });
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  const b = document.getElementById('offBtn'), m = document.getElementById('offMsg'); if (!b) return;
  b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      const list = await (await fetch('offline.json')).json(), c = await caches.open('sc-media-v1'); let n = 0, bad = 0;
      const one = async u => { try { if (!(await c.match(u))) await c.add(u); } catch (e) { bad++; } n++; m.textContent = `Saving… ${Math.round(n / list.length * 100)}%`; };
      const q = [...list]; await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) await one(q.shift()); }));
      m.textContent = bad ? `${bad} of ${list.length} files didn’t save. Check your connection and space, then try again.` : 'Saved. Every episode now works without the internet, apart from the short key-idea videos.';
    } catch (e) { m.textContent = 'That didn’t work. Check your connection and try again.'; }
    b.disabled = false;
  });
})();

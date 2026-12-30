// 识字乐园离线缓存：第一次打开后把网页存在手机里，之后秒开；
// 每次打开时在后台检查新版，下次打开就是新版。
const CACHE = 'shizi-leyuan-v1';
const PAGE = './';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([PAGE])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const key = isPage ? PAGE : req;
      const cached = await c.match(key);
      const fresh = fetch(req).then(res => {
        if (res && res.ok) c.put(key, res.clone());
        return res;
      }).catch(() => cached);
      return cached || fresh;
    })
  );
});

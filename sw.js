// 콤비 펫 런 service worker: 게임 파일을 미리 저장해 두고 인터넷 없이도 실행되게 합니다.
// (두 기기 연결은 방을 만들고 들어갈 때만 인터넷이 필요해요. 한 기기로 둘이 하기는 인터넷 없이 돼요.)
// 게임을 고친 뒤에는 VERSION을 올려야 새 버전이 받아집니다.
const VERSION = 'kongkong-combo-v4';
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(req, {ignoreSearch: true}).then(hit => {
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || net.then(res => res || (req.mode === 'navigate' ? c.match('./index.html') : new Response('', {status: 504})));
  })));
});

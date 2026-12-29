/* GYM 서비스워커 — 앱 셸·자세 사진은 미리 캐시, 기구 사진은 처음 볼 때 캐시 (오프라인 지원) */
importScripts('./remind.js');
const CACHE = 'gym-v4';
const IMGC = 'gym-img-v1';
const SHELL = [
  './',
  './index.html',
  './remind.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/badge.png',
  './img/f_bbincline_0.webp',
  './img/f_bbincline_1.webp',
  './img/f_pulldown_0.webp',
  './img/f_pulldown_1.webp',
  './img/f_pullup_0.webp',
  './img/f_pullup_1.webp',
  './img/f_rdl_0.webp',
  './img/f_rdl_1.webp',
  './img/f_row_0.webp',
  './img/f_row_1.webp',
  './img/f_tbar_0.webp',
  './img/f_tbar_1.webp',
  './img/f_triext_0.webp',
  './img/f_triext_1.webp',
  './img/f_butterfly_0.webp',
  './img/f_butterfly_1.webp',
  './img/f_calf_0.webp',
  './img/f_calf_1.webp',
  './img/f_dbpress_0.webp',
  './img/f_dbpress_1.webp',
  './img/f_crunch_0.webp',
  './img/f_crunch_1.webp',
  './img/f_curl_0.webp',
  './img/f_curl_1.webp',
  './img/f_highrow_0.webp',
  './img/f_highrow_1.webp',
  './img/f_hipthrust_0.webp',
  './img/f_hipthrust_1.webp',
  './img/f_incline_0.webp',
  './img/f_incline_1.webp',
  './img/f_isorow_0.webp',
  './img/f_isorow_1.webp',
  './img/f_lateral_0.webp',
  './img/f_lateral_1.webp',
  './img/f_legcurl_0.webp',
  './img/f_legcurl_1.webp',
  './img/f_legext_0.webp',
  './img/f_legext_1.webp',
  './img/f_legpress_0.webp',
  './img/f_legpress_1.webp',
  './img/f_pushdown_0.webp',
  './img/f_pushdown_1.webp',
  './img/f_reversefly_0.webp',
  './img/f_reversefly_1.webp',
  './img/f_shoulder_0.webp',
  './img/f_shoulder_1.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== IMGC).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 기구 사진(짐박스 이미지 서버): 캐시 우선
  if (url.hostname === 'gymboxx-images-prod.supp.fitness') {
    e.respondWith(caches.open(IMGC).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // 앱 셸: 네트워크 우선(항상 최신), 실패 시 캐시
  e.respondWith(
    fetch(req)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});

/* 할 일 알림: 크롬이 하루 한 번쯤 깨워 주면(periodicsync) 남은 할 일이 있을 때만 하나로 묶어 보여요. 몸무게 숫자는 넣지 않아요 */
async function remind(test) {
  const G = self.GymRemind, now = new Date(), st = await G.kget('state'), list = G.due(st, now);
  if (!test) {
    const h = now.getHours();
    if (h < 8 || h >= 22 || !st || !st.nt || !list.length) return;
    if (await G.kget('last') === G.iso(now)) return;
    const open = await self.clients.matchAll({ type: 'window' });
    if (open.some(c => c.visibilityState === 'visible')) return;
  }
  const a = list[0] || { t: '테스트 알림이에요', s: '지금은 남은 할 일이 없어요' };
  const body = list.length > 1 ? list.slice(1).map(x => x.t).join('\n') : a.s;
  await self.registration.showNotification(a.t, {
    body, tag: test ? 'gym-test' : G.TAG, icon: './icons/icon-192.png', badge: './icons/badge.png', lang: 'ko'
  });
  if (!test) await G.kput('last', G.iso(now));
}
self.addEventListener('periodicsync', e => { if (e.tag === self.GymRemind.TAG) e.waitUntil(remind(false)); });
self.addEventListener('message', e => { if (e.data && e.data.t === 'test') e.waitUntil(remind(true)); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => {
    const c = cs[0];
    if (!c) return self.clients.openWindow('./#home');
    c.postMessage({ go: 'home' });
    return c.focus();
  }));
});

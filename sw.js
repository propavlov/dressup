'use strict';
// Офлайн для iPad: при установке кладет всю игру в кэш, дальше отдает файлы оттуда.
// Список и версию переписывает tools/sync_index.py, руками не править.
// Новая версия на сервере = новый sw.js: он докачивает файлы и стирает старый кэш.
const VERSION = 'dressup-2cdcc8c1';
const FILES = [
  './',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'css/game.css?v=855af128',
  'js/core.js?v=781082c9',
  'js/raster.js?v=b3f1b776',
  'assets/under.js?v=49f43a3e',
  'assets/pet.js?v=93a8b9a9',
  'assets/base.js?v=a29d78d9',
  'assets/items/backpack.js?v=7279f62f',
  'assets/items/basket.js?v=acec99af',
  'assets/items/beanie.js?v=36392c04',
  'assets/items/beret.js?v=1cf7b6cd',
  'assets/items/blouse.js?v=a938f60e',
  'assets/items/bob.js?v=37996d62',
  'assets/items/bow.js?v=d1b725b2',
  'assets/items/bracelet.js?v=7ca612cc',
  'assets/items/braid.js?v=92aa11d4',
  'assets/items/braids.js?v=1d33095e',
  'assets/items/buns.js?v=f93e7d9d',
  'assets/items/cap.js?v=1517ab3f',
  'assets/items/cardigan.js?v=9328d6e2',
  'assets/items/cathat.js?v=21c8139d',
  'assets/items/clutch.js?v=575661b2',
  'assets/items/coat.js?v=39ada94e',
  'assets/items/crossbag.js?v=2f0a5021',
  'assets/items/curls.js?v=b069e2f0',
  'assets/items/denimjacket.js?v=c2302b3a',
  'assets/items/earrings.js?v=5e9a6055',
  'assets/items/flats.js?v=316f4e3d',
  'assets/items/furcoat.js?v=000e6902',
  'assets/items/handbag.js?v=ff9ef8d2',
  'assets/items/headband.js?v=298326e5',
  'assets/items/heartbag.js?v=48c80693',
  'assets/items/hoodie.js?v=5ae6895a',
  'assets/items/jeans.js?v=2b52ebc0',
  'assets/items/jumpsuit.js?v=e24a145d',
  'assets/items/kneesocks.js?v=b07639a3',
  'assets/items/leggings.js?v=d58c7526',
  'assets/items/longhair.js?v=32182f98',
  'assets/items/longsleeve.js?v=2f2c287f',
  'assets/items/mittens.js?v=8deb03ed',
  'assets/items/necklace.js?v=411dc121',
  'assets/items/overalls.js?v=2275d2b8',
  'assets/items/pajamas.js?v=4cb17ad0',
  'assets/items/partydress.js?v=b777fb78',
  'assets/items/pet-beanie.js?v=4979f68c',
  'assets/items/pet-bow.js?v=0b09ba4a',
  'assets/items/pet-collar.js?v=347a9476',
  'assets/items/pet-crown.js?v=13012f18',
  'assets/items/pet-raincoat.js?v=5de83a1b',
  'assets/items/pet-scarf.js?v=83cfeb5c',
  'assets/items/pet-sunglasses.js?v=7c8efe47',
  'assets/items/pet-sweater.js?v=a932a092',
  'assets/items/pigtails.js?v=230540e4',
  'assets/items/ponytail.js?v=9d01629a',
  'assets/items/puffer.js?v=c6869805',
  'assets/items/rainboots.js?v=6e1f24a5',
  'assets/items/raincoat.js?v=34b98412',
  'assets/items/romper.js?v=a4e4eb8a',
  'assets/items/sandals.js?v=674020fb',
  'assets/items/scarf.js?v=fb0209ed',
  'assets/items/shorts.js?v=fa60f43f',
  'assets/items/skirt.js?v=8c9d8e20',
  'assets/items/slippers.js?v=cfec2070',
  'assets/items/sneakers.js?v=a50d6a4d',
  'assets/items/snowsuit.js?v=60c5c774',
  'assets/items/socks.js?v=b18f0319',
  'assets/items/sundress.js?v=120137f1',
  'assets/items/sunglasses.js?v=e28521cb',
  'assets/items/sunhat.js?v=6206ca4d',
  'assets/items/sweater.js?v=c717a70c',
  'assets/items/swimsuit.js?v=d0d38272',
  'assets/items/tights.js?v=40906340',
  'assets/items/tshirt.js?v=742c130b',
  'assets/items/tshirtdress.js?v=017c2de0',
  'assets/items/tutu.js?v=e41ce0a8',
  'assets/items/winterboots.js?v=9070db9c',
  'js/wardrobe.js?v=5142e1d8',
  'js/scenes.js?v=9f062cd5',
  'js/audio.js?v=1089853b',
  'js/game.js?v=e8240ce8',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './' : req;
  e.respondWith(caches.open(VERSION).then((c) => c.match(key).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && req.mode !== 'navigate') c.put(req, res.clone());
    return res;
  }))));
});

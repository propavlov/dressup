'use strict';
// Офлайн для iPad: при установке кладет всю игру в кэш, дальше отдает файлы оттуда.
// Список и версию переписывает tools/sync_index.py, руками не править.
// Новая версия на сервере = новый sw.js: он докачивает файлы и стирает старый кэш.
const VERSION = 'dressup-e306adec';
const FILES = [
  './',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'css/game.css?v=855af128',
  'js/core.js?v=781082c9',
  'js/raster.js?v=7a7faca9',
  'assets/under.js?v=49f43a3e',
  'assets/pet.js?v=93a8b9a9',
  'assets/base.js?v=a29d78d9',
  'assets/items/backpack.js?v=17549d8f',
  'assets/items/basket.js?v=16846c81',
  'assets/items/beanie.js?v=b4eee183',
  'assets/items/beret.js?v=d247a0fe',
  'assets/items/blouse.js?v=490d8c84',
  'assets/items/bob.js?v=6468df45',
  'assets/items/bow.js?v=5afead03',
  'assets/items/bracelet.js?v=7ca612cc',
  'assets/items/braid.js?v=d230ebf8',
  'assets/items/braids.js?v=1cef22e1',
  'assets/items/buns.js?v=3e44703a',
  'assets/items/cap.js?v=75f56ce0',
  'assets/items/cardigan.js?v=646347ce',
  'assets/items/cathat.js?v=cef27663',
  'assets/items/clutch.js?v=f18a10a2',
  'assets/items/coat.js?v=a05439a6',
  'assets/items/crossbag.js?v=f39505b7',
  'assets/items/curls.js?v=108ae6d4',
  'assets/items/denimjacket.js?v=e617f3bc',
  'assets/items/earrings.js?v=5e9a6055',
  'assets/items/flats.js?v=836e2121',
  'assets/items/furcoat.js?v=b9aa8c79',
  'assets/items/handbag.js?v=42e10cc9',
  'assets/items/headband.js?v=749d8f54',
  'assets/items/heartbag.js?v=e7303cc7',
  'assets/items/hoodie.js?v=fa7671ad',
  'assets/items/jeans.js?v=39828865',
  'assets/items/jumpsuit.js?v=29cf799f',
  'assets/items/kneesocks.js?v=fc9ed622',
  'assets/items/leggings.js?v=1b610c5a',
  'assets/items/longhair.js?v=73ec3898',
  'assets/items/longsleeve.js?v=c02526d5',
  'assets/items/mittens.js?v=c1fe416e',
  'assets/items/necklace.js?v=411dc121',
  'assets/items/overalls.js?v=7ccd9da2',
  'assets/items/pajamas.js?v=90f8279a',
  'assets/items/partydress.js?v=41bcba1f',
  'assets/items/pet-beanie.js?v=bb5f3f3d',
  'assets/items/pet-bow.js?v=d5ed980a',
  'assets/items/pet-collar.js?v=645457a0',
  'assets/items/pet-crown.js?v=5c7cf633',
  'assets/items/pet-raincoat.js?v=a3165c4e',
  'assets/items/pet-scarf.js?v=1ed96331',
  'assets/items/pet-sunglasses.js?v=a47bab43',
  'assets/items/pet-sweater.js?v=ec8ebea9',
  'assets/items/pigtails.js?v=b916e80c',
  'assets/items/ponytail.js?v=240b64ad',
  'assets/items/puffer.js?v=c3bc5a09',
  'assets/items/rainboots.js?v=fee35048',
  'assets/items/raincoat.js?v=1c012007',
  'assets/items/romper.js?v=236288d1',
  'assets/items/sandals.js?v=a0a11ec2',
  'assets/items/scarf.js?v=320dc667',
  'assets/items/shorts.js?v=31dd6321',
  'assets/items/skirt.js?v=da8ad313',
  'assets/items/slippers.js?v=6ade4b61',
  'assets/items/sneakers.js?v=a50d6a4d',
  'assets/items/snowsuit.js?v=a02e9cea',
  'assets/items/socks.js?v=f8b5e5af',
  'assets/items/sundress.js?v=dc8081c4',
  'assets/items/sunglasses.js?v=9094a879',
  'assets/items/sunhat.js?v=42c75290',
  'assets/items/sweater.js?v=9ecd862a',
  'assets/items/swimsuit.js?v=50a82fe0',
  'assets/items/tights.js?v=3b8f2497',
  'assets/items/tshirt.js?v=349f237b',
  'assets/items/tshirtdress.js?v=f966a957',
  'assets/items/tutu.js?v=ca9ef016',
  'assets/items/winterboots.js?v=e080a63a',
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

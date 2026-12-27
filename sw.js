// Offline support. VERSION and FILES are written by tools/stamp.mjs; run `npm run stamp` after any change.
const VERSION = 'bcd14769f3';
const FILES = ["./","index.html","styles.css","manifest.json","src/arcade.js","src/art.js","src/audio.js","src/battle.js","src/cast.js","src/core.js","src/cues.js","src/dodge.js","src/dreams.js","src/enemies.js","src/foes-friday.js","src/foes-monday.js","src/foes-weekend.js","src/friday-art.js","src/friday.js","src/friends.js","src/furniture.js","src/gfx.js","src/home.js","src/interlude.js","src/journal.js","src/main.js","src/mainstreet.js","src/monday.js","src/names.js","src/naming.js","src/night2.js","src/phone.js","src/plate-kit.js","src/plates-friday.js","src/plates-weekend.js","src/plates.js","src/props.js","src/richtext.js","src/rituals.js","src/roomkit.js","src/rooms.js","src/rules.js","src/saturday.js","src/screens.js","src/stages.js","src/state.js","src/storybook.js","src/sunday.js","src/thursday-art.js","src/touch.js","src/town.js","src/toys.js","src/ui.js","src/version.js","src/voices.js","src/weekend-art.js","src/wickett.js","src/world.js","fonts/patrick-hand.woff2","icons/apple-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png"];
const CACHE = 'quiet-hours-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('quiet-hours-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  }));
});

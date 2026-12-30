/*
 * Praca bez internetu. Gra otwiera się od razu z pamięci, a chwilę później sprawdza w tle, czy na serwerze są nowsze
 * pliki. Gdy są, mówi o tym stronie, a ta wczytuje je przy najbliższym powrocie do sali. Listą plików są odnośniki
 * z index.html, więc nie trzeba jej tu powtarzać.
 */
const CACHE = 'candlelight'; // na tej samej domenie są inne gry ze swoją pamięcią, cudzych nie ruszamy
const PAGE = './';

/** Pobiera plik do końca. Bez czytania treści połączenia zostają zajęte i przy tylu plikach naraz wszystko staje. */
async function get(path) {
  const response = await fetch(path, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return new Response(await response.blob(), { headers: { 'Content-Type': response.headers.get('Content-Type') || '' } });
}

/** Czy w pamięci leży już dokładnie ta sama treść. */
async function same(cache, path, file) {
  const old = await cache.match(path);
  if (!old) return false;
  const [a, b] = (await Promise.all([old.arrayBuffer(), file.clone().arrayBuffer()])).map((buffer) => new Uint8Array(buffer));
  return a.length === b.length && a.every((byte, i) => byte === b[i]);
}

/**
 * Strona w wersji do pamięci: adres każdego modułu dostaje odcisk całego wydania. Safari trzyma moduły wczytane przez
 * modulepreload, dopóki żyje karta, więc bez tego po aktualizacji uruchamiałoby starą grę, choćby ją odświeżać. Wczytywanie
 * z wyprzedzeniem jest potrzebne tylko w sieci, z pamięci i tak idzie od razu.
 */
async function stamp(html, paths, files) {
  const all = await new Blob(await Promise.all(files.map((file) => file.clone().blob()))).arrayBuffer();
  const mark = [...new Uint8Array(await crypto.subtle.digest('SHA-256', all))].slice(0, 4).map((byte) => byte.toString(16).padStart(2, '0')).join('');
  const imports = Object.fromEntries(paths.filter((path) => path.endsWith('.js')).map((path) => [`./${path}`, `./${path}?${mark}`]));
  return html.replace('<meta charset="utf-8">', `$&\n<script type="importmap">${JSON.stringify({ imports })}</script>`)
    .replaceAll('rel="modulepreload"', 'rel="module"').replace('src="js/main.js"', `src="js/main.js?${mark}"`);
}

/** Pobiera wszystko naraz i dopiero cały komplet zapisuje, żeby stary plik nie spotkał się z nowym. */
async function refresh() {
  const live = await get(PAGE), html = await live.text();
  const links = [...html.matchAll(/(?:href|src)="([^":]+)"/g)].map(([, path]) => path); // z dwukropkiem to obce adresy
  const paths = [...new Set(links)], files = await Promise.all(paths.map(get)), cache = await caches.open(CACHE), before = await cache.keys();
  const page = new Response(await stamp(html, paths, files), { headers: live.headers });
  const all = [[PAGE, page], ...paths.map((path, i) => [path, files[i]])], kept = await Promise.all(all.map(([path, file]) => same(cache, path, file)));
  await Promise.all(all.map(([path, file], i) => kept[i] || cache.put(path, file)));
  const used = new Set(all.map(([path]) => new URL(path, self.registration.scope).href));
  for (const { url } of before) if (!used.has(url)) await cache.delete(url);
  if (!before.length || kept.every(Boolean)) return;
  for (const client of await self.clients.matchAll({ includeUncontrolled: true })) if (client.url.startsWith(self.registration.scope)) client.postMessage('fresh');
}

/** Dopiero gdy gra się wczyta, bo podmiana w trakcie pomieszałaby wersje. */
const later = () => new Promise((done) => { setTimeout(done, 6000); }).then(refresh);

async function saved(key, request = key) {
  const cache = await caches.open(CACHE);
  return (await cache.match(key, { ignoreSearch: true })) || fetch(request);
}

self.addEventListener('install', (event) => { self.skipWaiting(); event.waitUntil(self.registration.active ? later().catch(() => {}) : refresh()); });
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event, { origin, pathname } = new URL(request.url), root = new URL(PAGE, self.registration.scope).pathname;
  if (request.method !== 'GET' || origin !== self.location.origin) return;
  if (pathname !== root && pathname !== `${root}index.html`) { event.respondWith(saved(request)); return; }
  event.respondWith(saved(PAGE, request));
  event.waitUntil(later().catch(() => {}));
});

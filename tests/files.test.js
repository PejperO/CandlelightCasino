/* Pliki strony: lista modułów, praca bez internetu, ikony i obietnice z CLAUDE.md. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../js/core/version.js';
import { RAMPS } from '../js/gfx/palette.js';
import { listed, modules } from '../tools/modules.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), read = (path) => readFileSync(root + path, 'utf8'), html = read('index.html');
const all = (folder) => readdirSync(root + folder, { recursive: true }).filter((path) => path.endsWith('.js')).map((path) => `${folder}/${path}`).sort();

test('index.html wymienia dokładnie te moduły, które wczytuje gra', () => {
  assert.deepEqual(listed(), modules(), 'uruchom: node tools/modules.mjs');
  assert.deepEqual(all('js').filter((path) => !modules().includes(path)), ['js/dev.js'], 'nieużywane pliki');
});

test('wszystko, do czego odsyła strona, istnieje i ma ścieżkę względną', () => {
  const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(([, path]) => path);
  for (const path of links) {
    if (/^https:\/\/pejpero\.com\//.test(path)) continue;
    assert.match(path, /^[\w][\w./-]*$/, path);
    assert.ok(existsSync(root + path), path);
  }
  const { icons, screenshots, start_url: start, scope } = JSON.parse(read('manifest.webmanifest'));
  assert.deepEqual([start, scope], ['./', './']);
  for (const { src, sizes } of [...icons, ...screenshots]) {
    const png = readFileSync(root + src);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
  const image = readFileSync(root + html.match(/og:image" content="https:\/\/pejpero\.com\/CandlelightCasino\/([^"]+)"/)[1]);
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630]);
  const about = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(about.url, html.match(/rel="canonical" href="([^"]+)"/)[1], 'opis dla wyszukiwarek');
});

test('numer wersji w grze to ostatni wpis na liście zmian', () => {
  assert.equal(read('CHANGELOG.md').match(/^## (\S+)/m)[1], VERSION);
});

test('gra nie sięga do obcych serwerów i nie wpisuje kolorów z ręki', () => {
  const colors = new Set(Object.values(RAMPS).flat());
  for (const path of [...all('js'), 'style.css']) {
    const text = read(path);
    assert.doesNotMatch(text.replaceAll("'https://pejpero.com'", ''), /https?:\/\/(?!localhost)/, path);
    if (path === 'js/gfx/palette.js') continue;
    for (const [color] of text.matchAll(/#[0-9a-f]{6}\b/gi)) assert.ok(colors.has(color), `${path}: ${color} spoza palety`);
  }
});

/** Udaje przeglądarkę wokół sw.js: pamięć, sieć i zdarzenia. */
function worker(files) {
  const saved = new Map(), on = {}, wait = [], told = [], scope = 'https://pejpero.com/CandlelightCasino/', href = (key) => new URL(key.url || key, scope).href.split('?')[0];
  const cache = {
    put: async (key, value) => { saved.set(href(key), await value.text()); }, match: async (key) => (saved.has(href(key)) ? new Response(saved.get(href(key))) : undefined),
    keys: async () => [...saved.keys()].map((url) => ({ url })), delete: async (key) => saved.delete(href(key)),
  };
  const asked = [], net = { up: true };
  const self = { addEventListener: (type, listener) => { on[type] = listener; }, skipWaiting() {}, registration: { scope }, location: new URL(`${scope}sw.js`), clients: { claim: async () => {}, matchAll: async () => [scope, 'https://pejpero.com/'].map((url) => ({ url, postMessage: (text) => told.push(`${url} ${text}`) })) } };
  const fetch = async (key) => {
    const path = href(key).slice(scope.length);
    asked.push(path);
    if (!net.up) throw new Error('brak sieci');
    return new Response(files[path] ?? '', { status: path in files ? 200 : 404 });
  };
  new Function('self', 'caches', 'fetch', 'setTimeout', read('sw.js'))(self, { open: async (name) => { assert.equal(name, 'candlelight'); return cache; } }, fetch, (done) => done());
  const event = (more = {}) => ({ ...more, waitUntil: (promise) => wait.push(promise), respondWith(answer) { this.answer = answer; } });
  return {
    saved, asked, net, told,
    install: async () => { on.install(event()); await Promise.all(wait.splice(0)); },
    open: async (path) => { const e = event({ request: { method: 'GET', url: scope + path } }); on.fetch(e); const answer = await e.answer; await Promise.all(wait.splice(0)); return answer?.text(); },
  };
}

/** Odcisk wydania z zapamiętanej strony. Musi go mieć w adresie każdy moduł, inaczej Safari po aktualizacji uruchomi te, które już zna. */
function mark(page, list) {
  const { imports } = JSON.parse(page.match(/<script type="importmap">(.*?)<\/script>/)[1]), [, print] = page.match(/ src="js\/main\.js\?(\w+)"/);
  assert.deepEqual(imports, Object.fromEntries(list.map((path) => [`./${path}`, `./${path}?${print}`])));
  assert.doesNotMatch(page, /modulepreload/, 'z pamięci nie ma po co wczytywać z wyprzedzeniem');
  return print;
}

test('praca bez internetu: komplet plików, nowa wersja przy następnym otwarciu, sprzątanie', async () => {
  const files = { '': html, 'images/og.png': 'obrazek' };
  for (const [, path] of html.matchAll(/(?:href|src)="([^":]+)"/g)) files[path] = `${path} v1`;
  const game = worker(files);
  await game.install();
  assert.equal(game.saved.size, Object.keys(files).length - 1, 'wszystko oprócz obrazka do udostępniania');
  const page = await game.open(''), first = mark(page, modules());
  assert.deepEqual(game.told, [], 'pierwszy zapis i brak zmian to nie nowina');
  for (const path of modules()) assert.equal(await game.open(`${path}?${first}`), `${path} v1`);

  game.net.up = false;
  assert.equal(await game.open(''), page, 'strona bez sieci');
  assert.equal(await game.open('index.html?go=hall'), page);
  assert.equal(await game.open('js/main.js'), 'js/main.js v1', 'nieudane sprawdzanie niczego nie psuje');

  game.net.up = true;
  files['js/main.js'] = 'js/main.js v2';
  files[''] = html.replace('<link rel="modulepreload" href="js/scenes/shop.js">\n', '');
  assert.equal(await game.open(''), page, 'najpierw wersja z pamięci');
  assert.equal(await game.open('js/main.js'), 'js/main.js v2', 'a po chwili nowa');
  assert.notEqual(mark(await game.open(''), modules().filter((path) => path !== 'js/scenes/shop.js')), first, 'nowe wydanie, nowe adresy');
  assert.ok(![...game.saved.keys()].some((url) => url.endsWith('shop.js')), 'niepotrzebny plik zniknął');
  assert.deepEqual(game.told.splice(0), ['https://pejpero.com/CandlelightCasino/ fresh'], 'strona gry wie o nowej wersji, a inne strony z domeny nie');

  delete files['style.css'];
  files['js/main.js'] = 'js/main.js v3';
  await game.open('');
  assert.equal(await game.open('js/main.js'), 'js/main.js v2', 'niepełny komplet nie wchodzi do pamięci');
  assert.deepEqual(game.told, []);
});

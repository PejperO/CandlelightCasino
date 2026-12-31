/* Start gry: pętla, przejścia między scenami i wejście. */
import { decorate, dress } from './art/look.js';
import { curtain, illuminate } from './art/room.js';
import { audio } from './core/audio.js';
import { ease } from './core/anim.js';
import { Hotspots } from './core/hotspots.js';
import { Pace } from './core/pace.js';
import { Screen } from './core/screen.js';
import { prefs } from './core/prefs.js';
import { store } from './core/store.js';
import { STEPS, Trail } from './core/trail.js';
import { files } from './core/files.js';
import { TICKET_EVERY } from './game/guest.js';
import { DEEP, House, LOFTY } from './game/house.js';
import { address, language, setLanguage } from './i18n/index.js';
import { SCENES, TABLES } from './scenes/index.js';
import { Options } from './scenes/options.js';
import { dither } from './gfx/surface.js';

const canvas = document.getElementById('screen'), controls = document.getElementById('controls');
const screen = new Screen(canvas, controls);
const ui = new Hotspots(controls, screen, document.getElementById('voice'), {
  hover: () => audio.play('hover'),
  down: () => audio.play('press'),
  press: () => audio.play('click'),
  slide: (event) => touch(event),
});
const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
let current, name, last = 0, touched = 0, half, halfKey, stopped = false;
const pace = new Pace();

const game = {
  time: 0,
  quake: null,
  house: new House(store()),
  get guest() { return this.house.guest; },
  files,
  /** Panel ustawień. Po zmianie ozdób każda scena maluje się od nowa, gdy przyjdzie jej kolej. */
  options: new Options(() => { for (const scene of Object.values(scenes)) scene.sized = null; }),
  /** Miejsce przy stole z daną grą. floor: '' to sala, 'tower' wieża. */
  seat(table, floor) { return this.house.seat(table, floor); },
  get hover() { return mouse.matches; },
  /** Czy ktoś prosi system o mniej ruchu. */
  get calm() { return calm.matches; },
  /** Wstrząs ekranu. */
  shake(force, seconds) { if (!this.calm) this.quake = { force, left: seconds, all: seconds }; },
  /** Wibracja telefonu. Milczy razem z dźwiękiem, a przed pierwszym dotknięciem przeglądarka jej nie pozwala. */
  buzz(pattern) { if (audio.on && !this.calm && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(pattern); },
  /** Przejście za kurtyną: zasłania, podmienia scenę, odsłania. */
  go(next, options) {
    if (this.change) return;
    audio.play('curtain');
    this.change = { next, options, age: 0, done: false };
  },
  /** Przejście bez kurtyny, ze scenki do scenki: stary obraz rozsypuje się punkt po punkcie, a pod nim jest już nowy. */
  cut(next, options) {
    if (this.change) return;
    this.melt = { still: screen.surface.copy(), left: MELT };
    show(next, options);
  },
  /** Stawia scenę za drzwiami, zanim ktoś przez nie przejdzie. Rusza się i gra już stamtąd. */
  peek(next, options) { return stage(next, options); },
  /** Wchodzi do sceny, która już stoi za drzwiami. */
  step(next) { current.leave(); name = next; current = scenes[next]; },
  /** Kurtyna zasunięta w części closed, od 0 do 1. */
  drape(s, closed) {
    if (halfKey !== screen.key) {
      halfKey = screen.key;
      half = curtain(Math.round(s.w * 0.54), s.h, 2.4);
      illuminate(half, [{ x: half.w - 18, y: s.h * 0.62, rx: s.w * 0.72, ry: s.h * 0.44, power: 0.74 }, { x: half.w, y: s.h * 0.34, rx: s.w * 0.62, ry: s.h * 0.24, power: 0.36 }], { ambient: 0.2 });
    }
    const away = Math.round((half.w + 2) * (1 - closed));
    s.blit(half, -away, 0).blit(half, s.w - half.w + away, 0, { flipX: true });
  },
};
const SHUT = 0.36, MELT = 0.7;
/** Po tylu ms bez dotknięcia gra zwalnia i przestaje liczyć czas gry, bo pewnie nikogo przy niej nie ma. */
const GONE = 120000;
const scenes = Object.fromEntries(Object.entries(SCENES).map(([key, make]) => [key, make(game)]));
/** Sceny, w których widać portfel albo jego skutki, więc po powrocie z innej karty przeglądarki trzeba je postawić od nowa. */
const LIVE = new Set([...TABLES, ...DEEP.map((table) => `deep-${table}`), ...LOFTY.map((table) => `tower-${table}`), 'tower', 'crypt', 'summary', 'folder', 'shop', 'bar']);

/** Tu nie wczytuje się nowa wersja, bo przepadłoby to, co ma się stać zaraz po przyjściu do sali. */
const FILMS = new Set(['gate', 'hello', 'prologue', 'glimpse', 'porch', 'epilogue']);

/** Tło sceny maluje się dopiero, gdy jest potrzebne, zwykle za zasuniętą kurtyną, więc tego nie widać. */
function prepare(scene) {
  if (scene.sized === screen.key) return;
  scene.sized = screen.key;
  scene.resize(screen);
}

function stage(next, options) {
  const scene = scenes[next];
  dress(game.guest.wardrobe.worn);
  decorate();
  address(game.guest.ledger.name);
  prepare(scene);
  scene.enter(options);
  return scene;
}

function show(next, options) {
  current?.leave();
  name = next;
  current = scenes[next];
  stage(next, options);
}

/** Stawia scenę od nowa z zapisu. Każdy ruch zapisuje się od razu, więc nic nie ginie. */
function restage(next = name) {
  store().read();
  game.house = new House(store());
  game.change = null;
  show(next === 'summary' && !game.seat(current.name, current.floor).session.count ? 'hall' : next, next === 'summary' ? { name: current.name, floor: current.floor } : undefined);
}

/** Wraca do gry po przerwie. Druga karta z grą mogła tymczasem coś zapisać i wtedy bierzemy to, zamiast nadpisać starym portfelem. */
function comeBack() {
  if (document.hidden || stopped) return;
  const { stale } = store();
  if (stale ? LIVE.has(name) : current.seat?.rested && !current.deep) restage();
  else if (stale) { store().read(); game.house = new House(store()); }
}

let falls = 0, fell = -Infinity;
/**
 * Błąd nie zatrzymuje gry: scena wstaje od nowa z zapisu. Drugi z rzędu prowadzi do sali, trzeci porzuca przerwane rozdania
 * i posiedzenia, bo pewnie to one szkodzą (monety zostają), a po czwartym strona prosi o odświeżenie.
 */
function recover(error) {
  console.error(error);
  game.options.fold();
  if (stopped) return;
  const now = performance.now();
  falls = now - fell < 8000 ? falls + 1 : 1;
  fell = now;
  if (falls > 3) { stopped = true; window.help(); return; }
  if (falls === 3) store().set({ tables: null, scratch: null });
  restage(falls === 1 ? name : 'hall');
}

// Wstecz na telefonie cofa o jeden krok, zamiast zamykać grę
const trail = new Trail(history);
let back = false;
addEventListener('popstate', () => { if (trail.moved()) back = true; });

function transition(dt) {
  const { change } = game;
  if (!change) return 0;
  change.age += dt;
  if (!change.done && change.age > SHUT) {
    change.done = true;
    change.age = SHUT;
    // za zasuniętą kurtyną wchodzi też nowa wersja gry, więc nikomu nie przerywa ręki
    if (fresh && change.next === 'hall' && !FILMS.has(name)) { stopped = true; location.reload(); return 1; }
    show(change.next, change.options);
  }
  if (change.age > SHUT + 0.62) game.change = null;
  return change.age < SHUT ? ease.out(change.age / SHUT) : 1 - ease.inOut(Math.min(1, Math.max(0, (change.age - SHUT - 0.1) / 0.52)));
}

function frame(now) {
  if (stopped) return;
  requestAnimationFrame(frame);
  try { tick(now); } catch (error) { recover(error); }
}

function dissolve(s, dt) {
  const { still, left } = game.melt;
  if (left <= 0 || still.px.length !== s.px.length) { game.melt = null; return; }
  game.melt.left -= dt;
  for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i++) if (dither(x, y, left / MELT)) s.px[i] = still.px[i];
}

function tick(now) {
  if (back && !game.change) {
    back = false;
    if (!game.options.fold() && !current.fold?.()) current.exit?.();
  }
  // Dopóki ktoś patrzy, rytm jest jeden, także wtedy, gdy nic się nie dzieje. Zwalnianie w spokojnych chwilach było widać jako przycinanie.
  const rest = now - last, away = now - touched, live = away < GONE || current.busy || game.change;
  if (!pace.due(now, prefs.slow || !live ? 30 : 60)) return;
  const dt = Math.min(0.05, rest / 1000), s = screen.surface;
  last = now;
  game.time += dt;
  if (away < GONE && name !== 'gate') game.guest.ledger.spend(Math.min(1, rest / 1000));
  const closed = transition(dt);
  // scena docelowa jest znana, zanim zasunie się kurtyna, a im bliżej dotknięcia, tym pewniej przeglądarka uzna wpis za ruch gracza
  if (!back) trail.keep((STEPS[game.change?.next ?? name] || 0) + (name === 'summary' && current.floor && !game.change ? 1 : 0) + (current.covered || game.options.open ? 1 : 0), now);
  prepare(current);
  ui.enabled = !game.change;
  if (!game.options.holds(current)) current.update(dt);
  ui.begin(Boolean(current.moving));
  game.options.over(current, s, ui);
  ui.end();
  if (closed) game.drape(s, closed);
  if (game.melt) dissolve(s, dt);
  let dx = 0, dy = 0;
  if (game.quake) {
    const { force, all } = game.quake, rest = (game.quake.left -= dt) / all;
    if (rest <= 0) game.quake = null;
    else [dx, dy] = [0, 0].map(() => Math.round((Math.random() * 2 - 1) * force * rest));
  }
  screen.present(dx, dy);
}

setLanguage(language());
show('gate');
requestAnimationFrame(frame);

// od teraz błędami zajmuje się gra, a nie strona
removeEventListener('error', window.help, true);
addEventListener('error', ({ error }) => { if (error) recover(error); });
addEventListener('unhandledrejection', ({ reason }) => recover(reason));

/* ---------- wejście ---------- */

const wake = () => { touched = performance.now(); audio.unlock(); };
// iPhone uznaje za zgodę na dźwięk dopiero puszczenie palca, stąd kilka zdarzeń
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, wake, { passive: true });
for (const type of ['pointerup', 'click', 'keydown']) addEventListener(type, () => trail.touch(performance.now()), { capture: true, passive: true });
// najpierw poganianie, potem przycisk: inaczej klawisz ruchu poganiałby animację, którą sam zaczyna
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { if (!game.change && !game.options.open) current.rush?.(); }, { capture: true, passive: true });
let pressed = false;
/** Dotknięcie sceny, wprost na płótnie albo przez przycisk na przesuwanym papierze. Fałsz: niech ten przycisk nie działa. */
function touch(event) {
  if (game.change || !event.isPrimary) return false;
  pressed = true;
  if (game.options.open) { game.options.tap(...screen.point(event)); return true; }
  return current.tap(...screen.point(event));
}
canvas.addEventListener('pointerdown', touch);
addEventListener('pointermove', (event) => {
  touched = performance.now();
  if (game.options.open) { if (pressed && event.isPrimary) game.options.drag(...screen.point(event)); return; }
  if (pressed && event.isPrimary) for (const step of event.getCoalescedEvents?.() || [event]) current.drag?.(...screen.point(step));
  else if (event.pointerType === 'mouse') current.hover?.(...screen.point(event));
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { pressed = false; game.options.drop(); current.drop?.(); });
// na całym oknie, bo nad odznaką i każdym innym przyciskiem kółko kręci się na nim, a nie na płótnie
addEventListener('wheel', ({ deltaY, ctrlKey }) => { if (!ctrlKey && !game.change && !game.options.open) { touched = performance.now(); current.wheel?.(deltaY); } }, { passive: true });
/** Klawisze do przewijania papierów. */
const SCROLL = { ArrowDown: 100, ArrowUp: -100, PageDown: 400, PageUp: -400, Home: -1e5, End: 1e5 };
// szybkie wyciszenie bez otwierania ustawień
addEventListener('keydown', ({ key, repeat, ctrlKey, metaKey, altKey }) => { if (key.toLowerCase() === 'm' && !repeat && !ctrlKey && !metaKey && !altKey && !game.typing) audio.toggle(); });
addEventListener('keydown', ({ key }) => { if (SCROLL[key] && !game.change && !game.options.open) { touched = performance.now(); current.wheel?.(SCROLL[key]); } });
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('visibilitychange', () => { comeBack(); if (document.hidden) { game.guest.ledger.clockOut(); audio.sleep(); } else if (audio.ctx) audio.unlock(); });
for (const type of ['focus', 'pageshow', 'storage']) addEventListener(type, comeBack);

// sw.js daje znać, że w pamięci leży już nowa wersja
let fresh = false;
navigator.serviceWorker?.addEventListener('message', ({ data }) => { if (data === 'fresh') fresh = true; });

if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  // skróty dla testów, a bez pracy offline, żeby przy zmianach nie wracały stare pliki
  import('./dev.js').then(({ dev }) => dev({ game, scenes, screen, ui, show, now: () => name })).catch(() => {});
} else if (navigator.serviceWorker) {
  addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('sw.js').catch(() => {}), 3000));
  // kto zagrał już trochę rąk, tego zapisu szkoda; Firefox pyta o zgodę okienkiem, więc tam nie prosimy
  if (game.guest.played >= TICKET_EVERY && !/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {});
}

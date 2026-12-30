/*
 * Rysuje z gry wszystko, co musi być plikiem: ikony, obrazek do udostępniania, zrzuty i animację do README.
 *   node tools/assets.mjs
 *   node tools/assets.mjs kafelek.png   sam obrazek do portfolio, pod podaną ścieżkę
 */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fullLogo } from '../js/art/brand.js';
import { drawJoker } from '../js/art/joker.js';
import { glow, random, wallpaper } from '../js/art/room.js';
import { freshDeck } from '../js/game/deck.js';
import { today } from '../js/game/ledger.js';
import { Surface } from '../js/gfx/surface.js';
import { address } from '../js/i18n/index.js';
import { Folder } from '../js/scenes/folder.js';
import { Menu } from '../js/scenes/menu.js';
import { Shop } from '../js/scenes/shop.js';
import { Summary } from '../js/scenes/summary.js';
import { Table } from '../js/scenes/table.js';
import { Stage, play, sit } from '../tests/stage.js';
import { saveGIF } from './gif.mjs';
import { savePNG } from './png.mjs';

Math.random = random(21); // za każdym razem te same mrugnięcia i konfetti
// i zawsze to samo południe, bo od daty i pory dnia zależą powitania Bolca
const NOON = new Date(2026, 11, 29, 12).getTime();
globalThis.Date = class extends Date { constructor(...args) { super(...(args.length ? args : [NOON])); } static now() { return NOON; } };
const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
for (const folder of ['icons', 'images']) mkdirSync(file(folder), { recursive: true });

/* ---------- ikony ---------- */

/** Twarz Bolca z bliska. Mieści się w kole, do którego Android przycina ikony. */
const icon = (size) => {
  const s = new Surface(size, size);
  wallpaper(s, 0, 0, size, size);
  glow(s, size / 2, size / 2, size * 0.62, size * 0.62, { soft: 0.8 });
  return s.blit(drawJoker({ mood: 'wink' }).rotated(-6, 52, 62), size / 2 - 52, size / 2 - 56);
};
savePNG(file('icons/icon-512.png'), icon(64), 8);
savePNG(file('icons/icon-192.png'), icon(64), 3);
savePNG(file('icons/icon-180.png'), icon(60), 3);

/** Bolec w szesnastu pikselach, na kartę przeglądarki. */
const TINY = `
......kkkkk.....
.kkkkkrrrrrk....
krrrkrrrddGgkkk.
krddkrrrddgobbbk
kGgkkrrrddkDDkGg
.kkkGGGGGGGGkkgo
..kggggggggggkk.
.kGiGGGGGiGGGGk.
.kGGGSGGSGGSGGk.
.kGGSTSSTSSTGGk.
.kGTTkTTTTkTTGk.
.kGTTkTTTTkTTGk.
.kGTTTTTTTTTTGk.
..kTTTrrrrTTTk..
...kTTTTTTTTk...
....kkkkkkkk....`;
savePNG(file('icons/favicon.png'), Surface.from(TINY, { k: 'n0', r: 'r3', d: 'r2', b: 'b3', D: 'b2', i: 'g5', G: 'g4', g: 'g3', o: 'g2', T: 's3', S: 's2' }), 2);

/* ---------- sceny ---------- */

const PHONE = ['iPhone 14', 390, 664, 3];
/** Zmyśleni goście na obrazki. */
const GUESTS = { en: 'Alex', pl: 'Ola' };

async function table(deck, moves, seconds, { school = false, device = PHONE, lang = 'en', ...save } = {}) {
  const ledger = { name: GUESTS[lang], visit: today(), badges: { natural: today() }, paid: 1 }; // bez karty gościa i bez plakietki nad krupierem
  const stage = new Stage(device, { lang, met: true, asked: true, ledger, ...save });
  stage.decks.push(deck);
  stage.open(Table, { school });
  await stage.run(0.6);
  if (moves.length) await play(stage, 'deal', ...moves); else stage.press('deal');
  await stage.run(seconds);
  return stage;
}

/** Klatka z chwili, gdy na środku stoi BLACKJACK. */
async function natural(options) {
  const stage = await table('A♠ 9♥ K♦ 7♣', [], 0, options);
  await stage.until(({ banner }) => banner?.age > 0.85);
  return stage;
}

// obrazek przy linku w komunikatorze: 1200x630, sam stół bez przycisków
const wide = await natural({ school: true, device: ['og', 1200, 768, 1] });
wide.scene.joker.hush();
wide.scene.drawHud = wide.scene.drawSlot = () => {};
const plate = [270, 180]; // róg na znak autora, bez konfetti
wide.scene.fx.list = wide.scene.fx.list.filter(({ x, y }) => x < plate[0] || y < plate[1]);
const og = wide.draw().crop(0, 0, 400, 210), mark = fullLogo({ frame: 'g3', ink: 'g4', word: 'i3' });
og.shadow(mark, 400 - mark.w - 7, 210 - mark.h - 5).blit(mark, 400 - mark.w - 8, 210 - mark.h - 6);
savePNG(file('images/og.png'), og, 3);

/** Zrzuty obok siebie, z odstępem. */
function strip(shots, gap) {
  const [{ w, h }] = shots, s = new Surface((w + gap) * shots.length - gap, h);
  shots.forEach((shot, i) => s.blit(shot, i * (w + gap), 0));
  return s;
}

if (process.argv[2]) {
  const shots = [await lobby('en'), await table('8♠ 6♥ 8♦ 10♣', [], 5, { school: true })].map((stage) => stage.draw().copy());
  savePNG(process.argv[2], strip(shots, 10), 4);
  process.exit();
}

/** Rozgrywa ręce z ziarna, żeby było co podsumować. slip: co która ręka ma zły ruch. */
function hands(seat, count, seed, slip) {
  const luck = random(seed);
  for (let i = 0; i < count; i++) {
    seat.deal(freshDeck((n) => Math.floor(luck() * n)));
    if (seat.round.phase === 'insurance') seat.insure(false);
    while (seat.playing) seat.act(i % slip === slip - 3 && seat.options().hit ? 'hit' : seat.advice.best);
  }
}

async function lobby(lang) {
  const stage = new Stage(PHONE, { lang, ledger: { name: GUESTS[lang] } });
  stage.open(Menu);
  await stage.run(3.2);
  return stage;
}

async function boutique(lang) {
  const stage = new Stage(PHONE, { lang, balance: 4000, bet: 50, played: 60 });
  stage.open(Shop);
  await stage.run(2);
  stage.press('item-burgundy');
  await stage.run(4);
  return stage;
}

const shots = [(await lobby('en')).draw().copy()];

const summary = new Stage(PHONE, { lang: 'en', balance: 1000, bet: 50, ledger: { name: GUESTS.en } });
hands(summary.game.seat, 24, 78, 24);
summary.open(Summary);
await summary.run(6);
shots.push(summary.draw().copy());

const folder = new Stage(PHONE, { lang: 'en', balance: 4000, bet: 50, ledger: { name: GUESTS.en } });
hands(folder.game.seat, 160, 20, 20);
for (let i = 0; i < 21; i++) folder.game.seat.ledger.pet();
folder.open(Folder);
await folder.run(3);
folder.scene.wheel(150); // do odznak, a Bolec schodzi wtedy z drogi
await folder.run(2);
shots.push(folder.draw().copy(), (await boutique('en')).draw().copy());

savePNG(file('images/screens.png'), strip(shots, 10), 2);

// okienko instalacji w Chrome i na Androidzie pokazuje te obrazki; opis gry w manifeście jest po polsku, więc one też
savePNG(file('images/shot-menu.png'), (await lobby('pl')).draw(), 4);
savePNG(file('images/shot-table.png'), (await table('8♠ 6♥ 8♦ 10♣', [], 5, { school: true, lang: 'pl' })).draw(), 4);
savePNG(file('images/shot-shop.png'), (await boutique('pl')).draw(), 4);
savePNG(file('images/shot-wide.png'), (await table('J♠ 6♥ A♦ 10♣ 9♣', [], 6, { school: true, lang: 'pl', device: ['laptop', 1440, 780, 1] })).draw(), 3);

/* ---------- gra w ruchu ---------- */

const STEP = 0.1;

/** Nagrywa partię. script: [przycisk, ile sekund przedtem poczekać]; 'rub' to zdrapywanie palcem. */
async function film(decks, script, tail, options) {
  const stage = await sit(decks, { device: PHONE, lang: 'en', balance: 1000, ...options }), { scene } = stage, frames = [], floor = scene.drawFloor;
  stage.game.seat.ledger.rename(GUESTS.en);
  address(GUESTS.en);
  scene.drawFloor = (s) => floor.call(scene, s, 1); // świece świecą równo, bo ich migotanie podwaja plik
  const roll = async (seconds) => { for (let t = 0; t < seconds; t += STEP) { await stage.run(STEP); frames.push(stage.draw().copy()); } };
  for (const [id, wait] of script) {
    await roll(wait);
    if (id === 'rub') {
      const { paper } = scene;
      for (const [x, y, w, h] of paper.fields) {
        const turns = Math.round(w / 9);
        for (let i = 0; i <= turns; i++) { paper[i ? 'drag' : 'press'](paper.x + x + (w * i) / turns, paper.y + y + (i % 2 ? h - 4 : 4)); await roll(STEP); }
        paper.lift();
      }
      continue;
    }
    while (!stage.can(id)) await roll(STEP);
    stage.hot = id; // przycisk najpierw się podświetla, żeby było widać, co się klika
    await roll(0.4);
    stage.press(id);
    stage.hot = null;
  }
  await roll(tail);
  return frames;
}

const lesson = await film('8♠ 6♥ 8♦ 10♣ 3♠ 10♠ K♦ 9♣', [['deal', 1.6], ['split', 3], ['double', 3], ['stand', 3]], 4.4, { school: true, bet: 50 });
const wild = await film(['A♠ 9♥ K♦ 7♣', '10♠ 10♥ 5♦ 8♣ 6♦'], [['deal', 0.8], ['deal', 4], ['hit', 1.2], ['ticket', 3], ['rub', 0.8]], 1.6, { bet: 100, played: 19, scratch: { kind: 'bonus', fields: [80, 100, 3], total: 540 } });
const frame = (reel, i) => reel[Math.min(i, reel.length - 1)];
console.log(`animacja: ${lesson.length} i ${wild.length} klatek`);
saveGIF(file('images/play.gif'), Array.from({ length: Math.max(lesson.length, wild.length) }, (_, i) => strip([frame(lesson, i), frame(wild, i)], 8)), { scale: 2, delay: STEP * 100 });

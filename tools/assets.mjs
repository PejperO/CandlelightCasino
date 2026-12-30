/*
 * Rysuje z gry wszystko, co musi być plikiem: ikony, obrazek do udostępniania, zrzuty i animację do README.
 *   node tools/assets.mjs              wszystko
 *   node tools/assets.mjs icons shots  tylko wybrane: icons, og, shots, sheet, film
 *   node tools/assets.mjs kafelek.png  sam obrazek do portfolio, pod podaną ścieżkę
 */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stones } from '../js/art/castle.js';
import { drawJoker } from '../js/art/joker.js';
import { glow, random } from '../js/art/room.js';
import { GAMES, gameDay, today } from '../js/game/ledger.js';
import { Surface } from '../js/gfx/surface.js';
import { Stage } from '../tests/stage.js';
import { saveGIF } from './gif.mjs';
import { savePNG } from './png.mjs';

Math.random = random(21); // za każdym razem te same mrugnięcia i konfetti
// i zawsze to samo południe, bo od daty i pory dnia zależą powitania Bolca
const NOON = new Date(2026, 11, 29, 12).getTime();
globalThis.Date = class extends Date { constructor(...args) { super(...(args.length ? args : [NOON])); } static now() { return NOON; } };
const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
for (const folder of ['icons', 'images']) mkdirSync(file(folder), { recursive: true });
const args = process.argv.slice(2), tile = args.find((arg) => arg.endsWith('.png')), wants = (part) => !tile && (!args.length || args.includes(part));

/* ---------- ikony ---------- */

/** Twarz Bolca z bliska, na zamkowym murze. Mieści się w kole, do którego Android przycina ikony. */
const icon = (size) => {
  const s = new Surface(size, size);
  stones(s, 0, 0, size, size, { seed: 7, block: [16, 9] });
  glow(s, size / 2, size / 2, size * 0.66, size * 0.66, { soft: 0.8 });
  return s.blit(drawJoker({ mood: 'wink' }).rotated(-6, 52, 62), size / 2 - 52, size / 2 - 56);
};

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

const HD = ['pełne HD', 1920, 1080, 1];
/** Zmyśleni goście na obrazki. */
const GUESTS = { en: 'Alex', pl: 'Ola' };

/** Gra ze stałym gościem: dzisiejsza pieczątka już przybita, więc karta nie leży na stole. */
const visit = (lang, save = {}, device = HD) => new Stage(device, { lang, balance: 2450, played: 34, ledger: { name: GUESTS[lang], visit: gameDay(), badges: { natural: today(), zero: today() }, paid: 2 }, ...save });

async function hall(lang, hot = '') {
  const stage = visit(lang);
  stage.open('hall');
  await stage.run(3.4);
  if (hot) { stage.draw(); stage.hot = hot; await stage.run(0.4, { draw: 1 }); }
  return stage;
}

/** Stół z podpowiedziami. script: przycisk, sekundy albo @pole, gdy żeton ma leżeć na linii między numerami. */
async function table(lang, game, deck, script, save = {}) {
  const stage = visit(lang, { tables: { [game]: { hints: true, bet: 50 } }, ...save });
  stage.decks.push(deck);
  stage.open(game);
  await stage.run(0.6);
  for (const step of script) {
    if (typeof step === 'number') await stage.run(step, { draw: 6 });
    else if (step.startsWith('@')) stage.scene.put(step.slice(1));
    else stage.press(step);
  }
  return stage;
}

const SCENES = {
  blackjack: (lang) => table(lang, 'blackjack', '8♠ 6♥ 8♦ 10♣', ['deal', 5]),
  roulette: (lang) => table(lang, 'roulette', 17, ['chip-50', 'red', 0.4, 'chip-10', 'n17', 0.4, '@corner-16-17-19-20', 0.4, 'dozen-2', 4.5]),
  baccarat: (lang) => table(lang, 'baccarat', '2♠ 7♥ 3♦ K♣ 4♥', ['chip-50', 'player', 0.4, 'chip-10', 'tie', 0.6, 'deal', 4.4]),
  holdem: (lang) => table(lang, 'holdem', 'A♠ K♠ 9♦ 9♣ Q♠ 7♥ 2♠ J♠ 4♥', ['deal', 5.5]),
  bandit: (lang) => table(lang, 'bandit', 'goblet', ['deal', 6.4]),
  fortune: (lang) => table(lang, 'fortune', 'n5 x5', ['chip-50', 'n2', 0.4, 'n5', 0.4, 'chip-10', 'dragon', 4.5]),
  craps: (lang) => table(lang, 'craps', '5-3', ['chip-50', 'pass', 0.6, 'deal', 3.4, 'chip-100', 'odds', 0.4, 'chip-50', 'n6', 0.4, 'field', 4.5]),
  'tower-oracle': (lang) => table(lang, 'tower-oracle', 'K♠ 7♦ K♥ 3♣ 9♠', ['deal', 4, 'follow', 1.4], { balance: 42000, key: true }),
  tower: async (lang) => { const stage = visit(lang, { balance: 42000, key: true }); stage.open('tower'); await stage.run(5, { draw: 6 }); return stage; },
  bar: async (lang) => { const stage = visit(lang, { bar: { day: gameDay(), quests: [{ id: 'wins', have: 5 }, { id: 'red', have: 3 }, { id: 'points', have: 0 }] } }); stage.open('bar'); await stage.run(5, { draw: 6 }); return stage; },
};

/** Zrzuty w kratkę, z odstępem. */
function collage(shots, columns, gap) {
  const [{ w, h }] = shots, rows = Math.ceil(shots.length / columns), s = new Surface((w + gap) * columns - gap, (h + gap) * rows - gap);
  shots.forEach((shot, i) => s.blit(shot, (i % columns) * (w + gap), Math.floor(i / columns) * (h + gap)));
  return s;
}

if (tile) savePNG(tile, (await hall('en', 'roulette')).draw(), 4);

if (wants('icons')) {
  savePNG(file('icons/icon-512.png'), icon(64), 8);
  savePNG(file('icons/icon-192.png'), icon(64), 3);
  savePNG(file('icons/icon-180.png'), icon(60), 3);
  savePNG(file('icons/favicon.png'), Surface.from(TINY, { k: 'n0', r: 'r3', d: 'r2', b: 'b3', D: 'b2', i: 'g5', G: 'g4', g: 'g3', o: 'g2', T: 's3', S: 's2' }), 2);
}

// obrazek przy linku w komunikatorze: 1200x630, zamek nocą
if (wants('og')) {
  const stage = visit('en', {}, ['og', 1200, 648, 1]);
  stage.game.hover = false;
  stage.open('gate');
  await stage.run(5.2);
  stage.game.time = 2.6; // akurat bez migającego napisu i z błyskiem poza tytułem
  savePNG(file('images/og.png'), stage.draw().crop(0, 0, 400, 210), 3);
}

// okienko instalacji w Chrome i na Androidzie pokazuje te obrazki; opis gry w manifeście jest po polsku, więc one też
if (wants('shots')) {
  savePNG(file('images/shot-hall.png'), (await hall('pl', 'blackjack')).draw(), 5);
  for (const game of ['blackjack', 'roulette', 'holdem', 'bandit', 'fortune', 'craps', 'bar', 'tower']) savePNG(file(`images/shot-${game}.png`), (await SCENES[game]('pl')).draw(), 5);
}

// siedem gier, bar i wieża w README, a pod nimi rachunek, księga gości i sklepik
if (wants('sheet')) {
  const tables = [];
  for (const game of [...GAMES, 'bar', 'tower', 'tower-oracle']) tables.push((await SCENES[game]('en')).draw().copy());
  savePNG(file('images/tables.png'), collage(tables, 2, 6), 2);

  const stage = visit('en', { balance: 4000 }), { house } = stage.game;
  for (let i = 0; i < 24; i++) {
    const seat = house.seat('blackjack');
    seat.deal();
    while (seat.playing) { if (seat.round.phase === 'insurance') seat.insure(false); else seat.act(i === 9 && seat.options().hit ? 'hit' : seat.advice.best); }
  }
  for (let i = 0; i < 12; i++) { const seat = house.seat('roulette'); seat.place('black', 50); seat.place('n8', 10); seat.play(); }
  for (let i = 0; i < 12; i++) { const seat = house.seat('holdem'); seat.deal(); seat.act(seat.advice.best); }
  house.guest.ledger.news = [];
  const extras = [];
  for (const [name, options] of [['summary', { name: 'blackjack' }], ['folder'], ['shop']]) {
    stage.open(name, options);
    await stage.run(6, { draw: 12 });
    if (name === 'shop') { stage.press('item-burgundy'); await stage.run(4); }
    extras.push(stage.draw().copy());
  }
  savePNG(file('images/extras.png'), collage(extras, 3, 6), 2);
}

/* ---------- gra w ruchu ---------- */

if (wants('film')) {
  const STEP = 0.1, frames = [], stage = visit('en', { tables: { roulette: { hints: false } } });
  const roll = async (seconds) => { for (let t = 0; t < seconds; t += STEP) { await stage.run(STEP); frames.push(stage.draw().copy()); } };
  /** Mysz najpierw najeżdża, żeby było widać, co się podświetla. */
  const point = async (id, seconds) => { stage.hot = id; await roll(seconds); };
  const press = async (id) => { while (!stage.can(id)) await roll(STEP); await point(id, 0.3); stage.press(id); stage.hot = null; };
  stage.decks.push(17);
  stage.start('gate');
  await roll(3.4);
  stage.press('enter');
  while (stage.name !== 'hall') await roll(STEP);
  await roll(1);
  for (const id of ['blackjack', 'baccarat', 'holdem', 'bandit', 'fortune', 'craps', 'bar', 'roulette']) await point(id, 0.6);
  await press('roulette');
  await roll(1);
  for (const id of ['chip-50', 'red', 'chip-10', 'n17']) { await press(id); await roll(0.3); }
  await press('deal');
  while (stage.scene.phase !== 'bet') await roll(STEP);
  await roll(1.2);
  console.log(`animacja: ${frames.length} klatek`);
  saveGIF(file('images/play.gif'), frames, { scale: 2, delay: STEP * 100 });
}

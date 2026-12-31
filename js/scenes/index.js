/* Wszystkie sceny gry po nazwie. Do każdej wchodzi się przez game.go(nazwa). */
import { Bar } from './bar.js';
import { Crypt } from './crypt.js';
import { Folder } from './folder.js';
import { Gate } from './gate.js';
import { Grim } from './grim.js';
import { Hall } from './hall.js';
import { Hello } from './hello.js';
import { Shop } from './shop.js';
import { Summary } from './summary.js';
import { Baccarat } from './tables/baccarat.js';
import { Bandit } from './tables/bandit.js';
import { Blackjack } from './tables/blackjack.js';
import { Craps } from './tables/craps.js';
import { Flames } from './tables/flames.js';
import { Fortune } from './tables/fortune.js';
import { Holdem } from './tables/holdem.js';
import { Lesson } from './tables/lesson.js';
import { Roulette } from './tables/roulette.js';
import { Oracle } from './tables/oracle.js';
import { Royal } from './royal.js';
import { Tower } from './tower.js';
import { Epilogue } from './story/epilogue.js';
import { Glimpse } from './story/glimpse.js';
import { Doorway } from './story/porch.js';
import { Prologue } from './story/prologue.js';

/** Stoły w sali. Scena nazywa się tak samo jak gra. */
export const TABLES = ['blackjack', 'roulette', 'baccarat', 'holdem', 'bandit', 'fortune', 'craps'];

export const SCENES = {
  gate: (game) => new Gate(game),
  hall: (game) => new Hall(game),
  hello: (game) => new Hello(game),
  blackjack: (game) => new Blackjack(game),
  roulette: (game) => new Roulette(game),
  baccarat: (game) => new Baccarat(game),
  holdem: (game) => new Holdem(game),
  bandit: (game) => new Bandit(game),
  fortune: (game) => new Fortune(game),
  craps: (game) => new Craps(game),
  ...Object.fromEntries(Object.entries({ blackjack: Blackjack, roulette: Roulette, baccarat: Baccarat, holdem: Holdem, bandit: Bandit, fortune: Fortune, craps: Craps, flames: Flames }).map(([name, Base]) => [`deep-${name}`, (game) => new (Grim(Base))(game)])),
  crypt: (game) => new Crypt(game),
  tower: (game) => new Tower(game),
  ...Object.fromEntries(Object.entries({ blackjack: Blackjack, roulette: Roulette, baccarat: Baccarat, holdem: Holdem, oracle: Oracle }).map(([name, Base]) => [`tower-${name}`, (game) => new (Royal(Base))(game)])),
  lesson: (game) => new Lesson(game),
  summary: (game) => new Summary(game),
  folder: (game) => new Folder(game),
  shop: (game) => new Shop(game),
  bar: (game) => new Bar(game),
  prologue: (game) => new Prologue(game),
  glimpse: (game) => new Glimpse(game),
  porch: (game) => new Doorway(game),
  epilogue: (game) => new Epilogue(game),
};

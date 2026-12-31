/*
 * Scena bez przeglądarki: udaje ekran, przyciski i grę, żeby testy i podglądy mogły klikać i patrzeć na piksele.
 */
import assert from 'node:assert/strict';
import { worth } from '../js/art/chips.js';
import { decorate, dress } from '../js/art/look.js';
import { Font } from '../js/art/font.js';
import { Store, memory } from '../js/core/store.js';
import { stacked as shoe } from '../js/game/baccarat/round.js';
import { staged as reels } from '../js/game/bandit/reels.js';
import { staged as dice } from '../js/game/craps/dice.js';
import { stackedDeck } from '../js/game/deck.js';
import { staged as flames } from '../js/game/flames/flames.js';
import { staged as wheel } from '../js/game/fortune/wheel.js';
import { brief } from '../js/game/talk.js';
import { staged } from '../js/game/oracle/draw.js';
import { stacked as pack } from '../js/game/holdem/round.js';
import { House } from '../js/game/house.js';
import { ALL, GAMES, gameDay, today } from '../js/game/ledger.js';
import { Surface } from '../js/gfx/surface.js';
import { address, fill, find, setLanguage } from '../js/i18n/index.js';
import { SCENES } from '../js/scenes/index.js';
import { Options } from '../js/scenes/options.js';
import { mouse, screenOf } from './devices.js';

// w testach brakujący znak to błąd, a nie znak zapytania na ekranie
const { glyph, draw } = Font.prototype;
Font.prototype.glyph = function (ch) {
  assert.ok(this.glyphs.has(ch) || this.glyphs.has(ch.toUpperCase()), `czcionka ${this.height} px nie ma znaku "${ch}"`);
  return glyph.call(this, ch);
};
// napisy z ostatniej klatki, prosto z ekranu; te z przycisków i tabliczek malują się raz, więc tu ich nie ma
let written = [];
Font.prototype.draw = function (target, text, ...rest) {
  written.push(text);
  return draw.call(this, target, text, ...rest);
};

/** Ułożony wynik dla każdej gry: karty słowami, a w ruletce sam numer. */
export const RIG = { blackjack: (text) => stackedDeck(text), roulette: Number, baccarat: (text) => shoe(text), holdem: (text) => pack(text), bandit: reels, fortune: wheel, craps: dice, oracle: staged, flames };

export class Stage {
  /** date: dzień, na który stroi się sala; bez niego zwykły dzień jesieni, żeby testy szły tak samo cały rok. */
  constructor(device = ['pełne HD', 1920, 1080, 1], { lang = 'pl', date = new Date(2026, 8, 15, 20), ...save } = {}) {
    setLanguage(lang);
    this.date = date;
    this.store = new Store(memory());
    // zlecenia zależą od daty, więc w testach są już zapłacone i nie wtrącają się do gry
    this.store.set({ bar: { day: gameDay(), quests: [['rounds', 20], ['trial', 1], ['lines', 1]].map(([id, have]) => ({ id, have, paid: true })) }, balance: 1000, met: [...GAMES], ...save });
    this.decks = [];
    this.visited = [];
    this.spots = new Map();
    this.device = device;
    this.screen = screenOf(device);
    this.surface = new Surface(this.screen.w, this.screen.h);
    const stage = this;
    this.game = {
      time: 0, hover: mouse(device), house: new House(this.store),
      get guest() { return this.house.guest; },
      files: { save: (name, bytes) => { this.saved = [name, bytes]; }, open: (done) => { this.asked = done; } },
      seat(name, floor) { return this.house.seat(name, floor); },
      options: new Options(() => { decorate(this.date); this.scene.resize(this.screen); }),
      shake() {}, buzz() {}, drape() {},
      go(name, options) { stage.visited.push([name, options]); if (stage.whole) stage.show(name, options); },
      cut(name, options) { this.go(name, options); },
      peek(name, options) { return stage.make(name, options); },
      step(name) { stage.visited.push([name]); stage.scene.leave(); stage.name = name; stage.scene = stage.made[name]; },
      rig: (name) => { const hand = this.decks.shift(); return hand === undefined ? undefined : RIG[name.replace(/^\w+-/, '')](hand); },
    };
    this.made = {};
    this.ui = {
      button: (id, box, label, action, { off = false, keys = [], href = '' } = {}) => {
        assert.ok(!this.spots.has(id), `dwa przyciski ${id}`);
        this.spots.set(id, { id, box, label, action, off, keys, href });
        return { hot: this.hot === id && !off, down: false };
      },
      announce: (text) => { this.voice = text; },
    };
  }

  make(name, options) {
    const scene = this.made[name] ||= SCENES[name](this.game);
    dress(this.game.guest.wardrobe.worn);
    decorate(this.date);
    address(this.game.guest.ledger.name);
    scene.resize(this.screen);
    scene.enter(options);
    return scene;
  }

  show(name, options) {
    this.scene?.leave();
    this.name = name;
    this.scene = this.make(name, options);
    return this.scene;
  }

  /** Stawia jedną scenę. Przejścia do innych tylko się zapisują w visited. */
  open(name, options) { this.whole = false; return this.show(name, options); }

  /** Cała gra: przejścia między scenami jak za kurtyną, tylko od razu. */
  start(name, options) { this.whole = true; return this.show(name, options); }

  resize(device) {
    this.screen = screenOf(device);
    this.game.hover = mouse(device);
    this.surface = new Surface(this.screen.w, this.screen.h);
    this.scene.resize(this.screen);
  }

  draw() {
    this.spots.clear();
    written = [];
    this.game.options.over(this.scene, this.surface, this.ui);
    this.written = written;
    return this.surface;
  }

  /** Czy Bolec mówi teraz coś z tego tematu. */
  says(topic, params) { return find(`say.${topic}`).some((line) => fill(line, { name: this.game.guest.ledger.name, ...params }) === this.scene.joker.text); }

  /** Czy ten napis widać teraz na ekranie. */
  shows(text) { this.draw(); return this.written.includes(String(text)); }

  /** Przepuszcza czas klatka po klatce; draw co ile klatek rysować. */
  async run(seconds, { fps = 60, draw = 0 } = {}) {
    for (let i = 0; i < seconds * fps; i++) {
      this.game.time += 1 / fps;
      if (!this.game.options.holds(this.scene)) this.scene.update(1 / fps);
      if (draw && i % draw === 0) this.draw();
      await new Promise(setImmediate);
    }
  }

  /** Czeka, aż warunek się spełni. */
  async until(done, limit = 20) {
    for (let t = 0; t < limit; t += 0.1) { if (done(this.scene)) return; await this.run(0.1); }
    throw new Error(`Nie doczekano się w ${limit} s: ${done}`);
  }

  /** Klika przycisk tak jak gracz: tylko gdy naprawdę jest na ekranie i działa. */
  press(id) {
    this.draw();
    const spot = this.spots.get(id);
    if (!spot) throw new Error(`Nie ma przycisku ${id}, są: ${[...this.spots.keys()].join(', ')}`);
    if (spot.off) throw new Error(`Przycisk ${id} jest wyłączony`);
    this.scene.rush?.();
    return spot.action();
  }

  /** Miejsce przy stole, przy którym się teraz siedzi. */
  get seat() { return this.scene.seat; }

  /** Strona wczytana od nowa, z tym samym zapisem. */
  reload(name = this.name, options) {
    this.store = new Store(this.store.storage);
    this.game.house = new House(this.store);
    this.made = {};
    this.scene = null;
    return this.open(name, options);
  }

  can(id) { this.draw(); const spot = this.spots.get(id); return Boolean(spot) && !spot.off; }

  /** Kręci kółkiem nad papierem i czeka, aż dojedzie. */
  async wheel(by) { this.scene.wheel(by); await this.until(({ goal }) => goal === null); }
}

/* ---------- stół ---------- */

/** Karty leżą, wynik rozliczony, stawka znowu na stole, można grać dalej. */
export const calm = ({ phase, clock, counted, onTable }) => phase === 'bet' && !clock.busy && counted === onTable;

/** Odcisk gry: portfel, rozdanie, karty na stole i animacje w pół drogi. Taki sam znaczy, że nic się nie ruszyło. */
export function print({ scene, game: { guest } }) {
  const cards = scene.piles.map((hand) => [hand.shown, hand.cards.map(({ turn, x, y }) => [turn, x.value, y.value])]);
  return JSON.stringify([guest.balance, guest.played, guest.tickets, scene.seat.state, scene.phase, scene.shown, scene.pot, scene.clock.time, scene.clock.jobs.size, cards]);
}

/**
 * Siada do stołu z ułożonymi rozdaniami. O ile w zapisie nie jest inaczej, karta stałego gościa jest już na dziś podbita, a wszystkie
 * odznaki zdobyte i zapłacone, więc portfel zmieniają tylko karty. bet, hints i reszta stanu stołu idą do zapisu tej gry.
 */
export async function sit(game, decks = [], { device, hints = false, bet, table = {}, ...save } = {}) {
  const badges = Object.fromEntries(ALL.map((id) => [id, today()]));
  const stage = new Stage(device, { ledger: { visit: gameDay(), badges, paid: ALL.length }, tables: { [game]: { hints, bet, ...table } }, ...save });
  stage.decks.push(...[decks].flat());
  stage.open(game);
  await stage.run(0.6);
  return stage;
}

/** Klika kolejne przyciski i czeka, aż stół znów czegoś chce od gracza. */
export async function play(stage, ...ids) {
  for (const id of ids) { stage.press(id); await stage.until(({ phase }) => phase !== 'busy'); }
  if (stage.scene.phase === 'bet') await stage.until(calm);
  return stage;
}

/** Po każdym rozdaniu licznik, stół i portfel muszą mówić to samo. */
export function tidy(stage, note = '') {
  const { scene, game: { guest } } = stage, { seat } = scene;
  assert.equal(scene.shown, guest.balance, `${note}: licznik pokazuje ${scene.shown}, a w portfelu jest ${guest.balance}`);
  assert.equal(scene.flying.size + scene.chips.size, 0, `${note}: coś jeszcze leci`);
  if (seat.bet === undefined) return;
  // na stole leży już stawka na następne rozdanie, a gdy nie ma za co grać, to nic
  const next = seat.broke ? 0 : seat.bet;
  assert.equal(worth(scene.heap), next, `${note}: stosik`);
  assert.ok(!next || stage.shows(brief(next)), `${note}: na stole nie widać stawki ${next}`);
}

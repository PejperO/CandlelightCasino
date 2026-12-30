/*
 * Scena bez przeglądarki: udaje ekran, przyciski i grę, żeby testy i podglądy mogły klikać i patrzeć na piksele.
 */
import assert from 'node:assert/strict';
import { worth } from '../js/art/chips.js';
import { dress } from '../js/art/look.js';
import { Font } from '../js/art/font.js';
import { Store, memory } from '../js/core/store.js';
import { stackedDeck } from '../js/game/deck.js';
import { ALL, today } from '../js/game/ledger.js';
import { Seat } from '../js/game/seat.js';
import { Surface } from '../js/gfx/surface.js';
import { address, fill, find, setLanguage } from '../js/i18n/index.js';
import { Table } from '../js/scenes/table.js';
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

export class Stage {
  constructor(device = ['iPhone 14 Safari', 390, 664, 3], { lang = 'pl', ...save } = {}) {
    setLanguage(lang);
    this.store = new Store(memory());
    this.store.set({ balance: 1000, bet: 50, ...save });
    this.decks = [];
    this.visited = [];
    this.spots = new Map();
    this.screen = screenOf(device);
    this.surface = new Surface(this.screen.w, this.screen.h);
    this.game = {
      time: 0, hover: mouse(device), seat: new Seat(this.store),
      shake() {}, buzz() {}, drape() {},
      go: (name, options) => { this.visited.push([name, options]); },
      rig: () => { const hand = this.decks.shift(); return hand ? stackedDeck(hand) : undefined; },
    };
    this.ui = {
      button: (id, box, label, action, { off = false, keys = [], href = '' } = {}) => {
        this.spots.set(id, { id, box, label, action, off, keys, href });
        return { hot: this.hot === id, down: false };
      },
      announce: (text) => { this.voice = text; },
    };
  }

  /** Stawia scenę na ekranie. */
  open(Scene, options) {
    dress(this.game.seat.wardrobe.worn);
    address(this.game.seat.ledger.name);
    this.scene = new Scene(this.game);
    this.scene.resize(this.screen);
    this.scene.enter(options);
    return this.scene;
  }

  /** Cała gra: przejścia między scenami jak za kurtyną, tylko od razu. */
  start(scenes, name, options) {
    const made = Object.fromEntries(Object.entries(scenes).map(([key, Scene]) => [key, new Scene(this.game)]));
    this.game.go = (next, more) => {
      this.visited.push([next, more]);
      this.scene?.leave();
      this.name = next;
      this.scene = made[next];
      dress(this.game.seat.wardrobe.worn);
      address(this.game.seat.ledger.name);
      this.scene.resize(this.screen);
      this.scene.enter(more);
    };
    this.game.go(name, options);
  }

  resize(device) {
    this.screen = screenOf(device);
    this.game.hover = mouse(device);
    this.surface = new Surface(this.screen.w, this.screen.h);
    this.scene.resize(this.screen);
  }

  draw() {
    this.spots.clear();
    written = [];
    this.scene.draw(this.surface, this.ui);
    this.written = written;
    return this.surface;
  }

  /** Czy Bolec mówi teraz coś z tego tematu. */
  says(topic, params) { return find(`say.${topic}`).some((line) => fill(line, { name: this.game.seat.ledger.name, ...params }) === this.scene.joker.text); }

  /** Czy ten napis widać teraz na ekranie. */
  shows(text) { this.draw(); return this.written.includes(String(text)); }

  /** Przepuszcza czas klatka po klatce; draw co ile klatek rysować. */
  async run(seconds, { fps = 60, draw = 0 } = {}) {
    for (let i = 0; i < seconds * fps; i++) {
      this.game.time += 1 / fps;
      this.scene.update(1 / fps);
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

  can(id) { this.draw(); const spot = this.spots.get(id); return Boolean(spot) && !spot.off; }
}

/* ---------- stół ---------- */

/** Karty leżą, wynik rozliczony, stawka znowu na stole, można rozdawać. */
export const calm = ({ phase, clock, counted, onTable }) => phase === 'bet' && !clock.busy && counted === onTable;

/** Odcisk gry: portfel, talia, ręka, karty na stole i animacje w pół drogi. Taki sam znaczy, że nic się nie ruszyło. */
export function print({ scene, game: { seat: { store, view, wardrobe, ...seat } } }) {
  const cards = scene.piles.map((hand) => [hand.shown, hand.cards.map(({ turn, x, y }) => [turn, x.value, y.value])]);
  return JSON.stringify([seat, scene.phase, scene.shown, scene.pot, scene.clock.time, scene.clock.jobs.size, cards]);
}

/**
 * Siada do stołu z ułożonymi rozdaniami. O ile w zapisie nie jest inaczej, karta stałego gościa jest już na dziś podbita, a wszystkie
 * odznaki zdobyte i zapłacone, więc portfel zmieniają tylko karty.
 */
export async function sit(decks = [], { school = false, device, ...save } = {}) {
  const badges = Object.fromEntries(ALL.map((id) => [id, today()]));
  const stage = new Stage(device, { met: true, asked: true, ledger: { visit: today(), badges, paid: ALL.length }, ...save });
  stage.decks.push(...[decks].flat());
  stage.open(Table, { school });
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
  const { scene, game: { seat } } = stage;
  assert.equal(scene.shown, seat.balance, `${note}: licznik pokazuje ${scene.shown}, a w portfelu jest ${seat.balance}`);
  // na stole leży już stawka na następne rozdanie, a gdy nie ma za co grać, to nic
  const next = seat.broke ? 0 : seat.bet;
  assert.equal(worth(scene.heap), next, `${note}: stosik`);
  assert.ok(!next || stage.shows(next), `${note}: na stole nie widać stawki ${next}`);
  assert.equal(scene.flying.size + scene.chips.size, 0, `${note}: coś jeszcze leci`);
}

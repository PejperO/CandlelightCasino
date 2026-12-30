/* Wstecz: historia przeglądarki w pigułce, razem z pomijaniem wpisów dodanych bez udziału gracza. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { random } from '../js/art/room.js';
import { STEPS, Trail } from '../js/core/trail.js';

/** Przed grą była inna strona. Safari pomija wpisy dodane dawno po dotknięciu, a Chrome te, spod których strona dołożyła następny bez dotknięcia. */
class Browser {
  constructor(name) { Object.assign(this, { name, now: 0, list: [{ outside: true }, { state: null }], at: 1, tapped: -Infinity, active: false, waiting: [] }); }

  get state() { return this.list[this.at].state; }

  tap() {
    this.tapped = this.now;
    this.active = true;
    for (const entry of this.list) entry.skip = false;
  }

  pushState(state) {
    if (!this.active) for (const entry of this.list) entry.skip = !entry.outside;
    this.list.splice(++this.at, Infinity, { state, alone: this.now - this.tapped > 10000 });
  }

  go(steps) { this.waiting.push({ when: this.now + 30, steps }); }

  /** Przycisk przeglądarki, a nie skrypt. */
  back() {
    let to = this.at - 1;
    if (this.name === 'chrome') while (this.list[to]?.skip) to--;
    else if (this.list[this.at].alone) {
      while (this.list[to]?.alone) to--;
      to = Math.max(0, to - 1);
    }
    this.move(to);
  }

  move(to) {
    this.at = to;
    this.active = false;
    if (!this.list[to].outside) this.onpopstate();
  }

  wait(ms) {
    this.now += ms;
    for (const { steps } of this.waiting.splice(0)) this.move(this.at + steps);
  }
}

/** To samo, co pętla w main.js, tylko bez rysowania. */
class Game {
  constructor(name) {
    Object.assign(this, { browser: new Browser(name), scene: 'hall', sheet: false, hands: 0, pressed: false });
    this.trail = new Trail(this.browser);
    this.browser.onpopstate = () => { if (this.trail.moved()) this.pressed = true; };
  }

  get out() { return Boolean(this.browser.list[this.browser.at].outside); }

  /** Kurtyna i kilka klatek po niej. */
  settle(ms = 1000) {
    if (this.pressed) { this.pressed = false; if (this.sheet) this.sheet = false; else this.exit(); }
    for (let i = 0; i < 4; i++) { this.browser.wait(ms / 4); this.trail.keep((STEPS[this.scene] || 0) + (this.sheet ? 1 : 0), this.browser.now); }
  }

  exit() { this.scene = this.scene === 'lesson' ? 'roulette' : this.scene === 'roulette' && this.hands ? 'summary' : 'hall'; }

  tap(change) { this.browser.tap(); this.trail.touch(this.browser.now); change(); this.settle(); }

  back() { this.browser.back(); if (!this.out) this.settle(); }

  /** Gest od krawędzi: przeglądarka oddaje stronie dotknięcie, a dopiero potem cofa. */
  swipe() { this.tap(() => {}); this.back(); }
}

for (const name of ['safari', 'chrome']) {
  test(`${name}: samo Wstecz po długiej przerwie idzie krok po kroku do sali`, () => {
    const game = new Game(name), seen = [];
    game.tap(() => { game.scene = 'roulette'; });
    game.tap(() => { game.hands = 1; });
    game.tap(() => { game.sheet = true; });
    while (!game.out) { seen.push(game.sheet ? 'ściąga' : game.scene); game.browser.wait(60000); game.back(); }
    assert.deepEqual(seen, ['ściąga', 'roulette', 'summary', 'hall']);
  });

  test(`${name}: przy dowolnym klikaniu Wstecz zamyka grę tylko z sali`, () => {
    const seed = Number(process.env.SEED) || Math.ceil(Math.random() * 1e9), chance = random(seed), pick = (list) => list[Math.floor(chance() * list.length)];
    for (let round = 0; round < 60; round++) {
      const game = new Game(name), road = [];
      const moves = {
        hall: [() => { game.scene = 'roulette'; game.hands = 0; }, () => { game.scene = 'roulette'; game.hands = 0; }],
        lesson: [() => { game.scene = 'roulette'; game.hands = 0; }, () => game.exit(), () => {}],
        roulette: [() => { game.hands++; }, () => { game.hands++; }, () => { game.scene = 'lesson'; }, () => { game.sheet = true; }, () => { game.sheet = true; }, () => game.exit()],
        summary: [() => { game.scene = 'roulette'; }, () => game.exit(), () => {}],
      };
      for (let step = 0; step < 60; step++) {
        const { scene, sheet, hands } = game, before = `SEED ${seed}: ${road.slice(-8).join(' > ')}`;
        if (chance() < 0.3) { game.settle(pick([2000, 30000])); road.push('przerwa'); continue; }
        if (chance() < 0.55) { game.tap(sheet ? () => { game.sheet = false; } : pick(moves[scene])); road.push(`${game.scene}${game.sheet ? '+ściąga' : ''}`); continue; }
        if (chance() < 0.5) game.back(); else game.swipe();
        road.push('WSTECZ');
        if (scene === 'hall') { assert.ok(game.out, `${before}: z sali wychodzi się z gry`); break; }
        assert.ok(!game.out, `${before}: ${scene}${sheet ? ' ze ściągą' : ''}, a Wstecz zamknęło grę`);
        assert.equal(game.sheet, false, before);
        assert.equal(game.scene, sheet || scene === 'lesson' ? 'roulette' : scene === 'roulette' && hands ? 'summary' : 'hall', before);
      }
    }
  });
}

test('po przeładowaniu w środku gry zbędne wpisy znikają, a sala dalej ma z czego wyjść', () => {
  const browser = new Browser('safari');
  for (const depth of [1, 2]) browser.pushState({ depth });
  const trail = new Trail(browser);
  browser.onpopstate = () => assert.equal(trail.moved(), false, 'to nie gracz cofnął');
  trail.keep(0, 0);
  trail.keep(0, 16); // cofanie w toku, drugiego nie trzeba
  browser.wait(100);
  assert.equal(browser.at, 1);
  assert.equal(trail.depth, 0);
});

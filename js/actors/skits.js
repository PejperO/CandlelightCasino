/*
 * Małe scenki przy stole, co kilkanaście rozdań jedna: kotka zrzuca monetę, do świecy przylatuje ćma, ktoś wygląda spod cylindra krupiera
 * albo wybiera się na spacer po krawędzi stołu. Nikt na nie nie czeka i nic w grze od nich nie zależy, a rozgrywają się tam,
 * gdzie nie ma kart ani przycisków. Kotka leży raz po prawej, raz po lewej stronie krupiera, więc ćma i mysz umieją w obie strony.
 */
import { COIN } from '../art/chips.js';
import { MOTH, MOUSE, WICKS } from '../art/props.js';
import { brink } from '../art/room.js';
import { audio } from '../core/audio.js';
import { Clock, ease } from '../core/anim.js';

/** Po ilu rozdaniach przychodzi pierwsza, a po ilu każda następna: najmniej i ile może dojść. */
const FIRST = [4, 5], NEXT = [10, 10];
/** Tyle sekund musi być spokój, zanim coś się zacznie. */
const CALM = 0.7;

const some = ([least, more]) => least + Math.floor(Math.random() * (more + 1));

export class Skits {
  /** table: scena, w której to wszystko się dzieje. Po każdej scence woła done(nazwa). */
  constructor(table) {
    Object.assign(this, { table, done: () => {}, clock: new Clock(), left: some(FIRST), calm: 0, bag: [], prop: null, depth: 0 });
  }

  get busy() { return this.clock.busy; }

  /** Kolejne rozdanie za nami. */
  count() { this.left--; }

  /** Przy stole przez dt sekund nic się nie działo. */
  wait(dt) {
    if (this.left > 0 || this.busy) return;
    this.calm += dt;
    if (this.calm > CALM) this.play(this.pick());
  }

  /** Każda scenka po kolei, w losowym porządku, więc żadna nie wraca, zanim nie było pozostałych. */
  pick() {
    if (!this.bag.length) this.bag = this.table.acts.map((name) => [Math.random(), name]).sort(([a], [b]) => a - b).map(([, name]) => name);
    return this.bag.pop();
  }

  play(name) {
    this.stop();
    Object.assign(this, { left: some(NEXT), calm: 0 });
    this[name]().then(() => { this.stop(); this.done(name); });
  }

  /** Przerywa scenkę w pół ruchu i odkłada wszystko na miejsce. */
  stop() {
    const { cat, house } = this.table;
    this.clock.clear();
    this.prop = null;
    cat.paw = house.hat = 0;
  }

  update(dt) { this.clock.update(dt); }

  /** Rysuje to, co bierze udział w scence. depth: 0 za świecami, 1 przed nimi, ale za kotką, 2 przed wszystkim. */
  draw(s, depth) { if (this.depth === depth) this.prop?.(s); }

  /** Czy kotka leży po lewej stronie krupiera. */
  get turned() { return this.table.cat.flip; }

  /** Dokąd ma patrzeć krupier, żeby widzieć punkt x. */
  watch(x) { const { at: { cx }, house } = this.table; house.look(Math.max(-1, Math.min(1, (x - cx) / 40)), 0); }

  /** Górna krawędź stołu w punkcie x. */
  rim(x) { const { at, screen } = this.table; return brink(x, screen.w, at); }

  /* ---------- scenki ---------- */

  /** Krupierowi wypada moneta i toczy się do kotki, a ona robi to, co zrobiłby każdy kot. */
  async coin() {
    const { clock, table: { cat, house, at } } = this, [sx, sy] = at.shuffler, from = at.cx + 14, stop = sx - 8, floor = sy + 17;
    let x, y, turn;
    const stroll = (to) => { x = to; y = this.rim(to + 4) - 5; turn = Math.abs(to - from) / 3; this.watch(to); };
    stroll(from);
    this.depth = 1;
    this.prop = (s) => s.blit(COIN[Math.floor(turn) % 4], Math.round(x), Math.round(y));
    await clock.run(1500, (t) => stroll(from + (stop - from) * t), ease.out);
    cat.wake(4.2);
    await clock.wait(900);
    await clock.run(220, (t) => { cat.paw = 5 * t; }, ease.out);
    await clock.wait(700); // patrzy prosto w oczy i dopiero wtedy pcha
    house.feel('wide', 1.6);
    const top = y;
    await clock.run(120, (t) => { cat.paw = 5 + 4 * t; x = stop - 3 * t; });
    await clock.run(300, (t) => { y = top + (floor - top) * t * t; x = stop - 3 - 3 * t; turn = t * 8; cat.paw = 9 * (1 - t); });
    audio.play('clink');
    for (const [high, ms] of [[7, 260], [3, 180]]) await clock.run(ms, (t) => { y = floor - high * 4 * t * (1 - t); turn = t * 4; });
    const lies = x;
    await clock.run(700, (t) => { x = lies + 22 * t; turn = t * 7; }); // i pod szufler
  }

  /** Ćma krąży przy świecy, a potem siada kotce na uchu. */
  async moth() {
    const { clock, table: { cat, candles, at, screen } } = this, lit = Math.max(0, candles.lit.findIndex(Boolean)); // wabi ją ta, która się pali
    const [left, top] = at.candles[Math.floor(lit / 3)] || at.candles[0], [wx, wy] = WICKS[lit % 3], flame = [left + wx - 1, top + wy - 6], ear = [at.shuffler[0] + (this.turned ? 29 : 8), at.shuffler[1] - 16];
    let [x, y] = [this.turned ? screen.w + 2 : -6, flame[1] - 6], wings = 14;
    this.depth = 2;
    this.prop = (s) => s.blit(MOTH[Math.floor(clock.time * wings) % 2], Math.round(x), Math.round(y));
    const go = (tx, ty, ms, wave) => { const [ax, ay] = [x, y]; return clock.run(ms, (t) => { x = ax + (tx - ax) * t; y = ay + (ty - ay) * t + Math.sin(t * Math.PI * wave) * 5; this.watch(x); }); };
    await go(flame[0] + 11, flame[1], 900, 3);
    await clock.run(2600, (t) => { const a = t * Math.PI * 6; x = flame[0] + Math.cos(a) * (11 - 3 * Math.sin(t * 9)); y = flame[1] + Math.sin(a) * 6; this.watch(x); });
    await go(...ear, 1900, 5);
    wings = 3;
    await clock.wait(500);
    cat.ear = 0;
    await clock.wait(450);
    cat.wake(2.6);
    await clock.wait(750);
    cat.hop.speed = 75;
    wings = 18;
    await go(this.turned ? -8 : screen.w + 8, ear[1] - 24, 900, 2);
  }

  /** Pod cylindrem krupiera ktoś mieszka. */
  async hat() {
    const { clock, table: { house } } = this;
    house.lodger = 0;
    await clock.run(320, (t) => { house.hat = 6 * t; }, ease.out);
    for (const [look, ms] of [[0, 450], [-1, 600], [0, 120], [1, 600], [0, 200], [null, 130], [0, 500]]) { house.lodger = look; await clock.wait(ms); }
    house.look(0, -1);
    await clock.wait(450);
    await clock.run(160, (t) => { house.hat = 6 * (1 - t); });
    house.feel('sharp', 1.2);
  }

  /** Mysz wychodzi zza świec i dochodzi prawie do kotki. */
  async mouse() {
    const { clock, turned: left, table: { cat, at } } = this, [near, far] = at.candles.map(([x]) => x), nap = at.shuffler[0] + 40;
    // po drodze do kotki z lewej potrafi stać świeca, a mysz wielkości świecy nie przeskoczy
    const home = left ? far + 8 : near + 6, half = at.cx - 6, end = left ? Math.max(nap, near > nap - 8 ? near + 27 : 0) + 4 : at.shuffler[0] - 17;
    let x = home, back = left, runs = true;
    this.depth = 0;
    this.prop = (s) => s.blit(MOUSE[runs ? Math.floor(x / 4) & 1 : 0], Math.round(x) - 1, this.rim(x + 6) - 4, { flipX: back });
    const run = async (to, speed) => {
      const from = x;
      runs = true;
      await clock.run((Math.abs(to - from) / speed) * 1000, (t) => { x = from + (to - from) * t; this.depth = Math.abs(x - home) < 26 ? 0 : 1; this.watch(x); });
      runs = false;
    };
    await run(half, 62);
    await clock.wait(650);
    await run(end, 62);
    await clock.wait(500);
    cat.ear = 0;
    await clock.wait(600);
    cat.wake(2.8);
    await clock.wait(420);
    back = !left;
    cat.hop.speed = 60;
    audio.play('squeak');
    await run(home, 130);
  }
}

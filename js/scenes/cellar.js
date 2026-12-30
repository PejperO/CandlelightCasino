/*
 * Drugi stół. Zasady i karty są te same, ale stawki nie mają górnej granicy, krupier nie jest taki uprzejmy, a kto nie ma
 * na najniższą, ten wylatuje. Bolec o tym miejscu nie wie, więc nikt tu niczego nie komentuje ani nie rozdaje prezentów.
 */
import { Candles } from '../actors/candles.js';
import { DealerActor } from '../actors/dealer.js';
import { Skull } from '../actors/skull.js';
import { CARD_H } from '../art/cards.js';
import { CHEST, COLD, GLOOMY, GRIP, LACQUER, drawHost, gate, hoard, masonry, portal, recede } from '../art/cellar.js';
import { CHIPS } from '../art/chips.js';
import { royal10, small7 } from '../art/font.js';
import { illuminate, panel, table } from '../art/room.js';
import { audio } from '../core/audio.js';
import { ease } from '../core/anim.js';
import { money } from '../game/coach.js';
import { CellarSeat, FEE } from '../game/cellar.js';
import { EXTRA } from '../game/ledger.js';
import { whole } from '../game/seat.js';
import { find, t } from '../i18n/index.js';
import { C } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { Table } from './table.js';

const nothing = () => {};
/** Puste miejsce po Bolcu. */
const NOBODY = Object.fromEntries(['setWidth', 'vanish', 'enter', 'leave', 'quip', 'say', 'hush', 'poke', 'update', 'draw', 'drawSpeech', 'hit', 'prodded'].map((name) => [name, nothing]));
/** Numer pierwszego żetonu, którym się tu gra, i ile żetonów mieści tacka. */
const FIRST = CHIPS.findIndex(({ value }) => value === FEE), TRAY = 4;
const MUTE = { button: () => ({ hot: false, down: false }), announce: nothing };
const any = (list) => list[Math.floor(Math.random() * list.length)];

export class Cellar extends Table {
  constructor(game) {
    super(game);
    Object.assign(this, { joker: NOBODY, cat: new Skull(), house: new DealerActor(drawHost), candles: new Candles(2, { map: COLD }), out: null });
  }

  get seat() { return this.own; }

  get busy() { return super.busy || Boolean(this.out); }

  enter() {
    const { store, ledger } = this.game.seat, { seat } = Object.assign(this, { own: new CellarSeat(store, { ledger }), out: null, barred: false });
    super.enter();
    if (seat.broke) return;
    const { name, badges: { [EXTRA]: known } } = ledger;
    ledger.earn(EXTRA);
    if (seat.playing) return;
    this.show('cellar', { hold: 1.5, wide: 3 });
    audio.play('toll');
    // za pierwszym razem zna imię, którego nikt mu nie podał
    this.whisper = name && (!known || Math.random() < 0.3) ? `${name}.` : any(find('cellar.hello'));
    this.clock.wait(2200).then(() => { this.whisper = ''; });
  }

  /** Monety są wspólne, więc stół na górze musi wiedzieć, ile ich zostało. Liczy się zapis, bo druga karta z grą mogła go zmienić. */
  leave() {
    super.leave();
    const { seat } = this.game;
    seat.balance = whole(seat.store.get('balance'), seat.balance);
    seat.gift(0);
  }

  exit() { this.game.go('menu'); }

  get exitLabel() { return t('ui.menuLabel'); }

  /* ---------- sala ---------- */

  build(screen, at) { return this.paint(screen, at); }

  get rooms() { return this.hall; }

  paint({ w, h, portrait }, at) {
    const { cx, arcY, sag, panelY, dealerY, dealerTop } = at, raw = new Surface(w, h), top = new Surface(w, h), desk = new Surface(w, h), base = arcY + sag + 3, high = Math.min(portrait ? 30 : 38, arcY - 4);
    masonry(raw, 0, 0, w, base + 12);
    portal(raw, cx, dealerTop + 20, 29);
    // hałdy złota po obu stronach krupiera
    if (portrait) {
      hoard(raw, -14, cx - 18, 22, high, base, { seed: 2 });
      hoard(raw, cx + 20, w + 16, w - 26, high + 4, base, { seed: 6 });
    } else {
      hoard(raw, cx * 0.24, cx - 30, cx * 0.62, high, base, { seed: 2 });
      raw.blit(CHEST, cx * 0.24 - 8, arcY - 8);
      hoard(raw, -20, cx * 0.3, 8, high - 8, base, { seed: 9 });
      hoard(raw, cx + 30, w - cx * 0.2, cx * 1.36, high, base, { seed: 5 });
      raw.blit(CHEST, w - cx * 0.2 - 22, arcY - 8, { flipX: true });
      hoard(raw, w - cx * 0.26, w + 20, w - 6, high - 6, base, { seed: 3 });
    }
    table(top, { arcY, sag, bottom: panelY });
    raw.blit(top, 0, 0, { map: GLOOMY });
    // gdzie widać złoto, tam potrafi błysnąć
    this.gold = Array.from({ length: w * base }, (_, i) => [i % w, Math.floor(i / w)]).filter(([x, y]) => !top.get(x, y) && [C.g4, C.g5].includes(raw.get(x, y)));
    const lights = [
      ...at.candles.map(([x, y]) => ({ x: x + 14, y: y + 2, rx: portrait ? 92 : 112, ry: portrait ? 76 : 86, power: 0.86 })),
      { x: cx, y: (dealerY + panelY) / 2, rx: portrait ? w * 0.6 : w * 0.4, ry: (panelY - arcY) * 0.56, power: 0.74 },
      { x: cx, y: dealerTop + 20, rx: 62, ry: 56, power: 0.95 },
      ...(portrait ? [{ x: w - 24, y: arcY, rx: 78, ry: 62, power: 0.72 }] : [0.08, 0.92].map((side) => ({ x: w * side, y: arcY, rx: 96, ry: 60, power: 0.6 }))),
    ];
    panel(desk, panelY, h - panelY);
    const paint = (power, ambient) => illuminate(raw.copy(), lights.map((light) => ({ ...light, power: light.power * power })), { ambient, clip: [0, 0, w, panelY] }).blit(desk, 0, 0, { map: LACQUER });
    return { glow: [paint(0.9, 0.2), paint(1, 0.22), paint(1.08, 0.24)], gloom: paint(0.42, 0.12), bright: paint(1.3, 0.4) };
  }

  /** Złoto za stołem co chwilę gdzieś błyśnie. */
  drawFloor(s, flicker) {
    super.drawFloor(s, flicker);
    const { game: { time }, gold } = this;
    for (let i = 0; i < 5; i++) {
      const clock = time * 0.7 + i / 5, [x, y] = gold[(Math.floor(clock) * 5 + i) * 7919 % gold.length];
      if (clock % 1 < 0.24) s.set(x, y, 'i4').set(x - 1, y, 'g5').set(x + 1, y, 'g5').set(x, y - 1, 'g5').set(x, y + 1, 'g5');
    }
  }

  drawPrint(s) {
    if (this.banner) return;
    const { at } = this, y = Math.round((at.dealerY + at.playerY + CARD_H) / 2) - 12;
    royal10.center(s, t('cellar.title'), at.cx, y - 6, 'g2');
    small7.center(s, t('cellar.from', { min: money(this.seat.min) }), at.cx, y + 10, 'r3');
    small7.center(s, t('cellar.free'), at.cx, y + 21, 'r3');
  }

  /* ---------- stawka ---------- */

  get highest() { return CHIPS.length - 1; }

  /** Cztery kolejne nominały. Im grubszy portfel, tym grubsze. */
  get tray() {
    const { balance } = this.seat, last = Math.max(FIRST + TRAY - 1, CHIPS.findLastIndex(({ value }) => value <= balance));
    return Array.from({ length: TRAY }, (_, i) => last - TRAY + 1 + i);
  }

  get second() {
    const { seat } = this;
    return { id: 'all', key: 'a', ramp: 'r', label: t('cellar.all'), spoken: t('cellar.allLabel', { sum: seat.limit }), act: () => this.shove(), off: seat.bet >= seat.limit };
  }

  /** Wszystko na stół. */
  shove() {
    const { seat, at: { hud: [x, y] } } = this;
    if (this.phase !== 'bet' || this.game.time < this.guard || !seat.raise(Infinity)) return;
    this.house.feel('wide', 1.4);
    audio.play('chip');
    this.toss(this.tray.at(-1), [x + 12, y + 10], this.top, 260).then(() => { this.staked = seat.bet; });
  }

  get feast() { return Math.max(5000, this.seat.balance * 0.4); }

  /* ---------- co przy tym stole działa inaczej ---------- */

  get help() { return {}; }
  get progress() { return null; }
  get generous() { return false; }

  comment() { return null; }
  tease() {}
  drawSlot() {}

  warm() { audio.scene('cellar', Math.max(0, Math.min(3, this.seat.session.streak - 1))); }

  gloomy(hard = false) { super.gloomy(hard); this.house.feel('smile', 2.6); }

  /** Żadnych prezentów: albo jest za co grać dalej, albo są drzwi. */
  reward() { if (this.seat.broke) this.evict(); }

  rescue() { this.evict(); }

  /** Krótkie słowo, gasną świece, łapią za kołnierz i trzaskają drzwi. Podsumowania nie ma. */
  async evict() {
    if (this.barred) return;
    this.barred = true;
    const { clock, house, candles, game } = this, out = { grab: 0, away: 0, shut: 0 };
    this.open('busy');
    await clock.wait(900);
    this.out = out;
    house.feel('sharp', 60);
    house.look(0, 1);
    house.lean(3);
    this.whisper = any(find('cellar.out'));
    this.voice = t('cellar.thrown');
    audio.play('toll');
    await clock.wait(1100);
    for (const [i, lit] of candles.lit.entries()) {
      if (!lit) continue;
      candles.snuff(i);
      audio.play('puff');
      await clock.wait(90);
    }
    this.gloom = Infinity;
    await clock.wait(260);
    audio.play('grab');
    await clock.run(170, (u) => { out.grab = u; }, ease.out);
    game.shake(7, 0.4);
    game.buzz([70, 40, 70]);
    await clock.wait(520);
    this.whisper = '';
    audio.play('curtain');
    await clock.run(560, (u) => { out.away = u; }, (u) => u * u);
    audio.play('slam');
    await clock.run(140, (u) => { out.shut = u; }, (u) => u * u);
    game.shake(10, 0.55);
    game.buzz([140]);
    await clock.wait(1250);
    game.go('menu');
  }

  draw(s, ui) {
    const { out, at: { cx, dealerY, panelY }, game: { time } } = this, { grab, away, shut } = out || {};
    super.draw(s, grab ? MUTE : ui);
    if (!grab) return;
    ui.announce(this.voice);
    if (away) recede(s, s.copy(), 1 - 0.9 * away, cx, dealerY);
    const pull = Math.round((1 - grab) * GRIP.w - Math.sin(time * 30) * 1.5 * (1 - away)), y = Math.round(Math.min(panelY - GRIP.h - 8, s.h * 0.52));
    s.blit(GRIP, -pull, y).blit(GRIP, s.w - GRIP.w + pull, y + 5, { flipX: true });
    if (!shut) return;
    const half = Math.ceil(s.w / 2), door = this.door?.h === s.h && this.door.w === half ? this.door : (this.door = gate(half, s.h)), gap = Math.round(half * (1 - shut));
    s.blit(door, -gap, 0).blit(door, s.w - half + gap, 0, { flipX: true });
  }

  tap(x, y) { if (!this.out) super.tap(x, y); }
}

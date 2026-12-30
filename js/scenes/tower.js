/*
 * Ostatnie piętro najwyższej wieży: wejście na klucz, stawki od 500 i dwór zamiast mieszczan. Pod arkadami płyną chmury,
 * w niszy siedzi wyrocznia, a przy jednym stole goście grają między sobą i nikogo nie dopuszczają.
 */
import { Candles } from '../actors/candles.js';
import { DealerActor } from '../actors/dealer.js';
import { Company } from '../actors/patrons.js';
import { dealerOf } from '../art/dealer.js';
import { royal10, small7 } from '../art/font.js';
import { rug, warmth } from '../art/hall/room.js';
import { DEPTH, TABLE_H, drawWheel, gameTable } from '../art/hall/tables.js';
import { NOBLES } from '../art/patrons.js';
import { pennant } from '../art/pennants.js';
import { drawPurse } from '../art/purse.js';
import { illuminate } from '../art/room.js';
import { REGAL, SHRINE, alcove, arcade, clouds, drape, drawOrb, gleam, heavens, marble } from '../art/tower.js';
import { button, drawWhisper, plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Clock } from '../core/anim.js';
import { capacity, crowd } from '../game/crowd.js';
import { TICKET_EVERY } from '../game/guest.js';
import { LOFTY } from '../game/house.js';
import { GAMES } from '../game/ledger.js';
import { money } from '../game/talk.js';
import { find, language, t } from '../i18n/index.js';
import { Surface, dither } from '../gfx/surface.js';
import { corner } from './corner.js';
import { cryptLayout } from './crypt.js';
import { any } from './grim.js';
import { waiting } from './hall.js';
import { HEADS } from './royal.js';

/** Stół, przy którym goście grają między sobą. */
const TEXAS = 'texas', BACK = ['baccarat', TEXAS], FRONT = ['blackjack', 'roulette'], ORDER = [...BACK, ...FRONT];

/** Stoły stoją tak samo jak na najniższym piętrze, bo to ten sam obrys murów. */
export function towerLayout(screen) {
  const { stands, tables: { holdem, ...tables }, seats, ...at } = cryptLayout(screen), { x, y, w } = holdem, lane = seats[1].way[0][1];
  return {
    ...at, tables: { ...tables, [TEXAS]: holdem }, shrine: [at.cx - Math.round(SHRINE.w / 2), at.floor - 13], orb: [at.cx, at.floor - 20],
    seats: [...seats.map((seat) => (seat.table === 'holdem' ? { ...seat, table: TEXAS } : seat)), { table: TEXAS, x: x + w - 17, foot: y + TABLE_H + 4, flip: true, way: [[x + w - 17, lane]] }],
  };
}

export class Tower {
  constructor(game) {
    this.game = game;
    this.clock = new Clock();
    this.dealers = { ...Object.fromEntries(LOFTY.map((name) => [name, new DealerActor(dealerOf(HEADS[name]))])), [TEXAS]: new DealerActor(dealerOf('feather')) };
    this.seer = new DealerActor(dealerOf('veil'));
    this.company = new Company({ place: 'tower' });
    this.company.treated = true; // tu każdy trzyma puchar, i to swój
    this.candles = new Candles(ORDER.length, { single: true });
    this.warm = {};
    this.turn = this.time = 0;
    this.whisper = '';
  }

  get guest() { return this.game.guest; }

  get busy() { return this.clock.busy || this.company.busy || Boolean(this.whisper) || Object.values(this.warm).some((heat) => heat > 0); }

  enter() {
    const { clock, game } = this;
    clock.clear();
    Object.assign(this, { whisper: '', hot: null, gaze: null });
    if (!this.guest.key) { game.go('hall'); return; }
    this.candles.lit.fill(1);
    this.gather(true);
    audio.scene('tower');
    clock.wait(700).then(() => this.murmur('tower.hello'));
  }

  leave() { this.clock.clear(); this.company.hush(); }

  exit() { this.game.go('hall'); }

  /** Dwór przychodzi po zmroku, tak jak wszyscy, ale nigdy nie jest tu pusto. */
  gather(now = false) { this.census = 20; this.company.invite(crowd(NOBLES, Math.min(this.at.w >= 460 ? 5 : 4, capacity(new Date().getHours(), 1)), { salt: 80 }), now); }

  /** Wyrocznia mówi szeptem i jednym zdaniem. */
  murmur(topic) {
    this.whisper = any(find(topic));
    this.seer.feel('wide', 0.8);
    this.clock.wait(2500).then(() => { this.whisper = ''; });
  }

  /* ---------- malowanie ---------- */

  resize(screen) {
    const { w, h } = screen, at = this.at = towerLayout(screen), s = new Surface(w, h), { cx, floor } = at;
    this.screen = screen;
    this.sky = heavens(w, floor, { moon: [Math.round(w * 0.7), Math.round(floor * 0.4), 11] });
    this.drift = [[clouds(w, 30, { seed: 4, far: true }), floor - 44, 1.3], [clouds(w, 26, { seed: 9 }), floor - 33, 3]];
    s.blit(arcade(w, floor, { cx, gap: 34 }).art, 0, 0);
    alcove(s, cx, at.hole, 29, floor);
    marble(s, floor);
    rug(s, cx - 62, cx + 62, floor + 9, h - 4, { lean: 16 });
    // proporce z wydarzeń wiszą pod sufitem po obu stronach niszy
    this.poles = [-1, 1].flatMap((side) => [0, 1, 2].map((i) => [cx + side * (38 + i * 11) - 4, 13]));
    for (const name of ORDER) { const { x, y, w: wide } = at.tables[name]; s.shadow(new Surface(wide, 7, 'n0').panel(0, 0, wide, 7, 'n0', 3), x + 3, y + TABLE_H - 5); }
    this.company.resize(at.seats);
    this.back = illuminate(s, this.lamps, { ambient: 0.4 }).blit(drape(w), 0, -4);
    this.words = null;
  }

  write() {
    if (this.words === language()) return;
    this.words = language();
    const { at, lamps } = this, lit = (art, x, y) => illuminate(art.copy(), lamps.map((lamp) => ({ ...lamp, x: lamp.x - x, y: lamp.y - y })), { ambient: 0.4 });
    this.things = { oracle: { x: at.shrine[0], y: at.shrine[1], art: SHRINE } };
    for (const name of ORDER) { const { x, y, w } = at.tables[name]; this.things[name] = { x, y, art: gameTable(name === TEXAS ? 'holdem' : name, w - 2, find(name === TEXAS ? 'tower.texas' : `hall.${name}`)[0]).recolored(REGAL) }; }
    for (const thing of Object.values(this.things)) { thing.bright = gleam(thing.art).outlined('g4'); thing.art = lit(thing.art, thing.x, thing.y); }
  }

  get lamps() {
    const { at } = this;
    return [...at.candles.map(([x, y]) => ({ x: x + 4, y: y + 4, rx: 118, ry: 74, power: 0.62 })), { x: at.cx, y: at.floor - 18, rx: 92, ry: 74, power: 0.55 }, { x: at.w * 0.7, y: at.floor + 20, rx: 96, ry: 70, power: 0.25 }];
  }

  put(s, name) {
    const { x, y, art, bright } = this.things[name], heat = this.warm[name] || 0;
    s.blit(art, x, y);
    if (heat >= 1) s.blit(bright, x - 1, y - 1);
    else if (heat) for (let j = 0; j < bright.h; j++) for (let i = 0; i < bright.w; i++) if (bright.px[j * bright.w + i] && dither(i, j, heat)) s.set(x - 1 + i, y - 1 + j, bright.px[j * bright.w + i]);
  }

  /* ---------- klatka ---------- */

  update(dt) {
    this.time += dt;
    this.clock.update(dt);
    this.candles.update(dt);
    this.seer.update(dt);
    for (const dealer of Object.values(this.dealers)) dealer.update(dt);
    this.company.update(dt, this.game.calm);
    if ((this.census -= dt) < 0) this.gather();
    this.turn += dt * (this.warm.roulette ? 1.5 : 0.3);
    for (const name of Object.keys(this.warm)) this.warm[name] = Math.max(0, Math.min(1, this.warm[name] + (this.hot === name ? dt : -dt) * 8));
    if (this.gaze === this.hot) return;
    this.gaze = this.hot;
    const host = this.hot === 'oracle' ? this.seer : this.dealers[this.hot];
    if (!host) return;
    host.feel('wide', 0.5);
    host.look(0, 1);
    this.company.notice(this.hot);
  }

  draw(s, ui) {
    this.write();
    const { at, time, game, guest } = this;
    ui.announce(this.whisper || this.company.murmur.text?.replaceAll('*', '') || '');
    this.hot = null;
    s.px.set(this.sky.px);
    for (const [art, y, speed] of this.drift) { const x = game.calm ? 0 : Math.floor(time * speed) % s.w; s.blit(art, -x, y).blit(art, s.w - x, y); }
    s.blit(this.back, 0, 0);
    guest.bar.flags.slice(0, this.poles.length).forEach((name, i) => s.blit(pennant(name, true), ...this.poles[[2, 3, 1, 4, 0, 5][i]]));
    this.drawOracle(s, ui);
    const front = at.tables.blackjack.y + TABLE_H, crowd = (from, to) => this.company.draw(s, [from, to], { lamps: () => this.lamps, mix: 'tower', ambient: 0.5 });
    for (const name of BACK) this.drawTable(s, ui, name);
    crowd(0, front);
    for (const name of FRONT) this.drawTable(s, ui, name);
    crowd(front, Infinity);
    this.company.spots(ui, at);
    this.drawLeave(s, ui);
    drawPurse(s, ...at.purse, guest.balance, { part: (guest.played % TICKET_EVERY) / TICKET_EVERY });
    corner(s, ui, game, at.icons, {});
    this.company.drawSpeech(s, at.left + 3, at.right - 3);
    if (this.whisper) drawWhisper(s, this.whisper, at.cx, at.floor + 12);
    else if (this.hot) this.drawSign(s, this.hot);
  }

  /** Pole do kliknięcia. Pamięta, co jest pod myszą. */
  spot(ui, name, id, box, label, act, keys = []) {
    const state = ui.button(id, box, label, act, { keys });
    if (state.hot || state.down) this.hot = name;
    if (state.hot && !(name in this.warm)) this.warm[name] = 0;
  }

  drawOracle(s, ui) {
    const { at: { cx, floor, hole, shrine: [x, y], orb }, time } = this;
    this.spot(ui, 'oracle', 'tower-oracle', [cx - 26, hole - 12, 52, y + 14 - hole], t('tower.oracleLabel'), () => this.consult());
    this.seer.draw(s, cx, hole - 16, floor - 6);
    this.put(s, 'oracle');
    drawOrb(s, ...orb, 8, time, this.warm.oracle || 0);
    warmth(s, ...orb, 26, 22, 0.22 + Math.sin(time * 1.6) * 0.06);
  }

  /** Wyrocznia jeszcze nie rozdaje, ale lubi, gdy się ją pyta. */
  consult() { audio.play('charm'); this.clock.clear(); this.murmur('tower.soon'); }

  drawTable(s, ui, name) {
    const { at, time } = this, { x, y, w, cx, top } = at.tables[name], i = ORDER.indexOf(name), box = [x + 2, y - 8, w - 4, TABLE_H + 6], [px, py] = at.candles[i];
    if (name === TEXAS) this.spot(ui, name, 'tower-texas', box, t('tower.texasLabel'), () => this.intrude());
    else this.spot(ui, name, `tower-${name}`, box, t('tower.sit', { game: t(`games.${name}`), min: money(this.game.seat(name, 'tower').min) }), () => this.sit(name), [String(GAMES.indexOf(name) + 1)]);
    this.dealers[name].draw(s, cx, top, y + 2);
    this.put(s, name);
    if (name === 'roulette') { const wheel = this.wheel ||= new Surface(50, 30); drawWheel(wheel.clear(), 25, 14, this.turn, 1.2 - this.turn * 1.7); s.blit(wheel, x + 3, y + Math.round(DEPTH / 2) - 13); }
    warmth(s, px + 4, py + 2, 17, 13, 0.3);
    this.candles.draw(s, at.candles.map((spot, k) => (k === i ? spot : [-99, -99])));
    if (name !== TEXAS && this.game.seat(name, 'tower').playing) s.blit(waiting(Math.floor(time * 2) % 2), Math.round(cx + 24), top - 2 - Math.round(Math.abs(Math.sin(time * 3)) * 2));
  }

  sit(name) {
    const seat = this.game.seat(name, 'tower');
    if (!seat.playing && seat.broke) { audio.play('push'); this.clock.clear(); this.murmur('tower.short'); return; }
    audio.play('chip');
    this.game.go(`tower-${name}`);
  }

  /** Do stołu, przy którym goście grają między sobą, nikt nie zaprasza. */
  intrude() { audio.play('push'); this.dealers[TEXAS].feel('sharp', 1.4); this.clock.clear(); this.murmur('tower.taken'); }

  drawLeave(s, ui) {
    const [x, y, w, h] = this.at.leave;
    s.blit(button({ w, h, ramp: 'n', label: t('tower.down'), small: true, ...ui.button('exit', [x, y, w, h], t('ui.hallLabel'), () => this.exit(), { keys: ['escape', 'q', '9'] }) }), x, y);
  }

  drawSign(s, name) {
    if (!this.game.hover) return;
    const spot = this.at.tables[name] ?? { cx: this.at.cx, top: this.at.floor + 26 }, seat = LOFTY.includes(name) && this.game.seat(name, 'tower');
    const [title, note] = find(seat ? `hall.${name}` : `tower.${name}`), sub = seat ? (seat.playing ? t('hall.held') : t('tower.from', { min: money(seat.min), max: money(seat.max) })) : note;
    const w = Math.max(royal10.measure(title), small7.measure(sub)) + 18, x = Math.round(Math.max(3, Math.min(this.at.w - w - 3, spot.cx - w / 2))), y = Math.max(26, Math.round(spot.top - 27 + (1 - (this.warm[name] ?? 1)) * 5)), art = plaque(w, 28, { edge: 'g4' });
    s.shadow(art, x + 2, y + 3).blit(art, x, y);
    royal10.center(s, title, x + w / 2, y + 6, 'n0');
    royal10.center(s, title, x + w / 2, y + 5, 'g4');
    small7.center(s, sub, x + w / 2, y + 17, seat && seat.broke && !seat.playing ? 'n5' : 'i2');
  }
}

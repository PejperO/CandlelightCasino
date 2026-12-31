/*
 * Pięć płomieni, na posadzce, dokładnie tam, gdzie leży znak. Nad jego środkiem wisi karta, obok niej zatrzymuje się następna, a pokonana płonie
 * i zapala jeden z końców gwiazdy. Stosik rośnie razem z nagrodą. Faza poza wspólnymi: choose (gra czeka na odpowiedź).
 */
import { Napper } from '../../actors/cat.js';
import { Sigil } from '../../actors/sigil.js';
import { CARD_H, CARD_W } from '../../art/cards.js';
import { LACQUER, altar, chain, drawSkull, masonry, niche, portal } from '../../art/crypt.js';
import { royal10, small7 } from '../../art/font.js';
import { panel, shades } from '../../art/room.js';
import { carve, hoverShade, paving } from '../../art/tables/flames.js';
import { drawLadder, ladderHeight } from '../../art/tables/ladder.js';
import { drawAsh } from '../../art/tables/oracle.js';
import { audio } from '../../core/audio.js';
import { spell } from '../../game/deck.js';
import { TIPS } from '../../game/flames/flames.js';
import { brief, money, oneOf, signed } from '../../game/talk.js';
import { Surface } from '../../gfx/surface.js';
import { find, t } from '../../i18n/index.js';
import { LOOKS } from '../felt.js';
import { wideLayout } from '../layout.js';
import { FlamesSheet } from '../sheets/flames.js';
import { StakeTable } from './stake.js';

/** Tyle ms płonie pokonana karta. */
const BURN = 480;
/** Tyle końców gwiazdy zajmuje miejsce na zewnątrz kręgu. */
const RIM = 1.14;
/** Mnożnik po ludzku: x1,42, a duży bez groszy. */
const times = (n) => `x${(n < 10 ? n.toFixed(2) : n.toFixed(1)).replace('.', t('units.point'))}`;

export class Flames extends StakeTable {
  constructor(game, options) { super(game, options); this.cat = new Napper(); this.sigil = new Sigil({ tall: true }); }

  get name() { return 'flames'; }

  clean() { super.clean(); this.ash = null; this.sigil?.hold(0); }

  layout(screen) {
    const at = wideLayout(screen), { left, right, mid, top, arcY, panelY, side } = at, back = arcY + 24, ry = Math.floor((panelY - 5 - back) / 2 / RIM), rx = Math.min(Math.round(ry * 2.1), Math.floor((right - left) / 2 / RIM) - 2), cy = Math.round((back + panelY - 5) / 2);
    const playerY = Math.round(cy - CARD_H / 2) - 5, tall = ladderHeight(TIPS), floorY = arcY + 10;
    return {
      ...at, host: mid, floorY, playerY, dealerY: playerY - 40, sign: [mid, cy, rx, ry], stack: [right - 30, panelY - 30], altar: [mid - 48, arcY - 1], shuffler: [mid - 21, arcY + 21],
      candles: [[mid - 78, floorY - 12], [mid + 50, floorY - 12]], ladder: [side[0], Math.round((top + panelY - tall - 24) / 2), side[1] - side[0], tall],
    };
  }

  /* ---------- miejsce ---------- */

  get tableless() { return true; }

  /** Posadzka z bliska. Za znakiem stoi ten sam sarkofag, portal i mur, które widać z daleka. */
  paint({ w, h }, { host, floorY, panelY, dealerTop, sign, altar: [ax, ay], candles, hud, icons }) {
    const raw = new Surface(w, h), desk = new Surface(w, h), [cx, cy, rx, ry] = sign, hole = dealerTop + 20;
    masonry(raw, 0, 0, w, floorY);
    for (const [dx, long] of [[-46, 8], [46, 8], [-83, 5], [-121, 9]]) chain(raw, host + dx, long);
    // nisze tylko tam, gdzie nie zasłaniają ich świece, portfel ani ikony
    for (const side of [-1, 1]) for (let at = 103; at < w; at += 37) { const x = host + side * at - 13; if (x > hud[0] + 92 && x + 27 < icons[0] - 64) drawSkull(niche(raw, x, floorY - 29), x + 4, floorY - 22); }
    portal(raw, host, hole, 29);
    paving(raw, floorY, panelY, sign);
    this.sigil.resize(...sign);
    carve(raw, this.sigil.marks);
    const slab = altar(96, 24, { bare: true });
    raw.shadow(slab, ax + 2, ay + 3).blit(slab, ax, ay);
    this.gold = [];
    const lights = [
      ...candles.map(([x, y]) => ({ x: x + 14, y: y + 6, rx: 104, ry: 82, power: 0.8 })), { x: cx, y: cy, rx: rx * 1.5, ry: ry * 1.5, power: 0.74 },
      { x: host, y: hole, rx: 62, ry: 56, power: 0.95 }, { x: w * 0.06, y: cy, rx: 96, ry: 90, power: 0.5 },
    ];
    panel(desk, panelY, h - panelY);
    return shades(raw, lights, [[0.9, 0.16], [1, 0.18], [1.08, 0.2], [0.42, 0.1], [1.3, 0.36]], [0, 0, w, panelY], (room) => room.blit(desk, 0, 0, { map: LACQUER }));
  }

  /** Jedna karta wisi nad środkiem znaku, a dwie obok siebie. */
  arrange(now = false) {
    if (!this.at) return;
    const { mid, playerY } = this.at, [hand] = this.hands, n = hand.cards.length, width = n > 1 ? CARD_W * 2 + 6 : CARD_W, x = Math.round(mid - width / 2);
    Object.assign(hand, { x, y: playerY, width, shownWidth: width });
    hand.cards.forEach((card, i) => { card.sway = 2; card.moveTo(x + i * (CARD_W + 6), playerY); if (now) card.settle(); });
  }

  /** Karta zatrzymuje się w powietrzu, więc nie ma z czego wzbić kurzu. */
  dust() {}

  value() { return ''; }

  /* ---------- przebieg ---------- */

  start() { const events = super.start(); if (events) this.sigil.hold(0); return events; }

  resume() {
    const { round } = this.seat;
    this.put(this.hands[0], [round.card]);
    this.pot = round.pot;
    this.sigil.hold(round.lit);
    this.open('busy');
  }

  settleDown() { super.settleDown(); if (this.seat.playing) this.pot = this.seat.round.pot; }

  get steps() { return STEPS; }

  proceed() {
    const { round: { card, odds, pot } } = this.seat;
    this.open('choose');
    this.voice = t('flames.view', { card: spell([card]), up: times(odds.up.times), down: times(odds.down.times), pot: money(pot) });
  }

  answer(way) {
    if (this.phase !== 'choose' || this.game.time < this.guard) return;
    audio.play('click');
    this.resolve(this.seat.guess(way));
  }

  take() {
    if (this.phase !== 'choose' || this.game.time < this.guard || !this.seat.round.lit) return;
    audio.play('stand');
    this.resolve(this.seat.take());
  }

  async resolve(events) { this.whisper = ''; this.open('busy'); await this.run(events); }

  /** Pokonana karta płonie, a na jej miejsce wsuwa się nowa. */
  async kindle({ lit, pot }) {
    const { hands: [hand], sigil } = this, old = hand.cards.shift();
    this.ash = { card: old.card, x: Math.round(old.x.value), y: Math.round(old.y.value), at: 0 };
    audio.play('charm');
    await this.clock.wait(BURN);
    this.ash = null;
    sigil.hold(lit);
    sigil.flare(0.25 + lit * 0.12);
    audio.play('match');
    this.arrange();
    this.pot = pot;
    this.house.feel('smile', 1.2);
    if (lit < TIPS) this.whisper = oneOf(find('flames.more'));
    await this.clock.wait(260);
  }

  async settle() {
    const { seat, sigil, hands: [hand] } = this, { round } = seat, { net, lit, result } = round, won = result === 'win', all = lit === TIPS;
    Object.assign(hand, { tone: won ? 'gold' : 'bad', pop: 1 });
    this.voice = net ? t(net > 0 ? 'voice.win' : 'voice.lose', { net: Math.abs(net) }) : t('voice.push');
    if (won) {
      this.show(all ? 'five' : 'win', { hold: all ? 1.7 : 1 });
      audio.play(all ? 'jackpot' : 'win', seat.session.streak);
      this.party(all || net >= this.feast);
      this.fx.sparks(hand.x, hand.y, CARD_W, CARD_H, all ? 34 : 14);
      if (net) this.label(signed(net, money), this.at.mid, this.at.playerY - 10);
      this.house.feel('wide', all ? 3 : 1);
      if (all) { sigil.flare(1.4); audio.play('toll'); this.whisper = oneOf(find('flames.five')); }
    } else {
      for (let i = sigil.flames; i > 0; i--) { sigil.snuff(); audio.play('puff'); await this.clock.wait(90); }
      this.show('dark', { look: LOOKS.lose, hold: 0.9 });
      audio.play('lose');
      this.gloomy(lit > 1);
      this.whisper = oneOf(find('flames.out'));
    }
    this.conclude();
    await this.collect(round, all);
    this.whisper = '';
    if (won) sigil.fade();
    this.reward();
  }

  reading() { return new FlamesSheet(this); }

  /* ---------- klatka ---------- */

  /** Napis wykuty w kamieniu. Bruzda dookoła liter oddziela je od linii znaku. */
  sew(s, font, text, x, y, ink = 'r4') {
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) font.center(s, text, x + a, y + b, 'n0');
    font.center(s, text, x, y, ink);
  }

  /** Znak żyje cały czas. */
  get busy() { return true; }

  update(dt) {
    super.update(dt);
    this.sigil.update(dt);
    if (this.ash) this.ash.at = Math.min(1, this.ash.at + (dt * 1000) / BURN);
  }

  drawPrint(s) {
    const { at, sigil, seat: { round }, hands: [hand], wood, game: { time } } = this, [x, y, w, tall] = at.ladder, prizes = round?.prizes ?? [], lit = sigil.flames;
    sigil.draw(s, 1.35);
    const rows = Array.from({ length: TIPS }, (_, i) => TIPS - i).map((n) => [t(`flames.rows.${n}`), n <= lit ? prizes[n - 1] ?? 0 : 0]);
    drawLadder(s, x, y, w, t('flames.table'), rows, lit ? TIPS - lit : -1, time, wood, { say: (sum) => (sum ? brief(sum) : '-') });
    small7.wrap(t('flames.tie'), w).forEach((line, i) => this.sew(s, small7, line, x + w / 2, y + tall + 6 + i * 10));
    if (!hand.cards.length && !this.gone.length) find('flames.print').forEach((line, i) => this.sew(s, royal10, line, at.mid, at.sign[1] - 13 + i * 15, 'g2'));
  }

  drawCards(s) {
    for (const card of [...this.hands[0].cards, ...this.gone]) hoverShade(s, card.x.value + CARD_W / 2, card.y.value + CARD_H + 7, 3 + (CARD_W / 2) * Math.abs(Math.cos(card.turn * Math.PI)));
    if (this.ash) hoverShade(s, this.ash.x + CARD_W / 2, this.ash.y + CARD_H + 7, 3 + CARD_W / 2);
    super.drawCards(s);
    const { ash } = this;
    if (ash) drawAsh(s, ash.card, ash.x, ash.y, ash.at, this.game.time);
  }

  drawPanel(s, ui) { if (this.phase === 'bet') this.drawBets(s, ui); else this.drawChoice(s, ui); }

  drawChoice(s, ui) {
    const { seat: { round }, phase } = this, off = phase !== 'choose', odds = round?.phase === 'choose' ? round.odds : { up: {}, down: {} }, [up, down, take] = this.slots(3);
    for (const [box, way, key, ramp] of [[up, 'up', 'w', 'r'], [down, 'down', 's', 'b']]) {
      const { times: n } = odds[way];
      this.drawMove(s, ui, box, { id: way, ramp, key, label: t(`flames.${way}`), sub: n ? times(n) : '-', off: off || !n, act: () => this.answer(way) });
    }
    this.drawMove(s, ui, take, { id: 'take', ramp: 'e', key: 'b', label: t('flames.take'), sub: round?.lit && !off ? brief(round.pot) : '-', off: off || !round?.lit, act: () => this.take() });
  }
}

/** Jak pokazać kolejne zdarzenia z game/flames/flames.js. */
const STEPS = {
  card: (table, { card }) => table.give(table.hands[0], card),
  async next(table, { card, hit }) {
    const { lit } = table.seat.round, slow = lit > (hit ? 3 : 2);
    table.house.lean(3);
    await table.give(table.hands[0], card, { slow });
    await table.clock.wait(slow ? 120 : 420);
    table.house.lean(0);
  },
  flame: (table, event) => table.kindle(event),
  settle: (table) => table.settle(),
};

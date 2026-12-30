/*
 * Wyrocznia: video poker bez ekranu. Pięć kart wypływa z kryształowej kuli, gracz zatrzymuje te, które mu się podobają,
 * a reszta płonie zimnym ogniem i kula pokazuje nowe. Faza poza wspólnymi: choose (gra czeka na wybór kart).
 */
import { Napper } from '../../actors/cat.js';
import { CARD_H, CARD_W } from '../../art/cards.js';
import { dealerOf } from '../../art/dealer.js';
import { small7 } from '../../art/font.js';
import { ladderHeight, drawLadder } from '../../art/tables/ladder.js';
import { drawAsh, drawBall, drawTip } from '../../art/tables/oracle.js';
import { drawPlace } from '../../art/tables/road.js';
import { button, plaque } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { spell } from '../../game/deck.js';
import { cameo, hint, verdict } from '../../game/oracle/coach.js';
import { ALL, HAND, PAYS, read5 } from '../../game/oracle/draw.js';
import { money, percent, signed } from '../../game/talk.js';
import { find, t } from '../../i18n/index.js';
import { LOOKS } from '../felt.js';
import { wideLayout } from '../layout.js';
import { OracleSheet } from '../sheets/oracle.js';
import { StakeTable } from './stake.js';

/** Wiersze tabliczki od góry: numer układu, a ostatni to para od waletów, która oddaje stawkę. */
const LADDER = [9, 8, 7, 6, 5, 4, 3, 2, 1], NAME = { 1: 'jacks', 2: 'twoPair', 3: 'trips', 4: 'straight', 5: 'flush', 6: 'full', 7: 'quads', 8: 'straightFlush', 9: 'royal' };
/** Napis na środku stołu. Strit ma własny, bo „straight” to w ruletce trafiony numer. */
const BANNER = { ...NAME, 1: 'jacks', 4: 'run' };
/** Tyle ms z każdej klatki idzie na liczenie rady, zanim ktoś o nią zapyta. */
const THINK = 2;
/** Od tego układu gra cała sala. */
const GRAND = 6;
const LINE = 10, BURN = 520;

export class Oracle extends StakeTable {
  /** Karty daje kula, więc nie ma tu podajnika, a kotka śpi wprost na rancie. */
  constructor(game, options) { super(game, { crest: 'orb', face: dealerOf('veil'), ...options }); this.cat = new Napper(); }

  get name() { return 'oracle'; }

  clean() { super.clean(); this.ashes = []; this.heat = 0; }

  layout(screen) {
    const at = wideLayout(screen), { w, safe } = screen, { left, right, mid, top, panelY, side } = at, wide = right - left, step = Math.min(CARD_W + 7, Math.floor((wide - CARD_W) / (HAND - 1)));
    const playerY = panelY - CARD_H - 11, r = Math.max(8, Math.min(18, Math.floor((playerY - 16 - top) / 2))), host = Math.min(mid, w - safe.right - 162), tall = ladderHeight(LADDER.length, LINE);
    return {
      ...at, host, playerY, dealerY: playerY - 30, step, rowX: Math.round(mid - (CARD_W + step * (HAND - 1)) / 2), ball: [host, top + r - 2, r],
      shuffler: [host - 82, at.arcY + 5], candles: [[Math.round(w * 0.25) - 6, at.arcY - 4], at.candles[1]],
      stack: [right - 46, playerY - 33], name: [Math.round((left + host - r - 14) / 2), top + r - 2], ladder: [side[0], Math.max(top + 2, Math.round((top + panelY - 4 - tall) / 2)), side[1] - side[0]],
    };
  }

  /** Karty wychodzą z kuli, a nie z podajnika. */
  resize(screen) { super.resize(screen); const [x, y] = this.at.ball; this.at.spawn = [x - CARD_W / 2, y - CARD_H / 2]; }

  /** Każda karta ma swoje miejsce w rzędzie i trzyma się go, także gdy sąsiednie płoną. */
  arrange(now = false) {
    if (!this.at) return;
    const { rowX, playerY, step } = this.at, [hand] = this.hands, width = CARD_W + step * (HAND - 1);
    Object.assign(hand, { x: rowX, y: playerY, width, shownWidth: width });
    for (const card of hand.cards) {
      card.slot ??= [0, 1, 2, 3, 4].find((slot) => !hand.cards.some((other) => other.slot === slot));
      card.moveTo(rowX + card.slot * step, playerY);
      if (now) card.settle();
    }
  }

  value() { return ''; }

  /* ---------- przebieg ---------- */

  resume() {
    const { round } = this.seat;
    this.put(this.hands[0], round.dealt);
    this.pot = round.bet;
    this.open('busy');
    this.read = read5(round.dealt);
  }

  get steps() { return STEPS; }

  proceed() {
    const { seat, hints } = this;
    this.open('choose');
    this.read = read5(seat.round.dealt);
    this.voice = t('oracle.view', { cards: spell(seat.round.dealt) });
    this.sync();
    if (hints) this.advise();
  }

  advise() { const { round, advice } = this.seat; this.suggest(hint(round, advice)); }

  /** Zatrzymane karty wysuwają się do góry. */
  sync() { const { kept } = this.seat.round; for (const card of this.hands[0].cards) { card.held = Boolean(kept >> card.slot & 1); card.raise.target = card.held ? 6 : 0; } }

  /** Zatrzymuje kartę albo ją oddaje. */
  pick(slot) {
    if (this.phase !== 'choose' || this.game.time < this.guard) return;
    this.seat.keep(slot);
    audio.play('chip');
    this.sync();
  }

  /** Zatrzymuje to, co radzi Bolec. */
  follow() {
    if (this.phase !== 'choose' || this.game.time < this.guard) return;
    this.seat.hold(this.seat.advice.best);
    audio.play('peek');
    this.sync();
  }

  async draw5() {
    const { seat, hints } = this;
    if (this.phase !== 'choose' || this.game.time < this.guard) return;
    const events = seat.draw(), { round } = seat;
    this.open('busy');
    this.quiet();
    if (hints) this.react(null);
    // jedna karta do koloru albo strita: ostatnią warto odkryć powoli
    this.slow = [1, 2, 4, 8, 16].includes(ALL ^ round.kept) && read5(round.dealt).kind === 0;
    if (round.kept === ALL) audio.play('stand');
    await this.run(events);
  }

  /** Oddane karty płoną, zanim kula pokaże nowe. */
  async burn(gone) {
    const [hand] = this.hands, cards = hand.cards.filter((card) => gone.includes(card.slot));
    this.house.feel('sharp', 1.2);
    audio.play('charm');
    hand.cards = hand.cards.filter((card) => !cards.includes(card));
    this.read = null;
    this.ashes = cards.map((card, i) => ({ card: card.card, x: Math.round(card.x.value), y: Math.round(card.y.value - card.raise.value), at: -i * 0.12 }));
    await this.clock.wait(BURN + cards.length * 60);
    this.ashes = [];
  }

  async settle() {
    const { seat, hands: [hand] } = this, { round } = seat, { best, net, pays } = round, { kind } = best, used = (card) => best.cards.some(({ rank, suit }) => rank === card.card.rank && suit === card.card.suit);
    hand.cards.sort((a, b) => a.slot - b.slot);
    this.read = best;
    for (const card of hand.cards) { card.held = false; const lit = pays > 0 && (kind > 3 || used(card)); card.raise.target = lit ? 5 : 0; card.dim = pays > 0 && !lit; }
    Object.assign(hand, { tone: net > 0 ? 'gold' : net < 0 ? 'bad' : 'neutral', pop: 1 });
    this.voice = `${this.title}. ${net ? t(net > 0 ? 'voice.win' : 'voice.lose', { net: Math.abs(net) }) : t('voice.push')}`;
    const grand = kind >= GRAND, big = grand || net >= this.feast;
    if (net > 0) {
      this.show(BANNER[kind], { hold: grand ? 1.7 : 1.1 });
      audio.play(kind > 7 ? 'jackpot' : grand ? 'blackjack' : 'win', seat.session.streak);
      this.party(big);
      this.fx.sparks(hand.x, hand.y, hand.width, CARD_H, big ? 30 : 12);
      this.label(signed(net, money), this.at.host, this.at.playerY - 14);
      this.house.feel('wide', 1);
    } else if (net < 0) {
      this.show('lose', { look: LOOKS.lose, hold: 0.85 });
      audio.play('lose');
      this.gloomy(false);
    } else {
      this.show(BANNER[kind], { look: LOOKS.push, hold: 0.8 });
      audio.play('push');
    }
    this.conclude();
    await this.collect(round, grand);
    this.reward();
  }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  /* ---------- klatka ---------- */

  start() { const events = super.start(); if (events) this.read = null; return events; }

  reading() { return new OracleSheet(this); }

  get busy() { return super.busy || this.ashes.length > 0 || this.heat > 0.02; }

  update(dt) {
    super.update(dt);
    const goal = this.phase === 'busy' && this.seat.round && (this.ashes.length || this.hands[0].cards.length < HAND) ? 1 : this.phase === 'choose' ? 0.35 : 0;
    this.heat += (goal - this.heat) * Math.min(1, dt * 5);
    for (const ash of this.ashes) ash.at += (dt * 1000) / BURN;
    for (const end = performance.now() + THINK; performance.now() < end && this.seat.think(););
  }

  /** Nazwa tego, co leży na stole. Para niższa niż walety to jeszcze nic. */
  get title() { const { read } = this; return read ? t(read.kind ? `oracle.hands.${NAME[read.kind]}` : read.low ? 'oracle.hands.low' : 'oracle.hands.nothing') : ''; }

  drawPrint(s) {
    const { at, ink, read, game: { time } } = this, [x, y, w] = at.ladder, rows = LADDER.map((kind) => [t(`oracle.hands.${NAME[kind]}`), PAYS[kind]]);
    drawLadder(s, x, y, w, t('oracle.table'), rows, read?.kind ? LADDER.indexOf(read.kind) : -1, time, this.wood, { line: LINE, say: (times) => `x${times}` });
    ['spade', 'heart', 'club', 'diamond', 'spade'].forEach((suit, i) => { if (!this.hands[0].cards.some(({ slot }) => slot === i)) drawPlace(s, at.rowX + i * at.step, at.playerY, suit, ink); });
    if (!this.title) find('oracle.print').forEach((line, i) => small7.center(s, line, at.name[0], at.name[1] - 9 + i * 10, ink));
    drawBall(s, ...at.ball, time, this.heat);
  }

  drawCards(s) {
    super.drawCards(s);
    for (const { card, x, y, at } of this.ashes) if (at < 1) drawAsh(s, card, x, y, Math.max(0, at), this.game.time);
  }

  drawSums(s) {
    const { at, phase, title, hints, seat, hands: [hand] } = this, time = this.game.time;
    if (title) {
      const lit = this.read.kind > 0, w = small7.measure(title) + 13;
      s.blit(plaque(w, 15, { fill: hand.tone === 'gold' ? 'r1' : 'n1', edge: lit ? 'g4' : 'n4' }), Math.round(at.name[0] - w / 2), at.name[1] - 7);
      small7.center(s, title, at.name[0], at.name[1] - 3, lit ? 'g5' : 'i3');
    }
    const best = phase === 'choose' && hints ? seat.advice.best : 0, text = t('oracle.held'), w = small7.measure(text) + 9;
    for (const card of hand.cards) {
      const x = at.rowX + card.slot * at.step + CARD_W / 2, y = Math.round(at.playerY - card.raise.value);
      if (best >> card.slot & 1) drawTip(s, x - 1, y - 6 - Math.round(Math.abs(Math.sin(time * 3 + card.slot)) * 2));
      if (!card.held || phase !== 'choose') continue;
      s.blit(plaque(w, 13, { fill: 'r1', edge: 'g4' }), Math.round(x - w / 2), y + CARD_H - 8);
      small7.center(s, text, x, y + CARD_H - 5, 'g5');
    }
    this.fx.draw(s);
  }

  drawPanel(s, ui) { if (this.phase === 'bet') this.drawBets(s, ui); else this.drawChoice(s, ui); }

  /** Karty do zatrzymania i jeden przycisk. Z podpowiedziami dochodzi drugi, który robi to, co radzi Bolec. */
  drawChoice(s, ui) {
    const { at, phase, hints, seat, game: { hover } } = this, { cx, panelY, row } = at, off = phase !== 'choose', kept = seat.round?.kept ?? 0, gone = [0, 1, 2, 3, 4].filter((i) => !(kept >> i & 1)).length;
    if (!off) {
      for (const card of this.hands[0].cards) {
        const { slot, held, card: value } = card;
        const state = ui.button(`card-${slot}`, [at.rowX + slot * at.step - 2, at.playerY - 8, CARD_W + 4, CARD_H + 10], t(held ? 'oracle.dropLabel' : 'oracle.keepLabel', { card: spell([value]) }), () => this.pick(slot), { keys: [String(slot + 1)] });
        card.raise.target = (held ? 6 : 0) + (state.hot ? 2 : 0);
      }
    }
    const advice = !off && hints ? seat.advice : null, best = advice?.best === kept, y = panelY + 12, w = 150, x = Math.round(hints ? cx + 4 : cx - w / 2);
    const label = t(gone ? 'oracle.draw' : 'oracle.stand'), sub = gone ? t(`oracle.count.${gone}`) : t('oracle.count.0'), box = [x, y, w, row];
    const state = ui.button('draw', box, `${label}, ${sub}`, () => this.draw5(), { off, keys: [' ', 'enter'] });
    s.blit(button({ w, h: row, ramp: 'e', label, sub, percent: advice ? percent(advice.list[kept].win) : null, best, off, hint: hover ? 'enter' : '', ...state }), x, y);
    if (best) this.crown(s, box);
    if (!hints) return;
    const follow = [cx - 4 - w, y, w, row], done = off || best, press = ui.button('follow', follow, t('oracle.follow'), () => this.follow(), { off: done, keys: ['b'] });
    s.blit(button({ w, h: row, ramp: 'n', label: t('oracle.follow'), sub: t('oracle.followNote'), off: done, hint: hover ? 'B' : '', ...press }), follow[0], y);
  }
}

/** Jak pokazać kolejne zdarzenia z game/oracle/draw.js. */
const STEPS = {
  card: (table, { card }) => table.give(table.hands[0], card),
  burn: (table, { gone }) => table.burn(gone),
  async fresh(table, { card }) { await table.give(table.hands[0], card, { slow: table.slow }); if (table.hands[0].cards.length === HAND) await table.clock.wait(260); },
  settle: (table) => table.settle(),
};

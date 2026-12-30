/*
 * Casino hold'em: ante, trzy karty na stół i jedna decyzja, CALL albo PAS. Karty krupiera leżą zakryte do końca.
 * Faza poza wspólnymi: play (gra czeka na decyzję).
 */
import { CARD_H, CARD_W } from '../../art/cards.js';
import { change, restack } from '../../art/chips.js';
import { dealerOf } from '../../art/dealer.js';
import { small7 } from '../../art/font.js';
import { LADDER_H, drawCircle, drawLadder } from '../../art/tables/ladder.js';
import { drawPlace } from '../../art/tables/road.js';
import { plaque } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { spell } from '../../game/deck.js';
import { cameo, hint, verdict } from '../../game/holdem/coach.js';
import { hand as rate } from '../../game/holdem/hands.js';
import { CALL, PAYS } from '../../game/holdem/odds.js';
import { brief, money, percent, signed } from '../../game/talk.js';
import { find, t } from '../../i18n/index.js';
import { LOOKS, pile } from '../felt.js';
import { wideLayout } from '../layout.js';
import { HoldemSheet } from '../sheets/holdem.js';
import { StakeTable } from './stake.js';

/** Wiersze drabinki od góry: numer układu z game/holdem/hands.js, a ostatni to wszystko poniżej koloru. */
const LADDER = [9, 8, 7, 6, 5, 4];
/** Od tego układu nazwa trafia na środek stołu. */
const GRAND = 5;

export class Holdem extends StakeTable {
  constructor(game, options) { super(game, { crest: 'club', face: dealerOf('feather'), ...options }); }

  get name() { return 'holdem'; }

  clean() { super.clean(); this.board = pile(); this.extra = { counted: 0, heap: [], jolt: 0 }; }

  settleDown() { super.settleDown(); this.raised(this.seat.playing ? this.seat.round.call : 0); }

  layout(screen) {
    const at = wideLayout(screen), { left, right, mid, top, panelY, side } = at, space = panelY - 5 - top, rest = Math.max(0, space - CARD_H * 2 - 2);
    const dealerY = top + Math.round(rest * 0.3), playerY = dealerY + CARD_H + 2 + Math.round(rest * 0.45), wide = right - left;
    // w górnym rzędzie dwie karty krupiera i pięć wspólnych
    const step = Math.min(CARD_W + 3, Math.floor((wide - 68 - 8 - CARD_W) / 4)), all = 68 + 8 + CARD_W + step * 4, x = Math.round(mid - all / 2), circle = playerY + CARD_H - 22;
    return {
      ...at, dealerY, playerY, step, houseX: x, boardX: x + 76, mineX: x + 8, spots: [[x + 142, circle], [x + 142 + 62, circle]],
      stack: [x + 142 - 11, circle - 6], raise: [x + 142 + 62 - 11, circle - 6], ladder: [side[0], Math.round((top + panelY - 8 - LADDER_H) / 2) + 2, side[1] - side[0]],
    };
  }

  get piles() { return [this.dealer, ...this.hands, this.board]; }

  get order() { return this.piles; }

  arrange(now = false) {
    if (!this.at) return;
    const { houseX, boardX, mineX, dealerY, playerY, step } = this.at;
    for (const [hand, x, y, gap] of [[this.dealer, houseX, dealerY, 24], [this.board, boardX, dealerY, step], [this.hands[0], mineX, playerY, 24]]) {
      const width = CARD_W + gap * Math.max(0, hand.cards.length - 1);
      Object.assign(hand, { x, y, width, shownWidth: width });
      hand.cards.forEach((card, i) => { card.moveTo(x + i * gap, y); if (now) card.settle(); });
    }
  }

  sweep() { super.sweep(); this.board = pile(); }

  /** Zamiast sumy nazwa układu z kart, które widać. */
  value() { return ''; }

  /* ---------- przebieg ---------- */

  resume() {
    const { round } = this.seat;
    this.put(this.hands[0], round.mine);
    this.put(this.board, round.board);
    this.dealer.cards = [];
    this.put(this.dealer, round.house);
    for (const card of this.dealer.cards) card.turn = 0;
    this.pot = round.ante;
    this.open('busy');
    this.judge();
  }

  get steps() { return STEPS; }

  proceed() {
    const { seat, hints } = this, { mine, board } = seat.round;
    this.open('play');
    this.voice = t('holdem.view', { cards: spell(mine), board: spell(board) });
    this.judge();
    if (seat.advice && hints) this.advise(); // szanse liczą się teraz, gdy nic się nie rusza, a ocena ruchu i tak ich potrzebuje
  }

  advise() { const { round, advice } = this.seat; this.suggest(hint(round, advice)); }

  /** Nazywa układ gracza z kart, które już leżą odkryte. */
  judge() {
    const mine = this.hands[0].cards, all = [...mine, ...this.board.cards].filter((card) => card.turn >= 1);
    this.held = mine.length > 1 && all.length > 4 ? rate(all.map(({ card }) => card)) : null;
    if (this.held) this.hands[0].pop = 1;
  }

  async act(move) {
    const { seat, hints } = this;
    if (this.phase !== 'play' || this.game.time < this.guard) return;
    const events = seat.act(move);
    this.open('busy');
    this.quiet();
    if (hints) this.react(null);
    if (move === 'call') await this.wager(seat.round.call); else audio.play('stand');
    await this.clock.wait(160);
    await this.run(events);
  }

  /** CALL leży na osobnym polu. */
  async wager(amount) {
    const [bx, by] = this.at.hud, [x, y] = this.at.raise;
    this.shown -= amount;
    this.pop.speed = -40;
    const chip = change(amount, this.highest)[0] ?? 0;
    await Promise.all([0, 1].map(async (i) => { await this.clock.wait(i * 90); await this.toss(chip, [bx + 12, by + 10], [x + 11, y - i * 4], 230); }));
    this.raised(amount);
  }

  raised(amount) { this.extra = { counted: amount, heap: restack([], amount, this.highest), jolt: amount ? 1 : 0 }; }

  /** Karty krupiera na wierzch. */
  async unveil() {
    this.house.feel('sharp', 1.2);
    this.house.look(-0.4, 1);
    await this.clock.wait(260);
    for (const card of this.dealer.cards) { audio.play('flip'); await card.flip(this.clock, 230); await this.clock.wait(90); }
    await this.clock.wait(380);
  }

  async muck() {
    this.house.look(0, 1);
    audio.play('slide');
    for (const card of this.hands[0].cards) { card.dim = true; card.raise.target = -3; }
    this.show('fold', { look: LOOKS.push, hold: 0.6 });
    await this.clock.wait(520);
  }

  async settle() {
    const { seat } = this, { round } = seat, { result, net } = round;
    if (result === 'fold') { this.voice = t('voice.lose', { net: Math.abs(net) }); this.conclude(); await this.collect(round); this.reward(); return; }
    const { best, his } = round, mine = net > 0 || result === 'push', winner = result === 'lose' ? his : best, own = (card, cards) => cards.some(({ rank, suit }) => rank === card.card.rank && suit === card.card.suit);
    this.held = best;
    this.his = his;
    // karty, z których powstał lepszy układ, wysuwają się do góry, a reszta przygasa
    for (const card of [...this.hands[0].cards, ...this.board.cards, ...this.dealer.cards]) {
      const used = own(card, winner.cards), side = this.dealer.cards.includes(card);
      card.raise.target = used ? 5 : 0;
      card.dim = !used && (side ? mine : this.hands[0].cards.includes(card) ? !mine : true);
    }
    Object.assign(this.hands[0], { tone: net > 0 ? 'gold' : net < 0 ? 'bad' : 'neutral', pop: 1 });
    this.voice = `${t('holdem.mine', { hand: t(`hands.${best.name}`) })}, ${t('holdem.his', { hand: t(`hands.${his.name}`) })}. ${net ? t(net > 0 ? 'voice.win' : 'voice.lose', { net: Math.abs(net) }) : t('voice.push')} ${t('voice.balance', { balance: seat.balance })}`;
    const grand = net > 0 && best.kind >= GRAND, big = grand || net >= round.ante * 8 || net >= this.feast;
    if (net > 0) {
      this.show(grand ? best.name : result === 'idle' ? 'idle' : 'win', { hold: grand ? 1.7 : 1 });
      audio.play(grand ? 'blackjack' : 'win', seat.session.streak);
      this.party(big);
      this.fx.sparks(this.hands[0].x, this.hands[0].y, this.hands[0].width, CARD_H, big ? 26 : 12);
      this.label(signed(net, money), this.hands[0].x + 34, this.at.playerY + 22);
    } else if (net < 0) {
      this.show('lose', { look: LOOKS.lose, hold: 0.85 });
      audio.play('lose');
      this.gloomy(best.kind >= 4);
    } else {
      this.show('push', { look: LOOKS.push, hold: 0.8 });
      audio.play('push');
    }
    this.conclude();
    await this.collect(round, grand);
    this.reward();
  }

  async collect(round, big) {
    const { counted, heap } = this.extra, [x, y] = this.at.raise;
    if (counted && !round.pay) this.clock.wait(260).then(() => { this.raised(0); return this.toss(heap.at(-1) ?? 0, [x + 11, y], [this.at.cx, this.at.arcY + 4], 280); });
    else this.clock.wait(big ? 620 : 260).then(() => this.raised(0));
    await super.collect(round, big);
  }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  /* ---------- klatka ---------- */

  start() { this.held = this.his = null; return super.start(); }

  reading() { return new HoldemSheet(this); }

  update(dt) { super.update(dt); this.extra.jolt = Math.max(0, this.extra.jolt - dt * 5); }

  get busy() { return super.busy || this.extra.jolt > 0; }

  drawPrint(s) {
    const { at, ink, held, phase, game: { time }, seat } = this, [x, y, w] = at.ladder, rows = LADDER.map((kind) => [t(`hands.${kind === 4 ? 'less' : ['flush', 'full', 'quads', 'straightFlush', 'royal'][kind - 5]}`), PAYS[kind]]);
    const alive = held && !(phase === 'bet' && seat.round?.result === 'fold');
    drawLadder(s, x, y, w, t('holdem.table'), rows, alive ? LADDER.findIndex((kind) => held.kind >= kind || kind === 4) : -1, time, this.wood);
    if (!this.board.cards.length) {
      ['spade', 'heart'].forEach((suit, i) => drawPlace(s, at.houseX + i * 24, at.dealerY, suit, ink));
      ['club', 'diamond', 'spade', 'heart', 'club'].forEach((suit, i) => drawPlace(s, at.boardX + i * at.step, at.dealerY, suit, ink));
    }
    if (!this.hands[0].cards.length) ['diamond', 'club'].forEach((suit, i) => drawPlace(s, at.mineX + i * 24, at.playerY, suit, ink));
    small7.center(s, t('holdem.house'), at.spots[0][0] + 31, at.spots[0][1] - 38, ink);
    drawCircle(s, ...at.spots[0], t('holdem.ante'), ink);
    drawCircle(s, ...at.spots[1], t('holdem.call'), ink, { lit: phase === 'play' });
  }

  drawPot(s) {
    super.drawPot(s);
    this.drawHeap(s, this.at.raise, this.extra);
  }

  /** Nazwy układów na dolnym brzegu kart. */
  drawSums(s) {
    const { held, his, at, phase, seat } = this, mine = this.hands[0], folded = seat.round?.result === 'fold';
    const name = (hand, { x, y, width, pop }, edge) => {
      const text = t(`hands.${hand.name}`), w = small7.measure(text) + 11, left = Math.round(Math.max(at.left - 4, x + width / 2 - w / 2)), top = y + CARD_H - 15 - Math.round(pop * 5);
      s.blit(plaque(w, 14, { fill: edge === 'g4' ? 'r1' : 'n1', edge }), left, top);
      small7.draw(s, text, left + 6, top + 4, edge === 'g4' ? 'g5' : 'i4');
    };
    if (held && mine.cards.length > 1 && !(folded && phase === 'bet')) name(held, mine, mine.tone === 'gold' ? 'g4' : mine.tone === 'bad' ? 'r4' : 'g2');
    if (his && this.dealer.cards.length > 1) name(his, this.dealer, mine.tone === 'bad' ? 'g4' : 'g2');
    this.fx.draw(s);
  }

  drawPanel(s, ui) { if (this.phase === 'bet') this.drawBets(s, ui); else this.drawMoves(s, ui); }

  /** Dwa ruchy. Z podpowiedziami przy CALL stoi szansa na wygraną, a nad lepszym korona. */
  drawMoves(s, ui) {
    const { phase, hints, seat } = this, play = phase === 'play', advice = play && hints ? seat.advice : null, off = !play, cost = brief((seat.round?.ante ?? seat.bet) * CALL), { cx, panelY, row } = this.at;
    [['call', 'e', 'c', 'go'], ['fold', 'r', 'f', 'fold']].forEach(([id, ramp, key, name], i) => {
      const [label, sub] = find(`holdem.${name}`).map((text) => text.replace('{cost}', cost));
      this.drawMove(s, ui, [cx - 131 + i * 134, panelY + 12, 128, row], { id, ramp, key, label, sub, percent: advice && id === 'call' ? percent(advice.win) : null, best: Boolean(advice) && !advice.close && advice.best === id, off, act: () => this.act(id) });
    });
  }
}

/** Jak pokazać kolejne zdarzenia z game/holdem/round.js. */
const STEPS = {
  async card(table, { to, card, hidden, slow }) {
    const hand = { mine: table.hands[0], house: table.dealer, board: table.board }[to];
    await table.give(hand, card, { hidden, slow });
    if (to === 'board') await table.clock.wait(slow ? 200 : 90);
    if (slow) table.judge();
  },
  reveal: (table) => table.unveil(),
  fold: (table) => table.muck(),
  settle: (table) => table.settle(),
};

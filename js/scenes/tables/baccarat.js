/*
 * Bakarat, punto banco: stawiasz na gracza, bank albo remis i patrzysz. Całe rozdanie jest gotowe w chwili kliknięcia,
 * a scena odkrywa karty po kolei i w trybie z podpowiedziami liczy szanse po każdej z nich.
 */
import { CARD_H, CARD_W } from '../../art/cards.js';
import { dealerOf } from '../../art/dealer.js';
import { royal10, small7 } from '../../art/font.js';
import { ROAD_H, drawPlace, drawPoints, drawRoad, drawZone } from '../../art/tables/road.js';
import { audio } from '../../core/audio.js';
import { cameo, tip, verdict, why } from '../../game/baccarat/coach.js';
import { SPOTS, chances, points } from '../../game/baccarat/round.js';
import { money, percent, signed } from '../../game/talk.js';
import { t } from '../../i18n/index.js';
import { LOOKS } from '../felt.js';
import { wideLayout } from '../layout.js';
import { BaccaratSheet } from '../sheets/baccarat.js';
import { SpotTable } from './spots.js';

const ORDER = ['player', 'tie', 'banker'];
/** Odstęp drugiej i trzeciej karty. */
const STEP = 20;
/** Szerokość ręki z trzema kartami. */
const HAND = CARD_W + STEP * 2;

export class Baccarat extends SpotTable {
  constructor(game, options) { super(game, { crest: 'diamond', face: dealerOf('hood'), ...options }); }

  get name() { return 'baccarat'; }

  clean() { super.clean(); this.winner = null; this.odds = null; }

  layout(screen) {
    const at = wideLayout(screen), { left, right, mid, top, panelY, side } = at, space = panelY - 6 - top, wide = Math.min(300, right - left), x = Math.round(mid - wide / 2);
    // od góry: karty, pola z żetonami i wiersz z szansami
    const zoneH = Math.min(48, space - CARD_H - 4 - 11), rest = Math.max(0, space - CARD_H - zoneH - 15), cardY = top + 1 + Math.round(rest * 0.4), zoneY = cardY + CARD_H + 4 + Math.round(rest * 0.3);
    const tie = Math.round(wide * 0.24), half = Math.floor((wide - tie - 6) / 2);
    return {
      ...at, dealerY: cardY, playerY: cardY, zones: { player: [x, zoneY, half, zoneH], tie: [x + half + 3, zoneY, wide - half * 2 - 6, zoneH], banker: [x + wide - half, zoneY, half, zoneH] },
      road: [side[0], Math.round((top + panelY - 8 - ROAD_H) / 2), side[1] - side[0]],
    };
  }

  /** Ręka gracza stoi nad jego polem, a banku nad swoim. */
  arrange(now = false) {
    if (!this.at) return;
    const { zones, dealerY } = this.at;
    for (const [hand, [x, , w]] of [[this.hands[0], zones.player], [this.dealer, zones.banker]]) {
      const n = hand.cards.length, step = n > 2 ? STEP : 24, width = n > 2 ? HAND : CARD_W + step, from = Math.round(x + (w - width) / 2);
      Object.assign(hand, { x: from, y: dealerY, width, shownWidth: width });
      hand.cards.forEach((card, i) => { card.moveTo(from + i * step, dealerY); if (now) card.settle(); });
    }
  }

  value(cards) { return String(points(cards)); }

  centre(spot) { const [x, y, w, h] = this.at.zones[spot]; return [Math.round(x + w / 2), Math.round(y + (h >= 42 ? h / 2 + 2 : h / 2 + 7))]; }

  under(px, py) { return ORDER.find((id) => { const [x, y, w, h] = this.at.zones[id]; return px >= x && px < x + w && py >= y && py < y + h; }) || null; }

  chance() { return tip(this.seat.bets); }

  reading() { return new BaccaratSheet(this); }

  /* ---------- rozdanie ---------- */

  async play(last) {
    this.winner = null;
    this.odds = null;
    this.whisper = t('roulette.closed');
    this.cat.shuffle();
    this.voice = '';
    await this.clock.wait(this.gone.length ? 420 : 340);
    this.whisper = '';
    const known = { player: [], banker: [] };
    for (const [side, card, reason] of last.steps) {
      const hand = side === 'player' ? this.hands[0] : this.dealer, extra = reason !== 'deal';
      if (extra) {
        await this.clock.wait(420);
        if (this.hints) this.joker.quip(why(reason, known));
        else { this.whisper = t('baccarat.third'); }
        await this.clock.wait(this.hints ? 900 : 320);
        this.whisper = '';
      }
      known[side].push(card);
      await this.give(hand, card, { slow: extra });
      if (!extra) await this.clock.wait(this.hurry ? 60 : 170);
      if (known.player.length > 1 && known.banker.length > 1) {
        await this.clock.wait(260);
        this.odds = chances(known);
      }
    }
    await this.clock.wait(520);
    await this.settle(last);
  }

  async settle(last) {
    const { player, banker, winner, natural, net, bets } = last, hands = { player: this.hands[0], banker: this.dealer };
    this.winner = winner;
    this.odds = null;
    this.voice = t('baccarat.result', { a: points(player), b: points(banker) });
    for (const [side, hand] of Object.entries(hands)) {
      if (winner === side) { hand.tone = 'gold'; this.fx.sparks(hand.x, hand.y, hand.width, CARD_H, 14); }
      else if (winner !== 'tie') for (const card of hand.cards) card.dim = true;
      hand.pop = 1;
    }
    this.show(winner, { look: net > 0 ? null : net < 0 ? LOOKS.lose : LOOKS.push, hold: natural ? 1.1 : 0.9 });
    if (net > 0) {
      const big = net >= this.feast || (winner === 'tie' && bets.tie), [x, y] = this.centre(winner);
      audio.play(winner === 'tie' ? 'blackjack' : 'win', this.seat.session.streak);
      this.party(Boolean(big));
      this.label(signed(net, money), x, y - 24);
    } else if (net === 0) audio.play('push');
    else { audio.play('lose'); this.gloomy(-net >= this.feast); }
    await this.clock.wait(260);
    // przy remisie zakłady na strony wracają, więc ich nikt nie zgarnia
    const won = Object.keys(bets).filter((spot) => spot === winner || winner === 'tie');
    await this.collect({ ...last, won }, winner === 'tie' && net > 0);
    this.reward();
    this.conclude();
  }

  sweep() { super.sweep(); this.winner = null; }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  /* ---------- rysowanie ---------- */

  drawPrint(s) {
    const { at, seat, phase, winner, hints, odds, game: { time } } = this, [x, y, w] = at.road, { cloth } = this;
    const names = Object.fromEntries(ORDER.map((id) => [id, t(`baccarat.${id}`)])), letters = Object.fromEntries(ORDER.map((id) => [id, names[id][0]]));
    drawRoad(s, x, y, w, phase === 'busy' && !winner ? seat.board.slice(0, -1) : seat.board, letters, t('baccarat.road'), time, this.wood);
    if (!this.dealer.cards.length) this.drawBlank(s);
    for (const id of ORDER) {
      const state = winner ? (winner === id ? 'won' : 'lost') : this.over === id && phase === 'bet' && this.ready ? 'hot' : '';
      const share = !hints || winner ? null : odds ? odds[id] : phase === 'bet' ? SPOTS[id].chance : null;
      drawZone(s, at.zones[id], id, names[id], t(`baccarat.pays.${id}`), { state, cloth, time, note: share === null ? '' : t(at.zones[id][2] > 80 ? 'baccarat.chance' : 'baccarat.odds', { percent: percent(share) }) });
    }
  }

  /** Puste miejsca na karty i nazwa gry. */
  drawBlank(s) {
    const { at: { zones, dealerY, mid }, ink } = this;
    for (const [[x, , w], suits] of [[zones.player, ['spade', 'diamond']], [zones.banker, ['club', 'heart']]]) {
      const from = Math.round(x + w / 2 - CARD_W - 2);
      suits.forEach((suit, i) => drawPlace(s, from + i * (CARD_W + 4), dealerY, suit, ink));
    }
    const y = dealerY + CARD_H / 2 - 5;
    small7.center(s, 'punto', mid, y - 6, ink);
    small7.center(s, 'banco', mid, y + 6, ink);
  }

  drawSums(s) {
    const { at: { mid, dealerY }, winner } = this, y = dealerY + Math.round(CARD_H / 2) - 11;
    [['player', this.hands[0], mid - 23], ['banker', this.dealer, mid + 3]].forEach(([side, hand, x]) => {
      if (hand.shown) drawPoints(s, hand.shown, x, y, side, { won: winner === side, dim: Boolean(winner) && winner !== side && winner !== 'tie', up: Math.round(hand.pop * 5) });
    });
    if (this.hands[0].shown && this.dealer.shown) royal10.center(s, ':', mid, y + 6, 'i3');
    this.drawLaid(s);
    this.fx.draw(s);
  }

  drawPanel(s, ui) {
    if (this.phase === 'bet') {
      for (const id of ORDER) {
        const sum = this.seat.bets[id], spot = t(`baccarat.spots.${id}`);
        ui.button(id, this.at.zones[id], sum ? t('ui.spot', { spot, sum: money(sum) }) : t('ui.empty', { spot }), () => this.put(id));
      }
    }
    super.drawPanel(s, ui);
  }
}

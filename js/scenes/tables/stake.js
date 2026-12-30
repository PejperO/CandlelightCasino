/* Stoły, na których stawia się jedną kwotę: tacka z żetonami, stosik i duży przycisk. Tak grają blackjack i hold'em. */
import { CHIPS, change } from '../../art/chips.js';
import { button, iconButton } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { DARKER } from '../../gfx/palette.js';
import { t } from '../../i18n/index.js';
import { tops } from '../felt.js';
import { Table } from '../table.js';

export class StakeTable extends Table {
  constructor(game, options) { super(game, options); this.staked = 0; }

  settleDown() {
    super.settleDown();
    const { seat } = this;
    this.pot = seat.playing ? seat.round.stake : 0;
    this.staked = seat.broke ? 0 : seat.bet;
  }

  /** Między rozdaniami w stosiku leży stawka na następne, ale dopiero, gdy zejdą z niego żetony z poprzedniego. */
  get onTable() { return this.pot || (this.phase === 'bet' ? this.staked : 0); }

  chip(i, box) {
    if (this.phase !== 'bet' || this.game.time < this.guard) return;
    const changed = this.seat.raise(CHIPS[i].value);
    if (!changed) { audio.play('push'); return; }
    const { bet } = this.seat;
    audio.play('chip');
    this.toss(i, [box[0] + 13, box[1] + 14], this.top, 200).then(() => { this.staked = Math.max(this.staked, Math.min(bet, this.seat.bet)); });
    if (bet === this.seat.max) this.dare('bets.max', 'shock');
  }

  /** Stawka na następne rozdanie wraca z portfela na stół. */
  async ante() {
    const { seat, at: { hud: [x, y] } } = this;
    if (seat.broke || this.staked >= seat.bet) return;
    await this.toss(change(seat.bet, this.highest)[0], [x + 12, y + 10], this.top, 230);
    this.staked = seat.bet;
  }

  clearBet() {
    if (this.phase !== 'bet' || this.game.time < this.guard) return;
    this.seat.clearBet();
    this.staked = this.seat.bet;
    audio.play('chip');
  }

  /** Samo rozdanie. Zwraca [co pokazać, ile leży na stole]. */
  begin() { const { seat } = this, events = seat.deal(this.deck()); return [events, seat.round.stake]; }

  /** Zbiera stare karty i zaczyna nowe rozdanie. Zwraca zdarzenia do pokazania albo null, gdy teraz nie można. */
  start() {
    const { seat, hints } = this;
    if (this.phase !== 'bet' || this.game.time < this.guard || this.paper) return null;
    if (seat.broke) { this.rescue(); return null; }
    // pieczątka czekała, aż skończy się przerwane rozdanie. Kto nie ma jeszcze żadnej, pozna kartę przy następnym siadaniu
    if (!this.deep && this.guest.due && this.guest.ledger.visits) { this.visit(); return null; }
    this.settleDown();
    const all = seat.bet === seat.balance && seat.bet >= 200, [events, stake] = this.begin();
    this.pot = this.staked = stake;
    this.sweep();
    this.open('busy');
    this.shown -= stake;
    this.voice = this.whisper = '';
    this.tip = null;
    this.keep = all && !hints;
    if (hints) this.joker.hush();
    else if (all) this.speak({ topic: 'wild.allin', mood: 'shock' });
    else if (stake > seat.min || seat.balance < 3000 || !this.dare('bets.min', 'wink')) this.joker.leave();
    this.cat.shuffle();
    this.house.feel('calm', 0);
    audio.play('chip');
    return events;
  }

  async deal() {
    const events = this.start();
    if (!events) return;
    await this.clock.wait(this.gone.length ? 330 : 240);
    await this.run(events);
  }

  /** Monety: wygrane lecą do licznika, przegrane zgarnia krupier. Na koniec wraca stawka na następne rozdanie. */
  async collect({ pay, net }, big = false) {
    const [x, y] = this.at.stack;
    this.staked = 0;
    if (!pay) {
      const chips = this.heap.slice(0, 5);
      await this.clock.wait(260);
      this.pot = 0;
      await Promise.all(chips.map(async (chip, i) => { await this.clock.wait(i * 45); await this.toss(chip, [x + 11, y - i * 4], [this.at.cx, this.at.arcY + 4], 260); }));
    } else {
      await this.clock.wait(big ? 620 : 260);
      await this.payout(pay, big ? 16 : net > 0 ? 9 : 4);
    }
    await this.ante();
  }

  /** Żetony na tacce, numerami. */
  get tray() { return [0, 1, 2, 3]; }

  /** Napisy na głównym przycisku. */
  get go() { return ['ui.deal', 'ui.dealLabel']; }

  /** Przycisk obok ROZDAJ, gdy jest potrzebny. */
  get second() {
    return this.worthy && { id: 'sum', key: 'q', ramp: 'n', label: t('ui.sum'), spoken: t('ui.sumLabel'), act: () => { if (this.game.time > this.guard) this.exit(); } };
  }

  /** locked: gra właśnie trwa, więc wszystko leży na swoim miejscu, ale niczego nie da się nacisnąć. */
  drawBets(s, ui, locked = false) {
    const { at, seat, second } = this, { row } = at, y = at.panelY + 12, span = 34, tray = span * this.tray.length + 20, dealW = 104, sumW = second ? 88 : 0;
    const all = tray + 8 + dealW + (second ? sumW + 8 : 0), left = Math.round(at.cx - all / 2), x0 = left + (second ? sumW + 8 : 0);
    this.tray.forEach((i, place) => {
      const { value } = CHIPS[i], off = locked || seat.bet >= seat.limit, box = [x0 + place * span, y + 1, 26, 28];
      const state = ui.button(`chip-${value}`, box, t('ui.chip', { value }), () => this.chip(i, box), { off, keys: [String(place + 1)] });
      const up = state.down ? -1 : state.hot ? 2 : 0;
      s.shadow(tops[i], box[0] + 2, box[1] + 3).blit(tops[i], box[0] + 1, box[1] + 1 - up, { map: off ? DARKER : null });
    });
    const cx = x0 + this.tray.length * span, cy = y + 6, clear = ui.button('bet-clear', [cx - 3, cy - 3, 26, 26], t('ui.clear', { min: seat.min }), () => this.clearBet(), { off: locked, keys: ['c', 'backspace'] });
    s.blit(iconButton('clear', clear), cx, cy, { map: locked ? DARKER : null });
    if (second) {
      const { id, key, ramp, label, spoken, act, off = false } = second, box = [left, y, sumW, row], state = ui.button(id, box, spoken, act, { off: off || locked, keys: [key] });
      s.blit(button({ w: box[2], h: box[3], ramp, label, small: true, off: off || locked, ...state }), box[0], box[1]);
    }
    const box = [left + all - dealW, y, dealW, row], state = ui.button('deal', box, t(this.go[1], { bet: seat.bet }), () => this.deal(), { off: locked, keys: [' ', 'enter'], hold: true });
    s.blit(button({ w: box[2], h: box[3], ramp: 'g', label: t(this.go[0]), hint: this.game.hover ? 'enter' : '', off: locked, best: !locked && !state.down && this.game.time % 2.6 < 0.16, ...state }), box[0], box[1]);
  }
}

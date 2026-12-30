/*
 * Stoły, na których żetony kładzie się na polach: ruletka i bakarat. Wybiera się żeton z tacki, a potem klika pola.
 * Obok leżą: cofnij, zdejmij wszystko oraz powtórz albo podwój.
 */
import { CHIPS } from '../../art/chips.js';
import { disc } from '../../art/tables/disc.js';
import { button, iconButton } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { money } from '../../game/talk.js';
import { DARKER } from '../../gfx/palette.js';
import { t } from '../../i18n/index.js';
import { tops } from '../felt.js';
import { Table } from '../table.js';

/** Tyle sekund po ostatnim żetonie Bolec ocenia, co leży na stole. */
const THINK = 0.7;

/** Gra podaje jeszcze: centre(spot) na środek żetonu, under(x, y) na pole pod myszą, chance() z radą, play() i drawSpots(). */
export class SpotTable extends Table {
  constructor(game, options) { super(game, options); this.laid = {}; this.over = null; }

  settleDown() {
    super.settleDown();
    this.laid = { ...this.seat.bets };
    this.later = 0;
  }

  /** Tu nie ma stosiku: każdy żeton leży na swoim polu. */
  get onTable() { return 0; }

  /** Rada dotyczy żetonów, a nie ruchu. */
  get deciding() { return this.laying && this.seat.total > 0; }

  /** Czy teraz kładzie się żetony. */
  get laying() { return this.phase === 'bet'; }

  /** Numer wybranego żetonu na tacce. */
  get held() { const { tray, seat: { chip } } = this; return tray[Math.min(tray.length - 1, chip)]; }

  get tray() { return [0, 1, 2, 3]; }

  /** Czy Bolec odchodzi od stołu, gdy zaczyna się rozdanie, nawet z podpowiedziami. */
  get aloof() { return false; }

  get ready() { return this.laying && this.game.time >= this.guard && !this.paper; }

  pick(place) {
    this.seat.chip = place;
    this.seat.save();
    audio.play('chip');
  }

  /** Żeton z tacki na pole. */
  put(spot) {
    if (!this.ready || !spot) return;
    const { seat, held } = this;
    if (seat.broke) { this.rescue(); return; }
    const sum = seat.place(spot, CHIPS[held].value);
    if (!sum) {
      audio.play('push');
      if (seat.bets[spot] >= seat.cap(spot)) this.dare('bets.max', 'shock');
      return;
    }
    audio.play('chip');
    this.fly(spot, sum, held);
  }

  /** Kwota na polu rośnie dopiero, gdy żeton doleci. */
  async fly(spot, sum, index, from = this.trayAt(this.tray.indexOf(index))) {
    this.later = THINK;
    await this.toss(index, from, this.centre(spot), 190);
    this.laid[spot] = Math.min(this.seat.bets[spot] || 0, (this.laid[spot] || 0) + sum);
    if (!this.laid[spot]) delete this.laid[spot];
  }

  trayAt(place) { const box = this.boxes?.[Math.max(0, place)] || [this.at.cx, this.at.panelY + 12]; return [box[0] + 13, box[1] + 14]; }

  undo() {
    if (!this.ready) return;
    for (const [spot] of this.seat.undo()) { this.laid[spot] = this.seat.bets[spot] || 0; if (!this.laid[spot]) delete this.laid[spot]; }
    this.later = THINK;
    audio.play('chip');
  }

  wipe() {
    if (!this.ready) return;
    this.seat.clear();
    this.laid = { ...this.seat.bets };
    this.later = 0;
    this.quiet();
    audio.play('slide');
  }

  /** Na suknie nic jeszcze nie leży, więc główny przycisk kładzie to samo, co ostatnio. Dopiero drugie naciśnięcie zaczyna grę. */
  get encore() { return this.laying && !this.seat.armed && this.seat.repeats; }

  /** Powtarza ostatnie zakłady albo podwaja te, które leżą. */
  more() {
    if (!this.ready) return;
    const { seat } = this, step = seat.bare ? seat.repeat() : seat.double();
    if (!step.length) { audio.play('push'); return; }
    audio.play('chip');
    for (const [spot, sum] of step) this.fly(spot, sum, Math.max(0, CHIPS.findLastIndex(({ value }) => value <= sum)));
  }

  /** Koniec obstawiania. Zwraca wynik albo null, gdy teraz nie można. */
  start() {
    const { seat, hints } = this;
    if (!this.ready) return null;
    if (seat.broke) { this.rescue(); return null; }
    if (!seat.armed) { audio.play('push'); return null; }
    this.settleDown();
    const all = !seat.spare && seat.total >= 200, last = seat.play(this.deck());
    this.sweep();
    this.open('busy');
    this.shown -= last.total;
    this.voice = this.whisper = '';
    this.tip = null;
    this.keep = all && !hints;
    if (all && !hints) this.speak({ topic: 'wild.allin', mood: 'shock' }); else if (hints && !this.aloof) this.joker.hush(); else this.joker.leave();
    this.house.feel('calm', 0);
    audio.play('chip');
    return last;
  }

  async deal() {
    const last = this.start();
    if (last) await this.play(last);
  }

  /** Przegrane żetony zgarnia krupier, a wygrane pola płacą prosto do portfela. Na koniec sukno jest puste. */
  async collect({ bets, won, pay, net }, big = false) {
    const lost = Object.keys(bets).filter((spot) => !won.includes(spot)), goal = [this.at.cx, this.at.arcY + 6];
    await this.clock.wait(240);
    await Promise.all(lost.slice(0, 9).map(async (spot, i) => {
      await this.clock.wait(i * 40);
      const from = this.centre(spot);
      delete this.laid[spot];
      await this.toss(Math.max(0, Math.min(this.highest, CHIPS.findLastIndex(({ value }) => value <= bets[spot]))), from, goal, 250);
    }));
    for (const spot of lost) delete this.laid[spot];
    if (pay) {
      const [x, y] = this.centre(won[0]);
      await this.payout(pay, big ? 16 : net > 0 ? 9 : 4, [x - 11, y + 4]);
    }
    this.laid = {};
  }

  /** Rada liczy się od nowa, gdy ręka z żetonem na chwilę się zatrzyma. */
  update(dt) {
    super.update(dt);
    if (!(this.later > 0) || this.sheet?.open) return;
    this.later -= dt;
    if (this.later <= 0 && this.hints && this.deciding) this.advise();
  }

  advise() { this.suggest(this.chance()); }

  /* ---------- rysowanie ---------- */

  /** Żetony leżące na polach. */
  drawLaid(s) {
    for (const [spot, sum] of Object.entries(this.laid)) {
      const art = disc(sum), [x, y] = this.centre(spot);
      s.shadow(art, x - art.w / 2 + 1, y - 5).blit(art, x - art.w / 2, y - 7);
    }
  }

  drawPot() {}

  get second() { return null; }

  drawPanel(s, ui) {
    const { at, seat, tray, phase } = this, y = at.panelY + 12, span = 30, leave = this.worthy && phase === 'bet', sumW = leave ? 62 : 0, goW = 100, open = this.laying;
    const all = tray.length * span + 4 + 63 + 6 + goW + (leave ? sumW + 6 : 0), left = Math.round(at.cx - all / 2), x0 = left + (leave ? sumW + 6 : 0);
    this.boxes = tray.map((_, place) => [x0 + place * span, y + 1, 26, 28]);
    if (leave) {
      const state = ui.button('sum', [left, y, sumW, at.row], t('ui.sumLabel'), () => { if (this.game.time > this.guard) this.exit(); }, { keys: ['q'] });
      s.blit(button({ w: sumW, h: at.row, ramp: 'n', label: t('ui.sum'), small: true, ...state }), left, y);
    }
    tray.forEach((i, place) => {
      const { value } = CHIPS[i], [bx, by] = this.boxes[place], on = i === this.held && open, off = !open || value > seat.balance;
      const state = ui.button(`chip-${value}`, this.boxes[place], t('ui.pick', { value: money(value) }), () => this.pick(place), { off, keys: [String(place + 1)] });
      const up = state.down ? -1 : on ? 4 : state.hot ? 2 : 0;
      if (on) halo(s, bx + 13, by + 13 - up);
      s.shadow(tops[i], bx + 2, by + 3).blit(tops[i], bx + 1, by + 1 - up, { map: off ? DARKER : null });
    });
    const kx = x0 + tray.length * span + 4, ky = y + 6, loose = !seat.bare;
    const tool = (n, id, icon, label, act, able, keys) => {
      const state = ui.button(id, [kx + n * 21 - 1, ky - 3, 21, 26], label, act, { off: !open || !able, keys }), art = iconButton(icon, state);
      s.blit(art, kx + n * 21, ky, { map: !open || !able ? DARKER : null });
    };
    tool(0, 'undo', 'undo', t('ui.undo'), () => this.undo(), seat.steps.length > 0, ['u', 'backspace']);
    tool(1, 'wipe', 'clear', t('ui.wipe'), () => this.wipe(), loose, ['c']);
    tool(2, 'more', loose ? 'twice' : 'again', t(loose ? 'ui.twice' : 'ui.repeat'), () => this.more(), loose ? seat.doubles : seat.repeats, ['r']);
    const gx = kx + 63 + 6, { encore } = this, off = !open || !(seat.armed || encore), hint = this.game.hover ? 'enter' : '';
    const state = ui.button('deal', [gx, y, goW, at.row], encore ? t('ui.repeat') : t(this.go[1], { bet: seat.total }), () => (encore ? this.more() : this.deal()), { off, keys: [' ', 'enter'], hold: true });
    s.blit(button({ w: goW, h: at.row, ramp: 'g', label: t(encore ? 'ui.again' : this.go[0]), hint, sub: encore ? `${t('ui.before')}: ${money(seat.encore)}` : seat.total ? `${t('ui.placed')}: ${money(seat.total)}` : '', off, best: !off && !state.down && this.game.time % 2.6 < 0.16, ...state }), gx, y);
  }

  /** Napisy na głównym przycisku. */
  get go() { return ['ui.turn', 'ui.turnLabel']; }

  /* ---------- dotyk ---------- */

  tap(x, y) {
    const spot = !this.sheet?.open && !this.paper && this.under(x, y);
    if (spot && !this.joker.hit(...this.face, x, y)) { this.over = spot; this.put(spot); return; }
    super.tap(x, y);
  }

  hover(x, y) { super.hover(x, y); this.over = this.sheet?.open || this.paper || !this.laying ? null : this.under(x, y); }
}

/** Złota poświata pod wybranym żetonem. */
function halo(s, cx, cy) {
  for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y); if (d < 14.2 && d > 12.4) s.set(cx + x, cy + y, y < 0 ? 'g5' : 'g3'); }
}

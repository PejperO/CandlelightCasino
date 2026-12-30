/*
 * Ruletka europejska: po lewej koło, po prawej sukno z numerami. Wynik jest znany w chwili kliknięcia i zapisany w portfelu,
 * a kulka toczy się dokładnie do tej kieszeni.
 */
import { Shuffler } from '../../actors/cat.js';
import { dealerOf } from '../../art/dealer.js';
import { small7, royal10 } from '../../art/font.js';
import { OUTER, chipAt, drawBoard, drawGrid, gridLayout, spotAt } from '../../art/tables/layout.js';
import { angleOf, drawBigWheel } from '../../art/tables/wheel.js';
import { audio } from '../../core/audio.js';
import { ease } from '../../core/anim.js';
import { cameo, tip, verdict } from '../../game/roulette/coach.js';
import { SPOTS, WHEEL, colorOf, outlook, pays } from '../../game/roulette/wheel.js';
import { money, percent, signed } from '../../game/talk.js';
import { find, t } from '../../i18n/index.js';
import { C } from '../../gfx/palette.js';
import { Surface } from '../../gfx/surface.js';
import { tableLayout } from '../layout.js';
import { RouletteSheet } from '../sheets/roulette.js';
import { dye } from '../felt.js';
import { SpotTable } from './spots.js';

const TURN = Math.PI * 2;
/** Koło kręci się wolno przez cały czas, w radianach na sekundę, a po rzucie szybciej. */
const CALM = 0.16, FAST = 1.5;
/** Ile sekund toczy się kulka i od której chwili spada z toru. */
const ROLL = 4.3, DROP = 0.66;

/** Kotka bez szuflera: przy ruletce nie ma kart, więc śpi na samym rancie stołu. */
class Napper extends Shuffler { drawBox() {} }

export class Roulette extends SpotTable {
  constructor(game, options) {
    super(game, { crest: 'wheel', face: dealerOf('helm'), ...options });
    this.cat = new Napper();
    this.turn = 0.6;
    this.speed = CALM;
    this.ball = null;
  }

  get name() { return 'roulette'; }

  clean() { super.clean(); this.ball = null; this.lucky = null; this.speed = CALM; }

  settleDown() { super.settleDown(); this.speed = CALM; if (this.ball) this.ball = null; }

  layout(screen) {
    const at = tableLayout(screen), { w, h, safe } = screen, top = at.arcY + 19, room = at.panelY - 5 - top;
    // koło wypełnia lewą stronę od rantu do panelu, a sukno resztę
    const r = Math.min(72, Math.floor((room - 4) / 2)), wx = safe.left + r + 9, wy = top + Math.round((room - 2) / 2) + 1, left = wx + r + 10, wide = w - safe.right - 5 - left;
    const cw = Math.min(24, Math.floor((wide - 15 - 25) / 12)), zero = 16, side = 25, spare = room - 13 - 18; // nad siatką opis pola, pod nią ostatnie numery
    const ch = Math.min(26, Math.floor((spare - 27) / 3)), low = Math.min(17, Math.floor((spare - ch * 3) / 2)), gw = zero + cw * 12 + side, x = left + Math.round((wide - gw) / 2), all = 13 + ch * 3 + low * 2 + 1 + 17, y = top + Math.round((room - all) / 2) + 13;
    const grid = gridLayout({ x, y, cw, ch, low, zero, side });
    return {
      ...at, sag: 5, seam: false, wheel: [wx, wy, r], grid, info: [grid.gx, y - 11], board: [x, y + grid.h + 5, gw],
      shuffler: [Math.round(at.cx - 82), at.arcY + 5], candles: [[Math.round(w * 0.24) - 14, at.arcY - 3], [Math.round(w * 0.74), at.arcY - 1]],
    };
  }

  enter(options) { super.enter(options); this.lucky = null; }

  centre(spot) { return chipAt(this.at.grid, spot); }

  under(x, y) { return spotAt(this.at.grid, x, y); }

  chance() { return tip(this.seat.bets); }

  reading() { return new RouletteSheet(this); }

  get go() { return ['ui.spin', 'ui.spinLabel']; }

  /** Bolec stoi przed kołem, więc na czas rzutu się odsuwa. */
  get aloof() { return true; }

  /* ---------- rzut ---------- */

  async play(last) {
    const { number, net, won } = last, laps = 5 + Math.floor(Math.random() * 2);
    this.lucky = null;
    this.whisper = t('roulette.closed');
    this.house.lean(2);
    this.house.look(-1, 1);
    this.speed = FAST;
    this.ball = { number, angle: 0, out: 1, hop: 0 };
    this.voice = t('roulette.spinning');
    audio.play('spin', ROLL);
    let hops = 0;
    await this.clock.run(ROLL * 1000, (u) => {
      const { ball } = this;
      if (!ball) return;
      // w układzie koła kulka cofa się coraz wolniej, aż stanie dokładnie w swojej kieszeni
      ball.angle = this.turn + angleOf(number) - laps * TURN * (1 - u) ** 2.1 * 1.04;
      const fall = Math.max(0, (u - DROP) / (1 - DROP)), bounce = Math.abs(Math.cos(fall * Math.PI * 2.5));
      ball.out = fall ? 1 - ease.out(Math.min(1, fall * 1.7)) : 1;
      ball.hop = fall ? bounce * 7 * (1 - fall) ** 1.6 : 0;
      this.speed = FAST - (FAST - CALM * 2.4) * ease.inOut(u);
      const step = Math.floor(fall * 5 + 0.5);
      if (step > hops) { hops = step; audio.play('hop', step); }
    }, ease.linear);
    this.speed = CALM;
    this.lucky = number;
    this.whisper = '';
    this.house.lean(0);
    this.voice = t('roulette.fell', { number, color: t(`roulette.colors.${colorOf(number)}`) });
    audio.play('land');
    await this.clock.wait(420);
    await this.settle(last, won.includes(`n${number}`), net);
  }

  async settle(last, exact, net) {
    const { cx } = this.at, { won } = last;
    if (net > 0) {
      const big = net >= this.feast || exact, [x, y] = this.centre(won[0]);
      if (exact) this.show(last.number ? 'straight' : 'zero', { top: 3 });
      if (exact) audio.play('blackjack'); else audio.play('win', this.seat.session.streak);
      this.party(big);
      for (const spot of won) { const [sx, sy] = this.centre(spot); this.fx.sparks(sx - 8, sy - 8, 16, 16, 10); }
      if (exact) this.label(signed(net, money), this.at.wheel[0], this.at.wheel[1] - 22); else this.label(signed(net, money), Math.max(40, Math.min(cx * 2 - 40, x)), y - 18);
      await this.clock.wait(exact ? 700 : 200);
    } else if (net === 0) audio.play('push');
    else { audio.play('lose'); this.gloomy(-net >= this.feast); }
    await this.collect(last, exact);
    this.reward();
    this.conclude();
  }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  /* ---------- klatka ---------- */

  get busy() { return super.busy || Boolean(this.ball && this.phase === 'busy'); }

  update(dt) {
    super.update(dt);
    if (this.sheet?.open) return;
    this.turn = (this.turn + dt * this.speed) % TURN;
    if (this.ball && this.phase !== 'busy') this.ball.angle = this.turn + angleOf(this.ball.number);
  }

  /** Napisy na polach zewnętrznych. */
  get words() {
    const text = (key) => t(`roulette.${key}`), dozens = find('roulette.dozen');
    return { ...Object.fromEntries(OUTER.map((id) => [id, text(id)])), ...Object.fromEntries([1, 2, 3].flatMap((i) => [[`dozen-${i}`, dozens[i - 1]], [`column-${i}`, text('column')]])) };
  }

  drawPrint(s) {
    const { at: { wheel: [x, y, r], grid, board }, ball, lucky, seat, phase, game: { time } } = this, over = phase === 'bet' ? this.over : null;
    const shown = this.phase === 'busy' && lucky === null ? seat.board.slice(0, -1) : seat.board; // tablica nie zdradza wyniku, póki kulka leci
    drawBigWheel(s, x, y, r, this.turn, { blur: this.speed > 0.75, ball, lucky, time });
    if (lucky !== null) this.drawLucky(s, x, y);
    drawGrid(s, grid, this.words, { hot: over && SPOTS[over].numbers, spot: over, lucky, time, cloth: dye() });
    if (shown.length) drawBoard(s, shown, ...board, t('roulette.board'));
    this.drawInfo(s, over);
  }

  /** Wylosowany numer na kołpaku. */
  drawLucky(s, x, y) {
    const text = String(this.lucky), [fill, edge] = { red: ['r3', 'r5'], black: ['n1', 'n5'], green: ['e3', 'e5'] }[colorOf(this.lucky)], w = 27;
    const art = new Surface(w, 23).panel(0, 0, w, 23, 'n0', 7).panel(1, 1, w - 2, 21, 'g3', 7).panel(2, 2, w - 4, 19, edge, 6).panel(3, 3, w - 6, 17, fill, 5);
    royal10.center(art, text, w / 2, 7, 'n0');
    royal10.center(art, text, w / 2, 6, 'i4');
    s.shadow(art, x - w / 2 + 2, y - 9).blit(art, x - w / 2, y - 12);
  }

  /** Nad siatką: co jest pod myszą, a gdy nic, to ile pokrywają żetony. */
  drawInfo(s, over) {
    const { at: { info: [x, y], grid }, seat, phase, hints } = this, bright = seat.total ? 'i3' : dye()?.[C.e5] ?? 'e5';
    if (phase === 'busy') return;
    let text = t('roulette.bets'), extra = '';
    if (over) [text, extra] = [this.spell(over), t('roulette.pays', { n: pays(SPOTS[over].numbers) })];
    else if (seat.total && hints) {
      const { covered, best } = outlook(seat.bets);
      [text, extra] = [`${t('roulette.covers', { n: covered })}, ${percent(covered / WHEEL.length)}%`, best > 0 ? t('roulette.best', { sum: money(best) }) : ''];
    }
    small7.draw(s, text, x, y, over ? 'i3' : bright);
    if (extra) small7.draw(s, extra, grid.right + 24 - small7.measure(extra), y, 'g4');
  }

  /** Nazwa pola słowami. */
  spell(spot) {
    const { kind, numbers } = SPOTS[spot], [name, i] = spot.split('-'), list = numbers.length > 4 ? `${numbers[0]}-${numbers.at(-1)}` : numbers.join(', ');
    if (kind === 'straight') return t('roulette.spots.number', { a: numbers[0] });
    if (kind === 'even') return t(`roulette.spots.${spot}`);
    return t(`roulette.spots.${name}`, { list, n: i });
  }

  /** Pola są też przyciskami, więc da się grać z klawiatury i z czytnikiem ekranu. Linie między nimi łapie płótno. */
  drawCards(s) {
    super.drawCards(s);
    this.drawLaid(s);
    const { over, phase, ready } = this;
    if (phase !== 'bet' || !over || !ready || !this.game.hover) return;
    // duch żetonu pod myszą
    const [x, y] = this.centre(over);
    if (!this.laid[over]) s.frame(Math.round(x) - 5, Math.round(y) - 5, 10, 10, 'g4').frame(Math.round(x) - 6, Math.round(y) - 6, 12, 12, 'n0');
  }

  drawPanel(s, ui) {
    if (this.phase === 'bet') {
      for (const [spot, [x, y, w, h]] of Object.entries(this.at.grid.boxes)) {
        const sum = this.seat.bets[spot], name = this.spell(spot), edge = spot[0] === 'n' ? 4 : 1;
        ui.button(spot, [x + edge, y + edge, w - edge * 2, h - edge * 2], sum ? t('ui.spot', { spot: name, sum: money(sum) }) : t('ui.empty', { spot: name }), () => this.put(spot));
      }
    }
    super.drawPanel(s, ui);
  }
}

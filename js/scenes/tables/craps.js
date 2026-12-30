/*
 * Kości: po lewej taca, na której lądują kostki, obok sukno z numerami, polem i linią. Runda to kilka rzutów, a między nimi
 * można dokładać, więc żetony kładzie się w dwóch fazach: przed pierwszym rzutem i przy punkcie.
 */
import { dealerOf } from '../../art/dealer.js';
import { royal10, small7 } from '../../art/font.js';
import { chipSpot, crapsBoard, die, drawSpot, drawThrows, priceOf, puck, still } from '../../art/tables/craps.js';
import { plaque } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { ease } from '../../core/anim.js';
import { CHIPS } from '../../art/chips.js';
import { between, cameo, tip, verdict } from '../../game/craps/coach.js';
import { ODDS, SPOTS, chance } from '../../game/craps/dice.js';
import { money, percent, signed } from '../../game/talk.js';
import { C } from '../../gfx/palette.js';
import { find, t } from '../../i18n/index.js';
import { LOOKS } from '../felt.js';
import { wideLayout } from '../layout.js';
import { CrapsSheet } from '../sheets/craps.js';
import { SpotTable } from './spots.js';

/** Ile ms kostki są w powietrzu i w jakiej części drogi odbijają się od bandy. */
const FLIGHT = 1300, WALL = 0.36;
/** Druga kostka leci odrobinę później. */
const LAG = 0.09;
const LINE = ['pass', 'dont'];
const rand = (from, to) => from + Math.random() * (to - from);

export class Craps extends SpotTable {
  constructor(game, options) { super(game, { crest: 'dice', face: dealerOf('kettle'), ...options }); }

  get name() { return 'craps'; }

  /** cubes: kostki, fell: suma, którą już widać, marks: co pola wygrały i przegrały, point: punkt, który już widać. */
  clean() { super.clean(); Object.assign(this, { cubes: [], fell: null, marks: null, point: null, landed: 0 }); }

  layout(screen) {
    const at = wideLayout(screen), { left, right, panelY } = at, top = at.arcY + 15, room = panelY - 3 - top, x0 = left - 4;
    const tray = Math.max(46, Math.min(68, Math.round((right - x0) * 0.18))), spare = room - 11 - 15 - 5, rows = [0.4, 0.23, 0.2, 0.16].map((part, i) => Math.min([58, 32, 28, 22][i], Math.floor(spare * part)));
    const bx = x0 + tray + 4, w = Math.min(372, right - bx), all = 11 + rows.reduce((sum, h) => sum + h, 0) + 5 + 15, y = top + Math.round((room - all) / 2) + 11, shift = Math.round((right - bx - w) / 2);
    const board = crapsBoard({ x: bx + shift, y, w, rows }), half = tray > 58 ? 11 : 8, tx = board.x - tray - 4;
    return {
      ...at, board, zones: board.zones, half, tray: [tx, y - 1, tray, board.h], rest: [[tx + tray * 0.29, y + board.h * 0.27], [tx + tray * 0.7, y + board.h * 0.46]].map((spot) => spot.map(Math.round)),
      candles: [[at.candles[0][0], at.arcY - 4], [Math.round(screen.w * 0.585), at.arcY - 10]],
      info: [board.x, y - 11, board.w], throws: [tx + 1, y + board.h + 2, tray + board.w + 3], mid: Math.round(board.x + board.w / 2),
    };
  }

  centre(spot) { return chipSpot(this.at.board.zones[spot], spot); }

  under(x, y) { return SPOTS.find((id) => { const [zx, zy, w, h] = this.at.board.zones[id]; return x >= zx - 1 && x < zx + w && y >= zy - 1 && y < zy + h; }) ?? null; }

  chance() { return tip(this.seat); }

  reading() { return new CrapsSheet(this); }

  get go() { return ['ui.roll', 'ui.rollLabel']; }

  /** Żetony kładzie się i przed pierwszym rzutem, i przy punkcie. */
  get laying() { return this.phase === 'bet' || this.phase === 'point'; }

  get skin() { return this.deep ? 'grave' : 'bone'; }

  /** Dlaczego na tym polu nic teraz nie stanie: 'early', 'locked', 'behind' albo pusty napis. */
  closed(spot) {
    if (spot === 'field') return '';
    if (LINE.includes(spot)) return this.point ? 'locked' : '';
    if (!this.point) return 'early';
    return spot === 'odds' && !this.laid.pass && !this.seat.bets.pass ? 'behind' : '';
  }

  put(spot) {
    const why = this.ready && spot && !this.seat.broke && this.closed(spot);
    if (!why) { super.put(spot); return; }
    audio.play('push');
    this.dare(`craps.${why}`, 'wink');
  }

  /* ---------- rzut ---------- */

  resume() {
    const { rolls, point } = this.seat.round, pair = rolls.at(-1);
    this.cubes = pair.map((value, i) => this.cube(value, i));
    Object.assign(this, { point, fell: pair[0] + pair[1], landed: 1 });
    this.open('busy');
  }

  /** Punkt stoi, można dokładać i rzucać dalej. */
  proceed(line = null) {
    this.open('point');
    if (!this.hints) return;
    this.advise();
    if (line) this.remark(line);
  }

  cube(value, i) {
    const [x, y] = this.at.rest[i];
    return { value, x, y, hop: 0, spin: null, yaw: [-0.3, -0.16, 0, 0.16, 0.3][Math.floor(Math.random() * 5)], laps: [rand(8, 13), rand(6, 11), rand(-7, 7)] };
  }

  async fling(pair) {
    const { clock, at: { rest, panelY, arcY, mid } } = this, from = [mid + 20, panelY + 16], wall = pair.map((_, i) => [mid - 34 + i * 34 + rand(-14, 14), arcY + 20 + i * 5]);
    audio.play('rattle');
    await clock.wait(240);
    this.cubes = pair.map((value, i) => ({ ...this.cube(value, i), x: from[0] + i * 16, y: from[1], spin: [1, 1, 1] }));
    let hits = 0;
    await clock.run(FLIGHT, (u) => {
      this.cubes.forEach((cube, i) => {
        const own = Math.min(1, Math.max(0, u * (1 + LAG) - i * LAG)), [start, goal, v] = own < WALL ? [[from[0] + i * 16, from[1]], wall[i], own / WALL] : [wall[i], rest[i], 1 - (1 - (own - WALL) / (1 - WALL)) ** 1.9];
        cube.x = start[0] + (goal[0] - start[0]) * v;
        cube.y = start[1] + (goal[1] - start[1]) * v;
        cube.hop = own < WALL ? Math.sin(v * Math.PI) * 24 : Math.abs(Math.sin(((own - WALL) / (1 - WALL)) * Math.PI * 3)) * 17 * (1 - own) ** 1.1;
        const left = (1 - own) ** 1.5;
        cube.spin = own < 1 ? cube.laps.map((lap) => lap * left) : null;
        const step = own < WALL ? 0 : 1 + Math.floor(((own - WALL) / (1 - WALL)) * 3);
        if (step > (cube.hits ?? 0)) { cube.hits = step; if (hits++ < 7) audio.play('knock', step); if (step === 1) this.game.shake(1, 0.1); }
      });
    }, ease.linear);
    this.cubes = pair.map((value, i) => ({ ...this.cubes[i], value, x: rest[i][0], y: rest[i][1], hop: 0, spin: null }));
  }

  async play(last) {
    const { roll: [a, b], sum, point, over, won, lost } = last, { clock, house } = this;
    Object.assign(this, { fell: null, marks: null, landed: 0 });
    house.look(0, 1);
    house.lean(2);
    this.voice = t('craps.flying');
    await this.fling([a, b]);
    this.fell = sum;
    clock.run(180, (u) => { this.landed = u; }, ease.out);
    this.whisper = find('craps.calls')[sum - 2];
    this.voice = t('craps.fell', { a, b, sum });
    house.lean(0);
    audio.play('count', Math.max(0, sum - 5));
    this.marks = Object.fromEntries([...won.map((id) => [id, 'won']), ...lost.map((id) => [id, 'lost'])]);
    await clock.wait(460);
    if (!point && !over) { this.point = sum; audio.play('stamp'); const [x, y, w, h] = this.at.board.zones[`n${sum}`]; this.fx.sparks(x, y, w, h, 8); await clock.wait(320); }
    if (over) await this.settle(last); else await this.pause(last);
  }

  /** Rzut, po którym gra się dalej. */
  async pause(last) {
    const { won, gain, lost } = last;
    if (gain) {
      const [x, y] = this.centre(won[0]);
      audio.play('win', 0);
      for (const spot of won) this.fx.sparks(...this.at.board.zones[spot], 9);
      this.label(`+${money(gain)}`, x, y - 20);
    }
    if (gain || lost.length) await this.gather(last);
    this.rest();
    this.proceed(between(this.seat));
  }

  rest() { this.marks = null; this.whisper = ''; }

  /** Koniec rundy: linia wygrała albo przegrała. */
  async settle(last) {
    const { sum, point, roll: [a, b], net, bets, won, back } = last, { clock, seat, at: { board: { zones } } } = this, made = point && sum === point, mine = won.find((id) => LINE.includes(id)), dull = net > 0 ? null : net < 0 ? LOOKS.lose : LOOKS.push;
    const name = sum === 2 ? 'snake' : made ? (a === b ? 'hard' : 'made') : point ? 'seven' : sum === 7 || sum === 11 ? 'eleven' : null;
    if (name) this.show(name, { look: dull, hold: 1 });
    if (net > 0) {
      const big = net >= this.feast || (made && a === b && Boolean(bets.pass)), [x, y] = this.centre(mine ?? won[0] ?? 'pass');
      audio.play(big ? 'blackjack' : 'win', seat.session.streak);
      this.party(big);
      for (const spot of won) this.fx.sparks(...zones[spot], 10);
      this.label(signed(net, money), x, y - 18);
      await clock.wait(big ? 700 : 240);
    } else if (net === 0 || back.length) audio.play('push');
    else { audio.play('lose'); this.gloomy(-net >= this.feast); }
    await this.gather(last, net >= this.feast);
    this.point = null;
    this.rest();
    this.reward();
    this.conclude();
  }

  /** Krupier zgarnia to, co przepadło, i wypłaca to, co wygrało. Reszta żetonów leży dalej, a po rundzie wraca do portfela. */
  async gather({ bets, lost, won, back, pay, over, net }, big = false) {
    const goal = [this.at.host ?? this.at.cx, this.at.arcY + 6], { clock } = this;
    await clock.wait(200);
    await Promise.all(lost.map(async (spot, i) => {
      await clock.wait(i * 45);
      delete this.laid[spot];
      await this.toss(Math.max(0, Math.min(this.highest, CHIPS.findLastIndex(({ value }) => value <= bets[spot]))), this.centre(spot), goal, 240);
    }));
    if (pay) {
      const [x, y] = this.centre(won[0] ?? back[0] ?? Object.keys(bets).find((spot) => !lost.includes(spot)));
      await this.payout(pay, big ? 16 : net > 0 ? 8 : 4, [x - 11, y + 4]);
    }
    this.laid = over ? {} : { ...this.seat.bets };
  }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  /* ---------- klatka ---------- */

  drawPrint(s) {
    const { at: { board: { zones }, tray, throws }, seat, phase, fell, marks, point, laid, hints, game: { time }, cloth } = this, over = this.laying && this.ready ? this.over : null, line = cloth?.[C.e5] ?? 'e5';
    // taca na kostki
    const [x, y, w, h] = tray;
    s.panel(x, y, w, h, line, 5).panel(x + 1, y + 1, w - 2, h - 2, cloth?.[C.e2] ?? 'e2', 4);
    if (!this.cubes.length) small7.wrap(t('craps.tray'), w - 8).forEach((text, i, all) => small7.center(s, text, x + w / 2, y + h / 2 - all.length * 4.5 + i * 9, line));
    for (const id of SPOTS) {
      const number = /^n\d/.test(id) ? Number(id.slice(1)) : null, state = marks?.[id] ?? (over === id ? 'hot' : ''), chip = Boolean(laid[id]), shut = Boolean(this.closed(id)) && !chip && !(number && point === number);
      const words = number ? { title: String(number), sub: chip || point === number ? '' : priceOf(id), note: hints && point && !chip && point !== number ? `${percent(chance(number))}%` : '' }
        : id === 'odds' ? { title: t('craps.odds'), sub: chip ? '' : point ? t('craps.free', { a: ODDS[point][0], b: ODDS[point][1] }) : t('craps.after') } : { title: t(`craps.${id}`), sub: t(`craps.pays.${id}`) };
      drawSpot(s, zones[id], id, words, { state, shut, marked: number && number === point, cloth, time });
    }
    const on = point ? zones[`n${point}`] : null, art = puck(Boolean(point), t(point ? 'craps.on' : 'craps.off'));
    if (on) s.shadow(art, Math.round(on[0] + (on[2] - art.w) / 2) + 1, on[1] + 16).blit(art, Math.round(on[0] + (on[2] - art.w) / 2), on[1] + 15 - (on[3] < 44 && laid[`n${point}`] ? 2 : 0));
    else s.blit(art, x + w - art.w - 3, y + 3);
    const sums = phase === 'busy' && fell === null ? seat.board.slice(0, -1) : seat.board;
    if (sums.length) drawThrows(s, sums, ...throws, t('craps.board'), line);
    this.drawInfo(s, over);
  }

  /** Nad suknem: co robi pole pod myszą, a gdy nic pod nią nie ma, to na co teraz czas. */
  drawInfo(s, over) {
    const { at: { info: [x, y, w] }, seat, point, hints } = this;
    if (!this.laying) return;
    let text = seat.armed ? point ? t('craps.point', { point }) : t('craps.ready') : t('craps.bets'), extra = point ? t('craps.count', { n: seat.round.rolls.length }) : '', ink = this.cloth?.[C.e5] ?? 'e5';
    if (over) {
      const why = this.closed(over), number = over[0] === 'n' ? Number(over.slice(1)) : null, line = LINE.includes(over);
      ink = 'i3';
      text = why ? t(`craps.shut.${why}`) : t(`craps.info.${number ? 'number' : line ? `${over}${point ? 'On' : 'Out'}` : over}`, { point: point ?? '', n: number ?? '' });
      extra = why === 'locked' ? '' : over === 'odds' ? (point ? ODDS[point].join(':') : '') : over === 'field' ? '' : priceOf(over);
      if (hints && point && !why && over !== 'field') extra = `${percent(chance(number ?? point))}%`;
    }
    small7.draw(s, text, x, y, ink);
    if (extra && small7.measure(text) + small7.measure(extra) + 6 < w) small7.draw(s, extra, x + w - small7.measure(extra) - 1, y, 'g4');
  }

  drawCards(s) {
    super.drawCards(s);
    this.drawLaid(s);
    this.drawDice(s);
  }

  drawDice(s) {
    const { cubes, at: { half, tray: [x, y, w, h] }, skin, fell, landed } = this;
    if (fell !== null && landed) {
      const text = String(fell), wide = 25, top = Math.round(y + h * 0.72), art = plaque(wide, 17, { edge: fell === 7 ? 'r4' : 'g3' });
      s.shadow(art, x + (w - wide) / 2 + 1, top + 2).blit(art, x + (w - wide) / 2, top - Math.round(Math.sin(Math.PI * landed) * 4));
      royal10.center(s, text, x + w / 2 + 0.5, top + 4 - Math.round(Math.sin(Math.PI * landed) * 4), fell === 7 ? 'r5' : 'g5');
    }
    for (const { value, x: cx, y: cy, hop, spin, yaw } of [...cubes].sort((a, b) => a.y - b.y)) {
      const art = spin ? die(value, spin, { half, skin, yaw }) : still(value, { half, skin, yaw }), left = Math.round(cx - art.w / 2), top = Math.round(cy - art.h / 2);
      s.shadow(art, left + 2 + Math.round(hop / 6), top + 3 + Math.round(hop / 8)).blit(art, left, top - Math.round(hop));
    }
  }

  drawPanel(s, ui) {
    if (this.laying) {
      for (const [spot, [x, y, w, h]] of Object.entries(this.at.board.zones)) {
        const sum = this.seat.bets[spot], number = spot[0] === 'n' ? Number(spot.slice(1)) : null, name = number ? t('craps.spots.number', { n: number, pays: priceOf(spot).replace(':', t('craps.to')) }) : t(`craps.spots.${spot}`);
        ui.button(spot, [x, y, w - 1, h - 1], sum ? t('ui.spot', { spot: name, sum: money(sum) }) : t('ui.empty', { spot: name }), () => this.put(spot));
      }
    }
    super.drawPanel(s, ui);
  }
}

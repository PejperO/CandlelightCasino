/*
 * Jednoręki bandyta: tu nie ma stołu, jest zbój wysoki na całą salę. Bębny ma w piersi, a ciągnie się go za jedyną rękę.
 * Wynik jest znany w chwili pociągnięcia i zapisany w portfelu, a bębny stają dokładnie na nim. Samo nic się tu nie kręci:
 * każde pociągnięcie to osobne kliknięcie.
 */
import { Candles } from '../../actors/candles.js';
import { Napper } from '../../actors/cat.js';
import { CARD_H } from '../../art/cards.js';
import { stones } from '../../art/castle.js';
import { CHEST, LACQUER, hoard, masonry } from '../../art/crypt.js';
import { COIN } from '../../art/chips.js';
import { small7 } from '../../art/font.js';
import { flagstones } from '../../art/hall/room.js';
import { panel, shades } from '../../art/room.js';
import { POOL_H, POOL_W, banditEyes, bench, drawLever, drawPool, drawReel, drawSign, machine, machineLayout, signHeight } from '../../art/tables/bandit.js';
import { audio } from '../../core/audio.js';
import { Spring, ease } from '../../core/anim.js';
import { cameo, verdict } from '../../game/bandit/coach.js';
import { LINES, PAIR, PAYS, SIZE, STRIPS, at as symbolAt, teased } from '../../game/bandit/reels.js';
import { brief, money, signed } from '../../game/talk.js';
import { C, DARKER } from '../../gfx/palette.js';
import { Surface } from '../../gfx/surface.js';
import { t } from '../../i18n/index.js';
import { wideLayout } from '../layout.js';
import { BanditSheet } from '../sheets/bandit.js';
import { StakeTable } from './stake.js';

/** Ile znaków na sekundę przelatuje w oknie i po ilu sekundach stają kolejne bębny. */
const SPEED = 30, STOPS = [0.8, 1.15, 1.5];
/** O tyle dłużej hamuje ostatni bęben, gdy dwa cenne znaki już stoją na linii. */
const TEASE = 1.5;
/** Ile milisekund dźwignia idzie w dół i ile zostaje na samym dole. Do tego jest dopasowany dźwięk `lever`. */
const PULL = 300, HOLD = 70;
/** Od tylu stawek wygrana to już napad, a od tylu jest co świętować. */
const LOOT = 20, NICE = 5;
const ROWS = Object.entries(PAYS);
/** Kolory pustego bębna i szpar między bębnami. */
const BARE = new Set(['i3', 'i4', 'g5', 'n0', 'i1'].map((name) => C[name]));

export class Bandit extends StakeTable {
  constructor(game, options) {
    super(game, { crest: 'shoe', face: banditEyes, ...options });
    Object.assign(this, { cat: new Napper(), candles: new Candles(1), pos: [0, 0, 0], fast: [false, false, false], kick: STOPS.map(() => new Spring(0, { stiffness: 420, damping: 15 })), pull: 0, wins: null, spill: 0, since: 0, potted: 0, kept: null, raid: false, turn: 0, bump: new Spring(0, { stiffness: 300, damping: 11 }) });
  }

  get name() { return 'bandit'; }

  /** Obok licznika wisi pula, więc szkło stoi za nią. */
  get glassAt() { const [x, y] = this.at.pool; return [x + POOL_W + 5, y + 2]; }

  /** Kto siedzi za tym stołem: sama maszyna, więc rysuje się tylko oczy. */
  get mask() { return banditEyes; }

  get busy() { return super.busy || this.kick.some((spring) => spring.moving); }

  settleDown() {
    super.settleDown();
    this.pos = [...this.seat.stops];
    this.fast = [false, false, false];
    this.pull = this.tipped = 0;
    this.kept = null;
    this.raid = false;
    this.potted = this.seat.pool.shown;
  }

  enter(options) { this.wins = null; this.seat.pool.grow(); this.plate = ''; super.enter(options); }

  /* ---------- sala ---------- */

  layout(screen) {
    const at = wideLayout(screen), { h, safe } = screen, high = Math.min(196, at.panelY - 3 - safe.top), room = at.right - at.left + 4;
    const wide = Math.min(116, 88 + Math.round(Math.max(0, room - 252) * 0.3)), spare = Math.max(0, room - 157 - wide - 4), mx = at.left - 4 + Math.round(spare * 0.42), my = at.panelY - 1 - high;
    const made = machineLayout(high), move = ([x, y, ...rest]) => [mx + x, my + y, ...rest], reels = made.reels.map(move), sx = at.right - wide - Math.round(spare * 0.2), tall = Math.max(0, h - 216);
    const mid = reels[1][0] + Math.floor(reels[1][2] / 2), centre = reels[0][1] + Math.floor(reels[0][3] / 2), seat = at.panelY - 21 - Math.round(tall * 0.06);
    return {
      ...at, machine: [mx, my, high], reels, cell: made.cell, plate: move(made.plate), coins: move(made.tray), pivot: move(made.pivot), arm: [mx + made.pivot[0] - 11, my + 24, 34, 64],
      host: mx + made.eyes[0] + 9, dealerTop: my + made.eyes[1] - 20, arcY: my + 46, mid, dealerY: centre - CARD_H / 2, playerY: centre - CARD_H / 2,
      floorY: at.panelY - 27 - Math.round(tall * 0.12), sign: [sx, 28 + safe.top + Math.round(tall * 0.24), wide], bench: [sx, seat, wide], shuffler: [sx + 3, seat], stack: [sx + wide - 40, seat - 7],
      pool: [at.left - 2 - POOL_W, 27 + safe.top + Math.round(tall * 0.3)], candles: [[at.left - 34, 10 + safe.top + Math.round(tall * 0.3)]],
    };
  }

  get tableless() { return true; }

  /** Ta sala nie ma sukna, więc sklepik niczego tu nie przefarbuje. */
  get rooms() { return this.deep ? this.chamber : this.chamber.emerald; }

  get cloth() { return null; }

  paint({ w, h }, at) {
    const { deep } = this, raw = new Surface(w, h), desk = new Surface(w, h), [mx, my, high] = at.machine, [[cx, cy]] = at.candles, { floorY, panelY, sign: [sx, , sw], bench: [bx, by, bw] } = at;
    if (deep) masonry(raw, 0, 0, w, floorY); else stones(raw, 0, 0, w, floorY, { seed: 21, tone: 3, block: [27, 13] });
    flagstones(raw, floorY);
    if (deep) {
      hoard(raw, -20, mx + 24, 20, 40, panelY, { seed: 9 });
      raw.blit(CHEST, 60, panelY - 22);
      hoard(raw, sx - 26, w + 20, w - 10, 28, panelY - 4, { seed: 5 });
    }
    this.gold = deep ? Array.from({ length: w * panelY }, (_, i) => [i % w, Math.floor(i / w)]).filter(([x, y]) => [C.g4, C.g5].includes(raw.get(x, y))) : [];
    const [ox, oy] = at.pool, board = bench(bw, panelY - by - 1), { art } = machine(high, deep);
    // tablica z pulą wisi na dwóch hakach, a na niej stoją świece
    for (const x of [ox + 8, ox + POOL_W - 11]) raw.rect(x, oy + POOL_H - 2, 3, 6, 'n0').rect(x + 1, oy + POOL_H - 1, 1, 4, 'n4');
    raw.shadow(board, bx + 2, by + 3).blit(board, bx, by);
    raw.shadow(art, mx + 5, my + 4).blit(art, mx, my);
    const lights = [
      { x: cx + 14, y: cy + 2, rx: 96, ry: 84, power: 0.8 }, { x: at.host, y: my + high * 0.52, rx: 122, ry: high * 0.72, power: 0.92 },
      { x: sx + sw / 2, y: at.sign[1] + 60, rx: 78, ry: 88, power: 0.6 }, { x: w * 0.5, y: panelY, rx: w * 0.7, ry: 52, power: 0.66 },
    ];
    panel(desk, panelY, h - panelY);
    const steps = deep ? [[0.92, 0.22], [1, 0.24], [1.06, 0.26], [0.45, 0.12], [1.25, 0.42]] : [[0.95, 0.3], [1, 0.31], [1.05, 0.32], [0.6, 0.2], [1.25, 0.44]];
    return shades(raw, lights, steps, [0, 0, w, panelY], (room) => room.blit(desk, 0, 0, { map: deep ? LACQUER : null }));
  }

  reading() { return new BanditSheet(this); }

  get acts() { return ['moth']; }

  /* ---------- pociągnięcie ---------- */

  get go() { return ['ui.pull', 'ui.pullLabel']; }

  begin() {
    const { pool } = this.seat, before = pool.shown, last = this.seat.play(this.deck());
    if (last.prize) this.kept = Math.max(before, last.prize); // tablica nie zdradza, że pula jest już w portfelu
    return [last, last.bet];
  }

  async deal() {
    const last = this.start();
    if (last) await this.play(last);
  }

  async play(last) {
    const { stops } = last, { clock, at: { stack: [x, y], pivot, plate } } = this, chips = this.heap.slice(0, 5), slow = Boolean(teased(stops));
    Object.assign(this, { wins: null, plate: 'rolling', spill: 0 });
    this.voice = t('bandit.spinning');
    audio.play('lever');
    this.house.look(1, 1);
    chips.forEach((chip, i) => clock.wait(i * 35).then(() => this.toss(chip, [x + 11, y - i * 4], [plate[0] + plate[2] - 6, plate[1] + 4], 230)));
    this.pot = this.staked = 0;
    // najpierw stawia opór, potem puszcza zapadka, a po puszczeniu odskakuje i jeszcze chwilę drga
    await clock.run(PULL, (u) => { this.pull = 0.16 * u + 0.84 * u ** 2.6; }, ease.linear);
    this.game.shake(1, 0.12);
    clock.wait(HOLD).then(() => clock.run(760, (u) => { const swing = (1 - u) * Math.exp(-4.2 * u) * Math.cos(u * 14); this.pull = swing < 0 ? swing * 0.3 : swing; }, ease.linear));
    this.house.look(0, 1);
    audio.play('reels', STOPS[2] + (slow ? TEASE * 0.6 : 0));
    await Promise.all(STOPS.map((seconds, i) => this.roll(i, stops[i], seconds + (slow && i === 2 ? TEASE : 0), slow && i === 2)));
    this.voice = t('bandit.stopped', { row: [0, 1, 2].map((reel) => t(`bandit.symbols.${this.masked(symbolAt(stops, reel, 1))}`)).join(', ') });
    await clock.wait(slow ? 260 : 120);
    await this.settle(last, pivot);
  }

  /** W drugiej sali w miejscu Bolca kręci się czaszka. */
  masked(symbol) { return this.deep && symbol === 'bolec' ? 'skull' : symbol; }

  /** Jeden bęben: rusza, pędzi w dół i staje na polu stop. slow: hamuje powoli, znak po znaku. */
  async roll(i, stop, seconds, slow) {
    const from = this.pos[i], near = (((from - stop) % SIZE) + SIZE) % SIZE, way = near + SIZE * Math.max(1, Math.round((SPEED * seconds * (slow ? 0.62 : 1) - near) / SIZE)), start = 0.12;
    let passed = 0;
    await this.clock.run(seconds * 1000, (u) => {
      const go = slow ? 1 - (1 - u) ** 2.4 : u < start ? (u * u) / (2 * start) / (1 - start / 2) : (u - start / 2) / (1 - start / 2);
      this.pos[i] = from - way * go;
      this.fast[i] = slow ? u > 0.02 && u < 0.52 : u > 0.06 && u < 0.985;
      if (slow && !this.fast[i] && Math.floor(way * go) > passed) { passed = Math.floor(way * go); audio.play('tick'); }
    });
    this.pos[i] = stop;
    this.fast[i] = false;
    this.kick[i].speed = -7;
    audio.play('halt', i);
    this.game.buzz(8);
  }

  async settle(last) {
    const { wins, times, pay, net, prize } = last, { clock, at: { coins: [x, y, w], mid, reels }, seat, deep } = this;
    if (prize) await this.jackpot(last);
    else if (times) {
      const big = times >= LOOT, jesters = wins.some(({ symbol }) => symbol === 'bolec');
      Object.assign(this, { wins, since: this.game.time, plate: net ? 'win' : 'back' });
      this.voice = t('bandit.won', { n: wins.length, sum: money(pay) });
      if (big) { this.show(jesters && !deep ? 'jesters' : 'loot', { top: 3 }); audio.play('blackjack'); } else if (net > 0) audio.play('win', seat.session.streak); else audio.play('push');
      if (big || times >= NICE) this.party(big || net >= this.feast);
      if (net > 0) this.house.feel('sharp', 2.4); else this.house.feel('calm', 0);
      for (const { line, count } of wins) LINES[line].slice(0, count).forEach((row, reel) => { const [rx, ry, rw] = reels[reel]; this.fx.sparks(rx, ry + row * this.at.cell, rw, this.at.cell, big ? 9 : 4); });
      if (net > 0) this.label(signed(net, money), mid, reels[0][1] + 8);
      await clock.wait(big ? 900 : 420);
      const falls = big ? 14 : net > 0 ? Math.min(10, 4 + times) : 3;
      for (let i = 0; i < falls; i++) { this.spill = i + 1; audio.play('coin', i); await clock.wait(45); }
      await clock.wait(140);
      clock.run(falls * 55, (u) => { this.spill = Math.ceil(falls * (1 - u)); });
      await this.payout(pay, falls, [x + w / 2 - 11, y + 2]);
      this.spill = 0;
    } else {
      this.plate = 'nothing';
      audio.play('nothing');
      if (last.near || Math.random() < 0.3) this.house.feel('smile', 1.6);
      if (last.bet >= this.feast) this.gloomy(true);
      await clock.wait(160);
    }
    await this.ante();
    this.reward();
    this.conclude();
  }

  /** Cała pula: chwila ciszy, a potem monety lecą z tablicy, aż zostanie w niej to, od czego zaczyna się od nowa. */
  async jackpot({ wins, pay, prize }) {
    const { clock, at: { pool: [x, y] }, seat, game } = this, from = this.potted, coins = 42;
    if (wins.length) Object.assign(this, { wins, since: game.time });
    this.plate = 'pool';
    this.house.feel('wide', 6);
    this.house.look(-1, -1);
    this.gloom = 0.9;
    audio.play('tension');
    await clock.wait(760);
    this.raid = true;
    this.voice = t('bandit.pooled', { sum: money(prize) });
    this.show('pool', { hold: 3.4, top: 3 });
    this.party(true);
    audio.play('jackpot');
    game.buzz([60, 40, 60, 40, 160]);
    await clock.wait(1500);
    this.label(`+${money(prize + pay)}`, x + POOL_W / 2, y + POOL_H + 14);
    clock.run(coins * 55, (u) => { this.kept = Math.round(from + (seat.pool.shown - from) * u); });
    await this.payout(prize + pay, coins, [x + POOL_W / 2 - 11, y + 16]);
    this.fx.confetti(this.at.mid, this.at.reels[0][1], 40);
    this.kept = null;
    this.raid = false;
    await clock.wait(500);
  }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  /* ---------- klatka ---------- */

  update(dt) {
    super.update(dt);
    this.gather(dt);
    if (this.sheet?.open) return;
    for (const spring of this.kick) spring.update(dt);
    // ręka drga, gdy ktoś trzyma na niej mysz
    this.tipped = Math.max(0, Math.min(1, (this.tipped || 0) + (this.lure ? dt : -dt) * 7));
  }

  /** Pula rośnie na oczach: dokłada się każda stawka i co chwilę ktoś z innych gości. */
  gather(dt) {
    const { seat: { pool }, bump } = this;
    bump.update(dt);
    if ((this.turn += dt) > 1) { this.turn = 0; pool.grow(); }
    const goal = this.kept ?? pool.shown;
    if (goal > this.potted) bump.speed = 34;
    this.potted = goal;
  }

  /** Która trafiona linia świeci: najpierw wszystkie naraz, a potem po kolei. */
  get shining() {
    const { wins, since, game: { time } } = this, turn = Math.floor((time - since - 0.9) / 0.8);
    return !wins ? [] : turn < 0 || wins.length === 1 ? wins : [wins[turn % wins.length]];
  }

  get signs() {
    const { seat: { bet } } = this;
    return [...ROWS.map(([symbol, times]) => [symbol, 3, brief(bet * times)]), ['shoe', 2, brief(bet * PAIR)]];
  }

  drawPrint(s) {
    const { at, pos, fast, kick, deep, game: { time }, shining, gloom } = this, { reels, cell, pivot, sign: [sx, sy, sw], coins: [tx, ty, tw], plate } = at, map = gloom > 0 ? DARKER : null;
    reels.forEach((box, i) => {
      const lit = new Set(shining.filter(({ count }) => i < count).map(({ line }) => LINES[line][i]));
      drawReel(s, box, cell, STRIPS[i], pos[i] + kick[i].value, { blur: fast[i], lit, map, time, deep });
    });
    for (const { line, count } of shining) this.drawLine(s, LINES[line].slice(0, count));
    // monety w korycie
    for (let i = 0; i < this.spill; i++) s.blit(COIN[(i * 3) % 4], tx + 4 + ((i * 17) % (tw - 14)), ty + 3 - Math.floor(i / 6) * 2);
    this.drawPlate(s, plate);
    drawPool(s, ...at.pool, t('bandit.pool'), this.potted, { time, up: this.bump.value, party: this.raid, hot: this.eyed, deep, map: map && !this.raid ? map : null });
    drawLever(s, ...pivot, this.pull + this.tipped * 0.09, { deep, hot: this.lure });
    drawSign(s, sx, sy, sw, t('bandit.sign', { bet: brief(this.seat.bet) }), this.signs, { deep, time, map, lit: new Set(shining.map(({ symbol, count }) => (count === 2 ? ROWS.length : ROWS.findIndex(([id]) => id === symbol)))) });
  }

  /** Złota nitka za trafionymi znakami: widać ją tylko tam, gdzie bęben jest pusty. */
  drawLine(s, rows) {
    const { at: { reels, cell } } = this, dots = rows.map((row, i) => [reels[i][0] + Math.floor(reels[i][2] / 2), reels[i][1] + row * cell + Math.floor(cell / 2)]);
    const ends = [[reels[0][0], dots[0][1] + (dots[0][1] - dots[1][1]) / 2], ...dots, ...(rows.length === 3 ? [[reels[2][0] + reels[2][2] - 1, dots[2][1] + (dots[2][1] - dots[1][1]) / 2]] : [])];
    for (let i = 1; i < ends.length; i++) {
      const [[x0, y0], [x1, y1]] = [ends[i - 1], ends[i]];
      for (let x = Math.round(x0); x <= x1; x++) {
        const y = Math.round(y0 + ((y1 - y0) * (x - x0)) / Math.max(1, x1 - x0));
        for (const [dy, ink] of [[-1, 'r2'], [0, 'r4'], [1, 'r3'], [2, 'r2']]) if (BARE.has(s.get(x, y + dy))) s.set(x, y + dy, ink);
      }
    }
  }

  drawPlate(s, [x, y, w, h]) {
    const { plate, seat: { last }, game: { time } } = this, lively = ['win', 'pool'].includes(plate) && time % 0.7 < 0.42;
    const text = plate === 'win' ? `x${last.times} = ${brief(last.pay)}` : plate ? t(`bandit.${plate}`) : t('bandit.idle');
    if (plate === 'rolling') { for (let i = 0; i < 5; i++) s.rect(x + w / 2 - 16 + i * 7, y + h / 2 - 1, 3, 3, Math.floor(time * 9) % 5 === i ? 'g5' : 'g1'); return; }
    small7.center(s, text, x + w / 2, y + Math.floor((h - 7) / 2), lively ? 'g5' : plate === 'win' || plate === 'pool' ? 'g4' : plate === 'back' ? 'e5' : plate ? 'n5' : 'g3');
  }

  drawPanel(s, ui) {
    const off = this.phase !== 'bet', state = ui.button('arm', this.at.arm, t('ui.armLabel'), () => this.deal(), { off });
    this.lure = state.hot || state.down;
    const [px, py] = this.at.pool, sign = ui.button('pool', [px, py, POOL_W, POOL_H], t('bandit.poolLabel', { sum: money(this.potted) }), () => this.study(), { off });
    this.eyed = sign.hot || sign.down;
    this.drawBets(s, ui, off);
  }
}

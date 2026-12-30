/*
 * Koło fortuny: po prawej pół wielkiego koła, po lewej pola na żetony. Wynik jest znany w chwili kliknięcia i zapisany w portfelu,
 * a koło staje dokładnie na nim. Trafiona przygoda rozgrywa się na gobelinie, który rozwija się nad stołem.
 */
import { Napper } from '../../actors/cat.js';
import { dealerOf } from '../../art/dealer.js';
import { royal10, small7 } from '../../art/font.js';
import { GLOVE_W, STEP, TRUMPET, digits, drawField, drawFortune, drawGlove, drawLatest, drawSeal, isNumber, ribbon } from '../../art/tables/fortune.js';
import { GROUND, HEM, caption, dragon, drawBarrier, drawCoffer, drawFallen, drawRider, drawSack, drawThief, ladder, tapestry, unroll } from '../../art/tables/trials.js';
import { audio } from '../../core/audio.js';
import { ease } from '../../core/anim.js';
import { cameo, tip, verdict, whisper } from '../../game/fortune/coach.js';
import { FIELDS, HOARD, JOUST, NUMBERS, PAYS, SPILL, TRIALS, VAULT, WHEEL, back, calm, outlook } from '../../game/fortune/wheel.js';
import { brief, money, percent, signed } from '../../game/talk.js';
import { C } from '../../gfx/palette.js';
import { find, t } from '../../i18n/index.js';
import { wideLayout } from '../layout.js';
import { FortuneSheet } from '../sheets/fortune.js';
import { SpotTable } from './spots.js';

const TURN = Math.PI * 2;
/** Ile sekund kręci się koło i ile robi obrotów. */
const ROLL = 5.4, LAPS = 3;
/** Najwyższa wypłata przygody, do jednego. */
const TOP = { joust: JOUST.at(-1), vault: Math.max(...VAULT), dragon: HOARD.at(-1) };
const mod = (n, by) => ((n % by) + by) % by;

export class Fortune extends SpotTable {
  constructor(game, options) {
    super(game, { crest: 'clover', face: dealerOf('hennin'), ...options });
    this.cat = new Napper();
    this.turn = 0.01;
    this.speed = 0;
  }

  get name() { return 'fortune'; }

  clean() { super.clean(); this.rest(); }

  /** Koło stoi, a na stole nie ma śladu po poprzednim rzucie. */
  rest() { Object.assign(this, { speed: 0, flick: 0, landed: -1, call: null, horn: 0, seal: 0, act: null, veil: 0 }); }

  settleDown() { super.settleDown(); this.rest(); }

  layout(screen) {
    const at = wideLayout(screen), { w, safe } = screen, { left, panelY } = at, top = at.arcY + 13, room = panelY - 4 - top;
    const r = Math.min(112, Math.round(room * 0.68)), wx = w + 6 - safe.right, wy = panelY - Math.round(r * 0.72), right = wx - r - GLOVE_W - 2, wide = right - left;
    // od góry: jedna linijka opisu, liczby, przygody i ostatnie pola
    const spare = room - 10 - 14 - 12, high = Math.min(56, Math.floor(spare * 0.48)), low = Math.min(60, spare - high), y = top + 10 + Math.round((spare - high - low) / 2), x0 = left - 2, all = wide + 4;
    const line = (ids, y0, h, gap) => ids.map((id, i) => { const step = (all + gap) / ids.length; return [id, [Math.round(x0 + i * step), y0, Math.round(step - gap), h]]; });
    const stage = [left - 6, at.arcY + 8, w - safe.right - left + 1];
    return {
      ...at, wheel: [wx, wy, r], fields: Object.fromEntries([...line(NUMBERS, y, high, 3), ...line(TRIALS, y + high + 4, low, 3)]), info: [x0 + 1, y - 10, all], latest: [x0 + 1, y + high + low + 8, all],
      stage: [...stage, panelY - 13 - stage[1]], mid: Math.round((left + right) / 2),
      candles: [[Math.round(w * 0.25), at.arcY - 4], [Math.round(w * 0.6), at.arcY - 3]],
    };
  }

  centre(spot) { const [x, y, w, h] = this.at.fields[spot]; return isNumber(spot) ? [Math.round(x + w / 2), y + h - 11] : [x + w - 14, y + 13]; }

  under(x, y) { return FIELDS.find((id) => { const [fx, fy, w, h] = this.at.fields[id]; return x >= fx - 1 && x < fx + w + 2 && y >= fy - 2 && y < fy + h + 2; }) ?? null; }

  chance() { return tip(this.seat.bets); }

  reading() { return new FortuneSheet(this); }

  get go() { return ['ui.wheel', 'ui.wheelLabel']; }

  /** Trwa przygoda i trzeba coś wybrać. */
  get choosing() { return TRIALS.includes(this.phase); }

  get deciding() { return super.deciding || this.choosing; }

  advise() { if (this.choosing) this.suggest(whisper(this.seat.trial)); else super.advise(); }

  /** Nazwa pola: liczba albo przygoda. */
  title(field) { return isNumber(field) ? digits(field) : t(`fortune.names.${field}`); }

  /* ---------- rzut ---------- */

  /** Obrót, przy którym rękawica wskazuje pole stop. off: jak daleko od jego środka, w częściach pola. */
  stand(stop, off = 0) { return mod(-(stop + off) * STEP, TURN); }

  async play(last) {
    const { stop, call, field } = last, { clock } = this;
    this.landed = -1;
    this.whisper = t('roulette.closed');
    // herold: trąbka, wstążka i pieczęć na polu
    this.call = call;
    this.voice = t('fortune.call', { field: this.title(call.field), n: call.times });
    audio.play('herald');
    await clock.run(300, (u) => { this.horn = u; }, ease.out);
    await clock.wait(220);
    this.whisper = '';
    clock.run(240, (u) => { this.seal = u; }, ease.linear).then(() => audio.play('stamp'));
    const [sx, sy, sw] = this.at.fields[call.field];
    this.fx.sparks(sx + sw - 16, sy - 4, 16, 14, 8);
    await clock.wait(700);
    clock.run(300, (u) => { this.horn = 1 - u; }, ease.inOut);
    await this.whirl(stop);
    this.voice = t('fortune.fell', { field: this.title(field) });
    if (last.trial) { await this.unfold(field); this.proceed(); } else await this.settle(last);
  }

  /** Fortuna ciągnie za obręcz, a gwoździe trącają palec coraz rzadziej, aż któryś go nie przeskoczy. */
  async whirl(stop) {
    const { house, clock } = this, off = (Math.random() - 0.5) * 0.66, from = this.turn, way = mod(this.stand(stop, off) - from, TURN) + LAPS * TURN;
    let pins = Math.floor(from / STEP + 0.5), past = from, rung = -1;
    house.look(1, 1);
    house.lean(3);
    audio.play('heave');
    await clock.run(ROLL * 1000, (u) => {
      const now = from + way * (1 - (1 - u) ** 3.1), pin = Math.floor(now / STEP + 0.5);
      this.speed = Math.abs(now - past) * 60;
      past = this.turn = now;
      // palec odgina się przed gwoździem i odskakuje
      const near = mod(now / STEP + 0.5, 1);
      this.flick = this.speed > 1.4 ? (pin % 2 ? 0.8 : 0.3) : near > 0.55 ? (near - 0.55) / 0.45 : 0;
      if (pin !== pins && u - rung > 0.009) { rung = u; audio.play('peg', Math.min(1, this.speed / 3)); }
      pins = pin;
    }, ease.linear);
    this.turn = mod(this.turn, TURN);
    Object.assign(this, { speed: 0, flick: 0, landed: stop });
    house.lean(0);
    house.look(0, 1);
    audio.play('land');
    await clock.wait(420);
  }

  /* ---------- przygody ---------- */

  async unfold(kind) {
    const { clock } = this;
    this.act = { kind };
    this.reset();
    audio.play('blackjack');
    this.show(kind, { top: 3, hold: 0.9 });
    await clock.wait(1150);
    audio.play('curtain');
    await clock.run(620, (u) => { this.veil = u; }, ease.inOut);
  }

  /** Stan sceny na gobelinie, zanim gracz coś wybierze. */
  reset() {
    const { kind } = this.act, trial = this.seat.trial;
    Object.assign(this.act, { joust: { side: null, go: 0, hits: 0, pass: 0, down: null, gait: false }, vault: { open: [0, 0, 0, 0, 0], pick: null, prizes: null }, dragon: { step: trial?.step ?? 0, reach: 0, full: false, wake: 0, shown: 0 } }[kind]);
  }

  /** Przerwana przygoda czeka tam, gdzie została. */
  resume() {
    const { bets, stop, call, trial } = this.seat.round;
    Object.assign(this, { laid: { ...bets }, call, seal: 1, turn: this.stand(stop), landed: stop, act: { kind: trial.kind }, veil: 1 });
    this.reset();
    this.open('busy');
  }

  proceed() {
    const { kind } = this.seat.trial;
    this.open(kind);
    if (this.hints) this.advise();
    this.whisper = this.question;
    this.voice = t(`fortune.${kind}.ask`);
  }

  async choose(choice) {
    const { seat, act, game } = this;
    if (!this.choosing || game.time < this.guard) return;
    const { kind } = act, over = seat.choose(choice);
    this.open('busy');
    this.quiet();
    if (this.hints) this.joker.hush();
    await this[kind](choice, over);
    if (!over) { this.proceed(); return; }
    await this.clock.wait(500);
    await this.settle(over);
  }

  /** Trzy starcia: rycerze ruszają, spotykają się w połowie i wyjeżdżają po drugiej stronie. */
  async joust(side, { trial }) {
    const { act, clock, at: { stage: [x, y, w, h] } } = this;
    act.side = side;
    act.gait = true;
    for (const [i, hit] of trial.hits.entries()) {
      Object.assign(act, { pass: i, met: false, hit });
      audio.play('gallop', 1.1);
      await clock.run(i ? 900 : 760, (u) => { act.go = u * 0.5; }, (u) => u ** 1.25);
      act.met = true;
      if (hit) act.hits++;
      audio.play(hit ? 'splinter' : 'parry');
      this.game.shake(hit ? 4 : 2, 0.22);
      this.game.buzz(hit ? 40 : 15);
      this.fx.sparks(x + w / 2 - 14, y + h - GROUND - HEM - 40, 28, 24, hit ? 16 : 6, 0.25);
      if (i === 2 && act.hits === 3) act.down = 1 - side;
      if (i === 2 && !act.hits) act.down = side;
      if (act.down !== null) { audio.play('slam'); this.fx.puff(x + w / 2 - 10, y + h - GROUND, 22); }
      await clock.run(i === 2 && act.down === null ? 760 : 700, (u) => { act.go = 0.5 + u * 0.5; }, ease.linear);
    }
    act.over = true;
  }

  /** Wybrana skrzynia otwiera się powoli, a potem reszta, żeby było wiadomo, co przeszło obok. */
  async vault(pick, { trial }) {
    const { act, clock } = this;
    Object.assign(act, { pick, prizes: trial.chests });
    audio.play('creak');
    await clock.run(900, (u) => { act.open[pick] = u; }, ease.inOut);
    const [cx, base] = this.coffer(pick), best = trial.chests[pick] >= 25;
    this.fx.sparks(cx - 18, base - 38, 36, 24, best ? 22 : 9);
    if (best) audio.play('blackjack'); else audio.play('coin', 3);
    await clock.wait(650);
    audio.play('halt', 1);
    await clock.run(260, (u) => { act.open = act.open.map((open, i) => (i === pick ? 1 : u)); });
    await clock.wait(500);
  }

  /** Ręka sięga po złoto, a smok albo śpi dalej, albo otwiera oczy. */
  async dragon(choice, over) {
    const { act, clock, seat } = this;
    if (choice === 'leave') { audio.play('slide'); await clock.run(420, (u) => { act.away = u; }, ease.inOut); act.over = true; return; }
    act.full = false;
    await clock.run(620, (u) => { act.reach = u; }, ease.out);
    audio.play('coin', act.step);
    act.full = true;
    act.wake = 1; // uchyla oko i przez chwilę nikt nie oddycha
    audio.play('tension');
    await clock.wait(760 + act.step * 130);
    if (over?.trial.woke) {
      act.wake = 2;
      act.full = false;
      audio.play('roar');
      this.game.shake(8, 0.7);
      this.game.buzz([90, 40, 120]);
      this.show('woke', { top: 3, hold: 0.8 });
      await clock.run(200, (u) => { act.reach = 1 - u; });
      await clock.run(700, (u) => { act.fire = u; }, ease.linear);
      act.fire = 0;
      act.spilled = act.over = true;
      return;
    }
    act.wake = 0;
    await clock.run(420, (u) => { act.reach = 1 - u; }, ease.inOut);
    act.step = over ? HOARD.length - 1 : seat.trial.step;
    act.full = false;
    audio.play('count', act.step);
    const [x, y, , h] = this.at.stage;
    this.fx.sparks(x + 16, y + h - 46, 36, 30, 6 + act.step * 3);
    act.over = Boolean(over);
  }

  /* ---------- rozliczenie ---------- */

  async settle(last) {
    const { field, boost, prize, won, pay, net, trial } = last, { clock, seat, act } = this, hit = won.length > 0, big = net >= this.feast || prize * boost >= 25;
    if (hit) {
      const [x, y] = this.centre(field), [fx, fy, fw, fh] = this.at.fields[field];
      if (act && !act.spilled) { audio.play('win', 2); this.label(t(boost > 1 ? 'fortune.boosted' : 'fortune.prize', { n: prize, times: boost }), this.at.stage[0] + this.at.stage[2] / 2, this.at.stage[1] + 58); await clock.wait(700); }
      if (act) await this.furl();
      this.fx.sparks(fx, fy, fw, fh, boost > 1 ? 22 : 12);
      if (trial?.kind === 'joust' && prize === JOUST.at(-1)) this.show('champion', { top: 3 });
      else if (boost > 1) this.show('herald', { top: 2 });
      if (boost > 1 || (trial && prize >= 25)) audio.play('blackjack'); else if (net > 0) audio.play('win', seat.session.streak); else audio.play('push');
      if (net > 0) this.party(big);
      this.label(signed(net, money), Math.max(40, x), y - 20);
      await clock.wait(boost > 1 || trial ? 700 : 220);
    } else if (act) await this.furl();
    if (net < 0 && !hit) { audio.play('lose'); this.gloomy(-net >= this.feast); }
    await this.collect({ bets: last.bets, won, pay, net }, big && net > 0);
    this.seal = 0;
    this.call = null;
    this.reward();
    this.conclude();
  }

  async furl() {
    audio.play('curtain');
    await this.clock.run(420, (u) => { this.veil = 1 - u; }, ease.inOut);
    this.act = null;
  }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  /* ---------- klatka ---------- */

  /** Numer pola pod rękawicą. */
  get pointed() { return mod(Math.round(-this.turn / STEP), WHEEL.length); }

  drawPrint(s) {
    const { at, phase, landed, seat, speed, laid, game: { time } } = this, [x, y, r] = at.wheel, over = phase === 'bet' && this.ready ? this.over : null, line = this.cloth?.[C.e5] ?? 'e5';
    drawFortune(s, x, y, r, this.turn, { blur: speed > 2.6, lit: landed, hot: over ?? '', time, map: this.wood, floor: at.panelY - 2 });
    drawGlove(s, x - r + 5, y, this.flick);
    const lit = landed < 0 ? null : WHEEL[landed];
    for (const id of FIELDS) {
      const state = lit && phase !== 'bet' ? (lit === id ? 'won' : 'lost') : over === id ? 'hot' : '';
      drawField(s, at.fields[id], id, this.title(id), isNumber(id) ? `${PAYS[id]}:1` : `${TOP[id]}:1`, { state, time, line, chip: Boolean(laid[id]) });
    }
    // koło pokazało, a tablica jeszcze nie zdradza
    const known = seat.board, [ex, ey, ew] = at.latest;
    if (known.length) drawLatest(s, [ex, ey, ew], phase === 'busy' && landed < 0 ? known.slice(0, -1) : known, t('fortune.board'), line);
    this.drawInfo(s, over);
  }

  /** Nad polami: co jest pod myszą, a gdy nic, to co dają żetony, które leżą. */
  drawInfo(s, over) {
    const { at: { info: [x, y, w] }, seat, phase, hints } = this;
    if (phase !== 'bet') return;
    let text = t('fortune.bets'), extra = '', ink = this.cloth?.[C.e5] ?? 'e5';
    if (over) [text, extra, ink] = [t('fortune.share', { n: WHEEL.filter((id) => id === over).length }), t('fortune.back', { percent: percent(back(over)) }), 'i3'];
    else if (seat.total && hints) [text, extra, ink] = [t('fortune.share', { n: WHEEL.filter((id) => seat.bets[id]).length }), `${percent(outlook(seat.bets).share)}%`, 'i3'];
    small7.draw(s, text, x, y, ink);
    if (extra) small7.draw(s, extra, x + w - small7.measure(extra) - 2, y, 'g4');
  }

  /** Trąbka herolda wsuwa się nad pola, a za nią wstążka z zapowiedzią. */
  drawHerald(s) {
    const { horn, call, at: { fields, stage: [x], mid } } = this;
    if (!horn || !call) return;
    const art = ribbon(t('fortune.herald', { field: this.title(call.field), n: call.times })), y = fields.n1[1] - 14, all = TRUMPET.w + 2 + art.w, from = Math.round(mid - all / 2), slide = Math.round((1 - horn) * -40), clip = [x - 30, 0, s.w, s.h];
    s.shadow(TRUMPET, from + slide + 2, y + 5).blit(TRUMPET, from + slide, y + 2 - Math.round(Math.abs(Math.sin(this.game.time * 14)) * horn));
    const shown = Math.round(art.w * Math.max(0, horn * 1.5 - 0.5)), rx = from + TRUMPET.w + 2;
    if (shown > 8) s.shadow(art, rx + 2, y + 3, { clip: [rx, 0, shown, s.h] }).blit(art, rx, y, { clip: [rx, clip[1], shown, clip[3]] });
  }

  drawCards(s) {
    const { call, seal, at: { fields } } = this;
    super.drawCards(s);
    this.drawLaid(s);
    if (call && seal) { const [x, y, w] = fields[call.field]; drawSeal(s, x + w - 4, y, call.times, seal); }
    this.drawHerald(s);
    this.drawStage(s);
  }

  /* ---------- gobelin ---------- */

  /** Środek i podstawa skrzyni numer i. */
  coffer(i) { const { at: { stage: [x, y, w, h] } } = this, gap = (w - HEM * 2) / 5; return [Math.round(x + HEM + gap * (i + 0.5)), y + h - HEM - 17]; }

  drawStage(s) {
    const { act, veil, at: { stage: [x, y, w, h] } } = this;
    if (!act || !veil) return;
    const art = tapestry(act.kind, w, h);
    if (veil < 1) { unroll(s, x, y, art, veil); return; }
    unroll(s, x, y, art, 1);
    // to, co się rusza, nie wychodzi poza ramkę
    const inner = [x + HEM, y + HEM, w - HEM * 2, h - HEM * 2], live = s.copy();
    this[{ joust: 'drawJoust', vault: 'drawVault', dragon: 'drawDragon' }[act.kind]](live, x, y, w, h);
    s.blit(live.crop(...inner), inner[0], inner[1]);
  }

  drawJoust(s, x, y, w, h) {
    const { act, game: { time } } = this, { side, go, hits, met, hit, pass, down, gait, over } = act, ground = y + h - HEM - 7, ends = [x + 46, x + w - 46], out = 44;
    caption(s, x + HEM, y + HEM, w - HEM * 2, side === null ? t('fortune.joust.ask') : t('fortune.joust.hits', { n: hits }));
    ladder(s, x + w / 2, y + HEM + 18, JOUST, hits, { time, done: Boolean(over) });
    const rider = (me) => {
      const ramp = me ? 'b' : 'r', right = !me, start = pass || !gait ? (right ? x - out : x + w + out) : ends[me], goal = right ? x + w + out : x - out, mine = side === me;
      const px = side === null ? ends[me] : start + (goal - start) * go, wins = met && hit === mine, floor = ground - (me ? 8 : 0);
      const thrown = met && down === me, broken = met && wins;
      drawRider(s, px, floor, ramp, { right, gait: gait && !over ? 1 + (Math.floor(time * 9 + me) % 2) : 0, rider: !thrown, sway: met && !wins ? 3 : 0, lance: !gait ? 'up' : broken ? 'broken' : 'down', hop: gait ? Math.abs(Math.sin(time * 14 + me)) * 2 : 0 });
      if (thrown) { const u = Math.min(1, (go - 0.5) * 3.2); drawFallen(s, x + w / 2 + (right ? -1 : 1) * 24 * u, floor - Math.sin(u * Math.PI) * 22, ramp, u < 1 ? (right ? -1 : 1) * u * 90 : (right ? -90 : 90)); }
    };
    rider(1);
    drawBarrier(s, x + HEM, ground - 13, w - HEM * 2);
    rider(0);
    if (side === null) ['r3', 'b3'].forEach((ink, me) => { if (this.lure === me) this.mark(s, ends[me], ground - 74 - me * 8, ink); });
    else if (!over && go < 0.45 && !pass) this.mark(s, ends[side] + (side ? -1 : 1) * go * w * 0.9, ground - 74 - side * 8, side ? 'b4' : 'r4');
  }

  /** Strzałka nad tym, na kogo się stawia. */
  mark(s, x, y, ink) { const top = Math.round(y + Math.sin(this.game.time * 8) * 1.5); for (let i = 0; i < 5; i++) s.rect(x - 5 + i, top + i, 11 - i * 2, 2, 'n0'); for (let i = 0; i < 4; i++) s.rect(x - 4 + i, top + i, 9 - i * 2, 1, ink); }

  drawVault(s, x, y, w) {
    const { act: { open, pick, prizes }, game: { time } } = this;
    caption(s, x + HEM, y + HEM, w - HEM * 2, prizes ? t('fortune.prize', { n: prizes[pick] }) : t('fortune.vault.ask'));
    for (let i = 0; i < 5; i++) {
      const [cx, base] = this.coffer(i), mine = pick === i, hop = pick === null && this.lure === i ? Math.round(Math.abs(Math.sin(time * 7)) * 3) : 0;
      drawCoffer(s, cx, base - hop, { open: open[i], prize: prizes?.[i] ?? 0, hot: mine || this.lure === i, dim: pick !== null && !mine });
      if (prizes && open[i] >= 1) (mine ? royal10 : small7).center(s, `${prizes[i]}:1`, cx + 1, base - (mine ? 55 : 51), mine ? (time % 0.4 < 0.2 ? 'g5' : 'g4') : 'n5');
      else if (pick === null) small7.center(s, String(i + 1), cx + 1, base - 42 - hop, this.lure === i ? 'g5' : 'n5');
    }
  }

  drawDragon(s, x, y, w, h) {
    const { act, game: { time } } = this, { step, reach, full, wake, fire = 0, away = 0, spilled, over } = act, base = y + h - HEM, breath = wake ? 0 : Math.floor(time * 0.9) % 2, dx = x + w - HEM - 160 - Math.max(0, Math.round((w - 260) * 0.35)), dy = base - 78;
    caption(s, x + HEM, y + HEM, w - HEM * 2, spilled ? t('fortune.dragon.woke', { n: SPILL }) : over ? t('fortune.dragon.bag', { n: HOARD[step] }) : t('fortune.dragon.ask'));
    ladder(s, x + w / 2, y + HEM + 16, HOARD, spilled ? -1 : step, { time, done: Boolean(over) });
    s.blit(dragon(breath, wake), dx, dy);
    if (!wake) for (let i = 0; i < 3; i++) { const u = (time * 0.4 + i / 3) % 1; small7.draw(s, 'z', Math.round(dx + 4 - u * 9), Math.round(dy + 40 - u * 22), u > 0.7 ? 'n4' : 'i2'); }
    if (fire) this.drawFlame(s, dx + 2, dy + 44, fire);
    const sx = x + HEM + 26 - Math.round(away * 70);
    drawSack(s, sx, base - 5, spilled ? 0 : step);
    if (reach) drawThief(s, dx - 10, base + 2 - reach * 40, full);
  }

  /** Smok zieje: język ognia w lewo. */
  drawFlame(s, x, y, u) {
    const long = Math.sin(Math.min(1, u * 1.3) * Math.PI) * 58, { time } = this.game;
    for (let i = 0; i < long; i++) {
      const wide = 1.5 + i * 0.17 + Math.sin(i * 0.7 - time * 40) * 1.6;
      for (const [ink, k] of [['r3', 1], ['r4', 0.78], ['g3', 0.52], ['g5', 0.24]]) if (i < long * (0.55 + k * 0.45)) s.rect(Math.round(x - i), Math.round(y - wide * k), 1, Math.max(1, Math.round(wide * k * 2)), ink);
    }
  }

  /* ---------- panel ---------- */

  drawPanel(s, ui) {
    this.lure = null;
    if (this.choosing) { this[{ joust: 'askJoust', vault: 'askVault', dragon: 'askDragon' }[this.phase]](s, ui); return; }
    if (this.phase === 'bet') {
      for (const id of FIELDS) {
        const sum = this.seat.bets[id], spot = t(`fortune.spots.${isNumber(id) ? 'number' : id}`, { n: digits(id) });
        ui.button(id, this.at.fields[id], sum ? t('ui.spot', { spot, sum: money(sum) }) : t('ui.empty', { spot }), () => this.put(id));
      }
    }
    super.drawPanel(s, ui);
  }

  /** Dwa ruchy w przygodzie mają dłuższe nazwy niż przy kartach. */
  slots(count) { return count === 2 ? [-1, 1].map((side) => [this.at.cx + (side < 0 ? -127 : 1), this.at.panelY + 12, 126, this.at.row]) : super.slots(count); }

  askJoust(s, ui) {
    const [red, blue] = this.slots(2), sides = find('fortune.joust.sides');
    [red, blue].forEach((box, i) => this.drawMove(s, ui, box, { id: `side-${i}`, ramp: 'rb'[i], key: String(i + 1), label: sides[i][0], sub: sides[i][1], act: () => this.choose(i) }));
    const { stage: [x, y, w, h] } = this.at;
    [0, 1].forEach((i) => { const state = ui.button(`knight-${i}`, [i ? x + w - 82 : x + 12, y + h - 84, 70, 74], sides[i][0], () => this.choose(i)); if (state.hot) this.lure = i; });
  }

  askVault(s, ui) {
    royal10.center(s, t('fortune.vault.ask'), this.at.cx, this.at.panelY + 24, 'g4');
    const names = find('fortune.vault.chest');
    for (let i = 0; i < 5; i++) {
      const [cx, base] = this.coffer(i), state = ui.button(`chest-${i}`, [cx - 22, base - 52, 45, 58], `${names[0].replace('{n}', i + 1)}, ${names[1]}`, () => this.choose(i), { keys: [String(i + 1)] });
      if (state.hot || state.down) this.lure = i;
    }
  }

  askDragon(s, ui) {
    const { seat: { trial: { step }, round: { bets } } } = this, [more, leave] = this.slots(2), text = (key, n) => find(`fortune.dragon.${key}`).map((line) => line.replace('{n}', n));
    const [a, b] = [text('more', HOARD[step + 1]), text('leave', HOARD[step])];
    this.drawMove(s, ui, more, { id: 'more', ramp: 'r', key: 'd', label: a[0], sub: a[1], percent: percent(calm(step)), act: () => this.choose('more') });
    this.drawMove(s, ui, leave, { id: 'leave', ramp: 'e', key: 's', label: b[0], sub: `${b[1]}, ${brief(bets.dragon * HOARD[step])}`, act: () => this.choose('leave') });
  }
}

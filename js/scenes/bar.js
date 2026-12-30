/*
 * Bar: barman poleruje kufel i zna plotki, na tablicy wiszą zlecenia na dziś, a w panelu stoją napoje z karty.
 * Co który robi, wie game/bar, a przy stole pilnuje tego game/seat.js.
 */
import { Murmur } from '../actors/murmur.js';
import { change } from '../art/chips.js';
import { royal10, small7 } from '../art/font.js';
import { drawBarman } from '../art/hall/bar.js';
import { drawFlame } from '../art/props.js';
import { illuminate, panel } from '../art/room.js';
import { GARLAND } from '../art/seasons.js';
import { feast } from '../art/look.js';
import { CHECK, GLASS_H, LANTERN, WICK, glass, serving, slate, tavern } from '../art/tavern.js';
import { pennant } from '../art/pennants.js';
import { button } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { COVER, DRINKS, ECHO, HONEY, MENU } from '../game/bar/drinks.js';
import { GALAS, GALA_PRIZE, THEMES, themeOf } from '../game/bar/galas.js';
import { LIST } from '../game/bar/quests.js';
import { RESERVE } from '../game/wardrobe.js';
import { brief, money } from '../game/talk.js';
import { fill, find, quip, t } from '../i18n/index.js';
import { Surface } from '../gfx/surface.js';
import { corner } from './corner.js';
import { Felt } from './felt.js';
import { tableLayout } from './layout.js';

/** Liczby do opisów na karcie. */
const SUMS = { cover: COVER, echo: ECHO, honey: HONEY };
/** Wiersz tablicy ze zleceniem: odstęp i wysokość nagłówka. */
const HEAD = 17;

/** Miejsca w barze. Czyste liczby, więc test sprawdza je dla wielu ekranów. */
export function barLayout(screen) {
  const at = tableLayout(screen), { w, h, safe } = screen, { panelY, joker, bubble } = at, tall = h - 212;
  const counter = panelY - 44 - Math.min(10, Math.round(tall * 0.13)), left = joker[0] + 54, host = Math.max(left + 56, Math.round(w * 0.44));
  const from = host + 40, room = w - safe.right - 6 - from, wide = Math.min(178, room), top = safe.top + 26 + Math.round(tall * 0.16);
  return {
    ...at, w, host, arcY: counter + 2, dealerTop: counter - 47,
    bar: { counter, shelf: joker[0] + 44, text: [left, w - safe.right - 6] },
    board: [Math.round(from + (room - wide) / 2), top, wide, Math.min(116, counter - 5 - top)],
    lantern: [host - 8, safe.top - 1], murmur: { x: bubble.x, bottom: counter - 26, width: Math.min(112, host - 26 - bubble.x - 24) },
  };
}

export class Bar extends Felt {
  constructor(game) {
    super(game);
    this.house.paint = (s, x, y, options) => drawBarman(s, x, y, { ...options, rub: (this.game.time * (this.busyHands ? 1.7 : 0.8)) % 1 });
    this.murmur = new Murmur();
    Object.assign(this, { pick: MENU[0], shown: 0, served: null, guard: 0, busyHands: false });
  }

  get guest() { return this.game.guest; }

  get bar() { return this.guest.bar; }

  get busy() { return super.busy || this.pop.moving || this.murmur.talking || Boolean(this.served); }

  layout(screen) { return barLayout(screen); }

  build(screen, at) { this.murmur.setWidth(at.murmur.width); return this.paint(screen, at); }

  get rooms() { return this.chamber; }

  paint({ w, h }, at) {
    const { bar, host, lantern: [lx, ly], joker, board: [bx, by, bw, bh], panelY } = at, raw = new Surface(w, h);
    tavern(raw, { w, h }, at);
    for (const x of [bx + 12, bx + bw - 13]) for (let y = 0; y < by; y += 3) raw.rect(x, y, 1, 2, 'g2').set(x + 1, y + 2, 'g3');
    raw.blit(LANTERN, lx, ly);
    if (feast.xmas) for (let x = bar.shelf + 2; x < w; x += GARLAND.w + 6) raw.blit(GARLAND, x, 0);
    const lights = [
      { x: lx + WICK[0], y: ly + 34, rx: w * 0.36, ry: 104, power: 0.95 }, { x: host, y: bar.counter - 8, rx: 130, ry: 62, power: 0.72 },
      { x: joker[0], y: bar.counter - 6, rx: 100, ry: 74, power: 0.62 }, { x: bx + bw / 2, y: by + bh / 2, rx: bw * 0.8, ry: bh * 0.9, power: 0.6 }, { x: (bar.text[0] + bar.text[1]) / 2, y: panelY - 16, rx: w * 0.42, ry: 44, power: 0.6 },
    ];
    const glow = (power, ambient) => panel(illuminate(raw.copy(), lights.map((light) => ({ ...light, power: light.power * power })), { ambient, clip: [0, 0, w, panelY] }), panelY, h - panelY);
    return { glow: [glow(0.94, 0.27), glow(1, 0.28), glow(1.05, 0.29)], gloom: glow(0.6, 0.2), bright: glow(1.3, 0.42) };
  }

  enter() {
    const { guest, bar, clock, joker } = this, first = !guest.store.get('bar')?.day;
    clock.clear();
    this.clean();
    joker.vanish();
    this.murmur.hush();
    bar.wake();
    bar.save();
    guest.ledger.knock();
    Object.assign(this, { pick: bar.drink?.id ?? MENU.find((id) => !bar.refuse(id) && DRINKS[id].price && guest.affords(DRINKS[id].price)) ?? 'water', shown: guest.balance, served: null, guard: 0, busyHands: false, gala: false });
    // świeże albo zrobione wydarzenie wita od progu
    if (bar.event && (!bar.gala.seen || bar.event.ready)) this.turn(true);
    this.pop.jump(0);
    audio.scene('hall');
    clock.wait(450).then(() => { joker.enter(); return clock.wait(260); }).then(() => {
      if (bar.debt) this.arrears();
      else this.tell(first ? { topic: 'bar.first', mood: 'happy', first: true } : { topic: bar.waiting ? 'bar.ready' : 'bar.hello', mood: 'wink' });
    });
  }

  exit() { this.game.go('hall'); }

  leave() { super.leave(); this.murmur.hush(); }

  /** Mówi Bolec, więc barman milknie. Na dwa dymki naraz nie ma tu miejsca. */
  tell(line) { this.murmur.hush(); this.joker.enter(); this.joker.quip(line); }

  /* ---------- barman ---------- */

  /** Kolejna plotka. */
  gossip() {
    const { guest, game } = this, pool = money(game.seat('bandit').pool.shown);
    this.joker.hush();
    this.house.feel(Math.random() < 0.3 ? 'smile' : 'sharp', 2.4);
    this.house.look(-0.6, 1);
    this.house.lean(2);
    this.clock.wait(500).then(() => this.house.lean(0));
    this.murmur.say(quip('bar.gossip', { pool }));
    guest.hear();
  }

  /* ---------- napoje ---------- */

  choose(id) {
    if (id === this.pick) { this.order(); return; }
    this.pick = id;
    audio.play('chip');
    this.tell({ topic: `bar.drinks.${id}`, mood: id === 'dragon' ? 'shock' : id === 'water' ? 'idle' : 'wink' });
  }

  async order() {
    const { pick: id, guest, bar, at, game: { time } } = this, { price } = DRINKS[id], why = bar.refuse(id);
    if (time < this.guard || this.served) return;
    if (why) { this.tell({ topic: `bar.${why}`, mood: 'idle' }); return; }
    const before = this.shown, real = guest.order(id);
    if (!real) { this.tell({ topic: 'bar.short', mood: 'sad' }); return; }
    this.guard = time + 1.2;
    const [x, y] = at.hud, chips = price ? change(price).slice(0, 6) : [], mid = (at.bar.text[0] + at.bar.text[1]) / 2;
    this.busyHands = true;
    this.joker.hush();
    this.murmur.hush();
    this.house.feel('calm', 0);
    await Promise.all(chips.map(async (chip, i) => {
      await this.clock.wait(i * 60);
      this.shown = Math.round(before - (price * (i + 1)) / chips.length);
      this.pop.speed = 50;
      await this.toss(chip, [x + 12, y + 10], [at.host, at.bar.counter - 4], 320);
    }));
    this.shown = guest.balance;
    audio.play('pour');
    this.house.lean(3);
    await this.clock.wait(620);
    this.house.lean(0);
    // szkło jedzie po blacie prosto do gracza
    const served = this.served = { id, x: at.host + 14, up: 0 };
    audio.play('slide');
    await this.clock.run(420, (u) => { served.x = at.host + 14 + (mid - at.host - 14) * u; }, (u) => 1 - (1 - u) ** 3);
    await this.clock.wait(200);
    audio.play('gulp');
    await this.clock.run(560, (u) => { served.up = Math.sin(u * Math.PI); });
    audio.play('charm');
    this.fx.sparks(mid - 14, at.bar.counter - 20, 28, 26, 18, 0.3);
    this.served = null;
    this.busyHands = false;
    this.house.feel('smile', 2);
    if (id === 'round') { this.party(true); audio.play('win', 4); }
    this.tell(id === 'moon' ? { topic: 'bar.moon', mood: 'shock', params: { drink: find(`bar.drinks.${real}`)[0] } } : { topic: id === 'water' ? 'bar.water' : id === 'round' ? 'bar.cheers' : 'bar.gulp', mood: id === 'round' ? 'shock' : 'happy' });
  }

  /** Duży przycisk w panelu. */
  offer() {
    const { pick: id, bar, guest } = this, { price, left } = DRINKS[id], why = bar.refuse(id), act = () => this.order();
    if (why) return { label: t(`bar.${why}`), ramp: 'n', act };
    if (!price) return { label: t('bar.free'), act };
    if (guest.balance < price) return { label: t('shop.short', { left: money(price - guest.balance) }), ramp: 'n', act };
    return guest.affords(price) ? { label: t(left ? 'bar.order' : 'bar.treat', { price: money(price) }), act, best: true } : { label: t('shop.keep', { n: RESERVE }), ramp: 'n', act };
  }

  /* ---------- zlecenia ---------- */

  /** Monety od barmana lecą do portfela. */
  async pay(sum) {
    const { at: { hud: [x, y], host, bar: { counter } } } = this, from = this.shown, chips = change(sum).slice(0, 7);
    await Promise.all(chips.map(async (chip, i) => {
      await this.clock.wait(i * 70);
      await this.toss(chip, [host, counter - 8], [x + 12, y + 10], 380);
      this.shown = Math.round(from + (sum * (i + 1)) / chips.length);
      this.pop.speed = 60;
      audio.play('coin', i);
    }));
    this.shown = this.guest.balance;
  }

  collect(i) {
    const quest = this.bar.quests[i], sum = this.guest.deliver(quest), [bx, by, bw] = this.at.board, all = this.bar.cleared;
    if (!sum) return;
    this.game.buzz(25);
    audio.play('stamp');
    this.fx.sparks(bx + 6, by + HEAD + i * this.pitch, bw - 12, this.pitch, 18, 0.3);
    this.house.feel('smile', 2);
    if (all) { this.party(); audio.play('ticket'); }
    this.tell({ topic: all ? 'bar.all' : 'bar.paid', mood: all ? 'shock' : 'happy', params: { total: sum } });
    this.pay(sum);
  }

  /** Druga strona tablicy: wydarzenie zamiast zleceń. */
  turn(gala = !this.gala) {
    this.gala = gala;
    if (gala && !this.bar.gala.seen) { this.bar.gala.seen = true; this.bar.save(); }
  }

  /** Nagroda za wydarzenie: monety i proporzec. */
  crown() {
    const { at: { board: [bx, by, bw, bh] } } = this, sum = this.guest.crown();
    if (!sum) return;
    this.game.buzz(25);
    audio.play('stamp');
    this.fx.sparks(bx + 6, by + HEAD, bw - 12, bh - HEAD - 6, 40, 0.4);
    this.house.feel('smile', 2);
    this.party(true);
    audio.play('win', 4);
    this.tell({ topic: 'bar.crown', mood: 'shock', params: { total: money(sum) } });
    this.pay(sum);
  }

  arrears() {
    const sum = this.guest.arrears();
    this.tell({ topic: 'bar.owed', mood: 'happy', params: { total: sum } });
    this.pay(sum);
  }

  get pitch() { return Math.floor((this.at.board[3] - HEAD - 6) / 3); }

  /* ---------- klatka ---------- */

  update(dt) {
    super.update(dt);
    this.pop.update(dt);
    this.murmur.update(dt);
    if (this.murmur.speech && this.murmur.quiet > 9) this.murmur.hush();
  }

  drawRoom(s) {
    const { at, game: { time } } = this, [lx, ly] = at.lantern;
    this.drawFloor(s, [1, 0, 1, 2, 1, 1, 2, 0][Math.floor(time * 7) % 8]);
    this.house.draw(s, at.host, at.dealerTop, at.arcY - 1);
    drawFlame(s, lx + WICK[0], ly + WICK[1], time, 2);
  }

  draw(s, ui) {
    const { at } = this;
    this.drawRoom(s);
    const talk = ui.button('gossip', [at.host - 32, at.dealerTop + 2, 64, at.bar.counter - at.dealerTop], t('bar.gossip'), () => this.gossip(), { keys: ['p'] });
    if (talk.hot && !this.murmur.speech) this.house.hold = Math.max(this.house.hold, 0.1);
    this.drawBoard(s, ui);
    this.drawMenu(s);
    this.fx.draw(s);
    if (this.served) this.drawServed(s);
    this.drawJoker(s);
    this.drawPanel(s, ui);
    this.drawWallet(s, this.shown);
    corner(s, ui, this.game, at.icons, { exit: () => this.exit() });
    this.drawAir(s);
    const { murmur: { x, bottom } } = at;
    this.murmur.draw(s, x, bottom, 'right', 22);
    ui.announce(this.spoken);
  }

  drawServed(s) {
    const { id, x, up } = this.served, art = glass(id), y = this.at.bar.counter + 5 - GLASS_H - Math.round(up * 13), tilted = up > 0.12 ? art.rotated(-up * 48) : art;
    s.blit(tilted, Math.round(x - tilted.w / 2), Math.round(y + GLASS_H / 2 - tilted.h / 2));
  }

  /** Zlecenia na dziś: treść, ile już jest, a gotowe zamieniają się w przycisk z zapłatą. */
  drawBoard(s, ui) {
    const { at: { board: [x, y, w, h] }, bar, pitch, game: { time } } = this, { event } = bar, gala = this.gala && bar.gala, rows = [0, 1, 2].map((i) => HEAD + i * pitch);
    const art = slate(w, h, gala ? find(`gala.list.${themeOf(gala.week)}`)[0] : t('bar.board'), gala ? [HEAD] : rows);
    s.shadow(art, x + 2, y + 3).blit(art, x, y);
    if (event || (bar.gala && bar.flags.length)) {
      const { hot } = ui.button('turn', [x + 4, y + 2, w - 8, HEAD - 1], t(gala ? 'gala.back' : 'gala.open'), () => this.turn(), { keys: ['n'] }), news = (gala ? bar.quests.some((quest) => bar.ready(quest)) : event && (event.ready || !bar.gala.seen)) && time % 1 < 0.5, ink = hot || news ? 'g5' : 'g3';
      for (const side of [0, 1]) for (let i = 0; i < 4; i++) s.rect(side ? x + w - 9 - i : x + 8 + i, y + 10 - i, 1, i * 2 + 1, ink);
    }
    if (gala) { this.drawGala(s, ui, gala, event); return; }
    bar.quests.forEach((quest, i) => {
      const { goal, prize, sum } = LIST[quest.id], top = y + rows[i], ready = bar.ready(quest), { paid } = quest, side = 38, room = w - 16 - side;
      const lines = small7.wrap(t(`bar.quests.${quest.id}`, { n: goal, sum }), room), first = top + Math.round((pitch - lines.length * 9) / 2) + 1, edge = x + w - 8;
      if (ready) {
        const box = [x + 5, top + 1, w - 10, pitch - 1], state = ui.button(`quest-${i}`, box, t('bar.payLabel', { sum: prize }), () => this.collect(i), { keys: i === bar.quests.findIndex((it) => bar.ready(it)) ? ['o'] : [] }), on = time % 1.4 < 0.7;
        s.panel(...box, state.hot || on ? 'g4' : 'g3', 1).panel(box[0] + 1, box[1] + 1, box[2] - 2, box[3] - 2, state.hot ? 'e2' : 'e1', 1);
      }
      lines.forEach((line, n) => small7.draw(s, line, x + 9, first + n * 9, paid ? 'n5' : ready ? 'g5' : 'i3'));
      if (paid) { s.blit(CHECK, edge - 18, top + Math.round(pitch / 2) - 3); return; }
      const count = ready ? t('bar.pay') : `${quest.have}/${goal}`, mid = top + Math.round(pitch / 2), wide = small7.measure(count);
      if (ready && wide > side + 4) small7.draw(s, `+${prize}`, edge - small7.measure(`+${prize}`), mid - 3, 'g5');
      else {
        small7.draw(s, count, edge - wide, mid - 8, ready ? 'e5' : 'i2');
        small7.draw(s, `+${prize}`, edge - small7.measure(`+${prize}`), mid + 1, ready ? 'g5' : 'g3');
      }
    });
  }

  /** Wydarzenie: zadanie, postęp, ile zostało czasu i proporce ze wszystkich poprzednich. */
  drawGala(s, ui, { week }, event) {
    const { at: { board: [x, y, w, h] }, bar, game: { time } } = this, game = themeOf(week), { goal } = GALAS[game], left = x + 9, right = x + w - 9, top = y + HEAD + 3;
    const flags = y + h - 21, step = (w - 18) / THEMES.length, prize = `+${money(GALA_PRIZE)}`;
    if (event?.ready) {
      const box = [x + 5, y + HEAD + 1, w - 10, flags - y - HEAD - 5], state = ui.button('crown', box, t('bar.payLabel', { sum: GALA_PRIZE }), () => this.crown(), { keys: ['o'] }), on = time % 1.4 < 0.7;
      s.panel(...box, state.hot || on ? 'g4' : 'g3', 1).panel(box[0] + 1, box[1] + 1, box[2] - 2, box[3] - 2, state.hot ? 'e2' : 'e1', 1);
      small7.center(s, t('gala.done'), x + w / 2, box[1] + Math.round(box[3] / 2) - 10, 'g5');
      small7.center(s, `${t('bar.pay')} ${prize}`, x + w / 2, box[1] + Math.round(box[3] / 2) + 2, 'e5');
    } else {
      small7.wrap(event ? fill(find(`gala.list.${game}`)[1], { n: goal }) : t('gala.over'), w - 18).forEach((line, i) => small7.draw(s, line, left, top + i * 9, event ? 'i3' : 'n5'));
      if (event) {
        const { have, left: days } = event, count = `${have}/${goal}`, track = w - 24 - small7.measure(count), line = flags - 23;
        s.panel(left, line, track, 7, 'n0', 1).rect(left + 1, line + 1, track - 2, 5, 'n3').rect(left + 1, line + 1, Math.round(((track - 2) * have) / goal), 5, 'g3');
        small7.draw(s, count, right - small7.measure(count), line, 'i3');
        small7.draw(s, t(days > 1 ? 'gala.days' : 'gala.last', { n: days }), left, line + 10, 'i2');
        small7.draw(s, prize, right - small7.measure(prize), line + 10, 'g4');
      }
    }
    THEMES.forEach((name, i) => s.blit(pennant(name, bar.flags.includes(name), Boolean(event) && name === game), Math.round(x + 9 + step * (i + 0.5) - 4), flags));
  }

  /** Nazwa wybranego napoju i co robi, na froncie lady. */
  drawMenu(s) {
    const { at: { bar: { counter, text: [from, to] } }, pick } = this, [name, what] = find(`bar.drinks.${pick}`), cx = Math.round((from + to) / 2), y = counter + 11;
    royal10.center(s, name, cx, y + 1, 'n0');
    royal10.center(s, name, cx, y, 'g4');
    small7.wrap(fill(what, SUMS), Math.min(236, to - from - 8)).forEach((line, i) => { small7.center(s, line, cx, y + 14 + i * 9, 'n0'); small7.center(s, line, cx, y + 13 + i * 9, 'i3'); });
  }

  drawPanel(s, ui) {
    const { at, bar, guest, pick, game: { time } } = this, { row } = at, buyW = Math.min(122, 104 + Math.max(0, at.w - 400)), step = Math.min(33, Math.floor((at.w - buyW - 20) / MENU.length)), tray = step * MENU.length, y = at.panelY + 11, h = row - 9, left = Math.round(at.cx - (tray + 8 + buyW) / 2);
    MENU.forEach((id, i) => {
      const { price } = DRINKS[id], [name] = find(`bar.drinks.${id}`), live = bar.drink?.id === id, gone = bar.gone(id), box = [left + i * step, y, step, row];
      const state = ui.button(`drink-${id}`, box, t('bar.itemLabel', { name, price }), () => this.choose(id), { keys: [String((i + 1) % 10)] });
      const text = live ? (DRINKS[id].keeps ? 'OK' : `x${bar.drink.left}`) : gone ? '-' : price ? brief(price) : step < 30 ? '0' : t('bar.gratis');
      s.blit(serving(id, step - 3, h, { price: text, on: id === pick, live, gone: gone && !live, far: !gone && price > 0 && !guest.affords(price), hot: state.hot }), box[0] + 1, y + (state.down ? 1 : id === pick ? -1 : 0));
    });
    const box = [left + tray + 8, at.panelY + 12, buyW, row], { label, ramp = 'g', act, best = false } = this.offer(), state = ui.button('order', box, label, act, { off: Boolean(this.served), keys: [' ', 'enter'] });
    s.blit(button({ w: box[2], h: box[3], ramp, label, best: best && !state.down && time % 2.6 < 0.16, ...state }), box[0], box[1]);
  }

  /** Dla czytnika ekranu. */
  get spoken() {
    const { pick, murmur, joker, bar } = this, [name, what] = find(`bar.drinks.${pick}`), list = bar.quests.map(({ id, have }) => `${t(`bar.quests.${id}`, { n: LIST[id].goal, sum: LIST[id].sum })} ${have}/${LIST[id].goal}`);
    const { event } = bar, party = event ? ` ${find(`gala.list.${event.game}`)[0]}: ${fill(find(`gala.list.${event.game}`)[1], { n: event.goal })} ${event.have}/${event.goal}.` : '';
    return [`${t('bar.title')}. ${name}: ${fill(what, SUMS)} ${t('bar.board')}: ${list.join('. ')}.${party}`, (murmur.text ?? joker.text)?.replaceAll('*', '')].filter(Boolean).join(' ');
  }

  tap(x, y) {
    const { joker, face } = this;
    if (joker.hit(...face, x, y)) this.tell(joker.prodded('bar.poke'));
  }
}

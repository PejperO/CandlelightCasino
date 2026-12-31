/*
 * Sklepik Bolca: ozdoby za monety z gry. Zamiast wystawy jest prawdziwy stół, więc każdą rzecz widać od razu na swoim miejscu.
 * Przymierzanie nic nie kosztuje, a bez zakupu wszystko wraca na swoje miejsce.
 */
import { CARD_H, backFrame } from '../art/cards.js';
import { change } from '../art/chips.js';
import { royal10, small7 } from '../art/font.js';
import { dress, look } from '../art/look.js';
import { TAB, VEIL, sample, shelfTab, veil } from '../art/shelf.js';
import { button } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { ease } from '../core/anim.js';
import { ANNEX, FINE, RESERVE, SHELVES } from '../game/wardrobe.js';
import { money } from '../game/talk.js';
import { t } from '../i18n/index.js';
import { corner } from './corner.js';
import { Felt } from './felt.js';

const FIRST = Object.keys(SHELVES)[0];
/** Półki z suknami: to, które się ogląda, leży od razu na stole. */
const LAID = [FIRST, ...ANNEX];
/** Karty na wystawie: as odkryty i król rewersem do góry. */
const SHOWN = [{ rank: 'A', suit: 'spade' }, { rank: 'K', suit: 'heart' }];
/** Tyle sekund nowe sukno rozlewa się po stole. */
const SPILL = 0.45;

export class Shop extends Felt {
  constructor(game) {
    super(game);
    Object.assign(this, { slot: FIRST, slots: [FIRST], fine: false, tried: {}, shown: 0, spill: null, guard: 0 });
  }

  get wardrobe() { return this.game.guest.wardrobe; }

  /** Wybrana rzecz: założona albo przymierzana. Wygląd dogania ją dopiero w trakcie animacji. */
  get item() { return this.tried[this.slot]; }

  get price() { return this.wardrobe.price(this.slot, this.item); }

  get own() { return this.wardrobe.has(this.slot, this.item); }

  get busy() { return super.busy || this.pop.moving || Boolean(this.spill); }

  enter() {
    const { wardrobe } = this, first = !wardrobe.seen;
    this.clock.clear();
    this.clean();
    this.candles.light();
    this.joker.vanish();
    Object.assign(this, { slot: FIRST, slots: this.game.guest.shelves, fine: false, tried: { ...wardrobe.worn }, shown: this.game.guest.balance, spill: null, guard: 0, turning: false });
    this.pop.jump(0);
    this.put(this.dealer, SHOWN, 1);
    this.dealer.shown = '';
    this.arrange(true);
    wardrobe.see();
    audio.scene('lesson');
    this.clock.wait(450).then(() => {
      this.joker.enter();
      return this.clock.wait(260);
    }).then(() => this.joker.quip({ topic: first ? 'shop.first' : 'shop.hello', mood: first ? 'happy' : 'wink' }));
  }

  exit() { this.game.go('hall'); }

  leave() { super.leave(); this.dropOff(); }

  /* ---------- przymierzalnia ---------- */

  /** Odkłada na półkę to, za co nikt nie zapłacił. */
  dropOff() { dress(this.wardrobe.worn); }

  /** Sukno na wystawie: to z otwartej półki, a przy innych rzeczach zwykłe. */
  get laid() { return look[LAID.includes(this.slot) ? this.slot : FIRST]; }

  get rooms() { return this.roomsWith(this.laid); }

  /** Zakładka z innym rodzajem ozdób. */
  open(slot) {
    if (slot === this.slot) return;
    const from = this.laid;
    audio.play('slide');
    if (!this.own) this.change(this.wardrobe.worn[this.slot]);
    this.slot = slot;
    this.fine = this.price >= FINE;
    if (this.laid !== from) this.spill = { from, age: 0 };
    this.joker.quip({ topic: `shop.shelf.${slot}`, mood: 'smug' });
  }

  /** Odsłania i zasłania górną półkę. */
  unveil() {
    this.fine = !this.fine;
    audio.play('curtain');
    if (this.fine) this.joker.quip({ topic: 'shop.fine', mood: 'wink' });
  }

  /** Przymierza rzecz. Kupiona od razu zostaje w użyciu. */
  fit(id) {
    const { slot, wardrobe, game: { guest } } = this, price = wardrobe.price(slot, id);
    if (id === this.item) {
      if (this.own) return;
      this.joker.quip(guest.affords(price) ? { topic: 'shop.nudge', mood: 'wink' } : { topic: 'shop.short', mood: 'idle' });
      return;
    }
    this.change(id);
    wardrobe.wear(slot, id);
    this.joker.quip({ topic: `shop.${slot}.${id}`, mood: { cloth: 'smug', loft: 'smug', vault: 'idle', back: 'wink', coat: 'happy', suit: 'happy' }[slot] });
  }

  /** Podmienia rzecz na oczach gracza: sukno się rozlewa, karta się obraca, kotka podskakuje, a Bolec dzwoni dzwonkami. */
  change(id) {
    const { slot, at } = this, from = look[slot];
    this.tried[slot] = id;
    if (slot === 'back') { this.turn(); return; }
    dress({ ...look, [slot]: id });
    if (LAID.includes(slot)) {
      this.spill = { from, age: 0 };
      audio.play('curtain');
    } else if (slot === 'coat') {
      const [x, y] = at.shuffler;
      this.cat.pet();
      this.fx.sparks(x + 4, y - 14, 34, 14, 14, 0.3);
    } else {
      const [x, y] = this.face;
      this.joker.poke(150);
      this.joker.render();
      this.fx.sparks(x - 30, y - 46, 60, 70, 20, 0.3);
    }
  }

  /** Karta obraca się awersem, a wraca już w nowym rewersie. Kto w tym czasie wybrał następny, zobaczy jeszcze jeden obrót. */
  async turn() {
    if (this.turning) return;
    this.turning = true;
    const [, card] = this.dealer.cards;
    while (look.back !== this.tried.back) {
      audio.play('flip');
      card.bump(120);
      await this.clock.run(150, (u) => { card.turn = u; });
      dress({ ...look, back: this.tried.back });
      audio.play('flip');
      await this.clock.run(190, (u) => { card.turn = 1 - u; });
    }
    this.turning = false;
  }

  async buy() {
    const { slot, item, price, at, game: { guest, time } } = this, before = this.shown;
    if (time < this.guard || !guest.buy(slot, item)) return;
    this.guard = time + 1;
    const [x, y] = at.hud, [jx, jy] = this.face, chips = change(price).slice(0, 7), done = !this.wardrobe.wanted(this.slots).length;
    this.joker.quip({ topic: done ? 'shop.all' : 'shop.bought', mood: done ? 'shock' : 'happy' });
    this.party();
    this.game.buzz(25);
    await Promise.all(chips.map(async (chip, i) => {
      await this.clock.wait(i * 70);
      this.shown = Math.round(before - (price * (i + 1)) / chips.length);
      this.pop.speed = 50;
      await this.toss(chip, [x + 12, y + 10], [jx + 6, jy + 20], 330);
    }));
    audio.play('award');
    this.fx.sparks(jx - 20, jy - 10, 50, 40, 12, 0.3);
  }

  /* ---------- klatka ---------- */

  update(dt) {
    super.update(dt);
    if (this.spill && (this.spill.age += dt) >= SPILL) this.spill = null;
  }

  draw(s, ui) {
    this.drawRoom(s);
    this.drawSign(s);
    this.drawCards(s);
    this.drawSums(s);
    this.drawTabs(s, ui);
    this.drawJoker(s);
    this.drawShelf(s, ui);
    this.drawWallet(s, this.shown);
    corner(s, ui, this.game, this.at.icons, { exit: () => this.exit() });
    this.drawAir(s);
    ui.announce(this.spoken);
  }

  /** Nowe sukno rozlewa się kołem od środka stołu, a na zewnątrz leży jeszcze stare. */
  drawFloor(s, flicker) {
    super.drawFloor(s, flicker);
    if (!this.spill) return;
    const { from, age } = this.spill, { at } = this, { px, w, h } = this.roomsWith(from).glow[flicker], cy = at.dealerY + CARD_H, r = ease.out(age / SPILL) * Math.hypot(at.cx, Math.max(cy, h - cy));
    for (let y = 0; y < h; y++) {
      const reach = Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)), left = Math.max(0, Math.round(at.cx - reach)), right = Math.min(w, Math.round(at.cx + reach)), row = y * w;
      s.px.set(px.subarray(row, row + left), row);
      s.px.set(px.subarray(row + right, row + w), row + right);
    }
  }

  /** Haft na suknie pod kartami: nazwa rzeczy i czy jest już kupiona. */
  drawSign(s) {
    const { at, slot, item } = this, y = at.dealerY + CARD_H + 9, name = t(`shop.items.${slot}.${item}`), note = `${t(`shop.kinds.${slot}`)}, ${t(this.own ? 'shop.used' : 'shop.tried')}`;
    royal10.center(s, name, at.cx, y + 1, 'n0');
    royal10.center(s, name, at.cx, y, 'g4');
    small7.center(s, note, at.cx, y + 15, 'n0');
    small7.center(s, note, at.cx, y + 14, 'i2');
  }

  drawTabs(s, ui) {
    const { at, slots } = this, gap = 1, all = slots.length * (TAB.w + gap) - gap, x0 = Math.round((s.w - all) / 2), now = slots.indexOf(this.slot);
    slots.forEach((slot, i) => {
      const x = x0 + i * (TAB.w + gap), open = i === now, keys = i === (now + 1) % slots.length ? ['arrowright'] : i === (now + slots.length - 1) % slots.length ? ['arrowleft'] : [];
      const state = ui.button(`tab-${slot}`, [x, at.panelY - TAB.h + 2, TAB.w, TAB.h], t(`shop.kinds.${slot}`), () => this.open(slot), { keys });
      s.blit(shelfTab(slot, { open, hot: state.hot }), x, at.panelY - TAB.h + 2 + (state.down ? 1 : 0), { clip: [0, 0, s.w, at.panelY + 1] });
    });
  }

  drawShelf(s, ui) {
    const { at, slot, item, wardrobe, game: { guest, time } } = this, { row } = at, annex = ANNEX.includes(slot), fine = this.fine || annex, ids = Object.keys(SHELVES[slot]).filter((id) => annex || SHELVES[slot][id] >= FINE === fine);
    // górna półka ma mniej rzeczy, więc ramki są szersze, a całość zajmuje tyle samo
    const room = 190, step = fine ? Math.min(62, Math.floor(room / ids.length)) : 38, tray = room + VEIL + 2, buyW = 118, y = at.panelY + 11, h = row - 9;
    const left = Math.round(at.cx - (tray + 8 + buyW) / 2), first = left + Math.round((room - step * ids.length) / 2);
    ids.forEach((id, i) => {
      const price = wardrobe.price(slot, id), own = wardrobe.has(slot, id), on = id === item, box = [first + i * step, y, step, row];
      const name = t(`shop.items.${slot}.${id}`), state = ui.button(`item-${id}`, box, own ? `${name}, ${t('shop.owned')}` : t('shop.priceLabel', { name, price }), () => this.fit(id), { keys: [String(i + 1)] });
      s.blit(sample(slot, id, step - 4, h, { price, on, own, far: !guest.affords(price), hot: state.hot, fine, frame: slot === 'back' ? backFrame(id, time) : 0 }), box[0] + 2, y + (state.down ? 1 : on ? -1 : 0));
    });
    if (!annex) {
      const curtain = ui.button('veil', [left + room, y, VEIL + 2, row], t(fine ? 'shop.plain' : 'shop.fine'), () => this.unveil(), { keys: ['arrowup', 'arrowdown'] });
      s.blit(veil(h, { open: fine, hot: curtain.hot }), left + room + 2, y + (curtain.down ? 1 : 0));
    }
    const box = [left + tray + 8, at.panelY + 12, buyW, row];
    const { label, off = false, act = () => this.buy(), ramp = 'g' } = this.offer(), state = ui.button('buy', box, label, act, { off, keys: [' ', 'enter'] });
    s.blit(button({ w: box[2], h: box[3], ramp, label, off, best: ramp === 'g' && !off && !state.down && time % 2.6 < 0.16, ...state }), box[0], box[1]);
  }

  /** Co robi duży przycisk. */
  offer() {
    const { price, own, game: { guest } } = this, { balance } = guest;
    if (own) return { label: t('ui.back'), ramp: 'n', act: () => { if (this.game.time > this.guard) this.exit(); } };
    if (balance < price) return { label: t('shop.short', { left: money(price - balance) }), off: true };
    return guest.affords(price) ? { label: t('shop.buy', { price: money(price) }) } : { label: t('shop.keep', { n: RESERVE }), off: true };
  }

  /** Dla czytnika ekranu. */
  get spoken() {
    const { slot, item, joker } = this;
    return [`${t('shop.title')}. ${t(`shop.items.${slot}.${item}`)}, ${t(this.own ? 'shop.used' : 'shop.tried')}.`, joker.text?.replaceAll('*', '')].filter(Boolean).join(' ');
  }

  /** Stuknięcie w kotkę, kartę, Bolca albo sukno otwiera ich półkę. */
  tap(x, y) {
    const what = this.touch(x, y), slot = { cat: 'coat', card: 'back', joker: 'suit' }[what];
    if (slot) this.open(slot);
    else if (!what && y > this.at.arcY && y < this.at.panelY && !LAID.includes(this.slot)) this.open(FIRST);
  }
}

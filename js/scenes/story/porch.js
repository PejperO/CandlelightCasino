/*
 * Drzwi na dwór. Bolec stoi obok i wolałby, żeby nikt z nich nie korzystał, więc za pierwszym razem wyciąga rachunek.
 * Monety znikają tylko na ekranie: w zapisie zostają, bo wszystko, co dzieje się za progiem, i tak się cofnie.
 */
import { bill } from '../../art/story/bill.js';
import { Porch } from '../../art/story/porch.js';
import { drawHood, hood, veil } from '../../art/story/veil.js';
import { COIN } from '../../art/chips.js';
import { recede } from '../../art/crypt.js';
import { drawPurse } from '../../art/purse.js';
import { audio } from '../../core/audio.js';
import { ease } from '../../core/anim.js';
import { BILL, TOTAL } from '../../game/story.js';
import { money } from '../../game/talk.js';
import { t } from '../../i18n/index.js';
import { Surface } from '../../gfx/surface.js';
import { corner } from '../corner.js';
import { Film } from './film.js';

/** Który płaszcz Bolec zdejmuje z haka. Nie ten, co trzeba. */
const TAKEN = 1;
/** Na tyle uchylone są drzwi, dopóki nikt nie wychodzi. */
const AJAR = 0.22;

export class Doorway extends Film {
  get story() { return this.game.guest.story; }

  async play() {
    const { story, game: { guest } } = this;
    Object.assign(this, { walk: 0, open: AJAR, taken: -1, hooded: 0, glare: 0, shown: guest.balance, bills: 0, paper: 0, paid: false, flying: 0, leaving: false });
    audio.scene('chamber');
    this.blow(0.3);
    this.cutTo('drawPorch');
    this.dark = 0;
    await this.wait(420);
    await this.line(story.free ? `door.again.${(story.exits - 1) % 3}` : 'door.first', story.free ? 'wink' : 'smug');
    // za pierwszym razem o wyjście pytała już tabliczka w sali, więc tu wystarczy klamka
    if (await this.choose([...(story.free ? [{ id: 'stay', label: 'door.stay', ramp: 'e' }] : []), { id: 'leave', label: story.free ? 'door.leave' : 'door.handle' }]) === 'stay') return this.stay();
    if (story.free) await this.line('door.free', 'idle');
    else if (!await this.settle()) return this.stay();
    return this.depart();
  }

  async stay() {
    this.joker.enter();
    this.joker.say(t('story.door.stays'), 'happy');
    this.said = ['door.stays', 'happy'];
    await this.wait(1500);
    this.exit();
  }

  exit() { this.game.go('hall'); }

  /** Rachunek, pozycja po pozycji. Zwraca, czy ktoś go zapłacił. */
  async settle() {
    const { guest } = this.game;
    await this.line('door.bill', 'smug');
    this.to('paper', 1, 320, ease.out);
    await this.wait(260);
    for (let i = 1; i <= BILL.length; i++) { audio.play('tick'); await this.to('bills', i, 190); await this.wait(170); if (BILL[i - 1][0] === 'bed') await this.line('door.broth', 'wink'); }
    await this.wait(200);
    audio.play('stamp');
    await this.to('bills', BILL.length + 1, 200);
    if (guest.balance < TOTAL) {
      await this.line('door.short', 'wink', { left: money(TOTAL - guest.balance) });
      await this.choose([{ id: 'back', label: 'door.back', ramp: 'e' }]);
      this.to('paper', 0, 300);
      return false;
    }
    await this.line('door.sum', 'wink');
    if (await this.choose([{ id: 'stay', label: 'door.stay', ramp: 'e' }, { id: 'pay', label: 'door.pay', ramp: 'g' }]) === 'stay') { this.to('paper', 0, 300); return false; }
    this.leaving = true;
    this.joker.hush();
    this.joker.mood = 'idle';
    let step = 0;
    this.flying = 1;
    await this.clock.run(1700, (u) => {
      const now = guest.balance - Math.round((TOTAL * u) / 250) * 250;
      if (now === this.shown) return;
      this.shown = now;
      if (step++ % 3 === 0) audio.play('coin', Math.floor(step / 6));
    }, (u) => u);
    this.flying = 0;
    this.paid = true;
    audio.play('stamp');
    this.game.shake(1, 0.12);
    this.joker.mood = 'sad';
    await this.wait(1100);
    this.to('paper', 0, 380);
    await this.wait(500);
    if (guest.sold) await this.line('door.cold', 'idle');
    await this.line('door.paid', 'sad');
    return true;
  }

  /** Płaszcz, kaptur, zimno. */
  async depart() {
    this.leaving = true;
    this.joker.hush();
    this.taken = TAKEN;
    audio.play('grab');
    await this.wait(500);
    await this.line('door.coat', this.story.free ? 'wink' : 'sad');
    this.joker.hush();
    audio.play('drag');
    await this.to('dark', 1, 320);
    this.hooded = 1;
    await this.wait(260);
    await this.to('dark', 0, 420);
    await this.line('door.bye', this.story.free ? 'happy' : 'sad');
    this.joker.leave();
    audio.play('creak');
    audio.scene('story');
    this.blow(0.8);
    this.to('open', 1, 1500, (u) => u * u * (3 - 2 * u));
    await this.wait(900);
    this.to('walk', 1, 2200, (u) => u * u);
    this.wait(700).then(() => this.to('glare', 1, 1400, (u) => u * u));
    for (let i = 0; i < 4; i++) { audio.play('tread', i); await this.wait(540); }
    this.game.cut('epilogue');
  }

  /* ---------- obraz ---------- */

  layout() {
    const { w, h, safe } = this, mid = Math.round(w / 2);
    this.bubble = { x: mid + 88, bottom: h - 62, tail: 'left', mouth: h - 74 };
    this.joker.setWidth(Math.min(140, w - safe.right - 4 - this.bubble.x - 16));
    this.aside = mid - 82;
    this.voice = this.bubble;
  }

  get front() { return this.once(`porch|${this.story.coats}`, () => new Porch(this.w, this.h, this.story.coats)); }

  drawPorch(s) {
    const { front, joker, w, h } = this;
    if (this.walk) {
      const near = this.once('near', () => new Surface(w, h)), bob = this.game.calm ? 0 : Math.round(Math.abs(Math.sin(this.walk ** 0.5 * 4 * Math.PI)) * 3);
      recede(s, front.draw(near, this.game.time, this.open, this.taken), 1 + this.walk * 2.4, front.x + 40, front.y + front.tall * 0.6 - bob);
      return;
    }
    front.draw(s, this.game.time, this.open, this.taken);
    joker.draw(s, Math.round(w / 2) + 44, h - 46, [90, 40]);
  }

  over(s) {
    const { hooded, glare, w, h } = this;
    if (hooded) drawHood(s, this.once('hood', () => hood(w, h)), { time: this.time, pace: 0 });
    if (glare) { veil(s, glare * 1.3, 'b4'); veil(s, glare * 1.15 - 0.15, 'i4'); }
  }

  after(s, ui) {
    const { front, w, h, paper, choice, joker, safe, flying, time } = this;
    if (paper) {
      const rows = BILL.map(([name, price]) => [t(`story.bill.${name}`), price]), key = `bill|${t('story.bill.title')}|${this.bills.toFixed(2)}|${this.paid}`;
      if (this.sheet?.key !== key) this.sheet = { key, art: bill(t('story.bill.title'), rows, this.bills, [t('story.bill.sum'), TOTAL], this.paid) };
      const { art } = this.sheet, x = Math.round(w / 2) - 158, y = Math.round(safe.top + 28 - (1 - paper) * 170);
      s.shadow(art, x + 3, y + 4).blit(art, x, y);
    }
    // o płaszcze można zapytać tylko wtedy, gdy Bolec czeka na odpowiedź
    if (choice && !paper) front.coats.forEach(({ x, y }, i) => {
      const last = i === front.coats.length - 1;
      ui.button(`coat-${i}`, [x + (i ? 1 : 0), y, last ? 27 : i ? 17 : 18, 58], t(i ? 'story.door.oldLabel' : 'story.door.mineLabel'), () => { this.who = joker; this.said = [i > 1 ? 'door.more' : i ? 'door.old' : 'door.mine', i ? 'wink' : 'idle']; joker.say(t(`story.${this.said[0]}`), this.said[1]); });
    });
    const px = safe.left + 4, py = safe.top + 4;
    if (!this.hooded) drawPurse(s, px, py, this.shown, { silver: Boolean(this.game.guest.tester) });
    if (flying) for (let i = 0; i < 9; i++) { const u = (time * 1.5 + i / 9) % 1; s.blit(COIN[Math.floor(time * 14 + i) % 4], px + 6 + (w / 2 + 30 - px) * u, py + 6 + (h - 60 - py) * u * u - Math.sin(u * Math.PI) * 18); }
  }

  /** Ten sam róg co w sali, z wyjściem do niej, dopóki nic nie jest przesądzone. */
  controls(s, ui) { corner(s, ui, this.game, this.icons, { exit: this.leaving ? null : () => this.exit(), typing: true }); }

  skip() { if (!this.leaving) this.exit(); }
}


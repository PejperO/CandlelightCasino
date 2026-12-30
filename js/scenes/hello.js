/*
 * Recepcja: Bolec pyta o imię, a gracz wystukuje je na naklejce. Raz, przed pierwszym wejściem do menu, i na życzenie z teczki.
 * Klawiatura jest nasza, bo ta z telefonu zasłania pół ekranu i nie pasuje do pikseli. Na komputerze działa też zwykła.
 */
import { Candles } from '../actors/candles.js';
import { JokerActor } from '../actors/joker.js';
import { royal10, small7 } from '../art/font.js';
import { Particles } from '../art/fx.js';
import { MARK, TAG, key, nametag } from '../art/nametag.js';
import { illuminate, panel, wainscot, wallpaper } from '../art/room.js';
import { button } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Clock } from '../core/anim.js';
import { greeting } from '../game/coach.js';
import { neat } from '../game/ledger.js';
import { address, language, t } from '../i18n/index.js';
import { Surface } from '../gfx/surface.js';
import { corner } from './corner.js';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], POLISH = 'ąćęłńóśźż';
/** Szersze imię nie zmieściłoby się w najwęższym dymku razem z przecinkiem. */
const WIDEST = 54;
/** Wysokość przycisków pod klawiaturą i odstęp nad nimi. */
const FOOT = 27, GAP = 5;

export class Hello {
  constructor(game) {
    this.game = game;
    this.clock = new Clock();
    this.joker = new JokerActor();
    this.candles = new Candles(2, { single: true });
    this.fx = new Particles();
  }

  get busy() { return this.clock.busy || this.joker.busy || this.candles.busy || this.fx.busy; }

  /** Ktoś przyszedł z innej sceny i tam wróci, więc Wstecz ma o krok więcej. */
  get covered() { return Boolean(this.back); }

  /** back: scena, z której ktoś przyszedł zmienić imię. */
  enter({ back = '' } = {}) {
    Object.assign(this, { back, name: this.game.seat.ledger.name || '', sealed: 0, done: false });
    audio.scene('menu');
    this.clock.clear();
    this.candles.light();
    this.joker.vanish();
    this.layout(); // w innym języku klawiatura ma inną wysokość
    this.clock.wait(450).then(() => { this.joker.enter(); return this.clock.wait(420); }).then(() => this.ask());
  }

  leave() { this.clock.clear(); this.joker.hush(); }

  ask() {
    const { back, game: { seat: { store } } } = this;
    this.joker.quip({ topic: `hello.${back ? 'change' : store.get('seen') ? 'late' : 'ask'}`, mood: 'wink' });
  }

  /** Bez imienia albo bez zmian, prosto tam, dokąd gracz szedł. Co już przybite pieczątką, to zostaje. */
  exit() {
    if (!this.back && !this.done) this.save('');
    this.go();
  }

  go() { this.game.go(this.back || 'menu'); }

  save(name) { this.game.seat.ledger.rename(name); address(name); }

  /* ---------- pisanie ---------- */

  type(letter) {
    const next = neat(this.name + letter);
    if (this.done) return;
    if (next === this.name || small7.measure(next) > WIDEST) { audio.play('push'); return; }
    this.name = next;
    audio.play('type');
  }

  erase() {
    if (this.done || !this.name) return;
    this.name = this.name.slice(0, -1);
    audio.play('type');
  }

  /** Pieczątka na naklejkę i do środka. Drugie dotknięcie nie każe na to czekać. */
  finish(name) {
    if (this.done) return;
    this.done = true;
    this.save(name);
    if (name) {
      const { at: { tag: [x, y] } } = this;
      this.sealed = 0.001;
      audio.play('stamp');
      this.game.shake(3, 0.25);
      this.game.buzz([20, 30, 40]);
      this.candles.blaze();
      this.fx.sparks(x, y, TAG.w, TAG.h, 18, 0.3);
    }
    this.joker.enter();
    this.joker.quip(name ? greeting(name) : { topic: 'hello.skip', mood: 'smug' });
    this.clock.clear();
    this.clock.wait(name ? 2100 : 1500).then(() => this.go());
  }

  rush() { if (this.done && this.joker.since > 0.5) this.go(); }

  /* ---------- układ ---------- */

  resize(screen) { this.screen = screen; this.layout(); }

  layout() {
    if (!this.screen) return;
    const { w, h, portrait, safe } = this.screen, rows = language() === 'pl' ? [...ROWS, POLISH] : ROWS, usable = h - safe.top - safe.bottom, floor = Math.round(safe.bottom * 0.6);
    const keys = (x0, y0, pitch, tall) => rows.flatMap((letters, row) => {
      const more = row === 2, left = x0 + Math.round((pitch * (10 - letters.length - (more ? 1.5 : 0))) / 2);
      return [...[...letters].map((letter, i) => [letter, [left + i * pitch, y0 + row * tall, pitch, tall]]), ...(more ? [['', [left + letters.length * pitch, y0 + row * tall, Math.round(pitch * 1.5), tall]]] : [])];
    });
    const back = new Surface(w, h), at = this.at = { icons: [w - 4 - safe.right, safe.top + 4], title: [safe.left + 6, safe.top + 8] }, lights = [];
    if (portrait) {
      const pitch = Math.floor(Math.min(w - 4, 262) / 10), tall = usable < 300 ? 21 : usable < 350 ? 23 : 26, x0 = Math.round((w - pitch * 10) / 2);
      this.panelY = h - floor - 4 - FOOT - GAP - rows.length * tall - 14;
      at.keys = keys(x0, this.panelY + 14, pitch, tall);
      at.foot = [x0 + 1, h - floor - 4 - FOOT, pitch * 10 - 2];
      at.joker = [25, this.panelY - 27];
      at.from = [-76, 14];
      at.floor = this.panelY;
      at.bubble = { x: 78, bottom: this.panelY - 4, width: Math.min(120, w - 102), tail: 'left' };
      // między ikonami a czapką Bolca
      at.tag = [Math.round((w - TAG.w) / 2), Math.round((safe.top + 26 + this.panelY - 70 - TAG.h) / 2)];
      wallpaper(back, 0, 0, w, h);
      wainscot(back, 0, this.panelY - 40, w, 60);
      // świece na złotych wspornikach po bokach naklejki
      at.candles = [at.tag[0] - 16, at.tag[0] + TAG.w + 6].map((x) => [x, at.tag[1] + 21]);
      for (const [x, y] of at.candles) back.rect(x + 2, y + 13, 6, 2, 'n0').rect(x + 3, y + 13, 4, 4, 'g2').rect(x + 3, y + 13, 1, 4, 'g4').rect(x + 4, y + 17, 2, 3, 'g1').rect(x + 3, y + 20, 4, 1, 'n0');
      lights.push({ x: w / 2, y: at.tag[1] + 20, rx: w * 0.7, ry: 90, power: 0.66 }, { x: 40, y: this.panelY - 30, rx: 90, ry: 70, power: 0.5 });
    } else {
      const all = Math.min(w - safe.left - safe.right - 8, 430), left = Math.round((w + safe.left - safe.right - all) / 2), pitch = Math.floor((all - 144) / 10), tall = Math.min(26, Math.floor((usable - 24 - TAG.h - 8 - GAP - FOOT - 4) / rows.length));
      const x0 = left + all - pitch * 10, high = TAG.h + 8 + rows.length * tall + GAP + FOOT, top = Math.max(safe.top + 24, Math.round((h - high) / 2));
      at.tag = [Math.round(x0 + (pitch * 10 - TAG.w) / 2), top];
      at.keys = keys(x0, top + TAG.h + 8, pitch, tall);
      at.foot = [x0 + 1, top + high - FOOT, pitch * 10 - 2];
      at.joker = [left + 56, h - 47];
      at.from = [-90, 40];
      at.floor = h;
      at.bubble = { x: left + 2, bottom: h - 47 - 48, width: 118, tail: 'down', tailAt: 46 };
      wallpaper(back, 0, 0, w, h);
      wainscot(back, 0, h - 60, w, 60);
      back.panel(x0 - 6, top + TAG.h + 2, pitch * 10 + 12, high - TAG.h + 4, 'n0', 4).panel(x0 - 5, top + TAG.h + 3, pitch * 10 + 10, high - TAG.h + 2, 'g2', 3).panel(x0 - 4, top + TAG.h + 4, pitch * 10 + 8, high - TAG.h, 'r1', 2);
      // świece stoją na ramie klawiatury
      at.candles = [x0 + 18, x0 + pitch * 10 - 28].map((x) => [x, top + TAG.h - 11]);
      lights.push({ x: x0 + pitch * 5, y: top + 40, rx: 190, ry: 120, power: 0.7 }, { x: left + 60, y: h - 60, rx: 110, ry: 110, power: 0.6 });
    }
    lights.push(...at.candles.map(([x, y]) => ({ x: x + 5, y, rx: 50, ry: 50, power: 0.6 })));
    illuminate(back, lights, { ambient: 0.2, clip: [0, 0, w, portrait ? this.panelY : h] });
    if (portrait) panel(back, this.panelY, h - this.panelY);
    this.backdrop = back;
    this.joker.setWidth(at.bubble.width);
  }

  /* ---------- klatka ---------- */

  update(dt) {
    this.clock.update(dt);
    this.joker.update(dt);
    this.candles.update(dt);
    this.fx.update(dt);
    if (this.sealed) this.sealed += dt;
  }

  draw(s, ui) {
    const { at, name, done, back, game: { time } } = this, { portrait } = this.screen;
    s.px.set(this.backdrop.px);
    royal10.draw(s, t('hello.title'), at.title[0], at.title[1] + 1, 'n0');
    royal10.draw(s, t('hello.title'), at.title[0], at.title[1], 'g4');
    this.candles.draw(s, at.candles);
    corner(s, ui, this.game, at.icons, { ...(back ? { exit: () => this.exit(), exitLabel: t('hello.back') } : {}), onLanguage: () => { this.layout(); if (!done) this.ask(); }, typing: true });
    this.drawTag(s, !done && time % 1 < 0.6);
    if (portrait) this.drawBolec(s);
    for (const [letter, [x, y, w, h]] of at.keys) {
      const erase = !letter, state = ui.button(`key-${letter || 'erase'}`, [x, y, w, h], erase ? t('hello.erase') : letter.toUpperCase(), () => (erase ? this.erase() : this.type(letter)), { keys: [letter || 'backspace'] });
      s.blit(key(w - 1, h - 1, letter, state, erase ? 'erase' : POLISH.includes(letter) ? 'extra' : 'plain'), x, y);
    }
    this.drawFoot(s, ui);
    if (!portrait) this.drawBolec(s);
    this.joker.drawSpeech(s, at.bubble, at.joker[1] + 10);
    this.fx.draw(s);
    ui.announce([`${t('hello.head')} ${t('hello.sub')} ${name}.`, this.joker.text?.replaceAll('*', '')].filter(Boolean).join(' '));
  }

  drawBolec(s) { const { at } = this; this.joker.draw(s, ...at.joker, at.from, { clip: [0, 0, s.w, at.floor] }); }

  drawTag(s, cursor) {
    const { name, sealed, at: { tag: [x, y] } } = this, falling = sealed > 0 && sealed < 0.07, art = nametag(name, t('hello.head'), t('hello.sub'), { cursor, sealed: sealed >= 0.07 });
    s.shadow(art, x + 2, y + 3).blit(art, x, y);
    if (falling) s.blit(MARK.art.scale2x(), x + MARK.x - MARK.art.w, y + MARK.y - MARK.art.h); // spada z góry, więc przez chwilę jest dwa razy większa
  }

  drawFoot(s, ui) {
    const { name, done, back, at: { foot: [x, y, w] } } = this, skip = Math.round((w - 3) * 0.42);
    const list = [
      { id: 'skip', left: x, wide: skip, ramp: 'n', label: t('hello.skip'), act: () => this.finish(''), off: done, keys: back ? [] : ['escape'] },
      { id: 'done', left: x + skip + 3, wide: w - skip - 3, ramp: 'g', label: t('hello.done'), act: () => this.finish(name), off: done || !name, keys: ['enter'] },
    ];
    for (const { id, left, wide, ramp, label, act, off, keys } of list) {
      const state = ui.button(id, [left, y, wide, FOOT], label, act, { off, keys });
      s.blit(button({ w: wide, h: FOOT, ramp, label, off, best: id === 'done' && !off, ...state }), left, y);
    }
  }

  tap(x, y) {
    const candle = this.candles.hit(this.at.candles, x, y);
    if (candle >= 0) audio.play(this.candles.toggle(candle) ? 'match' : 'puff');
    else if (!this.done && this.joker.hit(...this.at.joker, x, y)) this.joker.quip(this.joker.prodded('poke'));
  }
}

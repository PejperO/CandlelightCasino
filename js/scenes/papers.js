/*
 * Papiery na ścianie: wspólna scena podsumowania i teczki. W pionie to jedna karta na całą wysokość, w poziomie dwie obok siebie,
 * z których przewija się prawa. Bolec siedzi w rogu i schodzi z drogi, gdy ktoś zaczyna czytać.
 */
import { JokerActor } from '../actors/joker.js';
import { royal10, small7 } from '../art/font.js';
import { Particles } from '../art/fx.js';
import { stamp } from '../art/receipt.js';
import { illuminate, panel, wainscot, wallpaper } from '../art/room.js';
import { button, plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Clock } from '../core/anim.js';
import { find, t } from '../i18n/index.js';
import { Surface } from '../gfx/surface.js';
import { corner } from './corner.js';

/** Tusz pieczątki dla każdej oceny. */
const INKS = { S: ['g1', 'g2'], A: ['e3', 'e4'], B: ['e3', 'e4'], C: ['b3', 'b4'], D: ['r3', 'r4'], E: ['r3', 'r4'], '?': ['n3', 'n4'] };

/**
 * Scena, która po tym dziedziczy, podaje: title, spoken, buttons (na dole), head (wysokość górnej części z liczbami), write(),
 * które maluje this.paper, czyli część do przewijania, oraz drawHead i drawPaper. explain(co) odpowiada na stuknięcie
 * w miejsce, które rozpoznało what(x, y).
 */
export class Papers {
  constructor(game) {
    this.game = game;
    this.clock = new Clock();
    this.joker = new JokerActor();
    this.fx = new Particles();
    this.speed = 0;
    this.held = null;
    this.patience = 6; // tyle sekund dymek zostaje po przeczytaniu
  }

  get busy() { return this.clock.busy || this.joker.busy || this.fx.busy || this.age < 4 || Math.abs(this.speed) > 1 || this.held !== null; }

  /** Kładzie papier od początku. */
  lay() {
    Object.assign(this, { laid: true, age: 0, scroll: 0, speed: 0, held: null, poked: null, stamped: 0, hurry: false });
    this.clock.clear();
    this.joker.vanish();
    this.write();
  }

  leave() { this.clock.clear(); this.joker.hush(); }

  resize(screen) {
    const { w, h, portrait, safe } = this.screen = screen, s = new Surface(w, h);
    this.portrait = portrait;
    this.floor = Math.round(safe.bottom * 0.6);
    this.panelY = h - 48 - this.floor;
    wallpaper(s, 0, 0, w, h);
    wainscot(s, 0, this.panelY - 40, w, 60);
    const left = safe.left + 6, top = safe.top + 27;
    if (portrait) {
      const width = Math.min(w - 12, 240);
      this.sheet = { x: Math.round((w - width) / 2), y: top, w: width, h: this.panelY - top };
      this.list = null;
    } else {
      const width = Math.min(200, Math.floor((w - 24 - safe.left - safe.right) / 2)), gap = 10, x = Math.round((w - width * 2 - gap) / 2);
      this.sheet = { x, y: top - 4, w: width, h: this.panelY - top + 4 };
      this.list = { x: x + width + gap, y: top - 4, w: width, h: this.panelY - top + 4 };
    }
    const lights = [{ x: w / 2, y: h * 0.42, rx: w * 0.75, ry: h * 0.55, power: 0.62 }, { x: left + 14, y: safe.top + 10, rx: 80, ry: 70, power: 0.6 }];
    this.back = panel(illuminate(s, lights, { ambient: 0.2, clip: [0, 0, w, this.panelY] }), this.panelY, h - this.panelY);
    this.board = this.back.crop(0, this.panelY - 4, w, h - this.panelY + 4);
    this.at = {
      // w poziomie Bolec stoi w rogu przed panelem, cały na ekranie
      joker: portrait ? [25, this.panelY - 27] : [w - safe.right - 47, h - this.floor - 30], from: portrait ? [-76, 14] : [90, 30],
      bubble: portrait ? { x: 78, bottom: this.panelY - 4, width: Math.min(120, w - 102), tail: 'left' } : { x: w - safe.right - 210, bottom: this.panelY + 6, width: 104, tail: 'right' },
      mid: portrait ? Math.round(w / 2) : Math.round((w - safe.right - 84 + safe.left) / 2),
      icons: [w - 4 - safe.right, safe.top + 4], title: [left, safe.top + 8],
    };
    this.joker.tilt = portrait ? 7 : -7;
    this.joker.setWidth(this.at.bubble.width);
    if (!this.laid) return;
    this.write();
    this.scroll = Math.min(this.scroll, this.limit);
  }

  /* ---------- przewijanie ---------- */

  /** Ile da się przewinąć. */
  get limit() {
    const long = this.list ? this.paper.h - this.list.h : this.head + this.paper.h - this.sheet.h;
    return Math.max(0, long + 4);
  }

  move(to) {
    const next = Math.max(0, Math.min(this.limit, to));
    if (Math.floor(next / 19) !== Math.floor(this.scroll / 19)) audio.play('tick');
    this.scroll = next;
    // Bolec schodzi z drogi, gdy ktoś chce poczytać, także wtedy, gdy nie ma już czego przewijać
    if ((next > 24 || to > next) && this.joker.here) this.joker.leave();
  }

  /** Czy Bolec siedzi na tekście. */
  get covers() {
    const { sheet, list, head, paper, scroll, at: { joker: [, y] } } = this, top = list ? list.y : sheet.y + head;
    return top + paper.h - 14 - scroll > y - 44;
  }

  what() { return null; }

  /** Zwraca fałsz, gdy to dotknięcie nie ma już nic kliknąć. */
  tap(x, y) {
    if (this.joker.hit(...this.at.joker, x, y)) { this.explain(null); return false; }
    const still = Math.abs(this.speed) < 1; // palec na jadącym papierze tylko go zatrzymuje
    this.poked = still ? { y, what: this.what(x, y) } : null;
    this.held = y;
    this.speed = 0;
    return still;
  }

  drag(x, y) {
    if (this.held === null) return;
    if (this.poked && Math.abs(y - this.poked.y) > 3) this.poked = null;
    const by = this.held - y;
    this.speed = this.speed * 0.4 + by * 60 * 0.6;
    this.move(this.scroll + by);
    this.held = y;
  }

  drop() {
    const { poked } = this;
    this.held = this.poked = null;
    if (poked?.what) this.explain(poked.what);
  }

  wheel(by) { this.move(this.scroll + by * 0.4); }

  /* ---------- klatka ---------- */

  update(dt) {
    const step = this.hurry ? dt * 4 : dt;
    if (this.stamped) this.hurry = false;
    this.age += step;
    this.clock.update(step);
    this.joker.update(dt);
    this.fx.update(dt);
    // przeczytany dymek znika, a Bolec razem z nim, jeśli zasłania tekst
    if (this.joker.here && !this.joker.talking && this.joker.quiet > this.patience) { if (this.covers) this.joker.leave(); else this.joker.hush(); }
    if (this.held === null && Math.abs(this.speed) > 1) { this.move(this.scroll + this.speed * dt); this.speed *= Math.exp(-dt * 4.2); }
  }

  draw(s, ui) {
    const { at, sheet, list, panelY, title } = this, { w } = s;
    s.px.set(this.back.px);
    const rise = Math.max(0, 1 - this.age * 2.4) ** 2 * sheet.h, y = sheet.y + rise; // papier wysuwa się od dołu
    if (list) {
      this.drawHead(s, sheet.x, y, [0, sheet.y, w, sheet.h], ui);
      this.drawPaper(s, ui, list.x, y - this.scroll, [0, list.y, w, list.h]);
    } else {
      const clip = [0, sheet.y, w, sheet.h];
      this.drawPaper(s, ui, sheet.x, y - this.scroll + this.head, clip);
      this.drawHead(s, sheet.x, y - this.scroll, clip, ui);
    }
    this.fx.draw(s);
    s.blit(this.board, 0, panelY - 4);
    royal10.draw(s, title, at.title[0], at.title[1] + 1, 'n0');
    royal10.draw(s, title, at.title[0], at.title[1], 'g4');
    this.arrow(s, ui);
    corner(s, ui, this.game, at.icons, this.icons);
    if (this.portrait) this.bolec(s, panelY);
    this.drawButtons(s, ui);
    if (!this.portrait) this.bolec(s, s.h);
    ui.announce(this.spoken);
  }

  /** Czy papier już leży i można pokazać, że jest dłuższy. */
  get ready() { return this.age > 1.4; }

  /** Dodatkowe ikony w rogu, obok dźwięku. */
  get icons() { return {}; }

  bolec(s, floor) {
    const { at } = this;
    this.joker.draw(s, ...at.joker, at.from, { clip: [0, 0, s.w, floor] });
    this.joker.drawSpeech(s, at.bubble, at.joker[1] + 10);
  }

  /** Przyciski na dole, jeden albo dwa: { id, ramp, label, spoken, act, keys }. */
  drawButtons(s, ui) {
    const list = this.buttons, span = Math.min(s.w - 12, 260), one = list.length > 1 ? Math.round((span - 3) * 0.42) : span;
    let x = Math.round(this.at.mid - span / 2);
    list.forEach(({ id, ramp, label, spoken = label, act, keys }, i) => {
      const box = [x, this.panelY + 12, i ? span - one - 3 : one, 31], state = ui.button(id, box, spoken, act, { keys });
      s.blit(button({ w: box[2], h: 31, ramp, label, ...state }), box[0], box[1]);
      x += one + 3;
    });
  }

  /** Pieczątka z oceną spada na papier, a pod nią nazwa oceny, po słowie w wierszu. Bez oceny gracz jest świeżakiem. */
  drawStamp(s, grade, x, y, clip) {
    const since = this.age - this.stamped, letter = grade || '?', [ink, soft] = INKS[letter], art = stamp(letter, ink, soft), [, top, , height] = clip;
    if (since < 0.07) s.blit(art.scale2x(), x - 26, y - 30, { clip }); else s.blit(art, x, y, { clip });
    if (since > 0.1) find(`summary.ranks.${grade || 'none'}`).split(' ').forEach((word, i) => { const at = y + 53 + i * 9; if (at >= top && at + 7 <= top + height) small7.center(s, word, x + art.w / 2, at, ink); });
  }

  /** Miejsce na strzałkę, gdy niżej jest coś jeszcze. */
  get below() {
    if (!this.ready || this.limit - this.scroll < 12 || this.joker.speech) return null;
    const box = this.list || this.sheet;
    return [Math.round(this.list ? box.x + box.w / 2 - 10 : box.x + box.w - 23), this.panelY - 28, 20, 22];
  }

  arrow(s, ui) {
    const { below } = this;
    if (!below) return;
    const state = ui.button('down', below, t('summary.scroll'), () => { this.speed = 330; }), x = below[0] + 1, y = below[1] + 3 + Math.round(Math.abs(Math.sin(this.game.time * 3)) * -3);
    s.blit(plaque(18, 18, { fill: state.hot ? 'r3' : 'r2', edge: 'g3' }), x, y);
    for (let i = 0; i < 5; i++) s.rect(x + 4 + i, y + 6 + i, 10 - i * 2, 1, 'g5');
  }

  /** Czy przycisk na papierze widać w całości i nie przykrywa go strzałka. */
  reachable([x, y, w, h], [, top, , height]) {
    const { below } = this;
    return y >= top && y + h <= top + height && !(below && x < below[0] + below[2] && x + w > below[0] && y < below[1] + below[3] && y + h > below[1]);
  }
}

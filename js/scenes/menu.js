/* Menu: noc za oknem, logo przy świecach, Bolec z pytaniem i trzy kafelki. W stopce znak autora. */
import { Candles } from '../actors/candles.js';
import { JokerActor } from '../actors/joker.js';
import { fullLogo } from '../art/brand.js';
import { watch } from '../art/cellar.js';
import { drawEyes } from '../art/dealer.js';
import { logo } from '../art/logo.js';
import { curtain, illuminate, nightWindow, random, valance, wainscot, wallpaper } from '../art/room.js';
import { drawWhisper, iconButton, tile } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Clock } from '../core/anim.js';
import { FEE, admits } from '../game/cellar.js';
import { menuQuip, money } from '../game/coach.js';
import { find, t } from '../i18n/index.js';
import { C, DARKER, LIGHTER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { corner } from './corner.js';

const TILES = [['wild', 'r', 'fire'], ['school', 'e', 'school'], ['lesson', 'b', 'what']];
const SITE = 'https://pejpero.com';

export class Menu {
  constructor(game) {
    this.game = game;
    this.clock = new Clock();
    this.joker = new JokerActor({ tilt: -7 });
    this.candles = new Candles(2, { single: true });
    this.watch = 7; // za ile sekund ktoś zerknie z ciemności
    this.side = 0;
    this.refused = 0; // przez ile sekund jeszcze odmawiają
  }

  get busy() { return this.clock.busy || this.joker.busy || this.candles.busy; }

  enter() {
    const { seat } = this.game, first = !seat.store.get('seen');
    seat.store.set({ seen: true });
    audio.scene('menu');
    this.clock.clear();
    this.candles.light();
    this.dark = false;
    this.joker.vanish();
    this.clock.wait(first ? 500 : 350).then(() => { this.joker.enter(); return this.clock.wait(420); }).then(() => this.joker.quip(menuQuip(seat, { first })));
  }

  leave() { this.clock.clear(); this.joker.hush(); }

  resize(screen) {
    const { w, h, portrait, safe } = this.screen = screen, s = new Surface(w, h);
    const usable = h - safe.top - safe.bottom, scale = portrait && (usable < 316 || w < 184) ? 2 : 3, title = logo(scale), at = this.at = { title };
    const lights = [], foot = h - safe.bottom - 17;
    this.front = new Surface(w, h);
    if (portrait) {
      // wąski ekran z dużym logo potrzebuje niższych kafelków, bo inaczej czapka Bolca wchodzi na literę K
      const tight = usable < (scale === 3 && w < 200 ? 326 : 316), tileH = tight ? 37 : 46, gap = tight ? 3 : 4, tw = Math.min(w - 12, 250), y0 = foot - 3 - 3 * tileH - 2 * gap, sill = y0 + 8;
      const room = y0 - safe.top - 50; // między górą ekranu a dymkiem
      at.logo = [Math.round((w - title.w) / 2), safe.top + Math.max(17, Math.round((room - title.h) / 2) + 6)];
      this.window = [Math.max(14, Math.round(w / 2 - 120)), safe.top > 12 ? safe.top - 4 : 8, 0, 0];
      this.window[2] = w - this.window[0] * 2;
      this.window[3] = sill - this.window[1] - 2;
      wallpaper(s, 0, 0, w, h);
      s.blit(nightWindow(this.window[2], this.window[3], { moon: [Math.round(this.window[2] * 0.5), at.logo[1] - this.window[1] + 14, 30] }), this.window[0], this.window[1]);
      wainscot(s, 0, sill, w, h - sill);
      at.tiles = TILES.map((_, i) => [Math.round((w - tw) / 2), y0 + i * (tileH + gap), tw, tileH]);
      at.joker = [Math.round(w / 2 + tw / 2) - 40, y0 - 24];
      at.floor = y0 + 2; // Bolec stoi za pierwszym kafelkiem
      at.bubble = { x: Math.round((w - tw) / 2) + 2, bottom: y0 - 4, width: Math.min(130, tw - 88 - 16), tail: 'right' };
      lights.push({ x: w / 2, y: at.logo[1] + 40, rx: w * 0.66, ry: 96, power: 0.82 }, { x: w / 2, y: y0 + 60, rx: w * 0.8, ry: 110, power: 0.4 });
      const side = curtain(Math.max(Math.round(w * 0.2), this.window[0] + 20), h, 0.4);
      this.front.blit(side, 0, 0).blit(side, w - side.w, 0, { flipX: true });
    } else {
      const left = Math.round(w * 0.52), tileW = Math.min(204, w - left - 22 - safe.right), tileH = 46, gap = 5, y0 = Math.round((h - 3 * tileH - 2 * gap) / 2) + 6;
      const x0 = left + Math.round((w - safe.right - left - tileW) / 2) - 2;
      wallpaper(s, 0, 0, w, h);
      wainscot(s, 0, h - 46, w, 46);
      this.window = [16 + safe.left, 8, left - 32 - safe.left, h - 50];
      at.logo = [Math.round((left + safe.left - title.w) / 2), 20];
      s.blit(nightWindow(this.window[2], this.window[3], { moon: [Math.round(this.window[2] / 2), 34, 30] }), this.window[0], this.window[1]);
      at.tiles = TILES.map((_, i) => [x0, y0 + i * (tileH + gap), tileW, tileH]);
      const mid = Math.round((left + safe.left) / 2);
      at.joker = [mid + 46, h - 47];
      at.floor = h;
      at.bubble = { x: Math.max(8 + safe.left, mid - 88), bottom: h - 30, width: 82, tail: 'right' };
      lights.push({ x: mid, y: 66, rx: left * 0.62, ry: 100, power: 0.8 }, { x: x0 + tileW / 2, y: h / 2, rx: tileW * 0.9, ry: h * 0.7, power: 0.5 });
      const side = curtain(46 + safe.left, h, 0.58), [wx, , ww] = this.window;
      this.front.blit(side, 0, 0).blit(side, wx + ww + 14 - side.w + safe.left, 0, { flipX: true });
    }
    this.front.blit(valance(w, portrait ? 14 : 13), 0, 0);
    // świece stoją w wolnych miejscach po bokach słowa JACK
    const [lx, ly] = at.logo, side = scale === 3 ? 2 : 0, base = ly + title.h - 15;
    at.candles = [[lx + side, base], [lx + title.w - 10 - side, base]];
    lights.push(...at.candles.map(([x, y]) => ({ x: x + 5, y, rx: 44, ry: 44, power: 0.55 })));
    const [wx, wy, ww, wh] = this.window, rnd = random(9);
    this.unlit = [s.copy(), this.front.copy()];
    this.back = illuminate(s, lights, { ambient: 0.2 });
    illuminate(this.front, lights, { ambient: 0.34 });
    this.night = null;
    this.stars = Array.from({ length: 18 }, () => [wx + 12 + rnd() * (ww - 24), wy + 12 + rnd() * (wh * 0.62), rnd() * 6]);
    at.eyes = portrait ? [[7, ly + Math.round(title.h * 0.45)], [w - 25, ly + Math.round(title.h * 0.45)]] : [[12 + safe.left, 58], [this.window[0] + ww - 22, 58]];
    at.mark = fullLogo({ frame: 'g2', ink: 'g4', word: 'i2' });
    at.markHot = fullLogo({ frame: 'g4', ink: 'g5', word: 'i4' });
    at.foot = [portrait ? Math.round((w - at.mark.w) / 2) : w - safe.right - at.mark.w - 8, foot + (portrait ? 1 : 0)];
    at.icons = [w - 4 - safe.right, safe.top + 4];
    at.shelf = [safe.left + 4, safe.top + 4];
    this.joker.setWidth(at.bubble.width);
  }

  update(dt) {
    this.clock.update(dt);
    this.joker.update(dt);
    this.candles.update(dt);
    this.watch -= dt;
    this.refused = Math.max(0, this.refused - dt);
    const dark = !this.candles.lit.some(Boolean);
    if (dark !== this.dark) this.dim(dark);
    if (!dark && this.watch < -2.6) this.hide();
  }

  /** Oczy zamykają się i na jakiś czas znikają. */
  hide() { this.watch = 9 + Math.random() * 12; this.side = Math.random() < 0.5 ? 0 : 1; }

  /** Zgasła ostatnia świeca albo któraś znowu się pali. Po ciemku zostaje sam księżyc, a Bolec idzie po zapałki. */
  dim(dark) {
    const { clock, joker } = this;
    this.dark = dark;
    this.watch = dark ? 3.2 : 9;
    audio.scene(dark ? 'dark' : 'menu');
    clock.clear();
    joker.enter();
    joker.quip({ topic: dark ? 'menu.dark' : 'menu.light', mood: dark ? 'shock' : 'happy' });
    if (dark) clock.wait(2100).then(() => joker.leave());
  }

  /** Tło i kotara: przy świecach albo w świetle księżyca. */
  get backdrop() {
    if (!this.dark) return [this.back, this.front];
    const [x, y, w] = this.window, moon = [{ x: x + w / 2, y: y + 40, rx: w * 0.42, ry: 92, power: 0.42 }];
    return this.night ||= this.unlit.map((art, i) => illuminate(art.copy(), moon, { ambient: i ? 0.1 : 0.06 }));
  }

  draw(s, ui) {
    const { at, game: { time } } = this, [back, front] = this.backdrop;
    s.px.set(back.px);
    this.sky(s, time);
    s.blit(front, 0, 0);
    this.stalker(s);
    this.drawTitle(s, time);
    this.candles.draw(s, at.candles, this.dark ? DARKER : null);
    this.joker.draw(s, ...at.joker, [40, 70], { clip: [0, 0, s.w, at.floor] });
    TILES.forEach(([id, ramp, icon], i) => {
      const [x, y, w, h] = at.tiles[i], [title, sub] = find(`menu.${id}`);
      const state = ui.button(`tile-${id}`, at.tiles[i], `${title[0]}: ${sub}`, () => this.pick(id), { keys: [String(i + 1)] });
      const art = tile({ w, h, ramp, icon, title, sub, ...state });
      s.shadow(art, x + 1, y + 3).blit(art, x, y);
    });
    this.joker.drawSpeech(s, at.bubble, at.joker[1] + 8);
    const [fx, fy] = at.foot, site = ui.button('site', [fx - 5, fy - 4, at.mark.w + 10, 20], find('ui.site'), null, { href: SITE });
    s.shadow(at.mark, fx + 1, fy + 1).blit(site.hot || site.down ? at.markHot : at.mark, fx, fy);
    this.shelf(s, ui);
    corner(s, ui, this.game, at.icons, { onLanguage: () => { this.candles.blaze(0.5); this.joker.quip({ topic: 'menu.english', mood: 'wink' }); } });
  }

  /** Lewy górny róg: teczka gracza i sklepik. Czerwona kropka podskakuje przy nowej odznace, a przy sklepiku, dopóki gracz tam nie zajrzy, a ma już za co. */
  shelf(s, ui) {
    const [x0, y] = this.at.shelf, { seat } = this.game, up = Math.round(Math.abs(Math.sin(this.game.time * 3)) * 1.4);
    [['folder', 't', seat.ledger.unseen.length > 0], ['shop', 'b', seat.tempted && !seat.wardrobe.seen]].forEach(([id, key, news], i) => {
      const x = x0 + i * 21, state = ui.button(id, [i ? x - 1 : x - 4, y - 4, i ? 22 : 24, 25], t(`${id}.openLabel`), () => this.game.go(id), { keys: [key] });
      s.blit(iconButton(id, state), x, y);
      if (news) s.panel(x + 13, y - 2 - up, 7, 7, 'n0', 2).panel(x + 14, y - 1 - up, 5, 5, 'r4', 1).set(x + 15, y - up, 'r5');
    });
  }

  sky(s, time) {
    for (const [x, y, phase] of this.stars) {
      const light = Math.sin(time * 1.7 + phase);
      if (light > 0.55) s.set(x, y, 'i4');
      if (light > 0.93) s.set(x + 1, y, 'b4').set(x - 1, y, 'b4').set(x, y + 1, 'b4').set(x, y - 1, 'b4');
    }
    // co kilkanaście sekund spada gwiazda
    const age = (time % 13) - 6, [wx, wy, ww] = this.window;
    if (age < 0 || age > 0.7) return;
    for (let i = 0; i < 9; i++) {
      const x = Math.round(wx + ww * 0.25 + age * 120 - i * 2), y = Math.round(wy + 22 + age * 46 - i * 0.77);
      if (x > wx + 5 && x < wx + ww - 6) s.set(x, y, i < 2 ? 'i4' : i < 5 ? 'b4' : 'b3');
    }
  }

  /** Czasem w fałdach kotary otwierają się czyjeś oczy. */
  stalker(s) {
    const age = -this.watch;
    if (age < 0) return;
    const { side, dark, refused } = this, [x, y] = this.at.eyes[side], beat = dark ? age % 3.7 : age, inward = side ? -1 : 1;
    const blink = age < 0.12 || (beat > 1.3 && beat < 1.42) || (dark ? beat > 1.55 && beat < 1.66 : age > 2.45);
    if (!dark) { drawEyes(s, x, y, { eyes: blink ? 'closed' : 'calm', look: [age > 0.8 && age < 1.8 ? inward : 0, 0] }); return; }
    // po ciemku nie mają już powodu się chować
    watch(s, x, y, { eyes: refused ? 'sharp' : blink ? 'closed' : 'wide', look: [beat > 2 ? inward : 0, refused ? 1 : 0] });
    if (refused) drawWhisper(s, money(FEE), Math.max(26, Math.min(s.w - 26, x + 9)), y + 8);
  }

  /** Dotknięte oczy uciekają przed światłem i po drodze gaszą świecę. Po ciemku zapraszają. */
  meet() {
    if (this.dark) {
      if (admits(this.game.seat)) { this.game.go('cellar'); return; }
      this.refused = 1.8;
      audio.play('push');
      return;
    }
    const { lit } = this.candles;
    this.candles.snuff(lit[this.side] ? this.side : lit.findIndex(Boolean));
    audio.play('puff');
    this.hide();
  }

  /** Czy palec trafił w otwarte oczy. */
  spotted(px, py) {
    const [x, y] = this.at.eyes[this.side];
    return this.watch < 0 && px > x - 8 && px < x + 26 && py > y - 12 && py < y + 18;
  }

  /** Logo lekko pływa, a co kilka sekund przechodzi po nim błysk. */
  drawTitle(s, time) {
    const { title, logo: [x, y0] } = this.at, y = y0 + Math.round(Math.sin(time * 1.3) * 1.4), sweep = (time % 5) * 190 - 40;
    s.shadow(title, x + 2, y + 4).blit(title, x, y, { map: this.dark ? DARKER : null });
    if (this.dark || sweep > title.w + 90) return;
    for (let j = 0; j < title.h; j++) {
      for (let i = Math.max(0, Math.floor(sweep - j * 0.7)); i < Math.min(title.w, sweep - j * 0.7 + 11); i++) {
        if (title.px[j * title.w + i] > C.n5) s.set(x + i, y + j, LIGHTER[LIGHTER[s.get(x + i, y + j)]]);
      }
    }
  }

  tap(x, y) {
    // najpierw świece, bo na telefonie prawa stoi za czapką Bolca
    const candle = this.candles.hit(this.at.candles, x, y);
    if (candle >= 0) audio.play(this.candles.toggle(candle) ? 'match' : 'puff');
    else if (this.joker.hit(...this.at.joker, x, y)) this.joker.quip(this.joker.prodded('menu.poke'));
    else if (this.spotted(x, y)) this.meet();
  }

  pick(id) {
    if (id === 'lesson') this.game.go('lesson'); else this.game.go('table', { school: id === 'school' });
  }
}

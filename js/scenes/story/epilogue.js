/*
 * To, co jest za drzwiami: marsz z napisami, a potem reszta. Rozdziały idą po kolei, a POMIŃ przeskakuje tylko do następnego,
 * więc kto pominie napisy, i tak zobaczy ich ostatnią linijkę. Cały czas patrzy się spod kaptura.
 */
import { catOf } from '../../actors/cat.js';
import { recede } from '../../art/crypt.js';
import { small7 } from '../../art/font.js';
import { drawLeaves, enliven } from '../../art/hall/facade.js';
import { gilded } from '../../art/logo.js';
import { TAG, nametag } from '../../art/nametag.js';
import { chamber, drawCandles, drawSleeper, drawSteam } from '../../art/story/chamber.js';
import { shade, wanderer } from '../../art/story/coat.js';
import { drawReel, reelOf } from '../../art/story/credits.js';
import { Ruin } from '../../art/story/ruin.js';
import { drawHood, hood, snowfall } from '../../art/story/veil.js';
import { Woods } from '../../art/story/woods.js';
import { audio } from '../../core/audio.js';
import { ease } from '../../core/anim.js';
import { BEAT } from '../../core/music.js';
import { find, language, t } from '../../i18n/index.js';
import { Surface } from '../../gfx/surface.js';
import { Film } from './film.js';

const PARTS = ['march', 'starring', 'ruin', 'gate', 'bed', 'fin'];
/** Napisy: ile pikseli na sekundę i ile sekund samego marszu przed nimi. */
const ROLL = 33, SILENT = 3.4;
/** Ile sekund trwa krok, czyli jedna ćwierćnuta, i ile lasu mija przy każdym. */
const STEP = BEAT, STRIDE = 0.74;
/** Tyle razy da się spróbować. Potem zostaje już tylko jedno, co można powiedzieć. */
const TRIES = 3;
const clamp = (v) => Math.max(0, Math.min(1, v));

export class Epilogue extends Film {
  get name() { return this.game.guest.ledger.name || ''; }

  play({ part = 0 } = {}) { return this.chapter(part); }

  /** Zaczyna rozdział od zera, wszystko jedno, co działo się przed chwilą. */
  async chapter(i) {
    if (i >= PARTS.length) { this.game.cut('hall', { quiet: 600 }); return; }
    this.stop();
    this.joker.hush();
    this.me.hush();
    Object.assign(this, { part: i, choice: null, puk: null, dark: 0, shut: 0, dizzy: 0, tilt: 0, plunge: 0, foot: 0, rise: null, cast: 0, pan: 0, back: 0, light: 0, flakes: 0, fall: 1, walker: null, near: 0, eyes: 0, tag: null, typed: 0, sealed: false, last: 0, turn: i ? 1 : 0 });
    await this[PARTS[i]]();
    this.chapter(i + 1);
  }

  skip() { this.chapter(this.part + 1); }

  /* ---------- scenariusz ---------- */

  /** Długo, prosto przed siebie. Kaptur zmienia się tak powoli, że widać to dopiero wtedy, gdy już się zmienił. */
  async march() {
    audio.scene('march');
    this.cutTo('drawMarch');
    this.steps = 0;
    this.dark = 0;
    this.blow(0.22);
    const long = this.reel.height + this.h + 30, whole = SILENT + long / ROLL;
    await this.wait(SILENT * 1000);
    this.rise = 0;
    await this.clock.run((whole - SILENT) * 1000, (u) => { this.rise = u * long; this.turn = clamp((u - 0.36) / 0.56); }, (u) => u);
  }

  /** Ostatnia linijka. Muzyka urywa się w pół taktu, a z nią kroki. */
  async starring() {
    audio.cut();
    this.cutTo('drawMarch');
    this.foot = this.steps * STRIDE;
    this.blow(0.12);
    await this.wait(700);
    void this.front; // ruina powstaje teraz, gdy na ekranie nic się nie rusza
    await this.wait(800);
    this.cast = 1;
    await this.wait(1900);
    this.cast = 2;
    audio.play('toll');
    this.game.buzz(40);
    await this.wait(900);
    audio.play('jingle', 1);
    await this.wait(4300);
  }

  /** Obejrzeć się za siebie. A potem w drugą stronę, dużo dalej. */
  async ruin() {
    this.cutTo('drawTurn');
    this.blow(0.7);
    audio.scene('story');
    this.foot = (this.steps || 0) * STRIDE;
    await this.wait(300);
    audio.play('jingle', 0.6);
    await this.to('pan', 1, 1700);
    await this.wait(3600);
    audio.play('toll');
    // płatki zwalniają, stają i ruszają w górę
    await this.to('fall', 0, 1500, ease.out);
    this.blow(0);
    await this.wait(1100);
    this.to('fall', -3.4, 5200, (u) => u * u);
    audio.play('rewind');
    await this.to('back', 1, 7000, (u) => u);
    this.game.shake(2, 0.3);
    audio.play('land');
    this.to('fall', 0, 500);
    await this.wait(700);
    audio.scene('chamber');
    this.to('light', 1, 2600, (u) => u);
    for (let i = 0; i < 4; i++) { audio.play('match'); await this.wait(620); }
    await this.to('fall', 1, 900);
    await this.wait(500);
  }

  /** Ktoś idzie przez zamieć. */
  async gate() {
    this.cutTo('drawGate');
    Object.assign(this, { pan: 1, back: 1, light: 1 });
    audio.scene('story');
    this.blow(0.9);
    this.walker = { pose: 'walk0', u: 0, sway: 0 };
    const { walker } = this;
    await this.wait(700);
    for (let i = 0; i < 9; i++) {
      walker.pose = i % 2 ? 'walk0' : 'walk1';
      audio.play('snow', i);
      const from = walker.u, to = (i + 1) / 9;
      this.clock.run(420, (u) => { walker.u = from + (to - from) * u; });
      walker.sway = i > 4 ? (i % 2 ? 2 : -2) : 0;
      await this.wait(470 + i * 34);
    }
    walker.sway = 0;
    await this.wait(450);
    walker.pose = 'knock';
    await this.knocks(this.w / 2, this.front.ground - 62, 560);
    walker.pose = 'walk0';
    for (const sway of [2, -3, 3]) { walker.sway = sway; await this.wait(260); }
    walker.pose = 'down';
    audio.play('fall');
    this.game.shake(1, 0.2);
    await this.wait(2100);
    // i ktoś, kto musi po niego wyjść
    this.to('near', 1, 2300, (u) => u * u * (3 - 2 * u));
    for (let i = 0; i < 4; i++) { audio.play('snow', i); audio.play('jingle', 1); await this.wait(520); }
    await this.to('dark', 1, 500);
    audio.play('creak');
    await this.wait(900);
    this.blow(0);
    for (let i = 0; i < 3; i++) { audio.play('drag'); if (i) audio.play('jingle', 0.6); await this.wait(420); }
    await this.wait(400);
  }

  /** Ta sama komnata, tylko od drugiej strony. */
  async bed() {
    this.cutTo('drawBedside');
    audio.scene('chamber');
    this.dark = 1;
    await this.to('dark', 0, 900);
    await this.wait(1300);
    audio.play('purr');
    this.to('eyes', 0.5, 300);
    await this.wait(500);
    this.to('eyes', 0, 260);
    await this.wait(700);
    for (let i = 0; ; i++) {
      const alive = { id: 'alive', label: 'end.alive', ramp: 'g' };
      const said = await this.choose(i < TRIES ? [{ id: 'run', label: `end.run.${i}` }, alive] : [alive]);
      if (said === 'alive') break;
      // usta otwierają się do ostrzeżenia, a wychodzi z nich żart
      await this.own(`end.joke.${i}`);
      this.me.hush();
      audio.play('jingle', 0.8);
      await this.wait(350);
    }
    this.to('eyes', 1, 700);
    await this.own('bed.alive');
    this.joker.show.jump(1);
    await this.line('end.who');
    await this.own('bed.me');
    await this.own('bed.name');
    this.me.hush();
    // odpowiedź pisze się sama
    this.tag = 0;
    audio.play('slide');
    await this.to('tag', 1, 420, ease.out);
    await this.wait(700);
    for (let i = 1; i <= this.name.length; i++) { this.typed = i; audio.play('type'); await this.wait(300); }
    await this.wait(this.name ? 500 : 1500);
    if (this.name) { this.sealed = true; audio.play('stamp'); this.game.shake(3, 0.25); this.game.buzz([20, 30, 40]); }
    await this.wait(1900);
    audio.cut();
    await this.to('shut', 1, 900, (u) => u * u);
    await this.wait(500);
  }

  async fin() {
    this.dark = 1;
    this.shot = '';
    this.game.guest.story.end();
    await this.wait(700);
    this.last = 1;
    audio.play('toll');
    await this.wait(3600);
    this.last = 0;
    await this.wait(700);
  }

  /* ---------- obraz ---------- */

  layout() {
    const { w, h } = this, mid = Math.round(w / 2);
    this.voice = { x: mid - 74, bottom: h - 18, tail: 'down', tailAt: 72 };
    this.bubble = { x: mid + 30, bottom: Math.round(h * 0.5) - 2, tail: 'left', mouth: Math.round(h * 0.5) - 14 };
    this.joker.setWidth(Math.min(110, w - this.safe.right - this.bubble.x - 40));
    this.me.setWidth(146);
  }

  get front() { return this.once('ruin', () => new Ruin(this.w, this.h)); }

  get woods() { return this.once('woods', () => new Woods(this.w, this.h)); }

  get reel() { return this.once(`reel|${language()}`, () => reelOf(find('credits'))); }

  update(dt) {
    super.update(dt);
    this.flakes += dt * this.fall;
    if (this.shot !== 'drawMarch' || this.part) return;
    // kroki idą równo z muzyką, a dzwonki przyłączają się do nich od połowy
    const before = Math.floor(this.steps), { beats } = audio, off = beats === null ? 0 : ((((beats - this.steps) % 1) + 1.5) % 1) - 0.5;
    this.steps += dt / STEP + off * Math.min(1, dt * 1.2);
    this.foot = this.steps * STRIDE;
    if (Math.floor(this.steps) === before) return;
    audio.play('snow', before);
    if (this.turn > 0.3) audio.play('jingle', clamp((this.turn - 0.3) * 1.4) * (before % 2 ? 0.6 : 1));
  }

  /** Kołysanie głowy przy każdym kroku. */
  get bob() { return this.game.calm || this.part ? 0 : Math.round(Math.abs(Math.sin(this.steps * Math.PI)) * 3); }

  drawMarch(s) {
    this.woods.draw(s, this.foot, this.bob);
    if (!this.game.calm) snowfall(s, this.flakes, { dense: 1.5, wind: 18, speed: 38 });
  }

  /** Obrót głowy: las ucieka w lewo, a z prawej wjeżdża to, z czego się wyszło. */
  drawTurn(s) {
    const { w, h, pan } = this;
    if (pan < 1) this.woods.draw(s, this.foot, 0, pan);
    if (pan > 0) {
      const view = this.once('view', () => new Surface(w, h));
      this.front.draw(view, this.back, this.light);
      if (this.light > 0.3) this.revive(view);
      s.blit(view, Math.round((1 - pan) * w), 0);
      // na styku obu widoków stoi pień, więc nie widać, że to dwa widoki
      const bark = this.woods.bare.at(-1);
      if (pan < 1) s.blit(bark, Math.round((1 - pan) * w - bark.w / 2), h - bark.h + 16);
    }
    if (!this.game.calm) snowfall(s, this.flakes, { dense: 1.7, wind: 16, speed: 40 });
  }

  /** Pochodnie, chorągwie i nietoperze: zamek znowu żyje. */
  revive(s) { const { front, game: { time } } = this; enliven(s, front.view, time, true); drawLeaves(s, front.view, front.leaf, 0, time); }

  drawGate(s) {
    const { w, h, front, walker, near } = this, view = this.once('view', () => new Surface(w, h)), mid = Math.round(w / 2);
    front.draw(view, 1, 1);
    this.revive(view);
    if (walker) {
      const { pose, u, sway } = walker, art = this.once(`w|${pose}`, () => wanderer(pose)), down = pose === 'down';
      const x = Math.round(mid - 118 + 104 * u + (down ? 8 : 0)), foot = Math.round(h + 10 + (front.ground + 5 - h - 10) * Math.min(1, u * 1.15));
      shade(view, x + (down ? 2 : 6), foot - 2, art.w - (down ? 4 : 12));
      view.blit(art, x, foot - art.h, sway ? { skew: sway } : undefined);
    }
    recede(s, view, 1 + near * 1.1, mid - 4, front.ground - 6);
    if (!this.game.calm) snowfall(s, this.flakes, { dense: 2.6, wind: 46, speed: 62 });
  }

  drawBedside(s) {
    const { w, h, game: { time }, eyes } = this, { art, front, chest, at } = this.once('bedside', () => chamber(w, h, 'floor'));
    s.px.set(art.px);
    drawCandles(s, at.flames, time);
    drawSteam(s, at.bowl, time);
    drawSleeper(s, at.head, eyes);
    s.blit(Math.sin(time * 1.7) > 0 ? chest : front, 0, 0); // oddycha kołdra, a głowa leży
    const cat = catOf(eyes > 0.4 ? 3 : Math.sin(time * 1.9) > 0 ? 1 : 0), x = at.cx - Math.round(Math.min(78, w * 0.17)), y = at.top + 14;
    s.shadow(cat, x + 1, y + 2).blit(cat, x, y);
  }

  over(s) {
    const { w, h, shot, steps = 0 } = this;
    drawHood(s, this.once('hood', () => hood(w, h)), { turn: this.turn, time: this.time, pace: shot === 'drawMarch' && !this.part ? steps : 0 });
  }

  after(s) {
    const { w, h, rise, cast, tag, last, shut } = this, mid = Math.round(w / 2);
    if (rise !== null) drawReel(s, this.reel, rise, this.game.time);
    if (cast) {
      const role = this.once(`role|${language()}`, () => small7Line(t('story.end.role'))), star = this.once(`star|${this.name}|${language()}`, () => gilded((this.name || t('story.end.you')).toUpperCase(), { scale: 2, depth: 3 })), y = Math.round(h * 0.42);
      s.blit(role, mid - role.w / 2, y - 16);
      if (cast > 1) s.shadow(star, mid - star.w / 2 + 2, y + 3).blit(star, mid - star.w / 2, y);
    }
    if (tag !== null && shut < 0.6) {
      const art = nametag(this.name.slice(0, this.typed), t('hello.head'), t('hello.sub'), { cursor: !this.sealed && this.time % 0.8 < 0.5, sealed: this.sealed }), x = Math.round(mid - TAG.w / 2), y = Math.round(h * 0.62 + (1 - tag) * h * 0.5);
      s.shadow(art, x + 2, y + 3).blit(art, x, y);
    }
    if (last) { const text = this.once(`fin|${language()}`, () => gilded(t('story.end.fin'), { scale: 3, depth: 4 })); s.blit(text, mid - text.w / 2, h / 2 - text.h / 2); }
  }
}

/** Funkcja z napisów, w złocie i z obwódką. */
function small7Line(text) {
  const s = new Surface(small7.measure(text) + 2, 13);
  small7.draw(s, text, 1, 3, 'g4');
  return s.outlined('n0');
}

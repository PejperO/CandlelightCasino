/*
 * Wstęp, raz w życiu, zanim ktoś pierwszy raz zobaczy salę: wrota w śnieżycy, łóżko, Bolec i kręte schody w dół.
 * Pytanie o imię to zwykła recepcja (hello.js), tylko urządzona przy łóżku. Da się go obejrzeć jeszcze raz z księgi gości.
 */
import { catOf } from '../../actors/cat.js';
import { recede } from '../../art/crypt.js';
import { drawLeaves, enliven, facade, leaf } from '../../art/hall/facade.js';
import { chamber, descend, drawCandles, drawSteam } from '../../art/story/chamber.js';
import { drawHood, hood, snowfall, veil } from '../../art/story/veil.js';
import { audio } from '../../core/audio.js';
import { ease } from '../../core/anim.js';
import { Surface } from '../../gfx/surface.js';
import { Film } from './film.js';

/** Zejście: ile radianów schodów i ile sekund. */
const TURN = 6.2, DOWN = 6400;

export class Prologue extends Film {
  get languages() { return !this.replay; }

  /** part: 'gate' od początku albo 'talk', gdy imię już padło. replay: ktoś ogląda jeszcze raz, więc imię może zmienić albo zostawić, a worka już nie dostanie. */
  async play({ part = 'gate', replay = false } = {}) {
    Object.assign(this, { walk: 0, steps: 0, angle: 0, light: 0, cat: 0, replay });
    if (part === 'gate') {
      await this.collapse();
      await this.wake();
      this.game.cut('hello', { bed: true, replay });
      return;
    }
    await this.talk();
    await this.stairs();
    this.arrive();
  }

  /** Do sali: za pierwszym razem czeka tam worek monet. */
  arrive() { if (this.replay) this.game.go('hall'); else this.game.cut('hall', { fresh: true }); }

  skip() {
    if (this.game.guest.ledger.name === null) this.game.cut('hello', { bed: true, brief: true });
    else this.arrive();
  }

  /* ---------- scenariusz ---------- */

  /** Kilka kroków w zamieci, trzy stuknięcia i śnieg z bliska. */
  async collapse() {
    audio.scene('story');
    this.blow(1);
    this.cutTo('drawGate');
    this.dark = 0;
    for (let i = 0; i < 6; i++) {
      audio.play('snow', i);
      this.to('walk', (i + 1) / 6, 560);
      await this.wait(620 + i * 45); // coraz wolniej
      if (i === 2) this.to('dizzy', 0.4, 1500);
    }
    await this.wait(250);
    await this.knocks(this.w / 2, this.h * 0.56, 560);
    this.to('dizzy', 1, 1300);
    await this.wait(1250);
    this.to('shut', 0.55, 420).then(() => this.to('shut', 0.15, 300));
    await this.wait(760);
    audio.play('fall');
    this.to('tilt', 58, 640, (u) => u * u);
    this.to('plunge', this.h * 0.5, 640, (u) => u * u);
    this.to('shut', 1, 620, (u) => u ** 3);
    await this.wait(700);
    this.dark = 1;
    this.blow(0.4);
    // ktoś otwiera, dzwoni dzwonkami i ciągnie po podłodze coś ciężkiego
    await this.wait(900);
    audio.play('creak');
    await this.wait(1050);
    this.blow(0);
    for (let i = 0; i < 3; i++) { audio.play(i ? 'drag' : 'bells'); await this.wait(420); }
    await this.wait(500);
  }

  /** Dwa mrugnięcia i ktoś, kto bardzo chciał wygrać zakład. */
  async wake() {
    Object.assign(this, { dizzy: 0.8, tilt: 0, plunge: 0, shut: 1, dark: 0 });
    audio.scene('chamber');
    this.cutTo('drawBed');
    this.joker.show.jump(1);
    this.joker.mood = 'idle';
    for (const wide of [0.62, 0.36]) {
      await this.to('shut', wide, 520);
      await this.wait(260);
      await this.to('shut', 1, 300);
      await this.wait(420);
    }
    this.to('dizzy', 0, 1100);
    await this.to('shut', 0, 700, ease.out);
    await this.wait(250);
    this.cat = 1;
    audio.play('purr');
    await this.line('bed.alive', 'happy');
    const first = await this.choose([{ id: 'where', label: 'bed.where' }, { id: 'who', label: 'bed.who' }]);
    // obie odpowiedzi padają zawsze, bo ta druga jest ważniejsza, niż wygląda
    if (first === 'where') await this.line('bed.here', 'smug');
    await this.line('bed.me', 'wink');
    if (first === 'who') await this.line('bed.here', 'smug');
  }

  async talk() {
    this.shut = 0;
    this.cat = 1;
    audio.scene('chamber');
    if (this.shot !== 'drawBed') { this.cutTo('drawBed'); this.dark = 0; this.joker.show.jump(1); await this.wait(350); }
    await this.line('bed.fool', 'idle');
    await this.line('bed.coat', 'wink');
    await this.line('bed.soup', 'smug');
    await this.line('bed.down', 'happy');
    this.joker.hush();
    await this.to('dark', 1, 450);
  }

  /** W dół po czerwonym dywanie. Żetony i muzyka coraz bliżej, a na końcu światło. */
  async stairs() {
    this.joker.vanish();
    this.cutTo('drawStairs');
    audio.scene('hall');
    this.to('dark', 0, 600);
    this.clock.run(DOWN, (u) => { this.angle = TURN * u; }, (u) => u);
    const steps = Math.floor(DOWN / 440);
    for (let i = 0; i < steps; i++) {
      audio.play('tread', i);
      const near = i / steps;
      if (Math.random() < 0.25 + near * 0.8) this.wait(120 + Math.random() * 200).then(() => audio.play('chip'));
      if (i === steps - 5) audio.play('rush');
      if (i === steps - 4) this.to('light', 1, 1500, (u) => u * u);
      await this.wait(440);
    }
  }

  /* ---------- ujęcia ---------- */

  layout() {
    const { w, h, safe } = this, narrow = w < 430;
    this.bubble = { x: Math.round(w / 2 - 26), bottom: Math.round(h * 0.58) - 16, tail: 'left', mouth: Math.round(h * 0.58) - 30 };
    this.joker.setWidth(Math.min(150, w - safe.right - this.bubble.x - (narrow ? 30 : 60)));
    this.voice = { x: Math.round(w / 2 - 80), bottom: h - 20, tail: 'down', tailAt: 70 };
  }

  drawGate(s) {
    const { w, h, game, walk, time } = this, front = this.once('front', () => ({ view: facade(w, h, Math.round(w / 2), h - Math.max(18, Math.round((h - 216) * 0.3) + 18), { tale: true }), leaf: leaf(), frame: new Surface(w, h) }));
    const { view, frame } = front, bob = game.calm ? 0 : Math.round(Math.abs(Math.sin(walk * 6 * Math.PI)) * 3);
    frame.px.set(view.art.px);
    enliven(frame, view, game.time, true);
    drawLeaves(frame, view, front.leaf, 0, game.time);
    recede(s, frame, 1 + walk, w / 2, h * 0.64 - bob);
    if (!game.calm) snowfall(s, time, { dense: 2.6, wind: 46, speed: 62 });
  }

  drawBed(s) {
    const { w, h, game: { time }, cat } = this, { art, front, at } = this.once('bed', () => chamber(w, h, 'bed'));
    s.px.set(art.px);
    drawCandles(s, at.flames, time);
    drawSteam(s, at.bowl, time);
    this.joker.draw(s, at.cx - 70, at.foot - 26, [0, 60], { clip: [0, 0, w, at.foot + 6] });
    s.blit(front, 0, 0);
    const purr = catOf(cat ? 3 : Math.sin(time * 1.9) > 0 ? 1 : 0);
    s.shadow(purr, at.cx + 43, at.top - 2).blit(purr, at.cx + 42, at.top - 4);
  }

  drawStairs(s) {
    const { w, h, game, angle } = this;
    // schody liczą się punkt po punkcie, więc wystarczy trzydzieści razy na sekundę
    const cache = this.once('stairs', () => ({ s: new Surface(w, h), at: -1 })), step = Math.floor(game.time * 30);
    if (cache.at !== step) { cache.at = step; descend(cache.s, angle, game.calm ? 0 : Math.round(Math.sin(this.shotTime * 14.3) * 1.6), game.time); }
    s.px.set(cache.s.px);
  }

  over(s) {
    if (this.shot === 'drawGate') drawHood(s, this.once('hood', () => hood(this.w, this.h)), { time: this.time, pace: this.walk * 6 });
    if (this.shot === 'drawStairs') { veil(s, this.light * 1.05, 'g4'); veil(s, this.light * 0.6, 'g5'); }
  }
}

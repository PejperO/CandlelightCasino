/*
 * Wspólny szkielet scenek. Scenariusz to zwykła funkcja async, która czeka na zegar sceny, a gdy scenka się kończy albo ktoś ją
 * pomija, zegar gaśnie i reszta scenariusza po prostu nie nadchodzi. Wszystko widać z oczu gracza, samego gracza nigdy.
 */
import { JokerActor } from '../../actors/joker.js';
import { small7 } from '../../art/font.js';
import { reel, topple, veil, drawLids } from '../../art/story/veil.js';
import { button, plaque } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { Clock, ease } from '../../core/anim.js';
import { t } from '../../i18n/index.js';
import { Surface } from '../../gfx/surface.js';
import { corner } from '../corner.js';

/** Tyle sekund kwestia zostaje na ekranie po dopisaniu: na start i za każdą literę. Kliknięcie niczego nie każe czekać. */
const LINGER = 1.1, READ = 0.028;

export class Film {
  constructor(game) {
    this.game = game;
    this.clock = new Clock();
    this.joker = new JokerActor({ tilt: 5 });
    this.me = new JokerActor(); // własne kwestie gracza: sam dymek i głos
  }

  /** Pod otwartymi ustawieniami scenka stoi. */
  get film() { return true; }

  /** Scenka zawsze trwa, także wtedy, gdy nikt niczego nie dotyka. */
  get busy() { return true; }

  enter(options = {}) {
    this.stop();
    // dark: ciemność, shut: powieki, dizzy: zawroty głowy, tilt i plunge: upadek
    Object.assign(this, { options, time: 0, shot: '', shotTime: 0, dark: 1, shut: 0, dizzy: 0, tilt: 0, plunge: 0, choice: null, puk: null });
    this.joker.vanish();
    this.me.show.jump(1);
    this.me.hush();
    this.play(options);
  }

  leave() { this.stop(); this.joker.hush(); this.me.hush(); }

  stop() { this.clock.clear(); this.next = null; this.gale = 0; }

  resize({ w, h, safe }) {
    Object.assign(this, { w, h, safe, icons: [w - 4 - safe.right, safe.top + 4] });
    this.art = {}; // rysunki ujęć powstają dopiero wtedy, gdy są potrzebne
    this.layout();
  }

  layout() {}

  /** Rysunek na ten ekran, robiony raz. */
  once(name, make) { return this.art[name] ||= make(); }

  /* ---------- słowa scenariusza ---------- */

  wait(ms) { return this.clock.wait(ms); }

  /** Płynnie zmienia którąś z wartości ujęcia. */
  to(name, value, ms, curve = ease.inOut) { const from = this[name]; return this.clock.run(ms, (u) => { this[name] = from + (value - from) * u; }, curve); }

  /** Nowe ujęcie, od razu. */
  cutTo(shot) { this.shot = shot; this.shotTime = 0; }

  /** Kwestia Bolca. Czeka, aż da się ją przeczytać albo ktoś kliknie. */
  line(key, mood = 'idle', params) { this.joker.enter(); return this.speak(this.joker, key, mood, params); }

  /** To samo, ale mówi gracz. */
  own(key, params) { return this.speak(this.me, key, 'idle', params); }

  speak(who, key, mood, params) {
    const other = who === this.me ? this.joker : this.me;
    other.hush();
    Object.assign(this, { who, said: [key, mood, params] });
    who.say(t(`story.${key}`, params), mood);
    return new Promise((done) => { this.next = done; });
  }

  /** Ta sama kwestia jeszcze raz, po zmianie języka. */
  translated() { if (this.who?.speech) { const [key, mood, params] = this.said; this.who.say(t(`story.${key}`, params), mood); this.who.typed = this.who.length; } }

  /** Wybór: lista { id, label, ramp }. Oddaje id tego, co ktoś kliknął. */
  choose(list) { return new Promise((done) => { this.choice = { list, age: 0, done: (id) => { this.choice = null; done(id); } }; }); }

  /** Trzy stuknięcia w wrota, a każde słychać i widać. */
  async knocks(x, y, gap = 520) {
    for (let i = 0; i < 3; i++) {
      this.puk = { x: x + [-34, 26, -12][i], y: y + [0, -13, -28][i], age: 0 };
      audio.play('pound');
      this.game.shake(2, 0.14);
      this.game.buzz(18);
      await this.wait(gap);
    }
  }

  /** Wiatr wieje tak długo, jak długo to trwa. force: od 0 do 1. */
  blow(force) { this.gale = force; this.gust = 0; }

  /* ---------- sterowanie ---------- */

  /** Najpierw dopisuje kwestię do końca, a potem ją zamyka. */
  nudge() {
    const { who, next } = this;
    if (!next || !who?.speech) return;
    if (who.talking) { who.typed = who.length; return; }
    this.next = null;
    next();
  }

  tap() { this.nudge(); }

  exit() { this.skip(); }

  /* ---------- klatka ---------- */

  update(dt) {
    this.time += dt;
    this.shotTime += dt;
    this.clock.update(dt);
    this.joker.update(dt);
    this.me.update(dt);
    if (this.choice) this.choice.age += dt;
    if (this.puk && (this.puk.age += dt) > 0.6) this.puk = null;
    const { who, next } = this;
    if (next && who?.speech && !who.talking && who.quiet > LINGER + who.length * READ) { this.next = null; next(); }
    if (this.gale && (this.gust -= dt) < 0) { audio.play('wind', this.gale); this.gust = 2.6 + Math.random() * 1.6; }
  }

  draw(s, ui) {
    const { game: { calm } } = this;
    if (this.dark < 1 && this.shot) {
      this[this.shot](s);
      if (!calm) { reel(s, this.time, this.dizzy); topple(s, this.tilt, Math.round(this.plunge)); }
      this.over(s);
      drawLids(s, this.shut);
    }
    veil(s, this.dark);
    this.after(s, ui);
    this.words(s, ui);
    this.controls(s, ui);
  }

  /** Coś między obrazem a powiekami, na przykład kaptur. */
  over() {}

  /** Coś nad ciemnością. */
  after() {}

  words(s, ui) {
    const { who, choice, puk } = this;
    if (puk) { const text = t('story.knock'), up = Math.round(puk.age * 9), art = this.once(`puk|${text}`, () => shout(text)); s.blit(art, puk.x - art.w / 2, puk.y - art.h / 2 - up); }
    if (who?.speech) {
      const at = who === this.me ? this.voice : this.bubble;
      who.drawSpeech(s, at, at.mouth ?? 0);
      ui.announce(who.text.replaceAll('*', ''));
      if (this.next) {
        const { width, height } = who.speech;
        ui.button('next', [at.x, at.bottom - height - 14, width + 16, height + 14], t('story.next'), () => this.nudge(), { keys: ['enter', ' '] });
        if (!who.talking && this.time % 0.9 < 0.55) for (let i = 0; i < 3; i++) s.rect(at.x + width + 6 + i, at.bottom - 6 + i, 5 - i * 2, 1, 'r3');
      }
    }
    if (choice) this.drawChoice(s, ui, choice);
  }

  /** Przyciski wyboru wjeżdżają z dołu, jeden nad drugim, na środku albo tam, gdzie każe aside. */
  drawChoice(s, ui, { list, age, done }) {
    const w = Math.max(...list.map(({ label }) => small7.measure(t(`story.${label}`)))) + 30, h = 25, x = Math.round((this.aside ?? this.w / 2) - w / 2);
    list.forEach(({ id, label, ramp = 'n' }, i) => {
      const rise = Math.round((1 - ease.out(Math.max(0, Math.min(1, (age - i * 0.08) / 0.25)))) * 40), y = this.h - 8 - Math.round(this.safe.bottom * 0.6) - (list.length - i) * (h + 3) + rise, text = t(`story.${label}`);
      s.blit(button({ w, h, ramp, label: text, small: true, ...ui.button(`choice-${id}`, [x, y, w, h], text, () => done(id), { off: rise > 6, keys: [String(i + 1), ...(i === list.length - 1 ? ['enter'] : [])] }) }), x, y);
    });
  }

  /** Ustawienia i pomijanie, w tym samym rogu co wszędzie. */
  controls(s, ui) {
    const [right, top] = this.icons, label = t('story.skip'), w = small7.measure(label) + 14, x = right - 19 - w - 3 - (this.languages ? 37 : 0);
    corner(s, ui, this.game, this.icons, { typing: true, onLanguage: this.languages ? () => this.translated() : null });
    const { hot } = ui.button('skip', [x - 1, top - 4, w + 2, 25], t('story.skipLabel'), () => this.skip(), { keys: ['escape'] });
    s.blit(plaque(w, 19, { edge: hot ? 'g4' : 'g2' }), x, top);
    small7.draw(s, label, x + 7, top + 6, hot ? 'g5' : 'i2');
  }
}

/** Komiksowe PUK. */
function shout(text) {
  const s = new Surface(small7.measure(text) + 2, 11);
  small7.draw(s, text, 1, 1, 'g5');
  return s.scale2x().outlined('n0');
}

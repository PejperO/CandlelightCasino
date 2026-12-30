/*
 * Wrota zamku na dzień dobry. Najpierw "PejperO przedstawia", potem zapalają się pochodnie i spada tytuł.
 * Dotknięcie uchyla wrota, ze środka bucha światło, a widok wjeżdża przez łuk prosto do sali. Przy okazji przeglądarka pozwala grać dźwięk.
 * Kto jest tu pierwszy raz, zaczyna od wstępu (story/prologue.js), który stoi dokładnie przed tym samym murem.
 */
import { Weather } from '../actors/weather.js';
import { bigLogo, fullLogo } from '../art/brand.js';
import { small7 } from '../art/font.js';
import { GATE_H, GATE_W, drawLeaves, enliven, facade, leaf } from '../art/hall/facade.js';
import { warmth } from '../art/hall/room.js';
import { houseLogo } from '../art/logo.js';
import { feast } from '../art/look.js';
import { drawFlame } from '../art/props.js';
import { PUMPKIN, drawBulbs } from '../art/seasons.js';
import { audio } from '../core/audio.js';
import { ease } from '../core/anim.js';
import { t } from '../i18n/index.js';
import { C, LIGHTER } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';

/** Kiedy zapalają się pochodnie i spada tytuł. */
const LIGHT_UP = 1.7;
/** Ile trwa otwieranie wrót i wjazd do środka. */
const OPEN = 1.15, RUSH = 0.95;
/** Po tylu sekundach tytuł jest już za górną krawędzią. */
const TITLE_AWAY = 0.4;
const MUTE = { button: () => ({ hot: false, down: false }), announce() {} };
const between = (from, to, at) => Math.max(0, Math.min(1, (at - from) / (to - from)));

export class Gate {
  constructor(game) {
    this.game = game;
    this.brand = bigLogo();
    this.small = fullLogo({ frame: 'g3', ink: 'g5', word: 'i3' });
    this.weather = new Weather();
    this.leaf = leaf();
    this.age = 0;
  }

  get busy() { return this.age < 2.6 || this.leaving !== null || this.weather.busy; }

  enter() { this.age = 0; this.leaving = null; this.lit = false; this.next = null; audio.scene('gate'); }

  leave() { this.inside = null; }

  resize({ w, h, safe }) {
    const cx = Math.round(w / 2), ground = h - Math.max(18, Math.round((h - 216) * 0.3) + 18);
    const view = facade(w, h, cx, ground), title = houseLogo({ snow: feast.xmas });
    Object.assign(this, { w, h, cx, safe, view, title, frame: new Surface(w, h), room: new Surface(w, h) });
    // pada przed murami, a fajerwerki widać tylko tam, gdzie jest niebo
    this.weather.resize([0, 0, w, h], view.sky, [[12, view.wall * 0.7]], { air: () => true, dense: 0.8 });
    if (this.inside) this.peek();
  }

  /** Kto grał, zanim recepcja zaczęła pytać o imię, najpierw się przedstawia. */
  go() {
    if (this.leaving !== null || this.age < 0.15) return;
    const { ledger, store } = this.game.guest;
    this.leaving = 0;
    this.lit = true;
    if (ledger.name === null && !store.get('seen')) { this.next = 'prologue'; return; }
    audio.play('gate');
    this.next = ledger.name === null ? 'hello' : 'hall';
    this.peek();
  }

  /** Scena za wrotami już stoi, ale odzywa się dopiero, gdy się do niej wejdzie. */
  peek() { this.inside = this.game.peek(this.next, { quiet: (OPEN + RUSH - (this.leaving || 0)) * 1000 }); }

  update(dt) {
    this.age += dt;
    if (!this.game.calm) this.weather.update(dt);
    if (!this.lit && this.age > LIGHT_UP) { this.lit = true; audio.play('match'); }
    if (this.leaving === null) return;
    const before = this.leaving;
    this.leaving += dt;
    if (this.next === 'prologue') { if (this.leaving > TITLE_AWAY) this.game.cut('prologue'); return; }
    this.inside.update(dt);
    if (before < OPEN && this.leaving >= OPEN) audio.play('rush');
    if (this.leaving >= OPEN + RUSH) this.game.step(this.next);
  }

  draw(s, ui) {
    const { leaving, view, cx, frame } = this, time = this.game.time, shut = leaving === null || this.next === 'prologue', open = shut ? 0 : ease.inOut(between(0.12, OPEN, leaving)), rush = shut ? 0 : between(OPEN - 0.15, OPEN + RUSH, leaving);
    frame.px.set((this.lit ? view.art : view.dim).px);
    this.drawSky(frame, time);
    drawLeaves(frame, view, this.leaf, open, time);
    drawBulbs(frame, view.lamps, time, !this.lit);
    if (!this.game.calm) this.weather.draw(frame);
    if (this.inside) { this.inside.draw(this.room, MUTE); this.flood(this.room, open); }
    if (rush > 0) this.dive(s, rush); else this.fill(s);
    const gone = between(0, 0.35, leaving ?? 0);
    if (gone < 1) this.drawTitle(s, time, gone);
    if (leaving === null) {
      const { name } = this.game.guest.ledger, text = t(this.game.hover ? 'ui.enter' : 'ui.touch'), y = this.h - 11 - Math.round(this.safe.bottom * 0.5);
      if (this.age > LIGHT_UP + 0.9 && time % 1.5 < 1) { small7.center(s, text, cx + 1, y + 1, 'n0'); small7.center(s, text, cx, y, 'i4'); }
      ui.announce(name ? t('ui.ready', { name }) : '');
    }
    ui.button('enter', [0, 0, this.w, this.h], t('ui.enter'), () => this.go(), { keys: ['enter', ' ', 'escape'] });
  }

  drawSky(s, time) {
    enliven(s, this.view, time, this.lit);
    for (const [i, [x, y]] of this.view.pumpkins.entries()) { s.blit(PUMPKIN[!this.lit ? 2 : Math.floor(time * 8 + i * 1.7) % 6 < 4 ? 0 : 1], x, y); if (this.lit) warmth(s, x + 9, y + 11, 17, 13, 0.3); }
  }

  /** Światło ze środka: najpierw oślepia, a potem wyłania się z niego sala. */
  flood(room, open) {
    const amount = 1 - between(0.35, 1, open);
    if (amount <= 0) return;
    for (let y = 0; y < room.h; y++) for (let x = 0; x < room.w; x++) if (dither(x, y, amount * 1.1)) room.px[y * room.w + x] = dither(x + 2, y + 1, amount) ? C.g5 : C.g4;
  }

  /** Front zamku, a przez światło bramy widać salę: małą, bo daleko. */
  fill(s) { this.dive(s, 0); }

  /** Wjazd: mur rośnie i ucieka na boki, a sala dochodzi do swojego rozmiaru. */
  dive(s, rush) {
    const { frame, room, w, h, cx, view: { gate: [, gy] } } = this, u = ease.inOut(rush), zoom = Math.exp(u * 2.35), cy = gy + GATE_H * 0.52, far = Math.min(1, zoom * Math.max(GATE_W / w, (GATE_H + 8) / h));
    // środek bramy zjeżdża na środek ekranu, dopiero gdy mur już prawie zniknął
    const mx = cx, my = cy + (h / 2 - cy) * u;
    for (let y = 0; y < h; y++) {
      const fy = Math.floor(cy + (y - my) / zoom), ry = Math.floor(h / 2 + (y - my) / far);
      for (let x = 0; x < w; x++) {
        const fx = Math.floor(cx + (x - mx) / zoom), c = zoom === 1 ? frame.px[Math.max(0, Math.min(h - 1, fy)) * w + x] : frame.px[Math.max(0, Math.min(h - 1, fy)) * w + Math.max(0, Math.min(w - 1, fx))];
        if (c) { s.px[y * w + x] = c; continue; }
        const rx = Math.floor(w / 2 + (x - mx) / far);
        s.px[y * w + x] = this.inside && rx >= 0 && ry >= 0 && rx < w && ry < h ? room.px[ry * w + rx] : C.n0;
      }
    }
  }

  /** gone: od 0 do 1, jak daleko napisy odjechały w górę. */
  drawTitle(s, time, gone) {
    const { cx, age, brand, small, title: { art: title, wicks }, view: { wall } } = this, away = Math.round(gone * gone * (wall + 20)), mid = Math.round(wall * 0.5) + Math.round(this.safe.top * 0.5);
    if (!this.lit || (age < LIGHT_UP + 0.18 && this.leaving === null)) {
      const wide = Math.round(brand.w * ease.out(between(0.15, 0.65, age))), x = Math.round(cx - brand.w / 2), y = mid - 20;
      const fade = between(LIGHT_UP, LIGHT_UP + 0.18, age);
      for (let j = 0; j < brand.h; j++) for (let i = 0; i < wide; i++) { const c = brand.px[j * brand.w + i]; if (c && !dither(i, j, fade)) s.set(x + i, y + j, c); }
      if (age > 0.75 && !fade) small7.center(s, t('ui.presents'), cx, y + 32, 'n0');
      return;
    }
    const drop = this.leaving === null ? between(LIGHT_UP + 0.1, LIGHT_UP + 0.6, age) : 1, fall = Math.round((1 - ease.back(drop)) * -70), room = title.h, y0 = mid - Math.round((room + 25) / 2) + 1;
    const y = y0 + 26 + fall - away, x = Math.round(cx - title.w / 2);
    s.shadow(title, x + 2, y + 4).blit(title, x, y);
    if (drop > 0.6) {
      const lx = Math.round(cx - small.w / 2), ly = y0 - away;
      plate(s, lx - 6, ly - 4, small.w + 12, 30);
      s.blit(small, lx, ly);
      small7.center(s, t('ui.presents'), cx, ly + 15, 'g4');
    }
    // błysk przechodzi po złocie; konturów nie rusza
    const sweep = ((time % 4.2) - 0.4) * 190;
    for (let j = 0; j < title.h; j++) for (let i = Math.max(0, Math.floor(sweep - j)); i < Math.min(title.w, sweep - j + 9); i++) if (title.px[j * title.w + i] > C.n5) s.set(x + i, y + j, LIGHTER[LIGHTER[s.get(x + i, y + j)]]);
    // świece zapalają się, gdy tytuł usiądzie na swoim miejscu
    if (drop === 1) wicks.forEach(([wx, wy], i) => drawFlame(s, x + wx, y + wy, time, i * 3));
  }

  tap() {}
}

/** Ciemna deska pod znakiem autora, żeby był czytelny na tle księżyca. */
const plate = (s, x, y, w, h) => s.panel(x, y, w, h, 'n0', 3).panel(x + 1, y + 1, w - 2, h - 2, 'g2', 2).panel(x + 2, y + 2, w - 4, h - 4, 'n1', 2);

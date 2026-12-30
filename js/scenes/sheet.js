/*
 * Ściąga: karta z zasadami i wypłatami wysuwa się nad stół, a gra pod spodem stoi dokładnie tam, gdzie stała.
 * Każda gra ma swoją w sheets/, a tu jest to, co wspólne: wysuwanie, przyciemnienie, krzyżyk i zamykanie.
 */
import { drawCard } from '../art/leaflet.js';
import { small7 } from '../art/font.js';
import { iconButton, plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Spring } from '../core/anim.js';
import { DARKER } from '../gfx/palette.js';
import { t } from '../i18n/index.js';

/** Tyle CSS px od bocznej krawędzi telefon może uznać dotknięcie za początek gestu Wstecz. */
const EDGE = 40;

/** Kto po tym dziedziczy, podaje place(screen), czyli układ z polem card: [x, y, w, h], i art, a gdy trzeba, to mark(), point() i links. */
export class Sheet {
  constructor(table) {
    this.table = table;
    this.open = true;
    this.age = 0;
    this.phase = table.phase;
    this.prepare();
    this.slide = new Spring(table.screen.h, { stiffness: 260, damping: 27 });
    this.slide.target = 0;
    this.resize(table.screen);
    audio.play('slide');
  }

  prepare() {}

  resize(screen) { this.at = this.place(screen); this.height = screen.h; }

  /** Karta o wymiarach size na środku ekranu. */
  place({ w, h, safe }) {
    const [cw, ch] = this.size, x = Math.round((safe.left + w - safe.right - cw) / 2), y = safe.top + Math.max(1, Math.floor((h - safe.top - Math.round(safe.bottom * 0.45) - ch) / 2));
    return { card: [x, y, cw, ch] };
  }

  get size() { return [360, 200]; }

  /** Namalowana karta. */
  get art() { return drawCard(...this.at.card.slice(2), t(`sheet.${this.table.name}.title`)); }

  get moving() { return this.slide.moving; }

  close() {
    if (!this.open) return;
    this.open = false;
    this.slide.target = this.height;
    audio.play('slide');
    this.table.studied();
  }

  update(dt) { this.age += dt; this.slide.update(dt); }

  /**
   * Stuknięcie obok karty ją chowa, ale nie przy krawędzi telefonu. Gest Wstecz zaczyna się od dotknięcia, które przeglądarka
   * najpierw oddaje stronie, więc ściąga zamknęłaby się sama, a Wstecz cofnęłoby od razu jeszcze jeden krok.
   */
  press(px, py) {
    const [x, y, w, h] = this.at.card, { game, screen } = this.table, edge = game.hover ? 0 : EDGE / screen.unit;
    if (px >= x && py >= y && px <= x + w && py <= y + h) this.point(px, py);
    else if (px >= edge && px <= screen.w - edge) this.close();
  }

  point() {}

  /** To, co na karcie się zmienia. */
  mark() {}

  /** Przyciski na karcie: { id, label, spoken, act, key }, od prawej, obok krzyżyka. */
  get links() { return []; }

  /** Dla czytnika ekranu. */
  get spoken() { return t(`sheet.${this.table.name}.title`); }

  draw(s, ui) {
    const { slide, art, at: { card: [x, top, w] } } = this, y = top + Math.round(slide.value), dark = 1.6 * Math.max(0, 1 - slide.value / this.height);
    s.tint(0, 0, s.w, s.h, DARKER, Math.min(1, dark));
    if (dark > 1) s.tint(0, 0, s.w, s.h, DARKER, dark - 1);
    s.shadow(art, x + 2, y + 4).blit(art, x, y);
    this.mark(s, x, y);
    if (!this.open) return;
    const state = ui.button('sheet-close', [x + w - 23, y + 1, 22, 22], t('sheet.closeLabel'), () => this.close(), { keys: ['escape', 't'] });
    s.blit(iconButton('clear', state), x + w - 21, y + 3);
    let right = x + w - 25;
    for (const { id, label, spoken = label, act, key } of this.links) {
      const wide = small7.measure(label) + 12, link = ui.button(id, [right - wide, y + 1, wide, 21], spoken, act, { keys: [key] });
      s.blit(plaque(wide, 15, { fill: link.hot || link.down ? 'r3' : 'r2', edge: link.hot ? 'g4' : 'g2' }), right - wide, y + 5 + (link.down ? 1 : 0));
      small7.draw(s, label, right - wide + 6, y + 9 + (link.down ? 1 : 0), link.hot ? 'g5' : 'i4');
      right -= wide + 3;
    }
  }
}

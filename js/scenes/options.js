/* Ustawienia: panel nad dowolną sceną, także w środku rozdania. Scena pod spodem żyje dalej, tylko jej przyciski milczą, a film staje. */
import { decorate } from '../art/look.js';
import { small7 } from '../art/font.js';
import { button, iconButton, plaque, switcher, tongues } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { LOUD, prefs } from '../core/prefs.js';
import { DARKER } from '../gfx/palette.js';
import { language, setLanguage, t } from '../i18n/index.js';

const W = 214, ROW = 23, TRACK = 80;
const DEAF = { button: () => ({ hot: false, down: false }), announce() {} };
/** Pełny ekran. Na iPhonie strona nie może o niego poprosić, więc tam tego wiersza nie ma. */
const full = {
  get can() { return Boolean(globalThis.document?.fullscreenEnabled); },
  get on() { return Boolean(globalThis.document?.fullscreenElement); },
  toggle() { (this.on ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }))?.catch?.(() => {}); },
};

export class Options {
  /** repaint: co zrobić, gdy zmieniły się ozdoby albo język, a sceny mają je już namalowane. */
  constructor(repaint) { Object.assign(this, { repaint, open: false, held: null, tracks: {} }); }

  show() { this.open = true; this.held = null; }

  /** Zamyka panel. Fałsz: nie był otwarty. */
  fold() { const { open } = this; this.open = false; this.held = null; return open; }

  /** Scenka czeka, aż panel się zamknie, bo inaczej uciekłaby spod niego. */
  holds(scene) { return this.open && Boolean(scene.film); }

  /** Rysuje scenę, a na niej panel, jeśli jest otwarty. */
  over(scene, s, ui) {
    this.scene = scene;
    scene.draw(s, this.open ? DEAF : ui);
    if (this.open) this.draw(s, ui, scene.game.hover);
  }

  get rows() {
    return [['language', language(), () => this.translate(), 'l'], ['music'], ['effects'], ...(full.can ? [['full', full.on, () => full.toggle(), 'f']] : []),
      ['slow', prefs.slow, () => { prefs.slow = !prefs.slow; }],
      ['festive', prefs.festive, () => { prefs.festive = !prefs.festive; decorate(); this.repaint(); }]];
  }

  /** typed: gracz ma klawiaturę, więc warto mu powiedzieć o skrócie. */
  draw(s, ui, typed) {
    const { rows } = this, h = 58 + rows.length * ROW + (typed ? 12 : 0), x = Math.round((s.w - W) / 2), y = Math.round((s.h - h) / 2);
    s.tint(0, 0, s.w, s.h, DARKER, 0.62);
    s.blit(plaque(W, h), x, y);
    small7.center(s, t('options.title'), x + W / 2, y + 9, 'g5');
    s.rect(x + 12, y + 20, W - 24, 1, 'g1');
    rows.forEach(([name, on, press, key], i) => {
      const top = y + 26 + i * ROW;
      if (!press) { this.slider(s, ui, name, x, top); return; }
      small7.draw(s, t(`options.${name}`), x + 12, top + 6, 'i3');
      if (name === 'language') { s.blit(tongues(on, ui.button('language', [x + 6, top, W - 12, ROW - 1], t('ui.language'), press, { keys: [key] })), x + W - 47, top + 1); return; }
      const label = `${t(`options.${name}Label`)}: ${t(on ? 'options.onLabel' : 'options.offLabel')}`;
      s.blit(switcher(on, ui.button(`option-${name}`, [x + 6, top, W - 12, ROW - 1], label, press, { keys: key ? [key] : [] })), x + W - 38, top + 2);
    });
    if (typed) small7.center(s, t('options.mute'), x + W / 2, y + h - 40, 'n5');
    const [bx, by] = [x + W / 2 - 40, y + h - 28];
    s.blit(button({ w: 80, h: 22, label: t('options.done'), small: true, ...ui.button('option-done', [bx, by, 80, 22], t('options.done'), () => this.fold(), { keys: ['escape', 'enter', ','] }) }), bx, by);
  }

  /** Drugi język, od razu wszędzie. Kto akurat coś mówił, mówi to jeszcze raz albo milknie. */
  translate() {
    const { scene } = this;
    setLanguage(language() === 'pl' ? 'en' : 'pl');
    this.repaint();
    if (scene.translated) scene.translated(); else scene.joker?.hush();
  }

  /** Głośność: minus, dziesięć kresek do złapania myszą i plus. */
  slider(s, ui, name, x, top) {
    const level = audio.level(name), right = x + W - 12, track = right - 21 - TRACK - 2, step = (by) => this.set(name, level + by);
    small7.draw(s, t(`options.${name}`), x + 12, top + 6, 'i3');
    const label = (way) => t(`options.${way}Label`, { what: t(`options.${name}Label`), level });
    s.blit(iconButton('minus', ui.button(`${name}-less`, [track - 24, top - 1, 21, 21], label('less'), () => step(-1), { off: !level })), track - 23, top);
    s.blit(iconButton('plus', ui.button(`${name}-more`, [right - 20, top - 1, 21, 21], label('more'), () => step(1), { off: level === LOUD })), right - 19, top);
    for (let i = 0; i < LOUD; i++) {
      const tall = 5 + i, bar = track + i * 8;
      s.rect(bar, top + 17 - tall, 7, tall, 'n0').rect(bar + 1, top + 18 - tall, 5, tall - 2, i < level ? (i < 7 ? 'g3' : 'g4') : 'n3');
    }
    this.tracks[name] = [track, top - 1, TRACK, ROW - 2];
  }

  set(name, value) {
    const level = Math.max(0, Math.min(LOUD, value));
    if (level === audio.level(name)) return;
    audio.tune(name, level);
    if (name === 'effects') audio.play('chip');
  }

  tap(x, y) {
    this.held = Object.keys(this.tracks).find((name) => { const [a, b, w, h] = this.tracks[name]; return x >= a - 3 && x < a + w + 3 && y >= b && y < b + h; }) ?? null;
    this.drag(x);
  }

  drag(x) { if (this.held) this.set(this.held, Math.ceil((x - this.tracks[this.held][0]) / 8)); }

  drop() { this.held = null; }
}

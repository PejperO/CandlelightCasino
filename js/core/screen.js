/*
 * Płótno i siatka pikseli. Piksel gry to zawsze całkowita liczba pikseli ekranu, więc nic się nie rozmywa.
 */
import { RGB } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';

/** Najmniejszy obszar, w którym układ się mieści. Od niego zależy, jak duży może być piksel. Pełne HD to równo pięć razy tyle. */
const LEAST = [384, 212];
/** Największy. Reszta ekranu zostaje ciemna, bo stół rozciągnięty na pół pokoju wygląda pusto. */
const MOST = [620, 288];

/** Rozmiar siatki dla ekranu o podanej liczbie pikseli. */
export function grid(dw, dh) {
  const pixel = Math.max(1, Math.floor(Math.min(dw / LEAST[0], dh / LEAST[1])));
  return { pixel, w: Math.min(MOST[0], Math.ceil(dw / pixel)), h: Math.min(MOST[1], Math.ceil(dh / pixel)) };
}

/** Telefon, także złożony składak. */
export const isPhone = ({ width, height }, touch) => touch && Math.min(width, height) < 600;

export class Screen {
  constructor(canvas, controls) {
    this.canvas = canvas;
    this.controls = controls;
    this.stage = canvas.parentElement;
    this.room = this.stage.parentElement;
    this.phone = false;
    this.same = 0; // ile klatek z rzędu nie poszło na ekran
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.colors = new Uint32Array(256);
    RGB.forEach(([r, g, b], i) => { this.colors[i] = (255 << 24 | b << 16 | g << 8 | r) >>> 0; });
    // wcięcia na notch i pasek domowy telefonu: gra rysuje tło pod nimi, ale nie kładzie tam przycisków
    this.probe = document.createElement('i');
    this.probe.style.cssText = 'position:absolute;inset:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    this.room.prepend(this.probe);
    // po obrocie telefonu wcięcia potrafią zmienić się później niż rozmiar, dlatego patrzymy też na nie
    const observer = new ResizeObserver(() => this.fit());
    for (const el of [this.room, this.probe]) observer.observe(el);
    // z boku na bok telefon obraca się bez zmiany rozmiaru
    for (const type of ['resize', 'orientationchange']) addEventListener(type, () => this.fit());
    window.screen.orientation?.addEventListener?.('change', () => this.fit());
    this.fit();
  }

  /** Telefon gra w poziomie. Na prawdziwą blokadę ekranu przeglądarka zgadza się co najwyżej w zainstalowanej grze, stąd obracanie w fit(). */
  hold(phone) {
    if (phone === this.phone) return;
    const { orientation } = window.screen;
    this.phone = phone;
    if (phone) orientation?.lock?.('landscape').catch(() => {}); else orientation?.unlock?.();
  }

  fit() {
    const { screen, devicePixelRatio: dpr = 1 } = window, { clientWidth, clientHeight } = this.room;
    this.hold(isPhone(screen, matchMedia('(pointer: coarse)').matches));
    // na telefonie trzymanym pionowo gra leży na boku, górą w prawo, więc wystarczy obrócić telefon tak, jak zwykle do filmu
    const turn = this.phone && clientHeight > clientWidth ? 270 : 0;
    const [cw, ch] = turn ? [clientHeight, clientWidth] : [clientWidth, clientHeight];
    const dw = Math.max(1, Math.round(cw * dpr)), dh = Math.max(1, Math.round(ch * dpr));
    const { pixel, w, h } = grid(dw, dh), unit = pixel / dpr; // piksel gry w jednostkach CSS
    const style = getComputedStyle(this.probe), inset = ['Top', 'Right', 'Bottom', 'Left'].map((side) => Math.ceil(parseFloat(style[`padding${side}`]) / unit) || 0);
    // wcięcia obracają się razem z grą; pasek domowy z boku jest tak cienki, że niczego nie zasłania
    const [top, right, bottom, left] = inset.map((_, i) => (turn && i % 2 ? 0 : inset[(i + 4 - turn / 90) % 4]));
    const key = [w, h, unit, top, right, bottom, left, turn].join();
    if (this.key === key) return;
    Object.assign(this, { key, unit, w, h, turn, safe: { top, right, bottom, left } });
    // obrót idzie wokół lewego górnego rogu, więc trzeba go jeszcze wsunąć z powrotem na ekran
    const lying = { width: `${cw}px`, height: `${ch}px`, left: `${ch}px`, top: '0', transform: 'rotate(90deg)' };
    Object.assign(this.stage.style, turn ? lying : { width: '', height: '', left: '', top: '', transform: '' });
    if (!this.surface || this.surface.w !== w || this.surface.h !== h) {
      this.surface = new Surface(w, h);
      this.canvas.width = w;
      this.canvas.height = h;
      this.image = this.ctx.createImageData(w, h);
      this.out = new Uint32Array(this.image.data.buffer);
    }
    // niepełny piksel gry wystaje po równo z obu stron, a za mały obraz stoi na środku
    const x = `${-Math.floor((w * pixel - dw) / 2) / dpr}px`, y = `${-Math.floor((h * pixel - dh) / 2) / dpr}px`;
    Object.assign(this.canvas.style, { width: `${w * unit}px`, height: `${h * unit}px`, left: x, top: y });
    Object.assign(this.controls.style, { left: x, top: y });
  }

  /**
   * Pokazuje powierzchnię; dx, dy to wstrząs ekranu. Klatka taka sama jak poprzednia nie idzie na ekran: w spokojnej chwili jest ich
   * prawie połowa, a każda wysłana kosztuje baterię. Co trzydziesta idzie mimo to, bo telefon potrafi w tle wyczyścić płótno.
   */
  present(dx = 0, dy = 0) {
    const { surface: { px }, out, colors, w, h } = this;
    let fresh = Boolean(dx || dy);
    if (fresh) {
      for (let y = 0; y < h; y++) {
        const from = Math.max(0, Math.min(h - 1, y - dy)) * w;
        for (let x = 0; x < w; x++) out[y * w + x] = colors[px[from + Math.max(0, Math.min(w - 1, x - dx))]];
      }
    } else {
      for (let i = 0; i < px.length; i++) {
        const c = colors[px[i]];
        if (out[i] !== c) { out[i] = c; fresh = true; }
      }
    }
    if (!fresh && ++this.same < 30) return;
    this.same = 0;
    this.ctx.putImageData(this.image, 0, 0);
  }

  /** Zdarzenie myszy albo palca -> punkt na siatce gry. */
  point({ clientX, clientY }) {
    const { left, right, top } = this.canvas.getBoundingClientRect(), { unit, turn } = this;
    const [x, y] = turn ? [clientY - top, right - clientX] : [clientX - left, clientY - top];
    return [x / unit, y / unit];
  }
}

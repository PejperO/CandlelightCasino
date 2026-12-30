/*
 * Płótno i siatka pikseli. Piksel gry to zawsze całkowita liczba pikseli ekranu, więc nic się nie rozmywa.
 */
import { RGB } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';

/** Najmniejszy obszar, w którym układ się mieści. Od niego zależy, jak duży może być piksel. */
const MIN = { portrait: [180, 276], landscape: [384, 212] };

/** Rozmiar siatki dla ekranu o podanej liczbie pikseli. */
export function grid(dw, dh) {
  const most = ([mw, mh]) => Math.max(1, Math.floor(Math.min(dw / mw, dh / mh)));
  // na prawie kwadratowym ekranie, na przykład na rozłożonym Foldzie, wygrywa ten układ, w którym wszystko jest większe
  const portrait = dh > dw || (dw < dh * 1.25 && most(MIN.portrait) > most(MIN.landscape));
  const pixel = most(MIN[portrait ? 'portrait' : 'landscape']);
  return { portrait, pixel, w: Math.ceil(dw / pixel), h: Math.ceil(dh / pixel) };
}

/** Telefon, także złożony składak. Tablet, rozłożony składak i komputer mają dość miejsca na układ poziomy. */
export const isPhone = ({ width, height }, touch) => touch && Math.min(width, height) < 600;

/** O ile stopni system obrócił stronę, gdy telefon leży na boku: 90 albo 270, a w pionie 0. */
export const turned = (angle) => (angle % 180 ? (angle + 360) % 360 : 0);

export class Screen {
  constructor(canvas, controls) {
    this.canvas = canvas;
    this.controls = controls;
    this.stage = canvas.parentElement;
    this.room = this.stage.parentElement;
    this.phone = false;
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

  /** Telefon trzyma pion. Na prawdziwą blokadę ekranu przeglądarka zgadza się co najwyżej w zainstalowanej grze, stąd obracanie w fit(). */
  hold(phone) {
    if (phone === this.phone) return;
    const { orientation } = window.screen;
    this.phone = phone;
    if (phone) orientation?.lock?.('portrait').catch(() => {}); else orientation?.unlock?.();
  }

  fit() {
    const { orientation, screen, devicePixelRatio: dpr = 1 } = window, { clientWidth, clientHeight } = this.room;
    this.hold(isPhone(screen, matchMedia('(pointer: coarse)').matches));
    // strona obrócona razem z telefonem obraca grę z powrotem, więc dla kogoś, kto leży na boku, nic się nie przewraca
    const turn = this.phone && clientWidth > clientHeight ? turned(orientation ?? screen.orientation?.angle ?? 0) : 0;
    const [cw, ch] = turn ? [clientHeight, clientWidth] : [clientWidth, clientHeight];
    const dw = Math.max(1, Math.round(cw * dpr)), dh = Math.max(1, Math.round(ch * dpr));
    const { portrait, pixel, w, h } = grid(dw, dh), unit = pixel / dpr; // piksel gry w jednostkach CSS
    const style = getComputedStyle(this.probe), inset = ['Top', 'Right', 'Bottom', 'Left'].map((side) => Math.ceil(parseFloat(style[`padding${side}`]) / unit) || 0);
    // wcięcia obracają się razem z grą; pasek domowy z boku jest tak cienki, że niczego nie zasłania
    const [top, right, bottom, left] = inset.map((_, i) => (turn && i % 2 ? 0 : inset[(i + 4 - turn / 90) % 4]));
    const key = [w, h, unit, top, right, bottom, left, turn].join();
    if (this.key === key) return;
    Object.assign(this, { key, unit, w, h, portrait, turn, safe: { top, right, bottom, left } });
    // obrót idzie wokół lewego górnego rogu, więc trzeba go jeszcze wsunąć z powrotem na ekran
    const lying = { width: `${cw}px`, height: `${ch}px`, left: turn === 90 ? '0' : `${ch}px`, top: turn === 90 ? `${cw}px` : '0', transform: `rotate(${-turn}deg)` };
    Object.assign(this.stage.style, turn ? lying : { width: '', height: '', left: '', top: '', transform: '' });
    if (!this.surface || this.surface.w !== w || this.surface.h !== h) {
      this.surface = new Surface(w, h);
      this.canvas.width = w;
      this.canvas.height = h;
      this.image = this.ctx.createImageData(w, h);
      this.out = new Uint32Array(this.image.data.buffer);
    }
    // niepełny piksel gry wystaje po równo z obu stron, żeby obraz był na środku
    const x = `${-Math.floor((w * pixel - dw) / 2) / dpr}px`, y = `${-Math.floor((h * pixel - dh) / 2) / dpr}px`;
    Object.assign(this.canvas.style, { width: `${w * unit}px`, height: `${h * unit}px`, left: x, top: y });
    Object.assign(this.controls.style, { left: x, top: y });
  }

  /** Pokazuje powierzchnię; dx, dy to wstrząs ekranu. */
  present(dx = 0, dy = 0) {
    const { surface: { px }, out, colors, w, h } = this;
    if (dx || dy) {
      for (let y = 0; y < h; y++) {
        const from = Math.max(0, Math.min(h - 1, y - dy)) * w;
        for (let x = 0; x < w; x++) out[y * w + x] = colors[px[from + Math.max(0, Math.min(w - 1, x - dx))]];
      }
    } else for (let i = 0; i < px.length; i++) out[i] = colors[px[i]];
    this.ctx.putImageData(this.image, 0, 0);
  }

  /** Zdarzenie myszy albo palca -> punkt na siatce gry. */
  point({ clientX, clientY }) {
    const { left, right, top, bottom } = this.canvas.getBoundingClientRect(), { unit, turn } = this;
    const [x, y] = turn === 90 ? [bottom - clientY, clientX - left] : turn === 270 ? [clientY - top, right - clientX] : [clientX - left, clientY - top];
    return [x / unit, y / unit];
  }
}

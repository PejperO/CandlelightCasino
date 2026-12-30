/* Prawdziwe ekrany, na których gra ma działać, i ich siatka pikseli. */
import { grid } from '../js/core/screen.js';

/** [nazwa, szerokość CSS, wysokość CSS, gęstość, wcięcia w CSS px]. Paski przeglądarki zabierają część wysokości. */
export const DEVICES = [
  ['pełne HD', 1920, 1080, 1], ['pełne HD w oknie', 1920, 950, 1], ['laptop 1440', 1440, 780, 2], ['laptop 1366', 1366, 650, 1], ['laptop 16:10', 1512, 982, 2],
  ['małe okno', 1024, 600, 1], ['okno na pół ekranu', 960, 1000, 1], ['2560x1440', 2560, 1330, 1], ['ultrapanorama', 2560, 1080, 1], ['4K', 3840, 2160, 1],
  ['tablet poziom', 1024, 698, 2], ['tablet pion', 768, 954, 2],
  ['iPhone 14 na boku', 844, 340, 3, { left: 47, right: 47 }], ['iPhone SE na boku', 667, 331, 2], ['Pixel 7 na boku', 915, 360, 2.625], ['iPhone 14 w pionie', 390, 664, 3],
];

/** Komputer z myszą: na przyciskach są litery skrótów. */
export const mouse = ([name]) => /laptop|HD|okno|ultra|2560|4K/.test(name);

/** Ekran na niby, taki sam jak w js/core/screen.js. Telefon w pionie gra obrócony na bok. */
export function screenOf([, cw, ch, dpr, inset = {}]) {
  const turned = ch > cw && cw < 600, [aw, ah] = turned ? [ch, cw] : [cw, ch], { pixel, w, h } = grid(Math.round(aw * dpr), Math.round(ah * dpr)), unit = pixel / dpr;
  const safe = Object.fromEntries(['top', 'right', 'bottom', 'left'].map((side) => [side, Math.ceil((inset[side] || 0) / unit)]));
  return { w, h, unit, key: [w, h, ...Object.values(safe)].join(), safe };
}

/* Prawdziwe ekrany, na których gra ma działać, i ich siatka pikseli. */
import { grid } from '../js/core/screen.js';

/** [nazwa, szerokość CSS, wysokość CSS, gęstość, wcięcia w CSS px]. W Safari i Chrome paski zabierają część wysokości. */
export const DEVICES = [
  ['iPhone SE Safari', 375, 553, 2], ['iPhone SE pełny', 375, 667, 2], ['iPhone 13 mini', 375, 629, 3], ['iPhone 14 Safari', 390, 664, 3],
  ['iPhone 14 z ekranu głównego', 390, 844, 3, { top: 47, bottom: 34 }], ['iPhone 15 Pro Safari', 393, 659, 3], ['iPhone 15 Pro z ekranu głównego', 393, 852, 3, { top: 59, bottom: 34 }],
  ['iPhone Pro Max', 430, 739, 3], ['iPhone Pro Max z ekranu głównego', 430, 932, 3, { top: 59, bottom: 34 }],
  ['Pixel 7', 412, 732, 2.625], ['Pixel 7 pełny', 412, 915, 2.625, { top: 30 }], ['Galaxy S', 360, 612, 3], ['Galaxy S pełny', 360, 800, 3], ['mały Android', 360, 560, 2], ['stary mały', 320, 460, 2], ['Fold złożony', 344, 740, 3], ['Fold otwarty', 690, 829, 2.5],
  ['tablet pion', 768, 954, 2], ['okno na pół ekranu', 960, 1000, 1],
  ['iPhone Duo złożony', 382, 580, 3], ['iPhone Duo rozłożony', 669, 867, 3], ['Fold prawie kwadratowy', 750, 700, 2.625],
  // telefon położony na boku trzyma pion, tylko jest węższy, bo paski przeglądarki stoją obok, a nie nad grą
  ['iPhone 14 na boku', 340, 844, 3, { top: 47, bottom: 47 }],
];
export const WIDE = [
  ['laptop 1440', 1440, 780, 2], ['laptop 1366', 1366, 650, 1], ['pełne HD', 1920, 950, 1], ['małe okno', 1024, 600, 1], ['tablet poziom', 1024, 698, 2],
  ['najmniejszy poziom', 844, 340, 3, { left: 47, right: 47 }], ['iPhone Duo rozłożony poziomo', 951, 585, 3], ['ultrapanorama', 2560, 1080, 1],
];

/** Komputer z myszą: na przyciskach są litery skrótów. */
export const mouse = ([name]) => /laptop|HD|okno|ultra/.test(name);

/** Ekran na niby, taki sam jak w js/core/screen.js. */
export function screenOf([, cw, ch, dpr, inset = {}]) {
  const { portrait, pixel, w, h } = grid(Math.round(cw * dpr), Math.round(ch * dpr)), unit = pixel / dpr;
  const safe = Object.fromEntries(['top', 'right', 'bottom', 'left'].map((side) => [side, Math.ceil((inset[side] || 0) / unit)]));
  return { w, h, portrait, unit, key: [w, h, ...Object.values(safe)].join(), safe };
}

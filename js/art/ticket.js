/* Prezenty od Bolca: zdrapka jako ikona na stole i duża karta z trzema polami, a do tego karta stałego gościa z pieczątkami. */
import { DARKER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { royal10, small7 } from './font.js';
import { pip } from './suits.js';
import { cached } from './ui.js';

const STAR = Surface.from(`
...O...
...O...
OOOWOOO
.OWWWO.
..OWO..
.OO.OO.
.O...O.`, { O: 'g5', W: 'g4' });

/** Bilecik z perforacją, 28x19. */
export const TICKET_ICON = (() => {
  const s = new Surface(28, 19);
  s.panel(0, 0, 28, 19, 'n0', 2).panel(1, 1, 26, 17, 'g2', 1).panel(1, 1, 25, 16, 'g4', 1).rect(3, 3, 22, 13, 'r2').rect(3, 3, 22, 1, 'r1');
  for (let y = 3; y < 16; y += 2) s.set(9, y, 'g3');
  s.blit(pip('spade', 'g4'), 3, 6, { clip: [3, 3, 6, 13] }).blit(STAR, 14, 6);
  // wcięcia na bokach jak w prawdziwym bilecie
  for (const y of [5, 9, 13]) for (const x of [0, 27]) s.set(x, y, 0).set(x, y + 1, 0);
  return s;
})();

/** Wysokość niskiego licznika, który leży pod zdrapką. */
export const LOW = 13;

/** Zapas zdrapek: jedna na drugiej i liczba w rogu, najwyżej 99+. Pierwsza leży w lewym dolnym rogu rysunku. */
export function ticketStack(n) {
  if (n < 2) return TICKET_ICON;
  const text = n > 99 ? '99+' : String(n), deep = Math.min(3, n) - 1, { w, h } = TICKET_ICON, plate = small7.measure(text) + 7;
  return cached(`stack|${deep}|${text}`, () => {
    const s = new Surface(w + deep * 2 + plate - 8, h + deep * 2);
    for (let i = deep; i >= 0; i--) s.blit(TICKET_ICON, i * 2, s.h - h - i * 2, { map: i ? DARKER : null });
    s.panel(s.w - plate, 0, plate, 12, 'n0', 2).panel(s.w - plate + 1, 1, plate - 2, 10, 'g4', 1).panel(s.w - plate + 2, 2, plate - 4, 8, 'n1', 0);
    small7.draw(s, text, s.w - plate + 4, 3, 'g5');
    return s;
  });
}

/** Tusz na karcie stałego gościa: każdy znak karciany ma swój. */
const INKS = [['spade', 'n3'], ['heart', 'r3'], ['club', 'e3'], ['diamond', 'b3']];

/** Pieczątka 21x21 ze znakiem karcianym, przybita trochę krzywo i nie wszędzie dociśnięta. */
export function seal(i) {
  return cached(`seal|${i}`, () => {
    const s = new Surface(21, 21), [suit, ink] = INKS[i % 4];
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const r = Math.hypot(x - 10, y - 10); if ((r <= 10.2 && r > 8.5) || (r <= 7.4 && r > 6.6 && (x + y) % 2)) s.set(x, y, ink); }
    s.blit(pip(suit, ink), 7, 7);
    for (let n = 0; n < 9; n++) s.set((n * 7 + i * 5) % 21, (n * 11 + i * 3) % 21, 0);
    return s.rotated([-12, 9, -6, 14, -9, 7, -4][i % 7]);
  });
}

/**
 * Licznik do następnej zdrapki: ile rozdań zostało, a pod spodem pasek. felt: nadruk na suknie, inaczej tabliczka na ścianie.
 * low: niższy, na miejsce pod zdrapką, która już czeka. fresh: właśnie coś doszło.
 */
export function ticketSlot(text, part, { felt, low = false, fresh = false }) {
  const w = TICKET_ICON.w + 2, h = low ? LOW : TICKET_ICON.h, full = Math.round((w - 6) * part), [edge, back, rail, ink] = felt ? ['e4', 'e0', 'e2', 'e5'] : ['n4', 'n0', 'n2', 'i1'];
  return cached(`slot|${text}|${full}|${felt}|${low}|${fresh}`, () => {
    const s = new Surface(w, h), thick = low ? 1 : 2, y = h - (low ? 3 : 5);
    s.panel(0, 0, w, h, fresh ? 'g3' : edge, 2).panel(1, 1, w - 2, h - 2, back, 1).rect(3, y, w - 6, thick, rail).rect(3, y, full, thick, 'g3');
    if (full) s.rect(2 + full, y, 1, thick, 'g5');
    for (const notch of low ? [5] : [5, 9, 13]) for (const x of [0, w - 1]) s.set(x, notch, 0).set(x, notch + 1, 0);
    small7.center(s, text, w / 2, low ? 2 : 4, fresh ? 'g5' : ink);
    return s;
  });
}

/** Folia: złoto w skośne pasy ze znakami kart. */
export function foil(w, h, seed = 0) {
  return cached(`foil|${w}|${h}|${seed}`, () => {
    const s = new Surface(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) s.set(x, y, (x + y + seed) % 9 < 2 ? 'g4' : (x + y * 3) % 5 === 0 ? 'g2' : 'g3');
    const suits = ['spade', 'heart', 'club', 'diamond'];
    for (let row = 0, n = seed; row * 13 < h; row++) for (let x = (row & 1 ? 4 : 11); x < w - 4; x += 15) s.blit(pip(suits[n++ % 4], 'g1'), x, row * 13 + 4);
    return s.rect(0, 0, w, 1, 'g5').rect(0, h - 1, w, 1, 'g1').rect(w - 1, 0, 1, h, 'g2');
  });
}

/** Karta z pustymi polami; fields: [x, y, w, h] względem karty, ramp: kolor tła. */
export function paper(w, h, title, sub, fields, ramp = 'r') {
  return cached(`ticket|${w}|${h}|${title}|${sub}|${ramp}`, () => {
    const s = new Surface(w, h);
    s.panel(0, 0, w, h, 'n0', 4).panel(1, 1, w - 2, h - 2, 'g2', 3).panel(1, 1, w - 3, h - 3, 'g4', 3).panel(3, 3, w - 6, h - 6, 'n0', 2);
    for (let y = 4; y < h - 4; y++) {
      for (let x = 4; x < w - 4; x++) {
        const u = (x + y) % 10, v = (((x - y) % 10) + 10) % 10;
        s.set(x, y, u === 0 && v === 0 ? 'g1' : ramp + (u === 0 || v === 0 ? 1 : 2));
      }
    }
    // perforacja na bokach
    for (let y = 9; y < h - 8; y += 7) for (const x of [0, w - 3]) s.rect(x, y, 3, 3, 0);
    for (let y = 8; y < h - 8; y += 7) { s.rect(3, y, 1, 5, 'n0').rect(w - 4, y, 1, 5, 'n0'); }
    s.panel(12, 7, w - 24, 23, 'n0', 2).panel(13, 8, w - 26, 21, ramp + 0, 1);
    s.blit(STAR, 18, 12).blit(STAR, w - 25, 12);
    royal10.center(s, title, w / 2, 11, 'n0');
    royal10.center(s, title, w / 2, 10, 'g4');
    small7.center(s, sub, w / 2, 21, 'i2');
    for (const [x, y, fw, fh] of fields) s.panel(x - 2, y - 2, fw + 4, fh + 4, 'n0', 2).panel(x - 1, y - 1, fw + 2, fh + 2, 'g2', 1).rect(x, y, fw, fh, 'i3').rect(x, y, fw, 1, 'i2');
    return s;
  });
}

/* Chorągiewki na wydarzenie: sznurek przy stole i proporce, które zostają po każdym zaliczonym. */
import { Surface } from '../gfx/surface.js';
import { cached } from './ui.js';

const DYES = [['r3', 'r2'], ['g4', 'g2'], ['b3', 'b2'], ['e4', 'e2']];

/** Sznurek z chorągiewkami, szeroki na w i lekko obwisły. */
export function bunting(w) {
  return cached(`bunting|${w}`, () => {
    const s = new Surface(w, 11), sag = (x) => Math.round(3 * Math.sin((Math.PI * x) / (w - 1))), count = Math.floor((w - 2) / 6), from = Math.round((w - count * 6) / 2);
    for (let i = 0; i < count; i++) {
      const [light, dark] = DYES[i % DYES.length], x = from + i * 6, y = sag(x + 2) + 1;
      for (let j = 0; j < 5; j++) { const cut = Math.ceil(j / 2); s.rect(x + cut, y + j, 5 - cut * 2, 1, light).set(x + 4 - cut, y + j, dark); }
    }
    const out = s.outlined('n0');
    for (let x = 0; x < w; x++) out.set(x + 1, sag(x) + 1, 'i2');
    return out;
  });
}

const DYE = { roulette: 0, craps: 1, blackjack: 2, fortune: 3, holdem: 0, bandit: 1, baccarat: 2 };
/** Proporzec z wydarzenia przy danym stole, 9x13. won: zdobyty, now: właśnie się o niego gra. */
export function pennant(game, won, now = false) {
  return cached(`pennant|${game}|${won}|${now}`, () => {
    const s = new Surface(9, 13), [light, dark] = won ? DYES[DYE[game]] : ['n3', 'n2'], edge = now ? 'g4' : won ? 'n0' : 'n4';
    s.rect(0, 0, 9, 1, won || now ? 'g3' : 'n4');
    for (let y = 1; y < 13; y++) { const cut = y > 8 ? y - 8 : 0; s.rect(0, y, 9, 1, light).rect(5, y, 4, 1, dark).set(0, y, edge).set(8, y, edge); if (cut) s.rect(4 - cut + 1, y, cut * 2 - 1, 1, 0); }
    if (won) s.rect(3, 3, 3, 3, 'g5').set(4, 2, 'g5').set(4, 6, 'g5');
    return s;
  });
}

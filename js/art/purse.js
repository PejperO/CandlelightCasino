/* Licznik monet: obracająca się moneta, kwota i cienki pasek drogi do następnej zdrapki. */
import { brief, money } from '../game/talk.js';
import { remap } from '../gfx/palette.js';
import { COIN } from './chips.js';
import { royal10 } from './font.js';
import { plaque } from './ui.js';

/** Monety testera są srebrne, żeby na każdym zrzucie było widać, że nie wzięły się z gry. */
const SILVER = remap({ g0: 'n1', g1: 'n2', g2: 'n4', g3: 'n5', g4: 'i3', g5: 'i4' });

/** pop: sprężyna, która podrzuca licznik, gdy coś wpada, part: jaka część drogi do zdrapki już za nami, silver: portfel testera. */
export function drawPurse(s, x, y, amount, { part = null, time = 0, pop = null, silver = false } = {}) {
  const text = (amount < 1e9 ? money : brief)(amount), w = royal10.measure(text) + 24, up = pop ? Math.round(Math.max(-1, Math.min(3, pop.value))) : 0;
  s.blit(plaque(w, 21), x, y - up, { map: silver ? SILVER : null });
  s.blit(COIN[pop?.moving ? Math.floor(time * 14) % 4 : 0], x + 5, y + 5 - up, { map: silver ? SILVER : null });
  royal10.draw(s, text, x + 17, y + 5 - up, 'n0');
  royal10.draw(s, text, x + 17, y + 4 - up, pop?.moving ? (silver ? 'i4' : 'g5') : silver ? 'i3' : 'g4');
  if (part === null) return;
  const full = w - 8, done = Math.round(full * part);
  s.rect(x + 4, y + 17 - up, full, 1, 'n0').rect(x + 4, y + 17 - up, done, 1, 'g3');
  if (done) s.set(x + 3 + done, y + 17 - up, 'g5');
}

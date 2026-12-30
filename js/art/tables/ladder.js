/* Hold'em na suknie: drabinka wypłat i dwa pola na żetony. */
import { Surface } from '../../gfx/surface.js';
import { small7 } from '../font.js';
import { cached } from '../ui.js';

const LINE = 11;
export const LADDER_H = 6 * LINE + 21;

/** Tabliczka z wypłatami. rows: [[nazwa, ile razy ante], ...] od najlepszego, lit: który wiersz świeci. */
export function drawLadder(s, x, y, w, title, rows, lit = -1, time = 0, map = null) {
  s.blit(cached(`ladder|${w}|${title}|${rows}`, () => {
    const art = new Surface(w, LADDER_H).panel(0, 0, w, LADDER_H, 'n0', 2).panel(1, 1, w - 2, LADDER_H - 2, 'w4', 1).panel(2, 2, w - 4, LADDER_H - 4, 'w2', 1).rect(3, LADDER_H - 4, w - 6, 1, 'w1').rect(4, 14, w - 8, LADDER_H - 19, 'n0').rect(5, 15, w - 10, LADDER_H - 21, 'n1');
    small7.center(art, title, w / 2, 5, 'w0');
    small7.center(art, title, w / 2, 4, 'g4');
    rows.forEach(([name, times], i) => { small7.draw(art, name, 8, 17 + i * LINE, i < 5 ? 'i3' : 'i2'); small7.draw(art, `${times}:1`, w - 8 - small7.measure(`${times}:1`), 17 + i * LINE, i < 3 ? 'g4' : 'g3'); });
    return art;
  }), x, y, { map });
  if (lit < 0) return;
  const [name, times] = rows[lit], ry = y + 15 + lit * LINE;
  s.rect(x + 5, ry, w - 10, LINE - 1, time % 1 < 0.6 ? 'r3' : 'r2').rect(x + 5, ry, w - 10, 1, 'r4');
  small7.draw(s, name, x + 8, ry + 2, 'g5');
  small7.draw(s, `${times}:1`, x + w - 8 - small7.measure(`${times}:1`), ry + 2, 'g5');
}

/** Kółko na żetony nadrukowane na suknie, z nazwą nad nim, żeby żetony jej nie zasłoniły. */
export function drawCircle(s, cx, cy, name, ink, { lit = false } = {}) {
  const color = lit ? 'g4' : ink;
  for (let y = -15; y <= 15; y++) for (let x = -23; x <= 23; x++) { const d = (x / 23) ** 2 + (y / 15) ** 2; if (d <= 1.02 && d > 0.87) s.set(cx + x, cy + y, color); }
  small7.center(s, name, cx, cy - 25, color);
}

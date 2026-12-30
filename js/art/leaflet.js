/* Karta z zasadami: aksamit w złotej ramie, a na niej tabelki i krótkie akapity. Z tych klocków składają się ściągi trzech gier. */
import { Surface } from '../gfx/surface.js';
import { royal10, small7 } from './font.js';
import { pip } from './suits.js';
import { cached, suitsRow } from './ui.js';

/** Pusta karta z tytułem. */
export function drawCard(w, h, title) {
  return cached(`leaflet|${w}|${h}|${title}`, () => {
    const s = new Surface(w, h);
    s.panel(0, 0, w, h, 'n0', 4).panel(1, 1, w - 2, h - 2, 'g2', 3).panel(1, 1, w - 3, h - 3, 'g4', 3).panel(3, 3, w - 6, h - 6, 'n0', 2).panel(4, 4, w - 8, h - 8, 'n1', 1);
    royal10.draw(s, title, 10, 9, 'n0');
    const end = royal10.draw(s, title, 10, 8, 'g4');
    return s.blit(suitsRow(), end + 7, 10);
  });
}

/** Nagłówek części z linią do końca kolumny. */
export function heading(s, text, x, y, w) {
  const from = small7.draw(s, text, x, y, 'g3') + 4;
  s.rect(from, y + 3, x + w - from, 1, 'n3');
  return y + 12;
}

/** Akapity z małym znakiem karcianym na początku. Zwraca y pod ostatnim. */
export function notes(s, texts, x, y, w, ink = 'i3') {
  texts.forEach((text, i) => {
    s.blit(pip(['spade', 'heart', 'club', 'diamond'][i % 4], i % 2 ? 'r4' : 'i1'), x, y);
    for (const line of small7.wrap(text, w - 11)) { small7.draw(s, line, x + 11, y, ink); y += 9; }
    y += 3;
  });
  return y;
}

/** Wiersz tabelki: napis po lewej i kolumny wyrównane do prawej: [[tekst, prawa krawędź, kolor], ...]. */
export function row(s, label, x, y, w, cells, { ink = 'i3', lit = false } = {}) {
  if (lit) s.panel(x - 3, y - 2, w + 6, 11, 'r2', 1).rect(x - 2, y - 2, w + 4, 1, 'r3');
  small7.draw(s, label, x, y, lit ? 'g5' : ink);
  for (const [text, right, color = 'g4'] of cells) small7.draw(s, text, x + right - small7.measure(text), y, lit ? 'g5' : color);
  return y + 10;
}

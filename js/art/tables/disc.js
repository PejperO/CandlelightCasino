/* Żeton na polu: mały krążek z kwotą, w kolorze najwyższego nominału, jaki się w niej mieści. */
import { Surface } from '../../gfx/surface.js';
import { CHIPS } from '../chips.js';
import { tiny5 } from '../font.js';
import { cached } from '../ui.js';

const spell = (n) => (n >= 1e9 ? '' : n >= 1e6 ? `${Math.floor(n / 1e6)}M` : n >= 1e4 ? `${Math.floor(n / 1e3)}k` : n >= 1e3 ? `${Math.floor(n / 100) / 10}k` : String(n));

/** Krążek 15x14 z kwotą, a pod większą kwotą drugi żeton. */
export function disc(amount) {
  return cached(`disc|${amount}`, () => {
    const chip = CHIPS.findLast(({ value }) => value <= amount) || CHIPS[0], { edge, dark, light, face, spot, text } = chip, label = spell(amount), w = Math.max(13, tiny5.measure(label) + 4), s = new Surface(w, 14);
    s.panel(0, 1, w, 13, 'n0', 5).panel(1, 3, w - 2, 10, dark, 5).panel(0, 0, w, 12, 'n0', 5).panel(1, 1, w - 2, 10, edge, 4).rect(4, 1, w - 8, 1, light);
    for (const [x, y, dx, dy] of [[1, 5, 2, 2], [w - 3, 5, 2, 2], [Math.round(w / 2) - 1, 1, 2, 1], [Math.round(w / 2) - 1, 10, 2, 1]]) s.rect(x, y, dx, dy, spot);
    s.panel(2, 2, w - 4, 8, face, 3).rect(2, 4, w - 4, 4, face);
    const x = Math.round((w - tiny5.measure(label)) / 2);
    tiny5.draw(s, label, x, 4, 'n0');
    tiny5.draw(s, label, x, 3, text === 'n0' ? 'n0' : text);
    return s;
  });
}

/* Naklejka „cześć, mam na imię": duża do wypełnienia przy wejściu i mała na teczkę. Do tego klawisze jak ze starej maszyny do pisania. */
import { DARKER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { royal10, small7 } from './font.js';
import { seal } from './ticket.js';
import { cached } from './ui.js';

/** Wielkość dużej naklejki. */
export const TAG = { w: 136, h: 49 };
/** Pieczątka recepcji i miejsce na jej środek. Leży pod literami, więc nie zasłania długich imion. */
export const MARK = { art: seal(1), x: TAG.w - 15, y: TAG.h - 13 };
/** Miejsce na imię: x, y, szerokość, wysokość. */
const FIELD = [4, 17, 128, 28];

/** Imię jak napisane markerem: dwa razy większe, jeśli się zmieści. */
function marker(name) {
  const text = name.toUpperCase(), w = royal10.measure(text), s = new Surface(w, 15); // nad literą jest miejsce na kreskę, a pod nią na ogonek
  royal10.draw(s, text, 0, 3, 'b2');
  return w * 2 <= FIELD[2] - 14 ? s.scale2x() : s;
}

/** Duża naklejka. head i sub: dwa napisy na czerwonym pasku, cursor: czy widać kreskę, w której pojawi się następna litera, sealed: z pieczątką. */
export function nametag(name, head, sub, { cursor = false, sealed = false } = {}) {
  return cached(`nametag|${name}|${head}|${sub}|${cursor}|${sealed}`, () => {
    const { w, h } = TAG, [x, y, fw, fh] = FIELD, s = new Surface(w, h), text = marker(name || ' ');
    s.panel(0, 0, w, h, 'n0', 5).panel(1, 1, w - 2, h - 2, 'r3', 4).panel(2, 2, w - 4, 1, 'r4', 1).rect(x, y - 1, fw, 1, 'r2');
    const all = royal10.measure(head) + 6 + small7.measure(sub), left = Math.round((w - all) / 2);
    royal10.draw(s, head, left, 6, 'r1');
    royal10.draw(s, head, left, 5, 'i4');
    small7.draw(s, sub, left + royal10.measure(head) + 6, 7, 'i3');
    s.rect(x, y, fw, fh, 'i4').rect(x, y + fh - 1, fw, 1, 'i2').rect(x + fw - 1, y, 1, fh, 'i3');
    const from = Math.round(x + (fw - (name ? text.w : 0)) / 2), big = text.h > 15 || !name, top = y + Math.round((fh - (big ? 30 : 15)) / 2);
    if (sealed) s.blit(MARK.art, MARK.x - MARK.art.w / 2, MARK.y - MARK.art.h / 2);
    s.blit(text, from, top, { clip: FIELD });
    if (cursor) s.rect(from + (name ? text.w + (big ? 3 : 2) : -1), top + (big ? 6 : 3), 2, big ? 20 : 10, 'r3');
    return s;
  });
}

const PENCIL = Surface.from(`
......kk.
.....kqrk
....kYkrk
...kYWYk.
..kYWYk..
.kYWYk...
kLYYk....
kkLk.....
kkk......`, { k: 'n0', q: 'r4', r: 'r3', Y: 'g3', W: 'g4', L: 'i3' });

/** Mała naklejka na teczkę, z ołówkiem, bo imię można zmienić. empty: napis, gdy gość woli zostać bez imienia. */
export function sticker(name, w, empty, { hot = false, down = false } = {}) {
  return cached(`sticker|${name}|${w}|${empty}|${hot}|${down}`, () => {
    const s = new Surface(w, 20), text = (name || '').toUpperCase();
    s.panel(0, 0, w, 20, 'n0', 2).panel(1, 1, w - 2, 18, hot ? 'r4' : 'r3', 1).rect(3, 3, w - 6, 14, 'i4').rect(3, 16, w - 6, 1, 'i2');
    if (name) royal10.center(s, text, (w - 14) / 2 + 1, 5, 'b2'); else small7.center(s, empty, (w - 14) / 2 + 1, 6, 'i1');
    s.blit(PENCIL, w - 15, 5);
    return down ? new Surface(w, 20).blit(s, 0, 0, { map: DARKER }) : s;
  });
}

/** Strzałka w lewo ze znakiem kasowania. */
const ERASE = Surface.from(`
....#######
...########
..##.###.##
.####.#.###
######.####
.####.#.###
..##.###.##
...########
....#######`, { '#': 'i4' });

/** Klawisz. tone: plain dla liter, extra dla polskich znaków, erase dla kasowania. */
export function key(w, h, letter, { hot = false, down = false } = {}, tone = 'plain') {
  return cached(`key|${w}|${h}|${letter}|${hot}|${down}|${tone}`, () => {
    const s = new Surface(w, h), top = down ? 2 : 0, face = h - 3, red = tone === 'erase';
    const [lip, fill, light, ink] = red ? ['r1', hot ? 'r3' : 'r2', 'r4', 'i4'] : tone === 'extra' ? ['w2', hot ? 'i3' : 'i2', 'i3', 'n1'] : ['i0', hot ? 'i4' : 'i3', 'i4', 'n1'];
    s.panel(0, top, w, h - top, 'n0', 2).panel(1, top + 1, w - 2, h - top - 2, lip, 1).panel(1, top + 1, w - 2, face - 2, fill, 1).rect(2, top + 1, w - 4, 1, light);
    const mid = top + Math.floor((face - 10) / 2) + 1;
    if (red) s.blit(ERASE, Math.round((w - ERASE.w) / 2), mid); else royal10.center(s, letter.toUpperCase(), w / 2, mid, ink);
    return s;
  });
}

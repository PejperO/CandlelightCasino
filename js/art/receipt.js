/* Paragon z kasyna: papier, pieczątka z oceną, miniaturowe karty i wykres monet. */
import { C } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { royal10, small7 } from './font.js';
import { scale3x } from './logo.js';
import { random } from './room.js';
import { cached } from './ui.js';

/** Pasek papieru; ends: postrzępiony brzeg u góry i na dole. */
export function strip(w, h, { top = true, bottom = true } = {}) {
  const s = new Surface(w, h);
  s.rect(0, 0, w, h, 'i3').rect(0, 0, 1, h, 'i4').rect(w - 2, 0, 2, h, 'i2');
  for (let x = 0; x < w; x++) {
    const tooth = Math.abs((x % 8) - 4);
    if (top) s.rect(x, 0, 1, tooth, 0).set(x, tooth, 'i4');
    if (bottom) s.rect(x, h - tooth, 1, tooth, 0).set(x, h - tooth - 1, 'i1');
  }
  return s;
}

/** Papier z nagłówkiem, zwykle z nazwą kasyna. */
export function letterhead(w, h, title = 'CANDLELIGHT CASINO') {
  const s = strip(w, h, { bottom: false });
  small7.center(s, title, w / 2, 9, 'i0');
  return s.rect(8, 19, w - 16, 1, 'i1');
}

/** Znaczek „i” w kółku, zwykły i najechany: stuknij, a Bolec wyjaśni. */
export const INFO = ['b3', 'r3'].map((ink) => Surface.from(['..bbbbb..', '.bbbbbbb.', 'bbbbibbbb', 'bbbbbbbbb', 'bbbiibbbb', 'bbbbibbbb', 'bbbiiibbb', '.bbbbbbb.', '..bbbbb..'], { b: ink, i: 'i4' }));

/** Wiersz rachunku: nazwa, kropki i wartość dosunięta do prawej. mark: znaczek zaraz za nazwą. */
export function entry(s, y, label, value, ink = 'n2', right = 118, mark = null) {
  const text = String(value), end = right - small7.measure(text), wide = small7.measure(label);
  small7.draw(s, label, 9, y, 'n3');
  if (mark) s.blit(mark, 12 + wide, y - 1);
  small7.draw(s, text, end, y, ink);
  for (let dot = 12 + wide + (mark ? mark.w + 3 : 0); dot < end - 3; dot += 3) s.set(dot, y + 6, 'i1');
}

/** Wygrane, remisy i przegrane jako pasek. */
export function score(s, x, y, { wins, pushes, losses }) {
  const full = 109, all = Math.max(1, wins + pushes + losses), at = (n) => x + Math.round((n / all) * full);
  // dopóki nic nie zagrano, zostaje sama ramka
  s.rect(x, y, full, 11, 'n2');
  if (!(wins + pushes + losses)) s.rect(x + 1, y + 1, full - 2, 9, 'i2');
  let sum = 0;
  for (const [n, color, lit] of [[wins, 'e3', 'e4'], [pushes, 'i0', 'i1'], [losses, 'r3', 'r4']]) {
    const from = at(sum), wide = at(sum += n) - from, text = String(n);
    if (n) s.rect(from, y + 1, wide, 9, color).rect(from, y + 1, wide, 1, lit);
    if (n && wide > small7.measure(text) + 3) small7.center(s, text, from + wide / 2, y + 2, 'i4');
  }
}

const SUIT = {
  spade: ['..#..', '.###.', '#####', '#####', '..#..'],
  heart: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  diamond: ['..#..', '.###.', '#####', '.###.', '..#..'],
  club: ['.###.', '.###.', '#####', '#####', '..#..'],
};

/** Karta 12x17 do listy rąk. */
export function miniCard({ rank, suit }) {
  return cached(`mini|${rank}|${suit}`, () => {
    const ink = suit === 'heart' || suit === 'diamond' ? 'r3' : 'n1', s = new Surface(12, 17);
    s.panel(0, 0, 12, 17, 'n1', 1).panel(1, 1, 10, 15, 'i4', 1).rect(1, 15, 10, 1, 'i2');
    if (rank === '10') { s.rect(2, 2, 1, 7, ink); s.blit(Surface.from(['.##.', '#..#', '#..#', '#..#', '#..#', '#..#', '.##.'], { '#': ink }), 4, 2); s.set(8, 2, 0).rect(8, 3, 1, 5, ink).set(8, 2, 'i4'); } else small7.center(s, rank, 6, 2, ink);
    return s.blit(Surface.from(SUIT[suit], { '#': ink }), 4, 10);
  });
}

/** Rząd kart, który w razie potrzeby się ściska. Zwraca szerokość. */
export function miniHand(s, cards, x, y, room) {
  const step = cards.length < 2 ? 0 : Math.min(11, Math.floor((room - 12) / (cards.length - 1)));
  cards.forEach((card, i) => s.blit(miniCard(card), x + i * step, y));
  return 12 + step * (cards.length - 1);
}

/** Tarcza przy ręce z ubezpieczeniem. */
export const SHIELD = Surface.from(['bbbbbbb', 'bBBbLLb', 'bBBbLLb', 'bLLbBBb', '.bLbBb.', '..bbb..', '...b...'], { b: 'b2', B: 'b4', L: 'i4' });

/** Okrągła pieczątka: falisty brzeg, cieńsza obręcz i rysunek big w środku. ink i soft: kolor tuszu i miejsc, gdzie nie doszedł. */
function round(big, seed, ink, soft) {
  const s = new Surface(52, 52), mid = 25.5, rnd = random(seed);
  for (let y = 0; y < 52; y++) {
    for (let x = 0; x < 52; x++) {
      const r = Math.hypot(x - mid, y - mid), turn = Math.atan2(y - mid, x - mid);
      const edge = 23.5 + Math.cos(turn * 16) * 1.3;
      if ((r <= edge && r > edge - 2.6) || (r < 19.2 && r > 18)) s.set(x, y, ink);
    }
  }
  const left = Math.round(mid - big.w / 2 + 0.5), top = Math.round(mid - big.h / 2 + 0.5);
  for (let y = 0; y < big.h; y++) for (let x = 0; x < big.w; x++) if (big.get(x, y)) s.set(left + x, top + y, ink);
  for (let i = 0; i < 70; i++) s.set(rnd() * 52, rnd() * 52, 0);
  for (let y = 0; y < 52; y++) for (let x = 0; x < 52; x++) if (s.get(x, y) && dither(x + 1, y, (x + y - 52) / 90)) s.set(x, y, soft);
  return s.rotated(-11);
}

/** Pieczątka z literą. */
export function stamp(letter, ink = 'r3', soft = 'r4') {
  return cached(`stamp|${letter}|${ink}`, () => {
    const flat = new Surface(royal10.measure(letter), 10);
    royal10.draw(flat, letter, 0, 0, 1);
    return round(scale3x(flat), letter.charCodeAt(0), ink, soft);
  });
}

/** Pieczątka na grę, która zaczęła się od zapisu dla testera. copy: dla kogo był ten egzemplarz. Słowo jest takie samo w obu językach. */
export const proof = (copy) => cached(`proof|${copy}`, () => {
  const text = `TESTER ${copy.toUpperCase()}`, w = royal10.measure(text) + 10, s = new Surface(w + 4, 24), rnd = random(5);
  s.panel(2, 4, w, 16, 'b3', 2);
  for (let i = 0; i < 26; i++) s.set(rnd() * s.w, 4 + rnd() * 16, 0);
  // środek ma kolor papieru, żeby wykres pod spodem nie zjadł liter
  s.panel(3, 5, w - 2, 14, 'i3', 1);
  royal10.draw(s, text, 7, 7, 'b3');
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.get(x, y) === C.b3 && dither(x + 1, y, (x - 50) / 110)) s.set(x, y, 'b4');
  return s.rotated(-Math.min(4, 270 / s.w)); // długie imię leży prościej, bo inaczej rogi wyszłyby poza wiersz
});

/** Pieczątka ze znakiem stołu. mark(crest, size, inks): jak go narysować. */
export const seal = (crest, ink, soft, mark) => cached(`seal|${crest}|${ink}`, () => round(mark(crest, 25, { ink: 1, light: 1, dark: 1 }), crest.length * 7, ink, soft));

/** Wykres salda sesji: values od 0, zero to przerywana linia. shown: jaka część już narysowana. */
export function curve(s, values, x, y, w, h, shown = 1) {
  const low = Math.min(0, ...values), high = Math.max(0, ...values), span = Math.max(1, high - low), at = (v) => y + h - 1 - Math.round(((v - low) / span) * (h - 1));
  const zero = at(0), last = Math.max(1, values.length - 1);
  for (let i = 0; i < w; i += 4) s.rect(x + i, zero, 2, 1, 'i1');
  let before = zero;
  for (let i = 0; i <= (w - 1) * shown; i++) {
    const t = (i / (w - 1)) * last, k = Math.min(last - 1, Math.floor(t)), v = values.length > 1 ? values[k] + (values[k + 1] - values[k]) * (t - k) : 0, now = at(v);
    const [line, fill] = v >= 0 ? ['e4', 'e5'] : ['r3', 'r5'];
    for (let j = Math.min(now, zero); j <= Math.max(now, zero); j++) if (dither(x + i, j, 0.42)) s.set(x + i, j, fill);
    s.rect(x + i, Math.min(before, now), 1, Math.abs(before - now) + 1, line).set(x + i, now + 1, line);
    before = now;
  }
  const end = x + Math.round((w - 1) * shown);
  s.rect(end - 1, before - 1, 4, 4, 'n1').rect(end, before, 2, 2, values.at(-1) >= 0 ? 'e5' : 'r5');
}

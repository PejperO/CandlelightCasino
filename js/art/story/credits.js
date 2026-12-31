/* Napisy końcowe: małe złote funkcje, duże jasne nazwiska i dopiski, które jadą w górę przez cały marsz. */
import { Surface } from '../../gfx/surface.js';
import { royal10, small7 } from '../font.js';
import { houseLogo } from '../logo.js';
import { drawFlame } from '../props.js';

/** Odstęp po każdym wpisie i po dopisku. */
const REST = 25, PAUSE = 40;

/** Kto tu się naprawdę napracował, tego widać z daleka. Reszta mówi zwykłym pismem. */
const STARS = /Polecki|PejperO|Claude$|Zygfryd|Siegfried/, WIDEST = 235;

const word = (font, text, ink) => { const s = new Surface(font.measure(text) + 2, 16); font.draw(s, text, 1, 4, ink); return s.outlined('n0'); };

/** Lista wpisów -> { rows, height }: gotowe wiersze i to, jak wysoko sięgają. */
export function reelOf(list) {
  const logo = houseLogo(), rows = [{ ...logo, y: 4 }];
  let y = logo.art.h + 34;
  for (const [role, ...names] of list) {
    if (role) { rows.push({ art: word(small7, role, 'g4'), y }); y += 13; }
    for (const name of names) {
      const grand = role && STARS.test(name) && royal10.measure(name.toUpperCase()) < WIDEST;
      rows.push({ art: grand ? word(royal10, name.toUpperCase(), 'i4') : word(small7, name, role ? 'i4' : 'i3'), y });
      y += grand ? 15 : 12;
    }
    y += role ? REST : PAUSE;
  }
  return { rows, height: y };
}

/** Rysuje te wiersze, które są teraz na ekranie. rise: ile pikseli napisy już przejechały, time: od niego ruszają się płomienie świec na logo. */
export function drawReel(s, { rows }, rise, time, cx = s.w / 2) {
  for (const { art, y, wicks = [] } of rows) {
    const left = Math.round(cx - art.w / 2), top = Math.round(s.h + y - 4 - rise);
    if (top <= -art.h || top >= s.h) continue;
    s.blit(art, left, top);
    wicks.forEach(([x, wy], i) => drawFlame(s, left + x, top + wy, time, i * 3));
  }
}

/* Logo PejperO w pikselach: znak terminala i pełny napis. */
import { Surface } from '../gfx/surface.js';

/** Znak: zaokrąglona ramka z ">_". cursor: czy świeci kursor. */
export function brandMark({ frame = 'g3', ink = 'g4', fill = 0, cursor = true } = {}) {
  const s = Surface.from(`
....#############....
..#################..
.###.............###.
.##...............##.
##.................##
##.................##
##..o..............##
##..oo.............##
##...oo............##
##....oo...........##
##...oo............##
##..oo..cccccc.....##
##..o...cccccc.....##
##.................##
##.................##
##.................##
##.................##
.##...............##.
.###.............###.
..#################..
....#############....`, { '#': frame, o: ink, c: cursor ? ink : fill || 0 });
  if (!fill) return s;
  const back = new Surface(s.w, s.h).panel(1, 1, s.w - 2, s.h - 2, fill, 4);
  return back.blit(s, 0, 0);
}

/** Mały znak 13x13 do stopki. */
const markSmall = (frame = 'i2', ink = 'i3') => Surface.from(`
..#########..
.#.........#.
#...........#
#.o.........#
#..o........#
#...o.......#
#..o........#
#.o..ooo....#
#...........#
#...........#
#...........#
.#.........#.
..#########..`, { '#': frame, o: ink });

/** Napis krojem maszynowym z szeryfami, jak w oryginale. */
const LETTERS = {
  P: `
######.
.##..##
.##..##
.##..##
.#####.
.##....
.##....
.##....
####...`,
  e: `
.......
.......
.#####.
##...##
##...##
#######
##.....
##...##
.#####.`,
  j: `
...##
...##
.....
.####
...##
...##
...##
...##
...##
##.##
.###.`,
  p: `
........
........
###.###.
.###..##
.##...##
.##...##
.##...##
.###..##
.##.###.
.##.....
####....`,
  r: `
.......
.......
###.###
.###..#
.##....
.##....
.##....
.##....
#####..`,
  O: `
..####..
.##..##.
##....##
##....##
##....##
##....##
##....##
.##..##.
..####..`,
};

function wordmark(color = 'i3') {
  const glyphs = [...'PejperO'].map((ch) => Surface.from(LETTERS[ch], { '#': color }));
  const s = new Surface(glyphs.reduce((w, g) => w + g.w + 1, -1), 11);
  let x = 0;
  for (const glyph of glyphs) { s.blit(glyph, x, 0); x += glyph.w + 1; }
  return s;
}

/** Pełne logo: znak i napis obok. */
export function fullLogo({ frame = 'i2', ink = 'i3', word = 'i3' } = {}) {
  const mark = markSmall(frame, ink), text = wordmark(word), s = new Surface(mark.w + 5 + text.w, 13);
  return s.blit(mark, 0, 0).blit(text, mark.w + 5, 2);
}

/** Duże pozłacane logo na kurtynę powitalną. */
export function bigLogo() {
  const text = wordmark('g3').scale2x(), mark = brandMark(), s = new Surface(mark.w + 7 + text.w, 26);
  s.blit(mark, 0, 0).blit(text, mark.w + 7, 3);
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) if (s.get(x, y)) s.set(x, y, !s.get(x, y - 1) ? 'g5' : !s.get(x, y + 1) ? 'g2' : y < 11 ? 'g4' : 'g3');
  }
  return s.outlined('n0', true);
}

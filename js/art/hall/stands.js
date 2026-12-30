/* Automat i koło fortuny widziane z daleka. Nie są stołami: zbój stoi przy barze, a koło wystaje zza prawej krawędzi ekranu. */
import { remap } from '../../gfx/palette.js';
import { Surface } from '../../gfx/surface.js';
import { small7 } from '../font.js';
import { drawFortune } from '../tables/fortune.js';
import { cached } from '../ui.js';

export const ROBBER_W = 36, ROBBER_H = 60;
const MID = 16;
const SHROUD = remap({ e1: 'n0', e2: 'n1', e3: 'n2', e4: 'n3', e5: 'n4', r1: 'r0', r2: 'r1', r3: 'r2', r4: 'r3', w1: 'n0', w2: 'n1', w3: 'n2', w4: 'n3', w5: 'n4' });

const L = { k: 'n0', R: 'r3', q: 'r4', G: 'g2', Y: 'g3', W: 'g4', O: 'g5', C: 'b3', m: 'n3', M: 'n4', I: 'i4', s: 's3' };
const sprite = (rows) => Surface.from(rows, L);
/** Znaki na bębnach wielkości paznokcia. */
const TINY = ['Y.Y.Y\nYYYYY\nYRYCY\nGGGGG', '..Y..\n.WYG.\n.WYG.\nWYYYG\n..G..', 'WYYYG\n.WYG.\n..Y..\n.YYG.', 'm...m\nm...m\nM...m\n.Mmm.', 'WWCWR\nWWCWR\n.CCR.\n..C..', 'R.R.C\nRRYCC\n.sss.\n.sss.'].map(sprite);

/** Zbój przy barze, bez ręki. deep: ten spod zamku, z którego zostały kości. */
export function robber(deep = false) {
  return cached(`robber|${deep}`, () => {
    const s = new Surface(ROBBER_W, ROBBER_H);
    // ramiona pod płaszczem, a lewy rękaw zawiązany na supeł
    s.poly([[2, 26], [8, 20], [25, 20], [30, 27], [30, 55], [3, 55]], 'e2').rect(2, 26, 4, 22, 'e3').rect(2, 38, 4, 2, 'e5').rect(2, 44, 3, 5, 'e2');
    // skrzynia
    s.rect(5, 23, 23, 33, 'w3').rect(5, 23, 23, 1, 'w5').rect(5, 46, 23, 1, 'w1').rect(5, 51, 23, 1, 'w2').rect(5, 24, 1, 31, 'w4').rect(27, 24, 1, 31, 'w1');
    s.rect(6, 24, 21, 20, 'n0').rect(7, 25, 19, 18, 'g3').rect(7, 25, 19, 1, 'g5').rect(7, 42, 19, 1, 'g1').rect(8, 26, 17, 16, 'n0');
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 6;
      s.rect(x, 27, 5, 14, 'i3').rect(x, 27, 5, 1, 'i1').rect(x, 40, 5, 1, 'i1');
      s.blit(TINY[[0, 5, 2][i]], x, 32).blit(TINY[[3, 1, 4][i]], x, 26, { clip: [x, 28, 5, 3] }).blit(TINY[[1, 3, 0][i]], x, 38, { clip: [x, 37, 5, 3] });
    }
    // korytko z monetami i postument
    s.rect(9, 47, 15, 6, 'n0').rect(10, 51, 13, 1, 'g3').rect(12, 49, 3, 2, 'g4').rect(16, 50, 2, 1, 'g3').rect(19, 49, 2, 2, 'g4').rect(1, 55, 31, 4, 'n3').rect(1, 55, 31, 1, 'n5');
    // kaptur opadający na bok
    s.poly([[3, 23], [5, 12], [11, 4], [18, 2], [27, 5], [30, 10], [26, 9], [28, 15], [29, 23]], 'e2').poly([[4, 22], [6, 12], [12, 5], [18, 3], [11, 9], [9, 21]], 'e3').line(12, 5, 19, 2, 'e4');
    s.ellipse(MID, 14, 8, 8, 'n0');
    if (deep) s.ellipse(MID, 13, 6, 5.4, 'i3').rect(MID - 3, 17, 6, 4, 'i2').ellipse(MID - 3, 13.6, 2, 2, 'n0').ellipse(MID + 3, 13.6, 2, 2, 'n0').rect(MID - 2, 19, 1, 2, 'n0').rect(MID + 1, 19, 1, 2, 'n0');
    else s.poly([[8, 15], [16, 17], [24, 15], [22, 20], [16, 24], [10, 20]], 'r3').line(8, 15, 16, 17, 'r4').line(16, 17, 24, 15, 'r4').set(13, 19, 'g4').set(18, 20, 'g4').set(20, 17, 'g4');
    const out = s.outlined('n0').crop(1, 1, ROBBER_W, ROBBER_H);
    if (!deep) return out;
    const dark = out.recolored(SHROUD);
    // bębny i złoto zostają takie, jakie były
    dark.blit(out.crop(7, 25, 19, 18), 7, 25).blit(out.crop(MID - 7, 6, 14, 16), MID - 7, 6);
    return dark;
  });
}

/** Oczy spod kaptura: mruga, a pod myszą robi je większe. */
export function robberEyes(s, x, y, { wink = false, wide = false, deep = false } = {}) {
  const ink = deep ? 'b4' : 'g4', high = wide ? 2 : 1;
  s.rect(x + MID - 4, y + 13 - (high - 1), 2, high, ink);
  if (wink) s.rect(x + MID + 2, y + 13, 3, 1, 'g1'); else s.rect(x + MID + 3, y + 13 - (high - 1), 2, high, ink);
}

/** Jedyna ręka. pull: od 0 w górze do 1 w dole. */
export function robberArm(s, x, y, pull = 0, deep = false, map = null) {
  const px = x + 31, py = y + 30, a = -1.35 + pull * 2.3, ex = px + Math.cos(a) * 13, ey = py + Math.sin(a) * 13, [ink, light] = deep ? ['i2', 'i4'] : ['n4', 'n5'], paint = (c) => (map ? map[new Surface(1, 1, c).px[0]] : c);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [2, 0], [0, 2]]) s.line(px + dx, py + dy, ex + dx, ey + dy, 'n0');
  s.line(px, py, ex, ey, paint(ink)).line(px + 1, py, ex + 1, ey, paint(light));
  s.ellipse(px, py, 3.4, 3.4, 'n0').ellipse(px, py, 2.3, 2.3, paint('n4')).set(px - 1, py - 1, paint('n5'));
  s.ellipse(ex, ey, 3.2, 3.2, 'n0').ellipse(ex, ey, 2.1, 2.1, paint(deep ? 'i3' : 'r3')).set(Math.round(ex) - 1, Math.round(ey) - 1, paint(deep ? 'i4' : 'r5'));
}

/** Pola na kole z daleka: jest ich mniej, za to da się je przeczytać. */
const FEW = ['n1', 'n5', 'dragon', 'n2', 'n1', 'n10', 'n2', 'vault', 'n1', 'n8', 'n2', 'n1', 'joust', 'n5', 'n1', 'n2', 'n8', 'n1'];
/** Pół koła przy krawędzi ekranu: (cx, cy) to środek. */
export function drawStandWheel(s, cx, cy, r, turn, { time = 0, map = null, lit = false, blur = false, list = FEW } = {}) {
  if (lit) s.ellipse(cx, cy, r + 2.6, r + 2.6, 'g4');
  drawFortune(s, cx, cy, r, turn, { list, time, map, blur });
}

/** Tabliczka z nazwą w dwóch wierszach, przybita pod kołem. */
/** W podziemiach koło jest z kości, a pola tylko dwa: krew i sadza. */
export const BONES = remap({ w1: 'n2', w2: 'i0', w3: 'i1', w4: 'i2', w5: 'i3', b1: 'n1', b2: 'n2', b3: 'n3', b4: 'n4', i1: 'r0', i2: 'r1', i3: 'r2', n2: 'n1', n3: 'n2', n4: 'n3', g2: 'g1', g3: 'g2', g4: 'g3' });
export function nameBoard(text) {
  return cached(`board|${text}`, () => {
    const cut = text.lastIndexOf(' '), lines = cut < 0 ? [text] : [text.slice(0, cut), text.slice(cut + 1)], w = Math.max(...lines.map((line) => small7.measure(line))) + 12, h = lines.length * 10 + 5;
    const s = new Surface(w, h).panel(0, 0, w, h, 'n0', 2).panel(1, 1, w - 2, h - 2, 'g2', 1).rect(2, 1, w - 4, 1, 'g4').panel(2, 2, w - 4, h - 4, 'n1', 1);
    lines.forEach((line, i) => small7.center(s, line, w / 2 + 0.5, 4 + i * 10, 'g4'));
    return s;
  });
}

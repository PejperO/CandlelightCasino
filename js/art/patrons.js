/*
 * Goście zamku: stoją przy rogach stołów po stronie graczy, więc widać głównie ich plecy, a twarz dopiero wtedy, gdy ktoś się obejrzy.
 * Twarz zresztą też jest w cieniu, tak jak u wszystkich oprócz Bolca, i poznaje się ich po nakryciu głowy. Głowa, tułów i ręka z kuflem
 * to osobne rysunki, żeby każde mogło się ruszać. Są też w wersji dla tych, którzy grają dłużej, niż wypadało.
 */
import { C, DARKER } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { nobles } from './nobles.js';

/** Rozmiar rysunku od czubka kapelusza do butów i jego środek. */
export const PATRON_W = 37, PATRON_H = 62, MID = 18;

/** Stały szum od 0 do 1. */
const noise = (x, y, seed) => { let h = Math.imul(x + 101 + seed * 977, 374761393) ^ Math.imul(y + 57, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mirror = (points) => points.map(([x, y]) => [MID * 2 - x, y]);

/** Barki i szata do ziemi: cień, kolor, światło. wide: o ile szersza niż zwykle. */
function shoulders(s, [dark, mid, light], wide = 0) {
  s.poly([[7 - wide, PATRON_H - 3], [7 - wide, 46], [6 - wide, 39], [9 - wide, 34], [14, 31], [22, 31], [27 + wide, 34], [30 + wide, 39], [29 + wide, 46], [29 + wide, PATRON_H - 3]], mid);
  for (let y = 31; y < PATRON_H - 2; y++) {
    const row = [...Array(PATRON_W).keys()].filter((x) => s.get(x, y));
    if (!row.length) continue;
    s.set(row[0], y, light).set(row[0] + 1, y, y < 40 ? light : mid);
    for (const x of row) if (x > row.at(-1) - 5 && dither(x, y, 0.3 + (x - row.at(-1) + 5) * 0.16)) s.set(x, y, dark);
    // fałdy od pasa w dół
    if (y > 45) for (const x of [12, 17, 23]) s.set(x + Math.round((y - 45) * (x - MID) * 0.012), y, dark);
  }
  return s;
}

const face = (s, dead) => { if (dead) skull(s); else s.ellipse(MID, 23, 6.6, 7.2, 'n0').ellipse(MID - 0.6, 23, 5.4, 6.2, 'n1'); };

function skull(s) {
  s.ellipse(MID, 21.5, 6.8, 6.4, 'i2').ellipse(MID - 1.5, 20, 4.6, 4.2, 'i3').panel(MID - 4, 25, 9, 6, 'i2', 1).rect(MID + 3, 25, 2, 5, 'i1').rect(MID + 5, 19, 1, 6, 'i1');
  s.ellipse(MID - 3, 22.6, 2.1, 2.2, 'n0').ellipse(MID + 3, 22.6, 2.1, 2.2, 'n0').rect(MID, 25, 1, 2, 'n1');
  for (let x = MID - 3; x <= MID + 3; x += 2) s.rect(x, 28, 1, 2, 'n1');
}

/** Dziura w ubraniu, w której widać żebra. */
function ribs(s) {
  s.poly([[13, 35], [16, 33], [21, 33], [24, 36], [23, 47], [14, 46]], 'n0').rect(MID, 33, 1, 14, 'i1');
  for (const [i, y] of [35, 38, 41, 44].entries()) { const w = 4 - (i > 2 ? 1 : 0); s.rect(MID - w, y, w, 1, 'i2').rect(MID + 1, y, w, 1, 'i1').set(MID - w, y + 1, 'i1').set(MID + w, y + 1, 'i1'); }
}

/** Broda z pasmami. */
function beard(s, points, [dark, mid, light], dead) {
  const hair = new Surface(PATRON_W, PATRON_H).poly(points, mid);
  for (let y = 0; y < PATRON_H; y++) for (let x = 0; x < PATRON_W; x++) if (hair.get(x, y)) { const lock = Math.sin(x * 1.7 + Math.sin(y * 0.5) * 0.9); hair.set(x, y, lock > 0.5 ? light : lock < -0.6 ? dark : mid); if (dead && noise(x, y >> 2, 4) > 0.62) hair.set(x, y, 0); }
  s.blit(hair, 0, 0);
}

/** Tył głowy: włosy albo to, co po nich zostało. */
const nape = (s, dead, hair) => s.ellipse(MID, 23, 6.8, 7.4, dead ? 'i1' : hair[0]).ellipse(MID - 1.4, 22, 5, 5.8, dead ? 'i2' : hair[1]);

/** body: tułów z przodu, cape: z tyłu, hat: to, co na głowie, front: twarz i broda, rear: tył głowy. under: czapka idzie pod spód. */
const KINDS = {
  /** Czarodziej: spiczasty kapelusz z gwiazdami i broda do pasa. */
  wizard: {
    cloth: ['b0', 'b1', 'b2'],
    body: (s) => shoulders(s, ['b0', 'b1', 'b2']).line(12, 34, 17, 50, 'g2').line(24, 34, 19, 50, 'g2'),
    cape(s) { shoulders(s, ['b0', 'b1', 'b2']); for (const [x, y] of [[12, 44], [22, 48], [15, 54], [25, 40]]) s.set(x, y, 'g4').set(x - 1, y, 'g2').set(x + 1, y, 'g2').set(x, y - 1, 'g2').set(x, y + 1, 'g2'); },
    front(s, dead) {
      face(s, dead);
      beard(s, [[11, 25], [14, 27], [18, 26], [22, 27], [25, 25], [24, 34], [20, 41], [18, 44], [15, 40], [12, 34]], ['i0', 'i2', 'i3'], dead);
      s.rect(14, 26, 4, 1, 'i4').rect(19, 26, 4, 1, 'i3');
    },
    rear(s, dead) { nape(s, dead, ['i1', 'i2']); beard(s, [[11, 19], [25, 19], [26, 32], [23, 38], [18, 40], [13, 38], [10, 32]], ['i1', 'i2', 'i3'], dead); },
    hat(s) {
      s.poly([[10, 17], [27, 17], [23, 9], [25, 3], [30, 1], [24, 0], [18, 2], [14, 8]], 'b2').poly([[10, 17], [16, 17], [18, 8], [21, 2], [18, 3], [14, 8]], 'b3').line(23, 9, 25, 3, 'b1').line(24, 10, 26, 16, 'b1');
      s.ellipse(MID, 17.5, 11.5, 2.4, 'b1').ellipse(MID - 1, 17, 9.5, 1.4, 'b2').rect(11, 15, 15, 2, 'g2').rect(11, 15, 9, 1, 'g3');
      for (const [x, y] of [[16, 11], [21, 6], [22, 12]]) s.set(x, y, 'g5').set(x - 1, y, 'g3').set(x + 1, y, 'g3').set(x, y - 1, 'g3').set(x, y + 1, 'g3');
    },
  },
  /** Wiking: hełm z rogami, ruda broda w warkoczach i futro na barkach. */
  viking: {
    cloth: ['w0', 'w1', 'w2'],
    body(s) { shoulders(s, ['w0', 'w1', 'w2'], 1); pelt(s, 7); },
    cape(s) { shoulders(s, ['w0', 'w1', 'w2'], 1); pelt(s, 17); s.rect(9, 52, 19, 2, 'w0').rect(9, 52, 19, 1, 'g1'); },
    front(s, dead) {
      face(s, dead);
      beard(s, [[11, 25], [14, 27], [18, 26], [22, 27], [25, 25], [25, 32], [22, 36], [18, 37], [14, 36], [11, 32]], ['w3', 'g1', 'g2'], dead);
      braids(s, [13, 22], 35);
    },
    rear(s, dead) { nape(s, dead, ['w3', 'g1']); beard(s, [[11, 18], [25, 18], [26, 30], [23, 34], [13, 34], [10, 30]], ['w3', 'g1', 'g2'], dead); braids(s, [12, 23], 33); },
    hat(s, front) {
      const horn = [[11, 17], [5, 15], [2, 10], [2, 4], [5, 9], [11, 12]], shine = [[10, 14], [5, 13], [3, 9], [3, 6], [5, 10], [11, 13]];
      s.poly(horn, 'i1').poly(mirror(horn), 'i1').poly(shine, 'i3').poly(mirror(shine), 'i2');
      for (let y = 8; y < 20; y++) { const half = Math.round(8.4 * Math.sqrt(Math.max(0, 1 - ((16 - Math.min(16, y)) / 7.8) ** 2))); s.rect(MID - half, y, half * 2 + 1, 1, 'n3').rect(MID - half + 1, y, Math.max(1, Math.round(half * 0.9)), 1, 'n4'); }
      s.rect(10, 17, 17, 3, 'g2').rect(10, 17, 17, 1, 'g3').rect(17, 8, 3, 10, 'n5');
      if (front) s.rect(17, 20, 2, 4, 'n4').set(17, 24, 'n3');
      for (const x of [12, 15, 21, 24]) s.set(x, 18, 'g5');
    },
  },
  /** Dama: czepiec w dwa rogi, siatka z pereł i welon. */
  lady: {
    cloth: ['r1', 'r2', 'r3'],
    body(s) {
      shoulders(s, ['r1', 'r2', 'r3'], -1);
      s.poly([[13, 31], [23, 31], [21, 37], [18, 39], [15, 37]], 'n1');
      for (const [x, y] of [[13, 33], [14, 35], [16, 37], [18, 38], [20, 37], [22, 35], [23, 33]]) s.set(x, y, 'i4');
      s.rect(17, 39, 3, 3, 'e4').set(17, 39, 'e5');
    },
    cape(s) { shoulders(s, ['r1', 'r2', 'r3'], -1); for (let y = 37; y < 50; y += 3) s.line(15, y, 21, y + 2, 'g3').line(21, y, 15, y + 2, 'g2'); s.rect(9, 50, 19, 1, 'g3').rect(16, 51, 2, 7, 'g2').rect(19, 51, 2, 5, 'g3'); },
    front(s, dead) { const veil = [[8, 16], [6, 26], [8, 35], [12, 38], [12, 22]]; s.poly(veil, 'i1').poly(mirror(veil), 'i0').line(8, 17, 9, 35, 'i2').line(10, 20, 10, 36, 'i2'); face(s, dead); },
    rear(s, dead) { nape(s, dead, ['i1', 'i2']); beard(s, [[9, 16], [27, 16], [29, 30], [26, 42], [18, 45], [10, 42], [7, 30]], ['i1', 'i2', 'i3'], dead); },
    hat(s) {
      for (const [x, tone, light] of [[12, 'r3', 'r4'], [24, 'r2', 'r3']]) s.ellipse(x, 11, 6.6, 7.6, tone).ellipse(x - 1.5, 9, 4, 4.6, light);
      s.poly([[15, 13], [21, 13], [18, 17]], 'r2').rect(11, 16, 15, 2, 'g3').rect(11, 16, 8, 1, 'g5');
      for (let y = 5; y < 16; y += 3) for (let x = 6 + (y % 2) * 2; x < 31; x += 4) if ([C.r2, C.r3, C.r4].includes(s.get(x, y))) s.set(x, y, 'i4');
    },
  },
  /** Mnich: kaptur, sznur i brzuch, na który ktoś pracował latami. */
  monk: {
    cloth: ['w1', 'w2', 'w3'], under: true,
    body: (s) => shoulders(s, ['w1', 'w2', 'w3'], 1).line(12, 34, 17, 46, 'i1').line(24, 34, 19, 46, 'i1').rect(8, 47, 21, 2, 'g1').rect(8, 47, 14, 1, 'g3').rect(17, 48, 2, 9, 'g2'),
    cape: (s) => shoulders(s, ['w1', 'w2', 'w3'], 1).rect(8, 47, 21, 2, 'g1').rect(8, 47, 14, 1, 'g3').line(18, 38, 18, 46, 'w1'),
    front(s, dead) { s.ellipse(MID, 23.5, 7.4, 8.6, 'n0'); face(s, dead); },
    rear(s) { s.line(18, 12, 18, 36, 'w1').line(17, 12, 17, 34, 'w3').ellipse(13.5, 22, 2.4, 6, 'w3').line(23, 18, 24, 33, 'w1'); },
    hat: (s) => s.poly([[8, 36], [8, 22], [11, 13], [17, 9], [21, 8], [26, 14], [28, 22], [28, 36], [23, 38], [13, 38]], 'w2').poly([[8, 34], [9, 22], [12, 14], [17, 10], [14, 15], [12, 23], [12, 36]], 'w3').line(9, 22, 12, 14, 'w4').line(25, 15, 27, 24, 'w1').line(26, 24, 26, 35, 'w1'),
  },
  /** Doktor od zarazy: szeroki kapelusz, dziób pełen ziół i okulary. */
  plague: {
    cloth: ['n1', 'n2', 'n4'], goggles: true,
    body: (s) => shoulders(s, ['n1', 'n2', 'n4']).poly([[11, 38], [12, 29], [16, 33], [18, 40]], 'n3').poly([[25, 38], [24, 29], [20, 33], [18, 40]], 'n1').rect(17, 41, 2, 2, 'g3').rect(17, 46, 2, 2, 'g3').rect(17, 51, 2, 2, 'g3'),
    cape: (s) => shoulders(s, ['n1', 'n2', 'n4']).poly([[10, 37], [13, 28], [23, 28], [26, 37], [18, 41]], 'n3').line(18, 41, 18, 58, 'n4').line(10, 37, 18, 41, 'n4').rect(9, 48, 19, 2, 'w1').rect(17, 48, 3, 2, 'g3'),
    front(s, dead) {
      const [hide, shade, light] = dead ? ['i2', 'i1', 'i4'] : ['i1', 'i0', 'i2'];
      s.ellipse(MID, 23, 7, 7.4, shade).ellipse(MID - 1, 22.6, 5.8, 6.4, hide);
      s.poly([[17, 21], [6, 28], [2, 34], [9, 32], [18, 29]], hide).poly([[8, 30], [2, 34], [9, 32], [18, 29], [18, 27]], shade).line(16, 22, 6, 28, light);
      for (const [x, y] of [[8, 29], [11, 28], [14, 26]]) s.set(x, y, 'n1');
    },
    rear(s, dead) { nape(s, dead, ['n1', 'n2']); s.rect(12, 21, 13, 2, dead ? 'w3' : 'i1').rect(17, 20, 3, 4, 'g2'); },
    hat(s) {
      s.panel(11, 6, 15, 11, 'n2', 2).rect(12, 7, 5, 8, 'n3').rect(11, 13, 15, 2, 'r2').rect(11, 13, 7, 1, 'r3').ellipse(MID, 16.5, 13.4, 2.6, 'n1').ellipse(MID - 1.5, 15.8, 11, 1.4, 'n3').line(6, 15, 16, 14.6, 'n4');
      s.rect(12, 6, 13, 1, 'n4');
    },
  },
  /** Kupiec: beret z piórem, futrzany kołnierz i łańcuch. */
  merchant: {
    cloth: ['e1', 'e2', 'e4'],
    body(s) {
      shoulders(s, ['e1', 'e2', 'e4'], 1);
      const fur = [[10, 33], [14, 30], [17, 38], [16, 59], [11, 59], [12, 40]];
      s.poly(fur, 'i1').poly(mirror(fur), 'i0');
      for (let y = 32; y < 58; y += 3) s.set(13, y, 'i3').set(14, y + 1, 'n1').set(23, y, 'i2').set(22, y + 1, 'n1');
      for (const [x, y] of [[12, 36], [13, 39], [15, 41], [18, 42], [21, 41], [23, 39], [24, 36]]) s.rect(x, y, 2, 2, 'g3').set(x, y, 'g5');
      s.rect(17, 43, 4, 4, 'g2').rect(17, 43, 3, 3, 'g4').set(18, 44, 'r4');
    },
    cape(s) {
      shoulders(s, ['e1', 'e2', 'e4'], 1).poly([[7, 37], [12, 30], [24, 30], [29, 37], [24, 41], [12, 41]], 'i1').poly([[8, 37], [12, 31], [18, 31], [14, 38]], 'i2').rect(8, 55, 21, 4, 'i1').rect(8, 55, 12, 2, 'i2');
      for (let x = 10; x < 28; x += 4) s.set(x, 36 - Math.abs(x - 18) * 0.2, 'n1').set(x + 1, 57, 'n1');
    },
    front(s, dead) { face(s, dead); if (!dead) s.poly([[13, 27], [18, 26], [23, 27], [20, 28], [18, 32], [16, 28]], 'w3').line(13, 27, 17, 27, 'w4'); },
    rear: (s, dead) => nape(s, dead, ['w1', 'w2']),
    hat(s) {
      s.poly([[8, 17], [5, 12], [9, 8], [18, 7], [27, 10], [30, 15], [27, 18]], 'e3').poly([[8, 15], [6, 12], [10, 9], [18, 8], [20, 10], [12, 12]], 'e4').line(27, 17, 30, 15, 'e2').line(14, 17, 27, 18, 'e2').rect(11, 16, 15, 2, 'e1').rect(11, 16, 15, 1, 'g2');
      for (let i = 0; i < 20; i++) { const a = i / 19, x = 24 + a * 11 - a * a * 3, y = 11 - Math.sin(a * 2) * 9 + a * 6; s.line(x, y - 1 - Math.sin(a * 3) * 1.6, x + 1, y + 1 + Math.sin(a * 3) * 1.4, i % 5 < 3 ? 'i3' : 'i2'); }
      s.rect(22, 12, 3, 3, 'g3').set(22, 12, 'g5');
    },
  },
};
/** Futro na barkach, long: dokąd sięga. */
function pelt(s, long) { for (let x = 6; x < 31; x++) { const y = 32 + Math.abs(x - MID) * 0.28; for (let j = 0; j < long + noise(x, 5, 3) * 4; j++) s.set(x, y + j, ['w2', 'w3', 'w4', 'w3'][Math.floor(noise(x, j, 7) * 4)]); } }
function braids(s, spots, y) { for (const x of spots) s.rect(x, y, 3, 7, 'g1').rect(x, y, 1, 7, 'g2').rect(x, y + 3, 3, 1, 'g4').rect(x + 1, y + 7, 1, 2, 'g2'); }
export const PATRONS = Object.keys(KINDS);
const noble = nobles({ shoulders, face, beard, nape, mirror });
/** Ci, których spotyka się tylko na wieży. */
export const NOBLES = Object.keys(noble);
Object.assign(KINDS, noble);

const arts = {};
/**
 * Ręka w trzech położeniach: przy boku, przy ustach i w górze, osobno widziana od tyłu (r) i od przodu (f). arm: bark, łokieć i dłoń,
 * cup: lewy górny róg kufla. Od tyłu kufel jest po drugiej stronie gościa, więc wystaje tylko to, czego nie zasłania ciało.
 */
const POSES = {
  r: [{ arm: [[26, 36], [32, 44], [32, 40]], cup: [29, 31] }, { arm: [[26, 36], [33, 35], [28, 29]], cup: [23, 20] }, { arm: [[26, 36], [31, 28], [31, 15]], cup: [28, 6] }],
  f: [{ arm: [[27, 36], [31, 44], [26, 44]], cup: [20, 35] }, { arm: [[27, 36], [32, 38], [25, 32]], cup: [18, 23] }, { arm: [[27, 36], [31, 28], [31, 15]], cup: [28, 6] }],
};
/** Rękaw o grubości czterech pikseli, od punktu do punktu, z jaśniejszą stroną do światła. */
function sleeve(s, points, [dark, mid, light]) {
  for (let i = 1; i < points.length; i++) {
    const [[ax, ay], [bx, by]] = [points[i - 1], points[i]], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2 || 1;
    for (let k = 0; k <= n; k++) { const x = Math.round(ax + ((bx - ax) * k) / n), y = Math.round(ay + ((by - ay) * k) / n); s.panel(x - 2, y - 2, 5, 5, mid, 1); }
    for (let k = 0; k <= n; k++) { const x = Math.round(ax + ((bx - ax) * k) / n), y = Math.round(ay + ((by - ay) * k) / n); s.set(x - 1, y - 1, light).set(x + 2, y + 1, dark); }
  }
}

/**
 * Części gościa: body i cape to tułów z przodu i z tyłu, front i rear głowa z przodu i z tyłu. Ręka ma trzy części: arm to rękaw, hand dłoń,
 * a cup dłoń z kuflem, każda z literą strony i numerem pozy, na przykład cup-r0.
 */
export function patronArt(kind, part, dead = false) {
  return arts[`${kind}|${part}|${dead}`] ||= (() => {
    const it = KINDS[kind], s = new Surface(PATRON_W, PATRON_H);
    if (/\d$/.test(part)) {
      const [what, [side, step]] = part.split('-'), { arm, cup } = POSES[side][Number(step)], [hx, hy] = arm[2];
      if (what === 'arm') { sleeve(s, side === 'r' && step === '0' ? arm.slice(0, 2) : arm, dead ? it.cloth.map((c) => DARKER[C[c]]) : it.cloth); return trim(s); }
      if (what === 'cup') s.blit(dead || kind in noble ? GOBLET : MUG, ...cup);
      s.panel(hx - 2, hy - 2, 5, 4, 'n0', 1).panel(hx - 1, hy - 1, 3, 2, dead ? 'i2' : 'n3', 0);
      return s;
    }
    if (part === 'front' || part === 'rear') {
      if (it.under) it.hat(s, part === 'front');
      it[part](s, dead);
      if (!it.under) it.hat(s, part === 'front');
      return trim(s);
    }
    it[part](s);
    if (!dead) return trim(s);
    // ubranie spłowiało i się porwało
    const old = s.recolored(DARKER);
    ribs(old);
    for (let y = 32; y < PATRON_H; y++) for (let x = 0; x < PATRON_W; x++) if (old.get(x, y) && noise(x >> 1, y >> 1, 21) > 0.86 && Math.abs(x - MID) > 6) old.set(x, y, y > 54 ? 0 : 'n0');
    return trim(old);
  })();
}
const trim = (s) => s.outlined('n0').crop(1, 1, PATRON_W, PATRON_H);

/** Buty. step: która noga jest w górze, -1 albo 1, a 0 to stanie w miejscu. (x, foot): lewy brzeg rysunku i podłoga. */
export function drawShoes(s, x, foot, step = 0) {
  for (const side of [-1, 1]) { const up = step === side ? 2 : 0, left = x + MID + (side < 0 ? -7 : 1); s.rect(left, foot - 4 - up, 7, 5, 'n0').rect(left + 1, foot - 3 - up, 5, 3, 'n2').rect(left + 1, foot - 3 - up, 3, 1, 'n4'); }
}

/** Oczy gościa. (x, y): miejsce głowy, look: -1..1. */
export function drawGaze(s, x, y, { kind, mood = 'calm', look = 0, dead = false, flip = false } = {}) {
  const at = (dx) => (flip ? x + PATRON_W - 1 - dx : x + dx), shift = Math.round(look) * (flip ? -1 : 1), glass = KINDS[kind].goggles;
  for (const side of [-1, 1]) {
    const dx = MID + side * (kind === 'viking' && !dead ? 4 : 3) + (glass && side < 0 ? -1 : 0), dy = y + 22;
    if (glass) {
      s.rect(Math.min(at(dx - 1), at(dx + 1)) - 1, dy - 2, 5, 5, 'n0').rect(Math.min(at(dx - 1), at(dx + 1)), dy - 1, 3, 3, dead ? 'r1' : 'g1');
      if (mood === 'closed') continue;
      s.set(at(dx + shift), dy, dead ? 'r5' : 'g5').set(at(dx), dy - 1, dead ? 'r3' : 'g3');
      if (mood === 'wide' || mood === 'happy') s.rect(Math.min(at(dx - 1), at(dx + 1)), dy, 3, 1, dead ? 'r5' : 'g5');
      continue;
    }
    if (dead) { if (mood !== 'closed') { s.set(at(dx + shift), dy, 'r5').set(at(dx + shift), dy + 1, 'r4'); if (mood !== 'calm') s.set(at(dx + shift - 1), dy, 'r4').set(at(dx + shift + 1), dy, 'r4'); } continue; }
    if (mood === 'closed' || mood === 'sad') s.set(at(dx), dy + 1, 'i0').set(at(dx + side), dy + 1, 'i0');
    else if (mood === 'happy') s.set(at(dx - 1), dy + 1, 'i4').set(at(dx), dy, 'i4').set(at(dx + 1), dy + 1, 'i4');
    else { s.set(at(dx + shift), dy, 'i4').set(at(dx + shift + side), dy, 'i3'); if (mood === 'wide') s.set(at(dx + shift), dy + 1, 'i4').set(at(dx + shift + side), dy + 1, 'i3'); }
  }
}

/** Kufel z pianą, a w wersji dla wytrwałych puchar. */
export const MUG = Surface.from(`
.iiiiii..
iIIiIIIi.
kIiIIiIkk
kwWWWwkwk
kgGGGgk.k
kwWWWwkwk
kwWWWwkk.
kgGGGgk..
kkkkkkk..`, { i: 'i3', I: 'i4', k: 'n0', w: 'w2', W: 'w4', g: 'g1', G: 'g3' });
export const GOBLET = Surface.from(`
kkkkkkk
kRRRRRk
kgGGYgk
kgGGYgk
.kgGgk.
..kGk..
..kGk..
.kgGgk.
.kkkkk.`, { k: 'n0', R: 'r4', g: 'g1', G: 'g2', Y: 'g4' });

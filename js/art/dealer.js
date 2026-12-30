/*
 * Krupierzy: postacie, których twarzy nikt nie widział. Widać kontur w świetle świec i oczy, a każdy stół ma swojego:
 * w cylindrze, w hełmie, w kapturze, w kapeluszu z piórem, w stożku z welonem i w kapalinie.
 */
import { C } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { SNOUT } from './props.js';

export const DEALER_W = 74;
export const DEALER_H = 50;
const MID = 36.5;

const mirror = (points) => points.map(([x, y]) => [MID * 2 - x, y]);

/** Barki, płaszcz i kołnierz. Wspólne dla całej obsługi, różnią się tym, co mają na głowie. */
function coat(s, { fold = 'r0', bow = true } = {}) {
  s.poly([[2, 50], [5, 41], [14, 36], [25, 33], [48, 33], [59, 36], [68, 41], [71, 50]], 'n1');
  s.ellipse(MID - 0.5, 22, 11, 11, 'n0');
  const collar = [[18, 50], [20, 38], [23, 24], [27, 27], [33, 40], [36, 50]];
  s.poly(collar, 'n1').poly(mirror(collar), 'n1');
  const inside = [[27, 50], [25, 33], [24, 26], [27, 28], [33, 40], [36, 50]];
  s.poly(inside, fold).poly(mirror(inside), fold);
  if (!bow) return;
  s.poly([[33, 41], [40, 41], [37, 50], [36, 50]], 'i0');
  s.poly([[29, 38], [36, 41], [29, 44]], 'r2').poly([[44, 38], [37, 41], [44, 44]], 'r2').rect(35, 40, 3, 3, 'r3');
}

const HEADS = {
  /** Blackjack: cylinder. */
  hat(s) {
    coat(s);
    s.panel(24, 0, 25, 14, 'n1', 1).rect(24, 9, 25, 3, 'r1').rect(24, 9, 25, 1, 'r2');
    s.ellipse(MID - 0.5, 14, 19.5, 2.6, 'n1').rect(26, 15, 21, 2, 'n0');
  },
  /** Ruletka: rycerz w hełmie garnczkowym, z pióropuszem. */
  helm(s) {
    s.poly([[2, 50], [4, 41], [13, 35], [25, 32], [48, 32], [60, 35], [69, 41], [71, 50]], 'n1');
    // naramienniki i kolczuga pod szyją
    s.ellipse(12, 45, 12, 10, 'n2').ellipse(61, 45, 12, 10, 'n2').ellipse(11, 43, 9, 6, 'n3').ellipse(60, 43, 9, 6, 'n3');
    for (let y = 33; y < 50; y += 2) for (let x = 25 + (y % 4 ? 0 : 1); x < 49; x += 2) s.set(x, y, 'n3');
    // pióropusz
    for (let i = 0; i < 26; i++) { const a = i / 25, x = 37 + a * 25, y = 5 - Math.sin(a * 2.6) * 6 + a * a * 17, thick = 3.6 - Math.abs(a - 0.45) * 3; s.ellipse(x, y, thick, thick, i % 5 === 0 ? 'r2' : 'r3').set(x, y - thick + 0.5, 'r4'); }
    s.panel(24, 4, 25, 31, 'n2', 4).rect(24, 9, 25, 22, 'n2').rect(27, 5, 9, 28, 'n3').rect(29, 6, 3, 25, 'n4').rect(45, 8, 3, 22, 'n1');
    s.rect(24, 17, 25, 9, 'n0').rect(24, 16, 25, 1, 'g2').rect(24, 26, 25, 1, 'g1').rect(35, 5, 3, 11, 'g2').rect(35, 27, 3, 7, 'g2').rect(35, 5, 1, 11, 'g3').rect(35, 27, 1, 7, 'g3');
    for (const x of [28, 31, 41, 44]) for (const y of [29, 31]) s.set(x, y, 'n0');
  },
  /** Bakarat: zakapturzony, w szacie ze złotym sznurem. */
  hood(s) {
    s.poly([[3, 50], [7, 40], [17, 34], [27, 31], [46, 31], [56, 34], [66, 40], [70, 50]], 'b0');
    s.poly([[17, 38], [18, 22], [23, 10], [32, 2], [38, -1], [41, 4], [50, 12], [55, 23], [56, 38], [46, 43], [27, 43]], 'b1');
    s.poly([[20, 34], [21, 21], [26, 11], [34, 4], [30, 11], [25, 22], [25, 38]], 'b2');
    s.ellipse(MID - 0.5, 23, 12.5, 15, 'n0');
    for (const [x, y] of [[25, 17], [27, 12], [31, 9]]) { s.set(x, y, 'b2').set(73 - x, y, 'b2'); }
    s.poly([[29, 37], [44, 37], [40, 50], [33, 50]], 'n0');
    // sznur na piersi
    for (let i = 0; i < 18; i++) for (const side of [-1, 1]) s.set(36.5 + side * (9 - i * 0.42), 36 + i * 0.8, i % 2 ? 'g3' : 'g2');
    s.rect(34, 45, 5, 5, 'g2').rect(34, 45, 2, 5, 'g3');
  },
  /** Hold'em: kapelusz z szerokim rondem i długim piórem. */
  feather(s) {
    coat(s, { fold: 'w1', bow: false });
    // chusta na szyi
    s.poly([[28, 36], [45, 36], [37, 47], [36, 47]], 'r2').poly([[28, 36], [36, 38], [36, 47]], 'r1').rect(35, 36, 3, 3, 'r3');
    s.panel(25, 2, 23, 13, 'w1', 3).rect(27, 3, 12, 10, 'w2').rect(25, 10, 23, 3, 'n0').rect(25, 11, 23, 1, 'g2');
    s.ellipse(MID - 0.5, 14, 25, 3.4, 'w1').ellipse(MID - 3, 13.4, 19, 1.8, 'w2').rect(25, 16, 23, 2, 'n0');
    // pióro
    for (let i = 0; i < 34; i++) { const a = i / 33, x = 44 + a * 24 - a * a * 4, y = 10 - Math.sin(a * 1.9) * 13 + a * 5, thick = 0.8 + Math.sin(a * Math.PI) * 2.9; s.line(x, y - thick, x + 2, y + thick, i % 6 < 4 ? 'i2' : 'i1').set(x, y, 'i3'); }
  },
  /** Kości: stary strażnik w kapalinie, z postawionym kołnierzem. */
  kettle(s) {
    coat(s, { fold: 'n2', bow: false });
    s.poly([[12, 50], [15, 38], [24, 31], [28, 40], [26, 50]], 'n2').poly([[61, 50], [58, 38], [49, 31], [45, 40], [47, 50]], 'n2');
    s.poly([[27, 33], [46, 33], [44, 50], [29, 50]], 'n1');
    // chusta w kratę, spod której wystaje sama szczecina
    s.poly([[25, 31], [48, 31], [45, 41], [37, 45], [28, 41]], 'r1');
    for (let y = 32; y < 45; y += 3) for (let x = 26; x < 48; x++) if (s.get(x, y) === C.r1) s.set(x, y, 'r2');
    for (let x = 28; x < 47; x += 4) for (let y = 31; y < 45; y++) if (s.get(x, y) === C.r1) s.set(x, y, 'r2');
    // dzwon hełmu z grzebieniem i szerokie rondo
    s.ellipse(MID - 0.5, 11, 13, 11.5, 'n2').ellipse(MID - 3, 9, 8, 8, 'n3').ellipse(MID - 5, 6, 4, 4, 'n4').rect(MID - 1.5, -1, 3, 14, 'n4').rect(MID - 1.5, -1, 1, 14, 'n5');
    s.rect(23, 11, 27, 3, 'g1').rect(23, 11, 27, 1, 'g3');
    for (const x of [26, 31, 42, 47]) s.set(x, 12, 'g5');
    s.ellipse(MID - 0.5, 16, 24, 3.8, 'n2').ellipse(MID - 0.5, 15, 23, 2.8, 'n3').ellipse(MID - 5, 14.4, 14, 1.3, 'n5').rect(26, 17, 21, 3, 'n0');
  },
  /** Koło fortuny: dama w wysokim stożku, z którego spływa welon. */
  hennin(s) {
    s.poly([[2, 50], [6, 41], [15, 36], [27, 32], [46, 32], [58, 36], [67, 41], [71, 50]], 'e1');
    // welon: od czubka, za plecami, aż na ramiona
    s.poly([[41, 0], [50, 2], [59, 12], [64, 28], [63, 44], [54, 40], [50, 24], [44, 10]], 'i0').poly([[43, 1], [50, 4], [57, 14], [60, 28], [58, 38], [54, 26], [48, 12]], 'i1');
    s.poly([[29, 0], [40, -2], [49, 16], [24, 16]], 'e2').poly([[30, 0], [35, 0], [33, 16], [25, 16]], 'e3');
    for (const y of [2, 7, 12]) s.line(29 - y * 0.3, y, 40 + y * 0.5, y - 1, 'g2');
    s.ellipse(MID - 0.5, 23, 12, 12, 'n0');
    s.rect(23, 14, 27, 4, 'e3').rect(23, 14, 27, 1, 'g3').rect(23, 17, 27, 1, 'g2');
    for (const x of [27, 32, 37, 42, 46]) s.set(x, 15, 'i3').set(x, 16, 'i2');
    s.poly([[28, 33], [45, 33], [40, 45], [33, 45]], 'n0').poly([[23, 34], [29, 33], [36, 46], [34, 50], [26, 50]], 'e2').poly([[50, 34], [44, 33], [37, 46], [39, 50], [47, 50]], 'e2');
    s.rect(35, 44, 4, 4, 'g3').rect(35, 44, 2, 2, 'g5');
  },
  /** Wieża, blackjack: marszałek dworu w gronostajach i w małej koronie. */
  circlet(s) {
    s.poly([[2, 50], [4, 42], [13, 36], [25, 32], [48, 32], [60, 36], [69, 42], [71, 50]], 'r1').ellipse(MID - 0.5, 22, 11.5, 12, 'n0');
    s.poly([[8, 50], [14, 38], [25, 32], [30, 40], [36, 46], [43, 40], [48, 32], [59, 38], [65, 50]], 'i2').poly([[29, 34], [44, 34], [37, 45]], 'n0');
    for (const [x, y] of [[16, 41], [21, 38], [26, 42], [20, 46], [30, 47], [57, 41], [52, 38], [47, 42], [53, 46], [43, 47], [12, 47], [61, 47]]) s.rect(x, y, 1, 3, 'n1');
    s.ellipse(MID - 0.5, 9, 11.5, 6, 'r2').ellipse(MID - 4, 7, 6, 3, 'r3');
    for (const x of [25, 31, 40, 46]) s.poly([[x - 2, 12], [x + 0.5, 1], [x + 3, 12]], 'g3').set(x, 1, 'g5').set(x, 2, 'g5');
    s.rect(24, 10, 25, 5, 'g2').rect(24, 10, 25, 1, 'g4').rect(26, 16, 21, 1, 'n0');
    for (const [x, c] of [[27, 'r4'], [32, 'b4'], [36, 'e4'], [41, 'b4'], [45, 'r4']]) s.rect(x, 12, 2, 2, c);
    s.rect(34, 46, 5, 4, 'g3').rect(35, 47, 2, 2, 'r4');
  },
  /** Wieża, ruletka: turban z rubinem i piórem. */
  turban(s) {
    s.poly([[2, 50], [6, 41], [15, 36], [27, 32], [46, 32], [58, 36], [67, 41], [71, 50]], 'e1').ellipse(MID - 0.5, 23, 11.5, 12, 'n0');
    s.poly([[25, 33], [30, 33], [38, 50], [28, 50]], 'g1').poly([[48, 33], [43, 33], [37, 47], [42, 50], [46, 50]], 'g1').poly([[30, 34], [43, 34], [37, 46]], 'n0');
    s.ellipse(MID - 0.5, 9, 16, 9.5, 'i1').ellipse(MID - 2, 8, 14, 8, 'i2').ellipse(MID - 5, 5, 8, 4, 'i3');
    for (const [x, y] of [[21, 12], [24, 7], [29, 3]]) s.line(x, y + 3, x + 26 - (y < 5 ? 6 : 0), y - 4, 'i1').line(x, y + 4, x + 26 - (y < 5 ? 6 : 0), y - 3, 'i0');
    s.rect(23, 14, 27, 3, 'i1').rect(23, 14, 27, 1, 'i3').rect(25, 17, 23, 1, 'n0');
    s.poly([[36, 6], [34, -3], [38, -6], [42, -2], [39, 6]], 'r3').line(38, -4, 37, 6, 'r5').ellipse(MID, 9, 3.6, 4, 'g3').ellipse(MID, 9, 2, 2.4, 'r4').set(36, 8, 'r5');
  },
  /** Wieża, bakarat: trójgraniasty kapelusz i koronkowy żabot. */
  tricorne(s) {
    coat(s, { fold: 'b1', bow: false });
    s.poly([[31, 33], [42, 33], [44, 44], [37, 50], [29, 44]], 'i2').poly([[32, 34], [37, 34], [36, 47], [30, 43]], 'i3');
    for (const y of [38, 42, 46]) s.line(31, y, 42, y, 'i1');
    s.rect(33, 33, 7, 3, 'r3').set(36, 36, 'r4');
    s.poly([[12, 12], [24, 3], [36, 0], [49, 3], [61, 12], [50, 17], [37, 19], [23, 17]], 'n1').poly([[15, 12], [26, 5], [36, 2], [38, 10], [24, 14]], 'n2');
    s.line(12, 12, 23, 17, 'g3').line(23, 17, 37, 19, 'g4').line(37, 19, 50, 17, 'g3').line(50, 17, 61, 12, 'g2').rect(27, 18, 20, 2, 'n0');
    s.poly([[45, 13], [52, 2], [62, -3], [61, 5], [51, 15]], 'i2').line(48, 12, 60, -1, 'i4').ellipse(46, 13, 2, 2, 'g4').set(45, 12, 'g5');
  },
  /** Wieża, hold'em: aksamitny szaperon z ogonem przez ramię i łańcuch kanclerza. */
  chaperon(s) {
    s.poly([[2, 50], [5, 41], [14, 36], [26, 32], [47, 32], [59, 36], [68, 41], [71, 50]], 'n2').ellipse(MID - 0.5, 23, 11.5, 12, 'n0').poly([[29, 34], [44, 34], [37, 44]], 'n0');
    // ogon szaperonu spływa zza ucha na ramię
    s.poly([[47, 8], [57, 12], [62, 25], [60, 43], [53, 45], [54, 28], [48, 18]], 'n3').poly([[50, 11], [56, 14], [59, 26], [57, 40], [55, 40], [56, 27], [51, 17]], 'n4').rect(53, 43, 8, 2, 'g3');
    s.ellipse(MID - 3, 5, 13, 7, 'n3').ellipse(MID - 5, 3.6, 9, 4.4, 'n4').line(27, 7, 38, 0, 'n3').line(32, 8, 43, 3, 'n2');
    s.ellipse(MID - 0.5, 12, 17, 5.4, 'n2').ellipse(MID - 1, 11, 16, 4, 'n4').ellipse(MID - 5, 9.8, 9, 1.8, 'n5');
    for (const x of [22, 29, 43, 50]) s.line(x, 8, x + 3, 16, 'g3').line(x + 1, 8, x + 4, 16, 'g1');
    s.ellipse(MID - 0.5, 12, 3.4, 3.8, 'g3').ellipse(MID - 0.5, 12, 1.8, 2.2, 'e4').set(35, 11, 'e5').rect(26, 17, 21, 1, 'n0');
    for (let i = 0; i < 15; i++) for (const side of [-1, 1]) s.rect(MID - 0.5 + side * (15 - i * 0.95), 35 + i * 0.75, 2, 1, i % 2 ? 'g4' : 'g2');
    s.ellipse(MID - 0.5, 47, 3, 3, 'g3').ellipse(MID - 0.5, 47, 1.4, 1.4, 'r4');
  },
  /** Wyrocznia: welon w gwiazdy i trzeci klejnot na czole. */
  veil(s) {
    s.poly([[1, 50], [6, 38], [16, 28], [20, 12], [28, 2], [37, -1], [45, 2], [53, 12], [57, 28], [67, 38], [72, 50]], 'b1').poly([[8, 48], [18, 30], [23, 12], [31, 4], [27, 14], [25, 32], [20, 50]], 'b2');
    s.ellipse(MID - 0.5, 23, 11.5, 13, 'n0').poly([[27, 34], [46, 34], [42, 50], [31, 50]], 'n1');
    for (const [x, y] of [[14, 40], [20, 34], [22, 20], [30, 5], [44, 6], [52, 18], [55, 33], [61, 43], [10, 46]]) s.set(x, y, 'g5').set(x - 1, y, 'g2').set(x + 1, y, 'g2').set(x, y - 1, 'g2').set(x, y + 1, 'g2');
    for (let x = 25; x < 48; x++) s.set(x, 13 + Math.round(((x - MID) / 11) ** 2 * -2), x % 3 ? 'g2' : 'g4');
    s.ellipse(MID, 12, 2.6, 3, 'g3').ellipse(MID, 12, 1.4, 1.8, 'b4').set(36, 11, 'i4');
    for (let i = 0; i < 12; i++) for (const side of [-1, 1]) s.set(MID + side * (11 - i * 0.8), 37 + i * 0.9, i % 2 ? 'g3' : 'g2');
    s.ellipse(MID, 48, 2.4, 2.4, 'g3').set(36, 47, 'g5');
  },
};
/** Światło na krawędziach: jaki kolor łapie rondo, a jaki szata. */
const RIMS = { circlet: ['g3', 'g2', 'g3'], turban: ['g2', 'g1', 'g2'], tricorne: ['g2', 'g1', 'g2'], chaperon: ['g2', 'g1', 'g2'], veil: ['b3', 'b2', 'b3'], hat: ['g1', 'g0', 'g1'], helm: ['g2', 'g1', 'g2'], hood: ['g1', 'g0', 'g1'], feather: ['g1', 'g0', 'g1'], hennin: ['g2', 'g1', 'g2'], kettle: ['g2', 'g1', 'g2'] };

function silhouette(kind, rim) {
  const s = new Surface(DEALER_W, DEALER_H);
  HEADS[kind](s);
  // światło z obu stron łapie krawędzie
  const out = s.outlined('n0').crop(1, 1, DEALER_W, DEALER_H);
  for (let y = 0; y < DEALER_H; y++) {
    const row = [...Array(DEALER_W).keys()].filter((x) => s.get(x, y));
    if (!row.length) continue;
    for (const x of [row[0], row.at(-1)]) out.set(x, y, rim);
    if (y > 40) for (const x of [row[0] + 1, row.at(-1) - 1]) out.set(x, y, 'g0');
  }
  if (kind === 'hat') for (let x = 25; x < 49; x++) out.set(x, 0, 'g0');
  return out;
}

const bodies = {};
const bodyOf = (kind, flicker) => (bodies[kind] ||= RIMS[kind].map((rim) => silhouette(kind, rim)))[flicker % 3];
/** Tu kończy się rondo cylindra. */
const BRIM = 17;
let parts;
/** Cylinder osobno i reszta osobno, na wypadek gdyby coś go uniosło. */
const partsOf = (flicker) => (parts ||= [0, 1, 2].map((i) => [bodyOf('hat', i).crop(0, 0, DEALER_W, BRIM), bodyOf('hat', i).crop(0, BRIM, DEALER_W, DEALER_H - BRIM)]))[flicker % 3];

const L = { o: 'g5', O: 'g4', g: 'g2', d: 'g1' };
const eye = (rows) => Surface.from(rows, L);
/** Oczy: lewe, prawe powstaje z odbicia. */
const EYES = {
  calm: eye(['.....', 'dgggd', 'gOoOg', '.ddd.']),
  sharp: eye(['dg...', '.gOgd', '.dOog', '..dd.']),
  wide: eye(['.gOg.', 'gOoOg', 'OoooO', 'gOoOg', '.gOg.']),
  smile: eye(['.gOg.', 'gO.Og', 'd...d']),
  closed: eye(['.....', '.....', 'ddddd']),
};

/**
 * Rysuje krupiera. (x, y): lewy górny róg, look: [-1..1, 0..1] dokąd patrzy, flicker: klatka świecy. Dla tego w cylindrze jeszcze
 * hat: o ile pikseli uniósł się cylinder, lodger: dokąd patrzy ten, kto pod nim mieszka, od -1 do 1, a null znaczy, że zamknął oczy.
 */
export const dealerOf = (kind) => (s, x, y, { eyes = 'calm', look = [0, 0], flicker = 0, clip = null, hat = 0, lodger = 0 } = {}) => {
  if (hat > 0 && kind === 'hat') {
    const [top, rest] = partsOf(flicker), crown = y + BRIM;
    s.rect(x + 27, crown - hat, 20, hat, 'n0');
    s.blit(SNOUT, x + 32, crown - 5, { clip });
    if (lodger !== null) s.set(x + 34 + lodger, crown - 3, 'n0').set(x + 38 + lodger, crown - 3, 'n0');
    s.blit(top, x, y - hat, { clip }).blit(rest, x, crown, { clip });
  } else s.blit(bodyOf(kind, flicker), x, y, { clip });
  drawEyes(s, x + 28, y + 20, { eyes, look, clip });
};
export const drawDealer = dealerOf('hat');

/** Same oczy w ciemności, 18 px szerokości. */
export function drawEyes(s, x, y, { eyes = 'calm', look = [0, 0], clip = null } = {}) {
  const art = EYES[eyes], top = y + Math.round(look[1]) - (art.h > 4 ? 1 : 0);
  s.blit(art, x + Math.round(look[0]), top, { clip });
  s.blit(art, x + 13 + Math.round(look[0]), top, { clip, flipX: true });
}

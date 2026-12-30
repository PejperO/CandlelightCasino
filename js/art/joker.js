/*
 * Joker: składany z części, żeby mógł się ruszać. Rogi czapki to giętkie pasy z dzwonkami na końcach,
 * głowa jest narysowana na sztywno, a oczy, brwi i usta podmienia nastrój.
 * Wszystko jest płaskie, w dwóch tonach, tak jak figury na kartach: żadnego cieniowania na okrągło.
 */
import { swap } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { look } from './look.js';
import { spangle } from './luxury.js';
import { SUITS } from './styles.js';

const JOKER_W = 104;
/** Tułów i rękawy ciągną się głęboko pod krawędź, za którą stoi Bolec, więc nie widać ich końca, gdy się przechyla i podskakuje. */
const JOKER_H = 132;
/** Środek twarzy na płótnie Jokera. */
const CX = 52, CY = 62;

/** Materiał czapki i rękawów: strona światła i strona cienia. */
const RED = ['r3', 'r2'], BLUE = ['b3', 'b2'];

const LEGEND = {
  k: 'n0', 1: 'r1', 2: 'r2', 3: 'r3', p: 'r5', m: 'r0', t: 'r4', e: 'e4', E: 'e3',
  g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5',
  s: 's1', S: 's2', T: 's3',
  L: 'i4', I: 'i3', i: 'i2', d: 'i1',
};

/** Płaski pas wzdłuż łamanej [[x, y, połowa szerokości], ...]. side: z której strony pada światło. */
function ribbon(s, line, [light, dark], side) {
  const edge = (out) => line.map(([x, y, r], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)], [bx, by] = line[Math.min(line.length - 1, i + 1)], far = Math.hypot(bx - ax, by - ay);
    return [x + ((by - ay) / far) * r * out, y - ((bx - ax) / far) * r * out];
  });
  const fold = edge(0).reverse();
  s.poly([...edge(side), ...fold], light).poly([...edge(-side), ...fold], dark);
}

export const BELL = Surface.from(`
...kkkk...
..kOWWYk..
.kOWWWYYk.
kWWWWYYYGk
kWWWYYYYGk
kkkkkkkkkk
kYYYkkYGGk
.kYYkkGGk.
..kGGGGk..
...kkkk...`, LEGEND);

/** Twarz i kosmyk z boku: lewe połowy, prawe powstają z odbicia. */
const FACE = `
${Array(18).fill('gTTTTTTTTTTTTT').join('\n')}
kSTTTTTTTTTTTT
.kSTTTTTTTTTTT
.kSTTTTTTTTTTT
..kSTTTTTTTTTT
...kSSTTTTTTTT
....kkSSTTTTTT
......kkSSSSSS
........kkkkkk`;
const LOCK = `
......kkkkkk
.....kWWWWWW
....kWOWWWWW
....kWOWWWWY
...kWOWWWWWY
...kWOWWWWWY
...kWOWWWWYY
...kWWWWWWYY
..kWWWWWWWYY
..kWWWWWWYYY
..kWWWWWWYYg
..kWWWWWWYYg
.kWWWWYWWYYg
.kWWWWYWWYg.
.kWWWYWWWYg.
kWWWWYWWYYg.
kWWWYYWWYg..
kWWYgYWWYg..
.kkk.kWYYk..
.....kWYk...
.....kYk....
......k.....`;
/** Grzywka: trzy kosmyki zaczesane na bok, a pod nimi cień na czole. */
const FRINGE = `
YYYYYYYYYYYYYYYYYYYYYYYYYYYY
YYYYYYYYYYYYYYYYYYYYYYYYYYYY
YYYYYYYYYYYYYYYYYYYYYYYYYYYY
WWWWWWWWWWWWWWWWWWWWWWWWWWWW
WWOOOOWWWWWOOOOWWWWWWOOOWWWW
WOOWWWWWWOOOWWWWWWWOOWWWWWWW
OWWWWWWYOOWWWWWWgWWWWWWWYWWW
WWWWWWYgWWWWWWYgSWWWWWWYgWWW
WWWWWYgSWWWWWYgSSWWWWWYgSWWY
YWWWYgSSgWWWYgSSSgWWWYgSSgWY
gYWYgSSSgYWYgSSSSgYWYgSSSSgY
SgYgSSSSSgYgSSSSSSgYgSSSSSSg
SSgSSSSSSSgSSSSSSSSgSSSSSSSS`;
/** Złota opaska, pod którą chowają się nasady rogów. */
const BRIM = `
..........kkkkkkkkkk
.....kkkkkWWWOOOWWWW
..kkkWWWWWYYYYYYYYYY
.kWWWYYYYYYYYYYYYYYY
kWYYYYYYYYGGGGGGGGGG
kYYYYGGGGGkkkkkkkkkk
.kGGGkkkkk..........
..kkk...............`;

/** Kryza: płatki [kolor, cień, punkty, koniec z dzwonkiem], liczone od środka twarzy, lewa strona i środek. */
const PETALS = [
  ['g3', 'g2', [[-9, 16], [-21, 17], [-31, 31], [-18, 32], [-7, 24]], [-31, 31]],
  ['r3', 'r2', [[-3, 16], [-14, 17], [-18, 38], [-8, 31], [-2, 24]], [-18, 38]],
];

/** Tułów, w większości schowany za krawędzią ekranu albo panelem. */
const BODY = `
................kkkkkkkkkkkk
............kkkk222222222222
.........kkk2222222222222222
.......kk2222222222222222222
.....kk222222222222222222222
....k2222222222222212222222k
...k22222222222222111222222Y
..k222222222222221111122222k
..k222222212222222111222222k
.k2222222111222222212222222W
.k2222221111122222222222222Y
k22222222111222222222222222k
k22222222212222222222222222k
k22222222222222222222122222W
k22222222222222222221112222Y
k22222222222222222211111222k
k22222212222222222221112222k
k22222111222222222222122222W
k22221111122222222222222222Y
k22222111222222222222222222k
k22222212222222222222222222k
k22222222222222222222212222W
k22222222222222222222111222Y
k22222222222222222221111122k
k22221222222222222222111222k
k22211122222222222222212222W
k22111112222222222222222222Y
k22211122222222222222222222k
k22221222222222222222222222k
k22222222222222222221222222W
k22222222222222222211122222Y
k22222222222222222111112222k
k22222221222222222211122222k
k22222211122222222221222222W
k22222111112222222222222222Y
k22222211122222222222222222k
k22222221222222222222222222k
k22222222222222222222212222W
k22222222222222222222111222Y
k22222222222222222221111122k
k22222122222222222222111222k
k22221112222222222222212222W
k22211111222222222222222222Y`;

/** Rękawiczki, wszystkie dla dłoni po prawej stronie rysunku. */
const HANDS = {
  // palce zaciśnięte na krawędzi
  grip: `
.kkk.kkk.kkk.kkk.
kLLLkLLLkLLLkLLLk
kLLIkLLIkLLIkLLIk
kLLIkLLIkLLIkLLIk
kLIIkLIIkLIIkLIik
kLIikLIikLIikLIik
kIIikIIikIIikIiik
.kkk.kkk.kkk.kkk.`,
  // pistolet z palców, wycelowany w stół: mrugnięcie do gracza
  aim: `
.....kkk...........
....kLLLk..........
....kLLIk..........
....kLLIkkkkkkkkk..
...kLLLLLLLLLLLLLk.
...kLLLLLLLLLLLLIk.
...kLLLLLIkkkkkkk..
...kLLLLLLLLIk.....
...kLLLLIkkkk......
...kLLLLLLLLIk.....
...kLLLLIkkkk......
....kLLLLLIIk......
.....kYYYYYYGk.....
.....kYWYYYGGk.....
......kkkkkkk......`,
  // kciuk w górę
  thumb: `
.....kkk......
....kLLLk.....
....kLLIk.....
....kLLIk.....
...kLLLIkkkk..
.kkLLLLIkLLLk.
kLLLLLLkLLLLIk
kLLLLLLLkkkkkk
kLLLLLLkLLLLIk
kLLLLLLLkkkkkk
kLLLLLLkLLLIik
kLLLLLIIkkkkk.
.kIIIIkLLLIik.
..kiiiikkkkk..
..kYYYYYYYGk..
..kYWYYYYGGk..
...kkkkkkkk...`,
  // otwarta dłoń: no i co, rozkładam ręce
  open: `
.......kk.kk....
..kk..kLLkLLk...
.kLLk.kLLkLLkkk.
.kLLIkkLLkLLkLLk
..kLLkkLLkLLkLLk
..kLLIkLLkLIkLIk
...kLLkLLLLLLLIk
kkkkLLLLLLLLLLIk
kLLLkLLLLLLLLIik
.kLLLLLLLLLLLIk.
..kLLLLLLLLLIik.
...kILLLLLLIik..
....kiIIIIiik...
....kYYYYYYGk...
....kYWYYYGGk...
.....kkkkkkk....`,
};

const EYES = {
  open: `
.......
..kkk..
.kLLkk.
.kLLkk.
.kkkkk.
.kkkek.
.kkeEk.
..kkk..`,
  happy: `
.......
.......
..kkk..
.kkkkk.
kkk.kkk
kk...kk
.......
.......`,
  smug: `
.......
.......
.......
kkkkkkk
.kLLkk.
.kkkek.
..kkk..
.......`,
  wide: `
..kkk..
.kLLLk.
kLLLLLk
kLLkLLk
kLLkLLk
kLLLLLk
.kLLLk.
..kkk..`,
  closed: `
.......
.......
.......
.......
kk...kk
.kkkkk.
..kkk..
.......`,
};

const BROWS = {
  flat: ['.......', '.gggggg', 'ggggg..'],
  up: ['..gggg.', '.ggggg.', 'gg.....'],
  angry: ['ggg....', '.ggggg.', '...gggg'],
  sad: ['....ggg', '.ggggg.', 'gggg...'],
};

const MOUTHS = {
  smile: `
.k........k.
.kk......kk.
..kkkkkkkk..`,
  smirk: `
.........kk.
........kk..
.kk...kkk...
..kkkkkLk...`,
  grin: `
.kkkkkkkkkk.
.kLLLLLLLLk.
.kLLLLLLLLk.
.kmmmmmmmmk.
..kmttttmk..
...kkkkkk...`,
  tongue: `
.k........k.
.kkkkkkkkkk.
..kmmttttk..
...kkttttk..
.....kttk...
......kk....`,
  talk: `
..kkkkkkkk..
..kLLLLLLk..
..kmmmmmmk..
...kttttk...
....kkkk....`,
  small: `
....kkkk....
....kmmk....
....kttk....
....kkkk....`,
  shock: `
....kkkk....
...kmmmmk...
...kmmmmk...
...kmmmmk...
...kttttk...
....kkkk....`,
  wavy: `
..kk...kk...
.k..k.k..kk.
.....k......`,
};

/** Nastrój: oczy lewe i prawe, brwi lewa i prawa z przesunięciem w pionie, usta. */
const MOODS = {
  idle: { eyes: ['open', 'open'], brows: ['flat', 'flat'], lift: [0, 0], mouth: 'smile' },
  smug: { eyes: ['smug', 'smug'], brows: ['flat', 'up'], lift: [2, -1], mouth: 'smirk' },
  happy: { eyes: ['happy', 'happy'], brows: ['up', 'up'], lift: [-1, -1], mouth: 'grin' },
  wink: { eyes: ['open', 'happy'], brows: ['up', 'flat'], lift: [-1, 0], mouth: 'smirk' },
  shock: { eyes: ['wide', 'wide'], brows: ['up', 'up'], lift: [-2, -2], mouth: 'shock' },
  angry: { eyes: ['smug', 'smug'], brows: ['angry', 'angry'], lift: [3, 3], mouth: 'wavy' },
  sad: { eyes: ['open', 'open'], brows: ['sad', 'sad'], lift: [-1, -1], mouth: 'wavy' },
  rude: { eyes: ['smug', 'smug'], brows: ['angry', 'angry'], lift: [3, 3], mouth: 'grin' },
  cheeky: { eyes: ['happy', 'happy'], brows: ['up', 'up'], lift: [-1, -1], mouth: 'tongue' },
};

const sprite = (rows) => Surface.from(rows, LEGEND);
const parts = (set) => Object.fromEntries(Object.entries(set).map(([name, rows]) => [name, sprite(rows)]));
const eyes = parts(EYES), brows = parts(BROWS), mouths = parts(MOUTHS);

const redToBlue = swap({ r: 'b' });
/** Lewa połowa plus odbicie, w którym czerwień przechodzi w granat. */
function halves(rows) {
  const left = sprite(rows), s = new Surface(left.w * 2, left.h);
  return s.blit(left, 0, 0).blit(left, left.w, 0, { flipX: true, map: redToBlue });
}

const face = halves(FACE), brim = halves(BRIM), body = halves(BODY);
const lock = sprite(LOCK), fringe = sprite(FRINGE);
const hands = parts(HANDS);

/** O ile pikseli środkowy palec wystaje z pięści, gdy jest już cały na wierzchu. */
export const FINGER = 8;
/**
 * Środkowy palec, na najgorsze ruchy i dla tych, co szturchają: grzbiet dłoni, a po obu stronach zgięte palce.
 * Przy zerze to zwykła pięść, więc palec może wyjechać z niej jak na korbkę. Zapas ponad FINGER jest na rozpęd.
 */
for (let n = 0; n <= FINGER + 3; n++) {
  hands[`finger${n}`] = sprite([
    '..........kk.........',
    '.........kLLk........',
    // zgięcie w połowie palca
    ...Array.from({ length: n }, (_, i) => (i === 4 ? '........kLiiIk.......' : '........kLLLIk.......')),
    '....kkkkLLLIkkkk.....',
    '.kkkLLLkLLLIkLLLk....',
    'kLLkLLIkLLLIkLLIk....',
    'kLLkLLIkLLLIkLLIkkk..',
    'kLIkLLIkLLLIkLLIkLLk.',
    'kLLdLLLdLLLLdLLLkLLIk',
    'kLLdLLLdLLLLdLLLkLLIk',
    'kLLLLLLLLLLLLLLLkLLIk',
    'kLLLLLLLLLLLLLLLLLIik',
    'kiLLLLLLLLLLLLLLLIik.',
    '.kiILLLLLLLLLLIIiik..',
    '..kkYYYYYYYYYYYGkk...',
    '...kYWYYYYYYYYGGk....',
    '....kkkkkkkkkkkk.....',
  ]);
}
const smallBell = sprite(['.kkk.', 'kWOYk', 'kYYGk', 'kGkgk', '.kkk.']);
const mark = sprite(['.3.', '333', '333', '.3.']);
const nose = sprite(['ss', 'ss']);
const blush = sprite(['.ppp.', 'ppppp']);

const collar = (() => {
  const s = new Surface(72, 48), ox = 36, oy = 8 - 16;
  const petal = (color, shade, points, tip, mirror) => {
    const p = new Surface(s.w, s.h), side = mirror ? -1 : 1;
    const at = ([x, y]) => [ox + side * x, oy + y];
    p.poly(points.map(at), color);
    // dolna połowa płatka w cieniu
    p.poly([points[2], points[3], points[4], points[0]].map(at), shade);
    s.blit(p.outlined('n0'), -1, -1, { map: mirror ? redToBlue : null });
    const [tx, ty] = at(tip);
    s.blit(smallBell, tx - 2.5, ty - 2);
  };
  for (const part of PETALS) { petal(...part, false); petal(...part, true); }
  const front = new Surface(s.w, s.h);
  front.poly([[ox - 8, oy + 17], [ox + 8, oy + 17], [ox + 6, oy + 27], [ox, oy + 37], [ox - 6, oy + 27]], 'g3');
  front.poly([[ox + 2, oy + 17], [ox + 8, oy + 17], [ox + 6, oy + 27], [ox, oy + 37]], 'g2');
  s.blit(front.outlined('n0'), -1, -1);
  s.blit(smallBell, ox - 2.5, oy + 36);
  // obręcz przy szyi
  const ring = new Surface(28, 3).panel(0, 0, 28, 3, 'g3', 1);
  ring.rect(3, 0, 10, 1, 'g4').rect(1, 2, 26, 1, 'g2');
  s.blit(ring.outlined('n0'), ox - 15, oy + 14);
  return s;
})();

/**
 * Rogi czapki: łamana [x, y, połowa szerokości, ile punkt bierze z wychylenia dzwonka], liczona od środka twarzy.
 * Nasada stoi w miejscu, a koniec idzie za dzwonkiem.
 */
const SIDE = [[-9, -13, 10, 0], [-13, -26, 8, 0.15], [-19, -31, 7, 0.35], [-25, -30, 6, 0.55], [-31, -22, 4.5, 0.8], [-37, -8, 3, 1]];
const MIDDLE = [[0, -17, 9, 0], [0, -27, 9, 0.15], [4, -36, 7.5, 0.35], [10, -41, 6, 0.55], [15, -40, 5, 0.8], [20, -33, 3, 1]];
export const HORNS = [
  { line: SIDE, cloth: RED, side: -1 },
  { line: SIDE.map(([x, ...rest]) => [-x, ...rest]), cloth: BLUE, side: 1 },
  { line: MIDDLE, cloth: RED, side: 1 },
];

/**
 * Rysuje Jokera.
 * sway: wychylenie dzwonków [[dx, dy], ...] w kolejności HORNS; blink: zamknięte oczy;
 * mouth: usta inne niż w nastroju (mówienie); glance: przesunięcie oczu;
 * left, right: rękawiczka [nazwa, x, y] po danej stronie. x: odstęp od środka twarzy, y: w dół. Rękaw sam do niej sięga.
 */
export function drawJoker({ mood = 'idle', blink = false, mouth = null, sway = null, glance = 0, left = null, right = null } = {}) {
  const s = new Surface(JOKER_W, JOKER_H), { eyes: eyeSet, brows: browSet, lift, mouth: rest } = MOODS[mood], map = SUITS[look.suit];
  const flat = (...shape) => {
    const p = new Surface(JOKER_W, JOKER_H);
    ribbon(p, ...shape);
    s.blit(p.outlined('n0'), -1, -1, { map });
  };
  const horn = (i) => {
    const { line, cloth, side } = HORNS[i], [dx, dy] = sway ? sway[i] : [0, 0], [x, y] = line.at(-1);
    flat(line.map(([px, py, r, k]) => [CX + px + dx * k, CY + py + dy * k, r]), cloth, side);
    s.blit(BELL, CX + x + dx - 5, CY + y + dy - 2);
  };
  const arm = (hand, side) => {
    const [name, gap, down] = hand, glove = hands[name], x = CX + (side < 0 ? -gap - glove.w : gap), y = CY + down;
    // łokieć zawsze jest pod krawędzią, więc widać samo przedramię
    const wrist = x + glove.w / 2;
    flat([[wrist, JOKER_H + 4, 7], [wrist, y + glove.h - 1, 4.6]], side < 0 ? RED : BLUE, 1);
    s.blit(glove, x, y, { flipX: side < 0 });
  };

  horn(0);
  horn(1);
  s.blit(body, CX - body.w / 2, CY + 27, { map });
  if (left) arm(left, -1);
  if (right) arm(right, 1);
  s.blit(collar, CX - collar.w / 2, CY + 8, { map });
  s.blit(lock, CX - 22, CY - 13).blit(lock, CX + 10, CY - 13, { flipX: true });
  s.blit(face, CX - face.w / 2, CY - 11).blit(fringe, CX - fringe.w / 2, CY - 14);
  horn(2);
  s.blit(brim, CX - brim.w / 2, CY - 19);

  s.blit(blush, CX - 13, CY + 5).blit(blush, CX + 8, CY + 5);
  s.blit(mark, CX - 9, CY + 5);
  const eye = (i) => eyes[blink && eyeSet[i] !== 'happy' ? 'closed' : eyeSet[i]];
  s.blit(eye(0), CX - 10 + glance, CY - 2);
  s.blit(eye(1), CX + 3 + glance, CY - 2);
  s.blit(brows[browSet[0]], CX - 11, CY - 6 + lift[0]);
  s.blit(brows[browSet[1]], CX + 4, CY - 6 + lift[1], { flipX: true });
  s.blit(nose, CX - 1, CY + 5);
  const lips = mouths[mouth || rest];
  s.blit(lips, CX - 6, CY + 8);
  return look.suit === 'cosmos' ? spangle(s) : s;
}

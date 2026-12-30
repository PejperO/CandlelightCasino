/*
 * Król, dama i walet. Każdy portret to lewa połowa odbita w prawo plus niesymetryczne dodatki.
 * Kolor stroju i włosów zależy od koloru karty, więc z trzech rysunków powstaje dwanaście postaci.
 */
import { Surface } from '../gfx/surface.js';

const LOOKS = {
  spade: { robe: ['b0', 'b1', 'b2', 'b3'], hair: ['n1', 'n2', 'n4'], gem: 'b4' },
  heart: { robe: ['r0', 'r1', 'r2', 'r3'], hair: ['w2', 'w3', 'w4'], gem: 'r4' },
  diamond: { robe: ['g0', 'g1', 'g2', 'g3'], hair: ['g1', 'g2', 'g4'], gem: 'r4' },
  club: { robe: ['e0', 'e1', 'e2', 'e3'], hair: ['w0', 'w1', 'w3'], gem: 'e5' },
};
const BASE = {
  k: 'n0', x: 'n0', w: 'i4', i: 'i2', I: 'i3', L: 'i4', s: 's1', S: 's2', t: 's3', c: 's1', m: 'r3', M: 'r2',
  g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5',
};

const KING = {
  half: `
.............k
............kO
............kW
.....k.....kWY
....kWk....kYG
....kYWk..kWYG
....kGYWkkWYGj
....kGGYWWYYjj
....kGGYYYYYGj
....kgGGYYYYYG
....kWWjWWWjWW
....kggggggggg
...khhssssssss
...khHSSSSSSSS
...khHkkkkSSSS
...khSSSSSSSSt
...khSSwxxSStt
...khSSwxxSStt
...khSSSSSSSSt
...khcccSSSSss
...khHccSHHHHs
...khHHSHHyyHH
...khHHHHyHHHk
...khHyHHHHkmm
....khHyHHHHkk
....khHHyHHHHH
...kkkhHHyHHHy
..kLLkkhHHyHHy
.kLLILLkhHHyHH
kLLxLLLLkhHHyH
kLILLLxLLkkhHH
kiLLLLLLLLikkh
k3iLxLLLLLLLik
k433iiLLLxLLLL
k44333iiiLLLLx
k444333332iiLL
k3444333332Wii
k33444433321WY
k2334444333kYj
k2233444433kjj
k1223344443kYj
k1122334444kkk
`,
  props: [],
};

const QUEEN = {
  half: `
..............
.............k
............kO
...........kkW
......k...kWWY
.....kWk.kWYGj
.....kYWkWYGjj
.....kGYWYYYGj
....kkgWjWWWjW
..kkhhkggggggg
.khHHHHkkkkkkk
.khHyyHHHHHHHH
khHyyHHHHhSSSS
khHyHHHhSSSSSS
khHyHHhSSSSSSS
khHyHhSSkkkSSS
khHyHhSSSSSSSS
khHHHhkkkkSSSS
khHHHhSkwxxSSS
khHHHhSSwxxSSS
khHyHhSSSSSSSs
khHyHhcccSSSSS
khHyHhScSSSSSm
khHyHHhSSSSSmm
khHHyHhSSSSSSM
khHHyHHhSSSSSS
khHHHyHkhsSSSS
.khHHyHHkkssss
.khHHHyHksSSSS
..khHHyHHkSSSS
..khHHHHkSSSSS
...khhhkSWSSSS
...kkkkSSSWYSS
..k433kSSSSSWj
.k4433kSSSSSSW
.k44333kkSSSSS
k444333343kkSS
k4443333Y343kk
k34433334Y333Y
k33443333WY33Y
k2334433333Wjj
k22334433333Wj
`,
  props: [],
};

const JACK = {
  half: `
..............
..............
..............
........kkkkkk
......kk444444
.....k44443333
....k444333333
...k4433333222
...k4333332222
...k3333222222
...k2222222222
...kWWWWWWWWWW
...kGgGGgGGgGG
....kkkkkkkkkk
...khHHHHHHHHH
..khHyyHHyyHHy
..khHyHHHhSSHh
..khHyHhSSSSSS
..khHHhSSSSSSS
..khHHhSkkkSSS
..khHHhSSSSSSS
..khHHhSwxxSSt
..khHHhSwxxSSt
..khHhSSSSSSSs
...khhcccSSSSS
....khScSSSSSS
.....kSSSSSkmm
.....ksSSSSSMM
......ksSSSSSS
.......kssSSSS
........kkssss
....kkkkLkkkkk
...kLLILLLILLL
..kLLIkLLIkLLI
..kIIkkIIkkIIk
..kkk4kkk4kkkk
.k44333333333W
k444333333333Y
k4443333333k3G
k4433333333k3W
k3433333332k3Y
k3343333332k3G
`,
  props: [
    // pióro przy czapce
    { x: 17, y: 0, art: `
......kkk.
....kkLLIk
...kLLLIIk
..kLLLIIk.
.kLLLIIk..
.kLLIIk...
.kLIIk....
kLIIk.....
kIIk......
kik.......
.k........` },
  ],
};

/** Zamknięte oczy: górny wiersz oka znika, dolny staje się kreską. */
function closeEyes(half) {
  let row = 0;
  return half.replace(/wxx/g, () => (row++ ? 'kkk' : 'SSS'));
}

function portrait({ half, props }, suit, blink) {
  const { robe, hair, gem } = LOOKS[suit];
  const legend = { ...BASE, 1: robe[0], 2: robe[1], 3: robe[2], 4: robe[3], h: hair[0], H: hair[1], y: hair[2], j: gem };
  const left = Surface.from(blink ? closeEyes(half) : half, legend);
  const s = new Surface(left.w * 2, left.h);
  s.blit(left, 0, 0).blit(left, left.w, 0, { flipX: true });
  for (const { x, y, art } of props) s.blit(Surface.from(art, legend), x, y);
  return s;
}

export const court = (rank, suit, blink = false) => portrait({ K: KING, Q: QUEEN, J: JACK }[rank], suit, blink);

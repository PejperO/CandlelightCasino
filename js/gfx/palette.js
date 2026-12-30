/*
 * Paleta "royal casino". Cała gra jest rysowana wyłącznie tymi kolorami.
 *
 * Kolory są ułożone w rampy od najciemniejszego do najjaśniejszego. Cień i światło to przejście
 * o stopień w dół albo w górę rampy, a nie przezroczystość, więc nic nie wychodzi poza paletę.
 */

export const RAMPS = {
  // śliwkowa noc: kontury, cienie, tło
  n: ['#0e0815', '#1a0f24', '#2b1836', '#442650', '#6a4372', '#9a6f9b'],
  // burgundowy aksamit
  r: ['#2c0a1c', '#4b0f26', '#731930', '#a22a3c', '#d24a48', '#f08d6c'],
  // stare złoto i światło świec
  g: ['#412113', '#774219', '#b17224', '#e0a43b', '#f8d070', '#fff2bd'],
  // szmaragdowe sukno
  e: ['#061a1c', '#0a2b2a', '#0f4139', '#185c48', '#2f845b', '#74bd82'],
  // drewno
  w: ['#1a0d0f', '#311817', '#502921', '#78432c', '#a86c40', '#d29d62'],
  // kość słoniowa: karty, papier, twarze
  i: ['#735357', '#ab8674', '#dbbf99', '#f5e5c4', '#fffaec'],
  // królewski granat
  b: ['#0c0b25', '#181a45', '#2b3276', '#4c68b8', '#91b8ea'],
  // skóra
  s: ['#9f5947', '#d68d68', '#f4bc8f', '#ffdfba'],
};

/** Nazwa koloru -> indeks. 0 to przezroczystość. */
export const C = { _: 0 };
/** Indeks -> [r, g, b] */
export const RGB = [[0, 0, 0]];

for (const [ramp, colors] of Object.entries(RAMPS)) {
  colors.forEach((hex, i) => {
    C[ramp + i] = RGB.length;
    RGB.push([1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)));
  });
}

/** Tabela przejść, np. remap({ e3: 'r3' }). Domyślnie każdy kolor zostaje sobą. */
export function remap(change = {}) {
  const table = new Uint8Array(256).map((_, i) => i);
  for (const [from, to] of Object.entries(change)) table[C[from]] = C[to];
  return table;
}

function step(by, ends) {
  const table = remap();
  for (const [ramp, colors] of Object.entries(RAMPS)) {
    colors.forEach((_, i) => {
      const to = i + by;
      table[C[ramp + i]] = colors[to] ? C[ramp + to] : ends(ramp, i);
    });
  }
  return table;
}

/** Stopień ciemniej; najciemniejsze schodzą do śliwkowej nocy. */
export const DARKER = step(-1, (ramp) => (ramp === 'n' ? C.n0 : C.n1));
/** Dwa stopnie ciemniej. */
const DARKEST = DARKER.map((c) => DARKER[c]);
/** Stopień jaśniej; najjaśniejsze zostają. */
export const LIGHTER = step(1, (ramp, i) => C[ramp + i]);
/** Tabele o n stopni w dół albo w górę: SHIFT[-2] to dwa stopnie ciemniej. */
export const SHIFT = { 0: remap(), 1: LIGHTER, [-1]: DARKER, [-2]: DARKEST, [-3]: DARKEST.map((c) => DARKER[c]) };
/** Wszystko na biało: błysk trafienia. */
export const FLASH = remap().map((c) => (c ? C.i4 : 0));

/** Podmiana całej rampy, np. koloru sukna albo stroju: swap({ e: 'r' }). */
export function swap(pairs) {
  const table = remap();
  for (const [from, to] of Object.entries(pairs)) {
    const last = RAMPS[to].length - 1;
    RAMPS[from].forEach((_, i) => { table[C[from + i]] = C[to + Math.min(i, last)]; });
  }
  return table;
}

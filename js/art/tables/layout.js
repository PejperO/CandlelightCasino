/* Sukno ruletki: siatka numerów z zerem, tuziny i pola zewnętrzne. Zna też miejsce każdego żetonu i mówi, na które pole pokazuje mysz. */
import { SPOTS, colorOf } from '../../game/roulette/wheel.js';
import { C } from '../../gfx/palette.js';
import { royal10, small7, tiny5 } from '../font.js';

/** Pola pod tuzinami, od lewej. */
export const OUTER = ['low', 'even', 'red', 'black', 'odd', 'high'];
/** Tyle pikseli od linii żeton należy jeszcze do linii, a nie do numeru. */
const NEAR = 4;

/** (x, y): lewy górny róg, cw, ch: pole numeru, low: wysokość dolnych rzędów. */
export function gridLayout({ x, y, cw, ch, low, zero = 16, side = 25 }) {
  const gx = x + zero, right = gx + cw * 12, bottom = y + ch * 3, boxes = { n0: [x, y, zero, ch * 3] };
  for (let n = 1; n <= 36; n++) boxes[`n${n}`] = [gx + Math.floor((n - 1) / 3) * cw, y + (2 - ((n - 1) % 3)) * ch, cw, ch];
  for (const i of [1, 2, 3]) {
    boxes[`column-${i}`] = [right, y + (3 - i) * ch, side, ch];
    boxes[`dozen-${i}`] = [gx + (i - 1) * cw * 4, bottom, cw * 4, low];
  }
  OUTER.forEach((id, i) => { boxes[id] = [gx + i * cw * 2, bottom + low, cw * 2, low + 1]; });
  return { x, y, cw, ch, low, gx, right, bottom, boxes, w: zero + cw * 12 + side, h: ch * 3 + low * 2 + 1 };
}

const mid = ([x, y, w, h]) => [x + w / 2, y + h / 2];
/** Środek żetonu na polu. Zakłady na rząd i dwa rzędy leżą na górnym brzegu siatki. */
export function chipAt(grid, spot) {
  const { kind, numbers } = SPOTS[spot], { boxes, y, gx, cw } = grid;
  if (boxes[spot]) { const [cx, cy] = mid(boxes[spot]); return [cx, cy]; }
  const real = numbers.filter((n) => n).map((n) => mid(boxes[`n${n}`])), avg = (i) => real.reduce((sum, p) => sum + p[i], 0) / real.length;
  if (numbers[0] === 0) return [gx, kind === 'corner' ? y : avg(1)];
  if (kind === 'street' || kind === 'line') return [avg(0), y];
  return [avg(0), avg(1)];
}

/** Pole pod punktem albo null. Przy liniach wychodzą zakłady na kilka numerów. */
export function spotAt({ x, y, cw, ch, gx, right, bottom, boxes }, px, py) {
  if (px >= gx - 3 && px < right && py >= y - 6 && py < bottom) {
    const u = px - gx, col = Math.min(11, Math.max(0, Math.floor(u / cw))), row = Math.min(2, Math.max(0, Math.floor((py - y) / ch))), n = col * 3 + 3 - row;
    const left = u - col * cw < NEAR, wide = (col + 1) * cw - u <= NEAR && col < 11, top = py - y - row * ch < NEAR, low = (row + 1) * ch - (py - y) <= NEAR && row < 2;
    const a = left ? n - 3 : n; // numer w lewej z dwóch kolumn
    if (py - y < NEAR) { // górny brzeg: rząd albo dwa rzędy
      const first = col * 3 + 1;
      if (left && col === 0) return 'corner-0-1-2-3';
      if (left || wide) { const from = left ? first - 3 : first; return `line-${[0, 1, 2, 3, 4, 5].map((i) => from + i).join('-')}`; }
      return `street-${first}-${first + 1}-${first + 2}`;
    }
    if (left && col === 0) return top ? (row === 2 ? 'street-0-1-2' : 'street-0-2-3') : low ? (row === 1 ? 'street-0-1-2' : 'street-0-2-3') : `split-0-${n}`;
    if (left || wide) {
      if (top) return `corner-${a}-${a + 1}-${a + 3}-${a + 4}`;
      if (low) return `corner-${a - 1}-${a}-${a + 2}-${a + 3}`;
      return `split-${a}-${a + 3}`;
    }
    if (top) return `split-${n}-${n + 1}`;
    if (low) return `split-${n - 1}-${n}`;
    return `n${n}`;
  }
  return Object.keys(boxes).find((id) => { const [bx, by, bw, bh] = boxes[id]; return px >= bx && px < bx + bw && py >= by && py < by + bh; }) || null;
}

const INK = { red: ['r3', 'r2', 'r4'], black: ['n1', 'n0', 'n3'], green: ['e4', 'e3', 'e5'] };

/** Romb na polu koloru, jak na prawdziwym suknie, więc nie trzeba tam słów. */
function diamond(s, cx, cy, r, id, bright) {
  const [base, dark, light] = INK[id], wide = r * 2 + 3;
  for (let dy = -r - 1; dy <= r + 1; dy++) { const half = Math.round(((r + 1 - Math.abs(dy)) * wide) / (r + 1)); s.rect(cx - half, cy + dy, half * 2 + 1, 1, 'n0'); }
  for (let dy = -r; dy <= r; dy++) { const half = Math.round(((r - Math.abs(dy)) * wide) / (r + 1)); s.rect(cx - half, cy + dy, half * 2 + 1, 1, bright ? light : dy < 0 ? (id === 'red' ? light : base) : id === 'red' ? base : dark); }
}

/** Same pola numerów do pierwszych count, bez cyfr: na ściągę. */
export function drawCells(s, { boxes, gx, y, cw, ch }, count) {
  s.rect(gx - 1, y - 1, (count / 3) * cw + 1, ch * 3 + 1, 'e5');
  for (let n = 1; n <= count; n++) { const [bx, by, bw, bh] = boxes[`n${n}`]; s.rect(bx, by, bw - 1, bh - 1, INK[colorOf(n)][0]); }
  return s;
}

/** Całe sukno. words: napisy na polach zewnętrznych, cloth: podmiana kolorów sukna ze sklepiku, hot: numery, które mają się świecić, lucky: wylosowany. */
export function drawGrid(s, grid, words, { hot = null, spot = null, lucky = null, time = 0, cloth = null } = {}) {
  const dyed = (name) => cloth?.[C[name]] ?? C[name], line = dyed('e5');
  const { boxes, x, y, w, ch, gx, right, bottom, low } = grid, lit = new Set(hot || []), blink = time % 0.5 < 0.28;
  // białe linie jak na prawdziwym suknie
  s.panel(x - 1, y - 1, gx - x + 1, ch * 3 + 2, line, 4).rect(gx - 1, y - 1, right - gx + 1, ch * 3 + 2, line).rect(right, y - 1, w - (right - x) + 1, ch * 3 + 2, line).rect(gx - 1, bottom, right - gx + 1, low * 2 + 2, line);
  for (let n = 0; n <= 36; n++) {
    const [bx, by, bw, bh] = boxes[`n${n}`], win = n === lucky && blink, on = lit.has(n), [base, dark, light] = INK[colorOf(n)], font = n ? (bw >= 17 && bh >= 16 ? small7 : tiny5) : royal10;
    if (n) s.rect(bx, by, bw - 1, bh - 1, win ? 'g4' : on ? light : base).rect(bx, by + bh - 2, bw - 1, 1, win ? 'g2' : on ? base : dark);
    else s.panel(bx, by, bw - 1, bh - 1, win ? 'g4' : on ? light : base, 3);
    const ink = win ? 'n0' : 'i4';
    font.draw(s, String(n), Math.round(bx + (bw - 1 - font.measure(String(n))) / 2), Math.round(by + (bh - font.height) / 2), ink);
  }
  for (const id of ['column-1', 'column-2', 'column-3', 'dozen-1', 'dozen-2', 'dozen-3', ...OUTER]) {
    const [bx, by, bw, bh] = boxes[id], hit = lucky !== null && SPOTS[id].numbers.includes(lucky) && blink, on = spot === id, color = id === 'red' || id === 'black';
    s.rect(bx, by, bw - 1, bh - 1, hit ? 'g3' : dyed(on ? 'e4' : 'e3'));
    if (color) { diamond(s, Math.round(bx + (bw - 1) / 2), Math.round(by + (bh - 1) / 2), Math.min(6, Math.floor(bh / 2) - 2), id, on || hit); continue; }
    const text = words[id], font = small7.measure(text) <= bw - 3 ? small7 : tiny5;
    font.draw(s, text, Math.round(bx + (bw - 1 - font.measure(text)) / 2), Math.round(by + (bh - font.height) / 2), hit ? 'n0' : 'i3');
  }
  return s;
}

/** Pasek z ostatnimi numerami. Najnowszy z prawej, w złotej ramce. */
export function drawBoard(s, numbers, x, y, w, label) {
  const from = label ? small7.draw(s, label, x, y + 3, 'e5') + 4 : x, fit = Math.floor((x + w - from) / 15), shown = numbers.slice(-fit);
  shown.forEach((n, i) => {
    const bx = from + i * 15, last = i === shown.length - 1, [base] = INK[colorOf(n)];
    s.panel(bx, y, 14, 13, last ? 'g4' : 'n0', 1).panel(bx + 1, y + 1, 12, 11, base, 1);
    small7.draw(s, String(n), Math.round(bx + 7 - small7.measure(String(n)) / 2), y + 3, last ? 'i4' : 'i2');
  });
  return s;
}


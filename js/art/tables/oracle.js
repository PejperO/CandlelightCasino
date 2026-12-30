/* Wyrocznia na stole: kryształowa kula na złotej podstawce i zimny ogień, w którym płoną oddane karty. */
import { Surface, dither } from '../../gfx/surface.js';
import { CARD_H, CARD_W, drawFace } from '../cards.js';
import { drawOrb } from '../tower.js';

const STAND = (() => {
  const s = new Surface(40, 14);
  s.ellipse(19.5, 9, 19, 4.4, 'n0').ellipse(19.5, 8.4, 18, 3.8, 'g2').ellipse(19.5, 7.8, 16.5, 3, 'g3').ellipse(19.5, 7.4, 13, 2, 'w1');
  s.poly([[10, 2], [29, 2], [26, 8], [13, 8]], 'n0').poly([[11, 2], [28, 2], [25, 7], [14, 7]], 'g3').rect(11, 2, 18, 1, 'g5').rect(14, 6, 12, 1, 'g1');
  for (const x of [4, 12, 26, 34]) s.set(x, 9 + (x > 5 && x < 34 ? 1 : 0), 'g5');
  return s;
})();

/** Kula na podstawce. Środek kuli w (cx, cy), heat od 0 do 1: jak bardzo coś w niej widać. */
export function drawBall(s, cx, cy, r, time, heat) {
  s.shadow(STAND, cx - 18, cy + r - 2).blit(STAND, cx - 20, cy + r - 4);
  drawOrb(s, cx, cy, r, time, heat);
}

/** Karta w zimnym ogniu. at: od 0 (cała) do 1 (nic z niej nie zostało). Ogień idzie od dołu. */
export function drawAsh(s, { rank, suit }, x, y, at, time) {
  const face = drawFace(rank, suit);
  for (let i = 0; i < CARD_W; i++) {
    const tongue = Math.sin(i * 0.55 + time * 9) * 2.4 + Math.sin(i * 1.7 - time * 13) * 1.6, edge = Math.round(CARD_H + 5 - at * (CARD_H + 16) + tongue);
    for (let j = 0; j < Math.min(CARD_H, edge); j++) { const c = face.get(i, j); if (c) s.set(x + i, y + j, edge - j < 5 && dither(i, j, 1 - (edge - j) / 6) ? 'n1' : c); }
    for (let k = 0; k < 8; k++) { const j = edge + k; if (j >= 0 && j < CARD_H && dither(x + i, y + j, 1 - k / 9)) s.set(x + i, y + j, k < 1 ? 'i4' : k < 3 ? 'b4' : k < 5 ? 'b3' : 'b2'); }
  }
}

/** Złoty romb nad kartą, którą zostawiłby Bolec. */
export function drawTip(s, x, y) { for (let j = -3; j <= 3; j++) { const w = 3 - Math.abs(j); s.rect(x - w - 1, y + j, w * 2 + 3, 1, 'n0'); } for (let j = -2; j <= 2; j++) { const w = 2 - Math.abs(j); s.rect(x - w, y + j, w * 2 + 1, 1, j < 0 ? 'g5' : 'g3'); } }

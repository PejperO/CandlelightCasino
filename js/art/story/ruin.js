/*
 * Zamek, którego nie ma: ten sam front co na ekranie tytułowym, tylko po wiekach. Gdy czas rusza wstecz, kamienie wstają ze śniegu
 * i jeden po drugim wracają na swoje miejsca, a potem w oknach zapala się światło.
 */
import { C } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { GATE_H, GATE_W, facade, leaf, drawLeaves } from '../hall/facade.js';
import { random } from '../room.js';
import { snowed } from '../seasons.js';

const CW = 11, CH = 7;
const clamp = (v) => Math.max(0, Math.min(1, v));

export class Ruin {
  constructor(w, h) {
    const cx = Math.round(w / 2), ground = h - Math.max(18, Math.round((h - 216) * 0.3) + 18), view = this.view = facade(w, h, cx, ground, { tale: true }), rnd = random(77);
    Object.assign(this, { w, h, cx, ground, leaf: leaf() });
    // cały zamek z zamkniętymi wrotami, po ciemku i przy pochodniach
    const whole = (art) => { const s = art.copy(); drawLeaves(s, view, this.leaf, 0, 0, false); return s; };
    this.dim = whole(view.dim);
    this.lit = whole(view.art);
    // do tej wysokości mur się zachował: poszarpane kikuty baszt i łuk z jednym ramieniem
    const top = Float32Array.from({ length: w }, (_, x) => {
      const d = (x - cx) / 150, side = Math.abs(x - cx) - 88, tower = side > 0 && side < 58, stump = tower ? (x < cx ? 0.5 : 0.24) : Math.abs(x - cx) < GATE_W / 2 + 12 ? (x < cx - 6 ? 0.86 : x > cx + GATE_W / 2 - 6 ? 0.4 : 0.02) : side > 0 ? 0.2 : x < cx ? 0.52 : 0.3;
      return ground - (GATE_H + 30) * clamp(stump + Math.sin(x * 0.21) * 0.05 + Math.sin(x * 0.067 + 2) * 0.08 - Math.abs(d) * 0.03);
    });
    this.cells = [];
    const left = new Surface(w, h);
    for (let row = 0, y = ground - CH; y > -CH; y -= CH, row++) {
      for (let x = -(row % 2) * (CW >> 1); x < w; x += CW) {
        const px = new Surface(CW, CH);
        let any = 0;
        for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) if (this.wall(x + i, y + j)) { px.set(i, j, this.dim.get(x + i, y + j)); any++; }
        if (!any) continue;
        const mid = Math.max(0, Math.min(w - 1, x + (CW >> 1))), stays = y + CH / 2 > top[mid] + (rnd() - 0.5) * 9;
        if (stays) { left.blit(px, x, y); continue; }
        const pile = rnd() < 0.2, away = (rnd() - 0.5) * 46;
        this.cells.push({ px, x, y, fx: x + away, fy: ground - (pile ? 2 + rnd() * 7 : -3), pile, at: 0.05 + 0.72 * (row / (ground / CH)) + rnd() * 0.12 });
      }
    }
    for (const cell of this.cells) if (cell.pile) left.blit(cell.px, cell.fx, cell.fy);
    this.stand = snowed(left, 3);
    // suche krzaki między kamieniami
    for (let i = 0; i < w / 26; i++) { const x = rnd() * w, y = ground - 1; for (let k = 0; k < 4; k++) { const a = -0.6 - rnd() * 2, long = 5 + rnd() * 9; this.stand.line(x, y, x + Math.cos(a) * long, y + Math.sin(a) * long, k % 2 ? 'n0' : 'w1'); } }
  }

  /** Czy w tym punkcie stoi mur albo wrota. */
  wall(x, y) {
    const { view: { stone, gate: [gx, gy] }, w } = this;
    return x >= 0 && y >= 0 && x < w && y < this.ground && (stone(x, y) || (x >= gx && x < gx + GATE_W && y >= gy && y < gy + GATE_H && this.dim.get(x, y) > 0));
  }

  /** back: od 0 (ruina) do 1 (zamek stoi cały), light: od 0 do 1, jak bardzo już się w nim pali. */
  draw(s, back, light = 0) {
    const { view: { bare, panes }, w, h, lit, dim } = this;
    if (back >= 1) s.px.set(dim.px);
    else {
      s.px.set(bare.px);
      s.blit(this.stand, 0, 0);
      if (back > 0) for (const { px, x, y, fx, fy, at } of this.cells) {
        const u = clamp((back - at) / 0.16);
        if (u <= 0) continue;
        const v = u * u * (3 - 2 * u), swing = Math.sin(u * Math.PI);
        s.blit(px, fx + (x - fx) * v + swing * (fx > x ? 7 : -7), fy + (y - fy) * v - swing * 5);
      }
    }
    if (light > 0) for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (dither(x, y, light)) s.px[i] = lit.px[i];
    // okna zapalają się po kolei, a do tego czasu są ślepe
    panes.forEach(([x, y, pw, ph], i) => { if (light < 0.2 + i * 0.22) for (let j = 0; j < ph; j++) for (let k = 0; k < pw; k++) if ([C.g1, C.g2, C.g3, C.g4, C.g5].includes(s.get(x + k, y + j))) s.set(x + k, y + j, 'n1'); });
    return s;
  }
}

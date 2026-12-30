import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_H, CARD_W } from '../js/art/cards.js';
import { grid, isPhone, turned } from '../js/core/screen.js';
import { spread, tableLayout } from '../js/scenes/layout.js';
import { DEVICES, WIDE, screenOf } from './devices.js';

test('siatka: piksel gry jest całkowity, a obraz wypełnia ekran', () => {
  for (const device of [...DEVICES, ...WIDE]) {
    const [name, cw, ch, dpr] = device, dw = Math.round(cw * dpr), dh = Math.round(ch * dpr), { pixel, w, h } = grid(dw, dh);
    assert.ok(Number.isInteger(pixel) && pixel >= 1, name);
    assert.ok(w * pixel >= dw && w * pixel < dw + pixel && h * pixel >= dh && h * pixel < dh + pixel, name);
  }
});

test('telefon trzyma pion także na boku, a tablet, rozłożony składak i komputer wolno obracać', () => {
  for (const [name, width, height, touch, phone] of [
    ['iPhone 14', 390, 844, true, true], ['iPhone 14 w poziomie', 844, 390, true, true], ['iPhone Duo złożony', 466, 678, true, true],
    ['iPhone Duo rozłożony', 951, 669, true, false], ['Fold rozłożony', 750, 832, true, false], ['tablet', 1024, 768, true, false], ['mały laptop', 1024, 576, false, false],
  ]) assert.equal(isPhone({ width, height }, touch), phone, name);
  assert.deepEqual([0, 90, -90, 270, 180].map(turned), [0, 90, 270, 270, 0]); // window.orientation mówi -90, a screen.orientation 270
  assert.ok(grid(750 * 2, 700 * 2).portrait && !grid(951, 585).portrait, 'prawie kwadratowy ekran bierze układ z większymi kartami');
});

test('stół mieści się na każdym ekranie, a karty się nie zasłaniają', () => {
  for (const device of [...DEVICES, ...WIDE]) {
    const [name] = device, screen = screenOf(device), at = tableLayout(screen), { w, h, safe } = screen;
    const note = `${name} ${w}x${h}`;
    assert.ok(at.arcY >= safe.top + 20 && at.dealerY > at.arcY, note);
    assert.ok(at.playerY >= at.dealerY + CARD_H + 3, `${note}: rzędy kart ${at.dealerY} i ${at.playerY}`);
    assert.ok(at.playerY + CARD_H + (at.portrait ? 9 : 0) <= at.panelY, `${note}: karty wchodzą na panel`);
    assert.ok(at.panelY + 12 + at.rows[0] + (at.rows[1] ? at.rows[1] + 2 : 0) <= h - at.floor + 1, `${note}: przyciski poza ekranem`);
    assert.ok(at.portrait || at.bubble.width >= 78, `${note}: dymek ${at.bubble.width}`);
    if (at.portrait) assert.ok(at.bubble.width >= 78 && at.bubble.x + at.bubble.width + 16 <= w, `${note}: dymek`);
    const [sx, sy] = at.stack;
    assert.ok(sx >= 4 && sx + 28 <= w && sy < at.panelY, `${note}: żetony`);
  }
});

test('ręka krupiera i gracza stoją na środku i nie wychodzą poza ekran', () => {
  for (const device of [...DEVICES, ...WIDE]) {
    const screen = screenOf(device), at = tableLayout(screen);
    for (let n = 1; n <= 9; n++) {
      const [box] = spread([n], 0, at);
      assert.ok(Math.abs(box.x + box.width / 2 - screen.w / 2) <= 1, `${device[0]}: ${n} kart nie na środku`);
      assert.ok(box.x >= 0 && box.x + box.width <= screen.w);
    }
  }
});

test('do czterech rąk po rozdzieleniu widać każdą', () => {
  for (const device of [...DEVICES, ...WIDE]) {
    const screen = screenOf(device), at = tableLayout(screen), note = `${device[0]} ${screen.w}`;
    for (const sizes of [[2, 1], [2, 2], [5, 4], [3, 1, 1], [2, 4, 1], [3, 3, 4], [2, 1, 1, 1], [3, 3, 2, 1], [3, 3, 3, 4], [5, 3, 1, 1]]) {
      for (let active = 0; active < sizes.length; active++) {
        const boxes = spread(sizes, active, at);
        assert.ok(boxes[0].x >= 2 && boxes.at(-1).x + boxes.at(-1).width <= screen.w - 2, `${note}: ${sizes} poza ekranem`);
        for (let i = 1; i < boxes.length; i++) assert.ok(boxes[i].x - boxes[i - 1].x >= 14, `${note}: ${sizes}, ręka ${i - 1} zasłonięta`);
        assert.ok(boxes[active].width <= CARD_W + 16 * 8 && (sizes[active] < 2 || boxes[active].step >= 9), `${note}: ${sizes} aktywna ${active} ma krok ${boxes[active].step}`);
      }
    }
  }
});

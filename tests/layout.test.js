/* Siatka pikseli i miejsce na karty na każdym ekranie. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_H, CARD_W } from '../js/art/cards.js';
import { grid, isPhone } from '../js/core/screen.js';
import { spread, tableLayout, wideLayout } from '../js/scenes/layout.js';
import { DEVICES, screenOf } from './devices.js';

test('siatka: piksel gry jest całkowity, a obraz wypełnia ekran', () => {
  for (const [name, cw, ch, dpr] of DEVICES) {
    const dw = Math.round(cw * dpr), dh = Math.round(ch * dpr), { pixel, w, h } = grid(dw, dh);
    assert.ok(Number.isInteger(pixel) && pixel >= 1, name);
    // większe ekrany mają po bokach ciemną ramę, bo sala ma swój największy rozmiar
    assert.ok((w === 620 || w * pixel >= dw) && w * pixel < dw + pixel && (h === 288 || h * pixel >= dh) && h * pixel < dh + pixel, name);
  }
  for (const device of DEVICES) { const { w, h } = screenOf(device); assert.ok(w >= 384 && h >= 200 && w >= h, `${device[0]}: ${w}x${h}`); }
  for (const [name, width, height, touch, phone] of [['iPhone 14', 390, 844, true, true], ['iPhone 14 na boku', 844, 390, true, true], ['tablet', 1024, 768, true, false], ['mały laptop', 1024, 576, false, false]]) assert.equal(isPhone({ width, height }, touch), phone, name);
});

test('karty na każdym ekranie mają miejsce, a po rozdzieleniu widać wszystkie ręce', () => {
  for (const device of DEVICES) {
    const screen = screenOf(device), at = tableLayout(screen), note = `${device[0]} ${screen.w}x${screen.h}`;
    assert.ok(at.playerY >= at.dealerY + CARD_H + 3 && at.playerY + CARD_H <= at.panelY, `${note}: rzędy kart`);
    assert.ok(at.bubble.width >= 78, `${note}: dymek ${at.bubble.width}`);
    assert.ok(wideLayout(screen).panelY === at.panelY || wideLayout(screen).panelY < screen.h, note);
    for (const sizes of [[1], [9], [2, 1], [5, 4], [3, 3, 4], [2, 1, 1, 1], [5, 3, 1, 1]]) {
      for (let active = 0; active < sizes.length; active++) {
        const boxes = spread(sizes, active, at);
        assert.ok(boxes[0].x >= 2 && boxes.at(-1).x + boxes.at(-1).width <= screen.w - 2, `${note}: ${sizes} poza ekranem`);
        for (let i = 1; i < boxes.length; i++) assert.ok(boxes[i].x - boxes[i - 1].x >= 14, `${note}: ${sizes}, ręka ${i - 1} zasłonięta`);
        assert.ok(boxes[active].width <= CARD_W + 16 * 8, note);
      }
    }
  }
});

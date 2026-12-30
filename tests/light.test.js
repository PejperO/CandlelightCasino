import assert from 'node:assert/strict';
import { test } from 'node:test';
import { illuminate, shades } from '../js/art/room.js';
import { Surface } from '../js/gfx/surface.js';

test('pięć odcieni sali to to samo światło, tylko policzone raz', () => {
  const s = new Surface(90, 60), lights = [{ x: 20, y: 12, rx: 44, ry: 30, power: 0.8 }, { x: 95, y: 50, rx: 60, ry: 40, power: 0.6 }], clip = [0, 0, 90, 48];
  s.px.forEach((_, i) => { s.px[i] = i % 45; });
  const steps = [[0.94, 0.29], [1, 0.3], [1.05, 0.31], [0.55, 0.2], [1.25, 0.42]], { glow, gloom, bright } = shades(s, lights, steps, clip, (room) => room);
  [...glow, gloom, bright].forEach((room, i) => {
    const [power, ambient] = steps[i], one = illuminate(s.copy(), lights.map((light) => ({ ...light, power: light.power * power })), { ambient, clip });
    assert.deepEqual(room.px, one.px);
  });
  assert.deepEqual(glow[1].px.slice(90 * 48), s.px.slice(90 * 48), 'poza światłem nic się nie zmienia');
});

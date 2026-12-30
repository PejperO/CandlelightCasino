/* Rytm klatek na ekranach o różnej szybkości. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Pace } from '../js/core/pace.js';

test('na każdym ekranie klatki idą w równych odstępach, co najmniej 60 na sekundę, o ile ekran tyle daje', () => {
  for (const [hz, rate, every] of [[60, 60, 1], [75, 60, 1], [100, 60, 1], [120, 60, 2], [144, 60, 2], [165, 60, 2], [240, 60, 4], [60, 30, 2], [120, 30, 4], [30, 60, 1]]) {
    const pace = new Pace(), taken = [];
    // przeglądarka zaokrągla czas i spóźnia się o ułamek milisekundy
    for (let i = 0; i < 400; i++) if (pace.due(1000 + (i * 1000) / hz + ((i * 7) % 5) * 0.1, rate)) taken.push(i);
    const steps = new Set(taken.filter((i) => i > 40).map((i, k, list) => (k ? i - list[k - 1] : every)));
    assert.deepEqual([...steps], [every], `${hz} Hz, ${rate} klatek`);
  }
});

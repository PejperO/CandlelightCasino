/* Pory roku i święta: czy ozdoby wieszają się w dobrym dniu i czy nic nimi nie zasłaniamy. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { almanac } from '../js/game/calendar.js';
import { find } from '../js/i18n/index.js';
import { DEVICES } from './devices.js';
import { Stage, play, sit, tidy } from './stage.js';

test('ozdoby wieszają się w dobrym dniu', () => {
  const on = (...date) => { const { season, ...feasts } = almanac(new Date(...date)); return [season, ...Object.keys(feasts).filter((name) => feasts[name])].join(' '); };
  assert.equal(on(2026, 11, 19, 12), 'winter');
  assert.equal(on(2026, 11, 24, 18), 'winter xmas');
  assert.equal(on(2026, 11, 31, 4), 'winter xmas');
  assert.equal(on(2026, 11, 31, 23), 'winter xmas newyear');
  assert.equal(on(2027, 0, 1, 0, 5), 'winter xmas newyear');
  assert.equal(on(2027, 0, 2, 3), 'winter xmas newyear', 'noworoczna noc trwa do rana');
  assert.equal(on(2027, 0, 2, 12), 'winter xmas');
  assert.equal(on(2027, 0, 7, 12), 'winter');
  assert.equal(on(2027, 1, 14, 12), 'winter valentine');
  assert.equal(on(2028, 1, 29, 12), 'winter');
  assert.equal(on(2027, 2, 1, 12), 'spring');
  assert.equal(on(2027, 5, 21, 12), 'summer');
  assert.equal(on(2026, 9, 31, 20), 'autumn halloween');
  assert.equal(on(2026, 10, 1, 12), 'autumn');
  for (const season of ['winter', 'spring', 'summer', 'autumn']) assert.ok(find(`say.hall.seasons.${season}`).length > 2);
});

test('brama, sala i stół działają w każde święto', async () => {
  for (const date of [new Date(2026, 11, 31, 23), new Date(2026, 9, 31, 20), new Date(2027, 1, 14, 12), new Date(2027, 6, 1, 12), new Date(2027, 3, 1, 12)]) {
    for (const device of [DEVICES[0], DEVICES[7]]) {
      const stage = new Stage(device, { date });
      for (const place of ['gate', 'hall']) { stage.open(place); await stage.run(4, { draw: 6 }); }
      const table = await sit('blackjack', '10♠ 6♥ 9♦ 10♣ 10♥', { device, date });
      await play(table, 'deal', 'stand');
      tidy(table);
    }
  }
});

test('zimą na murach leży śnieg, a pada tylko tam, gdzie widać szybę', async () => {
  const [plain, winter] = [new Date(2026, 8, 15), new Date(2027, 0, 20)].map((date) => { const stage = new Stage(DEVICES[0], { date }); stage.open('hall'); return stage; });
  const { skies, panes } = winter.scene, before = winter.scene.back.copy();
  skies[0].time = 3;
  skies[0].draw(before);
  const [x, y, w, h] = panes[0], changed = [...before.px.keys()].filter((i) => before.px[i] !== winter.scene.back.px[i]).map((i) => [i % before.w, Math.floor(i / before.w)]);
  assert.ok(changed.length > 5 && changed.every(([px, py]) => px >= x && py >= y && px < x + w && py < y + h));
  assert.ok(!plain.scene.tree && !plain.scene.bulbs.length, 'w zwykły dzień nic nie wisi');
});

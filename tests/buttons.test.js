/* Przyciski na wszystkich ekranach: nie wystają, nie nachodzą na siebie i da się w nie trafić palcem. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Cellar } from '../js/scenes/cellar.js';
import { Folder } from '../js/scenes/folder.js';
import { Hello } from '../js/scenes/hello.js';
import { Lesson } from '../js/scenes/lesson.js';
import { Menu } from '../js/scenes/menu.js';
import { Shop } from '../js/scenes/shop.js';
import { Summary } from '../js/scenes/summary.js';
import { DEVICES, WIDE } from './devices.js';
import { Stage, play, sit } from './stage.js';

/** Najmniejszy bok przycisku w pikselach CSS. Dostępność wymaga co najmniej 24. */
const FINGER = 26;

function check(stage, note) {
  stage.draw();
  const { screen: { w, h, safe, unit }, spots } = stage, list = [...spots.values()];
  for (const { id, box: [x, y, bw, bh] } of list) {
    assert.ok(x >= safe.left && y >= safe.top && x + bw <= w - safe.right && y + bh <= h - Math.round(safe.bottom * 0.45), `${note}: ${id} [${[x, y, bw, bh]}] poza ekranem ${w}x${h}`);
    assert.ok(Math.min(bw, bh) * unit >= FINGER, `${note}: ${id} ma ${Math.round(Math.min(bw, bh) * unit)} px`);
  }
  const keys = list.flatMap((spot) => spot.keys);
  assert.equal(new Set(keys).size, keys.length, `${note}: jeden klawisz robi dwie rzeczy: ${keys.sort().join(' ')}`);
  for (const [i, { id, box: a }] of list.entries()) {
    for (const { id: other, box: b } of list.slice(i + 1)) {
      assert.ok(a[0] >= b[0] + b[2] || b[0] >= a[0] + a[2] || a[1] >= b[1] + b[3] || b[1] >= a[1] + a[3], `${note}: ${id} [${a}] nachodzi na ${other} [${b}]`);
    }
  }
}

for (const [kind, devices] of [['pion', DEVICES], ['poziom', WIDE]]) {
  test(`przyciski, ${kind}`, async () => {
    for (const device of devices) {
      const [name] = device, save = { device, balance: 123450, tickets: 120 };
      const table = await sit(['10♠ A♥ 9♦ 7♣', '8♠ 6♥ 8♦ 10♦'], { ...save, school: true });
      check(table, `${name}, stawka`);
      await play(table, 'deal');
      check(table, `${name}, ubezpieczenie`);
      await play(table, 'decline');
      check(table, `${name}, ruch`);
      table.press('sheet');
      await table.run(1);
      check(table, `${name}, ściąga`);
      table.press('sheet-close');
      await table.run(1);
      await play(table, 'stand');
      check(table, `${name}, po ręce`);
      await play(table, 'deal', 'split');
      check(table, `${name}, dwie ręce`);
      await play(table, 'stand', 'stand');
      table.press('ticket');
      await table.run(1);
      check(table, `${name}, zdrapka`);
      table.press('auto');
      await table.until(({ paper }) => paper.complete);
      assert.ok(table.can('next'));
      check(table, `${name}, zdrapka i zapas`);

      const visit = await sit([], { device, played: 5, ledger: {} });
      check(visit, `${name}, karta gościa`);
      assert.ok(visit.can('visit'));

      const menu = new Stage(device);
      for (const back of ['', 'folder']) { menu.open(Hello, { back }); await menu.run(1.5); check(menu, `${name}, imię${back && ' z teczki'}`); }
      menu.open(Menu);
      await menu.run(1);
      check(menu, `${name}, menu`);

      menu.open(Shop);
      await menu.run(1);
      for (const slot of ['back', 'coat', 'suit', 'cloth']) { menu.press(`tab-${slot}`); await menu.run(0.3); check(menu, `${name}, sklepik, ${slot}`); }

      const cellar = new Stage(device, { balance: 123456780 });
      cellar.open(Cellar);
      await cellar.run(6);
      check(cellar, `${name}, drugi stół`);
      cellar.decks.push('10♠ A♥ 9♦ 7♣');
      await play(cellar, 'deal');
      check(cellar, `${name}, drugi stół, pytanie`);
      await play(cellar, 'decline');
      check(cellar, `${name}, drugi stół, ruch`);

      const lesson = new Stage(device);
      lesson.open(Lesson);
      await lesson.run(1);
      check(lesson, `${name}, samouczek`);
      lesson.press('next');
      await lesson.run(1.5);
      check(lesson, `${name}, wystawa kart`);

      table.open(Summary);
      await table.run(3.5);
      check(table, `${name}, podsumowanie`);
      table.scene.wheel(300);
      check(table, `${name}, podsumowanie przewinięte`);

      table.open(Folder);
      await table.run(3.5);
      check(table, `${name}, teczka`);
      for (let at = 0; at < table.scene.limit; at += 90) { table.scene.wheel(90 / 0.4); check(table, `${name}, teczka przewinięta o ${at + 90}`); }
      assert.ok(table.can('reset'), `${name}: do końca teczki da się dojechać`);
    }
  });
}

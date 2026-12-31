/* Losowy gracz: klika byle co, zmienia okno w trakcie i pogania karty, a rachunek i tak musi się zgadzać. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { random } from '../js/art/room.js';
import { DEVICES } from './devices.js';
import { calm, print, sit, tidy } from './stage.js';

/** Tyle rozdań z podpowiedziami i drugie tyle bez. ROUNDS=liczba gra dłużej. */
const ROUNDS = Number(process.env.ROUNDS) || 30;
/** Każde uruchomienie gra inaczej, a SEED=liczba powtarza to, które się wywróciło. */
const SEED = Number(process.env.SEED) || Math.ceil(Math.random() * 1e9);
const pick = (list) => list[Math.floor(Math.random() * list.length)], chance = (p) => Math.random() < p;
const MOVES = ['hit', 'stand', 'stand', 'double', 'split', 'split', 'fold', 'call', 'call', 'side-0', 'side-1', 'chest-0', 'chest-4', 'more', 'more', 'leave', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'draw', 'follow', 'up', 'up', 'down', 'down', 'take'];
const POINT = ['odds', 'field', 'n4', 'n6', 'n8', 'n9', 'undo', 'wipe', 'more', 'chip-50'];
const CHIPS = ['chip-10', 'chip-50', 'chip-100', 'chip-500', 'chip-1000', 'bet-clear', 'undo', 'wipe', 'more', 'more'];

/** Każda gra ma swój plik *.test.js, bo Node puszcza pliki równolegle. */
export const wander = (game, { balance = 5000 } = {}) => [false, true].forEach((hints) => {
  test(`${game}: ${ROUNDS} losowych rozdań ${hints ? 'z podpowiedziami' : 'bez podpowiedzi'}, SEED=${SEED}`, async () => {
    Math.random = random(SEED);
    const stage = await sit(game, [], { hints, balance }), { guest } = stage.game, start = guest.balance, { seat } = stage;
    let gifts = 0;
    for (let step = 0; seat.session.count < ROUNDS; step++) {
      assert.ok(step < 9000, `gra utknęła w fazie ${stage.scene.phase}`);
      if (chance(0.03)) stage.resize(pick(DEVICES));
      if (chance(0.3)) stage.draw();
      const { scene } = stage, can = (...ids) => ids.filter((id) => stage.can(id)), note = `rozdanie ${seat.session.count}`;
      // zerknięcie na ściągę w dowolnej chwili niczego nie zmienia
      if (chance(0.05) && stage.can('sheet')) {
        await new Promise(setImmediate); // ruch sprzed chwili ma się już zacząć
        const before = seat.save && JSON.stringify([guest.balance, seat.state, scene.phase, scene.clock.time]);
        stage.press('sheet');
        await stage.run(0.4);
        assert.equal(JSON.stringify([guest.balance, seat.state, scene.phase, scene.clock.time]), before, `ściąga w fazie ${scene.phase} coś zmieniła`);
        stage.press('sheet-close');
        continue;
      }
      if (scene.phase === 'busy' || stage.game.time < scene.guard) {
        if (chance(0.2)) scene.rush();
        await stage.run(0.15);
      } else if (scene.paper) {
        const before = guest.balance;
        stage.press('auto');
        await stage.until(({ paper }) => paper.complete);
        stage.press('take');
        await stage.until(({ paper }) => !paper);
        gifts += guest.balance - before;
        await stage.run(0.2);
      } else if (scene.phase === 'insurance') stage.press(pick(['insure', 'decline']));
      else if (scene.phase === 'point') { // między rzutami można dokładać i zdejmować, a potem rzuca się dalej
        if (chance(0.5)) { stage.press(pick(can(...POINT))); await stage.run(0.3); }
        tidy(stage, note);
        if (stage.can('deal')) stage.press('deal');
      } else if (scene.phase !== 'bet') stage.press(pick(can(...MOVES)));
      else {
        if (chance(0.5)) await stage.until(calm);
        if (scene.paper) continue;
        if (!scene.clock.busy) await stage.run(1 / 60); // stosik dogania stawkę w następnej klatce, ale nie później
        if (!scene.clock.busy) {
          tidy(stage, note);
          assert.equal(guest.balance, start + gifts + seat.session.net, `${note}: rachunek posiedzenia`);
        }
        const spots = [...(stage.draw(), stage.spots.keys())].filter((id) => scene.at.fields ? id in scene.at.fields : scene.at.zones ? id in scene.at.zones : /^(n\d|split|street|corner|line|dozen|column|low|even|red|black|odd|high)/.test(id));
        if (spots.length && !can('deal').length) for (let i = chance(0.3) ? 6 : 1; i > 0; i--) stage.press(pick(spots));
        if (chance(0.5) && can(...CHIPS).length) stage.press(pick(can(...CHIPS)));
        const next = can('deal', 'deal', 'deal', 'ticket');
        if (next.length) stage.press(pick(next)); else await stage.run(0.1);
      }
    }
    assert.ok(print(stage).length > 10);
  });
});

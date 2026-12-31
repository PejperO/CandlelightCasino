/* Przyciski na wszystkich ekranach: nie wystają, nie nachodzą na siebie, a każdy da się trafić i ma swój klawisz. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAMES, gameDay } from '../js/game/ledger.js';
import { DEVICES, mouse } from './devices.js';
import { play, sit } from './stage.js';

/** Najmniejszy bok przycisku w pikselach CSS: palcem i myszą. Pola ruletki są z natury małe, więc na telefonie wolno im mniej. */
const FINGER = 24, POINTER = 15;

function check(stage, note) {
  stage.draw();
  const { screen: { w, h, safe, unit }, spots, device } = stage, list = [...spots.values()], least = mouse(device) ? POINTER : FINGER;
  for (const { id, box: [x, y, bw, bh], label } of list) {
    if (id === 'enter') continue; // wrota otwiera kliknięcie gdziekolwiek
    assert.ok(x >= safe.left && y >= safe.top && x + bw <= w - safe.right && y + bh <= h, `${note}: ${id} [${[x, y, bw, bh]}] poza ekranem ${w}x${h}`);
    assert.ok(label && !/undefined|NaN|\{/.test(label), `${note}: ${id} nazywa się "${label}"`);
    if (id === 'site') continue; // podpis autora, a nie przycisk gry
    if (stage.scene.at?.zones?.[id] || stage.scene.at?.fields?.[id] || /^(n\d|split|street|corner|line|dozen|column|low|even|red|black|odd|high)/.test(id)) continue;
    assert.ok(Math.min(bw, bh) * unit >= least, `${note}: ${id} ma ${Math.round(Math.min(bw, bh) * unit)} px`);
  }
  const keys = list.flatMap((spot) => spot.keys);
  assert.equal(new Set(keys).size, keys.length, `${note}: jeden klawisz robi dwie rzeczy: ${keys.sort().join(' ')}`);
  for (const [i, { id, box: a }] of list.entries()) for (const { id: other, box: b } of list.slice(i + 1)) assert.ok(/^patron-/.test(id + other) || /^patron-/.test(other) || a[0] >= b[0] + b[2] || b[0] >= a[0] + a[2] || a[1] >= b[1] + b[3] || b[1] >= a[1] + a[3], `${note}: ${id} [${a}] nachodzi na ${other} [${b}]`);
}

const HANDS = { 'deep-flames': ['5♠ 9♥ 2♦'], 'tower-oracle': ['K♠ 7♦ K♥ 3♣ 9♠ K♦ 2♥ 2♣'], blackjack: ['10♠ A♥ 9♦ 7♣', '8♠ 6♥ 8♦ 10♦'], roulette: [17], baccarat: ['2♠ 7♥ 3♦ K♣ 4♥'], holdem: ['A♠ A♥ K♦ K♣ 2♠ 7♥ 9♦ J♣ 4♠'], bandit: ['crown'], fortune: ['joust'], craps: ['5-3'] };
/** Zakład, z którym da się nacisnąć główny przycisk. */
const BETS = { roulette: ['red', 'n17'], baccarat: ['player'], fortune: ['n5', 'joust'], craps: ['pass', 'field'] };
const rest = async (stage) => { await stage.until(({ phase }) => phase === 'bet', 40); await stage.run(3); };

/** Wszystkie sceny na podanych ekranach. Ekrany leżą w kilku plikach *.test.js, bo Node puszcza pliki równolegle. */
export const buttons = (devices) => devices.forEach((device) => {
  const [name] = device;
  test(`przyciski: ${name}`, async () => {
    const lang = DEVICES.indexOf(device) % 2 ? 'en' : 'pl', bar = { day: gameDay(), quests: [{ id: 'wins', have: 8 }, { id: 'inner', have: 0 }, { id: 'dozen', have: 2 }], drink: { id: 'dragon', left: 5 } }, save = { bar, device, lang, balance: 123450, tickets: 120, hints: true, key: true };
    for (const game of [...GAMES, 'tower-oracle', 'deep-flames']) {
      const note = `${name}, ${game}`, table = await sit(game, HANDS[game], save);
      check(table, `${note}, stawka`);
      for (const spot of BETS[game] || []) table.press(spot);
      await table.run(1.2);
      check(table, `${note}, zakłady`);
      table.press('sheet');
      await table.run(1);
      check(table, `${note}, ściąga`);
      table.press('sheet-close');
      await table.run(1);
      table.press('deal');
      if (['blackjack', 'holdem', 'fortune', 'craps', 'tower-oracle', 'deep-flames'].includes(game)) await table.until(({ phase }) => phase !== 'busy');
      check(table, `${note}, gra`);
      if (game === 'blackjack') {
        await play(table, 'decline');
        check(table, `${note}, ruch`);
        await play(table, 'stand');
        await play(table, 'deal', 'split');
        check(table, `${note}, dwie ręce`);
        await play(table, 'stand', 'stand');
      }
      if (game === 'holdem') table.press('call');
      if (game === 'tower-oracle') { table.press('card-0'); table.press('draw'); }
      if (game === 'fortune') await play(table, 'side-1');
      if (game === 'craps') { table.decks.push('6-1'); table.press('odds'); table.press('n10'); await table.run(1); check(table, `${note}, punkt`); table.press('deal'); }
      if (game === 'deep-flames') { await play(table, 'up'); check(table, `${note}, płomień`); table.press('take'); }
      await rest(table);
      check(table, `${note}, po rozdaniu`);
      if (game === 'deep-flames') continue; // tam nikt niczego nie podsumowuje
      table.open('summary', { name: game.replace('tower-', ''), floor: game.startsWith('tower-') ? 'tower' : '' });
      await table.run(3.5);
      check(table, `${note}, podsumowanie`);
    }

    const stage = await sit('blackjack', [], save);
    stage.press('ticket');
    await stage.run(1);
    check(stage, `${name}, zdrapka`);
    stage.press('auto');
    await stage.until(({ paper }) => paper.complete);
    check(stage, `${name}, zdrapka i zapas`);
    for (const [scene, options] of [['gate'], ['hello'], ['hello', { back: 'folder' }], ['hall'], ['folder'], ['shop'], ['bar'], ['crypt'], ['lesson'], ['prologue'], ['glimpse', { part: 'climb' }], ['glimpse', { part: 'sigil' }], ['hello', { bed: true }], ['porch'], ['epilogue', { part: 4 }]]) {
      stage.open(scene, options);
      await stage.run(scene === 'gate' ? 3 : 1.6);
      check(stage, `${name}, ${scene}`);
      if (scene === 'prologue') { await stage.until(() => { stage.scene.nudge(); return stage.scene.choice; }, 40); await stage.run(0.6); check(stage, `${name}, wstęp`); }
      const choice = async (note) => { await stage.until(() => { stage.scene.nudge(); return stage.scene.choice; }, 40); await stage.run(0.6); check(stage, `${name}, ${note}`); };
      if (scene === 'hall') { stage.press('exit'); await stage.run(0.5); check(stage, `${name}, tabliczka przy drzwiach`); stage.press('exit-stay'); }
      if (scene === 'porch') { await choice('drzwi'); stage.press('choice-leave'); await choice('rachunek'); }
      if (scene === 'epilogue') await choice('zakończenie');
      if (scene === 'shop') for (const slot of [...stage.scene.slots.slice(1), 'cloth']) { stage.press(`tab-${slot}`); await stage.run(0.3); check(stage, `${name}, sklepik, ${slot}`); }
      if (scene === 'folder') for (let at = 0; at < stage.scene.limit; at += 90) { await stage.wheel(90 / 0.4); check(stage, `${name}, księga przewinięta o ${at + 90}`); }
    }
  });
});

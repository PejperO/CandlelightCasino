/* Cały stół bez przeglądarki: test klika przyciski jak gracz i sprawdza, co widać i co zostało w portfelu. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { restack, worth } from '../js/art/chips.js';
import { TICKET_ICON, ticketStack } from '../js/art/ticket.js';
import { ALL, gameDay } from '../js/game/ledger.js';
import { PREMIUM, PRIZES } from '../js/game/guest.js';
import { HELP } from '../js/game/ticket.js';
import { C } from '../js/gfx/palette.js';
import { fill, find } from '../js/i18n/index.js';
import { DEVICES } from './devices.js';
import { calm, play, sit as take, tidy } from './stage.js';

const sit = (decks, options) => take('blackjack', decks, options);

const SCHOOL = { hints: true };
const banner = (name) => find(`banner.${name}`);
/** Zapamiętuje wszystkie wielkie napisy. */
function listen(stage) {
  const seen = [], show = stage.scene.show.bind(stage.scene);
  stage.scene.show = (name, more) => { seen.push(name); show(name, more); };
  return seen;
}

test('blackjack płaci 3 do 2', async () => {
  for (const school of [false, true]) {
    const stage = await sit('A♠ 9♥ K♦ 7♣', { hints: school }), seen = listen(stage);
    await play(stage, 'deal');
    assert.equal(stage.seat.balance, 1075);
    assert.deepEqual(seen, ['natural']);
    assert.ok(banner('natural').length);
    assert.equal(stage.scene.hands[0].result, '+75');
    assert.ok(!school || stage.scene.joker.text, 'w Szkółce Bolec zawsze komentuje');
    tidy(stage);
  }
});

test('dwa blackjacki to remis, także gdy krupier ma asa na wierzchu', async () => {
  const stage = await sit(['A♠ K♥ K♦ A♣', 'A♠ A♥ K♦ K♣']), seen = listen(stage);
  await play(stage, 'deal');
  assert.equal(stage.seat.balance, 1000);
  await play(stage, 'deal', 'decline');
  assert.equal(stage.seat.balance, 1000);
  assert.deepEqual(seen, ['push', 'push']);
  tidy(stage);
});

test('krupier z blackjackiem zagląda pod kartę i kończy rękę od razu', async () => {
  const stage = await sit('10♠ K♥ 9♦ A♣'), seen = listen(stage);
  stage.press('deal');
  await stage.until(({ whisper }) => whisper);
  await stage.until(calm);
  assert.deepEqual(seen, ['house']);
  assert.equal(stage.seat.balance, 950);
  assert.equal(stage.scene.dealer.shown, '21');
  tidy(stage);
});

test('ubezpieczenie: krupier pyta, Bolec żartuje, a rachunek się zgadza', async () => {
  for (const [name, deck, answer, moves, balance] of [
    ['wzięte i krupier ma blackjacka', '10♠ A♥ 9♦ K♣', 'insure', [], 1000],
    ['wzięte na próżno', '10♠ A♥ 9♦ 7♣', 'insure', ['stand'], 1025],
    ['odrzucone i krupier ma blackjacka', '10♠ A♥ 9♦ K♣', 'decline', [], 950],
    ['odrzucone słusznie', '10♠ A♥ 9♦ 7♣', 'decline', ['stand'], 1050],
  ]) {
    for (const school of [false, true]) {
      const stage = await sit(deck, { hints: school, tables: undefined });
      await play(stage, 'deal');
      assert.equal(stage.scene.phase, 'insurance', name);
      assert.ok(stage.scene.whisper, 'krupier szepcze');
      assert.equal(stage.scene.joker.text, find('say.insurance.ask')[0].replace(/\{ins\}/, () => stage.scene.joker.text.match(/\d+(?=%)/)?.[0]), 'za pierwszym razem pada najlepszy żart');
      assert.ok(!stage.can('hit'), 'na razie nie ma ruchów');
      await play(stage, answer, ...moves);
      assert.equal(stage.seat.balance, balance, name);
      tidy(stage, name);
    }
  }
});

test('bez monet na ubezpieczenie kasyno nie pyta', async () => {
  const stage = await sit('10♠ A♥ 9♦ 7♣', { balance: 50, bet: 50 });
  await play(stage, 'deal');
  assert.equal(stage.scene.phase, 'play');
  await play(stage, 'stand');
  assert.equal(stage.seat.balance, 100);
});

test('bust kończy rękę, a krupier już nie dobiera', async () => {
  const stage = await sit('10♠ 6♥ 6♦ 5♣ K♥'), seen = listen(stage);
  await play(stage, 'deal', 'hit');
  assert.deepEqual(seen, ['bust']);
  assert.equal(stage.scene.dealer.cards.length, 2);
  assert.equal(stage.scene.dealer.shown, '11', 'zakryta karta i tak zostaje pokazana');
  assert.equal(stage.seat.balance, 950);
  assert.ok(stage.scene.hands[0].cards.every((card) => card.dim));
  tidy(stage);
});

test('as liczy się podwójnie tylko w trakcie gry, a na koniec zostaje jedna suma', async () => {
  const stage = await sit('A♠ 2♥ 7♦ 2♦ A♣ A♥ 2♠'), labels = () => [stage.scene.dealer.shown, ...stage.scene.hands.map(({ shown }) => shown)];
  await play(stage, 'deal');
  await stage.run(0.6);
  assert.deepEqual(labels(), ['2', '8/18']);
  stage.press('stand');
  const house = new Set();
  for (let i = 0; i < 600 && stage.scene.phase === 'busy'; i++) { house.add(labels()[0]); await stage.run(1 / 60); }
  await stage.until(calm);
  assert.deepEqual([...house], ['2', '4', '5/15', '6/16', '8/18'], 'krupier w trakcie pokazuje obie wartości');
  assert.deepEqual(labels(), ['18', '18']);
  tidy(stage);

  // po dobraniu na 21 napis czeka, aż karta się odwróci
  const lucky = await sit('A♠ 9♥ 4♦ 10♦ 6♣');
  await play(lucky, 'deal');
  await lucky.run(0.6);
  lucky.press('hit');
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const { hands: [hand] } = lucky.scene;
    seen.add(hand.shown);
    if (hand.cards.some((card) => card.turn < 1)) assert.equal(hand.shown, '5/15');
    await lucky.run(1 / 60);
  }
  assert.deepEqual([...seen], ['5/15', '21']);

  // kilka rąk: skończona ma jedną sumę, trwająca obie, także po powrocie do przerwanej gry
  const many = await sit('8♠ 6♥ 8♦ 10♦ A♣ A♥ 5♠');
  await play(many, 'deal', 'split', 'stand');
  await many.run(0.6);
  assert.deepEqual(many.scene.hands.map(({ shown }) => shown), ['19', '9/19']);
  many.open('blackjack');
  assert.deepEqual(many.scene.hands.map(({ shown }) => shown), ['19', '9/19']);
});

test('double: podwójna stawka i dokładnie jedna karta', async () => {
  for (const [deck, balance, name] of [['6♠ 6♥ 5♦ 10♣ 9♥ K♠', 1100, 'double'], ['6♠ 6♥ 5♦ 10♣ 2♥ 4♠', 900, 'lose'], ['6♠ 6♥ 5♦ 10♣ 9♥ 4♠', 1000, 'push'], ['10♠ 6♥ 5♦ 10♣ 9♥', 900, 'bust']]) {
    const stage = await sit(deck), seen = listen(stage);
    await play(stage, 'deal');
    stage.press('double');
    await stage.until(({ pot }) => pot === 100);
    await stage.until(calm);
    assert.equal(stage.seat.balance, balance, name);
    assert.equal(stage.scene.hands[0].cards.length, 3);
    assert.deepEqual(seen, [name]);
    tidy(stage, name);
  }
});

test('split do czterech rąk, a piątej nie ma', async () => {
  for (const device of [DEVICES[0], DEVICES[14]]) {
    const stage = await sit('8♠ 6♥ 8♦ 10♦ 8♥ 8♣ 10♠ 9♣ K♥ Q♣ 5♥', { device });
    await play(stage, 'deal', 'split');
    assert.equal(stage.scene.hands.length, 2);
    await play(stage, 'split', 'split');
    assert.equal(stage.scene.hands.length, 4);
    assert.equal(stage.seat.balance, 800);
    assert.ok(stage.shows(200), 'cztery stawki po 50 w stosiku');
    assert.ok(!stage.can('split'), 'cztery ręce to najwięcej');
    await play(stage, 'stand', 'stand', 'stand');
    assert.equal(stage.scene.active, 3);
    await play(stage, 'stand');
    assert.equal(stage.scene.phase, 'bet');
    // krupier: 6 + 10 + 5 = 21, cztery ręce 18, 17, 18, 18 przegrywają
    assert.equal(stage.seat.balance, 800);
    assert.deepEqual(stage.scene.hands.map((hand) => hand.result), ['-50', '-50', '-50', '-50']);
    tidy(stage);
  }
});

test('split z wynikiem mieszanym, z double i z bustem', async () => {
  const stage = await sit('8♠ 6♥ 8♦ 10♦ 3♥ K♣ 10♥ 9♠ 5♣'), seen = listen(stage);
  await play(stage, 'deal', 'split');
  await play(stage, 'double'); // 8 + 3 + K = 21
  await play(stage, 'hit'); // 8 + 10 + 9 = bust
  assert.deepEqual(stage.scene.hands.map((hand) => hand.result), ['0', '-50']);
  assert.equal(stage.seat.balance, 950);
  assert.deepEqual(seen, ['lose']);
  tidy(stage);
});

test('rozdzielone asy dostają po jednej karcie i nie są blackjackiem', async () => {
  const stage = await sit('A♠ 6♥ A♦ 10♦ K♥ Q♣ K♠'), seen = listen(stage);
  await play(stage, 'deal', 'split');
  assert.equal(stage.scene.phase, 'bet', 'gra toczy się sama do końca');
  assert.equal(stage.seat.balance, 1100);
  assert.deepEqual(seen, ['houseBust']);
  tidy(stage);
});

test('remis oddaje stawkę', async () => {
  const stage = await sit('10♠ 9♥ 9♦ 10♦'), seen = listen(stage);
  await play(stage, 'deal', 'stand');
  assert.deepEqual(seen, ['push']);
  assert.equal(stage.scene.hands[0].result, '0');
  assert.equal(stage.seat.balance, 1000);
  tidy(stage);
});

test('21 po dobraniu kończy ruch bez pytania', async () => {
  const stage = await sit('10♠ 6♥ 6♦ 10♦ 5♣ K♥');
  await play(stage, 'deal', 'hit');
  assert.equal(stage.scene.phase, 'bet');
  assert.equal(stage.seat.balance, 1050);
});

/** Klika żeton i czeka, aż wyląduje. Stosik ma pokazać dokładnie tyle, ile wynosi stawka. */
async function bet(stage, id, amount) {
  stage.press(id);
  assert.equal(stage.seat.bet, amount, id);
  await stage.run(0.4);
  assert.ok(stage.shows(amount), `${id}: na stole powinno być widać ${amount}, a widać ${stage.written}`);
  assert.equal(worth(stage.scene.heap), amount, `${id}: żetony w stosiku`);
}

test('stawka: żetony, limit portfela i czyszczenie', async () => {
  const stage = await sit([], { balance: 180, bet: 10 });
  assert.ok(stage.shows(10), 'stawkę widać od wejścia');
  await bet(stage, 'chip-100', 110);
  await bet(stage, 'chip-100', 180); // dokłada tyle, na ile stać
  assert.ok(!stage.can('chip-10'));
  await bet(stage, 'bet-clear', 10);
  await play(stage, 'deal');
  await stage.until(({ phase }) => phase !== 'busy');
  assert.equal(stage.seat.round.bet, 10);
});

test('każda stawka od 10 do 500 ma w stosiku wszystkie swoje żetony', () => {
  for (let from = 0; from <= 500; from += 10) for (let to = from + 10; to <= 500; to += 10) assert.equal(worth(restack(restack([], from), to)), to, `${from} -> ${to}`);
});

test('stosik rośnie z każdym żetonem, także między rękami', async () => {
  for (const device of [DEVICES[0], DEVICES[14]]) {
    const stage = await sit(['10♠ 9♥ 10♦ 8♦', '10♠ 9♥ 6♦ 8♦', 'A♠ 9♥ K♦ 7♣', '10♠ 9♥ 9♦ 10♦'], { balance: 5000, bet: 50, device }), { scene } = stage;
    let amount = 50;
    for (const moves of [['stand'], ['stand'], [], ['stand']]) { // wygrana, przegrana, blackjack, remis
      for (const value of [10, 50]) {
        const height = scene.heap.length;
        amount += value;
        await bet(stage, `chip-${value}`, amount);
        assert.ok(scene.heap.length === height + 1 || scene.heap.length < height, `${amount}: żetonu nie przybyło`);
      }
      await play(stage, 'deal', ...moves);
      tidy(stage, `${device[0]}, stawka ${amount}`);
    }
    // seria szybkich stuknięć, gdy poprzednie żetony jeszcze lecą
    for (let i = 0; i < 6; i++) { stage.press('chip-10'); await stage.run(0.05); }
    await stage.run(0.5);
    assert.ok(stage.shows(Math.min(500, amount + 60)));
    // stawka dołożona, zanim zejdą żetony po blackjacku
    stage.decks.push('A♠ 9♥ K♦ 7♣');
    stage.press('bet-clear');
    stage.press('deal');
    await stage.until(({ phase }) => phase === 'bet');
    await stage.run(0.38);
    await bet(stage, 'chip-100', 110);
    await stage.until(calm);
    tidy(stage, 'żeton w trakcie wypłaty');
  }
});

test('podwojenie i rozdzielenie dokładają żetony do stosiku', async () => {
  const stage = await sit(['6♠ 6♥ 5♦ 10♣ 9♥ K♠', '8♠ 6♥ 8♦ 10♦ 10♥ 9♠ K♣']);
  await play(stage, 'deal');
  assert.deepEqual([stage.shows(50), stage.scene.heap.length], [true, 1]);
  stage.press('double');
  await stage.until(({ pot }) => pot === 100);
  assert.deepEqual([stage.shows(100), stage.scene.heap.length], [true, 2]);
  await stage.until(calm);
  await play(stage, 'deal', 'split');
  assert.deepEqual([stage.shows(100), stage.scene.heap.length], [true, 2]);
});

test('Bolec ustępuje miejsca czterem rękom na każdym szerokim ekranie', async () => {
  for (const device of DEVICES) {
    const stage = await sit('8♠ 6♥ 8♦ 10♦ 8♣ 8♥ 2♠ 3♦ 5♣ 4♠ 2♥ 10♣ 9♥ 3♣ 9♦', { hints: true, balance: 5000, device }), { scene } = stage;
    await play(stage, 'deal', 'split', 'split', 'split', 'hit', 'hit');
    await stage.run(1.5, { draw: 10 });
    assert.equal(scene.hands.length, 4);
    assert.ok(scene.joker.here && scene.face[0] >= stage.screen.safe.left + 25, `${device[0]}: Bolec za ekranem`);
    assert.ok(scene.face[0] + 46 <= Math.min(...scene.hands.map(({ x }) => x)), `${device[0]}: Bolec zasłania pierwszą rękę`);
  }
});

test('na co nie stać, tego nie da się kliknąć', async () => {
  const stage = await sit('8♠ 6♥ 8♦ 10♦', { balance: 60, bet: 50 });
  await play(stage, 'deal');
  assert.deepEqual(['hit', 'stand', 'double', 'split'].map((id) => stage.can(id)), [true, true, false, false]);
});

test('bankructwo: ratunkowa zdrapka daje nowy start', async () => {
  for (const device of [DEVICES[0], DEVICES[14]]) {
    const stage = await sit('10♠ 9♥ 6♦ 8♦', { balance: 50, bet: 50, device });
    await play(stage, 'deal', 'stand');
    await stage.until(({ paper }) => paper);
    assert.equal(stage.seat.balance, 0);
    assert.ok(!stage.can('deal'), 'najpierw zdrapka');
    stage.press('auto');
    await stage.until(({ paper }) => paper.complete);
    stage.press('take'); // od razu: gra i tak pokaże wynik, a stuknięcie nie przepadnie
    await stage.run(0.1);
    assert.ok(stage.scene.paper, 'wynik widać choć przez chwilę');
    await stage.until((scene) => !scene.paper && calm(scene));
    assert.equal(stage.seat.balance, HELP[0]);
    assert.equal(stage.seat.session.net, -50);
    tidy(stage);
    await play(stage, 'deal');
  }
});

test('kolejne bankructwa jednego dnia bolą coraz bardziej, ale grać można zawsze', async () => {
  const stage = await sit([], { balance: 0 }), { seat } = stage, said = [];
  for (const sum of [...HELP, HELP[2], HELP[2]]) {
    said.push(['rescue', 'again', 'scraps'].find((topic) => find(`say.ticket.${topic}`).includes(stage.scene.joker.text)));
    stage.press('auto');
    await stage.until(({ paper }) => paper.complete);
    stage.press('take');
    await stage.until((scene) => !scene.paper && calm(scene));
    assert.equal(seat.balance, sum);
    assert.ok(stage.can('deal'), 'od razu można grać dalej');
    seat.balance = 0;
    stage.open('blackjack');
    await stage.run(0.6);
  }
  assert.deepEqual(said, ['rescue', 'again', 'scraps', 'scraps', 'scraps']);
  seat.ledger.fallAt = '2020-01-01';
  assert.equal(seat.ledger.fallen, 0, 'następnego dnia pomoc jest znowu cała');
});

test('pusty portfel, ale zapas zdrapek: najpierw idzie zapas', async () => {
  const stage = await sit([], { balance: 0, tickets: 2 }), { seat } = stage;
  assert.equal(stage.scene.paper.kind, 'bonus');
  assert.ok(find('say.ticket.reserve').includes(stage.scene.joker.text));
  stage.press('auto');
  await stage.until(({ paper }) => paper.complete);
  stage.press('take');
  await stage.until((scene) => !scene.paper && calm(scene));
  assert.deepEqual([seat.guest.tickets, seat.ledger.fallen], [1, 0]);
  assert.ok(seat.balance >= 40);
  tidy(stage);
});

test('zdrapki się odkładają, a zapas drapie się jedną po drugiej', async () => {
  for (const device of [DEVICES[0], DEVICES[14]]) {
    const stage = await sit('10♠ 9♥ 10♦ 8♦', { played: 20, tickets: 2, device }), { seat } = stage;
    await play(stage, 'deal', 'stand');
    assert.equal(seat.guest.tickets, 3);
    assert.ok(find('say.ticket.stack').some((line) => fill(line, { n: 3 }) === stage.scene.joker.text), 'Bolec liczy zapas');
    let sum = seat.balance;
    stage.press('ticket');
    for (let left = 2; left >= 0; left--) {
      await stage.until(({ paper }) => paper?.age > 0.3);
      const { paper } = stage.scene;
      assert.equal(paper.left, left);
      stage.press('auto');
      await stage.until(() => paper.complete);
      sum += paper.ticket.total;
      assert.equal(stage.can('next'), left > 0, 'następna jest tylko wtedy, gdy coś zostało');
      stage.press(left ? 'next' : 'take');
      await stage.until(({ paper: now }) => now !== paper);
      assert.deepEqual([seat.guest.tickets, seat.balance], [left, sum]);
    }
    await stage.until(calm);
    tidy(stage);
  }
});

test('na stosie zdrapek widać ich liczbę, najwyżej 99+', async () => {
  for (const [tickets, alone] of [[1, true], [2], [99], [100], [5000]]) {
    const stage = await sit([], { tickets });
    stage.draw();
    assert.ok(stage.spots.get('ticket').label.startsWith(`${find('ticket.title')}: ${tickets}.`));
    assert.equal(ticketStack(tickets) === TICKET_ICON, Boolean(alone));
  }
  assert.equal(ticketStack(100), ticketStack(5000));
  const { h } = ticketStack(100);
  for (const device of DEVICES) {
    const { at } = (await sit([], { device, tickets: 100 })).scene;
    assert.ok(at.ticket[1] + TICKET_ICON.h - h >= at.hud[1] + 21, `${device[0]}: stos nie chowa się pod licznikiem`);
  }
});

test('karta stałego gościa: raz dziennie, bez kary za przerwę, a po siedmiu dniach zdrapka', async () => {
  for (const device of [DEVICES[0], DEVICES[14]]) {
    const stage = await sit([], { device, ledger: {}, played: 5, balance: 100 }), { seat } = stage;
    let sum = 100;
    for (const [i, prize] of [...PRIZES, PRIZES[0]].entries()) {
      assert.ok(stage.scene.paper, `dzień ${i + 1}`);
      const topic = ['first', 'back', 'back', 'back', 'back', 'back', 'last', 'back'][i];
      assert.ok(find(`say.visit.${topic}`).includes(stage.scene.joker.text), `dzień ${i + 1}: ${stage.scene.joker.text}`);
      if (i % 2) stage.press('visit'); else stage.scene.tap(stage.scene.paper.x + 20, stage.scene.paper.y + 20);
      sum += prize;
      assert.equal(seat.balance, sum, 'monety są od razu w portfelu');
      stage.scene.tap(stage.scene.paper.x + 20, stage.scene.paper.y + 20); // drugie stuknięcie niczego nie dokłada
      if (i === PRIZES.length - 1) sum += PREMIUM; // pełna karta to też odznaka
      await stage.until((scene) => !scene.paper && calm(scene) && scene.shown === sum);
      tidy(stage, `dzień ${i + 1}`);
      stage.open('blackjack');
      await stage.run(0.6);
      assert.ok(!stage.scene.paper, 'tego samego dnia już nie wraca');
      seat.ledger.visit = '2026-01-01'; // minęło sporo czasu
      stage.open('blackjack');
      await stage.run(0.6);
    }
    assert.equal(seat.guest.tickets, 1);
    assert.ok(seat.ledger.badges.guest);
  }
});

test('premia za odznakę wpada raz, także za te, które ktoś miał, zanim premie się pojawiły', async () => {
  const stage = await sit('A♠ 6♥ K♦ 10♦', { ledger: { visit: gameDay() } }), { seat } = stage;
  await play(stage, 'deal');
  assert.equal(stage.scene.shown, 1075, 'najpierw wygrana, premia dopiero po plakietce');
  for (let last = 0; stage.scene.shown < 1075 + PREMIUM || !calm(stage.scene); last = stage.scene.shown) { await stage.run(0.05); assert.ok(stage.scene.shown >= last, 'licznik się nie cofa'); }
  await stage.run(1);
  tidy(stage);
  assert.equal(seat.session.net, 75, 'premia to nie wygrana');

  const badges = Object.fromEntries(ALL.slice(0, 5).map((id) => [id, '2026-12-01'])), sum = 1000 + 5 * PREMIUM;
  const old = await sit([], { ledger: { visit: gameDay(), badges } });
  await old.until((scene) => scene.shown === sum && calm(scene));
  assert.ok(old.says('premium', { total: 5 * PREMIUM }));
  tidy(old);
  old.open('blackjack');
  await old.run(3);
  assert.equal(old.seat.balance, sum, 'drugi raz już nic');
});

test('karta gościa nie wchodzi w drogę: ani na pierwszej wizycie, ani w środku ręki', async () => {
  const hand = '10♠ 9♥ 6♦ 8♦ 2♣', fresh = await sit([hand, hand], { ledger: {}, played: 0 });
  await play(fresh, 'deal', 'stand');
  await play(fresh, 'deal');
  assert.ok(!fresh.scene.paper && fresh.can('hit'), 'kto siada pierwszy raz, od razu gra');
  const stage = await sit([hand, hand], { played: 3 }), { guest: { ledger } } = stage.seat;
  await play(stage, 'deal');
  Object.assign(ledger, { visit: '2026-01-01', visits: 2 });
  stage.open('blackjack');
  await stage.run(0.6);
  assert.ok(!stage.scene.paper && stage.can('hit'), 'przerwana ręka ma pierwszeństwo');
  await play(stage, 'stand');
  await play(stage, 'deal');
  assert.ok(stage.scene.paper && stage.can('visit'), 'a po niej karta przychodzi przed następnym rozdaniem');
  stage.press('visit');
  await stage.until((scene) => !scene.paper && calm(scene));
  tidy(stage);
  assert.equal(ledger.visits, 3);
  await play(stage, 'deal');
  assert.ok(stage.can('hit'), 'i gra się dalej');
});

test('dzień w grze zaczyna się o piątej rano', () => {
  assert.deepEqual([new Date(2026, 11, 30, 4, 59), new Date(2026, 11, 30, 5), new Date(2027, 0, 1, 0, 30)].map(gameDay), ['2026-12-29', '2026-12-30', '2026-12-31']);
});

test('bankrut, który wróci do stołu, od razu dostaje zdrapkę', async () => {
  const stage = await sit([], { balance: 0, bet: 10 });
  assert.equal(stage.scene.paper?.kind, 'rescue');
});

test('między rozdaniami widać, za ile będzie zdrapka, a Bolec tłumaczy po co', async () => {
  for (const school of [false, true]) {
    const stage = await sit(['10♠ 9♥ 10♦ 8♦', '10♠ 9♥ 10♦ 8♦'], { played: 19, hints: school });
    stage.draw();
    assert.match(stage.spots.get('ticket-wait').label, /: 2$/);
    stage.press('ticket-wait');
    await stage.run(3);
    assert.match(stage.scene.joker.text, /21 rozdań.*jeszcze 2/);
    await play(stage, 'deal');
    assert.ok(!stage.can('ticket-wait'), 'w trakcie ręki nie zawraca głowy');
    await play(stage, 'stand');
    stage.draw();
    assert.match(stage.spots.get('ticket-wait').label, /: 1$/);
    await play(stage, 'deal', 'stand');
    assert.ok(stage.can('ticket') && !stage.can('ticket-wait'), 'bilet zajmuje swoje miejsce');
  }
});

test('rozdania do następnej zdrapki widać także wtedy, gdy jedna już czeka', async () => {
  for (const device of [DEVICES[0], DEVICES[12]]) {
    const stage = await sit('10♠ 9♥ 10♦ 8♦', { played: 11, tickets: 1, device }), left = () => { stage.draw(); return stage.spots.get('ticket').label.match(/\d+$/)[0]; };
    /** Długość złotego paska w liczniku pod zdrapką. */
    const bar = () => { const { at: { ticket: [x, y] } } = stage.scene; let n = 0; while (stage.surface.get(x + 2 + n, y + TICKET_ICON.h - 1 + 10) === C.g3) n++; return n; };
    assert.equal(left(), '10');
    const before = bar();
    await play(stage, 'deal', 'stand');
    assert.equal(left(), '9');
    assert.ok(before > 5 && bar() > before, `${device[0]}: pasek urósł z ${before} do ${bar()}`);
  }
});

test('zdrapka po 21 rozdaniach, zdrapana palcem', async () => {
  for (const device of [DEVICES[0], DEVICES[14]]) {
    const stage = await sit('10♠ 9♥ 10♦ 8♦', { played: 20, device });
    assert.ok(!stage.can('ticket'));
    await play(stage, 'deal', 'stand');
    assert.equal(stage.seat.guest.tickets, 1);
    stage.press('ticket');
    await stage.run(0.8);
    const { paper } = stage.scene;
    for (const [fx, fy, w, h] of paper.fields) {
      stage.scene.tap(paper.x + fx, paper.y + fy);
      for (let y = 4; y < h; y += 7) for (const x of y % 2 ? [0, w] : [w, 0]) stage.scene.drag(paper.x + fx + x, paper.y + fy + y);
      stage.scene.drop();
    }
    assert.ok(paper.complete, 'wszystkie pola odsłonięte palcem');
    await stage.run(0.6);
    const before = stage.seat.balance;
    stage.press('take');
    await stage.until((scene) => !scene.paper && calm(scene));
    assert.equal(stage.seat.balance, before + paper.ticket.total);
    assert.equal(stage.seat.guest.tickets, 0);
    tidy(stage);
  }
});

test('przerwana ręka wraca po zamknięciu strony, w każdej fazie', async () => {
  for (const [name, deck, before, after, balance] of [
    ['w trakcie ruchu', '10♠ 6♥ 2♦ 10♦ 3♣ 5♥ K♠', ['hit'], ['stand'], 950],
    ['przy pytaniu o ubezpieczenie', '10♠ A♥ 9♦ 7♣', [], ['decline', 'stand'], 1050],
    ['po rozdzieleniu', '8♠ 6♥ 8♦ 10♦ 10♥ 9♠ K♣', ['split'], ['stand', 'stand'], 1100],
  ]) {
    for (const school of [false, true]) {
      const stage = await sit(deck, { hints: school });
      await play(stage, 'deal', ...before);
      stage.reload();
      await stage.until(({ phase }) => phase !== 'busy');
      assert.equal(stage.scene.shown, stage.seat.balance, name);
      assert.ok(stage.shows(stage.seat.round.stake), name);
      await play(stage, ...after);
      assert.equal(stage.seat.balance, balance, `${name}, szkółka: ${school}`);
      tidy(stage, name);
    }
  }
});

test('strona zamknięta w trakcie animacji niczego nie gubi', async () => {
  for (let seconds = 0; seconds < 5; seconds += 0.35) {
    const stage = await sit('10♠ 9♥ 9♦ 8♦');
    await play(stage, 'deal');
    stage.press('stand');
    await stage.run(seconds);
    stage.reload();
    await stage.run(0.5);
    assert.equal(stage.scene.phase, 'bet');
    assert.equal(stage.seat.balance, 1050);
    tidy(stage);
  }
});

test('Szkółka: procenty na przyciskach, korona i rada, a na żywioł nic z tego', async () => {
  const school = await sit('8♠ 6♥ 8♦ 10♦', SCHOOL);
  await play(school, 'deal');
  school.draw();
  for (const id of ['hit', 'stand', 'double', 'split']) assert.match(school.spots.get(id).label, /\d+%/, id);
  assert.match(school.spots.get('split').label, new RegExp(find('ui.best')));
  assert.ok(school.scene.dealer.note.includes('%') && school.scene.hands[0].note.includes('%'), 'procenty przy kartach');
  assert.match(school.scene.joker.text, /SPLIT/);
  const wild = await sit('8♠ 6♥ 8♦ 10♦');
  await play(wild, 'deal');
  wild.draw();
  for (const { label } of wild.spots.values()) assert.doesNotMatch(label, /%/);
  assert.equal(wild.scene.dealer.note + wild.scene.hands[0].note, '');
  assert.ok(!wild.scene.joker.here, 'Bolca na żywioł nie ma');
});

test('Bolec nie zasłania sumy ani dopisku na żadnym telefonie', async () => {
  for (const lang of ['pl', 'en']) {
    for (const device of DEVICES) {
      const stage = await sit('10♠ 9♥ 6♠ 8♦', { ...SCHOOL, device, lang });
      await play(stage, 'deal');
      await stage.run(0.8);
      stage.draw();
      const { scene } = stage, { hands: [{ badge: [x, y, w, h], note }] } = scene, bubble = scene.joker.speech;
      const look = () => { const s = stage.draw(); return Array.from({ length: h }, (_, row) => [...s.px.subarray((y + row) * s.w + x, (y + row) * s.w + x + w)]); };
      assert.ok(note && bubble && x >= 2 && x + w <= stage.surface.w - 2, device[0]);
      const seen = look();
      scene.joker.vanish();
      assert.deepEqual(seen, look(), `${device[0]}, ${lang}`);
    }
  }
});

test('Bolec szturchany bez przerwy pokazuje palec, a zaczepiony od święta tylko burczy', async () => {
  const poke = async (stage) => { const [x, y] = stage.scene.face; stage.scene.tap(x, y); await stage.run(1); return stage.scene.joker.mood; };
  const pushy = await sit([], SCHOOL), moods = [];
  for (let i = 0; i < 5; i++) moods.push(await poke(pushy));
  assert.deepEqual(moods, ['angry', 'angry', 'angry', 'cheeky', 'angry']);
  const calmer = await sit([], SCHOOL);
  for (let i = 0; i < 5; i++) { assert.equal(await poke(calmer), 'angry'); await calmer.run(9); }
});

test('na żywioł Bolec wpada po wpadce i sam wychodzi', async () => {
  const stage = await sit(['10♠ 10♥ 9♦ 8♦', '10♠ 6♥ 7♦ 10♦ K♣']);
  await play(stage, 'deal', 'stand');
  assert.ok(!stage.scene.joker.here, 'zwyczajna ręka nie jest warta komentarza');
  await play(stage, 'deal', 'hit');
  assert.ok(stage.scene.joker.here && stage.scene.joker.text, 'hit na 17 przeciw 6 już tak');
  await stage.run(14);
  assert.ok(!stage.scene.joker.here, 'powiedział swoje i poszedł');
});

test('dotknięcie w trakcie rozdawania przyspiesza karty', async () => {
  const measure = async (rush) => {
    const stage = await sit('10♠ 9♥ 5♦ 8♦'), from = stage.game.time;
    stage.press('deal');
    await stage.run(0.1);
    if (rush) stage.scene.rush();
    await stage.until(({ phase }) => phase === 'play');
    return stage.game.time - from;
  };
  const [usual, fast] = [await measure(false), await measure(true)];
  assert.ok(usual < 2.4, `zwykłe rozdanie trwa ${usual.toFixed(1)} s`);
  assert.ok(fast < usual * 0.65, `z dotknięciem ${fast.toFixed(1)} s zamiast ${usual.toFixed(1)} s`);
});

test('palec, który przyspieszał karty, nie zagra przypadkiem ręki', async () => {
  const stage = await sit('10♠ 9♥ 5♦ 8♦');
  stage.press('deal');
  await stage.run(0.1);
  stage.scene.rush();
  await stage.until(({ phase }) => phase === 'play', 5);
  stage.press('hit');
  assert.equal(stage.scene.phase, 'play', 'stuknięcie w ułamku sekundy po rozdaniu się nie liczy');
  await stage.run(0.4);
  stage.press('hit');
  assert.notEqual(stage.scene.phase, 'play');
});

test('najwyższą i najniższą stawkę Bolec komentuje raz na posiedzenie', async () => {
  for (const school of [true, false]) {
    const stage = await sit('10♠ 10♥ 9♦ 8♦', { hints: school, balance: 9000 }), { scene } = stage, heard = (topic) => find(`say.bets.${topic}`).includes(scene.joker.text);
    stage.press('chip-100');
    assert.ok(!heard('max'), 'zwykła stawka nikogo nie dziwi');
    stage.press('chip-500');
    assert.ok(heard('max') && scene.joker.here, 'najwyższa już tak');
    stage.press('bet-clear');
    scene.joker.hush();
    stage.press('chip-500');
    assert.ok(!scene.joker.text, 'ale tylko raz');
    stage.press('bet-clear');
    stage.press('deal');
    assert.equal(heard('min'), !school, 'w Szkółce w dymku zaraz będzie rada, więc tam cisza');
    await stage.until(({ phase }) => phase === 'play');
    await play(stage, 'stand');
    tidy(stage);
  }
});

test('małe scenki przy stole same się kończą, nikogo nie zatrzymują i niczego nie zmieniają', async () => {
  for (const [game, deck, acts, device] of [['blackjack', '10♠ 9♥ 9♦ 7♦ 9♣', ['coin', 'hat', 'moth', 'mouse'], DEVICES[0]], ['holdem', '9♠ 4♥ 2♦ 7♣ K♦ J♣ 5♠ 3♥ 8♦', ['moth', 'mouse'], DEVICES[12]]]) {
    const stage = await take(game, Array(8).fill(deck), { device }), { scene, seat } = stage, seen = [], move = { blackjack: 'stand', holdem: 'fold' }[game];
    scene.skits.done = (name) => seen.push(name);
    for (let i = 0; i < acts.length; i++) {
      scene.skits.left = 1;
      await play(stage, 'deal', move);
      await stage.until(() => scene.skits.busy, 3);
      stage.press('deal'); // w połowie scenki też można rozdawać
      await stage.until(({ phase }) => phase === 'play');
      await play(stage, move);
      await stage.until(() => seen.length > i, 12);
      tidy(stage, `${device[0]} ${seen.at(-1)}`);
    }
    assert.deepEqual(seen.toSorted(), acts, device[0]);
    assert.equal(seat.session.count, acts.length * 2);
    assert.ok(!scene.skits.busy && scene.skits.left > 0 && !scene.house.hat && !scene.cat.paw, device[0]);
  }
});

test('krupier bez zajęcia przysypia, a każde dotknięcie go budzi', async () => {
  const stage = await sit('10♠ 9♥ 9♦ 7♦'), { scene } = stage;
  await stage.run(45, { fps: 20 });
  assert.ok(scene.house.asleep > 0);
  stage.press('deal');
  assert.equal(scene.house.asleep, 0);
  await stage.until(({ phase }) => phase === 'play');
});

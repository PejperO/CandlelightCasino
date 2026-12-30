import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Store, memory, store as shared } from '../js/core/store.js';
import { cameo, hint, insuranceQuip, verdict } from '../js/game/blackjack/coach.js';
import { cards, stackedDeck, worth } from '../js/game/deck.js';
import { House } from '../js/game/house.js';
import { daytime, hallQuip, money, occasion, summaryQuip, welcome } from '../js/game/talk.js';
import { advise } from '../js/game/blackjack/strategy.js';
import { address, fill, find, forgetLines, opener, quip } from '../js/i18n/index.js';

const always = () => 0, never = () => 0.999;
const visit = (data = {}) => { const store = new Store(memory()); store.set({ balance: 5000, ...data }); return new House(store); };
const sit = ({ bet = 100, session, ...data } = {}) => visit({ tables: { blackjack: { bet, session } }, ...data }).seat('blackjack');
const seatWith = (text, data) => { const seat = sit(data); seat.deal(stackedDeck(text)); return seat; };
const says = (text) => { const seat = seatWith(text); return hint(seat.round, seat.advice).topic; };
const after = (text, moves, data) => { const seat = seatWith(text, data); for (const move of moves) seat.act(move); return seat; };

test('rada pasuje do sytuacji', () => {
  assert.equal(says('10♠ 10♥ 2♦ 9♦'), 'hit.stiff');
  assert.equal(says('10♠ 10♥ 5♦ 9♦'), 'why.push');
  assert.equal(says('10♠ 10♥ 6♦ 9♦'), 'close');
  assert.equal(says('7♠ 9♥ 7♦ 8♦'), 'why.risk');
  assert.equal(says('A♠ 5♥ 2♦ 9♦'), 'why.paid');
  assert.equal(says('10♠ 10♥ 7♦ 8♦'), 'doomed');
  assert.equal(says('10♠ 6♥ 6♦ 9♦'), 'stand.weak');
  assert.equal(says('10♠ 4♥ 2♦ 9♦'), 'close');
  assert.equal(says('10♠ 2♥ 2♦ 9♦'), 'hit.twelve');
  assert.equal(says('5♠ 9♥ 3♦ 9♦'), 'hit.free');
  assert.equal(says('6♠ 6♥ 5♦ 9♦'), 'double.hard');
  assert.equal(says('5♠ 6♥ 5♦ 9♦'), 'double.fives');
  assert.equal(says('5♠ 10♥ 5♦ 9♦'), 'hit.fives');
  assert.equal(says('A♠ 9♥ 7♦ 9♦'), 'hit.soft18');
  assert.equal(says('A♠ 9♥ 4♦ 9♦'), 'hit.soft');
  assert.equal(says('A♠ 9♥ 9♦ 9♣'), 'stand.soft');
  assert.equal(says('K♠ 6♥ Q♦ 9♦'), 'stand.tens');
  assert.equal(says('10♠ 6♥ 9♦ 9♣'), 'stand.strong');
  assert.equal(says('10♠ 6♥ 7♦ 9♦'), 'stand.pat');
  assert.equal(says('10♠ 10♥ 9♦ 9♣'), 'stand.pat');
  assert.equal(says('A♠ 8♥ A♦ 9♦'), 'split.aces');
  assert.equal(says('8♠ 10♥ 8♦ 9♦'), 'split.eights');
  assert.equal(says('9♠ 5♥ 9♦ 9♣'), 'split.other');
  assert.equal(says('9♠ 6♥ 9♦ 9♣'), 'why.paid');
});

test('to, co Bolec mówi o szansach, zgadza się z rachunkiem', () => {
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10'], pairs = RANKS.flatMap((a, i) => RANKS.slice(i).map((b) => `${a}♠ ${b}♥`));
  const longer = ['4♠ 5♥ 7♦', '5♠ 5♥ 6♦', '4♠ 4♥ 4♦', '2♠ 4♥ 10♦', 'A♠ 5♥ 10♦', '3♠ 9♥ 8♦', 'A♠ 2♥ 5♦', '6♠ 5♥ 7♦'], heard = new Set();
  for (const text of [...pairs, ...longer]) {
    const hand = cards(text), fresh = hand.length === 2, split = fresh && worth(hand[0]) === worth(hand[1]);
    assert.ok(insuranceQuip(hand).params.ins < 34, `${text}: ubezpieczenie nigdy się nie opłaca`);
    for (const up of RANKS) {
      const [dealer] = cards(`${up}♣`), advice = advise({ cards: hand, dealer, can: { double: fresh, split } });
      const { topic, params } = hint({ hand: { cards: hand }, up: dealer }, advice), { best, moves } = advice, note = `${text} na ${up}: ${topic}`;
      const shown = (move) => Math.round(moves[move].win * 100), higher = Object.keys(moves).filter((move) => shown(move) > shown(best)).sort((a, b) => moves[b].win - moves[a].win);
      const rival = moves[higher[0]], weak = worth(dealer) >= 2 && worth(dealer) <= 6;
      heard.add(topic);
      if (rival) assert.match(topic, /^(why|close)/, `${note}: koronka przy niższym procencie bez wyjaśnienia`);
      if (topic === 'why.paid') assert.ok(/double|split/.test(best) && moves[best].ev > 0 && params.rival === higher[0].toUpperCase(), note);
      if (topic === 'why.push') assert.ok(moves[best].push > rival.push && moves[best].ev > rival.ev, note);
      if (topic === 'why.risk') assert.ok(/double|split/.test(higher[0]) && moves[best].ev < 0 && moves[best].ev > rival.ev, note);
      if (topic === 'stand.weak') assert.ok(weak, note);
      if (topic === 'hit.stiff') assert.ok(!weak, note);
      if (topic === 'stand.strong') assert.ok(moves.stand.win >= 0.5, note);
      if (topic.startsWith('double')) assert.ok(moves.double.ev > 0, note);
    }
  }
  for (const topic of ['paid', 'push', 'risk']) assert.ok(heard.has(`why.${topic}`), topic);
});

test('granie z tabeli nigdy nie jest błędem', () => {
  const seat = seatWith('4♠ 10♥ 5♦ 7♣ 7♦ 2♣', {});
  seat.act('hit');
  assert.equal(seat.advice.best, 'hit', 'szesnastka z małych kart to dalej szesnastka');
  seat.act('hit');
  assert.ok(seat.notes.every(({ grade, loss }) => grade === 'good' && loss === 0));
});

test('Bolec ma teksty na każdy temat, który może wybrać', () => {
  const topics = new Set();
  for (let i = 0; i < 2500; i++) {
    const seat = sit();
    seat.deal();
    if (seat.round.phase === 'insurance') seat.insure(i % 3 === 0);
    while (seat.playing) {
      const tip = hint(seat.round, seat.advice), moves = Object.keys(seat.options()).filter((move) => seat.options()[move]);
      topics.add(tip.topic);
      assert.ok(!/\{\w+\}/.test(quip(tip.topic, tip.params)), tip.topic);
      seat.act(i % 2 ? seat.advice.best : moves[i % moves.length]);
    }
    for (const line of [verdict(seat), cameo(seat)]) {
      if (!line) continue;
      topics.add(line.topic);
      assert.ok(!/\{\w+\}/.test(quip(line.topic, line.params)), line.topic);
    }
  }
  assert.ok(topics.size > 35, `tylko ${topics.size} tematów`);
  for (const topic of topics) assert.ok(Array.isArray(find(`say.${topic}`)), topic);
});

test('komentarz po ręce odróżnia ruch od szczęścia', () => {
  const topic = (text, moves, random = never) => verdict(after(text, moves), random).topic;
  assert.equal(topic('10♠ 10♥ 9♦ 8♦', ['stand']), 'good.win');
  assert.equal(topic('10♠ 10♥ 8♦ 9♦', ['stand']), 'good.lose');
  assert.equal(topic('10♠ 10♥ 6♦ 8♦ K♣', ['hit'], always), 'good.bust');
  assert.equal(topic('10♠ 6♥ 8♦ 10♦ K♣', ['stand'], always), 'good.houseBust');
  assert.equal(topic('10♠ 6♥ 3♦ 10♦ K♣', ['stand'], always), 'good.patience');
  assert.equal(topic('10♠ 6♥ 5♦ 10♦ 6♣ 5♣', ['hit']), 'push.bad');
  assert.equal(topic('10♠ 6♥ 5♦ 10♦ 6♣ K♣', ['hit']), 'blunder.win');
  assert.equal(topic('10♠ 6♥ 5♦ 10♦ K♣', ['hit']), 'blunder.lose');
  assert.equal(topic('6♠ 6♥ 5♦ 10♦ K♣ 4♣', ['double']), 'doubled.win');
  assert.equal(topic('6♠ 6♥ 5♦ 10♦ 2♣ 4♣', ['double']), 'doubled.lose');
  assert.equal(topic('A♠ 6♥ K♦ 10♦', []), 'natural.win');
  assert.equal(topic('10♠ 10♥ 6♦ A♦', []), 'natural.house');
  assert.equal(topic('10♠ 10♥ 10♦ K♦', ['stand']), 'push.good');
});

test('rzadkie układy i wyniki o jedno oczko mają własne kwestie', () => {
  const topic = (text, moves, data, random = always) => verdict(after(text, moves, data), random).topic;
  assert.equal(topic('7♠ 10♥ 7♦ 8♦ 7♣', ['hit']), 'feat.sevens');
  assert.equal(topic('2♠ 10♥ 3♦ 8♦ 4♣ 5♣ 6♣', ['hit', 'hit', 'hit', 'stand']), 'feat.five');
  assert.equal(topic('10♠ 10♥ 5♦ 8♦ 6♣', ['hit']), 'feat.made');
  assert.equal(topic('10♠ 10♥ 9♦ 8♦', ['stand']), 'near.win');
  assert.equal(topic('10♠ 10♥ 8♦ 9♦', ['stand']), 'near.lose');
  assert.equal(topic('10♠ 5♥ K♦ 6♦ J♣', ['stand'], {}, never), 'near.twenty');
  assert.equal(topic('10♠ 10♥ Q♦ K♦', ['stand']), 'push.high');
  const { params } = verdict(after('10♠ 10♥ 8♦ 9♦', ['stand']), always);
  assert.deepEqual([params.mine, params.his], [18, 19]);
  assert.equal(topic('10♠ 6♥ 5♦ 10♦ 6♣ 5♣', ['hit']), 'push.bad', 'błąd jest ważniejszy niż wynik o włos');
});

test('po dłuższym siedzeniu Bolec to zauważa, w obu trybach', () => {
  for (const comment of [verdict, cameo]) {
    const line = (count, text = '10♠ 10♥ 9♦ 8♦', move = 'stand') => comment(after(text, [move], { session: { count } }), never);
    assert.deepEqual([line(39).topic, line(39).params.n], ['session.long', 40]);
    assert.equal(line(79).topic, 'session.long');
    assert.equal(line(119).topic, 'session.longer');
    assert.notEqual(line(40)?.topic, 'session.long');
    assert.match(line(39, '10♠ 6♥ 5♦ 10♦ K♣', 'hit').topic, /lose/, 'ale błąd jest ważniejszy');
  }
});

test('środkowy palec tylko po kompromitacji, która się zemściła', () => {
  for (const comment of [verdict, cameo]) {
    const line = (text, moves) => comment(after(text, moves), never);
    assert.deepEqual([line('10♠ 6♥ 9♦ 8♣ K♣', ['hit'])].map(({ topic, mood }) => [topic, mood]), [['finger.move', 'rude']], 'dobieranie na 19');
    assert.equal(line('10♠ 10♥ 6♦ 8♦ 5♣ K♣', ['double']).topic === 'finger.move', false, 'gdy weszło, wystarczy docinek');
    assert.equal(line('10♠ 6♥ 9♦ 10♦ 2♣ K♣', ['hit']).topic.endsWith('.win'), true);
    assert.equal(line('10♠ 6♥ 5♦ 10♦ K♣', ['hit']).topic.endsWith('.lose'), true, 'zwykła wpadka');
  }
});

test('na żywioł Bolec wychodzi tylko w wyjątkowych sytuacjach', () => {
  const topic = (text, moves, data) => cameo(after(text, moves, data), never)?.topic ?? null;
  assert.equal(topic('10♠ 10♥ 9♦ 8♦', ['stand']), null);
  assert.equal(topic('10♠ 10♥ 8♦ 9♦', ['stand']), null);
  assert.equal(topic('10♠ 10♥ 6♦ 8♦ K♣', ['hit']), null, 'pech po dobrym ruchu to nie sensacja');
  assert.equal(topic('10♠ 6♥ 5♦ 10♦ K♣', ['hit']), 'wild.lose');
  assert.equal(topic('10♠ 6♥ 5♦ 10♦ 6♣ K♣', ['hit']), 'wild.win');
  assert.equal(topic('10♠ 10♥ 6♦ 7♦ 5♣', ['hit']), 'wild.longshot');
  assert.equal(topic('6♠ 6♥ 5♦ 10♦ K♣ 4♣', ['double'], { bet: 300 }), 'wild.big');
  let shown = 0;
  for (let i = 0; i < 1500; i++) {
    const seat = sit();
    seat.deal();
    if (seat.round.phase === 'insurance') seat.insure(false);
    while (seat.playing) seat.act(seat.advice.best);
    if (cameo(seat)) shown++;
  }
  assert.ok(shown / 1500 < 0.16, `przy dobrej grze wychodzi w ${(shown / 15).toFixed(1)}% rąk`);
});

test('kwestie się nie powtarzają, póki nie padną wszystkie', () => {
  const lines = find('say.idle'), plain = lines.filter((line) => !line.includes('{name}'));
  for (const [name, count] of [['Ola', lines.length], ['', plain.length]]) {
    address(name);
    forgetLines();
    const heard = Array.from({ length: count }, () => quip('idle'));
    assert.equal(new Set(heard).size, count);
    assert.ok(heard.every((line) => !/[{}]/.test(line)), 'bez imienia kwestie z imieniem nie padają');
    let last = heard.at(-1);
    for (let i = 0; i < 200; i++) { const next = quip('idle'); assert.notEqual(next, last); last = next; }
  }
});

test('imię pada na powitanie, a potem nie częściej niż co trzecią kwestię', () => {
  address('Ola');
  forgetLines();
  assert.equal(opener('hall.first'), fill(find('say.hall.first').find((line) => line.includes('{name}')), { name: 'Ola' }));
  const named = Array.from({ length: 30 }, () => quip('idle').includes('Ola'));
  for (let i = 0; i < 28; i++) assert.ok(named.slice(i, i + 3).filter(Boolean).length < 2, `kwestia ${i}`);
  assert.ok(named.some(Boolean));
  address('');
});

test('Bolec pamięta między wizytami, co już mówił', () => {
  const said = shared('casino-said'), plain = (topic) => find(`say.${topic}`).filter((line) => !line.includes('{name}')), lines = plain('cat');
  forgetLines();
  assert.equal(opener('cat'), lines[0]);
  const heard = lines.slice(1).map(() => { said.read(); return quip('cat'); }); // read to jak otwarcie strony od nowa
  assert.equal(new Set([lines[0], ...heard]).size, lines.length);
  assert.equal(shared().get('pl.cat'), undefined, 'leży osobno, więc nie rusza zapisu gry');
  for (const junk of ['oj', { a: 1 }, [99, -1, 'x', null], [0, 0, 0], 7]) { said.set({ 'pl.cat': junk }); assert.ok(lines.includes(quip('cat')), JSON.stringify(junk)); }
  const single = plain('lesson.goal');
  assert.equal(single.length, 1);
  assert.deepEqual([quip('lesson.goal'), quip('lesson.goal')], [single[0], single[0]]);
});

test('powitanie pasuje do dnia i godziny', () => {
  const at = (...date) => hallQuip(visit({ balance: 290 }).guest, { date: new Date(...date), random: always }).topic;
  assert.equal(at(2027, 0, 1, 12), 'hall.days.newyear');
  assert.equal(at(2027, 2, 2, 12), 'hall.days.blackjack');
  assert.equal(at(2026, 10, 13, 12), 'hall.days.friday13');
  assert.equal(at(2026, 10, 21, 12), 'hall.days.twentyone');
  assert.equal(at(2026, 10, 16, 12), 'hall.work');
  assert.equal(at(2026, 10, 16, 18), 'hall.monday');
  assert.equal(at(2026, 10, 17, 6), 'hall.morning');
  assert.equal(at(2026, 10, 20, 17), 'hall.friday');
  assert.equal(at(2026, 10, 22, 11), 'hall.weekend');
  assert.equal(at(2026, 10, 22, 20), 'hall.seasons.autumn');
  const seen = new Set();
  for (let hour = 0; hour < 366 * 24; hour += 5) {
    const date = new Date(2028, 0, 1, hour), day = occasion(date);
    if (day) seen.add(day);
    assert.ok(Array.isArray(find(`say.${hallQuip(visit().guest, { date }).topic}`)), date);
  }
  assert.deepEqual([...seen].sort(), Object.keys(find('say.hall.days')).sort(), 'każdy dzień z kwestiami kiedyś wypada');
  const last = (net) => hallQuip(visit({ balance: 290 }).guest, { recent: { count: 12, net }, date: new Date(2026, 10, 18, 20), random: always });
  assert.deepEqual([last(1250).topic, last(1250).params.net, last(-710).topic, last(-710).params.net], ['hall.won', '1 250', 'hall.lost', '710']);
});

test('powitania i podsumowania', () => {
  assert.equal(daytime(new Date(2026, 11, 29, 2)), 'night');
  assert.equal(daytime(new Date(2026, 11, 29, 11)), 'work');
  assert.equal(daytime(new Date(2026, 11, 27, 11)), 'any');
  const night = new Date(2026, 11, 29, 1);
  assert.equal(hallQuip(visit().guest, { first: true }).topic, 'hall.first');
  assert.equal(hallQuip(visit({ balance: 1000 }).guest, { date: night, random: always }).topic, 'hall.night');
  assert.equal(hallQuip(visit({ balance: 50 }).guest, { date: night, random: always }).topic, 'hall.poor');
  assert.equal(welcome(seatWith('10♠ 10♥ 9♦ 8♦')).topic, 'welcome.resume');
  for (const grade of ['S', 'A', 'B', 'C', 'D', 'E', null]) for (const net of [100, -100]) assert.ok(Array.isArray(find(`say.${summaryQuip({ grade, net, count: 12, decisions: grade ? 12 : 3 }).topic}`)));
  assert.equal(money(12500), '12 500');
  assert.equal(money(950), '950');
});

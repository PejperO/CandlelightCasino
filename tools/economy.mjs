/*
 * Ekonomia kasyna: co każdy stół zabiera, co oddają zdrapki, odznaki i karta gościa i po ilu dniach stać kogo na sklepik.
 * Rozdania idą według prawdziwych zasad, a nagrody i ceny są brane z gry, więc po każdej ich zmianie wystarczy uruchomić to od nowa.
 *   node tools/economy.mjs
 */
import { random } from '../js/art/room.js';
import { deck as eight, play as punto } from '../js/game/baccarat/round.js';
import { pull, settle as lines } from '../js/game/bandit/reels.js';
import { Round as Blackjack } from '../js/game/blackjack/round.js';
import { chart } from '../js/game/blackjack/strategy.js';
import { freshDeck, total } from '../js/game/deck.js';
import { roll, settle as throws } from '../js/game/craps/dice.js';
import { NUMBERS, PAYS, WHEEL, begin, decide, spin as whirl } from '../js/game/fortune/wheel.js';
import { LEAST, PREMIUM, PRIZES, START, TICKET_EVERY } from '../js/game/guest.js';
import { hand } from '../js/game/holdem/hands.js';
import { Round as Holdem } from '../js/game/holdem/round.js';
import { ALL } from '../js/game/ledger.js';
import { settle, spin } from '../js/game/roulette/wheel.js';
import { HELP, ticket } from '../js/game/ticket.js';
import { SHELVES } from '../js/game/wardrobe.js';

const luck = random(21), dice = (n) => Math.floor(luck() * n);
const ROUNDS = 200000, PEOPLE = 1000, TOP = 500;

/** Na rozdanie schodzi najwyżej kilkanaście kart, więc tasuje się sam wierzch talii: szanse te same, a liczy się kilka razy szybciej. */
function shoe(full, deep) {
  return () => {
    for (let i = full.length - 1; i >= Math.max(1, full.length - deep); i--) { const j = dice(i + 1); [full[i], full[j]] = [full[j], full[i]]; }
    return full.slice(-deep);
  };
}
const six = shoe(freshDeck(dice), 60), octo = shoe(eight(dice), 12), one = shoe(freshDeck(dice, 1), 12);

function blackjack(play) {
  const round = new Blackjack({ bet: 2, deck: six() });
  round.start();
  if (round.phase === 'insurance') round.insure(false);
  while (round.phase === 'play') round.act(play(round.hand, round.up, round.options(Infinity)));
  return round.net / 2;
}

/** Zna podstawy: dokłada z parą, z figurą na ręce i z czterema kartami w kolorze. */
function holdem() {
  const round = new Holdem({ ante: 1, deck: one() });
  round.start();
  const five = [...round.mine, ...round.board], suits = five.map(({ suit }) => suit);
  const good = hand(five).kind > 0 || round.mine.some(({ rank }) => 'QKA'.includes(rank)) || suits.some((suit) => suits.filter((it) => it === suit).length > 3);
  if (good) round.go(); else round.fold();
  return round.net;
}

const wheel = (bets) => () => { const all = Object.values(bets).reduce((sum, bet) => sum + bet, 0); return (settle(bets, spin(dice)).pay - all) / all; };
const cards = (spot, pays) => () => { const { winner } = punto(octo()); return winner === spot ? pays : winner === 'tie' ? 0 : -1; };

const bandit = () => lines(pull(dice)).times - 1;
/** Koło: po jednym żetonie na każdym z podanych pól, a przy smoku gracz sięga raz i ucieka. */
const fortune = (...fields) => () => {
  const { stop, call } = whirl(dice), field = WHEEL[stop];
  if (!fields.includes(field)) return -1;
  let prize = PAYS[field];
  if (!NUMBERS.includes(field)) { const trial = begin(field, dice); prize = decide(trial, field === 'dragon' ? 'more' : 0, dice) ?? decide(trial, 'leave', dice); }
  return (1 + prize * (call.field === field ? call.times : 1)) / fields.length - 1;
};

/** Kości: linia i za każdym razem tyle samo razy odds za nią, gdy stoi punkt. */
const craps = (odds) => () => {
  let point = null, net = 0;
  for (;;) {
    const bets = { pass: 60, ...(point && odds ? { odds: 60 * odds } : {}) }, { gains, lost, over, next } = throws(bets, point, roll(dice).reduce((a, b) => a + b));
    net += Object.values(gains).reduce((sum, value) => sum + value / 6, 0) - lost.reduce((sum, spot) => sum + bets[spot], 0);
    if (over) return net / 60;
    point = next;
  }
};

/** Wynik jednego rozdania w stawkach, dla typowych graczy przy każdym stole. */
const PLAYERS = {
  'blackjack z tabeli': () => blackjack(({ cards: mine }, up, can) => chart(mine, up, can)),
  'blackjack na czuja': () => blackjack(({ cards: mine }) => (total(mine).sum > 14 ? 'stand' : 'hit')),
  'ruletka, kolor': wheel({ red: 1 }),
  'ruletka, pięć numerów': wheel({ n7: 1, n17: 1, n21: 1, n23: 1, n32: 1 }),
  'bakarat, bank': cards('banker', 0.95),
  'bakarat, gracz': cards('player', 1),
  "casino hold'em": holdem,
  bandyta: bandit,
  'kości, linia': craps(0),
  'kości, linia i dokładka': craps(3),
  'koło, 2 i 8': fortune('n2', 'n8'),
  'koło, przygody': fortune('joust', 'vault', 'dragon'),
};
const POOLS = Object.fromEntries(Object.entries(PLAYERS).map(([name, play]) => [name, Float32Array.from({ length: ROUNDS }, play)]));

const average = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
const middle = (list) => list.sort((a, b) => a - b)[Math.floor(list.length / 2)];
const share = (list) => `${Math.round((list.filter(Boolean).length / list.length) * 100)}%`;
const row = (...cells) => console.log(cells.map((cell, i) => (i ? String(cell).padStart(18) : String(cell).padEnd(28))).join(''));
const prize = (badges = 0) => ticket('bonus', { badges, random: dice }).total;

/** Po tylu rozdaniach środkowy gracz, który siada przy różnych stołach, ma tyle odznak z samej gry. Zmierzone na prawdziwej teczce, bez kotki, baru, kursu i sklepiku. */
const MEDALS = [[0, 0], [10, 3], [50, 6], [100, 10], [200, 13], [400, 18], [700, 23], [1100, 27]];
const medals = (played) => MEDALS.findLast(([from]) => played >= from)[1];

/** Jeden gracz: portfel, zdrapki drapane od razu, premie za odznaki i coraz mniejsza ratunkowa, gdy skończą się monety. */
class Guest {
  constructor(name, bet) { Object.assign(this, { pool: POOLS[name], bet, balance: START, played: 0, visits: 0, falls: 0, paid: 0, broke: false }); }

  get badges() { return medals(this.played) + (this.visits >= PRIZES.length ? 1 : 0); }

  day() {
    const field = this.visits++ % PRIZES.length;
    this.falls = 0;
    this.balance += PRIZES[field] + (field === PRIZES.length - 1 ? prize(this.badges) : 0);
  }

  hand() {
    if (this.balance < LEAST) { this.broke = true; this.balance += HELP[Math.min(this.falls++, HELP.length - 1)]; }
    const bet = Math.floor(Math.max(LEAST, Math.min(this.bet(this.balance), TOP, this.balance)) / 10) * 10;
    this.balance = Math.max(0, this.balance + Math.round(this.pool[dice(ROUNDS)] * bet));
    this.played++;
    this.balance += (this.badges - this.paid) * PREMIUM;
    this.paid = this.badges;
    if (this.played % TICKET_EVERY === 0) this.balance += prize(this.badges);
  }
}

const [gift, half, full] = [0, ALL.length / 2, ALL.length].map((badges) => average(Array.from({ length: 100000 }, () => prize(badges))));
console.log(`Zdrapka za ${TICKET_EVERY} rozdań: średnio ${Math.round(gift)}, z połową odznak ${Math.round(half)}, ze wszystkimi ${Math.round(full)}. Za każdą odznakę ${PREMIUM}.`);
console.log(`Karta gościa: ${PRIZES.join(', ')}, razem ${PRIZES.reduce((sum, value) => sum + value)} i zdrapka.\n`);

console.log(`Co przez ${TICKET_EVERY} rozdań dzieje się z portfelem (średnia, a po ± zwykłe wahania):`);
row('', 'na stawkę', 'po 100', 'po 500', '500 + zdrapka');
for (const [name, pool] of Object.entries(POOLS)) {
  const mean = average(pool), spread = Math.sqrt(average(pool.map((value) => (value - mean) ** 2)) * TICKET_EVERY), gain = (bet) => Math.round(mean * bet * TICKET_EVERY);
  row(name, `${(mean * 100).toFixed(1)}%`, `${gain(100)} ±${Math.round(spread * 100)}`, `${gain(500)} ±${Math.round(spread * 500)}`, Math.round(gain(500) + gift));
}

const STYLES = [['po 50', () => 50], ['po 100', () => 100], ['ćwierć portfela', (balance) => balance / 4]];
console.log(`\nPierwszy wieczór od ${START} monet i pieczątki: ilu graczy wstaje z mniejszą kwotą, ilu choć raz zostało z niczym i ile ma ten środkowy.`);
row('', '50 rozdań', '100 rozdań', '200 rozdań');
for (const name of Object.keys(PLAYERS)) {
  for (const [style, bet] of STYLES) {
    row(`${name}, ${style}`.padEnd(38), ...[50, 100, 200].map((rounds) => {
      const guests = Array.from({ length: PEOPLE }, () => { const guest = new Guest(name, bet); guest.day(); for (let i = 0; i < rounds; i++) guest.hand(); return guest; });
      return `${share(guests.map(({ balance }) => balance < START + PRIZES[0]))} ${share(guests.map(({ broke }) => broke))} ${middle(guests.map(({ balance }) => balance))}`;
    }));
  }
}

const prices = Object.values(SHELVES).flatMap((shelf) => Object.values(shelf)).filter(Boolean).sort((a, b) => a - b), marks = [1, 4, 8, 12, prices.length], DAYS = 90;
console.log(`\nSklepik za ${prices.reduce((sum, price) => sum + price)} monet: po ilu dniach (63 rozdania dziennie po 100) stać na tyle rzeczy, gdy ${START} monet zostaje na grę:`);
row('', ...marks);
for (const name of Object.keys(PLAYERS)) {
  const when = marks.map(() => []);
  for (let i = 0; i < PEOPLE / 5; i++) {
    const guest = new Guest(name, () => 100), days = marks.map(() => DAYS);
    for (let day = 1, bought = 0; day <= DAYS && bought < prices.length; day++) {
      guest.day();
      for (let n = 0; n < 63; n++) guest.hand();
      while (bought < prices.length && guest.balance - prices[bought] >= START) { guest.balance -= prices[bought++]; if (marks.includes(bought)) days[marks.indexOf(bought)] = day; }
    }
    days.forEach((day, n) => when[n].push(day));
  }
  row(name, ...when.map((list) => middle(list)));
}

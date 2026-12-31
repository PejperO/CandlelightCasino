/*
 * Teczka gracza: imię, co się wydarzyło od pierwszego rozdania, odznaki i pola ściągi z blackjacka, na których trafiają się błędy.
 * Obok tego, co wypadło, liczy też, co powinno wypaść w uczciwym kasynie, więc każdy może je sprawdzić.
 */
import { DRINKS } from './bar/drinks.js';
import { cards, total } from './deck.js';
import { odds } from './bandit/reels.js';
import { DISGRACE as RUDE } from './blackjack/strategy.js';
import { TRIALS, WHEEL } from './fortune/wheel.js';
import { DISGRACE as ROUGH } from './holdem/odds.js';
import { DISGRACE as BLIND } from './oracle/draw.js';
import { rate } from './session.js';

export const GAMES = ['blackjack', 'roulette', 'baccarat', 'holdem', 'bandit', 'fortune', 'craps'];
/** Gry z sali i te, których w niej nie ma. */
export const PLAYED = [...GAMES, 'oracle', 'flames'];
/** Odznaki w kolejności z teczki, po sześć w rzędzie: sala, blackjack, dalej blackjack i głowa, ruletka,
 * bakarat z hold'emem, bandyta z kołem fortuny, kości, bar i to, co kosztuje, wieża, wytrwałość. */
export const BADGES = [
  'tour', 'cat', 'bar', 'buyer', 'collector', 'scratch',
  'course', 'natural', 'pair', 'double', 'five', 'jack',
  'bare', 'miracle', 'book', 'finger', 'top', 'streak',
  'number', 'zero', 'color', 'spread', 'again', 'near',
  'nine', 'tie', 'banco', 'flush', 'full', 'monster',
  'robbery', 'rows', 'dry', 'herald', 'trials', 'dragon',
  'point', 'hardway', 'snake', 'golden', 'hattrick', 'behind',
  'errand', 'drinks', 'rumours', 'round', 'fine', 'jackpot',
  'key', 'lofty', 'summit', 'quads', 'phoenix', 'seer',
  'guest', 'regular', 'thousand', 'comeback', 'rich',
];
/** Ostatnie miejsce w ostatnim rzędzie. Leży zakryte, dopóki ktoś tej odznaki nie zdobędzie. */
export const EXTRA = 'cellar';
export const ALL = [...BADGES, EXTRA];
/** Progi odznak. guest to zarazem liczba pól na karcie stałego gościa. */
export const GOALS = {
  cat: 21, bar: 7, scratch: 10, bare: 10, streak: 5, double: 10, five: 5, miracle: 0.2, book: 21, top: 21, color: 5, spread: 10, near: 5, banco: 10,
  robbery: 20, rows: 3, dry: 7, dragon: 65,
  golden: 12, hattrick: 3, behind: 10,
  errand: 10, rumours: 12,
  lofty: 5000, summit: 5000, seer: 10,
  comeback: 2000, guest: 7, regular: 100, thousand: 1001, rich: 25000,
};
/** Od tylu rozdań porównanie z teorią ma sens. */
export const SAMPLE = 50;
/** Tyle odchyleń od średniej jeszcze nikogo nie powinno dziwić. Dalej trafia raz na sto teczek. */
const ODD = 3.2;
/** Co sprawdzamy i z jaką szansą powinno się zdarzać. null: szansa jest inna za każdym razem. */
const FAIR = { mine: 4608 / 97032, house: 4608 / 97032, broken: null, zero: 1 / 37, bank: 0.458597, plays: 0.757772, pulls: null, trials: WHEEL.filter((field) => TRIALS.includes(field)).length / WHEEL.length, sevens: 1 / 6 };
/** Od takiej straty na ruch Bolcowi brakuje słów. W blackjacku i u wyroczni w stawkach, w hold'emie w ante. */
const DISGRACE = { blackjack: RUDE, holdem: ROUGH, oracle: BLIND };
/** Najwyższy dług pola. Jeden błąd to dwa, dobry ruch spłaca jeden. */
const DEBT = 3;
/** Co tyle sekund czas gry trafia do zapisu. */
const MINUTE = 60;
/** Tyle punktów wykresu wystarczy na całe życie. Gdy się zapełni, zostaje co drugi. */
const POINTS = 120;

const COUNTS = [
  'hands', 'wins', 'pushes', 'losses', 'naturals', 'decisions', 'right', 'blunders', 'best', 'run', 'streak', 'clean', 'pets', 'knocks',
  'visits', 'falls', 'scratched', 'refused', 'doubled', 'colored', 'nearby', 'banked', 'paid',
  'robbed', 'jousts', 'vaults', 'dragons', 'points', 'shadowed', 'foreseen', 'time',
];
/** Najdłuższe imię w teczce. */
export const LONGEST = 12;

/** Imię po ludzku: same litery z naszej klawiatury, pierwsza wielka, reszta małe. */
export function neat(text) {
  const letters = (String(text).toLowerCase().match(/[a-ząćęłńóśźż]/g) || []).slice(0, LONGEST).join('');
  return letters.charAt(0).toUpperCase() + letters.slice(1);
}

/** Dzień z zegara gracza, np. '2026-12-29'. */
export const today = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
/** O tej godzinie w grze zaczyna się nowy dzień, więc granie po północy należy jeszcze do wczoraj. */
const DAWN = 5;
/** Dzień w grze. Liczą się nim pieczątki i zdrapki ratunkowe, a daty w księdze są z kalendarza. */
export const gameDay = (date = new Date()) => { const day = new Date(date); day.setHours(day.getHours() - DAWN); return today(day); };
const isDay = (text) => /^\d{4}-\d\d-\d\d$/.test(text);

const natural = (text) => { const list = cards(text); return list.length === 2 && total(list).sum === 21; };
const amount = (n) => (Number.isFinite(n) ? n : 0);

export class Ledger {
  /** Runda po napoju, który zmienia szanse. Nie mówi nic o uczciwości stołu. */
  #tipsy = false;
  /** Sekundy gry, których nie ma jeszcze w zapisie. */
  #fresh = 0;

  constructor(store) { this.store = store; this.load(); }

  /** Czyta teczkę z zapisu i bierze z niej tylko to, co ma sens. */
  load() {
    const saved = this.store.get('ledger') || {};
    for (const name of COUNTS) this[name] = amount(saved[name]) > 0 ? saved[name] : 0;
    // since: pierwsze rozdanie, visit: ostatnia pieczątka stałego gościa, fallAt: ostatnie bankructwo
    for (const name of ['since', 'visit', 'fallAt']) this[name] = isDay(saved[name]) ? saved[name] : null;
    this.fell = Boolean(saved.fell);
    // null: nikt jeszcze nie pytał, pusty tekst: gość bez imienia
    this.name = typeof saved.name === 'string' ? neat(saved.name) : null;
    this.net = amount(saved.net);
    this.games = Object.fromEntries(PLAYED.map((game) => [game, { hands: amount(saved.games?.[game]?.hands), net: amount(saved.games?.[game]?.net) }]));
    this.checks = Object.fromEntries(Object.keys(FAIR).map((id) => { const list = saved.checks?.[id]; return [id, Array.isArray(list) && list.length === 3 && list.every(Number.isFinite) ? [...list] : [0, 0, 0]]; }));
    // wykres zysku: punkt co tyle rozdań, ile mówi every
    const drawn = Array.isArray(saved.curve) && saved.curve.length && saved.curve.every(Number.isFinite) && saved.every >= 1;
    Object.assign(this, drawn ? { curve: saved.curve, every: saved.every } : { curve: [0], every: 1 });
    this.badges = Object.fromEntries(ALL.filter((id) => isDay(saved.badges?.[id])).map((id) => [id, saved.badges[id]]));
    this.unseen = ALL.filter((id) => this.badges[id] && [saved.unseen].flat().includes(id));
    this.paid = Math.min(this.paid, this.earned);
    this.owed = Object.fromEntries(Object.entries(saved.owed || {}).filter(([field, debt]) => /^\d+$/.test(field) && debt > 0 && debt <= DEBT));
    this.news = []; // odznaki, których stół jeszcze nie ogłosił
  }

  toJSON() { const { store, news, ...data } = this; return data; }

  save() { this.store.set({ ledger: this.toJSON() }); }

  earn(id) {
    if (this.badges[id]) return;
    this.badges[id] = today();
    this.unseen.push(id);
    this.news.push(id);
    this.save();
  }

  /** Dolicza czas gry. Zapis idzie co minutę, bo przy każdej klatce to by była przesada. */
  spend(seconds) {
    this.time += seconds;
    this.#fresh += seconds;
    if (this.#fresh >= MINUTE) this.clockOut();
  }

  /** Zapisuje doliczony czas. Gdy w drugiej karcie zapisał coś ktoś inny, ustępuje, żeby nie cofnąć mu portfela. */
  clockOut() {
    this.time = Math.round(this.time);
    if (this.#fresh && !this.store.stale) this.save();
    this.#fresh = 0;
  }

  /** Ile jest już odznak. */
  get earned() { return Object.keys(this.badges).length; }

  /** Za ile z nich kasyno nie dało jeszcze premii. */
  get unpaid() { return this.earned - this.paid; }

  /** Wpisuje imię do teczki. Pusty tekst znaczy, że gość woli zostać bez imienia. */
  rename(name) { this.name = neat(name); this.save(); }

  /** Coś, co powinno się zdarzać z szansą p: czy się zdarzyło. */
  check(id, happened, p = FAIR[id]) {
    if (this.#tipsy) return;
    const row = this.checks[id];
    row[0] += happened ? 1 : 0;
    row[1] += p;
    row[2] += p * (1 - p);
  }

  /** Dopisuje zakończone rozdanie. wealth: ile monet jest teraz w portfelu, watched: czy Bolec patrzył, floor: na którym piętrze. */
  add(game, record, { wealth = 0, watched = true, floor = '' } = {}) {
    const { net, notes, brew } = record;
    this.#tipsy = Boolean(DRINKS[brew]?.odds);
    this.since ||= today();
    this.hands++;
    this.net += net;
    this.games[game].hands++;
    this.games[game].net += net;
    if (this.hands % this.every === 0) this.curve.push(this.net);
    if (this.curve.length > POINTS) { this.curve = this.curve.filter((_, i) => i % 2 === 0); this.every *= 2; }
    this[net > 0 ? 'wins' : net < 0 ? 'losses' : 'pushes']++;
    this.best = Math.max(this.best, net);
    if (net) this.run = net > 0 ? this.run + 1 : 0; // remis nie przerywa passy
    this.streak = Math.max(this.streak, this.run);
    for (const { grade } of notes) {
      this.decisions++;
      if (grade === 'good') this.right++; else if (grade === 'blunder') this.blunders++;
      this.clean = grade === 'good' ? this.clean + 1 : 0;
      if (this.clean >= GOALS.book) this.earn('book');
    }
    for (const [id, met] of Object.entries({
      ...this[game](record),
      finger: watched && net < 0 && notes.some(({ loss }) => loss >= DISGRACE[game]),
      streak: this.run >= GOALS.streak,
      lofty: floor === 'tower' && record.bet >= GOALS.lofty,
      summit: floor === 'tower' && net >= GOALS.summit,
      tour: GAMES.every((name) => this.games[name].hands),
      regular: this.hands >= GOALS.regular,
      thousand: this.hands >= GOALS.thousand,
      comeback: this.fell && wealth >= GOALS.comeback,
      rich: wealth >= GOALS.rich,
    })) if (met) this.earn(id);
    this.save();
  }

  /* ---------- co liczy się przy każdym stole; każda gra zwraca swoje odznaki ---------- */

  blackjack({ dealer, hands, notes }) {
    const moves = notes.filter(({ move }) => move !== 'insure' && move !== 'decline'), final = moves.at(-1), mine = hands.length === 1 && natural(hands[0].cards);
    if (mine) this.naturals++;
    this.check('mine', mine);
    this.check('house', natural(dealer));
    // krupier ma za dużo wtedy, gdy w ogóle gra, czyli gdy gracz nie przebił
    if ((final?.move === 'stand' || final?.move === 'double') && final.house >= 0 && hands.some(({ result }) => result !== 'bust')) this.check('broken', total(cards(dealer)).sum > 21, final.house);
    for (const { grade, field, move } of notes) {
      if (field >= 0) this.owe(field, grade === 'good');
      if (move === 'decline') this.refused++;
    }
    const won = hands.filter(({ result }) => result === 'win');
    this.doubled += won.filter(({ doubled }) => doubled).length;
    return {
      natural: hands[0].result === 'blackjack',
      jack: hands[0].result === 'blackjack' && /J[♠♣]/.test(hands[0].cards),
      pair: hands.length > 1 && won.length === hands.length,
      five: won.some((hand) => cards(hand.cards).length >= GOALS.five),
      double: this.doubled >= GOALS.double,
      bare: this.refused >= GOALS.bare,
      miracle: moves.some(({ hand, move, win }) => move !== 'split' && win < GOALS.miracle && hands[hand]?.result === 'win'),
    };
  }

  roulette({ number, bets, again, near, color }) {
    this.check('zero', number === 0);
    if (color !== null) this.colored = color ? this.colored + 1 : 0;
    if (near) this.nearby++;
    const straight = Boolean(bets[`n${number}`]);
    return {
      number: straight, zero: straight && number === 0, again: straight && again, color: this.colored >= GOALS.color,
      spread: Object.keys(bets).length >= GOALS.spread, near: this.nearby >= GOALS.near,
    };
  }

  baccarat({ winner, player, bets }) {
    this.check('bank', winner === 'banker');
    if (winner === 'banker' && bets.banker) this.banked++;
    const list = cards(player), nine = list.length === 2 && list.reduce((sum, { rank }) => sum + (rank === 'A' ? 1 : Number(rank) % 10 || 0), 0) % 10 === 9;
    return { nine: nine && winner === 'player' && Boolean(bets.player), tie: winner === 'tie' && Boolean(bets.tie), banco: this.banked >= GOALS.banco };
  }

  holdem({ kind, net, qualifies }) {
    this.check('plays', qualifies);
    const won = net > 0;
    return { flush: won && kind === 5, full: won && kind === 6, monster: won && kind >= 7 };
  }

  bandit({ times, lines, prize }) {
    this.check('pulls', times > 0, odds().hit);
    this.robbed = times ? 0 : this.robbed + 1;
    return { robbery: times >= GOALS.robbery, rows: lines >= GOALS.rows, dry: this.robbed >= GOALS.dry, jackpot: prize > 0 };
  }

  fortune({ stop, trial, prize, boosted }) {
    this.check('trials', TRIALS.includes(WHEEL[stop]));
    if (trial) this[`${trial}s`]++;
    return { herald: boosted, trials: this.jousts > 0 && this.vaults > 0 && this.dragons > 0, dragon: trial === 'dragon' && prize >= GOALS.dragon };
  }

  craps({ rolls, point, made, bets, net }) {
    for (const [a, b] of rolls) this.check('sevens', a + b === 7);
    const [a, b] = rolls.at(-1), mine = made && Boolean(bets.pass);
    // punkty z rzędu przerywa tylko siódemka po punkcie, a nie to, co wypada w pierwszym rzucie
    if (point) this.points = mine ? this.points + 1 : 0;
    if (net > 0 && bets.dont && !bets.pass) this.shadowed++;
    return {
      point: mine, hardway: mine && a === b, snake: rolls.some(([one, two]) => one + two === 2), golden: rolls.length >= GOALS.golden,
      hattrick: this.points >= GOALS.hattrick, behind: this.shadowed >= GOALS.behind,
    };
  }

  oracle({ kind, kept, net, notes: [{ grade }] }) {
    this.foreseen = grade === 'good' ? this.foreseen + 1 : 0;
    return { quads: kind >= 7, phoenix: !kept && net > 0, seer: this.foreseen >= GOALS.seer };
  }

  /** Bez odznak. */
  flames() { return {}; }

  /* ---------- reszta teczki ---------- */

  /** Błąd zaznacza pole na ściądze, a dwa dobre ruchy w tej samej sytuacji zdejmują znak. */
  owe(field, good) {
    const debt = Math.min(DEBT, (this.owed[field] || 0) + (good ? -1 : 2));
    if (debt > 0) this.owed[field] = debt; else delete this.owed[field];
  }

  /** Pola, na których najczęściej coś nie wychodzi. */
  get weak() { return Object.entries(this.owed).sort((a, b) => b[1] - a[1]).map(([field]) => Number(field)); }

  /** Kotka pogłaskana. */
  pet() { this.pets++; this.save(); if (this.pets >= GOALS.cat) this.earn('cat'); }

  /** Kolejna wizyta w barze. */
  knock() { this.knocks++; this.save(); if (this.knocks >= GOALS.bar) this.earn('bar'); }

  /** Zdrapka zdrapana. */
  scratch() { this.scratched++; this.save(); if (this.scratched >= GOALS.scratch) this.earn('scratch'); }

  /** Ile razy dziś Bolec ratował już portfel. */
  get fallen() { return this.fallAt === gameDay() ? this.falls : 0; }

  /** Bolec dał zdrapkę ratunkową. Od tej chwili można się odbić od dna. */
  fall() {
    Object.assign(this, { falls: this.fallen + 1, fallAt: gameDay(), fell: true });
    this.save();
  }

  /** Dzisiejsza wizyta: zwraca numer pola na karcie, od zera. Przerwa niczego nie kasuje, a po pełnej karcie zaczyna się nowa. */
  sign() {
    const field = this.visits % GOALS.guest;
    this.visits++;
    this.visit = gameDay();
    this.save();
    if (field === GOALS.guest - 1) this.earn('guest');
    return field;
  }

  /** Teczka przejrzana, żadna odznaka nie jest już nowa. */
  see() { if (this.unseen.length) { this.unseen = []; this.save(); } }

  /** Jak daleko do odznaki: [ile jest, ile trzeba], a gdy nie ma czego liczyć, null. wealth: ile monet jest w portfelu, bar: co wiadomo w barze. */
  progress(id, wealth = 0, bar = {}) {
    if (id === 'tour') return [GAMES.filter((game) => this.games[game].hands).length, GAMES.length];
    if (id === 'trials') return [[this.jousts, this.vaults, this.dragons].filter(Boolean).length, 3];
    const have = {
      cat: this.pets, bar: this.knocks, scratch: this.scratched, bare: this.refused, streak: this.run, double: this.doubled, book: this.clean,
      color: this.colored, near: this.nearby, banco: this.banked, dry: this.robbed, guest: this.visits, regular: this.hands, thousand: this.hands, rich: wealth,
      hattrick: this.points, behind: this.shadowed, errand: bar.done, rumours: bar.told,
      comeback: this.fell ? wealth : undefined,
    }[id];
    return have === undefined ? null : [Math.min(have, GOALS[id]), GOALS[id]];
  }

  get accuracy() { return this.decisions ? this.right / this.decisions : 1; }

  get grade() { return rate(this, 30); }

  /** Czy kasyno oszukuje: [co, ile było, ile powinno być, typowa różnica]. */
  get fair() { return Object.entries(this.checks).map(([id, [was, due, spread]]) => [id, was, due, Math.sqrt(spread)]); }

  /** Czy któraś liczba odstaje bardziej, niż zwykle potrafi przypadek. */
  get odd() { return this.fair.some(([, was, due, spread]) => Math.abs(was - due) > ODD * spread + 0.5); }
}

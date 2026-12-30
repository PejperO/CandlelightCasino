/*
 * Wyrocznia: poker z jedną wymianą, bez przeciwnika. Pięć kart, zostają te, które gracz wybierze, a za resztę kula pokazuje nowe.
 * Płaci od pary waletów w górę, według najhojniejszej ze znanych tabel: bezbłędna gra oddaje 99,54%.
 */
import { cards as read, freshDeck, isCard, secure } from '../deck.js';
import { code, hand } from '../holdem/hands.js';

/** Ile stawek wraca za każdy układ. Numery układów są takie same jak w hold'emie, a 1 to para od waletów, która oddaje stawkę. */
export const PAYS = [0, 1, 2, 3, 4, 6, 9, 25, 50, 800];
/** Przewaga kasyna, gdy nikt się nie myli. */
export const EDGE = 0.0046;
/** Od takiej straty, liczonej w stawkach, Bolcowi brakuje słów. */
export const DISGRACE = 1.5;
export const HAND = 5;
/** Wszystkie pięć kart zostaje. */
export const ALL = (1 << HAND) - 1;

/** Ile jest różnych wysokości w masce. */
const COUNT = Uint8Array.from({ length: 8192 }, (_, n) => { let bits = 0; for (; n; n &= n - 1) bits++; return bits; });
/** Pięć kolejnych wysokości: 1, a od dziesiątki do asa: 2. As bywa też jedynką. */
const RUN = new Uint8Array(8192);
for (let low = 0; low < 9; low++) RUN[31 << low] = low === 8 ? 2 : 1;
RUN[15 | (1 << 12)] = 1;
const JACK = 1 << 9;

/** Numer układu z czterech masek, po jednej na kolor. Liczy się miliony razy przy jednej radzie. */
function kind(a, b, c, d) {
  const any = a | b | c | d, run = RUN[any];
  switch (COUNT[any]) {
    case 5: return any === a || any === b || any === c || any === d ? (run === 2 ? 9 : run ? 8 : 5) : run ? 4 : 0;
    case 4: return ((a & b) | (c & d) | ((a | b) & (c | d))) >= JACK ? 1 : 0;
    case 3: return (a & b & (c | d)) | (c & d & (a | b)) ? 3 : 2;
    default: return a & b & c & d ? 7 : 6;
  }
}

/** Układ z pięciu kart: { kind, name, cards }. Para niższa niż walety to jeszcze nic. */
export function read5(five) {
  const it = hand(five), low = it.kind === 1 && !'JQKA'.includes(it.cards[0].rank);
  return low ? { ...it, kind: 0, low: true } : it;
}

/**
 * Wszystkie 32 sposoby zatrzymania kart, każdy policzony co do jednej karty z 47, których nie widać.
 * Wydaje listę po masce: { ev: ile stawek wraca średnio, win: szansa, że wróci cokolwiek }. To dwa i pół miliona układów, więc przerywa
 * po każdym kawałku, żeby dało się je przeliczyć po trochu, gdy karty jeszcze lecą.
 */
export function* ponder(five) {
  const own = five.map(code), rest = Array.from({ length: 52 }, (_, n) => n).filter((n) => !own.includes(n)), size = rest.length;
  const suits = rest.map((n) => Math.floor(n / 13)), bits = rest.map((n) => 1 << (n % 13));
  let sum = 0, hits = 0;
  const fill = (left, from, a, b, c, d) => {
    if (!left) { const pay = PAYS[kind(a, b, c, d)]; if (pay) { sum += pay; hits++; } return; }
    for (let i = from; i <= size - left; i++) {
      const bit = bits[i], suit = suits[i];
      if (suit === 0) fill(left - 1, i + 1, a | bit, b, c, d);
      else if (suit === 1) fill(left - 1, i + 1, a, b | bit, c, d);
      else if (suit === 2) fill(left - 1, i + 1, a, b, c | bit, d);
      else fill(left - 1, i + 1, a, b, c, d | bit);
    }
  };
  const list = [];
  for (let mask = 0; mask <= ALL; mask++) {
    const have = [0, 0, 0, 0], kept = own.filter((_, i) => mask >> i & 1);
    for (const n of kept) have[Math.floor(n / 13)] |= 1 << (n % 13);
    sum = hits = 0;
    const left = HAND - kept.length;
    if (left < 3) fill(left, 0, ...have);
    else for (let i = 0; i <= size - left; i++) {
      const next = [...have];
      next[suits[i]] |= bits[i];
      fill(left - 1, i + 1, ...next);
      yield;
    }
    let ways = 1;
    for (let i = 0; i < left; i++) ways = (ways * (size - i)) / (i + 1);
    list.push({ ev: sum / ways, win: hits / ways });
    yield;
  }
  return list;
}

/** To samo od razu, w jednym kawałku. */
export function weigh(five) { const work = ponder(five); let step = work.next(); while (!step.done) step = work.next(); return step.value; }

/** Maska z najlepszą średnią. Przy remisie zostaje więcej kart. */
export function wisest(list) {
  let best = ALL;
  for (let mask = ALL; mask >= 0; mask--) if (list[mask].ev > list[best].ev + 1e-9) best = mask;
  return best;
}

export const deck = (random = secure) => freshDeck(random, 1);
/** Rozdanie do testów: podane karty idą pierwsze, a reszta talii jest potasowana. */
export function staged(text) {
  const first = read(text);
  return [...first, ...deck().filter((card) => !first.some(({ rank, suit }) => rank === card.rank && suit === card.suit))];
}

export class Round {
  /** deck: talia, z której idzie pierwsze pięć kart, a następne pięć czeka na wymianę. */
  constructor({ bet, deck: pile }) {
    Object.assign(this, { bet, dealt: pile.slice(0, HAND), spare: pile.slice(HAND, HAND * 2), kept: 0, phase: 'deal' });
    this.five = [...this.dealt];
  }

  /** Przerwane rozdanie z zapisu albo null, gdy coś się w nim nie zgadza. */
  static from(saved) {
    const all = [saved?.dealt, saved?.spare].flat();
    if (!saved || all.length !== HAND * 2 || !all.every(isCard) || new Set(all.map(code)).size !== HAND * 2) return null;
    if (!Number.isSafeInteger(saved.bet) || saved.bet <= 0 || saved.phase !== 'choose') return null;
    const round = new Round({ bet: saved.bet, deck: all.map(({ rank, suit }) => ({ rank, suit })) });
    return Object.assign(round, { phase: 'choose', kept: Number.isInteger(saved.kept) ? saved.kept & ALL : 0 });
  }

  toJSON() { const { bet, dealt, spare, kept, phase } = this; return { bet, dealt, spare, kept, phase }; }

  get stake() { return this.bet; }

  start() {
    this.phase = 'choose';
    return this.dealt.map((card) => ({ type: 'card', card }));
  }

  /** Zatrzymuje kartę albo ją puszcza. */
  keep(i) { if (this.phase === 'choose') this.kept ^= 1 << i; return this.kept; }

  /** Puszczone karty płoną, a na ich miejscach zjawiają się nowe. */
  draw() {
    if (this.phase !== 'choose') throw new Error('Nie ma czego wymieniać');
    const spare = [...this.spare], gone = this.dealt.map((_, i) => i).filter((i) => !(this.kept >> i & 1));
    for (const i of gone) this.five[i] = spare.shift();
    this.phase = 'done';
    this.best = read5(this.five);
    return [...(gone.length ? [{ type: 'burn', gone }] : []), ...gone.map((i) => ({ type: 'fresh', i, card: this.five[i] })), { type: 'settle' }];
  }

  get pays() { return PAYS[this.best.kind]; }
  get pay() { return this.pays * this.bet; }
  get net() { return this.pay - this.bet; }
  get result() { const { net } = this; return net > 0 ? 'win' : net ? 'lose' : 'push'; }
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECKS, cards, freshDeck, stackedDeck, total, worth } from '../js/game/deck.js';
import { insuranceOdds, odds } from '../js/game/blackjack/odds.js';
import { Round } from '../js/game/blackjack/round.js';
import { EDGE } from '../js/game/blackjack/seat.js';
import { BLUNDER, CLOSE, advise, chart, judge } from '../js/game/blackjack/strategy.js';

const ALL = { hit: true, stand: true, double: true, split: true };
const hand = (text) => cards(text);
const up = (text) => cards(text)[0];
const near = (a, b, eps, note) => assert.ok(Math.abs(a - b) < eps, `${note}: ${a} zamiast ${b}`);

/** Powtarzalna losowość, żeby test nie zależał od szczęścia. */
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/*
 * Ta sama odpowiedź policzona naiwnie: najpierw ustalamy zakrytą kartę krupiera, potem rozdajemy z reszty talii.
 * Gracz nie zna zakrytej karty, więc decyzje bierze z odds(), a prawdopodobieństwa liczą się tu całkiem inną drogą.
 */
function naive(player, dealer, move) {
  const pack = Array(11).fill(4 * DECKS);
  pack[0] = 0; pack[10] = 16 * DECKS;
  for (const card of [...player, dealer]) pack[worth(card)]--;
  const size = () => pack.reduce((a, b) => a + b, 0), sample = (c) => ({ rank: c === 1 ? 'A' : String(c), suit: 'spade' });
  const barred = worth(dealer) === 1 ? 10 : worth(dealer) === 10 ? 1 : 0, result = { win: 0, push: 0, lose: 0 };
  const settle = (mine, his, p) => {
    if (his.sum < 17) {
      const n = size();
      for (let c = 1; c <= 10; c++) if (pack[c]) { const q = pack[c] / n; pack[c]--; settle(mine, his.add(c), p * q); pack[c]++; }
    } else if (his.sum > 21 || mine > his.sum) result.win += p;
    else if (mine === his.sum) result.push += p;
    else result.lose += p;
  };
  const pile = (list) => { const { sum } = total(list); return { sum, add: (c) => pile([...list, sample(c)]) }; };
  const go = (mine, act, hole, p) => {
    if (act === 'stand') return settle(total(mine).sum, pile([dealer, sample(hole)]), p);
    const n = size();
    for (let c = 1; c <= 10; c++) {
      if (!pack[c]) continue;
      const q = pack[c] / n, next = [...mine, sample(c)], { sum } = total(next);
      pack[c]--;
      if (sum > 21) result.lose += p * q;
      else if (act === 'double' || sum === 21) go(next, 'stand', hole, p * q);
      else {
        const { hit, stand } = plan(next, dealer);
        go(next, stand >= hit ? 'stand' : 'hit', hole, p * q);
      }
      pack[c]++;
    }
  };
  const holes = size() - (barred ? pack[barred] : 0);
  for (let h = 1; h <= 10; h++) {
    if (!pack[h] || h === barred) continue;
    const p = pack[h] / holes;
    pack[h]--;
    go(player, move, h, p);
    pack[h]++;
  }
  return result;
}
const plans = new Map();
function plan(mine, dealer) {
  const key = mine.map(worth).sort().join() + '|' + worth(dealer);
  if (!plans.has(key)) {
    const { moves } = odds({ cards: mine, dealer, double: false });
    plans.set(key, { hit: moves.hit.ev, stand: moves.stand.ev });
  }
  return plans.get(key);
}

test('szanse zgadzają się z naiwnym przeliczeniem wszystkich kart', () => {
  for (const [mine, his] of [['10♠ 6♥', '10♦'], ['10♠ 6♥', 'A♦'], ['9♠ 7♥', '7♦'], ['A♠ 7♥', '9♦'], ['10♠ 2♥', '4♦'], ['6♠ 5♥', '10♦'], ['A♠ 6♥', 'A♦'], ['10♠ K♥', '6♦']]) {
    const { moves } = odds({ cards: hand(mine), dealer: up(his) });
    for (const move of ['stand', 'double', 'hit']) {
      const check = naive(hand(mine), up(his), move);
      for (const part of ['win', 'push', 'lose']) near(moves[move][part], check[part], 1e-9, `${mine} na ${his}, ${move}, ${part}`);
    }
  }
});

test('prawdopodobieństwa sumują się do 1 w każdym rozdaniu', () => {
  for (let i = 0; i < 400; i++) {
    const deck = freshDeck(), mine = [deck.pop(), deck.pop()], his = deck.pop();
    const { moves, bust, dealerBust } = odds({ cards: mine, dealer: his, split: worth(mine[0]) === worth(mine[1]) });
    for (const [name, { win, push, lose, ev }] of Object.entries(moves)) {
      near(win + push + lose, 1, 1e-9, name);
      assert.ok(win >= 0 && push >= 0 && lose >= 0 && ev >= -8 && ev <= 8);
    }
    assert.ok(bust >= 0 && bust <= 1 && dealerBust > 0 && dealerBust < 0.5);
  }
});

test('znane liczby', () => {
  // zakryta karta zmienia szanse także na karty gracza: krupier z dziesiątką nie ma asa pod spodem
  const { moves, bust, dealerBust } = odds({ cards: hand('10♠ 6♥'), dealer: up('10♦') });
  near(moves.hit.ev, -0.5347, 0.0001, 'hit na 16');
  near(moves.stand.ev, -0.541, 0.0001, 'stand na 16');
  assert.ok(bust > 0.6 && bust < 0.62);
  near(dealerBust, 0.2295, 0.0001, 'bust krupiera z dziesiątką');
  near(odds({ cards: hand('5♠ 6♥'), dealer: up('6♦') }).moves.double.ev, 0.6827, 0.0001, 'double na 11');
  assert.equal(odds({ cards: hand('5♠ 6♥'), dealer: up('6♦') }).bust, 0);
  near(insuranceOdds(hand('9♠ 8♥')).win, 96 / 309, 1e-12, 'ubezpieczenie');
  assert.ok(insuranceOdds(hand('9♠ 8♥')).ev < 0, 'ubezpieczenie zawsze jest na minus');
});

test('split: przeliczenie zgadza się z symulacją obu rąk', () => {
  const random = seeded(5), pick = (n) => Math.floor(random() * n), cache = new Map();
  for (const [text, his] of [['8♠ 8♥', '10♦'], ['A♠ A♥', '6♦'], ['9♠ 9♥', '9♦']]) {
    const { moves } = odds({ cards: hand(text), dealer: up(his), split: true });
    const [a, b] = text.split(' ');
    let sum = 0, squares = 0, runs = 0;
    while (runs < 26000) {
      const round = new Round({ bet: 1, deck: stackedDeck(`${a} ${his} ${b}`, pick) });
      round.start();
      if (round.phase === 'insurance') round.insure(false);
      if (round.phase !== 'play') continue;
      runs++;
      round.act('split');
      while (round.phase === 'play') {
        const can = round.options(), key = `${round.hand.cards.map(worth).sort()}|${his}|${round.hands.length}|${can.double}|${can.split}`;
        // decyzje tylko z własnej ręki i pary, tak jak zakłada rachunek
        if (!cache.has(key)) {
          const { moves: m } = odds({ cards: round.hand.cards, dealer: up(his), others: [hand(b)[0]], double: can.double, split: can.split, splits: 4 - round.hands.length });
          cache.set(key, Object.keys(m).reduce((x, y) => (m[y].ev > m[x].ev ? y : x)));
        }
        round.act(cache.get(key));
      }
      sum += round.net;
      squares += round.net ** 2;
    }
    const mean = sum / runs, error = Math.sqrt(squares / runs - mean ** 2) / Math.sqrt(runs);
    near(mean, moves.split.ev, 4 * error, `${text} na ${his}`);
  }
});

test('tabela strategii zgadza się z dokładnym rachunkiem dla każdej pary kart i dla rąk trzykartowych', () => {
  const card = (v, suit) => ({ rank: v === 1 ? 'A' : String(v), suit }), odd = [];
  const left = (v, ...gone) => (v === 10 ? 16 : 4) * DECKS - gone.filter((other) => other === v).length, all = 52 * DECKS;
  let result = 0;
  for (let a = 1; a <= 10; a++) {
    for (let b = a; b <= 10; b++) {
      for (let u = 1; u <= 10; u++) {
        const mine = [card(a, 'spade'), card(b, 'heart')], his = card(u, 'club'), can = { ...ALL, split: a === b };
        // szansa na taki początek i na to, że krupier od razu ma blackjacka
        const hole = { 1: 10, 10: 1 }[u], beaten = hole ? left(hole, a, b) / (all - 3) : 0;
        const share = ((a === b ? 1 : 2) * left(a) * left(b, a) * left(u, a, b)) / (all * (all - 1) * (all - 2));
        if (a === 1 && b === 10) { result += share * 1.5 * (1 - beaten); continue; }
        const { moves } = odds({ cards: mine, dealer: his, split: a === b });
        const top = Object.keys(moves).reduce((x, y) => (moves[y].ev > moves[x].ev ? y : x)), book = chart(mine, his, can);
        const gap = moves[top].ev - moves[book].ev;
        result += share * (moves[book].ev * (1 - beaten) - beaten);
        assert.ok(gap < 0.001, `${a},${b} na ${u}: tabela ${book}, rachunek ${top}, różnica ${gap}`);
        if (gap > 1e-9) odd.push(`${a},${b}/${u}`);
        for (let c = b; c <= 10 && a + b + c <= 20; c++) {
          const three = [...mine, card(c, 'diamond')], { hit, stand } = odds({ cards: three, dealer: his, double: false }).moves, move = chart(three, his, { double: false });
          assert.ok(Math.abs(hit.ev - stand.ev) < CLOSE || move === (hit.ev > stand.ev ? 'hit' : 'stand') || total(three).sum === 21, `${a},${b},${c} na ${u}: ${move}`);
        }
      }
    }
  }
  assert.deepEqual(odd, ['2,10/4'], 'jedyny wyjątek, i to o włos: 10+2 na czwórkę');
  near(result, EDGE, 0.0001, 'średni wynik gry z tabeli, policzony ze wszystkich rozdań');
});

test('klasyczne decyzje z tabeli', () => {
  const says = (text, his, can = {}) => chart(hand(text), up(his), { ...ALL, split: false, ...can });
  assert.equal(says('10♠ 6♥', '10♦'), 'hit');
  assert.equal(says('10♠ 6♥', '6♦'), 'stand');
  assert.equal(says('10♠ 2♥', '3♦'), 'hit');
  assert.equal(says('6♠ 5♥', '10♦'), 'double');
  assert.equal(says('6♠ 5♥', '10♦', { double: false }), 'hit');
  assert.equal(says('6♠ 5♥', 'A♦'), 'hit');
  assert.equal(says('A♠ 7♥', '5♦'), 'double');
  assert.equal(says('A♠ 7♥', '5♦', { double: false }), 'stand');
  assert.equal(says('A♠ 7♥', '9♦'), 'hit');
  assert.equal(says('A♠ 7♥', '8♦'), 'stand');
  assert.equal(says('A♠ 7♥', 'A♦'), 'hit');
  assert.equal(says('5♠ 3♥', '6♦'), 'hit');
  assert.equal(says('8♠ 8♥', '10♦', { split: true }), 'split');
  assert.equal(says('10♠ K♥', '6♦', { split: true }), 'stand');
  assert.equal(says('5♠ 5♥', '6♦', { split: true }), 'double');
  assert.equal(says('9♠ 9♥', '7♦', { split: true }), 'stand');
  assert.equal(says('A♠ A♥', '10♦', { split: true }), 'split');
  assert.equal(says('A♠ A♥', '10♦'), 'hit', 'asy bez możliwości rozdzielenia');
  assert.equal(says('2♠ 2♥', '10♦', { split: true }), 'hit');
  assert.equal(says('7♠ 4♥ 5♣', '6♦', { double: false }), 'stand');
});

test('rada i ocena ruchu', () => {
  const eleven = advise({ cards: hand('6♠ 5♥'), dealer: up('6♦'), can: { ...ALL, split: false } });
  assert.equal(eleven.best, 'double');
  assert.equal(judge(eleven, 'double').grade, 'good');
  assert.equal(judge(eleven, 'stand').grade, 'blunder');
  assert.ok(judge(eleven, 'hit').loss > BLUNDER);
  const even = advise({ cards: hand('10♠ 2♥'), dealer: up('4♦'), can: { ...ALL, split: false } });
  assert.equal(even.best, 'stand', 'przy prawie równych szansach radzimy to, co mówi tabela');
  assert.equal(judge(even, 'hit').grade, 'good', 'a drugi z prawie równych ruchów to nie błąd');
  const tens = advise({ cards: hand('10♠ K♥'), dealer: up('6♦'), can: ALL });
  assert.equal(tens.best, 'stand');
  assert.equal(judge(tens, 'split').grade, 'blunder');
  const stiff = advise({ cards: hand('10♠ 5♥'), dealer: up('10♦'), can: { ...ALL, split: false } });
  assert.equal(judge(stiff, 'stand').grade, 'slip');
  const coin = advise({ cards: hand('10♠ 6♥'), dealer: up('10♦'), can: { ...ALL, split: false } });
  assert.equal(coin.best, 'hit');
  assert.equal(judge(coin, 'stand').grade, 'good', '16 na dziesiątkę to prawie rzut monetą');
});

test('rozdania grane z tabeli wychodzą tak, jak mówi rachunek', () => {
  const random = seeded(11), pick = (n) => Math.floor(random() * n), runs = 60000;
  let net = 0, squares = 0;
  for (let i = 0; i < runs; i++) {
    const round = new Round({ bet: 1, deck: freshDeck(pick) });
    round.start();
    if (round.phase === 'insurance') round.insure(false);
    while (round.phase === 'play') round.act(chart(round.hand.cards, round.up, round.options()));
    net += round.net;
    squares += round.net ** 2;
  }
  const mean = net / runs, error = Math.sqrt(squares / runs) / Math.sqrt(runs);
  near(mean, EDGE, 4 * error, 'średni wynik na stawkę');
});

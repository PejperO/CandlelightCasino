/*
 * Głowa Bolca przy blackjacku: z sytuacji przy stole wybiera temat i minę. Teksty są w i18n, a rysuje go actors/joker.js.
 * hint: rada przed ruchem, reaction: mina zaraz po ruchu, verdict: komentarz po ręce, gdy podpowiedzi są włączone,
 * cameo: wejście bez podpowiedzi, tylko gdy stało się coś wyjątkowego.
 */
import { total, worth } from '../deck.js';
import { insuranceOdds } from './odds.js';
import { CLOSE, DISGRACE } from './strategy.js';
import { chat, oneOf, percent } from '../talk.js';

export const LABEL = { hit: 'HIT', stand: 'STAND', double: 'DOUBLE', split: 'SPLIT' };

/** Rada: { topic, mood, params }. */
export function hint(round, advice) {
  const { cards } = round.hand, { sum, soft } = total(cards), up = worth(round.up), weak = up >= 2 && up <= 6;
  const { best, moves } = advice, can = (move) => move in moves, shown = (move) => percent(moves[move].win);
  const pair = cards.length === 2 && worth(cards[0]) === worth(cards[1]) ? worth(cards[0]) : 0;
  const others = Object.keys(moves).filter((move) => move !== best), even = others.some((move) => Math.abs(moves[best].ev - moves[move].ev) < CLOSE);
  // ruch, który na przycisku ma wyższy procent niż ten z koronką: Bolec tłumaczy wtedy, skąd ta różnica
  const rival = others.filter((move) => shown(move) > shown(best)).sort((a, b) => moves[b].win - moves[a].win)[0];
  const twice = (move) => move === 'double' || move === 'split';
  const params = {
    sum, up: round.up.rank, best: LABEL[best], rival: LABEL[rival], win: shown(best), bust: percent(advice.bust), house: percent(advice.dealerBust),
  };
  const topic = () => {
    if (rival && twice(best)) return 'why.paid';
    if (best === 'split') return pair === 1 ? 'split.aces' : pair === 8 ? 'split.eights' : 'split.other';
    if (best === 'double') return pair === 5 ? 'double.fives' : soft ? 'double.soft' : 'double.hard';
    if (pair === 10 && can('split')) return 'stand.tens';
    if (even && rival) return 'close';
    if (rival) return twice(rival) ? 'why.risk' : 'why.push';
    if (moves[best].win < 0.24) return 'doomed';
    if (even) return 'close';
    if (best === 'hit') {
      if (soft) return sum === 18 ? 'hit.soft18' : 'hit.soft';
      if (pair === 5) return 'hit.fives';
      return sum <= 11 ? 'hit.free' : sum === 12 && weak ? 'hit.twelve' : 'hit.stiff';
    }
    if (soft) return 'stand.soft';
    return sum >= 19 && moves.stand.win >= 0.5 ? 'stand.strong' : sum >= 17 ? 'stand.pat' : 'stand.weak';
  };
  const name = topic(), mood = best === 'double' || best === 'split' ? 'happy' : name === 'doomed' || name === 'hit.stiff' ? 'sad' : name === 'close' ? 'wink' : 'smug';
  return { topic: name, mood, params };
}

/** Natychmiastowa mina po ruchu wbrew radzie. */
export function reaction(grade) {
  if (grade === 'blunder') return { topic: 'oops', mood: 'shock' };
  return grade === 'slip' ? { topic: 'hmm', mood: 'smug' } : null;
}

export const insuranceQuip = (cards) => ({ topic: 'insurance.ask', mood: 'wink', params: { ins: percent(insuranceOdds(cards).win) } });

/** Najgorszy zagrany ruch: jego lepsza wersja trafia do komentarza. */
const sin = (notes) => notes.filter((note) => note.grade !== 'good' && note.move !== 'insure').sort((a, b) => b.loss - a.loss)[0];

/** Wygrana, o której się opowiada: trzy siódemki albo cały wachlarz kart. */
function feat({ hands, net }) {
  const [{ cards }] = hands;
  if (net <= 0 || hands.length > 1) return null;
  return cards.length === 3 && cards.every(({ rank }) => rank === '7') ? 'feat.sevens' : cards.length >= 5 ? 'feat.five' : null;
}

/** Komentarz po ręce, gdy podpowiedzi są włączone. */
export function verdict(seat, random = Math.random) {
  const { round, notes, session, worst } = seat, { net, hands } = round, bad = sin(notes), often = () => random() < 0.6;
  const mine = total(hands[0].cards).sum, his = total(round.dealer).sum;
  const params = { net: Math.abs(net), streak: Math.abs(session.streak), best: bad ? LABEL[bad.best] : '', mine, his, cards: hands[0].cards.length, n: session.count };
  const say = (topic, mood) => ({ topic, mood, params });
  if (round.natural) return round.dealerNatural ? say('natural.push', 'sad') : say('natural.win', 'shock');
  if (round.dealerNatural) return round.insurance ? say('insurance.saved', 'wink') : say('natural.house', 'sad');
  if (net < 0 && bad?.loss >= DISGRACE) return say('finger.move', 'rude');
  if (worst === 'blunder' && bad) return net > 0 ? say('blunder.win', 'smug') : net < 0 ? say('blunder.lose', 'angry') : say('push.bad', 'smug');
  if (worst === 'slip' && bad && net !== 0) return net > 0 ? say('slip.win', 'wink') : say('slip.lose', 'smug');
  if (chat(session)) return say(chat(session), 'wink');
  if (net === 0) return hands.length > 1 ? say('splitted.mixed', 'idle') : say(mine >= 20 && often() ? 'push.high' : 'push.good', 'idle');
  if (net > 0) {
    if (feat(round)) return say(feat(round), 'shock');
    if (net >= 400) return say('big', 'shock');
    if (session.streak >= 3 && often()) return say('streak.win', 'happy');
    if (hands.length > 1) return say(hands.every((hand) => hand.result === 'win') ? 'splitted.win' : 'splitted.mixed', 'happy');
    if (hands[0].doubled) return say('doubled.win', 'happy');
    if (his > 21 && random() < 0.7) return say(mine <= 16 && often() ? 'good.patience' : 'good.houseBust', 'happy');
    if (mine === 21 && often()) return say('feat.made', 'happy');
    if (mine - his === 1 && often()) return say('near.win', 'happy');
    return say('good.win', oneOf(['happy', 'wink', 'happy'], random));
  }
  if (session.streak <= -4 && often()) return say('streak.lose', 'sad');
  if (hands.length > 1) return say(hands.some((hand) => hand.result === 'win') ? 'splitted.mixed' : 'splitted.lose', 'sad');
  if (hands[0].doubled) return say('doubled.lose', 'sad');
  if (hands[0].result === 'bust' && random() < 0.7) return say('good.bust', 'sad');
  if (mine === 20) return say('near.twenty', 'sad');
  if (his - mine === 1 && often()) return say('near.lose', 'sad');
  return say('good.lose', oneOf(['sad', 'idle'], random));
}

/** Wejście bez podpowiedzi: null, gdy ręka była zwyczajna. */
export function cameo(seat, random = Math.random) {
  const { round, notes, session, worst } = seat, { net } = round, bad = sin(notes), streak = Math.abs(session.streak);
  // najmniejsza szansa, z jaką zagrana ręka jednak weszła
  const odds = notes.filter((note) => note.move in LABEL).map((note) => note.win), chance = odds.length ? Math.min(...odds) : 1;
  const mine = total(round.hands[0].cards).sum, his = total(round.dealer).sum;
  const params = { net: Math.abs(net), streak, best: bad ? LABEL[bad.best] : '', win: percent(chance), mine, his, cards: round.hands[0].cards.length, n: session.count };
  const say = (topic, mood) => ({ topic, mood, params });
  if (net < 0 && bad?.loss >= DISGRACE) return say('finger.move', 'rude');
  if (worst === 'blunder' && bad && net !== 0) return net > 0 ? say('wild.win', 'smug') : say('wild.lose', 'angry');
  if (net > 0 && chance < 0.27) return say('wild.longshot', 'shock');
  if (net >= seat.max) return say('wild.big', 'shock');
  if (round.natural && net > 0 && random() < 0.35) return say('wild.natural', 'happy');
  if (net > 0 && streak >= 5 && streak % 3 === 2) return say('wild.streak', 'shock');
  if (net < 0 && streak >= 6 && streak % 3 === 0) return say('wild.slump', 'sad');
  if (feat(round)) return say(feat(round), 'shock');
  if (net < 0 && round.hands.length === 1 && mine === 20 && !round.dealerNatural && random() < 0.5) return say('near.twenty', 'sad');
  return chat(session) ? say(chat(session), 'wink') : null;
}

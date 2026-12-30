/* Bolec przy hold'emie: jedna decyzja, za to z milionem możliwych rozdań w głowie. */
import { RANKS } from '../deck.js';
import { chat, money, oneOf, percent } from '../talk.js';
import { hand } from './hands.js';
import { DISGRACE } from './odds.js';

const height = ({ rank }) => (rank === 'A' ? 13 : RANKS.indexOf(rank));

/** Co gracz ma po flopie: gotowy układ, układ ze stołu, drogę do koloru albo strita czy tylko wysoką kartę. */
export function reading(mine, board) {
  const now = hand([...mine, ...board]), table = hand(board), all = [...mine, ...board];
  if (now.kind >= 2 && now.kind > table.kind) return 'strong';
  if (now.kind > table.kind) return 'pair';
  if (mine.some(({ suit }) => all.filter((card) => card.suit === suit).length > 3)) return 'flush';
  const ranks = new Set(all.map(height));
  if (ranks.has(13)) ranks.add(0);
  for (let low = 0; low <= 9; low++) if ([0, 1, 2, 3, 4].filter((i) => ranks.has(low + i)).length > 3) return 'straight';
  return Math.max(...mine.map(height)) >= 10 ? 'high' : 'nothing';
}

export function hint(round, advice) {
  const has = reading(round.mine, round.board), params = { win: percent(advice.win), idle: percent(advice.idle) };
  if (advice.close) return { topic: 'holdem.hint.close', mood: 'wink', params };
  if (advice.best === 'fold') return { topic: 'holdem.hint.fold', mood: 'sad', params };
  return { topic: `holdem.hint.${has}`, mood: { strong: 'happy', pair: 'smug', flush: 'wink', straight: 'wink', high: 'smug', nothing: 'idle' }[has], params };
}

const say = (seat, topic, mood) => ({ topic, mood, params: { net: money(Math.abs(seat.round.net)), streak: Math.abs(seat.session.streak), n: seat.session.count, times: seat.round.pays } });

export function verdict(seat, random = Math.random) {
  const { round, session, worst, notes } = seat, { result, net } = round, own = result === 'fold' ? 0 : round.best.kind;
  if (net < 0 && notes[0].loss >= DISGRACE) return say(seat, 'finger.move', 'rude');
  if (worst !== 'good') return say(seat, result === 'fold' ? 'holdem.wrong.fold' : net > 0 ? 'holdem.wrong.lucky' : 'holdem.wrong.call', worst === 'blunder' ? 'angry' : 'smug');
  if (chat(session)) return say(seat, chat(session), 'wink');
  if (result === 'fold') return say(seat, 'holdem.fold', 'idle');
  if (net > 0 && own >= 5) return say(seat, 'holdem.monster', 'shock');
  if (result === 'idle') return say(seat, 'holdem.idle', 'smug');
  if (result === 'push') return say(seat, 'holdem.push', 'idle');
  if (net > 0) return net >= 600 ? say(seat, 'big', 'shock') : session.streak >= 3 && random() < 0.5 ? say(seat, 'streak.win', 'happy') : say(seat, 'holdem.win', oneOf(['happy', 'wink'], random));
  return session.streak <= -4 && random() < 0.5 ? say(seat, 'streak.lose', 'sad') : say(seat, own >= 3 ? 'holdem.cooler' : 'holdem.lose', 'sad');
}

/** Bez podpowiedzi: tylko to, o czym warto opowiadać. */
export function cameo(seat) {
  const { round, session, notes } = seat, { result, net } = round, own = result === 'fold' ? 0 : round.best.kind;
  if (net < 0 && notes[0].loss >= DISGRACE) return say(seat, 'finger.move', 'rude');
  if (net > 0 && own >= 5) return say(seat, 'holdem.monster', 'shock');
  if (net < 0 && own >= 4) return say(seat, 'holdem.cooler', 'sad');
  if (net >= 1500) return say(seat, 'wild.big', 'shock');
  if (net > 0 && session.streak >= 5 && session.streak % 3 === 2) return say(seat, 'wild.streak', 'shock');
  if (net < 0 && session.streak <= -6 && session.streak % 3 === 0) return say(seat, 'wild.slump', 'sad');
  return chat(session) ? say(seat, chat(session), 'wink') : null;
}

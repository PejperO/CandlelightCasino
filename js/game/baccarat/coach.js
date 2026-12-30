/* Bolec przy bakaracie: tłumaczy, skąd trzecia karta, i odradza remis. Resztę robią zasady. */
import { chat, money, oneOf } from '../talk.js';
import { points } from './round.js';

/** Co powiedzieć o żetonach, które leżą na stole. */
export function tip(bets) {
  if (bets.tie) return { topic: 'baccarat.tip.tie', mood: 'shock' };
  if (bets.player && bets.banker) return { topic: 'baccarat.tip.both', mood: 'smug' };
  return bets.banker ? { topic: 'baccarat.tip.banker', mood: 'happy' } : { topic: 'baccarat.tip.player', mood: 'wink' };
}

/** Dlaczego ta strona dobiera albo stoi. after: karty, które już leżą, third: trzecia karta gracza. */
export function why(side, { player, banker }) {
  const mine = points(player.slice(0, 2)), his = points(banker.slice(0, 2));
  return { topic: `baccarat.third.${side}`, mood: 'idle', params: { sum: side === 'player' ? mine : his, third: player[2]?.rank ?? '' } };
}

const params = ({ session, last }) => ({ net: money(Math.abs(last.net)), streak: Math.abs(session.streak), n: session.count, a: points(last.player), b: points(last.banker), fee: last.fee });

export function verdict(seat, random = Math.random) {
  const { session, last: { bets, winner, net, natural, fee } } = seat, say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (winner === 'tie') return bets.tie ? say('baccarat.tie.hit', 'shock') : say('baccarat.tie.back', 'idle');
  if (chat(session)) return say(chat(session), 'wink');
  if (net > 0) {
    if (net >= 400) return say('big', 'shock');
    if (session.streak >= 3 && random() < 0.5) return say('streak.win', 'happy');
    if (natural && random() < 0.5) return say('baccarat.natural', 'happy');
    return winner === 'banker' && fee > 0 && random() < 0.5 ? say('baccarat.fee', 'smug') : say('baccarat.win', oneOf(['happy', 'wink'], random));
  }
  if (bets.tie && net < 0) return say('baccarat.tie.lost', 'smug');
  if (session.streak <= -4 && random() < 0.5) return say(random() < 0.5 ? 'streak.lose' : 'baccarat.road', 'sad');
  return say('baccarat.lose', oneOf(['sad', 'idle'], random));
}

/** Bez podpowiedzi: tylko to, o czym warto opowiadać. */
export function cameo(seat) {
  const { session, last: { bets, winner, net } } = seat, say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (winner === 'tie' && bets.tie) return say('baccarat.tie.hit', 'shock');
  if (net >= 1000) return say('wild.big', 'shock');
  if (net > 0 && session.streak >= 5 && session.streak % 3 === 2) return say('wild.streak', 'shock');
  if (net < 0 && session.streak <= -6 && session.streak % 3 === 0) return say('wild.slump', 'sad');
  return chat(session) ? say(chat(session), 'wink') : null;
}

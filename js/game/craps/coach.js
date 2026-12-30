/* Bolec przy kościach. Są tu zakłady prawie za darmo i zakłady dla frajerów, więc jest o czym mówić przed każdym rzutem. */
import { chat, money, oneOf, percent } from '../talk.js';
import { EDGE, ODDS, TOP, chance } from './dice.js';

/** Co powiedzieć o tym, co leży na stole. */
export function tip({ bets, point }) {
  const say = (topic, mood, params = {}) => ({ topic: `craps.tip.${topic}`, mood, params: { point, ...params } });
  if (bets.pass && bets.dont) return say('both', 'shock');
  if (!point) {
    if (bets.pass) return say('pass', 'happy', { cost: Math.max(1, Math.round(bets.pass * EDGE.pass)) });
    return bets.dont ? say('dont', 'smug') : say('line', 'wink');
  }
  if (bets.n4 || bets.n10) return say('dear', 'angry');
  if (bets.dont) return say('wait', 'smug', { percent: percent(1 - chance(point)) });
  if (!bets.odds) return say('odds', 'wink', { a: ODDS[point][0], b: ODDS[point][1] });
  return bets.odds >= bets.pass * TOP ? say('full', 'happy', { percent: percent(chance(point)) }) : say('point', 'wink', { percent: percent(chance(point)) });
}

const params = ({ session, last }) => ({ net: money(Math.abs(last.net)), number: last.sum, point: last.point ?? '', n: last.count, streak: Math.abs(session.streak) });
const event = ({ last: { over, net, sum, point, won, bets, count, roll: [a, b] } }) => {
  if (!over) return null;
  if (a === 1 && b === 1) return ['snake', 'shock'];
  if (point && sum === point && bets.pass && net > 0) return a === b ? ['hard', 'shock'] : ['made', 'happy'];
  if (point && sum === 7 && bets.pass && net < 0) return count >= 8 ? ['long', 'sad'] : ['seven', 'sad'];
  if (!point && won.includes('pass') && net > 0) return ['natural', 'happy'];
  if (!point && bets.pass && net < 0) return ['craps', 'sad'];
  return won.includes('dont') && net > 0 ? ['against', 'smug'] : null;
};

/** Po rzucie, który nie kończy rundy: punkt dopiero wypadł albo coś na boku zapłaciło. */
export function between({ last: { point, next, gain, sum } }, random = Math.random) {
  const say = (topic, mood) => ({ topic: `craps.${topic}`, mood, params: { point: next, number: sum, net: money(gain) } });
  if (!point) return say('set', 'wink');
  if (gain) return say('side', 'happy');
  return random() < 0.4 ? say('again', 'idle') : null;
}

export function verdict(seat, random = Math.random) {
  const { session, last } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (chat(session)) return say(chat(session), 'wink');
  if (big?.[0] !== 'snake' && last.net >= 400) return say('big', 'shock');
  if (last.net > 0 && session.streak >= 3 && random() < 0.4) return say('streak.win', 'happy');
  if (last.net < 0 && session.streak <= -4 && random() < 0.5) return say('streak.lose', 'sad');
  if (big) return say(`craps.${big[0]}`, big[1]);
  return last.net > 0 ? say('craps.win', oneOf(['happy', 'wink'], random)) : last.net === 0 ? say('craps.even', 'idle') : say('craps.lose', oneOf(['sad', 'idle'], random));
}

/** Bez podpowiedzi: tylko to, o czym warto opowiadać. */
export function cameo(seat) {
  const { session, last } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (big && ['snake', 'hard', 'long'].includes(big[0])) return say(`craps.${big[0]}`, big[1]);
  if (last.net >= 1000) return say('wild.big', 'shock');
  if (last.net > 0 && session.streak >= 5 && session.streak % 3 === 2) return say('wild.streak', 'shock');
  if (last.net < 0 && session.streak <= -6 && session.streak % 3 === 0) return say('wild.slump', 'sad');
  return chat(session) ? say(chat(session), 'wink') : null;
}

/*
 * Zlecenia barmana: trzy na każdy dzień, te same dla wszystkich, bo wynikają z daty. Jedno na dowolny stół i dwa na dwie różne gry.
 * Postęp liczy się z zapisów rozdań, więc nowe zlecenie to jeden wiersz tutaj i tekst w obu językach (bar.quests).
 */

/** Zaczyna liczenie od nowa. */
const RESET = -Infinity;
const won = ({ net }) => net > 0;
/** Zakłady ruletki, które trafiły: czy wśród nich jest taki. */
const hit = (test) => ({ number, bets, hits = [] }) => Number.isInteger(number) && Object.keys(bets).some((spot) => hits.includes(spot) && test(spot));

/** goal: ile razy, prize: ile monet, sum: próg, który widać w tekście, step: ile daje to rozdanie. */
export const QUESTS = {
  any: {
    rounds: { goal: 20, prize: 150, step: () => 1 },
    wins: { goal: 8, prize: 200, step: won },
    run: { goal: 3, prize: 200, step: ({ net }) => (net > 0 ? 1 : net < 0 ? RESET : 0) },
    big: { goal: 1, prize: 250, sum: 300, step: ({ net }) => net >= 300 },
    tour: { goal: 3, prize: 200, step: (record, game, quest) => { const fresh = !quest.seen.includes(game); if (fresh) quest.seen.push(game); return fresh; } },
  },
  blackjack: {
    double: { goal: 1, prize: 200, step: ({ hands }) => hands.some(({ result, doubled }) => doubled && result === 'win') },
    natural: { goal: 1, prize: 300, step: ({ hands }) => hands[0].result === 'blackjack' },
    beat: { goal: 5, prize: 200, step: won },
    neat: { goal: 10, prize: 200, step: ({ notes }) => (notes.some(({ grade }) => grade !== 'good') ? RESET : notes.length) },
  },
  roulette: {
    red: { goal: 3, prize: 200, step: hit((spot) => spot === 'red') },
    black: { goal: 3, prize: 200, step: hit((spot) => spot === 'black') },
    dozen: { goal: 2, prize: 200, step: hit((spot) => /^(dozen|column)/.test(spot)) },
    inner: { goal: 1, prize: 250, step: hit((spot) => /^(n\d|split|street|corner|line)/.test(spot)) },
  },
  baccarat: {
    banker: { goal: 3, prize: 200, step: ({ winner, bets }) => winner === 'banker' && Boolean(bets.banker) },
    player: { goal: 3, prize: 200, step: ({ winner, bets }) => winner === 'player' && Boolean(bets.player) },
  },
  holdem: {
    pairs: { goal: 1, prize: 250, step: ({ net, kind }) => net > 0 && kind >= 2 },
    brave: { goal: 3, prize: 250, step: won },
    humble: { goal: 2, prize: 150, step: ({ result }) => result === 'fold' },
  },
  bandit: {
    pulls: { goal: 6, prize: 200, step: ({ times }) => times > 0 },
    lines: { goal: 1, prize: 250, step: ({ lines }) => lines >= 2 },
  },
  craps: {
    points: { goal: 2, prize: 200, step: ({ made, bets }) => made && Boolean(bets.pass) },
    naturals: { goal: 2, prize: 200, step: ({ natural, bets }) => natural && Boolean(bets.pass) },
    throws: { goal: 25, prize: 200, step: ({ rolls }) => rolls.length },
  },
  fortune: {
    trial: { goal: 1, prize: 250, step: ({ trial }) => Boolean(trial) },
    turns: { goal: 5, prize: 200, step: won },
  },
};
/** Wszystkie razem: { nazwa: { game, goal, ... } }. */
export const LIST = Object.fromEntries(Object.entries(QUESTS).flatMap(([game, list]) => Object.entries(list).map(([id, quest]) => [id, { ...quest, game }])));

const hash = (text) => { let h = 2166136261; for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const one = (list, seed) => list[hash(seed) % list.length];

/** Nazwy trzech zleceń na dany dzień. */
export function daily(day) {
  const games = Object.keys(QUESTS).filter((game) => game !== 'any'), first = one(games, `${day}|1`), second = one(games.filter((game) => game !== first), `${day}|2`);
  return ['any', first, second].map((game, i) => one(Object.keys(QUESTS[game]), `${day}|${game}|${i}`));
}

/** Dolicza rozdanie do zlecenia. Zwraca, czy właśnie teraz stało się gotowe. */
export function advance(quest, game, record) {
  const { goal, step, game: table } = LIST[quest.id];
  if (quest.have >= goal || (table !== 'any' && table !== game)) return false;
  quest.have = Math.max(0, Math.min(goal, quest.have + Number(step(record, game, quest))));
  return quest.have >= goal;
}

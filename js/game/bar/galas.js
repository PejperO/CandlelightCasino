/*
 * Wydarzenia w zamku: w każdym tygodniu jedno, przy innym stole. Zaczyna się, gdy ktoś w danym tygodniu pierwszy raz wejdzie do sali, trwa trzy dni
 * i kończy się od razu, gdy zadanie jest zrobione. Nie zmienia szans, tylko daje cel, monety i proporzec do kolekcji.
 */

/** Ile dni trwa i ile monet daje. */
export const LASTS = 3, GALA_PRIZE = 1500;
const won = ({ net }) => net > 0;

/** goal: ile razy, step: ile daje to rozdanie. Kolejność to kolejność tygodni, więc sąsiednie są jak najbardziej różne. */
export const GALAS = {
  roulette: { goal: 12, step: won },
  craps: { goal: 6, step: ({ made, bets }) => made && Boolean(bets.pass) },
  blackjack: { goal: 20, step: won },
  fortune: { goal: 12, step: won },
  holdem: { goal: 12, step: won },
  bandit: { goal: 15, step: ({ times }) => times > 0 },
  baccarat: { goal: 20, step: won },
};
export const THEMES = Object.keys(GALAS);

/** Numer dnia z daty zapisanej jako 2026-12-30. */
export const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 864e5);
/** Numer tygodnia, od poniedziałku. */
export const weekOf = (day) => Math.floor((dayNumber(day) + 3) / 7);
export const themeOf = (week) => THEMES[week % THEMES.length];

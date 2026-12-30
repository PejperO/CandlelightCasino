/*
 * Ustawienia tego urządzenia: głośność, płynność i ozdoby. Leżą pod własnym kluczem, więc nie jeżdżą z zapisem gry na inny komputer
 * i przeżywają zaczynanie od zera.
 */
import { store } from './store.js';

/** Najgłośniej to tyle, ile zmierzono dla całej gry (tools/loudness.js), więc suwak umie tylko ściszać. */
export const LOUD = 10;
const PLAIN = { music: LOUD, effects: LOUD, slow: false, festive: true };
const box = () => store('casino-prefs');

/** Wartość z zapisu, o ile jest tego samego rodzaju co zwyczajna. */
const pick = (name) => {
  const value = box().get(name), plain = PLAIN[name];
  if (typeof value !== typeof plain) return plain;
  return typeof plain === 'number' ? Math.max(0, Math.min(LOUD, Math.round(value) || 0)) : value;
};

/** music, effects: głośność od 0 do LOUD, slow: najwyżej 30 klatek na sekundę, festive: ozdoby na święta. */
export const prefs = Object.defineProperties({}, Object.fromEntries(Object.keys(PLAIN).map((name) => [name, {
  enumerable: true, get: () => pick(name), set: (value) => box().set({ [name]: value }),
}])));

/** Ucho słyszy skokami, więc połowa suwaka to mniej niż połowa mocy. */
export const gain = (level) => (level / LOUD) ** 1.7;

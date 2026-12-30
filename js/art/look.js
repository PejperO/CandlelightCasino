/*
 * Wystrój: co leży na stole, kto w czym chodzi i na jakie święto stroi się sala. Rysunki pytają o to w chwili malowania, więc wszystko,
 * co zostaje w pamięci na później, musi mieć wystrój w kluczu. Rzeczy zmienia tylko sklepik i wczytanie zapisu, a ozdoby kalendarz.
 */
import { prefs } from '../core/prefs.js';
import { almanac } from '../game/calendar.js';
import { PLAIN } from '../game/wardrobe.js';

export const look = { ...PLAIN };

/** Zakłada to, co podane, a resztę zostawia zwyczajną. */
export const dress = (worn = {}) => Object.assign(look, PLAIN, worn);

/** Kto wyłączył ozdoby, temu zostaje sama pora roku za oknem. */
const calendar = (date) => { const now = almanac(date); return prefs.festive ? now : { ...Object.fromEntries(Object.keys(now).map((name) => [name, false])), season: now.season }; };

/** Pora roku i święta, w postaci z game/calendar.js. */
export const feast = calendar();

/** Wiesza ozdoby na dany dzień. */
export const decorate = (date) => Object.assign(feast, calendar(date));

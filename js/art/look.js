/*
 * Wystrój: co leży na stole i kto w czym chodzi. Rysunki pytają o to w chwili malowania, więc wszystko, co zostaje w pamięci
 * na później, musi mieć wystrój w kluczu. Zmienia go tylko sklepik i wczytanie zapisu.
 */
import { PLAIN } from '../game/wardrobe.js';

export const look = { ...PLAIN };

/** Zakłada to, co podane, a resztę zostawia zwyczajną. */
export const dress = (worn = {}) => Object.assign(look, PLAIN, worn);

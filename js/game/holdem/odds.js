/*
 * Dokładne szanse po flopie: wszystkie możliwe turny, rivery i karty krupiera, razem ponad milion rozdań. Naraz trwałoby to
 * dłużej niż jedna klatka, więc scena liczy je po kawałku, gdy lecą karty.
 */
import { QUALIFY, code, kindOf, measure } from './hands.js';

/** Ile razy ante płaci układ gracza, od wysokiej karty do pokera królewskiego. */
export const PAYS = [1, 1, 1, 1, 1, 2, 3, 10, 20, 100];
/** Ile ante kosztuje CALL. */
export const CALL = 2;
/** Średnia strata przy najlepszej grze, w częściach ante. */
export const EDGE = 0.0216;
/** Od takiej straty w częściach ante ruch przestaje być sprawą gustu, jest poważnym błędem albo brakuje na niego słów. */
export const CLOSE = 0.03;
export const BLUNDER = 0.25;
export const DISGRACE = 1.2;

/**
 * mine: dwie karty gracza, flop: trzy wspólne. Zwraca { win, tie, lose, ev, fold }: ev to średni wynik po CALL w częściach ante,
 * a PAS zawsze kosztuje jedno ante, czyli -1. idle: szansa, że krupier nie będzie grał. Przerywa po każdej karcie na turnie, żeby stół
 * mógł to przeliczyć po trochu, gdy karty jeszcze lecą.
 */
export function* survey(mine, flop) {
  const known = [...mine, ...flop].map(code), left = Array.from({ length: 52 }, (_, i) => i).filter((i) => !known.includes(i)), n = left.length;
  const suit = left.map((i) => Math.floor(i / 13)), bit = left.map((i) => 1 << (i % 13));
  const board = [0, 0, 0, 0], own = [0, 0, 0, 0];
  for (const i of flop.map(code)) board[Math.floor(i / 13)] |= 1 << (i % 13);
  for (const i of mine.map(code)) own[Math.floor(i / 13)] |= 1 << (i % 13);
  let win = 0, tie = 0, lose = 0, idle = 0, sum = 0;
  const hole = [0, 0, 0, 0];
  for (let t = 0; t < n; t++) {
    board[suit[t]] |= bit[t];
    for (let r = t + 1; r < n; r++) {
      board[suit[r]] |= bit[r];
      const value = measure(board[0] | own[0], board[1] | own[1], board[2] | own[2], board[3] | own[3]), pay = PAYS[kindOf(value)];
      for (let x = 0; x < n; x++) {
        if (x === t || x === r) continue;
        hole[0] = board[0]; hole[1] = board[1]; hole[2] = board[2]; hole[3] = board[3];
        hole[suit[x]] |= bit[x];
        for (let y = x + 1; y < n; y++) {
          if (y === t || y === r) continue;
          const s = suit[y], before = hole[s];
          hole[s] |= bit[y];
          const his = measure(hole[0], hole[1], hole[2], hole[3]);
          hole[s] = before;
          if (his < QUALIFY) { idle++; sum += pay; } else if (value > his) { win++; sum += pay + CALL; } else if (value === his) tie++; else { lose++; sum -= 1 + CALL; }
        }
      }
      board[suit[r]] ^= bit[r];
    }
    board[suit[t]] ^= bit[t];
    yield;
  }
  const all = win + tie + lose + idle;
  return { win: (win + idle) / all, tie: tie / all, lose: lose / all, idle: idle / all, ev: sum / all, fold: -1 };
}

/** To samo od razu, w jednym kawałku. */
export function outlook(mine, flop) { const work = survey(mine, flop); let step = work.next(); while (!step.done) step = work.next(); return step.value; }

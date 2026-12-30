/*
 * Kto o tej porze siedzi w sali. Liczy to zegar, a nie los: przez kilkanaście minut są tu te same osoby, więc po powrocie od stołu
 * zastaje się znajomych, a wieczorem jest ich więcej niż rano.
 */

/** Tyle mniej więcej ktoś siedzi, zanim pójdzie do domu. */
const STAY = 14 * 60e3;
const hash = (a, b) => { let h = Math.imul(a ^ 0x5bd1e995, 374761393) ^ Math.imul(b + 57, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };

/** Ilu gości mieści sala o danej godzinie. extra: większa sala albo postawiona kolejka. */
export function capacity(hour, extra = 0) { return (hour >= 18 || hour < 3 ? 3 : hour >= 10 ? 2 : 1) + extra; }

/**
 * Lista tych, którzy są w środku: [{ kind, want }], want to liczba, z której wychodzi ulubione miejsce.
 * kinds: kto w ogóle tu bywa, count: ilu się dziś zmieści, salt: osobna sala, osobne towarzystwo.
 */
export function crowd(kinds, count, { now = Date.now(), salt = 0 } = {}) {
  // każdy przychodzi i wychodzi o swojej porze, więc sala nigdy nie wymienia się cała naraz
  return kinds.map((kind, i) => { const h = hash(Math.floor((now + (i * STAY) / kinds.length) / STAY), i + salt); return { kind, want: h >>> 8, rank: h % 1000 }; })
    .sort((a, b) => b.rank - a.rank).slice(0, count).map(({ kind, want }) => ({ kind, want }));
}

/* Posiedzenie przy jednym stole: historia rozdań, ocena gry i rachunek, ile było w tym umiejętności, a ile szczęścia. */

const KEEP = 120; // tyle ostatnich rozdań da się przejrzeć

const EMPTY = { count: 0, decisions: 0, right: 0, slips: 0, blunders: 0, cost: 0, due: 0, wagered: 0, net: 0, streak: 0, best: 0, wins: 0, losses: 0, pushes: 0 };

/** Ocena od S do E. Liczy się trafność, a grube błędy bolą podwójnie. least: od ilu decyzji jest co oceniać. */
export function rate({ decisions, right, blunders }, least) {
  if (decisions < least) return null;
  const points = (right - blunders * 0.5) / decisions;
  return points >= 0.97 ? 'S' : points >= 0.9 ? 'A' : points >= 0.8 ? 'B' : points >= 0.67 ? 'C' : points >= 0.5 ? 'D' : 'E';
}

export class Session {
  /** saved: poprzednie posiedzenie z zapisu. Bierzemy z niego tylko to, co ma sens. fits: czy rozdanie z zapisu da się pokazać. */
  constructor(saved, fits = () => true) {
    Object.assign(this, EMPTY, { hands: [], curve: [0] });
    for (const name of Object.keys(EMPTY)) if (Number.isFinite(saved?.[name])) this[name] = saved[name];
    if (Array.isArray(saved?.hands)) this.hands = saved.hands.filter((record) => Number.isFinite(record?.net) && Array.isArray(record.notes) && fits(record));
    if (Array.isArray(saved?.curve) && saved.curve.length && saved.curve.every(Number.isFinite)) this.curve = [...saved.curve];
  }

  /**
   * Dopisuje zakończone rozdanie. Każda gra dokłada do niego swoje karty, a wspólne są: bet (stawka), net (wynik),
   * due (ile średnio daje bezbłędna gra za tę stawkę) i notes (oceny ruchów, gdy jest co oceniać).
   */
  add(record) {
    this.count++;
    this.net += record.net;
    this.wagered += record.bet;
    this.due += record.due;
    this.best = Math.max(this.best, record.net);
    if (record.net > 0) { this.wins++; this.streak = Math.max(0, this.streak) + 1; }
    else if (record.net < 0) { this.losses++; this.streak = Math.min(0, this.streak) - 1; }
    else this.pushes++;
    for (const note of record.notes) {
      this.decisions++;
      this.cost += note.loss * record.bet;
      if (note.grade === 'good') this.right++;
      else if (note.grade === 'slip') this.slips++;
      else this.blunders++;
    }
    this.hands.push(record);
    if (this.hands.length > KEEP) this.hands.shift();
    this.curve.push(this.net);
    if (this.curve.length > 400) this.curve = this.curve.filter((_, i) => i % 2 === 0 || i === this.curve.length - 1);
  }

  get accuracy() { return this.decisions ? this.right / this.decisions : 1; }

  /** Ile średnio wyszłoby z taką grą. Reszta wyniku to szczęście albo pech. */
  get expected() { return this.due - this.cost; }

  get luck() { return this.net - this.expected; }

  /** Litera, a w grach, w których nie ma czego oceniać, null. */
  get grade() { return rate(this, 5); }

  /** Szczęście zamiast oceny: lucky, unlucky albo even, gdy wyszło mniej więcej tyle, ile powinno. */
  get fortune() { const off = this.luck / Math.max(1, this.wagered / Math.sqrt(this.count || 1)); return off > 0.35 ? 'lucky' : off < -0.35 ? 'unlucky' : 'even'; }

  get mistakes() { return this.hands.filter((record) => record.notes.some((note) => note.grade !== 'good')); }
}

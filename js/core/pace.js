/*
 * Równy rytm klatek. Ekran 120 Hz woła grę 120 razy na sekundę, a starcza 60, byle zawsze w takim samym odstępie. Oko nie widzi, że klatek
 * jest mniej, za to od razu widzi, gdy raz jest ich 120, a za chwilę 30. Dlatego gra bierze co któreś odświeżenie ekranu, zawsze to samo.
 */

/** Z tylu odstępów liczy się, jak szybki jest ekran. Okno można przecież przeciągnąć na inny monitor. */
const SPAN = 15;
/** Wolniejszego ekranu niż 60 Hz nie zakładamy: rzadsze klatki to zwykle zajęty komputer, a nie monitor. */
const SIXTY = 1000 / 60;

export class Pace {
  constructor() { Object.assign(this, { beat: SIXTY, gaps: [], seen: 0, last: -Infinity }); }

  /** Czy rysować klatkę z tej chwili (ms). rate: tyle klatek na sekundę ma wystarczyć; wychodzi tyle albo trochę więcej. */
  due(now, rate = 60) {
    const gap = now - this.seen;
    this.seen = now;
    // dłuższa przerwa to ukryta karta, a nie wolny ekran
    if (gap > 0 && gap < 100 && this.gaps.push(gap) === SPAN) { this.beat = Math.min(SIXTY, this.gaps.sort((a, b) => a - b)[SPAN >> 1]); this.gaps = []; }
    const every = Math.max(1, Math.floor(1000 / rate / this.beat + 0.2));
    if (now - this.last < (every - 0.5) * this.beat) return false;
    this.last = now;
    return true;
  }
}

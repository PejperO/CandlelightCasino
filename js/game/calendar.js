/* Kalendarz sali: jaka pora roku jest za oknem i na jakie święto stroi się kasyno. */
import { gameDay } from './ledger.js';

/** Od którego dnia trwa każda pora roku, od końca roku do początku. */
const SEASONS = [['12-01', 'winter'], ['09-01', 'autumn'], ['06-01', 'summer'], ['03-01', 'spring'], ['01-01', 'winter']];
/** Ozdoby wiszą dłużej niż jeden dzień, żeby zdążył je zobaczyć ktoś, kto zagląda raz w tygodniu. Oba dni włącznie. */
const FEASTS = { halloween: ['10-25', '10-31'], xmas: ['12-20', '01-06'], newyear: ['12-31', '01-01'], valentine: ['02-14', '02-14'] };

/** { season, halloween, xmas, newyear, valentine } na dany dzień. Dzień w grze zaczyna się rano, więc sylwester trwa całą noc. */
export function almanac(date = new Date()) {
  const day = gameDay(date).slice(5), during = ([from, to]) => (from <= to ? day >= from && day <= to : day >= from || day <= to);
  return { season: SEASONS.find(([from]) => day >= from)[1], ...Object.fromEntries(Object.entries(FEASTS).map(([name, span]) => [name, during(span)])) };
}

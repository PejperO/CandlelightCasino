/* Wieża: klucz, schody i to, co mówi się na samej górze. Osobny plik, bo pl.js i tak jest już długi. */
export const plTower = {
  tower: {
    back: 'Wróć na wieżę', up: 'NA WIEŻĘ', down: 'DO SALI', sit: 'Usiądź do gry: {game}, stawki od {min}', from: 'stawki {min}-{max}',
    texas: ['TEXAS HOLD\'EM', 'goście grają między sobą'], texasLabel: 'Stół zajęty przez gości', oracle: ['WYROCZNIA', 'jeszcze nie rozdaje'], oracleLabel: 'Wyrocznia',
    hello: ['Wiedziałam, kto wejdzie.', 'Schody policzone?', 'Późno. Czyli w sam raz.', 'Chmury są dziś nisko.', 'Klucz pasuje. Zwykle pasuje.'],
    soon: ['Karty jeszcze śnią.', 'Wróć, gdy kula ucichnie.', 'Nie dziś. Ale niedługo.'],
    short: ['Tu gra się od 500.', 'Sakiewka za lekka na ten stół.'], taken: ['Ten stół jest zajęty od pokoleń.', 'Patrzeć wolno. Siadać nie.'],
    gate: ['WIEŻA', 'tylko z kluczem', 'stawki od 500 do 5000'], gateLabel: 'Schody na wieżę',
    key: {
      title: 'KLUCZ DO WIEŻY', text: ['Ostatnie piętro ponad chmurami. Trzy stoły, stawki od 500 do 5000 i całkiem inne towarzystwo.', 'Klucz kupuje się raz, na zawsze.'],
      note: 'Na grę zostanie {reserve} albo więcej.', missing: 'Do klucza i pierwszych stawek brakuje {sum}.', buy: 'KUP ZA {sum}', buyLabel: 'Kup klucz za {sum} monet', later: 'NIE TERAZ',
    },
  },
  say: {
    tower: {
      key: ['*Klucz do wieży!* Ja tam wchodzę kominem.', 'Schodów jest trzysta. *Policzę z dołu.*', '{name}, na górze mów *„wasza wysokość”*. Do krzeseł też.', 'Tylko nie patrz w dół. *I w portfel.*'],
      want: ['Ten zamek otwiera *30 000*. Wytrych odpada, pytałem.', 'Na wieżę wchodzi się *z kluczem*. Klucz wchodzi *z portfela*.', '{name}, jeszcze trochę i *zobaczysz chmury z góry*.'],
      max: ['*5000?* Na dole kupuje się za to pół baru.', 'Najwyższa stawka *w najwyższej wieży*. Kręci mi się w głowie.', '{name}, *5000!* Król udaje, że nie patrzy.'],
      broke: ['Na te stoły już *nie starczy*. Chodź, na dole grają od dychy.', 'Wieża wysoka, *portfel niski*. Schodzimy.', '{name}, *schodzimy*. Klucz zostaje, wrócimy.'],
    },
  },
};

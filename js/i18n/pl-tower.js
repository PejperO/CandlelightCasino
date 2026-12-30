/* Wieża: klucz, schody i to, co mówi się na samej górze. Osobny plik, bo pl.js i tak jest już długi. */
export const plTower = {
  tower: {
    back: 'Wróć na wieżę', up: 'NA WIEŻĘ', down: 'DO SALI', sit: 'Usiądź do gry: {game}, stawki od {min}', from: 'stawki {min}-{max}',
    oracle: ['WYROCZNIA', 'poker z kryształowej kuli'],
    hello: ['Wiedziałam, kto wejdzie.', 'Schody policzone?', 'Późno. Czyli w sam raz.', 'Chmury są dziś nisko.', 'Klucz pasuje. Zwykle pasuje.'],
    short: ['Na ten stół trzeba mieć {sum}.', 'Za lekka sakiewka. Tu siada się z {sum}.'],
    gate: ['WIEŻA', 'tylko z kluczem', 'stawki od 500 do 5000'], gateLabel: 'Schody na wieżę',
    key: {
      title: 'KLUCZ DO WIEŻY', text: ['Ostatnie piętro ponad chmurami. Cztery stoły i wyrocznia, stawki od 500 do 5000 i całkiem inne towarzystwo.', 'Klucz kupuje się raz, na zawsze.'],
      note: 'Na grę zostanie {reserve} albo więcej.', missing: 'Do klucza i pierwszych stawek brakuje {sum}.', buy: 'KUP ZA {sum}', buyLabel: 'Kup klucz za {sum} monet', later: 'NIE TERAZ',
    },
  },
  say: {
    tower: {
      key: ['*Klucz do wieży!* Ja tam wchodzę kominem.', 'Schodów jest trzysta. *Policzę z dołu.*', '{name}, na górze mów *„wasza wysokość”*. Do krzeseł też.', 'Tylko nie patrz w dół. *I w portfel.*'],
      want: ['Ten zamek otwiera *30 000*. Wytrych odpada, pytałem.', 'Na wieżę wchodzi się *z kluczem*. Klucz wchodzi *z portfela*.', '{name}, jeszcze trochę i *zobaczysz chmury z góry*.'],
      max: ['*5000?* Na dole kupuje się za to pół baru.', 'Najwyższa stawka *w najwyższej wieży*. Kręci mi się w głowie.', '{name}, *5000!* Król udaje, że nie patrzy.'],
      thin: ['Hold\'em chce *trzech stawek naraz*, a tu już tyle nie ma. Obok wpuszczą.', 'Na ante by starczyło, *na CALL już nie*. Chodź do sąsiadów.', '{name}, tu trzeba *1500*. Przy innych stołach wystarczy 500.'],
      broke: ['Na te stoły już *nie starczy*. Chodź, na dole grają od dychy.', 'Wieża wysoka, *portfel niski*. Schodzimy.', '{name}, *schodzimy*. Klucz zostaje, wrócimy.'],
    },
  },
};

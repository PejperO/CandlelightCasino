/* Gra i zdrapka, których nie ma w sali. Gospodarz dalej nie mówi więcej niż kilka słów. */
export const plCellar = {
  games: { flames: 'Pięć płomieni' },
  hall: { flames: ['PIĘĆ PŁOMIENI', 'wyżej czy niżej'] },
  banner: { five: ['PIĘĆ', 'PŁOMIENI!'], dark: ['ZGASŁO'] },
  cellar: {
    soul: {
      wait: 'Chwila.', deal: 'Umowa.', exact: 'Akurat.', empty: ['Drugiej nie masz.', 'Nie masz już czym.'],
      title: 'TURBO ZDRAPKA', price: 'cena: dusza i drobne z kieszeni', paid: 'cena: zapłacona', hint: 'zawsze wygrywa', refuse: 'ODMAWIAM', sign: 'ODDAJĘ DUSZĘ', row: 'Dusza',
      voice: 'Nie masz już monet. Gospodarz proponuje zdrapkę, która zawsze wygrywa. Kosztuje duszę.',
    },
  },
  flames: {
    print: ['PIĘĆ', 'PŁOMIENI'], tie: 'równa karta gasi wszystko', table: 'nagroda', rows: { 1: '1 płomień', 2: '2 płomienie', 3: '3 płomienie', 4: '4 płomienie', 5: '5 płomieni' },
    up: 'WYŻEJ', down: 'NIŻEJ', take: 'BIORĘ', view: 'Nad znakiem {card}. Wyżej płaci {up}, niżej {down}. Do zabrania {pot}.',
    more: ['Jeszcze?', 'Jeszcze?', 'Dalej?'], out: ['Zgasło.', 'Ciemno.'], five: ['Dziś ty.', 'Pięć.'],
  },
  sheet: {
    flames: {
      title: 'ŚCIĄGA: PIĘĆ PŁOMIENI', head: ['karta', 'wyżej', 'niżej'], how: 'JAK GRAĆ',
      notes: ['Czy następna karta będzie wyższa, czy niższa? As jest najwyższy.', 'Trafienie zapala płomień i mnoży nagrodę. Po każdym możesz ją zabrać.', 'Równa karta to przegrana.', 'Mnożniki liczą się z kart, które zostały w talii, więc dalej trochę się zmieniają.'],
      last: 'Piąty płomień kończy grę.',
    },
  },
  story: { once: { cold: 'Zimne te twoje monety. *Nie pytam.*' }, door: { cold: 'Zimne. *Moje też takie były.*' } },
};

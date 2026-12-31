/* The game and the scratch card the hall does not have. */
export const enCellar = {
  games: { flames: 'Five flames' },
  hall: { flames: ['FIVE FLAMES', 'higher or lower'] },
  banner: { five: ['FIVE', 'FLAMES!'], dark: ['ALL DARK'] },
  cellar: {
    soul: {
      wait: 'Wait.', deal: 'Deal.', exact: 'Exactly.', empty: ['You have no second one.', 'Nothing left to pay with.'],
      title: 'TURBO SCRATCH', price: 'price: your soul and small change', paid: 'price: paid', hint: 'always wins', refuse: 'NO', sign: 'SELL MY SOUL', row: 'Soul',
      voice: 'You are out of coins. The host offers a scratch card that always wins. It costs your soul.',
    },
  },
  flames: {
    print: ['FIVE', 'FLAMES'], tie: 'an equal card puts them all out', table: 'the prize', rows: { 1: '1 flame', 2: '2 flames', 3: '3 flames', 4: '4 flames', 5: '5 flames' },
    up: 'HIGHER', down: 'LOWER', take: 'TAKE IT', view: '{card} above the sign. Higher pays {up}, lower {down}. The prize is {pot}.',
    more: ['More?', 'More?', 'Again?'], out: ['Gone.', 'Dark.'], five: ['Your day.', 'Five.'],
  },
  sheet: {
    flames: {
      title: 'CHEAT SHEET: FIVE FLAMES', head: ['card', 'higher', 'lower'], how: 'HOW TO PLAY',
      notes: ['Will the next card be higher or lower? Aces are high.', 'A hit lights a flame and multiplies the prize. After each one you may take it.', 'An equal card loses.', 'The numbers come from the cards still in the deck, so they shift a little as you go.'],
      last: 'The fifth flame ends the game.',
    },
  },
  story: { once: { cold: 'Your coins are cold. *I won\'t ask.*' }, door: { cold: 'Cold ones. *So were mine.*' } },
};

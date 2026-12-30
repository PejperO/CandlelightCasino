/* The tower: the key, the stairs and what is said at the very top. */
export const enTower = {
  tower: {
    back: 'Back to the tower', up: 'TO THE TOWER', down: 'TO THE HALL', sit: 'Sit down to play: {game}, bets from {min}', from: 'bets {min}-{max}',
    oracle: ['THE ORACLE', 'poker from a crystal ball'],
    hello: ['I knew who would come in.', 'Did you count the stairs?', 'Late. Just in time, then.', 'The clouds are low tonight.', 'The key fits. It usually does.'],
    short: ['You need {sum} to sit here.', 'Too light a purse. Bring {sum}.'],
    gate: ['THE TOWER', 'key holders only', 'bets from 500 to 5000'], gateLabel: 'Stairs to the tower',
    key: {
      title: 'THE TOWER KEY', text: ['The top floor, above the clouds. Four tables and an oracle, bets from 500 to 5000 and very different company.', 'You buy the key once and keep it forever.'],
      note: 'You keep {reserve} or more to play with.', missing: 'You need {sum} more for the key and the first bets.', buy: 'BUY FOR {sum}', buyLabel: 'Buy the key for {sum} coins', later: 'NOT NOW',
    },
  },
  say: {
    tower: {
      key: ['*The tower key!* I go in by the chimney.', 'Three hundred steps. *I\'ll count from here.*', '{name}, up there it\'s *"your highness"*. Even to the chairs.', 'Just don\'t look down. *Or into your purse.*'],
      want: ['That lock opens for *30,000*. Picking it won\'t work, I asked.', 'The tower takes *a key*. The key takes *a purse*.', '{name}, a bit more and you\'ll *see clouds from above*.'],
      max: ['*5000?* Downstairs that buys half the bar.', 'The highest bet *in the highest tower*. I feel dizzy.', '{name}, *5000!* The king pretends not to look.'],
      thin: ['Hold\'em wants *three bets at once*, and we\'re short. Next door will do.', 'Enough for the ante, *not for the CALL*. Let\'s try the neighbours.', '{name}, this one takes *1500*. The other tables only want 500.'],
      broke: ['That\'s *not enough* for these tables. Come on, downstairs it\'s ten a hand.', 'High tower, *low purse*. Down we go.', '{name}, *down we go*. You keep the key, we\'ll be back.'],
    },
  },
};

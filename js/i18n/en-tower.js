/* The tower: the key, the stairs and what is said at the very top. */
export const enTower = {
  tower: {
    back: 'Back to the tower', up: 'TO THE TOWER', down: 'TO THE HALL', sit: 'Sit down to play: {game}, bets from {min}', from: 'bets {min}-{max}',
    texas: ['TEXAS HOLD\'EM', 'a private game'], texasLabel: 'A table taken by the guests', oracle: ['THE ORACLE', 'not dealing yet'], oracleLabel: 'The oracle',
    hello: ['I knew who would come in.', 'Did you count the stairs?', 'Late. Just in time, then.', 'The clouds are low tonight.', 'The key fits. It usually does.'],
    soon: ['The cards are still dreaming.', 'Come back when the ball is quiet.', 'Not today. But soon.'],
    short: ['Bets start at 500 here.', 'That purse is too light for this table.'], taken: ['That table has been taken for ages.', 'You may look. You may not sit.'],
    gate: ['THE TOWER', 'key holders only', 'bets from 500 to 5000'], gateLabel: 'Stairs to the tower',
    key: {
      title: 'THE TOWER KEY', text: ['The top floor, above the clouds. Three tables, bets from 500 to 5000 and very different company.', 'You buy the key once and keep it forever.'],
      note: 'You keep {reserve} or more to play with.', missing: 'You need {sum} more for the key and the first bets.', buy: 'BUY FOR {sum}', buyLabel: 'Buy the key for {sum} coins', later: 'NOT NOW',
    },
  },
  say: {
    tower: {
      key: ['*The tower key!* I go in by the chimney.', 'Three hundred steps. *I\'ll count from here.*', '{name}, up there it\'s *"your highness"*. Even to the chairs.', 'Just don\'t look down. *Or into your purse.*'],
      want: ['That lock opens for *30,000*. Picking it won\'t work, I asked.', 'The tower takes *a key*. The key takes *a purse*.', '{name}, a bit more and you\'ll *see clouds from above*.'],
      max: ['*5000?* Downstairs that buys half the bar.', 'The highest bet *in the highest tower*. I feel dizzy.', '{name}, *5000!* The king pretends not to look.'],
      broke: ['That\'s *not enough* for these tables. Come on, downstairs it\'s ten a hand.', 'High tower, *low purse*. Down we go.', '{name}, *down we go*. You keep the key, we\'ll be back.'],
    },
  },
};

/* The oracle: poker with one draw, a crystal ball in place of a screen. */
export const enOracle = {
  games: { oracle: 'The oracle' },
  oracle: {
    table: 'the ball pays', print: ['jacks or better', 'to win'], held: 'HELD', draw: 'DRAW', stand: 'STAND', follow: 'LIKE BOLEC', followNote: 'hold what he would',
    count: { 0: 'keep all five', 1: 'one card', 2: 'two cards', 3: 'three cards', 4: 'four cards', 5: 'all five' },
    keepLabel: 'Hold {card}', dropLabel: 'Let go of {card}', view: 'You have {cards}. Pick the cards to hold.',
    hands: {
      nothing: 'nothing', low: 'low pair', jacks: 'jacks or better', twoPair: 'two pair', trips: 'three of a kind', straight: 'straight', flush: 'flush', full: 'full house', quads: 'four of a kind', straightFlush: 'straight flush', royal: 'royal flush',
    },
  },
  banner: { jacks: ['BET', 'RETURNED'], twoPair: ['TWO PAIR!'], trips: ['THREE!'], run: ['STRAIGHT!'] },
  summary: { keep: 'better to hold {cards}', burn: 'better to swap all five' },
  sheet: {
    oracle: {
      title: 'CHEAT SHEET: ORACLE', head: ['hand', 'bets returned'], plan: 'WHAT TO HOLD', how: 'HOW TO PLAY',
      order: ['four to a royal flush', 'two pair and anything better', 'a pair of jacks or higher', 'three to a royal flush', 'four to a flush', 'a lower pair', 'four in a row to a straight', 'just the high cards, or nothing'],
      notes: ['Click the cards you hold, the rest go up in smoke. There is one draw.'],
    },
  },
  badges: {
    key: ['KEYHOLDER', 'Bought the key to the tower. Heavy, and worth its weight.'],
    lofty: ['HIGH FLYER', 'A bet of {n} at one of the tables in the tower.'],
    summit: ['AT THE SUMMIT', 'Won {n} or more in a single round up in the tower.'],
    quads: ['FOUR IN THE BALL', 'Four of a kind or better at the oracle\'s table.'],
    phoenix: ['FROM THE ASHES', 'Burned all five cards and won anyway.'],
    seer: ['CLAIRVOYANT', '{n} best choices in a row at the oracle\'s table.'],
  },
  say: {
    oracle: {
      first: ['The ball deals five cards. *Hold the good ones*, it burns the rest.', '{name}, click the cards you *hold*. The rest go up in smoke.'],
      hello: ['She sees the future. *I count cards.* Let\'s see who wins.', 'Don\'t ask her about the weather. *She sulks for a week.*', 'The ball shows *your cards*. And sometimes my nose.', '{name}, the ball *knows you already*. Act surprised.'],
      hint: {
        ready: ['Done! *Don\'t touch a single one.*', 'You *can\'t improve* that. Hold everything.', '{name}, *a full set*. Hands off the fire.'],
        strong: ['Strong! Hold the hand, *burn the rest*.', 'That stays, and it may still *grow*.', '{name}, *hold the hand*. The rest is firewood.'],
        pair: ['That pair *already returns the bet*. Hold it.', 'Jacks or better? *It stays.* The rest burns.', '{name}, *the pair stays*. We want a third.'],
        low: ['A small pair, but *it has ambition*. Hold it.', 'Pays nothing alone, but *three of them do*.', '{name}, hold *that little pair*. Really.'],
        flush: ['Four to a flush! *Burn the odd one.*', '*One card* short of a flush. Let\'s try.', '{name}, a flush *on its way*. One for the fire.'],
        straight: ['Four in a row. *Swap the odd one.*', 'The straight wants *one more card*.', '{name}, the straight is *nearly there*. Burn one.'],
        royal: ['I smell *royalty*. We play for it all!', 'A rare smell: *a royal flush*. Hold on!', '{name}, this could be *the one time*. Hold!'],
        high: ['Poor, but *the high cards stay*. {win}% to get something.', 'Hold *only the high cards*. The rest is kindling.', '{name}, *high cards stay*, small ones burn.'],
        none: ['There\'s nothing here. *Burn it all.*', 'The lot *into the fire*. Can\'t get worse.', '{name}, *bonfire!* We swap all five.'],
      },
      lucky: ['Not how it\'s done, *but it worked*. +{net}.', 'Maths weeps, *the ball laughs*. +{net}.', '{name}, *+{net}* against all reason.'],
      wrong: ['The wrong cards *went up in smoke*.', 'The ball is silent. *I would be too.*', '{name}, *pity about that draw*. Check the sheet.'],
      monster: ['*x{times}!* The ball fogged up!', 'The oracle *blinked*. That never happens!', '{name}! *+{net}!* Even she didn\'t see that.'],
      ashes: ['Burned the lot and *+{net}*. A phoenix!', 'From the ashes *to the purse*. Lovely.', '{name}, *from the ashes!* +{net}.'],
      win: ['The ball says *+{net}*. I like this ball.', 'Good cards stayed, *so did the coins*. +{net}.', 'The prophecy *came true*. +{net}.', '{name}, *+{net}*. The seer nods.'],
      push: ['A pair *returns the bet*. Breathe and go on.', 'Even. *The ball yawned.*', '{name}, *the bet is back*. It\'s something.'],
      lose: ['Good choice, *bad cards*. It happens.', 'The ball showed *nothing at all*.', 'Smoke, that\'s all. *The choice was right.*', '{name}, *well played*. The ball has moods.'],
    },
  },
};

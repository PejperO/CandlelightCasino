/* What the guests say when you talk to them: a shared pool for every floor and a few lines of each character's own. */
export const enGuests = {
  guests: { talk: 'Talk to: {who}', wizard: 'the wizard', viking: 'the viking', lady: 'the lady', monk: 'the monk', plague: 'the doctor', merchant: 'the merchant', king: 'the king', queen: 'the queen', sultan: 'the sultan', doge: 'the doge', paladin: 'the paladin', masque: 'someone in a mask' },
  say: {
    guest: {
      hall: {
        any: [
          'I came for one round. *Last Tuesday.*', 'I have a system. *It doesn\'t work*, but I have it.', 'Don\'t look at my cards. *They scare me too.*', 'That dealer *never blinks*. I checked.', 'At home they think I\'m *on a crusade*.',
          'I won a goat once. *Good goat.*', 'Something here smells of *winning*. Or cheese.', 'Not so close, *you\'ll scare the luck*.', 'I bet on red. *At blackjack.* Long story.', 'The cat sat on my chips. *I took it as a sign.*',
          'One more round and I\'m off. *Been saying it since winter.*', '{name}? *One hears* things.', 'Looking at the wheel? *It looks back.*', 'The barman says I\'ve had enough. *I need a new barman.*', 'The dragon on the wheel is *my old neighbour*.',
          'My horse waits at the gate. *Hopefully still mine.*', 'The bandit once gave me everything. *Then took it back.*', 'Tonight is *your night*, {name}. Mine was last year.', 'Don\'t ask how much I lost. *I still have one boot.*', 'These candles *never burn out*. Who pays for that?',
          'Bolec owes me *three coins and an apology*.', 'I play it safe. *That\'s why I\'m standing.*', 'When you win, *look surprised*. It\'s polite.', 'Hush, {name}, *I\'m counting cards*. Got to two.', 'Smells of broth. *Since winter.*',
        ],
        cheers: ['Your health! *And your wallet\'s.*', 'This beer tastes *like winning*.', 'Buy a round *and you never stand alone*.', '{name}! *The whole hall* knows that name now.'],
        wizard: ['I foresaw everything. *Except the result.*', 'The stars say hit. *The stars don\'t pay.*', 'I turned a dealer into a frog. *It dealt better.*', '{name}... that name *glowed in my orb*.'],
        viking: ['I crossed a sea for this table. *The sea was cheaper.*', 'Back home we play *with axes*. Shorter, but fair.', 'Lost the boat, *kept the horns*.', '{name}! Good name. *For war and for roulette.*'],
        lady: ['Smile at bad cards. *And at good ones too.*', 'I lost the other necklace *yesterday*. This one fights on.', 'My husband is at the wrong table. *I say nothing.*', '{name}, *back straight*. The dealer is watching.'],
        monk: ['I pray for twenty-one. *I get twenty-two.*', 'It\'s for the *monastery roof*. Seven years now.', 'Gambling is a sin. *Someone must keep an eye on it.*', 'Peace be with you, {name}. *And with my chip.*'],
        plague: ['Symptoms? *Shaky hands and betting on zero.*', 'There\'s mint in my beak. *And two chips for a rainy day.*', 'I prescribe a break. *Nobody ever listens.*', '{name}, *a little pale*. More candles, less roulette.'],
        merchant: ['I buy cheap and *lose dear*. That\'s trade.', 'Luck for sale? *Just sold out.*', 'The fur was a bargain. *So was I, after roulette.*', '{name}, for you *a discount*. On what, I\'ll think of it.'],
      },
      crypt: {
        any: [
          'What year is it?', 'Just one more hand.', 'The way out? What way out?', 'Nobody loses here. They stay.', 'Lend me a rib.', 'I had a face once.', 'Cold? It passes.', 'The candle dies, the game goes on.', 'I bet my soul. It was a push.', 'He has time. So do we.',
          'Three hundred years on a hot streak.', '{name}... we\'re waiting.', 'The next seat is free, {name}.', 'The broth? Still waiting.',
        ],
        wizard: ['I did not foresee this.', 'The stars don\'t reach down here.', '{name}, the orb was dark.'],
        viking: ['Valhalla was meant to look different.', 'The axe went first.', '{name}, row while you can.'],
        lady: ['The pearls stayed. The neck, less so.', 'My husband is still looking upstairs.', '{name}, back straight. Mine has to be.'],
        monk: ['The monastery roof can wait.', 'I prayed to the wrong one.', 'Peace be with you, {name}. There\'s none here.'],
        plague: ['Diagnosis: too late.', 'The mint did not help.', '{name}, your pulse is fine. For now.'],
        merchant: ['Sold everything. Myself too.', 'The price was good. For him.', '{name}, sign nothing.'],
      },
      tower: {
        any: [
          'Downstairs they play for coins. *We play for quiet.*', 'Lovely view. *You can see everyone who owes me.*', 'Such a small key, *so heavy on the wallet*.', 'Three hundred steps. *The servants counted.*', 'Don\'t lean out of the window. *Someone did.*',
          'The clouds are *beneath us* today.', 'The wine is older than the castle. *The castle took offence.*', 'I lost a village. *A small one.*', 'This carpet has *its own duke*.', 'I never sigh at hold\'em. *A servant does it for me.*', 'The stars are close up here. *I asked the price.*',
          '{name}, is it? *We were told to expect you.*', 'Small change stays *downstairs*. House custom.', 'Under a thousand *I don\'t even blink*.', 'This was the bell tower. *Someone lost the bell.*', 'The oracle knows your cards. *She\'s too polite to say.*', 'A new face at last, {name}. *We don\'t wear ours.*',
        ],
        king: ['The crown is on loan from the treasury. *So, from me.*', 'Taxes? *I prefer the word buy-in.*', 'My kingdom for an ace! *A small kingdom.*', '{name}, you may sit. *As long as you bet.*'],
        queen: ['The king thinks he\'s winning. *Let him have tonight.*', 'The queen in the deck is *my portrait*. Poor likeness.', 'This gown is heavier *than any win*.', 'Come closer, {name}. *Not that close.*'],
        sultan: ['I came by carpet. *It\'s waiting outside.*', 'My ruby can see cards. *I\'m joking. I think.*', 'My palace roulette has *a hundred numbers*. All mine.', '{name}, some advice: *bet someone else\'s*.'],
        doge: ['My city stands on water. *So does my budget.*', 'My gondola is below the tower. *Don\'t ask how.*', 'I sign treaties *only after a win*.', '{name}, back home *you\'d have a portrait by now*.'],
        paladin: ['The armour is gilded. *The conscience is in repair.*', 'I beat a dragon at cards. *He had the lower pair.*', 'I took a vow of poverty. *Never in writing.*', '{name}, my shield is yours. *Against a push.*'],
        masque: ['Who am I? *Some nights I guess too.*', 'The mask is smiling. *I may not be.*', 'We\'ve played before. *I won\'t say when.*', '{name}, lovely mask. *Oh, that\'s a face.*'],
      },
    },
  },
};

/* Texts for the two games of pure luck: the one-armed bandit and the wheel of fortune. */
export const enLuck = {
  ui: {
    pull: 'PULL', pullLabel: 'Pull the bandit\'s arm for {bet}', armLabel: 'The bandit\'s arm',
    wheel: 'SPIN', wheelLabel: 'Spin the wheel of fortune for {bet}',
  },
  games: { bandit: 'One-armed bandit', fortune: 'Wheel of fortune' },
  hall: { bandit: ['THE BANDIT', 'bets {min}-{max}'], fortune: ['WHEEL OF FORTUNE', 'numbers and three adventures'] },
  banner: {
    loot: ['LOOT!'], jesters: ['THREE', 'BOLECS!'], herald: ['THE HERALD', 'WAS RIGHT!'], joust: ['TO THE LISTS!'], vault: ['THE VAULT!'], dragon: ['SLEEPING...'], woke: ['IT WOKE UP!'], champion: ['JOUSTING', 'CHAMPION!'],
  },
  bandit: {
    title: 'ONE-ARMED BANDIT', sign: 'FOR A BET OF {bet}', idle: '5 LINES', rolling: '...', nothing: 'NOTHING', back: 'BET RETURNED',
    symbols: { bolec: 'Bolec', skull: 'skull', crown: 'crown', bell: 'bell', swords: 'swords', shield: 'shield', goblet: 'goblet', shoe: 'horseshoe', web: 'cobweb' },
    spinning: 'The reels are turning.', stopped: 'Middle row: {row}.', won: 'Lines hit: {n}, payout {sum}.',
  },
  fortune: {
    title: 'WHEEL OF FORTUNE', board: 'last', bets: 'place your bets', closed: 'no more bets', pays: 'pays {n} to 1', upto: 'up to {n} to 1', back: '{percent}% back', share: '{n} of 54',
    names: { joust: 'JOUST', vault: 'VAULT', dragon: 'DRAGON' },
    spots: { number: 'number {n}, pays {n} to 1', joust: 'joust, pays up to 25 to 1', vault: 'vault, pays up to 25 to 1', dragon: 'dragon, pays up to 250 to 1' },
    spinning: 'The wheel is turning.', fell: 'The wheel stopped on {field}.', call: 'The herald calls {field} times {n}.', herald: '{field} times {n}!',
    joust: { ask: 'WHICH KNIGHT IS YOURS?', sides: [['RED', 'on the white horse'], ['BLUE', 'on the bay horse']], hits: 'lances: {n} of 3' },
    vault: { ask: 'PICK A CHEST', chest: ['CHEST {n}', 'one of five'] },
    dragon: { ask: 'IT SLEEPS. TAKE MORE?', more: ['REACH', 'for {n} to 1'], leave: ['SNEAK OUT', 'with {n} to 1'], bag: '{n} to 1 in the bag', woke: 'it woke up, {n} to 1 is left' },
    prize: '{n} to 1', boosted: '{n} to 1 times {times}',
  },
  summary: { lines: 'lines: {n}, x{times}', dry: 'nothing', field: '{sum} on {n} spots' },
  sheet: {
    bandit: {
      title: 'CHEAT SHEET: BANDIT', head: ['on a line', 'pays', 'chance'], pair: 'two from the left', none: 'nothing', one: '1 in {n}', lines: 'FIVE LINES',
      how: 'HOW TO PLAY', notes: [
        'One bet plays five lines at once. Three of a kind pay, and all the lines you hit add up.',
        '{wild} stands in for any symbol. A cobweb never pays, and that is how the bandit makes a living.',
        'On average {rtp}% of the bet comes back, and {hit} pulls in 100 hit something.',
        'The reels remember nothing. They are never hot, never cold and never owe you a thing.',
      ],
    },
    fortune: {
      title: 'CHEAT SHEET: WHEEL OF FORTUNE', head: ['spot', 'of 54', 'pays', 'back'], upto: 'to {n}:1',
      how: 'HOW TO PLAY', notes: [
        'A number pays that much to one. An adventure starts when there is a chip on its spot.',
        'Once the bets are down, the herald calls one spot and a multiplier from 2 to 20. Land right there and it pays that many times more.',
        'Joust: three charges, the more lances the better. Vault: one chest out of five.',
        'Dragon: take while it sleeps. Reaching is worth exactly as much as leaving. It is all about nerve.',
      ],
    },
  },
  folder: { pulls: 'bandit wins', trials: 'wheel adventures' },
  badges: {
    tour: ['THE GRAND TOUR', 'Played every game that stands in the hall.'],
    robbery: ['ROBBING THE BANDIT', 'A win worth {n} bets or more from a single pull.'],
    rows: ['THREE BIRDS', 'Three lines hit with a single pull.'],
    dry: ['COBWEB POCKETS', 'The bandit gave nothing back {n} times in a row.'],
    herald: ['HEAR YE, HEAR YE', 'The wheel stopped where the herald said, right on your chip.'],
    trials: ['KNIGHT ERRANT', 'Joust, vault and dragon. All of them done.'],
    dragon: ['DRAGON BURGLAR', 'Carried {n} to 1 or more away from the dragon.'],
  },
  say: {
    hall: {
      first: ['Welcome to the castle! Six games, *take your pick*.', '{name}, welcome to the castle! Six games, *pick one*.'],
      poke: [
        'Not me, *the tables!*', '*That tickles!*', 'Pick something *before I doze off*.', 'Six games. *You can do it.*', 'I do *the talking*. You click the tables.', 'Once more and *I\'ll switch your language*.',
        'Ow! *That was my card hand.*', 'Hands off, *cards on*.', 'Pull *the bandit*, not me.', '{name}, *the tables are over there*.', '{name}, *paws off!* I\'m ticklish.',
      ],
    },
    bandit: {
      first: ['The bandit! *Pull his arm*, the rest happens by itself.', '{name}, *pull his arm*. Gently, he only has one.'],
      hello: [
        'He lost the other arm *in a poker game*. Or so he says.', 'He robs everyone *equally*. An honest crook.', 'My portrait is *on the reels*. Guess which one pays best.', 'No strategy here. *Just an arm.*',
        'A window in his belly, *coins inside*. I want one too.', '{name}, he *winks* when nobody\'s looking.',
      ],
      bolec: ['*THREE OF ME!* The most beautiful line in the world!', 'Me, me and me! *Times {times}!* I knew I was useful.', '{name}! *Three Bolecs!* We\'re framing that reel.'],
      crown: ['*Times {times}!* The bandit reaches for his own purse.', '*+{net}!* Who\'s robbing whom here?', '{name}, *+{net}!* The heist of the century.'],
      lines: ['*{lines} lines at once!* +{net}, that wasn\'t his plan.', 'One, two, *three lines*. +{net}.', '{name}, *{lines} lines!* The reels got careless.'],
      win: ['Clink! *+{net}* in the tray.', '*+{net}*. The bandit pretends not to see.', 'There it is. *+{net}*, not a single thought.', 'He gave up *{net}* and now he\'s sulking.', '{name}, *+{net}*. Grab it before he changes his mind.'],
      even: ['The bet *goes back home*. Horseshoes work.', 'Two horseshoes: *travel-size luck*.', '{name}, *break even*. A crook with principles.'],
      near: ['Two in place, *no third*. A classic.', 'One symbol short! *Same as ten short.*', 'The last reel *plays on your nerves*. On purpose.', '{name}, *almost*. Almost pays zero.'],
      dry: ['{streak} empty pulls. *He owes you nothing.*', 'Cobwebs, cobwebs. *Nobody dusts in here.*', '{streak} in a row. *The odds are still the same.*', '{name}, *{streak} blanks*. A walk to the fireplace, maybe?'],
      truth: ['Out of a hundred he returns *{percent} on average*. The rest funds the crime.', 'Hot reels? *A fairy tale.* Every pull is new.', 'Something hits in *{hit}%* of pulls. Just not this one.', '{name}, there\'s no *right moment* here. They\'re all the same.'],
      lose: ['Empty. *The spider is pleased.*', 'Into his pocket it went. *The only one.*', 'Nothing. *But what a lovely rattle.*', 'The bandit *is doing his job*.', 'The crook says *thank you*. With his eyes.', '{name}, *not this time*. He\'s had practice.'],
    },
    fortune: {
      first: ['The wheel of fortune! *Put a chip* on a number or an adventure and SPIN.', '{name}, *put a chip* on a number or an adventure and SPIN.'],
      hello: [
        'Fortuna spins it *with one hand*. The other holds tea.', 'Numbers are dull. *Come see the dragon.*', 'The herald is *loud* today. My ears hurt.', 'The wheel is older than the castle. *They built around it.*',
        'Joust, vault, dragon. *A normal Tuesday.*', '{name}, *Fortuna is watching*. You, specifically.',
      ],
      tip: {
        all: ['Every spot? *You always hit and mostly lose.*', 'Chips everywhere. *Only the bill is left.*', '{name}, every spot means *zero thrill*.'],
        ten: ['The ten returns *{back}%*. The worst spot on the wheel.', '10 looks proud. *The eight is better.*', '{name}, *step down to the eight*. Trust the maths.'],
        eight: ['The eight! *{back}%* back, the best spot on the wheel.', 'The eight: *maths applauds*.', '{name}, *the eight*. Someone read the cheat sheet.'],
        trials: ['Adventures only: *{percent}%* chance. But what a chance!', 'Rarely lands, *but you\'ll remember it*. {percent}%.', '{name}, *off on an adventure?* {percent}%. I approve.'],
        small: ['Ones and twos: *often, and a little*. {percent}%.', 'Calm as a *Sunday lunch*. {percent}% chance.', '{name}, *{percent}%*. Safe, no fireworks.'],
        mixed: ['Something hits in *{percent}%* of spins. Costs about {cost}.', '{percent}% to hit, and on average it *costs {cost}*.', '{name}, *{percent}%*. Sensible, for a wheel.'],
      },
      joust: {
        ask: ['Red or blue? *Their odds are even.*', 'Same horses, *same lances*. Pick a colour.', '{name}, *which knight?* A coin knows as much as I do.'],
        champion: ['*Three lances out of three!* 25 to 1 and a lady\'s scarf!', 'Swept him off three times! *+{net}!*', '{name}, *champion of the lists!* Your knight, your coins.'],
        mud: ['Three times in the mud. *Still pays {prize} to 1.*', 'The knight is down. *The horse is laughing.*', '{name}, *flat on his back*. Consolation: {prize} to 1.'],
        done: ['Splinters everywhere. *{prize} to 1.*', 'A fine joust, *+{net}*. The crowd goes wild.', '{name}, *{prize} to 1*. The knight takes a bow.'],
      },
      vault: {
        ask: ['Five chests, *one holds 25 to 1*. No rattle, I checked.', 'Pick a chest. *They all creak the same.*', '{name}, *which one?* I always pick the wrong one.'],
        best: ['*25 to 1!* The best chest in the castle!', 'Gold to the brim! *+{net}!*', '{name}, *that\'s the one!* 25 to 1!'],
        worst: ['Modest: *{prize} to 1*. I can see the bottom.', 'Some gold, *lots of dust*. {prize} to 1.', '{name}, *{prize} to 1*. The keymaster sighs.'],
        done: ['A decent chest. *{prize} to 1.*', 'Lid up, *+{net}* in the pocket.', '{name}, *{prize} to 1*. Good nose.'],
      },
      dragon: {
        ask: ['You have *{now} to 1*. It sleeps through the next one {percent}% of the time.', 'Quiet... *{percent}%* it stays asleep.', '{name}, you have *{now}*. Reaching for {more}: {percent}%.'],
        deeper: ['*{now} to 1* in the bag. Next is {more}, asleep {percent}%.', 'It snores. *{percent}%* for {more} to 1. Or run.', '{name}, *{now}* in hand. {percent}% for one more.'],
        woke: ['*It woke up!* We keep what fell out on the way.', 'One eye open. *Run!*', '{name}, *run!* It knows our smell now.'],
        all: ['*THE WHOLE HOARD!* {prize} to 1! And it\'s still asleep!', 'Empty cave, *full bag*. +{net}!', '{name}! *Everything!* The dragon will come looking for you.'],
        left: ['On tiptoe, *with the bag*. {prize} to 1.', '{prize} to 1 and *no burns*. Classy.', '{name}, *{prize} to 1*. The dragon suspects nothing.'],
      },
      boost: ['The herald was right! *Times {times}*, +{net}!', '*Times {times}!* I love that trumpet.', '{name}, *times {times}!* Fortuna likes you.'],
      missed: ['An adventure! *Without your chip on it.* Ugh.', 'Trumpets blaring, *and the spot is empty*.', '{name}, *the adventure left without us*.'],
      win: ['Right where it should be. *+{net}.*', 'Fortuna winked. *+{net}.*', '*+{net}*. The wheel creaks approvingly.', '{name}, *+{net}*. Another spin?'],
      partial: ['A hit, *and still {net} down*.', 'Some came back, *the rest stayed on the wheel*.', '{name}, a hit, but *{net} down in total*.'],
      even: ['Break even. *The wheel got tired too.*', 'As much out *as in*.', '{name}, *break even*. Fortuna yawns.'],
      lose: ['Next door. *Fortuna fixes her veil.*', 'One nail *too far*.', 'Not here. *Nails have no heart.*', 'A miss. *The wheel remembers nothing.*', '{name}, *not that spot today*. Maybe the next one.'],
    },
  },
};

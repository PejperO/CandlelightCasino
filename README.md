# Candlelight Casino

A whole cosy pixel art casino in an old castle. Push the gate open, walk into the hall and take a seat: **blackjack,
European roulette, baccarat, casino hold'em, craps**, a **one-armed bandit** or a **wheel of fortune**. **Bolec**, a joker who knows
every odd in the house, sits next to you, does the maths and trash-talks you either way. In Polish and English.

### [▶ Play it at pejpero.com/CandlelightCasino](https://pejpero.com/CandlelightCasino)

Finished: it has a beginning, a middle, an ending and a lot of blackjack in between.

Free, with no ads, no accounts and nothing to install. Made for a computer with a mouse. It runs on a phone too, held on its
side, but that is a courtesy: the phone has [its own game](https://github.com/PejperO/BlackJack).

![Walking through the castle gate into the hall, then a win at the roulette table](images/play.gif)

## Eight games

![Blackjack, roulette, baccarat, casino hold'em, the one-armed bandit, the wheel of fortune and craps, each with Bolec's hints on, the bar, the tower and the oracle's table](images/tables.png)

Every game has a switch for hints. With hints on, Bolec stays by your side: the exact chances, what he would do,
and then what he thinks of what you did. With hints off it is just you and the dealer, and he only drops by when something
outrageous happens. The cheat sheet for the game is one click away in both cases.

| Game | House rules | House edge |
| --- | --- | --- |
| Blackjack | six decks, dealer stands on every 17, blackjack pays 3 to 2, double any two cards, split up to four hands | 0.4% of the bet |
| European roulette | one zero, every inside and outside bet, also on the lines between numbers | 2.7% of every chip |
| Baccarat | punto banco, eight decks, banker pays 1 to 1 minus 5%, tie pays 8 to 1 | 1.06% banker, 1.24% player, 14.4% tie |
| Casino hold'em | one deck, two cards and a flop, then call for twice the ante or fold, dealer plays from a pair of fours | about 2.2% of the ante |
| Craps | pass, don't pass, field and place numbers, odds up to three times the line | 1.41% pass, 1.36% don't pass, 0% odds, 1.5% to 6.7% numbers, 2.8% field |
| One-armed bandit | three reels, five lines, every line pays 1 to 200 times the whole bet | 4.3% of the bet |
| Wheel of fortune | 54 fields: 1, 2, 5, 8, 10 and three adventures that pay up to 250 to 1, a herald multiplies one field by 2 to 20 | 2.2% on the 8 to 9.7% on the 10 |
| The oracle, up in the tower | five cards from a crystal ball and one draw, pays from a pair of jacks up to 800 times the bet, full house 9, flush 6 | 0.46% of the bet |

These are the odds of a real casino at its best, with perfect play where there is anything to decide. The bandit and the wheel
are our own designs, and their cheat sheets print what every symbol and field gives back. The cards are shuffled before every
hand with a Fisher-Yates driven by `crypto.getRandomValues`, the dice, the ball, the reels and the wheel stop the same way, and nobody
cheats.
Your file even keeps the numbers to check it.

It is play money only: coins cannot be bought and win nothing.

## A beginning and an ending

You do not just open the casino, you turn up at its gate. A short intro shows how, and it can be skipped at any moment. There is an ending too, behind
the door that stands ajar in the hall. Bolec would rather you did not use it, and that is all this page will say about it. Your coins, badges and
everything else are safe, and the game goes on after the credits. If something odd happens on the way there, you probably did see it.

## Something to come back for

- **One wallet for the whole castle.** What you win at one table you can lose at the next.
- **Scratch cards** come every 21 rounds, wherever you play them. On average they give back more than the tables take from a
  sensible player, so the wallet grows while the odds stay honest.
- **60 badges**, from the first blackjack to a number that hits twice in a row. Each one pays 500 coins and makes the scratch
  cards a little bigger.
- **The guest card** gets a stamp and some coins when you first sit down each day. A break costs nothing.
- **A receipt** after every sitting: how it went, how much of it was luck, and a grade where there was anything to decide.
- **Bolec's shop** sells table cloths, card backs, cat coats and new outfits, and keeps a very expensive shelf behind a curtain. Every floor of the castle keeps its own cloths. They change the look and never the odds.
- **Bolec** has over a thousand lines in each language and remembers which ones you have heard.
- **Guests** come and go by the clock, bet, wander from table to table and cheer when you come back with a big win.
- **Seasons and holidays** come to the castle: snow, rain, pumpkins, a tree by the fireplace.
- **The bar** has three errands a day, a barman who knows every rumour in the castle, and drinks that bend luck for a few rounds.
  Each drink works once a day and one at a time, and the game shows every coin it adds or takes.
- **The tower** stands above the hall. A key bought once opens four tables and the oracle, with bets up to 5000, a view over the clouds and far nobler company.
- **Events** take over one table a week for three days, with a task, a prize and a pennant to collect.
- **A secret.** There is one. That is all you get.

When the coins run out, Bolec hands you a rescue card and you play on. There is no server either: everything the game
remembers, your name included, stays in your browser. To take it to another computer, save it to a sealed file at the bottom of the guest's
file and load it there.

![The receipt after a sitting, the guest's file and Bolec's shop](images/extras.png)

## Keys

| Key | What it does |
| --- | --- |
| `1` to `7` | sit down to a game in the hall, `1` to `4` pick a chip at the table |
| `8` | the bar |
| `9` | the tower, and back down |
| `0` | the door outside |
| `1` to `5`, `B` | at the oracle's table: hold a card, hold what Bolec would |
| `Space` or `Enter` | deal, spin, roll, pull the lever; on an empty table, the same bets as last time; hold it to go again and again |
| `W` | hints on or off |
| `T` | the cheat sheet |
| `Q` | leave the table and see the receipt |
| `Esc` | one step back, or skip a scene |

The moves at the tables have keys too, printed in the corner of each button.

## Where it is going

The game itself is complete, and from here on it gets fixes rather than features. For now it lives in the browser. The plan is the road Cookie Clicker took: a free page first, and later a desktop game that
works fully offline. Nothing in here needs a server, so the same files will run in both.

## Running it

There is nothing to install or build. Browsers load JavaScript modules only from a server, so start a small one with Node 22
or newer:

```bash
node tools/serve.mjs
```

On a real host the game also works offline after the first visit, and it can be installed from the browser.

Tests need no browser: they press the buttons of real scenes, frame by frame, and random players sit at every table.

```bash
node --test
```

A second check plays the game in headless Chrome and in WebKit, the engine behind Safari. The WebKit half needs a Mac with
the Xcode command line tools.

```bash
node tools/browser/check.mjs
```

## How it is made

Plain HTML, CSS and JavaScript modules with no dependencies. The game itself has no picture or sound files: graphics are
drawn in code on a small canvas of palette indices, 44 colours in 8 ramps, and sound and music are synthesised with Web
Audio. The odds are exact, not simulated: after a hold'em flop the game goes through every turn, river and dealer's hand,
about a million deals, before the cards stop moving.

| Folder | What is inside |
| --- | --- |
| `js/game` | rules, odds and Bolec's head, one folder per game |
| `js/scenes` | gate, hall, tables, receipt, file, shop, and the intro and the ending |
| `js/art`, `js/actors` | drawings and the things that move |
| `js/core`, `js/gfx` | screen, input, animation, sound, renderer |
| `js/i18n` | every line in Polish and English |
| `tests`, `tools` | tests, local server, icons and screenshots |
| `docs` | design notes and decisions, in Polish |

The pictures above come from the same code, run in Node with `node tools/assets.mjs`. Code comments are in Polish, and
[CHANGELOG.md](CHANGELOG.md) lists what is new.

## License

The source is open to read, but this is not open source. Look around, learn from it, clone it and play it at home.
Do not sell it, publish it anywhere else or reuse its parts, not even with credit. Companies may clone and run it to
assess the author's work when hiring. The exact terms are the [PolyForm Strict License with that one extra
permission](LICENSE).

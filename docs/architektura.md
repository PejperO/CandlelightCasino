# Architektura

| Katalog | Co robi |
| --- | --- |
| `js/gfx/` | paleta i `Surface`, czyli obraz z indeksów palety, bez dostępu do strony |
| `js/art/` | rysunki: czcionki, karty, figury, Bolec, krupierzy, żetony, przyciski, papiery, odznaki, logo; `art/hall/` to zamek z zewnątrz i sala, `art/tables/` to koło, sukna i tablice przy stołach |
| `js/actors/` | rzeczy, które żyją: karta na sprężynach, Bolec, krupier, kotka, świece |
| `js/core/` | ekran i skala, zegar i sprężyny, przyciski, Wstecz, dźwięk i muzyka, zapis, numer wersji |
| `js/game/` | wspólne: gość i portfel (`guest.js`), miejsce przy stole (`seat.js`), całe kasyno z jednego zapisu (`house.js`), posiedzenie, teczka (`ledger.js`), szafa, zdrapki |
| `js/game/<gra>/` | zasady, dokładne szanse, miejsce przy tym stole i `coach.js`, czyli co Bolec o tym myśli |
| `js/i18n/` | wszystkie teksty po polsku i angielsku; kwestie stołów w `*-tables.js`, bandyty i koła w `*-luck.js`, baru w `*-bar.js`, a kości w `*-craps.js` |
| `js/scenes/` | brama, recepcja, sala, podsumowanie, teczka, sklepik; `scenes/story/` to scenki, `scenes/tables/` to stoły i samouczek, `scenes/sheets/` to ściągi |
| `js/main.js` | pętla, przejścia za kurtyną, wejście |
| `js/dev.js` | skróty do testów, ładowane tylko na localhoście |
| `sw.js` | praca bez internetu |
| `icons/`, `images/` | ikony, obrazek do udostępniania, zrzuty i animacja, wszystko narysowane przez grę |
| `tests/` | testy w Node; `stage.js` to scena bez przeglądarki, w której test klika przyciski jak gracz |
| `tools/` | serwer, zapis do PNG i GIF, obrazki, lista modułów, ekonomia, głośność i `browser/`, czyli gra w prawdziwych przeglądarkach |

## Jak to płynie

`House` trzyma gościa (`Guest`: portfel, zdrapki, teczka, szafa) i po jednym `Seat` na stół. Portfel jest jeden, a każde miejsce
pamięta własną stawkę, przełącznik podpowiedzi, przerwane rozdanie i posiedzenie. Wynik jest gotowy i zapisany od razu, a scena tylko
go pokazuje: zamknięcie strony w połowie rozdania niczego nie psuje.

| Klasa | Kto po niej dziedziczy |
| --- | --- |
| `Seat` (`game/seat.js`) | `BetSeat`: jedna stawka (blackjack, hold'em, bandyta), `SpotSeat`: żetony na wielu polach, cofanie, powtórka, podwojenie (ruletka, bakarat, koło, kości) |
| `Felt` (`scenes/felt.js`) | sala przy stole, karty, efekty; na nim `Table` i `Shop` |
| `Table` (`scenes/table.js`) | przebieg gry, rada, ściąga, nagrody; po niej `StakeTable` (`tables/stake.js`) i `SpotTable` (`tables/spots.js`), a dalej konkretne stoły |
| `Sheet` (`scenes/sheet.js`) | ściąga każdej gry w `scenes/sheets/` |
| `Tower` (`scenes/tower.js`) i `Royal` (`scenes/royal.js`) | sala na wieży i domieszka, która z każdego stołu z sali robi stół na wieży: krupier, sukno, widok i tacka. Piętro (`floor`) decyduje o stawkach (`STAKES` w `game/seat.js`) i o osobnym zapisie stołu |
| `Papers` (`scenes/papers.js`) | podsumowanie i teczka |

- W blackjacku i hold'emie każde działanie `Round` zwraca listę zdarzeń (`card`, `turn`, `reveal`, `settle`), a stół pokazuje je po
  kolei według `STEPS`. W ruletce i bakaracie nikt niczego po drodze nie wybiera, więc `seat.play()` daje cały wynik naraz. U bandyty tak samo.
  W kościach `play()` to jeden rzut: runda trwa w `seat.round`, a monety schodzą z portfela przy każdym rzucie osobno (`paidFor`).
- Na kole `seat.play()` rozlicza liczby od razu, a obstawiona przygoda zostaje w `seat.trial` i czeka na `seat.choose()`. Scena ma wtedy fazę
  o nazwie przygody i rozwija nad stołem gobelin (`art/tables/trials.js`).
- Scena ma `enter(options)`, `leave()`, `resize(screen)`, `update(dt)`, `draw(surface, ui)`, `tap(x, y)` i `busy`, a gdy trzeba, też
  `drag`, `drop`, `hover`, `wheel`, `rush` (dotknięcie w trakcie animacji), `covered` (czy coś leży na wierzchu), `fold` (chowa to)
  i `exit` (Escape i Wstecz). Rytm klatek trzyma `core/pace.js`: zawsze co któreś odświeżenie ekranu, 60 na sekundę albo
  trochę więcej. Dopiero gdy przez dwie minuty nikt niczego nie dotknie i `busy` jest fałszem, pętla zwalnia do 30.
- `game.go('nazwa')` przechodzi za kurtyną, a `game.peek` i `game.step` bez niej: brama rysuje salę w otwartych drzwiach, zanim się
  w niej stanie.
- Przyciski to przezroczyste `<button>` nad płótnem. Scena woła `ui.button(...)` w każdej klatce i dostaje stan `{ hot, down }`,
  a wygląd rysuje sama. Dzięki temu działa klawiatura i czytnik ekranu. Wyjątek: linie między numerami w ruletce łapie płótno
  (`under` w `SpotTable`), bo przyciski zachodziłyby tam na siebie.
- `hold: true` przy przycisku znaczy, że trzymany klawisz naciska go raz za razem. Mają to tylko główne przyciski stołów. Klawisz, który
  zaczął od innego przycisku, trzeba najpierw puścić, więc Enter z sali nie rozda od razu przy stole.
- Podświetlenie w sali to `warm`: każde miejsce rozgrzewa się pod myszą przez ułamek sekundy i tak samo stygnie, a rysunek stołu jest
  gotowy w dwóch wersjach, zwykłej i jaśniejszej.
- Co Bolec powie, wybiera `coach.js` danej gry (temat i mina), a którą kwestię, `quip` w `js/i18n`: żadna nie wraca, póki nie padną
  wszystkie z tematu, a imię pada najwyżej co trzeci raz.
- Zdrapka, karta gościa i ściąga to nakładki należące do stołu. Dopóki leżą, stół rysuje się bez przycisków.
- Monety spoza kart daje `Guest`: `claim` (zdrapki), `sign` (karta gościa), `premium` (odznaki), `gift` (cokolwiek). Portfel zapisuje
  się od razu, a stół dogania go w `earned()`.
- `Ledger` dostaje każde skończone rozdanie. Odznakę daje `earn(id)`: trafia do `news`, skąd ogłasza ją stół, i do `unseen`, od którego
  świeci kropka w sali. Dzień do pieczątek i ratunkowych zdrapek to `gameDay()`, od 5 rano. Daty odznak są zwykłe.
- Wydarzenia: `game/bar/galas.js` to lista zadań w kolejności tygodni, a stan trzyma `Bar` (`gala`, `flags`). `herald()` woła sala przy wejściu,
  `event` mówi, czy coś trwa, `crown()` oddaje nagrodę. Nowe wydarzenie to wiersz w liście, tekst w `gala.list` i kolor proporca.
- Ustawienia: `core/prefs.js` trzyma je pod własnym kluczem, a panel `scenes/options.js` leży nad dowolną sceną. Pętla gry i `Stage` w testach
  rysują przez `options.over(scena, …)`: scena pod panelem rusza się dalej, ale jej przyciski dostają głuche `ui`. Ozdoby gasi `art/look.js`,
  więc rysunki dalej pytają tylko o `feast`.
- Zapis w pliku: `core/vault.js` szyfruje i pieczętuje, `core/files.js` rozmawia z przeglądarką (jako `game.files`, więc w testach da się
  go podmienić), a `Guest.pack`, `weigh` i `unpack` decydują, co wychodzi i co wolno wczytać. Pliki leżą u ludzi na dyskach, więc sposobu
  szyfrowania nie wolno już zmienić. Nowy musi mieć inny nagłówek, a stary ma się dalej otwierać. Zapis testera poznaje się po `Guest.tester`,
  a jego srebrny portfel i pieczątkę rysują `drawPurse` i `proof`.
- Czas gry liczy pętla w `main.js` i oddaje go `Ledger.spend()`. Do zapisu trafia co minutę i przy chowaniu strony, a gdy w drugiej karcie
  zapisał coś ktoś inny, ustępuje.
- Ozdoby: `Wardrobe` pamięta, co kupione, `art/styles.js` ma wzory, a `art/look.js` mówi, co widać teraz. Rysunki pytają o `look`
  w chwili malowania, więc wszystko, co trzymają na później, musi mieć wystrój w kluczu.
- Pory roku i święta: `game/calendar.js` mówi, co jest dziś, a `feast` w `art/look.js` trzyma to dla rysunków. Ozdoby są w `art/seasons.js`,
  a pogoda w `actors/weather.js`, po jednym obiekcie na okno. Dzień podmienia `?date=2026-12-31T23:50`, a w `look.mjs` opcja `--date`.
- Scenki przy stole są w `actors/skits.js`. Stół mówi w `acts`, które może zagrać, a `dev.skit('mouse')` puszcza jedną od razu.
- Scenariusze to funkcje `async` czekające na `Clock`. `clock.clear()` porzuca je razem ze sceną.
- `Screen` wybiera rozmiar piksela (`grid`) i przelicza dotknięcia na siatkę gry (`point`). Na telefonie trzymanym pionowo kładzie całą
  grę na bok (`turn`), więc sceny o niczym nie wiedzą.
- Na każdy krok do sali leży w historii przeglądarki jeden wpis i pilnuje ich `core/trail.js`: Wstecz cofa o krok, zamiast zamykać grę.
- Zapis to jeden wpis `casino-save` w pamięci przeglądarki i tylko `core/store.js` go dotyka. Osobno leżą `casino-said` (co Bolec już
  powiedział) i `casino-sound`. Wszystko, co wraca z zapisu, przechodzi kontrolę w `restore`, `Session` i `Round.from`.
- Wyjątek w pętli albo w scenariuszu łapie `recover` w `main.js` i stawia scenę od nowa z zapisu, a gdy stół nie wstaje, wraca do sali.
- `sw.js` czyta listę plików z `index.html`, w tym `modulepreload`. Nową wersję pobiera w całości kilka sekund po otwarciu gry
  i podmienia komplet naraz, a strona wczytuje ją przy najbliższym powrocie do sali.

## Dodawanie rzeczy

**Nowy stół**, po kolei:

1. `js/game/<gra>/`: zasady bez strony i losu z zewnątrz, dokładne szanse, `seat.js` na `BetSeat` albo `SpotSeat`, `coach.js`.
2. Wpis w `SEATS` (`house.js`) i `GAMES` (`ledger.js`), a w `ledger.js` metoda o nazwie gry, która zwraca jej odznaki.
3. `js/scenes/tables/<gra>.js` na `StakeTable` albo `SpotTable` i ściąga w `scenes/sheets/`.
4. Wpis w `scenes/index.js`, w `STEPS` (`core/trail.js`) i w `RIG` (`dev.js` i `tests/stage.js`), herb w `CRESTS` (`summary.js`) i wiersz w `ROWS` (`rows.js`).
5. Stół w sali: rysunek w `art/hall/tables.js` (to, co stołem nie jest, w `art/hall/stands.js`), miejsce w `scenes/hall.js`, krupier w `art/dealer.js`.
   Gra bez stołu (bandyta) ma `tableless`: maluje swoje miejsce sama w `paint` i nie słucha sukien ze sklepiku. Krupier siedzi na środku ekranu,
   chyba że układ poda `host`.
6. Teksty w obu językach, zasady w `docs/gry.md`, test zasad i losowy gracz (`tests/random-<gra>.test.js`), runda w `check.mjs`.

**Scenka** to klasa na `Film` (`scenes/story/film.js`), a jej scenariusz to jedna funkcja `play()`:

- `cutTo('drawX')` zmienia ujęcie, `to(nazwa, wartość, ms)` płynnie przesuwa którąś z wartości ujęcia, `line()` to kwestia Bolca, `own()` gracza,
  a `choose()` czeka na przycisk. Pominięcie gasi zegar, więc reszta scenariusza po prostu nie nadchodzi.
- Pola sceny nie mogą się nazywać jak jej metody ani jak to, o co pyta pętla gry (`drop`, `hover`, `tap`). Raz już się tak stało.
- Rysunki są w `art/story/`, a kwestie w `story` (`i18n/*-story.js`): tu nic się nie losuje, każda ma swoje miejsce.
- Do następnej sceny idzie się przez `game.cut()`: bez kurtyny, a stary obraz rozsypuje się punkt po punkcie.
- Nowa scenka musi trafić do `FILMS` w `main.js`, żeby nowa wersja gry nie wczytała się w połowie filmu.
- Stan historii to `guest.story` (`game/story.js`). `story.once(id)` pilnuje tego, co ma się zdarzyć raz: oddaje prawdę tylko za pierwszym razem i od razu
  to zapisuje. Krótkie widoki ze środka historii są w `scenes/story/glimpse.js` i same wiedzą, dokąd potem iść.

**Bar** to `scenes/bar.js`, a jego stan i reguły są w `game/bar/` i u gościa (`guest.bar`).

- **Zlecenie**: wiersz w `QUESTS` (`game/bar/quests.js`) i tekst w `bar.quests`. Postęp liczy się z tego samego zapisu rozdania, który dostaje
  historia (`Seat.finish`), więc stół o zleceniach nic nie wie.
- **Napój**: wiersz w `DRINKS` (`game/bar/drinks.js`), rysunek w `art/tavern.js`, teksty w `bar.drinks`, `say.bar.drinks` i `say.glass`. Stół woła `pour()` na
  początku rundy i losuje przez `fate()`, a dopłatę albo stratę dolicza `finish()`. Napój, który zmienia szanse, ma `odds: true` i nie
  wchodzi do statystyk uczciwości.
- **Tabliczki nad stołem** (odznaka, napój, gotowe zlecenie) idą po kolei przez `plates` w `scenes/table.js`.

- **Kwestia Bolca**: dopisz ją do tematu w obu językach. Testy pilnują kluczy, znaków i długości. `{name}` to imię w mianowniku, a każdy
  temat ma mieć kwestie z imieniem i bez.
- **Dźwięk**: funkcja w `SOUNDS` (`core/audio.js`), potem `audio.play('nazwa', wartość)` i pomiar w `tools/loudness.js`.
- **Plik w `js/`**: po dodaniu albo usunięciu `node tools/modules.mjs`, bo z tej listy korzysta też praca bez sieci.
- **Gość w sali**: rysunek z przodu i z tyłu w `art/patrons.js`. Zachowanie jest wspólne (`actors/patrons.js`), a kto kiedy przychodzi, liczy zegar
  (`game/crowd.js`). Miejsca i dojścia do nich (`seats`, `way`) są w układzie sali. Kolejność rysowania wynika z tego, gdzie kto ma stopy.
- **Odznaka**: nazwa w `BADGES` i warunek w `ledger.js`, rysunek w `art/badges.js`, tekst w `badges`. Rzędy po sześć mają być pełne.
  Potem `node tools/economy.mjs`, bo każda to monety.
- **Rzecz do sklepiku**: wzór w `art/styles.js` (z ceną od 9 000 trafia na górną półkę, a jej rysunki są w `art/luxury.js`), cena w `SHELVES` (`game/wardrobe.js`), nazwa w `shop.items` i kwestia w `say.shop`. Sukna na inne piętra to osobne półki (`ANNEX`): każda ma też kolor nadruku w `INKS`,
  a w sklepiku pojawia się dopiero, gdy ktoś to piętro zna (`guest.shelves`).

## Wymuszanie sytuacji

Na localhoście w konsoli jest `dev`, a to samo działa z adresu:

- `dev.next('A♠ 10♥ K♦ 7♣')`: następne rozdanie z tych kart, w kolejności rozdawania. W ruletce `dev.next('17')` to numer,
  u bandyty `dev.next('crown')` to trzy korony w środku, a na kole `dev.next('n5 x10')` to pole i mnożnik herolda. W kościach `dev.next('4-2', '7')` to dwa kolejne rzuty.
- `?go=roulette&hints=1&balance=1000&bet=50&played=20&tickets=1&lang=en&name=Ola`, a `go` to nazwa sceny z `scenes/index.js`.
  Puste `&name=` to gość, który nie chciał się przedstawić.
- `dev.go('summary', { name: 'holdem' })`, `dev.set({ balance: 5 })`, `dev.reset()`.
- `dev.offline(true)` włącza na localhoście pracę bez sieci, a `dev.offline(false)` ją sprząta.

Kolejność kart: blackjack gracz, krupier, gracz, krupier zakryta; bakarat gracz, bank, gracz, bank, potem trzecie; hold'em dwie gracza,
dwie krupiera, trzy wspólne i dwie ostatnie.

Bez przeglądarki: `node tools/look.mjs roulette --size 1920x1080 --hints --press red --press deal --wait 9 --scale 3 --out plik.png`.
Opis wszystkich opcji jest na górze pliku.

## Sprawdzanie

| Polecenie | Co sprawdza |
| --- | --- |
| `node --test` | zasady, szanse, teksty, układ na ekranach z `tests/devices.js`, rozdania przy każdym stole i przejścia między scenami; około 20 sekund |
| `node tools/browser/check.mjs` | to, czego Node nie zobaczy: mysz, klawiaturę, dotyk, dźwięk, Wstecz, awarie, nową wersję i pracę bez sieci w Chrome oraz w silniku Safari; około minuty |
| `node tools/economy.mjs` | jak rośnie portfel przy każdym stole i po ilu dniach stać na sklepik; po zmianie nagród, cen albo zasad |
| `tools/loudness.js` | głośność każdego dźwięku i muzyki; instrukcja w pliku |

- Testy i obrazki do README mają ustawiony dzień, bo inaczej w grudniu wyglądałyby inaczej niż w maju.
- Testy długie są rozbite na osobne pliki, bo Node puszcza pliki równolegle. Nowe długie dokładaj tak samo.
- Losowy gracz podaje swoje ziarno. `SEED=123 node --test tests/random-holdem.test.js` powtarza tę samą partię, a `ROUNDS=300` gra dłużej.
- `check.mjs` przyjmuje nazwę przeglądarki i sprawdzenia (`chrome roulette`), a z `--shots folder` zapisuje zrzuty.
- Między stuknięciem a dołożeniem wpisu do historii test nie może nic czytać ze strony: w WebKit zaciera to ślad dotknięcia.
- Wbudowana przeglądarka aplikacji Claude nie rejestruje `sw.js`. Pracę bez sieci sprawdza się w prawdziwym Chrome.
- `tools/serve.mjs` podaje stronę bez `modulepreload`, żeby po zmianie w kodzie wystarczyło odświeżyć. `--live` zachowuje się jak
  GitHub Pages.

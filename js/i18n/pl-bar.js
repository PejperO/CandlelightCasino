/* Teksty baru: karta napojów, zlecenia, plotki barmana i to, co Bolec o tym wszystkim sądzi. */
export const plBar = {
  hall: { bar: ['BAR', 'zlecenia, plotki, napoje'], barLabel: 'Bar: zlecenia, plotki i napoje', open: 'OTWARTE' },
  bar: {
    title: 'Bar', board: 'ZLECENIA', gossip: 'Zagadaj do barmana',
    order: 'WYPIJ ZA {price}', free: 'WYPIJ', gratis: 'gratis', treat: 'POSTAW ZA {price}', gone: 'JUTRO ZNOWU', busy: 'NAJPIERW DOPIJ', pay: 'ODBIERZ', owed: 'zaległe',
    itemLabel: '{name}, {price} monet', payLabel: 'Odbierz zapłatę: {sum} monet', left: 'jeszcze {left}', ready: 'ZLECENIE GOTOWE', reward: '{sum} monet czeka w barze',
    glassLabel: 'Działa napój: {name}, {left}',
    /** Karta napojów: [nazwa, co robi]. Klucze jak w game/bar/drinks.js. */
    drinks: {
      royal: ['KRÓLEWSKI GRZANIEC', 'W trzech najbliższych rozdaniach blackjacka twoja pierwsza karta to figura.'],
      shield: ['KUFEL RYCERZA', 'Tarcza na najbliższą przegraną: do {cover} monet wraca do portfela.'],
      dragon: ['SMOCZA KREW', 'Przez pięć rund wygrane są o połowę większe. Przegrane też.'],
      clover: ['ELIKSIR Z KONICZYNY', 'W następnej rundzie los próbuje dwa razy i zostaje to, co lepsze dla ciebie.'],
      mead: ['MIÓD BARTNIKA', 'Przez osiem rund każda wygrana daje ekstra {honey} monet, wszystko jedno, za ile grasz.'],
      owl: ['SOWIA NALEWKA', 'W pięciu najbliższych rozdaniach blackjacka widać róg zakrytej karty krupiera.'],
      echo: ['WINO Z ECHEM', 'Najbliższa wygrana wraca echem: jeszcze raz tyle samo, najwyżej {echo} monet.'],
      moon: ['KSIĘŻYCÓWKA', 'Barman leje na ślepo. Zadziała jak jeden z innych napojów, a który, to niespodzianka.'],
      water: ['WODA ZE STUDNI', 'Nic nie robi i nic nie kosztuje. Zmywa za to działanie każdego napoju.'],
      round: ['KOLEJKA DLA SALI', 'Cały zamek pije za twoje zdrowie, a goście chodzą z kuflami do rana. Szans nie zmienia.'],
    },
    /** Zlecenia. Klucze jak w game/bar/quests.js, {n} to ile razy, {sum} to próg. */
    quests: {
      rounds: 'Zagraj {n} rund, gdzie chcesz', wins: 'Wygraj {n} rund, gdzie chcesz', run: 'Wygraj {n} razy z rzędu', big: 'Wygraj naraz co najmniej {sum}', tour: 'Zagraj w {n} różne gry',
      double: 'Blackjack: wygraj po DOUBLE', natural: 'Blackjack: traf blackjacka', beat: 'Blackjack: wygraj {n} rozdań', neat: 'Blackjack: {n} dobrych ruchów z rzędu',
      red: 'Ruletka: wygraj {n} razy na czerwonym', black: 'Ruletka: wygraj {n} razy na czarnym', dozen: 'Ruletka: traf {n} razy tuzin lub kolumnę', inner: 'Ruletka: traf numer, parę, rząd lub czwórkę',
      banker: 'Bakarat: wygraj {n} razy z bankiem', player: 'Bakarat: wygraj {n} razy z graczem',
      pairs: "Hold'em: wygraj, mając dwie pary albo lepiej", brave: "Hold'em: wygraj {n} rozdania", humble: "Hold'em: spasuj {n} razy, to też sztuka",
      pulls: 'Bandyta: wygraj {n} razy', lines: 'Bandyta: traf dwie linie naraz',
      trial: 'Koło: przeżyj jedną przygodę', turns: 'Koło: wygraj {n} razy',
    },
  },
  /** Wydarzenia tygodnia, [nazwa, zadanie]. Klucze jak w game/bar/galas.js. */
  gala: {
    ready: 'WYDARZENIE ZALICZONE', done: 'ZADANIE WYKONANE!', sign: 'wydarzenie: {have} z {goal}', open: 'Pokaż wydarzenie', back: 'Wróć do zleceń', days: 'jeszcze {n} dni', last: 'ostatni dzień', over: 'Już po zabawie. W przyszłym tygodniu następna, przy innym stole.',
    list: {
      roulette: ['NOC ZŁOTEJ KULI', 'Ruletka: wygraj {n} razy'], craps: ['TURNIEJ NA BECZCE', 'Kości: traf punkt {n} razy, grając na linii'], blackjack: ['TURNIEJ RYCERSKI', 'Blackjack: wygraj {n} rozdań'],
      fortune: ['WIELKI JARMARK', 'Koło: wygraj {n} razy'], holdem: ['NOC MUSZKIETERÓW', "Hold'em: wygraj {n} rozdań"], bandit: ['GORĄCZKA ZŁOTA', 'Bandyta: wygraj {n} razy'], baccarat: ['BAL U HRABIEGO', 'Bakarat: wygraj {n} rozdań'],
    },
  },
  badges: {
    bar: ['SWÓJ CZŁOWIEK', 'Wizyt w barze: {n}. Barman zna już twój krok.'],
    errand: ['ZŁOTA RĄCZKA', 'Zapłaconych zleceń: {n}. Barman poleca dalej.'],
    drinks: ['CAŁA KARTA', 'Każdy napój, który coś robi, spróbowany choć raz.'],
    rumours: ['DOBRE UCHO', 'Wysłuchanych plotek: {n}. Połowa to nawet prawda.'],
    round: ['KRÓL WIECZORU', 'Kolejka dla całej sali. Zamek długo to zapamięta.'],
    fine: ['GÓRNA PÓŁKA', 'Coś zza kotary w sklepiku. Ceny lepiej nie pytać.'],
    jackpot: ['CAŁA PULA', 'Bandyta oddał wszystko, co zebrał od całego zamku.'],
    collector: ['CAŁA SZAFA', 'Wykupiona cała zwykła półka. Bolec poleciał na urlop.'],
  },
  say: {
    /** Sowia nalewka: zakryta karta krupiera przestaje być tajemnicą. */
    owl: {
      move: ['Pod spodem *{hole}*. Czyli {best}.', 'Ma tam *{hole}*. *{best}* i nie ma o czym gadać.', 'Widzę *{hole}*. Tabela na bok, *{best}*.', '{name}, tam leży *{hole}*. Więc *{best}*.'],
      yes: ['Widać dychę! *Bierz ubezpieczenie*, raz w życiu.', '{name}, tam *jest dycha*. Dziś polisa ma sens.'],
      no: ['Dychy tam *nie ma*. Szkoda monet.', '{name}, *czysto pod spodem*. Odpuść polisę.'],
    },
    hall: {
      gala: ['W zamku święto: {party}! *Zadanie wisi w barze.*', '{party}. Szukaj stołu *z chorągiewkami*.', '{name}, mamy {party}! *Tylko trzy dni.*'],
      crown: ['{party} zaliczone! *Barman ma coś dla ciebie.*', '{name}, zadanie zrobione. *Biegiem po nagrodę!*'],
      guests: [
        'Dziś mamy *towarzystwo*. Nie karmić.', 'Goście jak goście. *Połowa liczy na cud*, reszta na mnie.', 'Ten w hełmie *przegrał łódź*. Wraca jutro po wiosła.', 'Ten z dziobem to *lekarz*. Nikt nie pytał, od czego.',
        'Czarodziej mówi, że zna wynik. *Zawsze po fakcie.*', '{name}, goście *już się oglądają*. Uśmiech!',
      ],
      cheers: ['Słychać? *To za ciebie piją!*', 'Cała sala *widziała tę wygraną*. Kufle w górę!', '{name}, *piją twoje zdrowie!* Nie za twoje, spokojnie.'],
    },
    bar: {
      crown: ['*+{total}* i proporzec do kolekcji! *Cały zamek patrzy.*', '{name}, *+{total}* i proporzec! Chorągiewki wracają do kufra.'],
      first: ['Bar *otwarty!* Zlecenia na tablicy, plotki u barmana.', '{name}, bar *otwarty!* Klikaj barmana, on wie wszystko.'],
      hello: [
        'Co podać? *Ja nie nalewam*, ja doradzam.', 'Tablica świeża *co rano od piątej*.', 'Barman mało mówi, *ale dużo słyszy*.', 'Każdy napój *raz dziennie*. Regulamin zamku.',
        'Zlecenia płacą lepiej *niż większość stołów*.', '{name}, *to co zwykle?* Czyli rada i woda.',
      ],
      ready: ['Zlecenie zrobione! *Barman odlicza monety.*', 'Na tablicy coś *świeci*. To twoje monety.', '{name}, *zapłata czeka*. Tablica, po prawej.'],
      owed: ['Barman pamięta: *+{total}* za wczoraj.', 'Zaległa zapłata, *+{total}*. Tu się nie oszukuje.', '{name}, *+{total}* z poprzednich dni.'],
      paid: ['*+{total}!* Robota zrobiona, robota zapłacona.', '*+{total}* za fatygę. Uczciwy zamek.', '*+{total}!* Barman aż się uśmiechnął. Chyba.', '{name}, *+{total}*. Prosto z beczki.'],
      all: ['*+{total}* i zdrapka! Tablica *cała skreślona*.', '{name}, *+{total}* i zdrapka za komplet!'],
      drinks: {
        royal: ['Grzaniec. *Król na dzień dobry*, dalej radź sobie.', 'Grzaniec, {name}. *Figura gwarantowana.* Reszta nie.'],
        shield: ['Kufel z tarczą. *Jedna wpadka na koszt zamku.*', 'Kufel, {name}. *Zbroja na portfel.*'],
        dragon: ['Smocza krew. *Piecze w obie strony.*', 'Smocza krew, {name}. *Dla odważnych.* Ja wolę kakao.'],
        clover: ['Koniczyna. *Los rzuca dwa razy.* Raz w życiu dziennie.', 'Koniczyna, {name}. *Stawiaj grubo*, bo to jedna runda.'],
        mead: ['Miód. *Po trochu do każdej wygranej.*', 'Miód, {name}. *Dla cierpliwych.* Pszczoły też były.'],
        owl: ['Sowia nalewka. *Widać w niej to, czego nie widać.*', 'Sowia, {name}. *Krupier udaje, że nic nie wie.*'],
        echo: ['Wino z echem. *Wygrana odbije się od ścian.*', 'Z echem, {name}. *Wygrana, wygrana!* Słychać?'],
        moon: ['Księżycówka. *Nawet barman nie wie, co to.*', 'Księżycówka, {name}? *Loteria w szklance.*'],
        water: ['Woda. *Też napój.* Bez przygód.', 'Woda, {name}. *Studnia ma swoje lata.*'],
        round: ['Kolejka dla sali? *To się nazywa gest!*', 'Kolejka, {name}? *Zamek będzie śpiewał.*'],
      },
      gulp: ['Do dna! *Teraz do stołu.*', 'Smakowało? *Zobaczymy przy stole.*', 'Na zdrowie! *Działa od następnej rundy.*', 'No to *chlup*. Barman kiwa z uznaniem.', '{name}, *na zdrowie!* Teraz do stołu.'],
      water: ['Orzeźwiające. *I po wszystkim.*', 'Woda. *Zmyła nawet magię.*', '{name}, *szalona noc*, nie ma co.'],
      moon: ['I co to było? *{drink}!* Tak smakuje przypadek.', '{name}, trafiło się: *{drink}!* Na zdrowie.'],
      cheers: ['Kolejka dla wszystkich! *Słychać aż w wieży.*', '{name}, *zamek pije twoje zdrowie!*'],
      gone: ['Ten już dziś był. *Jutro naleje znowu.*', 'Raz dziennie. *Barman jest nieugięty.*', '{name}, *co za dużo*, to do jutra.'],
      busy: ['Jeden napój naraz. *Najpierw dopij tamten.*', 'Tego się nie miesza. *Woda zmywa, jakby co.*', '{name}, *nie mieszaj*. Krupier też tak mówi.'],
      short: ['Trochę *brakuje monet*. Woda jest za darmo.', '{name}, *na to nie starczy*. Zlecenia płacą.'],
      poke: ['Barman nie lubi *szturchania*. Ja też nie.', '{name}, *łapki przy sobie*.'],
      /** Barman. Szeptem, bez uśmiechu. */
      gossip: [
        'W bandycie siedzi dziś *{pool}* monet. Nie ode mnie to wiesz.', 'Rycerz od ruletki *nie zdejmuje hełmu*. Mówi, że to przez włosy.', 'Remis w bakaracie płaci 8 do 1. *Za to zamek ma nowy dach.*',
        'Bank wygrywa częściej niż gracz. *O włos, ale co wieczór.*', 'Kto bierze ubezpieczenie, ten *funduje mi urlop*.', 'Pod kołem znaleźli kiedyś *szesnaście zer*. Nikt się nie przyznał.',
        'Kotka zna wszystkie karty. *Pogłaszcz, i tak nie powie.*', 'Smok na kole ma lekki sen. *Trzeci worek to już chciwość.*', 'Bolec mówi, że jest tu od zawsze. *Rachunek ma od środy.*',
        'Trzy zlecenia jednego dnia i *dorzucam zdrapkę*. Taki zwyczaj.', 'Krupier od kart musi stać na 17. *W domu też.*', 'Ósemki się rozdziela. *Babcia i matematyka są zgodne.*',
        'Wieczorem bandyta *je najwięcej*. W zamku tłok, a on ma apetyt.', 'Ktoś przegrał tu but. *Lewy.* Wrócił po niego i przegrał prawy.', 'Nocny stróż nie lubi, gdy w sali jest *całkiem ciemno*. Nie mówi czemu.',
        'Gorących numerów nie ma. *Kulka nie pamięta.* Ja pamiętam.', 'Pióro na kapeluszu? *Z pawia, który blefował.*', 'Ten w kapturze liczy do dziewięciu. *Dalej nie musi.*',
        "Krupier od hold'ema bez pary czwórek *nawet nie wstaje*.", 'Na grzańcu siedział tu król. *Prawdziwy.* Nie dopłacił.', 'Woda ze studni *zmywa każdy napój*. I niektóre wspomnienia.',
        'Zorza za kotarą u Bolca *rusza się*. Sprawdzałem na trzeźwo.', 'Pas to też ruch. *Najtańszy, jaki mamy.*', 'Najlepszy gość tej sali *wstał od stołu*. Raz. Wspominamy go.',
        'Dama od koła *ograła smoka w kości*. Stąd ten welon.', 'Rosół? *Jutro będzie.*', 'Pytał o ciebie ktoś, {name}. *Nie z tego piętra.*', 'Twoje krzesło, {name}, *jest zawsze ciepłe*. Nie wiem od kogo.',
      ],
    },
    /** Kieliszek na stole: przypomnienie, co działa i jak długo. */
    glass: {
      royal: ['Grzaniec działa: *figura na start*, {left}.', '{name}, *figura na start*, {left}.'],
      shield: ['Tarcza czeka na *pierwszą przegraną*.', '{name}, tarcza *czeka na wpadkę*. Oby się nudziła.'],
      dragon: ['Smocza krew: *połowa więcej* w obie strony, {left}.', '{name}, *smok w żyłach*, {left}.'],
      clover: ['Koniczyna: los rzuci *dwa razy*. Stawiaj z sensem.', '{name}, *następna runda* z koniczyną.'],
      mead: ['Miód działa: *coś ekstra* do każdej wygranej, {left}.', '{name}, *miód w portfelu*, {left}.'],
      owl: ['Patrz na *róg zakrytej karty*, {left}.', '{name}, *sowa widzi wszystko*, {left}.'],
      echo: ['Echo czeka na *najbliższą wygraną*.', '{name}, *wygraj coś dużego*. Echo to powtórzy.'],
      idle: ['Ten napój działa *przy blackjacku*. Tu tylko ładnie wygląda.', '{name}, to szkło czeka *na blackjacka*.'],
    },
  },
};

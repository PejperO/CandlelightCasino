/* Teksty sali i trzech nowych stołów. Reszta, razem z blackjackiem, leży w pl.js, a index.js składa to w jedną książkę. */
export const plTables = {
  ui: {
    title: 'Casino The Game | PejperO',
    enter: 'kliknij, żeby wejść', touch: 'dotknij, żeby wejść',
    presents: 'przedstawia', ready: '{name}, wrota otwarte',
    back: 'DO SALI', hallLabel: 'Wróć do sali',
    helped: ['Z BOLCEM', 'liczy procenty i podpowiada'], wild: ['NA ŻYWIOŁ', 'czysta gra, zero litości'],
    undo: 'Cofnij ostatni żeton', wipe: 'Zdejmij wszystko ze stołu', twice: 'Podwój wszystko, co leży', repeat: 'Połóż to samo, co ostatnio',
    pick: 'Żeton za {value}', spot: '{spot}, leży {sum}', empty: '{spot}, pusto',
    spin: 'KRĘCIMY', spinLabel: 'Zakręć kołem za {bet}', placed: 'na stole', turn: 'KARTY', turnLabel: 'Rozdaj za {bet}',
    ante: 'Ante {bet}, na całe rozdanie {all}',
  },
  hints: { onLabel: 'Podpowiedzi Bolca są włączone. Wyłącz', offLabel: 'Podpowiedzi Bolca są wyłączone. Włącz' },
  games: { blackjack: 'Blackjack', roulette: 'Ruletka', baccarat: 'Bakarat', holdem: 'Casino hold\'em' },
  hall: {
    title: 'SALA',
    /** [nazwa, dopisek]. {min} i {max} to stawki przy stole. */
    blackjack: ['BLACKJACK', 'stawki {min}-{max}'], roulette: ['RULETKA', 'europejska, jedno zero'], baccarat: ['BAKARAT', 'gracz, bank albo remis'], holdem: ['CASINO HOLD\'EM', 'ante od {min}'],
    bar: ['BAR', 'jeszcze nieczynny'], shop: ['SKLEPIK BOLCA', 'ozdoby za monety'], folder: ['KSIĘGA GOŚCI', 'twoje odznaki i liczby'], fire: ['KOMINEK', 'dorzuć albo zgaś'],
    held: 'rozdanie czeka', news: 'coś nowego!',
    enterLabel: 'Usiądź do gry: {game}', barLabel: 'Bar. Jeszcze nieczynny', fireLabel: 'Kominek',
    closed: 'NIECZYNNE',
  },
  banner: {
    zero: ['ZERO!'], straight: ['NUMER', 'TRAFIONY!'], player: ['GRACZ!'], banker: ['BANK!'], tie: ['REMIS!'], nothing: ['PUDŁO'],
    flush: ['KOLOR!'], full: ['FULL!'], quads: ['KARETA!'], straightFlush: ['POKER!'], royal: ['POKER', 'KRÓLEWSKI!'], fold: ['PAS'], idle: ['KRUPIER', 'NIE GRA'],
    cellar: ['KRYPTA'],
  },
  roulette: {
    title: 'RULETKA', sub: 'europejska, jedno zero', board: 'ostatnio',
    low: '1-18', high: '19-36', even: 'PARZ', odd: 'NIEPARZ', red: 'CZERWONE', black: 'CZARNE', dozen: ['1-12', '13-24', '25-36'], column: '2 DO 1',
    bets: 'proszę obstawiać', closed: 'koniec stawek', covers: 'pokrywa {n} z 37', pays: 'płaci {n} do 1', best: 'najwięcej +{sum}',
    /** Pole dla czytnika ekranu i dymka nad myszą. */
    spots: {
      number: 'numer {a}', split: 'para {list}', street: 'rząd {list}', corner: 'cztery {list}', line: 'dwa rzędy {list}', dozen: 'tuzin {list}', column: 'kolumna {n}',
      low: 'małe 1-18', high: 'duże 19-36', even: 'parzyste', odd: 'nieparzyste', red: 'czerwone', black: 'czarne',
    },
    spinning: 'Kulka leci.', fell: 'Wypadło {number}, {color}.', colors: { red: 'czerwone', black: 'czarne', green: 'zero' },
  },
  baccarat: {
    title: 'BAKARAT', player: 'GRACZ', banker: 'BANK', tie: 'REMIS', road: 'ostatnie rozdania', pays: { player: '1 do 1', banker: '1 do 1, minus 5%', tie: '8 do 1' },
    chance: 'szansa {percent}%', odds: '{percent}%', natural: 'NATURAL', third: 'trzecia karta',
    spots: { player: 'gracz, płaci 1 do 1', banker: 'bank, płaci 1 do 1 minus pięć procent', tie: 'remis, płaci 8 do 1' },
    result: 'Gracz {a}, bank {b}.',
  },
  holdem: {
    title: 'CASINO HOLD\'EM', ante: 'ANTE', call: 'CALL', house: 'krupier gra od pary czwórek', idle: 'krupier nie gra', table: 'ante płaci',
    fold: ['PAS', 'ante przepada'], go: ['CALL', 'dokładasz {cost}'],
    view: 'Masz {cards}, na stole {board}.', mine: 'ty: {hand}', his: 'krupier: {hand}',
  },
  /** Układy od najsłabszego. */
  hands: {
    less: 'strit i niżej', high: 'wysoka karta', pair: 'para', twoPair: 'dwie pary', trips: 'trójka', straight: 'strit', flush: 'kolor', full: 'full', quads: 'kareta', straightFlush: 'poker', royal: 'poker królewski',
  },
  cellar: { title: 'KRYPTA', back: 'UCIEKAM', hello: ['Nareszcie.', 'Siadaj.', 'Witaj.', 'Bliżej.'], pick: ['Wybieraj.', 'Który?', 'Śmiało.'] },
  summary: {
    guest: '{name} w PejperO CASINO', wagered: 'postawione', edge: 'marża kasyna', spots: 'pola: {n}, za {sum}', fold: 'pas', folded: 'PAS za wcześnie, tu się sprawdza', called: 'CALL bez kart, lepszy był PAS',
    fate: { lucky: 'FARCIARZ', unlucky: 'PECHOWIEC', even: 'NA ZERO' },
  },
  sheet: {
    openLabel: 'Ściąga: zasady, wypłaty i szanse', lesson: 'SAMOUCZEK', lessonLabel: 'Samouczek blackjacka od zera',
    roulette: {
      title: 'ŚCIĄGA: RULETKA', head: ['zakład', 'pól', 'szansa', 'płaci'],
      rows: { number: 'jeden numer', split: 'dwa sąsiednie', street: 'rząd trzech', corner: 'cztery w kwadracie', line: 'dwa rzędy', dozen: 'tuzin', column: 'kolumna', even: 'kolor, parzyste, połówki' },
      where: 'Liczba na żetonie: tyle numerów obejmuje w tym miejscu.',
      how: 'JAK GRAĆ', notes: [
        'Wybierz żeton, a potem pole. Na linii między numerami leży zakład na dwa, a na skrzyżowaniu na cztery.',
        'Kulka wpada w jedną z 37 kieszeni. Każda ma tyle samo szans, w każdym rzucie.',
        'Zero nie jest ani czerwone, ani czarne. To z niego żyje kasyno: 2,7% z każdego zakładu.',
        'Koło nie ma pamięci. Dziesięć czerwonych z rzędu niczego nie zmienia.',
      ],
    },
    baccarat: {
      title: 'ŚCIĄGA: BAKARAT', head: ['zakład', 'wygrywa', 'płaci', 'marża'], third: 'BANK Z DWÓCH KART', draws: 'dobiera, gdy trzecia karta gracza to',
      any: 'zawsze', none: 'nigdy',
      how: 'JAK GRAĆ', notes: [
        'Obstawiasz, kto będzie bliżej 9. Kart nie rozgrywa nikt, wszystko robią zasady.',
        'As to 1, figury i dychy 0, a z sumy liczy się ostatnia cyfra: 7 i 8 to 5.',
        '8 albo 9 z dwóch kart to natural i koniec. Inaczej gracz dobiera przy 0-5.',
        'Przy remisie zakłady na gracza i bank wracają.',
      ],
    },
    holdem: {
      title: 'ŚCIĄGA: HOLD\'EM', head: ['układ', 'ante płaci'], rest: 'słabszy układ', plan: 'KIEDY CALL', fold: 'Nic z tej listy? PAS.',
      yes: ['para albo lepiej z twoją kartą', 'cztery do koloru albo strita', 'własna dycha, figura albo as', 'para na stole i twoja karta od 9'],
      how: 'JAK GRAĆ', notes: [
        'Ante, dwie karty dla ciebie i trzy na stół. CALL to dwa ante więcej, PAS oddaje ante.',
        'Z siedmiu kart liczy się najlepsza piątka. Krupier gra od pary czwórek.',
        'Nie gra? Ante płaci, a CALL wraca.',
      ],
    },
  },
  folder: {
    title: 'KSIĘGA GOŚCI', tables: 'STOŁY', zero: 'zera w ruletce', bank: 'wygrane banku', plays: 'krupier gra w hold\'emie',
    why: 'Karty i kulkę losuje generator, którego przeglądarki używają do szyfrów.',
    facts: [
      'Monety są na niby. Nie da się ich kupić ani wypłacić, a u Bolca wydaje się je tylko na ozdoby. Szans nie zmieniają.',
      'Bez reklam, kont i ciasteczek. Gra niczego nie wysyła, a zapis leży tylko w tej przeglądarce.',
      'Zasady i szanse są jak w prawdziwym kasynie, więc na dłuższą metę zarabia stół. Dlatego gramy tu tylko dla zabawy.',
    ],
  },
  /** [nazwa, za co] */
  badges: {
    tour: ['OBCHÓD', 'Zagrane przy każdym z czterech stołów.'],
    bar: ['NA SUCHO', 'Barman zagadany {n} razy. Dalej nieczynne.'],
    number: ['W PUNKT', 'Trafiony pojedynczy numer. Płaci 35 do 1.'],
    zero: ['ZIELONO MI', 'Żeton na zerze i kulka też na zerze.'],
    color: ['MALARZ', 'Trafiony kolor {n} razy z rzędu.'],
    spread: ['DYWAN Z ŻETONÓW', 'Żetony na {n} polach w jednym rzucie.'],
    again: ['DEJA VU', 'Ten sam numer dwa razy z rzędu, a na nim żeton.'],
    near: ['TUŻ OBOK', 'Kulka {n} razy wpadła o jedną kieszeń za daleko.'],
    nine: ['DZIEWIĄTKA', 'Gracz ma 9 z dwóch kart, a żetony leżą na nim.'],
    tie: ['WBREW MATMIE', 'Trafiony remis. Bolec odradzał.'],
    banco: ['BANKIER', 'Bank wygrał z twoim żetonem {n} razy.'],
    flush: ['W KOLORZE', 'Kolor i wygrana w hold\'emie.'],
    full: ['PEŁNY DOM', 'Full i wygrana w hold\'emie.'],
    monster: ['POTWÓR Z ZAMKU', 'Kareta albo coś jeszcze większego. I wygrana.'],
    cellar: ['KRYPTA', 'Pod zamkiem ktoś jeszcze gra. Nikomu ani słowa.'],
  },
  say: {
    hints: {
      on: ['Siadam obok i *liczę procenty*.', 'Pomagam. *Nie dziękuj, stawiaj.*', 'Okulary na nos. *Patrzymy razem.*', '{name}, *już liczę*. Matma to moje hobby.', 'Wołasz, *jestem*. Dzwonki gratis.'],
      off: ['Jasne, *radź sobie*. Zajrzę od święta.', 'Milczę. *To będzie trudne.*', 'Na żywioł? *Szanuję.* Idę po popcorn.', '{name}, *bez kółek bocznych*. Lubię to.', 'Znikam. *Wrócę na coś głupiego.*'],
    },
    hall: {
      first: ['Witaj w zamku! Cztery stoły, *wybieraj*. Ja się dosiądę.', '{name}, witaj w zamku! Cztery stoły, *wybieraj*.'],
      any: [
        'Siema! Do którego stołu *dziś?*', 'O, znajoma twarz! *Co dziś gramy?*', 'Wchodź, wchodź. *Krzesła już nagrzane.*', 'Krupierzy pytali o ciebie. *Znaczy, spojrzeli.*',
        'Scrollowanie poczeka. *Siadaj.*', 'Pięć minut? *Jasne. Wszyscy tak mówią.*', 'Kominek grzeje, żetony brzęczą. *Gramy?*', 'Zamek ma sto komnat. *Karty są w tej.*',
        'Wybierz stół. *Ja wybiorę minę.*', 'Internet poczeka. *As nie będzie.*', 'Jedno rozdanie? *Nikt nigdy nie zagrał jednego.*', 'Czuję dziś *dobre karty*. Wczoraj też czułem.',
        'Tu nie ma reklam. *Są tylko moje żarty.*', 'Wstęp wolny. *Z wyjściem trudniej.*', 'Fosa jest pusta. *Rekin poszedł na urlop.*', 'Cztery stoły, *zero wymówek*.',
        'Ruletka, karty, bar. *Bar kłamie, że zaraz otworzy.*', 'Duchów tu nie ma. *Pytałem jednego.*',
        'Siema, {name}! *Co dziś gramy?*', 'O, {name}! *Krupierzy się wyprostowali.*', '{name}, stoły *pytały o ciebie*.', 'Krzesło wolne, {name}. *Twoje.*', '{name}! *Kotka podniosła ucho.*',
      ],
      poke: [
        'Nie ja, *stoły!*', '*Łaskocze!*', 'Wybierz coś, *zanim zasnę*.', 'Cztery stoły. *Dasz radę.*', 'Ja jestem *od gadania*. Klika się stoły.', 'Jeszcze raz, *a zmienię ci język*.',
        'Au! *To była ręka do kart.*', 'Nie macaj, *graj*.', '{name}, *stoły są obok*.', '{name}, *łapy!* Mam łaskotki.',
      ],
      badge: [
        'W księdze masz *nową odznakę*. Zajrzyj.', 'Coś ci wpisali *do księgi*. Leży na pulpicie.', 'Księga ci *spuchła*. Nowa odznaka!', 'Coś błyszczy w księdze. *Sprawdź, nie kłamię.*', '{name}, coś *błyszczy* w księdze.',
      ],
      shop: [
        'Mam *sklepik*. Stoi pod ścianą, nic nie wciskam.', 'Monety palą w kieszeń? *Sklepik otwarty.*', 'Kotka chce *nowe futro*. Ja tylko przekazuję.', 'W sklepiku jest coś *na twoją kieszeń*.',
        'Mam coś *ładnego i niepotrzebnego*. W sklepiku.', 'W sklepiku promocja: *nic nie potaniało*.', '{name}, *sklepik* otwarty. Tylko zerknij.',
      ],
      resume: [
        'Przerwane rozdanie *dalej leży na stole*.', 'Krupier czeka na *twój ruch*. Od dawna.', 'Karty leżą, jak leżały. *Twój ruch.*', 'Na stole coś *stygnie*. Chyba twoje.', '{name}, *twój ruch*. Krupier ziewa.',
      ],
      dark: ['Ciemno jak w lochu. *Idę po zapałki.*', 'Kto zgasił? *Dobra, szukam krzesiwa.*', 'Nic nie widzę. *Nie ruszaj się, zaraz wrócę.*', '{name}? *Nic nie widzę.* Idę po zapałki.'],
      night: [
        'Nie śpisz? *My też nie.*', 'O tej porze zamek *skrzypi*. To normalne.', 'Po północy sala jest *najcichsza*.', 'Cały dom śpi, *a stoły nie*.', 'Nocna zmiana *melduje gotowość*.', 'Ciemno? *My mamy pochodnie.*',
        'Wyspać się można *jutro*.', '{name}, *poduszka poczeka*.', 'Noc, ogień i {name}. *Klimat jest.*',
      ],
    },
    bar: {
      closed: [
        'Bar? *Jeszcze nieczynny.* Barman ćwiczy polerowanie.', 'Kufel czysty, *beczka pusta*. Wróć później.', 'Barman mówi: *niedługo*. Mówi tak od wieków.', 'Tu będzie bar. *Na razie jest klimat.*',
        'Poleruje ten sam kufel *od otwarcia zamku*.', 'Czekamy na dostawę. *Smok stoi w korku.*', '{name}, *bar śpi*. Stoły nie.', 'Kiwnął głową. *To już prawie rozmowa.*',
      ],
      again: ['Barman zna cię już *po kroku*. Dalej nieczynne.', 'Od pytania *szybciej nie otworzy*.', 'Barman westchnął. *To postęp.*', '{name}, on *naprawdę* nie ma kluczy.'],
    },
    fire: ['Cieplej. *Smok byłby dumny.*', 'Kto zgasił kominek, *ten marznie*.', 'Ogień to *najtańszy krupier*.', '{name}, *nie grzeb w ogniu*.'],
    blackjack: { first: ['Blackjack: bliżej *21* niż on. Klikaj *ROZDAJ*, podpowiem.', '{name}, tu liczy się *21*. Klikaj *ROZDAJ*, podpowiem.'] },
    roulette: {
      first: ['Ruletka! Weź żeton, *połóż na polu* i KRĘCIMY.', '{name}, weź żeton, *połóż na polu* i KRĘCIMY.'],
      hello: [
        'Kulka wypolerowana. *Koło naoliwione.*', 'Czerwone czy czarne? *Pytanie stare jak zamek.*', '37 kieszeni, *jedna kulka*. Prościej się nie da.', 'Rycerz kręci równo. *Zbroja nie pozwala inaczej.*',
        'System na ruletkę? *Też mam. Nie działa.*', '{name}, *które pole* cię dziś woła?',
      ],
      tip: {
        silly: ['Tu *zawsze* wyjdziesz na minus. Policz.', 'Więcej kładziesz, niż *możesz zgarnąć*.', 'To nie zakład, to *darowizna*.', '{name}, tak *nie da się wygrać*. Serio.'],
        single: ['Jedno pole, {percent}% szans, a płaci *35 do 1*.', 'Wszystko na jeden numer. *Odważnie i rzadko.*', '{percent}% szans. *Za to jaka historia.*', '{name}, jeden numer? *Trzymam kciuki, wszystkie.*'],
        blanket: ['Pokrywasz *{n} z 37*. Często trafisz, mało zarobisz.', '{percent}% pól pod żetonami. *Reszta je zjada.*', 'Prawie cały stół. *Zero i tak się śmieje.*', '{name}, {n} pól? *Zostaw coś kulce.*'],
        even: ['Szansa {percent}%, a nie 50. *Różnicę robi zero.*', 'Prosto i spokojnie: *{percent}%* i płaci 1 do 1.', 'Pół na pół, *prawie*. To prawie to kasyno.', '{name}, *{percent}%* na podwojenie. Uczciwie.'],
        dozen: ['Trafiasz w *{percent}%* rzutów, zysk do *{best}*.', 'Tuziny i kolumny: *2 do 1*, a szans {percent}%.', '{name}, *{percent}%* i podwójny zysk. Może być.'],
        mixed: ['Trafisz w {percent}%, ale *nie każde trafienie* daje zysk.', 'Pokrywasz {n} pól, na plus wychodzi *{winning}*.', '{name}, zysk daje tylko *{winning}* pól z {n}.'],
        few: ['{n} pól, *{percent}%* szans, zysk do *{best}*.', 'Rozsypane z głową: *{percent}%*, a płaci do {best}.', 'Średnio odda kasynu *{cost}*. Taka cena biletu.', '{name}, *{percent}%* szans i do {best} w kieszeni.'],
      },
      zero: ['*ZERO!* I to z żetonem! Rycerz zbladł. Chyba.', 'Zielone *i twoje!* Kasyno płacze.', '{name}! *Zero!* Oprawiam to w ramkę.'],
      number: ['*W PUNKT!* {number} i 35 do 1!', '{number}! *Kulka cię lubi.*', 'Prosto w *{number}!* Kot spadł z krzesła.', '{name}, *{number}!* Skąd ta wiedza?!'],
      again: ['*{number}* drugi raz z rzędu! Uszczypnij mnie.', 'Znowu {number}! *Szansa jak zawsze, 1 na 37.*', '{name}, *dwa razy {number}!* Legenda.'],
      green: ['Zero. *Kasyno mówi dziękuję.*', 'Zielone. *Na tym stoi cały zamek.*', 'Zero zjadło wszystko. *Smacznego.*', '{name}, *zero*. Nie patrz na mnie.'],
      near: ['O *jedną kieszeń!* Kulka to złośliwiec.', 'Tuż obok. *Tuż obok płaci zero.*', '{number}, a miało być *zaraz obok*. Ech.', '{name}, *o włos*. Dosłownie o kieszeń.'],
      run: ['{run} razy ten sam kolor. *Koło nie pamięta.*', '{run} z rzędu! *Teraz też jest {run} i pół na pół.*', 'Seria {run}. *Drugi kolor niczego nie musi.*', '{name}, {run} z rzędu *nic nie znaczy*. Serio.'],
      win: ['{number}! *+{net}* do kieszeni.', 'Siadło! *Kulka wie, co dobre.*', '*+{net}*. Koło bywa miłe.', 'I proszę, *{number}*. Bez systemu.', 'Ładnie wpadło. *+{net}.*', '{name}, *+{net}*. Kręć dalej.'],
      partial: ['Trafione, ale *w sumie na minus*.', 'Coś wróciło. *Mniej, niż leżało.*', 'Wygrana, która *kosztuje {net}*. Magia.', '{name}, trafione, a *portfel płacze*.'],
      even: ['Wyszło *na zero*. Kulka się zawahała.', 'Ani w tę, *ani w tamtą*.', '{name}, *remis z kołem*. Rzadkie.'],
      lose: ['{number}. *Nie nasze.*', 'Kulka ma *swoje zdanie*.', '{number}. Kto to w ogóle *obstawia?*', 'Pudło. *Następny rzut nic o tym nie wie.*', 'Nie tym razem. *Rycerz zgarnia.*', 'Koło *okrągłe*, wynik kanciasty.', '{name}, *{number}* dziś nas nie lubi.'],
    },
    baccarat: {
      first: ['Bakarat: zgadnij, kto bliżej *9*. Reszta robi się sama.', '{name}, zgadnij, kto będzie bliżej *9*. I tyle.'],
      hello: [
        'Tu się nie myśli. *Tu się elegancko czeka.*', 'Gracz czy bank? *Agenci grają w to we fraku.*', 'Zakapturzony już tasuje. *Osiem talii.*', 'Najprostsza gra w zamku. *I najbardziej elegancka.*',
        'Mały palec w górę. *Gramy w bakarata.*', '{name}, *gracz czy bank?* Trudniej nie będzie.',
      ],
      tip: {
        tie: ['Remis płaci 8 do 1, a *zjada 14%*. Odradzam.', 'Remis kusi jak *bufet o północy*. Nie idź.', '9,5% szans. *Ósemka z przodu to przynęta.*', '{name}, remis to *najdroższe pole* w zamku.'],
        both: ['Obie strony naraz? *Zapłacisz samą prowizję.*', 'Grasz *przeciw sobie*. Ktoś na pewno wygra.', '{name}, wybierz *jedną stronę*. Nie obrażą się.'],
        banker: ['Bank! *Najlepszy zakład* w tej sali, marża 1,06%.', 'Bank wygrywa *ciut częściej*. Stąd te 5%.', '5% prowizji, *a i tak się opłaca*. Bank.', '{name}, *bank*. Matma kiwa głową.'],
        player: ['Gracz: bez prowizji, *marża 1,24%*. Też dobrze.', 'Gracz. *Prawie tak dobry jak bank.*', '44,6% wygranych, *zero prowizji*. Może być.', '{name}, *gracz*. Uczciwy wybór.'],
      },
      third: {
        player: ['Gracz ma {sum}, czyli *do 5*. Dobiera.', 'Przy {sum} gracz *musi dobrać*.', '{name}, *{sum}* to mało. Trzecia karta.'],
        banker: ['Bank ma {sum}. *Zasady każą dobrać.*', 'Bank z {sum} *dobiera*. Tak stoi w tabelce.', '{name}, bank ma {sum}, *więc bierze trzecią*.'],
      },
      tie: {
        hit: ['*REMIS!* 8 do 1! Zapomnij, że odradzałem.', 'Weszło?! *Matma wyszła trzasnąć drzwiami.*', '{name}, *remis!* Nikomu nie mów, że to działa.'],
        back: ['Remis. *Żetony wracają do domu.*', 'Po {a}. *Nikt nic, wszyscy mili.*', '{name}, *remis*. Gramy jeszcze raz.'],
        lost: ['Remisu nie było. *Jak zwykle w 90%.*', 'Remis się obraził. *Reszta gra dalej.*', '{name}, *a mówiłem* o tym remisie.'],
      },
      natural: ['*Natural!* Dwie karty i po sprawie.', 'Od ręki {a} na {b}. *Bez dobierania.*', '{name}, *natural*. Nawet kawa nie zdąży wystygnąć.'],
      fee: ['*+{net}*, a {fee} dla banku. Takie zasady.', 'Prowizja {fee}. *Kaptur sam się nie wypierze.*', '{name}, *+{net}* po prowizji.'],
      win: ['{a} do {b}. *+{net}* i ukłon.', 'Elegancko. *+{net}.*', 'Dobra strona stołu. *+{net}.*', 'Siadło *bez jednego ruchu*. Kocham tę grę.', '{name}, *+{net}*. Mały palec w górę.'],
      lose: ['{a} do {b}. *Nie nasza strona.*', 'Karty wybrały *tych drugich*.', 'Bywa. *Tu nikt nie gra źle.*', 'Druga strona *się cieszy*. Tak z obowiązku.', '{name}, *to nie ty*. To karty.'],
      road: ['Tablica pełna wzorków. *Żaden nic nie znaczy.*', '{streak} obok. *Tablica niczego nie obiecuje.*', '{name}, wzorki są ładne. *I tylko ładne.*'],
    },
    holdem: {
      first: ['Hold\'em z kasynem: ty i on, *najlepsza piątka z siedmiu*.', '{name}, *najlepsza piątka z siedmiu*. Klikaj *ROZDAJ*.'],
      hello: [
        'Mina kamienna. *Ściany ci pomogą.*', 'Dwie karty dla ciebie, *reszta wspólna*. Jak w rodzinie.', 'Ten z piórem *nie blefuje*. Nie wolno mu.', 'Tu wystarczy *jedna decyzja*. Za to na raz.',
        'Pokerowa twarz? *On twarzy nie ma.* Ma przewagę.', '{name}, *pokerowa mina* i gramy.',
      ],
      hint: {
        close: ['Na styk. *CALL* albo PAS, wszystko jedno.', '{win}% szans, *rzut monetą*. Ja bym sprawdził.', '{name}, *pół na pół*. Słuchaj brzucha.'],
        fold: ['Nic tu nie rośnie. *PAS*.', '{win}% to za mało na dwa ante. *PAS*.', 'Nie dokładaj do *niczego*. *PAS*.', 'Czasem najlepszy ruch to *oddać*. *PAS*.', '{name}, *PAS*. Za ante zapalimy świeczkę.'],
        strong: ['Mocne! *CALL* i nie mrugaj.', 'Z tym się nie *dyskutuje*. *CALL!*', '{win}% na wygraną. *CALL*, z uśmiechem.', '{name}, *CALL!* Oby miał co pokazać.'],
        pair: ['Masz parę. *CALL*, i to bez wahania.', 'Para i *{win}%*. *CALL*.', 'Własna para to *dość powodów*. *CALL*.', '{name}, *para*. *CALL* i patrzymy.'],
        flush: ['Cztery do koloru! *CALL* i kciuki.', 'Brakuje *jednej karty* do koloru. *CALL*.', '{name}, kolor *w drodze*. *CALL*.'],
        straight: ['Cztery do strita. *CALL*, dwie karty przed nami.', 'Strit prosi o *jedną kartę*. *CALL*.', '{name}, strit *prawie jest*. *CALL*.'],
        high: ['Wysoka karta i {win}%. *CALL*, choć nie wygląda.', 'Z taką kartą się *sprawdza*. *CALL*.', 'Krupier w {idle}% nawet nie zagra. *CALL*.', '{name}, *figura robi robotę*. *CALL*.'],
        nothing: ['Bieda, ale {win}% *starczy*. *CALL*.', 'On też może *nic nie mieć*. *CALL*.', '{name}, *cienko, ale CALL*. Matma nalega.'],
      },
      wrong: {
        fold: ['Za wcześnie! Tu się *sprawdza*.', 'PAS z czymś takim? *CALL* aż się prosił.', '{name}, *szkoda kart*. Tu był CALL.'],
        lucky: ['Weszło, ale *z niczego*. Drugi raz nie próbuj.', 'Dwa ante na *powietrze*. I działa!', '{name}, *czysty fart*. Tu się pasuje.'],
        call: ['Dwa ante na *ładne oczy*. Był PAS.', 'Z niczego wyszło *nic*. Tu się pasuje.', '{name}, *PAS też jest ruchem*. Lepszym.'],
      },
      fold: ['Dobry PAS. *Ante to nie rodzina.*', 'Odpuszczone *z klasą*.', 'Mądrze. *Reszta monet dziękuje.*', '{name}, *dobre odejście*. Następna.'],
      monster: ['*Co za układ!* Ante płaci {times} razy!', 'Pióro mu *opadło*. *+{net}!*', '{name}! *Takie coś* się opowiada wnukom.'],
      idle: ['Krupier nie gra. *Bierz ante i nie pytaj.*', 'Nie ma nawet *pary czwórek*. Wstyd.', '{name}, on *pasuje pierwszy*. Miło.'],
      push: ['Ta sama piątka. *Dzielimy się powietrzem.*', 'Remis. *Stół zagrał za obu.*', '{name}, *remis*. Wszystko wraca.'],
      win: ['*+{net}!* Twoja piątka lepsza.', 'Sprawdzone *i wygrane*.', 'Pióro *przygasło*. +{net}.', 'Tak się *sprawdza*. +{net}.', '{name}, *+{net}*. Mina bez zmian, brawo.'],
      cooler: ['Taki układ *i przegrana*. Brutalne.', 'Miał lepiej. *Rzadko kto ma.*', '{name}, *tego się nie dało* zagrać lepiej.'],
      lose: ['Miał lepiej. *CALL był dobry.*', 'Dobry ruch, *zła rzeka*.', 'Wspólne karty *pomogły jemu*.', 'Trudno. *Mina dalej kamienna.*', '{name}, *dobrze zagrane*. Karty nie słuchały.'],
    },
    session: {
      long: ['*{n} rozdań!* A miało być pięć minut.', '{n} rozdań za nami. *Kawa wystygła.*', 'To już {n}. *Kolejka ruszyła? Sprawdź.*', '*{n}* rozdań. Krupier zna cię już po kliknięciu.', '{n} rozdań, {name}. *Kot już cię poznaje.*'],
      longer: ['*{n} rozdań.* Woda, okno, rozprostować nogi.', '{n} rozdań! *Kot przypomina o mruganiu.*', '{n}. Stół nie ucieknie, *obiad może*.', 'Po {n} rozdaniach *przerwa to dobry ruch*.', '{name}, *{n} rozdań*. Woda, okno i wracasz.'],
    },
    summary: {
      short: ['Za krótko na ocenę, *ale styl już widać*.', 'Tylko tyle? *Dopiero się rozkręcałem.*', 'Za krótko, żeby cię *obgadać*.', '{name}, za mało rozdań, *żeby plotkować*.'],
      lucky: ['Szczęście *siedziało ci na ramieniu*.', 'Los dziś *stawiał kolację*. Tobie.', 'Tyle farta, że *trzeba by to opodatkować*.', '{name}, *zagraj w totka*. Dziś, nie jutro.'],
      unlucky: ['Pech dziś *miał dyżur*. Przejdzie mu.', 'To nie ty. *To kulki, karty i Księżyc.*', 'Los się *pomylił w adresie*. Bywa.', '{name}, *pech to nie wina*. Pech to pech.'],
      even: ['Wyszło tak, *jak każe matma*. Nuda, piękna nuda.', 'Ani fart, ani pech. *Statystyka się wzruszyła.*', '{name}, *równiutko*. Podręcznik się kłania.'],
      midLose: ['Trochę błędów, trochę pecha. *Włącz podpowiedzi.*', 'Bywa. *Zerknij na czerwone kropki.*', 'Połowa dobrze. *Zgadnij, która.*', '{name}, *zerknij na błędy*. Nie gryzą.'],
      badLose: ['Kasyno nazwie *krzesło* twoim imieniem. Zawołaj mnie.', 'Bolec to widział. *Bolec pomoże.* Włącz podpowiedzi!', 'Krupier prosi, *żeby nic nie zmieniać*. To zły znak.', '{name}, *podpowiedzi*. Dziś. Bez dyskusji.'],
      explain: {
        edge: ['*Marża kasyna:* tyle średnio kosztuje sama zabawa.', 'Każdy zakład oddaje *okruszek*. Tu jest suma.', '{name}, to *cena biletu*. Bez wyjątków.'],
        rest: ['Bez błędów w kartach wychodzi się tu *prawie na zero*.', 'Liczy się ruch, *nie wynik*. Karty nie słuchają.', 'Stuknij w liczbę, *to ją wyjaśnię*.', '{name}, *patrz na ruchy*, nie na wynik.'],
      },
    },
  },
};

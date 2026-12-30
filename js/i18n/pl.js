/* Polskie teksty. *Gwiazdki* wyróżniają słowa w dymku. Formy bez rodzaju: nie wiemy, kto gra. */
export const pl = {
  ui: {
    deal: 'ROZDAJ',
    dealLabel: 'Rozdaj za {bet}',
    chip: 'Dołóż {value}',
    clear: 'Stawka od nowa: {min}',
    sum: 'PODSUMUJ',
    sumLabel: 'Podsumuj grę',
    more: 'GRAJ DALEJ',
    soundOn: 'Dźwięk włączony. Wycisz wszystko',
    soundOff: 'Dźwięk wyłączony. Włącz',
    musicOn: 'Muzyka włączona. Zostaw same efekty',
    musicOff: 'Muzyka wyłączona. Włącz',
    language: 'Switch to English',
    site: 'Strona autora: PejperO',
    odds: '{label}, {sub}, szansa na wygraną {percent}%',
    best: 'najlepszy ruch',
    bust: 'za dużo',
    busted: 'ZA DUŻO',
    stake: 'Stawka {bet}',
    next: 'DALEJ',
    skip: 'Pomiń samouczek',
    flip: 'Odkryj kartę {n}',
  },
  moves: {
    hit: ['HIT', 'dobierz'], stand: ['STAND', 'zostań'], double: ['DOUBLE', 'podwój'], split: ['SPLIT', 'rozdziel'],
    insure: ['KUPUJ', 'za {cost}'], decline: ['NIE', 'na żywioł'],
  },
  felt: { title: 'BLACKJACK', pays: 'płaci 3 do 2', stands: 'krupier dobiera do 17', cover: 'zwraca stawkę, gdy krupier ma BJ' },
  dealer: { insurance: 'Ubezpieczenie?', silence: '...' },
  banner: {
    natural: ['BLACK', 'JACK!'], win: ['WYGRANA!'], push: ['REMIS'], lose: ['KASYNO', 'GÓRĄ'], bust: ['ZA DUŻO!'],
    house: ['BLACKJACK', 'KRUPIERA'], double: ['PODWÓJNIE!'], houseBust: ['KRUPIER', 'ZA DUŻO!'], even: ['NA ZERO'],
    goal: ['21'], done: ['GOTOWE!'], 
  },
  units: { point: ',', steps: ['M', 'MLD', 'BLN'] },
  hello: { title: 'RECEPCJA', head: 'CZEŚĆ', sub: 'mam na imię', done: 'GOTOWE', skip: 'BEZ IMIENIA', erase: 'Skasuj literę', back: 'Wróć do księgi bez zmian' },
  cellar: {
    title: 'SKARBIEC', from: 'stawki od {min}', free: 'bez górnej granicy', all: 'WSZYSTKO', allLabel: 'Postaw wszystko: {sum}',
    // krupier nigdy nie mówi więcej niż jedno słowo
    hello: ['Nareszcie.', 'Siadaj.', 'Witaj.'], out: ['Precz.', 'Dość.', 'Żegnam.'],
    short: ['Za mało.', 'Nie stać cię.'], sit: 'Usiądź: {game}, od {min}',
    five: ['Cierpliwości.', 'Wkrótce.', 'Słyszałem.'], sigil: 'Dotknij znaku na posadzce',
    thrown: 'Nie starcza na stawkę. Lądujesz za drzwiami.',
  },
  voice: {
    hand: 'Twoje karty: {cards}, razem {sum}. Krupier pokazuje {up}.',
    split: 'Ręka {n} z {of}.',
    ask: 'Krupier pyta o ubezpieczenie.',
    win: 'Wygrana {net}.', lose: 'Przegrana {net}.', push: 'Remis.', house: 'Krupier: {cards}, razem {sum}.',
    balance: 'Masz {balance} monet.',
  },
  say: {
    hit: {
      free: [
        '*HIT*, tu się nie da przebić.', 'Dobieraj w ciemno, *HIT*. Za dużo nie będzie.', '{sum} to nie ręka, to zapowiedź. *HIT*.',
        'Zero ryzyka, zero wstydu: *HIT*.', 'Klikaj *HIT*. Nawet kot by kliknął.', '{sum}? Rośnij, maleństwo. *HIT*.',
        'Stanie na {sum} to wstyd na sali. *HIT*.', 'Darmowa karta! Bierz, póki dają. *HIT*.', '*HIT* i nie dyskutuj z matmą.', 'Mało. Dużo za mało. *HIT*.',
        'No, ja bym klikał *HIT*.', 'Do 21 daleko jak do wypłaty. *HIT*.', '{sum}? Tyle to ja mam zębów. *HIT*.', 'Tu nie ma czego psuć. *HIT*.',
        'Decyzja łatwiejsza niż obiad. *HIT*.', 'Krupier liczy, że odpuścisz. *HIT*.', 'Im więcej, tym lepiej. Na razie. *HIT*.',
        'Nie myśl, szkoda prądu. *HIT*.', '{sum} prosi o dokładkę. *HIT*.',
        '{name}, tu się nie myśli, tu się klika. *HIT*.', '{sum} to przystawka, {name}. *HIT*.', 'Śmiało, {name}. Sufit jest wysoko. *HIT*.',
        '{name}, {sum} to dopiero rozbieg. *HIT*.',
      ],
      stiff: [
        'Boli, ale *HIT*. On stoi za mocno.', 'Od patrzenia ładniejsza nie będzie. *HIT*.', 'Za dużo w {bust}%, a stanie i tak gorsze. *HIT*.',
        'Zaciśnij zęby i *HIT*.', 'Na jego {up} samo {sum} nie starczy. *HIT*.', 'Najgorsza ręka świata. *HIT* i kciuki.',
        'Strach radzi stać. Matma mówi *HIT*.', 'Oczy zamknij, palec na *HIT*.', 'Ja bym klikał *HIT*. Też się boję.',
        'On ma pewnie z 17 albo lepiej. Gonimy: *HIT*.', '{win}% to niewiele, ale lepiej się nie da. *HIT*.', '{sum}? Ohyda. *HIT*.',
        'Stanie tu to powolna przegrana. *HIT*.', 'On ma {up}. Grzecznie nie będzie. *HIT*.', 'Plaster zrywa się szybko. *HIT*.',
        'Dreszczyk wliczony w cenę. *HIT*.', '{sum} na {up} to nie pozycja, to prośba. *HIT*.', 'W {bust}% za dużo, reszta to nadzieja. *HIT*.',
        'Nie patrz tak na mnie. *HIT*.', 'Odwaga to *HIT* ze strachem w oczach.', 'Kot też zamknął oczy. *HIT*.', 'Czekanie nic nie da, jak w urzędzie. *HIT*.',
        'Gorszy tu jest tylko bufet. *HIT*.', 'Wóz albo przewóz. *HIT*.',
        '{name}, oddech i *HIT*. Innej drogi nie ma.', 'Trzymam cię za rękaw, {name}. *HIT*.', '{name}, odwagi. *HIT*, a ja nie patrzę.',
        'Wiem, {name}, wiem. I tak *HIT*.', '{name}, {sum} samo się nie naprawi. *HIT*.',
      ],
      twelve: [
        'Dwunastka to zmyłka. *HIT*, boli tylko dycha.', 'Za dużo tylko w {bust}%. *HIT*.', 'Kusi, żeby stać? Jeszcze nie. *HIT*.',
        'Na 12 przeciw {up} się dobiera. *HIT*.', 'Psują tylko 4 karty z 13. *HIT*.', '12 to jeszcze nie emerytura. *HIT*.',
        '{name}, 12 to jeszcze nie koniec drogi. *HIT*.',
      ],
      soft: [
        'As robi za poduszkę. *HIT* bez stresu.', 'Miękka ręka, twardy charakter: *HIT*.', 'As zmieni się w jedynkę, jakby co. *HIT*.',
        'Z asem się nie przebijesz. *HIT*.', 'Miękkie {sum} tylko udaje dobrą rękę. *HIT*.', 'Po to jest as, żeby próbować. *HIT*.',
        'Darmowa próba, as pilnuje. *HIT*.', 'As ma dwie twarze. Użyj obu. *HIT*.', '{sum} z asem to dopiero rozgrzewka. *HIT*.',
        'Siatka rozpięta, można skakać. *HIT*.', 'Najgorsze, co się stanie, to nic. *HIT*.',
        '{name}, as trzyma linę. *HIT*.', 'Z asem nic ci nie grozi, {name}. *HIT*.',
      ],
      soft18: [
        '18 z asem kusi, ale na {up} to mało. *HIT*.', 'Wygląda nieźle, przegrywa częściej. *HIT*.', 'Mało kto to wie: tu się dobiera. *HIT*.',
        '18 to pułapka na grzecznych. *HIT*.', 'Na {up} osiemnastka wymięka. *HIT*.',
        '{name}, 18 ładnie się uśmiecha i kłamie. *HIT*.',
      ],
      fives: [
        'Piątki trzymaj razem. *HIT*.', 'Dwie piątki to po prostu 10. *HIT*.', 'Nie rozdzielaj piątek, to dobra dycha. *HIT*.',
        'Razem są warte więcej. Romantyczne. *HIT*.',
        '{name}, piątek nie ruszaj, tylko *HIT*.',
      ],
    },
    stand: {
      pat: [
        '*STAND*. Szału nie ma, ale nie kombinuj.', '{sum}. Udawaj, że tak miało być. *STAND*.', 'Dobierzesz i w {bust}% masz za dużo. *STAND*.',
        'Ręce przy sobie i *STAND*.', 'Dobieranie na {sum} to sport ekstremalny. *STAND*.', '*STAND*. Teraz jego problem.',
        'Od 17 w górę się stoi. *STAND* i koniec.', 'Ani dobre, ani złe. *STAND*.', '*STAND* i mina pokerzysty.', 'Nie ruszaj, bo się rozsypie. *STAND*.',
        '{sum} to takie „może być”. *STAND*.', 'Teraz tylko mina i kciuki. *STAND*.', 'Chciwość kosztuje. *STAND*.', 'Stoimy jak w kolejce. *STAND*.',
        'Lepsze {sum} w garści. *STAND*.', 'Reszta w rękach gościa bez twarzy. *STAND*.', 'W {bust}% nowa karta wszystko psuje. *STAND*.',
        'Kto dobiera na {sum}, ten sponsoruje. *STAND*.', 'Nie kuś losu, on ma dyżur. *STAND*.', 'Szału nie ma, wstydu też nie. *STAND*.',
        'Palce splecione, oddech równy. *STAND*.',
        '{name}, ręce na kolana. *STAND*.', '{name}, nic nie rób. Idzie ci to. *STAND*.', '{name}, {sum} to nie wstyd. *STAND*.',
        'Palec z dala od kart, {name}. *STAND*.',
      ],
      strong: [
        '*STAND* i szeroki uśmiech.', '{sum}! Nie dotykaj, niech lśni. *STAND*.', 'Zostaw to, jest piękne. *STAND*.', 'Stój i wyglądaj groźnie. *STAND*.',
        '*STAND*. Ja już liczę twoje monety.', 'Tu się stoi i pachnie. *STAND*.', '{win}% na wygraną. *STAND*, oczywiście.',
        'Kto dobiera na {sum}, ten budzi kota. *STAND*.', 'Lepiej nie będzie. *STAND*.', 'Ręka jak z reklamy. *STAND*.',
        '{sum}! Krupier przełknął ślinę. *STAND*.', 'Zepsuć to może tylko ambicja. *STAND*.', '*STAND*. I udawaj, że to norma.',
        'Ładniejsze jest tylko 21. *STAND*.', 'Siedzisz na skarbie, więc siedź. *STAND*.', 'Dzieła się nie poprawia. *STAND*.',
        'Z taką ręką, {name}, tylko się pozuje. *STAND*.', '{name}, {sum}! Krupier chce do domu. *STAND*.', 'Siedź, {name}. Monety przyjdą same. *STAND*.',
      ],
      weak: [
        'Stój, *STAND*. Niech krupier się poci.', 'On ma {up}, czyli kłopoty. *STAND*.', 'Krupier ma tu za dużo w {house}%. *STAND* i popcorn.',
        'Słabe {sum}, ale jego {up} gorsze. *STAND*.', 'Nie przeszkadzaj mu przegrywać. *STAND*.', 'Nic nie rób. Serio, to jest ruch. *STAND*.',
        'Zaufaj jego pechowi. *STAND*.', 'On musi dobierać, ty nie. *STAND*.', 'Cierpliwości. *STAND* i patrz, jak się wykłada.',
        'Kusi *HIT*? Głęboki oddech i *STAND*.', 'No, ja bym stał. *STAND*.', 'Zostaw mu te wysokie karty. *STAND*.', 'Jego kolej się potknąć. *STAND*.',
        'Czasem wygrywa ten, kto siedzi. *STAND*.', 'Niech on ryzykuje, za to mu płacą. *STAND*.', 'Pęknie w {house}%. Czekamy. *STAND*.',
        'Herbata, kocyk, *STAND*. Wykończy się sam.', 'Wiem, że {sum} swędzi. Nie drap. *STAND*.', 'Leniwie i słusznie. *STAND*.',
        'Z {up} na stole to on ma problem. *STAND*.', 'To bomba, ale tyka u niego. *STAND*.', 'Cisza, spokój, {up} u krupiera. *STAND*.',
        '{name}, daj mu się potknąć. *STAND*.', 'To jego problem, {name}, nie twój. *STAND*.', '{name}, cierpliwość to też ruch. *STAND*.',
        '{name}, on ma {up}, ty spokój. *STAND*.',
      ],
      soft: [
        'Miękkie {sum} jest już git. *STAND*.', 'Masz {sum}, starczy. *STAND*.', 'Nie psuj asa. *STAND*.', 'Taką rękę się oprawia w ramkę. *STAND*.',
        'As plus spokój to {sum}. *STAND*.', 'Zostaw, ładnie razem wyglądają. *STAND*.', 'Miękkie, ale dumne. *STAND*.', '{sum} z asem to już poziom. *STAND*.',
        '{name}, {sum} z asem się szanuje. *STAND*.', '{name}, zostaw asa w spokoju. *STAND*.',
      ],
      tens: [
        'Dwudziestki się nie rozrywa. *STAND*.', 'SPLIT świeci, ale to pułapka. *STAND*.', 'Kto dzieli dychy, ten płacze. *STAND*.',
        '20! Łapy od SPLIT. *STAND*.', 'Dwie dychy to małżeństwo idealne. *STAND*.', '20 bije prawie wszystko. *STAND*.',
        'Rozdzielać 20? Kot właśnie prychnął. *STAND*.', 'Dwudziestka. Siedź i promieniej. *STAND*.', 'W filmach rozdzielają. W filmach. *STAND*.',
        'Chciwość ma tu swój guzik. Omijamy. *STAND*.', 'Z 20 się nie dyskutuje. *STAND*.',
        '{name}, dwudziestki się nie kroi. *STAND*.', 'Dwie dychy i spokój, {name}. *STAND*.',
      ],
    },
    double: {
      hard: [
        '*DOUBLE!* Takich okazji się nie przepuszcza.', 'Podwajaj, póki gorące. *DOUBLE!*', '{sum} na jego {up}? *DOUBLE*, bez gadania.',
        'Teraz! *DOUBLE!* Po to są monety.', 'Dziesiątek w talii jest najwięcej. *DOUBLE!*', 'Kasyno nie lubi tego guzika. *DOUBLE!*',
        'Jedna karta, podwójna kasa. *DOUBLE!*', 'Jak nie teraz, to kiedy? *DOUBLE!*', 'Matma aż klaszcze. *DOUBLE!*', 'Matma wysłała zaproszenie. *DOUBLE!*',
        'Gdyby miał twarz, toby zbladł. *DOUBLE!*', 'Złoty guzik nie świeci bez powodu. *DOUBLE!*', 'Stawka razy dwa, strach na pół. *DOUBLE!*',
        'To jest ten moment z filmów. *DOUBLE!*', '{sum} aż prosi o dychę. *DOUBLE!*',
        '{name}, on liczy, że stchórzysz. *DOUBLE!*', 'Guzik świeci dla ciebie, {name}. *DOUBLE!*', '{name}, {sum} i taki krupier? *DOUBLE!*',
      ],
      soft: [
        'As i słaby krupier? *DOUBLE!*', 'On ma {up}, ty asa. Dociśnij: *DOUBLE!*', 'Mało kto to zna: tu się podwaja. *DOUBLE!*',
        'Cichy sekret zawodowców: *DOUBLE!*', 'As trzyma drzwi, ty wchodzisz. *DOUBLE!*', 'On z {up} jest do ogrania. *DOUBLE!*',
        '{name}, as i odwaga to dobra para. *DOUBLE!*',
      ],
      fives: [
        'Dwie piątki to 10, a 10 się podwaja. *DOUBLE!*', 'Żaden SPLIT. Piątki razem i *DOUBLE!*', 'Piątki w parze robią dychę. *DOUBLE!*',
        'SPLIT kusi, ale nie. Razem: *DOUBLE!*',
        '{name}, z piątek robi się dychę. *DOUBLE!*',
      ],
    },
    split: {
      aces: [
        'Dwa asy? *SPLIT!* Zawsze. Nawet przez sen.', 'Asy się rozdziela, choćby się paliło. *SPLIT!*', 'Para asów to dwa prezenty. *SPLIT!*',
        '12 z asów to marnotrawstwo. *SPLIT!*', 'Każdy as chce mieć własny dom. *SPLIT!*',
        '{name}, asy nie mieszkają razem. *SPLIT!*',
      ],
      eights: [
        '16 to dno, dwie ósemki to nadzieja. *SPLIT!*', 'Ósemki zawsze osobno. *SPLIT*.', 'Rozwód ósemek, bez alimentów. *SPLIT!*',
        'Najgorszą rękę da się naprawić. *SPLIT!*', 'Z jednej biedy dwie okazje. *SPLIT!*',
        '{name}, ósemki w osobnych pokojach. *SPLIT!*',
      ],
      other: [
        'Rozdziel je, razem tylko się męczą. *SPLIT*.', 'Dwie ręce, dwa razy więcej zabawy. *SPLIT!*', 'On ma {up}, więc dokładamy rękę. *SPLIT!*',
        'Para na takiego krupiera? *SPLIT!*', 'Para bez przyszłości. *SPLIT!*', 'Klonowanie rąk jest tu legalne. *SPLIT!*',
        'Im więcej rąk, tym lepiej. Spytaj ośmiornicę. *SPLIT!*',
        '{name}, z jednej ręki dwie. Magia. *SPLIT!*',
      ],
    },
    // koronka stoi przy niższym procencie niż inny ruch, więc trzeba wyjaśnić dlaczego
    why: {
      paid: [
        '*{rival}* wygrywa częściej, ale *{best}* gra o dwie stawki.', 'Procent mniejszy, kasa większa. *{best}!*',
        'Szansa {win}%, za to stawka razy dwa. *{best}!*', 'Mniej procent, ale grasz o podwójne. *{best}!*', 'Nie procent się liczy, tylko zysk. *{best}!*',
        'Rzadziej, ale grubiej. *{best}!*', '*{rival}* bezpieczniej, *{best}* bogaciej.', '{win}% razy dwie stawki. Policz. *{best}!*',
        '{name}, licz monety, nie procenty. *{best}!*', 'Mniej szans, więcej kasy, {name}. *{best}!*',
      ],
      push: [
        'Wygranych mniej, ale remis też ratuje monety. *{best}*.', 'Procent to same wygrane. Dolicz remisy: *{best}*.',
        'Mniej wygranych, za to więcej remisów. *{best}*.', 'Remis to nie strata, więc *{best}*.', 'Mniejszy procent, mniejszy ból. *{best}*.',
        'Remis oddaje monety, a to też coś. *{best}*.', '{win}% to nie wszystko, są remisy. *{best}*.', 'Remis nie boli, więc liczę i jego. *{best}*.',
        'Procenty nie widzą remisów, ja tak. *{best}*.', '*{rival}* wygrywa częściej, *{best}* traci rzadziej.',
        '{name}, remis też jest twój. *{best}*.', 'Dolicz remisy, {name}, i wyjdzie *{best}*.',
      ],
      risk: [
        '*{rival}* to dwa razy tyle do stracenia. *{best}*.', 'Dokładać monety, gdy on jest górą? Nie. *{best}*.', 'Kusi *{rival}*? Płacisz dwa razy. *{best}*.',
        'Dwie stawki na słabą rękę? *{best}*.', 'Procent ładny, rachunek brzydki. *{best}*.', '*{rival}* to drogi sposób na smutek. *{best}*.',
        '{name}, nie dokładaj do słabej ręki. *{best}*.',
      ],
    },
    close: [
      'Rzut monetą. Tabela mówi *{best}*, to i ja.', 'W sumie wszystko jedno. Ja bym dał *{best}*.', 'Tu nawet zawodowcy się kłócą. *{best}*.',
      'Prawie po równo. Niech będzie *{best}*.', 'Pół na pół, z lekkim wiatrem na *{best}*.', 'Kot rzucił monetą. Wyszło *{best}*.',
      'Tu trudno o pomyłkę. *{best}*.', 'Różnica mniejsza niż napiwek. *{best}*.', 'Losowałbym, ale matma szepcze *{best}*.',
      'Oba ruchy prawie równe. *{best}* o włos.',
      '{name}, kot wzruszył ramionami. *{best}*.', 'Możesz się spierać, {name}. Ja dam *{best}*.',
    ],
    doomed: [
      'Dobrego ruchu nie ma. Jest mniej zły: *{best}*.', 'Tego nie uratuje nawet kot. *{best}*.', 'Słabo to widzę. *{best}* boli najmniej.',
      'Kasyno już liczy monety. *{best}* i nadzieja.', 'Ciężko będzie. *{best}*.', 'Ładnie nie będzie. *{best}*.', 'Klimat jak w poniedziałek rano. *{best}*.',
      '{win}% to też szansa. *{best}*.', 'Cuda się zdarzają, czasem nawet tu. *{best}*.', 'Zagraj *{best}* i zrób niewinną minę.',
      'Stypa, ale z klasą. *{best}*.', 'Świece przygasły. To znak. *{best}*.', 'Tu się gra o honor. *{best}*.',
      '{name}, trzymaj się. *{best}*.', 'Zaboli, {name}. *{best}* boli krócej.', '{name}, {win}% to nie zero. *{best}*.',
    ],
    oops: [
      '*Serio?!*', 'Ej, *nie to!*', 'Ała. *Ała.*', 'Mówiłem co innego...', 'Patrzę i *nie wierzę*.', 'O *nie nie nie*.', 'Odważnie. Głupio, ale *odważnie*.',
      'Kot zakrył oczy.', 'No dobra. *Twoje monety.*', 'I co, *lepiej ci?*', 'Matma właśnie *zemdlała*.', '*Przepraszam, co?*', 'Palec się *omsknął*, prawda?',
      'Cofnij! *A nie, nie da się.*', 'Zapiszę to *w teczce*.', 'A mogło być *tak pięknie*.', 'Dzwonki mi *opadły*.', 'Udam, że *tego nie było*.',
      'Krupier właśnie *zamówił deser*.',
      '*{name}!* No coś ty.', '{name}... *musimy porozmawiać*.', 'Ktoś ci trącił łokieć, *{name}?*', '{name}, *powiedz, że to palec*.',
    ],
    hmm: [
      'Hmm. *Ja bym tak nie grał.*', 'Może być, ale *mogło lepiej*.', 'Prawie. Tabela *kręci nosem*.', 'No... *niech ci będzie*.', 'Ujdzie. *W tłumie.*',
      'Nie najgorzej. *Nie najlepiej.*', 'Kot *uniósł jedno ucho*.', 'Tabela *westchnęła*.',
      '{name}, *serio tak?*', 'Twój styl, {name}. *Nie mój.*',
    ],
    good: {
      win: [
        'No i *tak się to robi*. Książkowo.', 'Statystyka się kłania. *Piękny ruch.*', 'Zagrane jak trzeba, *zapłacone jak trzeba*.', 'Matma 1, *kasyno 0*.',
        '*Czysta robota.* Aż miło popatrzeć.', 'I po co ja tu w ogóle *jestem?*', 'Tak trzymaj, a krupier *się rozpłacze*.',
        '*Brawo.* Nikomu nie powiem, że podpowiadałem.', 'Monety lubią *mądrych*.', 'Zasłużone. *Zapamiętaj ten układ.*',
        'Dobry ruch, dobry wynik. *Rzadki luksus.*', 'Elegancko. *Następna!*', '*Uuaa!* Gładko poszło.', 'Krupier udaje, że *nic się nie stało*.',
        'Tak wygląda *dobra decyzja*. Zrób jej zdjęcie.', 'I kto tu *rządzi?*', 'Kasyno notuje. *Nerwowo.*', 'Monety same *przyszły*. Grzeczne.',
        'Mózg plus karty. *Zestaw powiększony.*', 'To nie fart, to *tabelka*.', 'Ja tylko machałem. *To twoja robota.*', 'Ładnie. *Jak po sznurku.*',
        'Kot kiwnął głową. *Najwyższa ocena.*', 'Podręcznik by się *wzruszył*.', 'Jeden zero. *Rewanż od ręki?*',
        'Krupier zapisał: *uważać na stolik {name}*.', '{name}, *ramka na ścianę*. Cudny ruch.', 'Brawo, {name}. *Kot klaszcze.* W duchu.',
        '{name}, graj tak dalej, *a kasyno splajtuje*.', 'Monety pytały o ciebie, *{name}*.',
      ],
      houseBust: [
        '*Krupier ma za dużo!* Cierpliwość popłaca.', 'Wyłożył się sam. *O to chodziło.*', 'Mówiłem, że się spoci. *I pękł!*',
        '*Za dużo!* Nie u ciebie, u niego.', 'O jedną kartę za daleko. *Dziękujemy!*', 'Krupier przesadził. *My liczymy monety.*',
        'Dobrał do *{his}*. Limit był 21.', 'Krupier: *{his}*. Regulamin: *21*.', 'Sam się załatwił, *a nam płaci*.',
        'I właśnie dlatego *on musi*, a ty możesz.', 'Zasada „dobieraj do 17” *mści się*.', 'Pękł jak *balon na odpuście*.', 'Nic nie mówi, ale *boli go*.',
        'Krupier się *przejadł*.', 'Miło, jak ktoś *przegrywa za nas*.',
        'Krupier pękł. *To dla ciebie, {name}.*', '{name}, patrz, *sam się przewrócił*.', 'Dobrał do {his}, *a {name} liczy monety*.',
      ],
      // wygrana z ręką, na której trzeba było wysiedzieć
      patience: [
        '{mine} i wygrana! *Cierpliwość 1, siła 0.*', 'Nic nie zrobić i wygrać. *Moje marzenie.*', 'Czekanie się *opłaciło*. Jak w kolejce.',
        'Krupier męczył się sam. *Nam to pasuje.*', 'Słaba ręka, *mocne nerwy*.', 'Wygrać z {mine}? *Na to trzeba spokoju.*',
        '{name}, siedzisz *jak mnich*. I wygrywasz.',
      ],
      lose: [
        'Uuaa, nie pykło! Ale *statystyka mówi*, że było dobrze.', 'Pech, nie błąd. Zagrałbym *tak samo*.', 'Karty złośliwe, *ruch bez zarzutu*.',
        'Ręka przegrana, *charakter wygrany*.', 'Tak bywa. Na dłuższą metę *to się zwraca*.', 'Dobrze zagrane, *źle rozdane*.',
        'Nic nie zmieniaj. *To tylko wariancja.*', 'Ruch był dobry. *Talia ma humory.*', 'Boli, co? A i tak *było słusznie*.',
        'Matma ma rację, tylko *czasem się spóźnia*.', 'No była szansa. *Następnym razem.*', 'Zrobione dobrze, wyszło źle. *Jak ciasto w niedzielę.*',
        'Kasyno też czasem *ma dzień*.', 'Zły wynik, dobra głowa. *Trzymaj kurs.*', 'Procenty to nie *obietnice*.', 'Karty nie czytały *tabelki*.',
        'Przegrać też trzeba *umieć*. Umiesz.', 'Zrobiłbym to samo i *też płakał*.', 'Monety wyszły *na spacer*.', 'Nie ma winnych. *No, może krupier.*',
        'Tak przegrywają *zawodowcy*.', 'Jedna ręka *niczego nie znaczy*.', 'Statystyka prosi o *cierpliwość*.', 'Pech ma dziś *nadgodziny*.',
        'Zero pretensji do ciebie. *Do kart mam kilka.*', 'Kot się odwrócił. *Z szacunku.*',
        'Głowa do góry, {name}. *To był dobry ruch.*', '{name}, *ruch był dobry*. Karta nie.', 'Karty nie wiedzą, z kim grają, *{name}*.',
        'Dobrze grasz, {name}. *Źle ci dają.*', 'Plaster na portfel, {name}, *i dalej*.',
      ],
      bust: [
        'Trzeba było dobrać i tyle. *Pech.*', 'Za dużo, ale *ruch był dobry*. Serio.', 'Zła karta, *dobra decyzja*.',
        'Stanie wyszłoby *jeszcze gorzej*. Wierz mi.', 'Akurat ta karta. *Akurat teraz.*', 'Karta jak *słoń w składzie porcelany*.',
        'Nie ta karta, *ale ten ruch*.', 'Ryzyko było znane. *Przyszło się przywitać.*', 'Pękło. *Najlepszym też pęka.*',
        'Stanie byłoby spokojniejsze. *I gorsze.*', 'O parę oczek za daleko. *Tabela i tak kiwa głową.*', 'Wyszło *{mine}*. Twarde lądowanie.',
        'Za dużo. *Jak na obiedzie u babci.*', 'Pech, i to *podręcznikowy*.',
        '{name}, tam miała być *inna karta*.', 'Pech zna twój adres, {name}. *Przeprowadzka?*', 'Za dużo, {name}. *Ale odważnie i słusznie.*',
      ],
    },
    // układy, o których się opowiada
    feat: {
      sevens: ['*7, 7, 7!* W automacie wyłyby syreny.', 'Trzy siódemki! *Zrób zrzut ekranu.*', '{name}! *Trzy siódemki!* Kot zemdlał.'],
      five: [
        '*{cards} kart* i dalej żyjesz! Szacun.', 'Zbierasz karty czy *grasz?* {cards} sztuk!', '{cards} kart w ręku. *Wachlarz gotowy.*',
        'Po kawałku, po kawałku i *wygrane!*',
        '{cards} kart, {name}! *Masz jeszcze miejsce?*',
      ],
      made: [
        '*Równe 21!* Krawiec nie uszyłby lepiej.', '21 z kawałków. *Puzzle ułożone.*', 'Co do oczka. *Zegarmistrz.*', '*21!* Nie blackjack, ale i tak klaszczę.',
        'Sam środek tarczy. *21.*',
        '*21*, {name}! Jak odmierzone.',
      ],
    },
    // wynik o jedno oczko
    near: {
      win: [
        'O *jedno oczko!* Wystarczy.', '{mine} na {his}. *Na styk, ale nasze.*', 'Fotofinisz! *Wygrana o włos.*', 'Jedno oczko, *a cała stawka*.',
        '{name}, *o paznokieć!* Ale wygrane.',
      ],
      lose: [
        'O *jedno oczko*. Jedno!', '{his} na {mine}. *Centymetr od mety.*', 'Zabrakło *jednego*. Najgorszy gatunek przegranej.',
        'Jedno oczko różnicy. *Krupier udaje skromnego.*', 'Tak blisko, że *aż niegrzecznie*.',
        '{name}, *jedno oczko*. Kot nie może patrzeć.',
      ],
      twenty: [
        'Miał *21* na twoje 20. Chamstwo.', '20 i przegrana? *Zgłoszę to kotu.*', 'Z 20 przegrywa się rzadko. *Właśnie dziś.*', 'Ręka piękna, *on bezczelny*.',
        '{name}, masz 20, a on *21*. Zero wstydu.',
      ],
    },
    slip: {
      win: [
        'Weszło, choć *{best}* było ciut lepsze.', 'Wygrana, ale *z małym grzeszkiem*.', 'Może być. Tabela wolała *{best}*.',
        'Szczęście przymknęło oko. *Ja nie.*', 'Weszło bokiem. Główne wejście to *{best}*.', 'Punkt za wynik, *pół za styl*.',
        'Nie czepiam się. *No dobra, trochę.*',
        '{name}, weszło, ale *{best}* ma do ciebie żal.',
      ],
      lose: [
        'Mały błąd, mała lekcja: tu gra się *{best}*.', 'Blisko, ale lepsze było *{best}*.', 'Drobiazg, a kosztuje. *{best}* na przyszłość.',
        'Takie grosze zjadają portfel. *{best}*.', 'Do ideału zabrakło jednego słowa: *{best}*.', 'Pomyłka jak okruszek. Lepiej *{best}*.',
        'Tabela szeptała *{best}*. Cicho, przyznaję.',
        '{name}, następnym razem *{best}*, dobrze?',
      ],
    },
    blunder: {
      win: [
        'Udało się, ale to *czyste szczęście*. Nieładnie.', 'Wygrana jest, ale *ruch był zły*. Ja to widziałem.', 'Fart. *Goły, bezczelny fart.*',
        'Nie ucz się z tego. *Proszę.*', 'Kasyno liczy, że zagrasz tak *znowu*.', 'Źle, ale z efektem. *Nie mów nikomu.*', 'Głupi ma szczęście. *Bez urazy.*',
        'Monety twoje, *wstyd też*.', 'Czasem nawet to wchodzi. *Czasem.*', 'Los dał nagrodę *przez pomyłkę*.', 'Wygrana *na bezczela*.',
        'Tabela prosi, *żeby o tym zapomnieć*.', 'Raz na ruski rok. *Właśnie minął.*',
        '{name}, los cię lubi. *Tabela nie.*', 'Nikomu nie mów, {name}. *Ja też zapomnę.*', '{name}, to nie był plan. *To był wypadek.*',
      ],
      lose: [
        'No i *zbambusione*. Było słuchać Bolca.', 'I po co to było? *Matma ostrzegała.*', 'Zdziwienie? *U mnie żadnego.*', 'Bolec mówił. *Bolec zawsze mówi.*',
        'Krupier dziękuje *za napiwek*.', 'To była lekcja. *Płatna.*', 'Tak się karmi kasyno. *Smacznego.*', 'Następnym razem *{best}*. Błagam.',
        'Nawet kot wiedział, że *{best}*.', 'Matma wysłała *fakturę*.', 'Tu pasowało *{best}*. Jak ulał.', 'Krupier chce *twój autograf*.',
        'Zapamiętaj ten ból. Leczy go *{best}*.', 'Bolec 1, *intuicja 0*.',
        '{name}, tu się gra *{best}*. Powtórz trzy razy.', 'Krupier nazwał to „{name}”. *Brawa.*', '{name}, *co to było?* Pytam poważnie.',
      ],
    },
    push: {
      good: [
        'Remis. *Nikt nie płacze*, gramy dalej.', 'Monety wracają *do domu*.', 'Tyle emocji i *nic*.', 'Oddał, co twoje. *Następna?*',
        'Remis. Kot nawet *nie drgnął*.', 'Remis. *Jak pogoda w listopadzie.*', 'Nikt nie wygrał, *nikt nie marudzi*.', 'Monety zrobiły kółko i *wróciły*.',
        'Po równo. *Nuda, ale tania.*', 'Remis to wygrana *dla leniwych*.', 'Zero do zera *po dogrywce*.', 'Darmowa rozrywka. *Dosłownie.*',
        'Po równo, {name}. *Nikt nie patrzył.*', '{name}, monety wyszły *tylko na chwilę*.',
      ],
      high: [
        'Po *{mine}* na głowę. Co za uprzejmość.', '{mine} i tylko remis? *Skandal.*', 'Taka ręka i *nic z tego*. Zapamiętam mu to.',
        'On też miał {mine}. *Co za tupet.*',
        '{mine} na {mine}, {name}. *Nuda na szczycie.*',
      ],
      bad: [
        'Remis po takim ruchu? *Bierz i uciekaj.*', 'Uszło na sucho. *Tym razem.*', 'Remis z takim ruchem *to prezent*.',
        'Monety wróciły *cudem*. Mówię poważnie.', '{name}, uratował cię remis. *Podziękuj mu.*',
      ],
    },
    natural: {
      win: [
        '*BLACKJACK!* Tego się nie uczy, to się ma.', 'As i dycha. *Poezja.*', 'Trzy do dwóch, *proszę państwa!*', '*BLACKJACK!* Kot wstał. To coś znaczy.',
        'Zero pracy, półtora zysku. *Szanuję.*', 'Rozdanie jak z bajki. *Uuaa!*', '*BLACKJACK!* Idę podzwonić dzwonkami.', '21 w dwóch kartach. *Elegancja.*',
        'Od razu 21. *To ja sobie usiądę.*', '*BLACKJACK!* Krupier szuka drobnych.', 'Trafia się raz na 21 rąk. *Serio, 21!*',
        '*BLACKJACK*, {name}! Krupier klęka.', '{name}! *21 z dwóch kart!* Dzwonki oszalały.',
      ],
      push: [
        'Dwa blackjacki i remis. *Okrutne.*', 'On też miał. *Bezczelny.*', 'Blackjack na blackjacka. *Nie wierzę.*',
        'Taki układ i *zwrot kosztów*. Boli.',
        '{name}, on też? *Zgłaszam protest.*',
      ],
      house: [
        'Blackjack krupiera. *Nic się nie dało zrobić.*', 'Miał to pod spodem *cały czas*.', 'Tu nie było ruchu. *Oddychaj.*',
        'Blackjack? U niego? *Przypadek. Chyba.*', 'Blackjack z pudełka. *Nikt nie zawinił.*', 'On raz na jakiś czas *też musi*.',
        'Szybko poszło. *Jak u dentysty.*', 'Krupier nawet *nie drgnął*.', 'Zabolało? Mnie też. *Dalej.*',
        '{name}, tu nawet ja *nic nie poradzę*.', 'Miał blackjacka, {name}. *Nic osobistego.*',
      ],
    },
    doubled: {
      win: [
        '*Podwójnie!* Widzisz, po co jest ten guzik?', 'DOUBLE wszedł *jak w masło*.', '*Dwa razy tyle!* Krupier sprawdza rachunek.',
        'Złoty guzik i *złote monety*.', 'Odwaga z matmą? *Najlepsza para.*', 'Krupier wypłaca *i wzdycha*.', '*Razy dwa!* Kot aż policzył.',
        'Takie ręce *robią wynik*.', 'Podwójnie znaczy *podwójnie*.',
        '{name} i DOUBLE. *Piękna para.*', '{name}, *razy dwa!* Szuflada za mała.',
      ],
      lose: [
        'DOUBLE nie wszedł, ale *było warto*.', 'Podwójny ból, *dobra decyzja*.', 'Raz boli, a *średnio zarabia*.', 'Razy dwa działa *w obie strony*.',
        'Nie weszło, ale *dalej bym podwajał*.', 'Jedna karta i taka? *No wiesz co.*', 'Dobry DOUBLE *też przegrywa*. Rzadziej.',
        'Podwójnie boli, *potrójnie uczy*.',
        '{name}, *podwajaj dalej*. To się zwraca.', 'Dwie stawki w piach, {name}. *Ruch i tak dobry.*',
      ],
    },
    splitted: {
      win: [
        'Wszystkie ręce *twoje!*', 'Rozdzielone i *wygrane*. Klasa.', 'Klonowanie *popłaca*.', 'Krupier płaci *kilka razy*. Cudnie.',
        'Z jednej pary *taki urodzaj*.',
        '{name}, *same wygrane!* Ośmiornica patrzy.',
      ],
      lose: [
        'Split nie pomógł, *ale próba słuszna*.', 'Dwa razy nic. *Zdarza się.*', 'Rozwód się *nie udał*.', 'Plan był dobry. *Obsada zawiodła.*',
        'Rozdzielone, *a nieszczęście wspólne*.',
        '{name}, *pech na raty*. Zdarza się.',
      ],
      mixed: [
        'Jedna weszła, jedna nie. *Życie.*', 'Raz tak, raz siak. *Klasyka splitu.*', 'Raz na wozie, *raz pod wozem*.', 'Jedna płaci *za drugą*.',
        'Remisik w rodzinie. *Zgoda musi być.*',
        '{name}, raz do kieszeni, *raz z kieszeni*.',
      ],
    },
    streak: {
      win: [
        'Seria {streak}! *Świece aż trzeszczą.*', '{streak} z rzędu. *Nie wstawaj od stołu.*', 'Passa {streak}! Krupier *luzuje kołnierzyk*.',
        '{streak} z rzędu. *Kot przestał spać.*', 'Passa {streak}. *Nie zmieniaj nawet krzesła.*', '*{streak}!* Krupier sprawdza, czy nie śni.',
        'Idzie jak burza. *{streak} i leci dalej.*', 'Passa {streak}. *Kto tu kogo uczy?*',
        '{streak} z rzędu, {name}! *Nie mrugaj.*', '{name}, passa {streak}! *Krupier się poci.*',
      ],
      lose: [
        'Seria w plecy. *To się odwróci. Kiedyś.*', 'Znowu nic. Zmniejsz stawkę, *nie ambicje*.', 'Talia się obraziła. *Pogłaszcz kota.*',
        'Karty *nie pamiętają*, że już {streak} w plecy.', 'Gorsza chwila. *Stawka w dół, głowa w górę.*', 'Seria jak z horroru. *Świece pasują.*',
        'Przerwa to też *dobry ruch*.', 'Tu nikt nie odrabia na siłę. *Spokojnie.*',
        '{name}, {streak} w plecy. *Mniejsza stawka i oddech.*', '{name}, karty zmienią zdanie. *Albo nie.*',
      ],
    },
    big: [
      '*+{net}!* Uuaa, stawiasz pizzę!', '*+{net}!* Krupier wyszedł zapalić.', '*+{net}!* Kot chce swój udział.', '*+{net}!* Kasyno wpisze to w koszty.',
      '*+{net}!* Krupier liczy dwa razy.', '*+{net}!* Kupuję większe dzwonki.',
      '*+{net}!* {name}, pożycz na dzwonki.',
    ],
    // po dłuższym siedzeniu, bez zatrzymywania gry
    session: {
    },
    bets: {
      max: [
        '*500?* Kasyno już parzy ci kawę.', 'Maks na stół. *Portfel przełknął ślinę.*', 'Grubo. *Portfel chudnie równie szybko.*',
        'Najwyższa stawka, *najwyższe tętno*.', 'Po 500 na raz? *Krupier lubi takich gości.*',
        '*500*, {name}? Krupier poprawił krawat.',
      ],
      min: ['Dyszka? *Z takim portfelem?*', 'Skromnie. *Krupier szykuje drobne.*', 'Mała stawka, *spokojny sen*.', '{name}, *dyszka?* Monetom jest przykro.'],
    },
    insurance: {
      ask: [
        'Z zabezpieczeniem to *nie ma zabawy*.', 'Zabezpieczenie? *My tu gramy na żywioł.*', 'Kasyno samo proponuje. *To już podejrzane.*',
        'Bez zabezpieczenia jest *więcej emocji*.', 'Ma dychę w {ins}%, a opłaca się od 34%. *Odpuść.*', 'Jak kasyno chce pomóc, *łap się za portfel*.',
        'Składka zjada zysk. *Klasyka ubezpieczeń.*', 'Bezpiecznie to jest *w domu*.', 'Polisa za pół stawki? *Dziękujemy, postoimy.*',
        'To ubezpieczenie ubezpiecza *kasyno*.', 'Ładnie prosi, *brzydko liczy*.', 'Dycha w {ins}%, a poza tym *płacisz za strach*.', 'Nie. *Po prostu nie.*',
        'Kot się nie ubezpiecza, *a ma dziewięć żyć*.',
        '{name}, z zabezpieczeniem to *nie ma zabawy*.', '{name}, nie. *Polisa to pułapka.*', 'Ubezpieczać się, {name}? *Od czego, od wygranej?*',
      ],
      took: [
        'Dobra, dobra. *Kask też założysz?*', 'Phi. *Bezpieczeństwo przede wszystkim.*', 'Romantyzm *właśnie umarł*.', 'Zapnij też *pasy*.',
        'Kasyno *dziękuje za składkę*.', 'No trudno. *Kocyk podać?*',
        '{name}... *a tak dobrze szło*.',
      ],
      declined: [
        '*I to rozumiem!*', 'Bez polisy. *Szanuję.*', 'Na żywioł! *Uuaa!*', 'I prawidłowo. *Polisa płacze w kącie.*', 'Odwaga z *uzasadnieniem*.',
        'Kasyno *liczyło na inną odpowiedź*.',
        '*{name}* bez kasku! Szanuję.',
      ],
      saved: [
        'No proszę, *polisa zadziałała*. Nie przyzwyczajaj się.', 'Tym razem zabezpieczenie *się przydało*. Fart.',
        'Zepsuty zegar też *dwa razy dziennie ma rację*.', 'Raz na jakiś czas *nawet to wchodzi*.',
        '{name}, polisa wypłaciła. *Raz w życiu.*',
      ],
    },
    idle: [
      'Halo? *Karty stygną.*', 'Spokojnie, krupier ma *całą wieczność*.', 'Mogę zanucić, jak to *pomoże*.', 'Meeting się zaczął, *co?*',
      'Kot już śpi. *Ty nie musisz.*', 'Mrugnij dwa razy, jeśli *potrzebujesz pomocy*.', 'Świece się wypalają, *wiesz?*', 'Myślenie boli? *Przejdzie.*',
      'Kolejka ruszyła, *czy co?*', 'Krupier właśnie *postarzał się o rok*.', 'Jeśli to scroll, *to się obrażam*.', 'Twój przystanek? *Nie przegap.*',
      'Cisza. *Słychać, jak kot śni.*', 'Policzyłem świece. *Dwa razy.*', 'Dzwonki mi *rdzewieją*.', 'Kartom *zimno w plecy*.',
      'Ktoś coś mówi? *Kiwaj głową i graj.*',
      '{name}? *Halo, halo.*', '{name}, karty *czekają na wyrok*.', 'Krupier pyta, czy {name} *jeszcze oddycha*.',
      '{name}, jeśli śpisz, *to chociaż nie chrap*.',
    ],
    poke: [
      'Ej, *łapy!*', '*Łaskocze!*', 'Klikaj w przyciski, *nie we mnie*.', 'Za szturchanie *nie płacą*.', 'Mam ci oddać? *No.*',
      'Jeszcze raz i *podpowiadam źle*.', 'Bolec. Nie *guzik*. *Bolec.*', 'Dzwonki są *do ozdoby*.', 'I co, *fajnie ci?*', 'Nos jest *prawdziwy*. Zostaw.',
      'Nie jestem *automatem*. Reszty nie wydaję.', 'Dobra, *policzyłem to sobie*.', 'Szturchaj krupiera. *On nie zauważy.*',
      'Tak, jestem *miękki*. I co z tego?', 'Blond jest *naturalny*. Nie sprawdzaj.',
      '{name}, *łapy przy sobie!*', '{name}, szturchaj karty, *nie doradcę*.', 'Powiem Talii, {name}. *Ona drapie.*',
    ],
    sheet: {
      hint: [
        'Gubisz się? W rogu masz *ściągę*.', 'Nie zgaduj. *Ściąga* leży w prawym rogu.', 'Podpowiem: *kolorowa ikona* w rogu to ściąga.',
        '{name}, w rogu leży *ściąga*. Nikt nie patrzy.',
      ],
      back: [
        'Większość kasyn pozwala na ściągę. *Serio.*', 'Ściąga? *Nic nie widziałem.*', 'Wkuj to, a *kasyno zapłacze*.', 'I co, *kto miał rację?*',
        'Kolorowe, co? *Własna robota.*', 'Szybki rzut oka i *od razu mądrzej*.', 'Na egzaminie by *wyrzucili*. Tu wolno.',
        'Kolory wchodzą łatwiej niż *hasło do wi-fi*.',
        '{name}, kasyna pozwalają na ściągę. *Serio.*', 'I proszę, {name}. *Jak po korepetycjach.*',
      ],
    },
    // środkowy palec: po ruchu, na który brak słów, i za ciągłe szturchanie
    finger: {
      move: [
        'Nie mam słów. *Mam palec.*', 'Strategię mam w palcu. *W tym.*', 'Za taki ruch należy się *tylko to*.', 'Tak, to dla ciebie. *Zapracowane.*',
        'Kasyno dziękuje, *a ja pozdrawiam*.', 'Chcesz rady? *Proszę bardzo.*', 'To nie przypadek. *To od serca.*', 'Cała strategia w *jednym geście*.',
        'Recenzja ruchu: *jeden palec na pięć*.', 'To nie wróżba. *To podsumowanie.*',
        '{name}, to *dla ciebie*. Za całokształt.', '{name}, *jeden palec, zero pytań*.',
      ],
      poke: [
        'Szturchasz? *No to masz.*', 'Prosisz się. *I proszę bardzo.*', 'Oddaję. *Z nawiązką.*', 'Dzwonki się zepsuły. *Palec działa.*',
        'Ostrzegałem. *Palec nie ostrzega.*', 'Proszę. *Pamiątka z kasyna.*',
        'Masz, {name}. *Z pozdrowieniami.*',
      ],
    },
    cat: [
      'Talia lubi cię *bardziej niż krupier*.', 'Nie rozpieszczaj jej. *Ona tu pracuje.*', 'Talia. Od talii kart. *Sam wymyśliłem.*',
      'Mruczy. *To na szczęście. Chyba.*', 'Kot tasuje, my gramy. *Uczciwy podział.*', 'Talia śpi *19 godzin*. Przez resztę tasuje.',
      'Ma swoją stronę w księdze. *Same skreślone myszy.*', 'Głaskanie *nie zmienia szans*. Sprawdzałem.', 'Raz zasnęła na asie. *Nikt jej nie budził.*',
      'Kartami się dzieli. *Miską nigdy.*', 'Ogon w lewo znaczy *nic*. W prawo też.',
      '{name}, masz sierść na rękawie. *Pamiątka.*', '{name}, ona udaje, że śpi. *Podsłuchuje.*',
    ],
    dealer: [
      'On nie gada. *Nigdy nie gadał.*', 'Nie zaczepiaj go. *Serio.*', 'Nikt nie widział jego twarzy. *Nawet ja.*', 'Pracuje tu od zawsze. *Dosłownie.*',
      'Kiedyś mrugnął. *Do dziś się o tym mówi.*', 'Pod kapeluszem ma *drugi kapelusz*.', 'Nie je, nie pije, *nie odpisuje*.',
      'Dobiera do 17, bo *tak mu kazali*.', 'Zapytałem o imię. *Zgasła świeca.*', 'Napiwków nie bierze. *Krępujące.*', 'Na firmowym zdjęciu *go nie widać*.',
      '{name}, nie patrz mu *w oczy*. Zresztą ich nie ma.', 'On zna twoje imię, {name}. *Nie ode mnie.*',
    ],
    candle: [
      'Ciemniej i od razu *ciekawiej*.', 'Oszczędzasz na świecach? *Szanuję.*', 'Zgaś wszystkie, a zobaczysz... *a nie, nic nie zobaczysz*.',
      'Romantycznie. *Tylko krupier się wierci.*', 'Zapal z powrotem, *bo nie widzę kart*.', 'Prąd? *Nie w tym zamku.*',
      '{name}, *nie dmuchaj*. To królewskie świece.',
    ],
    // po małej scence przy stole
    skit: {
      coin: [
        'Ona *zawsze* zrzuca. Taki ma fach.', 'Moneta spadła *sama*. Tak zeznała kotka.', 'Tak wyglądają *podatki* w tym kasynie.',
        '{name}, *nie podnoś*. To już jej.',
      ],
      moth: [
        'Ćma przyleciała do światła, *została dla kotki*.', 'Nawet ćma wie, że *ogień to zły zakład*.', 'Inni mają asa w rękawie, *ona ćmę na uchu*.',
        '{name}, nie machaj, *spłoszysz gościa*.',
      ],
      hat: [
        'Pod kapeluszem ktoś mieszka. *Nie pytaj.*', 'To jego *doradca*. Bierze w serze.', 'Mówiłem, że pod tym kapeluszem *jest ciasno*.',
        '{name}, umówmy się, że *nic nie było*.',
      ],
      mouse: [
        'Myszy tu *nie ma*. Tak stoi w regulaminie.', 'Talia dała jej *fory*. Jak zwykle.', 'Tak blisko kotki? To jak *HIT na 19*.',
        '{name}, ta mysz ma *lepsze nerwy* niż my.',
      ],
    },
    welcome: {
      any: [
        'Postaw coś i *ROZDAJ*. Będę patrzył ci na ręce.', 'Znowu ty! Krupier się ucieszył. *Po swojemu.*', 'Stawka, *ROZDAJ*, reszta to matma.',
        'Bolec na posterunku. *Rozdawaj!*', 'Dziś uczymy się *wygrywać mądrze*.', 'Krzesło jeszcze ciepłe. *Siadaj.*', 'Kolejka? Autobus? Nuda? *Dobry adres.*',
        'Krzesło to samo, *szczęście nowe*.', 'Monety na stół, *smutki pod stół*.', 'Patrz na mnie, słuchaj tabeli. *Albo odwrotnie.*',
        'Zaczynamy grzecznie. *Potem się zobaczy.*', 'Kot przetasował. *Można siadać.*', 'Pięć minut? *To jakieś trzydzieści rąk.*',
        '{name}! Krzesło *samo się odsunęło*.', 'Siadaj, {name}. *Dziś czuję asy.*', 'Rezerwacja: {name}. *Proszę tędy.*',
      ],
      night: [
        'O tej porze grają *tylko najlepsi*.', 'Późno. *Karty to lubią.*', 'Cicho, *karty śpią*. Budzimy?', 'Sen jest dla tych, *co nie mają asa*.',
        'Jedna ręka i spać. *Jasne.*',
        '{name}, *jeszcze nie śpisz?* Krupier też nie.',
      ],
      work: [
        'W pracy, co? *Nic nie widziałem.*', 'Do spotkania zdążymy *trzy rozdania*.', 'Oficjalnie to *szkolenie z ryzyka*.',
        'Szef idzie? *Udawaj, że to Excel.*', 'Mikrofon wyciszony? *Ja mówię szeptem.*', 'Karta pracy, *karty do gry*. Prawie to samo.',
        '{name}, jak ktoś pyta, *to jest raport*.',
      ],
      resume: [
        'Twoja ręka czekała. *Ja też.*', 'Wracamy do *przerwanej ręki*.', 'Nikt nic nie ruszał. *Kot pilnował.*', 'Na czym stanęło? *Właśnie na tym.*',
        '{name}, twoja ręka *jest jeszcze ciepła*.',
      ],
      graduate: [
        'No to teraz *na serio*. Klikaj *ROZDAJ*.', 'Teoria za nami. *Stawka i jazda!*', 'Dyplom wydrukuję później. *Teraz ROZDAJ.*',
        '{name}, *dyplom w kieszeni*. Rozdajemy!',
      ],
    },
    lesson: {
      goal: ['Zasada jest jedna. Kto bliżej *21*, ten bierze monety.', '{name}, kto bliżej *21*, ten bierze monety.'],
      values: ['Ile warte są karty? *Dotknij i zobacz.*', '{name}, ile warte są karty? *Dotknij i zobacz.*'],
      number: ['Zwykła karta: *tyle, ile na niej stoi*.', 'Zwykła karta, {name}: *tyle, ile na niej stoi*.'],
      face: ['Walet, dama, król: *każdy po 10*.', 'Walet, dama, król. *Każdy po 10*, {name}.'],
      ace: ['As: *1 albo 11*, co ci bardziej pasuje.', '{name}, as to *1 albo 11*, co ci pasuje.'],
      hit: ['Masz *9*, czyli mało. *HIT* i dobierasz kartę.', '{name}, masz *9*, czyli mało. *HIT* i dobierasz.'],
      stand: ['*19!* Lepiej nie ruszać. *STAND*, czyli stoisz.', '*19*, {name}! Nie ruszaj. *STAND*, czyli stoisz.'],
      dealer: ['Teraz on. Poniżej *17* musi dobierać, *zawsze*.', '{name}, teraz on. Do *17* dobiera *zawsze*.'],
      won: ['Ponad 21 to *ZA DUŻO*. Wyleciał, monety *twoje!*', 'Ponad 21 to *ZA DUŻO*. {name}, monety *twoje!*'],
      danger: ['*16*, paskudna ręka. Dobierz i *zobacz, co grozi*.', '*16*, {name}. Dobierz i *zobacz, co grozi*.'],
      lost: ['*ZA DUŻO* i po stawce. Dlatego czasem *lepiej stać*.', '{name}, *ZA DUŻO*. Czasem *lepiej stać*.'],
      best: ['A teraz *najlepszy układ* w całej grze...', '{name}, a teraz *najlepszy układ* w całej grze...'],
      natural: ['As i dycha na start: *BLACKJACK!* Płaci *3 do 2*.', 'As i 10: *BLACKJACK*, {name}! Płaci *3 do 2*.'],
      double: ['*DOUBLE* to stawka razy dwa i *jedna* karta.', '{name}, *DOUBLE*: dwie stawki i *jedna* karta.'],
      doubled: ['*21* bije 19. Podwójna stawka, *podwójny zysk!*', '{name}, *21* bije 19. Zysk *razy dwa!*'],
      split: ['Para? *SPLIT* robi z niej *dwie osobne ręce*.', 'Para, {name}? *SPLIT* robi z niej *dwie ręce*.'],
      splitted: ['Dwie ręce, *dwie wygrane*. Kumasz bazę!', '{name}, dwie ręce, *dwie wygrane*. Kumasz bazę!'],
      finale: ['I to tyle, *umiesz w BJ!* Gdzie siadamy?', '{name}, *umiesz w BJ!* Gdzie siadamy?'],
    },
    wild: {
      lose: [
        'Wpadam tylko powiedzieć: *zbambusione*.', 'Nie mogłem na to patrzeć. Tu się gra *{best}*.', 'Psst. Następnym razem *{best}*.',
        'Krupier postawi ci pomnik. *Z twoich monet.*', 'Ten ruch było słychać *zza filaru*.', 'Mówiłem? *Czapka w rogu* włącza podpowiedzi.', 'Matma płacze. *Ja prawie.*',
        'Przerywam przerwę: tu gra się *{best}*.', 'Miałem wolne. *Ale to trzeba skomentować.*', 'Kotara się *zatrzęsła*. To ja, ze śmiechu.',
        'Kasyno pyta o *twój grafik*.', 'Na żywioł, tak. *Ale bez przesady.*', 'Bardzo odważnie. *Bardzo drogo.*',
        '{name}, wychodzę na chwilę *i takie rzeczy?*', 'Zza kotary mówię, {name}: *{best}*.', '{name}, *zbambusione*. I to na żywo.',
      ],
      win: [
        'Zły ruch, dobry wynik. *Nie przyzwyczajaj się.*', 'Szczęście ma dziś dyżur. *Rozum nie.*', 'Wygrało! *Ale mnie oczy bolą.*',
        'Tak się nie gra. *Gratulacje.*', 'Kasyno w szoku. *Ja też.*', 'Nie wiem, co to było, *ale zadziałało*.', 'Gdybym nie widział, *tobym nie uwierzył*.',
        'Karty dziś *przymykają oko*.', 'Źle zagrane i wypłacone. *Idę się położyć.*', 'Tabela prosi o *minutę ciszy*.',
        'Wynik jak marzenie, ruch *jak koszmar*.',
        '{name}, *tak nie wolno*. Ale gratuluję.', '{name}, kasyno chce wyjaśnień. *Ja też.*',
      ],
      longshot: [
        '{win}% szans i *weszło!* Uuaa!', 'To nie miało prawa się udać. *A jednak!*', 'Krupier przetarł oczy. *Tak myślę.*', 'Z takiej ręki? *No szacun.*',
        'Przy {win}% *wypada się zdziwić*.', 'Było {win}% szans. *Wystarczyło.*', 'Tabela mówiła „raczej nie”. *A tu proszę.*',
        'Kot otworzył *jedno oko*. To dużo.', 'Z niczego coś. *Krupier żąda powtórki.*', 'Prosto z dna *na szczyt*. Uuaa!',
        '{win}%, {name}! *Krupier zjadł kapelusz.*', '{name}, *skąd ty to wyjmujesz?!* Uuaa!',
      ],
      natural: [
        '*BLACKJACK!* Wpadłem tylko poklaskać.', 'Słyszałem okrzyk. *To był mój.*', '*BLACKJACK!* Dzwonki same zadzwoniły.', 'Wpadłem na oklaski. *Klap, klap.*',
        '21 od ręki. *Wracam za filar.*', 'Raz na 21 rąk. *Akurat musiałem to zobaczyć.*',
        '*BLACKJACK*, {name}! Daj autograf.',
      ],
      streak: [
        '{streak} z rzędu! *Musiałem to zobaczyć.*', 'Co tu się *wyprawia?!* {streak} z rzędu!', '*{streak} z rzędu!* Kasyno gasi światło.',
        'Liczyłem zza filaru: *{streak}*. Szok.', '{streak} z rzędu? *Zostaw coś innym.*',
        '{streak} z rzędu, {name}! *Zwołuję świadków.*',
      ],
      slump: [
        '{streak} w plecy. *Trzymaj się tam.*', 'Talia dziś gryzie. *Mniejsza stawka?*', '{streak} w plecy. Karty *nie mają pamięci*.',
        'Przyniosłem *chusteczki*. I radę: stawka w dół.', 'Może kawa? *Stół nie ucieknie.*', 'Zła seria. *Przerwa też jest ruchem.*',
        '{name}, {streak} w plecy. *Przyszedłem przytulić.*',
      ],
      big: [
        '*+{net}?!* Dla tego wyszedłem zza filaru.', '*+{net}!* Pożyczysz?', '*+{net}!* Krupier prosi o przerwę.', 'Słyszałem brzęk. *+{net}*, tak?',
        '*+{net}!* Mój sklepik już się cieszy.', '*+{net}!* Kot zamówił łososia.',
        '*+{net}*, {name}?! Aż mi dzwonek odpadł.',
      ],
      allin: [
        'Wszystko na stół? *Muszę to zobaczyć.*', 'Cała kasa? *Szanuję i się boję.*', 'Wszystko? *Trzymam kciuki i dzwonki.*',
        'Va banque. *Nawet świece zamilkły.*', 'Całość na środek. *Ja nie patrzę.*', 'Cały majątek? *Aż wstrzymuję oddech.*',
        '{name}, *wszystko?* Kot zakrył oczy.',
      ],
    },
    ticket: {
      rescue: [
        'Pusto w kieszeni? *Bolec ma zdrapkę.*', 'Kasyno wygrało bitwę. *Drap, gramy dalej.*', 'Nie płacz. *Zdrap.*', 'Zero? *Zero to świetny początek.*',
        'Krupier bierze, *Bolec daje*.', 'Na dno też trzeba *umieć dojść*. Drap.',
        'Bez łez, {name}. *Mam zdrapkę.*',
      ],
      again: [
        'Drugi raz dziś? *Dostajesz mniej.*', 'Znowu pusto? Ta jest *mniejsza*. Jutro wraca duża.', 'Bolec też ma budżet. *Tniemy koszty.*',
        'Druga zdrapka jest *chudsza*. Taki budżet.', 'Rada gratis: *mniejsze stawki*. I zdrapka.',
        '{name}, to już kolejna. *Budżet płacze.*',
      ],
      scraps: [
        'Zostały *drobne*. Graj po 10, jutro dam więcej.', 'Kasa na dziś *wydana*. Na małe stawki starczy.', 'Skarbonka pusta. *Ostatnie grosze* i gramy.',
        'To z mojej *świnki skarbonki*. Graj drobno.', 'Kieszenie wywrócone. *Masz, co było.*',
        '{name}, zostały *drobne*. Graj po 10.',
      ],
      reserve: [
        'Pusto? *To teraz zapasy.* Drap.', 'Portfel pusty, ale *masz zdrapki*.', 'Po to się je zbiera. *Drap!*', 'Na czarną godzinę? *Właśnie wybiła.*',
        'Zapasy jak u chomika. *Drap!*',
        '{name}, portfel pusty, *ale szuflada nie*. Drap.',
      ],
      stack: [
        'Kolejna zdrapka. *Masz już {n}.*', 'Zapas rośnie: *{n}*. Na czarną godzinę?', '*{n}* w kieszeni. Drap, kiedy chcesz.',
        'Dorzucam do stosiku. *Już {n}.*', 'Stosik: *{n}*. Nie psują się, spokojnie.', 'Kolekcjonerska żyłka? *Masz {n}.*',
        '{name}, masz już *{n}*. Hurtownia zdrapek.',
      ],
      wait: [
        'Co *{n} rozdań* daję zdrapkę. Do tej *jeszcze {left}*.', 'Zdrapka zawsze wygrywa. *Jeszcze {left}* i drapiesz.',
        'Dostaniesz ją też, *gdy zbankrutujesz*. Nie polecam.', 'Za wytrwałość, nie za wygrane. *Jeszcze {left}.*', 'Bilet się drukuje. *Jeszcze {left}.*',
        'Cierpliwość popłaca *co {n} rozdań*. Zostało {left}.', 'Zwykle parę stów, *czasem parę tysięcy*. Jeszcze {left}.',
        '{name}, zdrapka co *{n} rozdań*. Do tej *{left}*.',
      ],
      bonus: [
        '*{n} rozdań!* Masz zdrapkę. *Stuknij w bilet.*', 'Za wytrwałość. *Stuknij w bilet i drap!*', 'Bilet od Bolca. Nie pytaj skąd, *drap*.',
        'Minęło *{n} rozdań*. Drukarka coś wypluła.', 'Bilet dla wytrwałych. *Stuknij i drap.*', '{n} rozdań, jedna zdrapka. *Uczciwy kurs.*',
        'Paznokieć gotowy? *Bilet czeka.*',
        '{name}, masz *zdrapkę!* Stuknij w bilet.', 'Za {n} rozdań, {name}. *Drap na zdrowie.*',
      ],
      done: [
        '*+{total}!* Tylko nie na ubezpieczenia.', '*+{total}!* Bierz, zanim się rozmyślę.', '*+{total}!* Wracamy do stołu.',
        '*+{total}!* Nie wydaj od razu. Albo wydaj.', '*+{total}!* Paznokieć wart złota.', '*+{total}!* Kot nic nie dostał. Obraził się.',
        '*+{total}!* Krupier udaje, że nie widzi.', '*+{total}!* Od Bolca, z miłością.',
        '*+{total}!* {name}, stawiasz lody.', '*+{total}!* {name}, tylko bez szaleństw.',
      ],
    },
    visit: {
      first: ['To twoja *karta gościa*. Pieczątka za każdy dzień u nas.', '{name}, to twoja *karta gościa*. Co dzień pieczątka.'],
      next: [
        'Nowy dzień, *nowa pieczątka*.', 'Miło, że wpadasz. *Podbijamy kartę.*', 'Obecność *odnotowana*. Należy się.',
        'Krupier wyciągnął pieczątkę. *Poważna sprawa.*', 'Stuk! *Kolejny dzień do kolekcji.*', 'Krzesło cię *poznało*. Pieczątka też.',
        'Za samo przyjście *należy się premia*.', 'Stali goście mają *lepiej*. Proszę.', 'Karta prosi o *kolejny stempel*.',
        'Obecność: {name}. *Odhaczone.*', '{name}, *pieczątka z sercem*. Znaczy, z kierem.',
      ],
      back: [
        'Dawno cię nie było. *Pieczątki nie przepadły.*', 'O, kto wrócił! *Karta czekała.*', 'Kurz starty, karta gotowa. *Wchodź.*',
        'Już myślałem, że *masz życie*. Witaj!',
        '{name}! *Kopę lat.* Karta czekała.',
      ],
      last: [
        'Ostatnie pole. *Kasyno stawia.*', 'Siódma pieczątka! *Teraz będzie grubo.*', 'Ostatnia pieczątka. *Werble, proszę.*',
        'Siódmy dzień. *Nawet krupier wstał.*',
        '{name}, *ostatnie pole*. Werble!',
      ],
      done: [
        '*+{total}.* Jutro czeka *{next}*.', '*+{total}* na dobry start. Od jutra *{next}*.', 'Proszę, *+{total}*. Kolejny dzień to *{next}*.',
        '*+{total}* za obecność. Od jutra czeka *{next}*.', '*+{total}!* A kolejny dzień daje *{next}*.', 'Łap *+{total}*. Od piątej rano *{next}*.',
        '{name}, *+{total}*. Kolejny dzień to *{next}*.',
      ],
      full: [
        '*+{total}* i zdrapka! Karta pełna, *zaczynamy nową*.', '*+{total}* i zdrapka. *Karta do ramki!*', 'Komplet! *+{total}* i zdrapka ekstra.',
        '{name}, komplet! *+{total}* i zdrapka.',
      ],
    },
    hall: {
      light: [
        'Wracam! *Coś mnie ominęło?*', 'O, jaśniej. *Zapałek i tak nie było.*', 'Jest światło! *To na czym stanęło?*', '{name}, *już widać!* Na czym stanęło?',
      ],
      morning: [
        'Dzień dobry! *Kawa, as i można żyć.*', 'O tej porze krupier *ziewa*. Po swojemu.', 'Autobus spóźniony? *Stół punktualny.*',
        'Dzień dobry, {name}! *Kawa czy as?*',
      ],
      work: [
        'Meeting się dłuży? *Stół nie.*', 'Kamerka wyłączona? *To gramy.*', 'Kawa, karty, *kalendarz poczeka*.', 'Mail może poczekać *jedną rękę*.',
        'Kto wymyślił spotkanie *o spotkaniu?*', 'Status: *zaraz wracam*. Gramy!', 'Excel też ma tabelki. *Nasza płaci.*',
        'Przerwa na kawę? *Przerwa na karty.*', 'Prezentacja się ładuje? *My już gotowi.*',
        '{name}, *szef nie patrzy*. Chyba.', 'Pracujesz, {name}? *Ja też nie.*',
      ],
      monday: [
        'Poniedziałek. *Tu przynajmniej rozdają.*', 'Strategii na poniedziałek brak. *Na karty jest.*', 'Tydzień zaczyna się *od asa*. Oby.',
        '{name}, przeżyjemy *ten poniedziałek*.',
      ],
      friday: [
        'Piątek! *Krupier włożył ten sam strój.*', 'Weekend puka. *Otwieramy kartami.*', 'Piątek po pracy. *Najlepsze krzesło wolne.*',
        'Piątek, {name}! *Krzesło już czeka.*',
      ],
      weekend: [
        'Weekend! *Budzik niech się wstydzi.*', 'Sobota, niedziela, *stół się nie dzieli*.', 'Wolne? *Kot ma wolne cały tydzień.*',
        'Weekend, {name}! *Stół otwarty.*',
      ],
      // dni z kalendarza, nazwy zna occasion() w game/coach.js
      days: {
        newyear: ['Szczęśliwego *nowego rozdania!*', 'Postanowienie na ten rok? *Stać na 17.*', '{name}, *asów na cały rok!*'],
        valentine: ['Walentynki. *Kier dziś w cenie.*', 'Krupier dostał kartkę. *Dwójkę trefl.*', '{name}, ten *kier* jest od kotki.'],
        blackjack: ['Dziś *Dzień Blackjacka!* Serio, jest taki.', 'W USA piszą dziś 3/2. *Tyle płaci blackjack!*', '{name}, dziś *nasze święto!* Dzień BJ.'],
        fools: [
          'Dziś krupier dobiera do 30. *Prima aprilis.*', 'W szuflerze same asy. *Żartuję. Sześć uczciwych talii.*', '{name}, dziś płacę *podwójnie*. Żartuję.',
        ],
        halloween: ['Krupier dziś *bez przebrania*.', 'Buu! *To tylko ja. I gość bez twarzy.*', '{name}, *cukierek albo as!*'],
        xmas: ['Wesołych! *Wolne krzesło dla gościa czeka.*', 'Uszka zjedzone? *To do stołu. Tego drugiego.*', 'Wesołych, {name}! *As pod choinką.*'],
        eve: ['Do północy zdążymy *parę rąk*.', 'Trzy, dwa, jeden... *rozdajemy!*', '{name}, *ostatnia ręka roku?* Akurat.'],
        friday13: ['Piątek 13. *Karty nie znają kalendarza.*', 'Piątek 13. *Ręka z 13 jest gorsza.*', '{name}, *pecha nie ma*. Jest wariancja.'],
        twentyone: ['Dziś *21*. Lepszej daty nie będzie.', '21. dzień miesiąca. *To znak. Albo kalendarz.*', '{name}, dziś *21*. Wypada zagrać.'],
      },
      // to, co akurat leci za oknem, z almanac() w game/calendar.js
      seasons: {
        winter: ['Pada śnieg. *Karty nie marzną.*', 'Zima? *Przy świecach ciepło.*', 'Bałwan za oknem. *Drugi przy kartach.*', '{name}, wchodź. *Tam zimno.*'],
        spring: ['Wiosna! *Nawet trefle kwitną.*', 'Płatki za oknem, *asy w talii*.', '{name}, wiosna! *Katar i karty.*'],
        summer: ['Świetliki za oknem, *świece u nas*.', 'Upał? *Krupier od lat siedzi w cieniu.*', '{name}, lato! *Kotka śpi jak spała.*'],
        autumn: ['Liście lecą. *Karty też.*', 'Jesień. *Idealna na parę rąk.*', '{name}, plucha. *Zostań na rękę.*'],
      },
      won: [
        'Ostatnio *+{net}*. Krupier źle sypia.', 'Pamiętam to *+{net}*. Kasyno też.', '*+{net}* ostatnim razem. Dokładka?', '{name}, *+{net}* i co? Dokładka?',
      ],
      lost: ['Ostatnio *-{net}*. Karty już zapomniały.', 'Było *-{net}*. Dziś nowa talia.', '{name}, *-{net}?* Stare dzieje.'],
      rich: [
        'Uuaa, *{balance}* monet! Pożyczysz?', 'Z taką kasą *krupier ci się kłania*.', '*{balance}?* Wezwę ochronę. Dla krupiera.',
        'Przy *{balance}* kasyno mówi „dzień dobry”.', '*{balance}* monet. A ja mam trzy dzwonki.',
        '{name}, *{balance}!* Adoptujesz?',
      ],
      poor: [
        'Cienko z monetami. *Odegramy się.*', 'Kieszeń lekka, *serce mężne*.', 'Portfel na diecie. *Karty na deser.*', 'Monet mało, *miejsca dużo*. Siadaj.',
        'Spokojnie, *Bolec ma zdrapki*.',
        '{name}, *odkujemy się*. Siadaj.',
      ],
      english: ['Hej, wracamy do *polskiego*. Uff.', '{name}, wracamy do *polskiego*.'],
    },
    /** Sklepik. Kwestie o rzeczach mają te same klucze co półki w game/wardrobe.js. */
    shop: {
      first: ['Mój *sklepik!* Same ozdoby. Szans nie sprzedaję.', '{name}, oto mój *sklepik!* Szans nie sprzedaję.'],
      hello: [
        'Przymierzanie *nic nie kosztuje*. Klikaj śmiało.', 'Co dziś zmieniamy? *Stół, karty, kotkę czy mnie?*',
        'Nic tu nie pomaga wygrywać. *Za to jak wygląda!*', 'Zapraszam! *Dotykać można, lizać nie.*',
        '{name}, *tobie pasuje wszystko*. Klikaj.',
      ],
      shelf: {
        cloth: ['Sukno to *połowa klimatu*. Druga połowa to ja.', 'Tu się zmienia *obrus*. Znaczy, sukno.', '{name}, *jaki kolor* ma dziś szczęście?'],
        back: ['Rewersy. *Pod spodem ta sama uczciwa talia.*', 'Tył karty. Przodu *nie poprawiam*, nie wolno.', '{name}, tu karty zmieniają *plecy*.'],
        coat: ['Talia pozwala się przebrać. *Za drapanie.*', 'Garderoba kotki. *Tylko bez kąpieli.*', '{name}, kotka *nie ma się w co ubrać*.'],
        suit: ['O, *wreszcie coś o mnie!*', 'Moja szafa. *Proszę nie wąchać.*', '{name}, *ubierz mnie ładnie*.'],
      },
      cloth: {
        emerald: ['Szmaragd. *Klasyka, na tym się zaczynało.*', 'Szmaragd, {name}. *Podobno przynosi asy.*'],
        burgundy: ['Burgund. *Nie widać na nim wina.*', 'Burgund, {name}. *Elegancko i trochę groźnie.*'],
        leather: ['Siodło. *Western, tylko bez koni.*', 'Siodło, {name}. *Tylko nie wierzgaj.*'],
        navy: ['Granat. *Poważny jak krawat na meetingu.*', 'Granat, {name}. *Noc w garniturze.*'],
        plum: ['Śliwka. *Kolor pieniędzy po zmroku.*', 'Śliwka, {name}. *Nie do jedzenia.*'],
      },
      back: {
        velvet: ['Aksamit. *Miękki jak moje żarty.*', 'Aksamit, {name}. *Aż chce się pogłaskać kartę.*'],
        navy: ['Atrament. *Podpisane i zatwierdzone.*', 'Atrament, {name}. *Palców nie brudzi.*'],
        paws: ['Łapki. *Kotka odcisnęła każdą osobiście.*', 'Łapki, {name}. *Każda z autografem.*'],
        harlequin: ['Arlekin. *Mój krój, moja krew.*', 'Arlekin, {name}. *Trochę mnie w każdej karcie.*'],
        stars: ['Niebo. *W gwiazdach stoi: dobierać do 17.*', 'Niebo, {name}. *Pomyśl życzenie i dobieraj.*'],
      },
      coat: {
        ginger: ['Ruda. *Oryginał, nie do podrobienia.*', 'Ruda, {name}. *Charakter w komplecie.*'],
        black: ['Czarna. *Pecha przynosi tylko krupierowi.*', 'Czarna, {name}. *W nocy widać tylko oczy.*'],
        patches: ['Łaciata. *Trzy kolory, zero litości.*', 'Łaciata, {name}. *Każda łata ma imię.*'],
        siamese: ['Syjamka. *Patrzy, jakby znała twoje karty.*', 'Syjamka, {name}. *Ocenia cię, ale z klasą.*'],
        queen: ['Królowa. *Od dziś ona tu rządzi. Jak zawsze.*', 'Królowa, {name}. *Ukłon obowiązkowy.*'],
      },
      suit: {
        classic: ['Ja, *wersja oryginalna*. Bestseller.', 'Klasyk, {name}. *Dobrego się nie poprawia.*'],
        forest: ['Leśnik. *Pasuje mi do sukna.*', 'Leśnik, {name}. *Dzwonki leśne, a jakże.*'],
        ember: ['Płomień. *Gorąco tu, czy to ja?*', 'Płomień, {name}. *Gaśnica stoi za filarem.*'],
        royal: ['Magnat. *Proszę mówić: panie prezesie.*', 'Magnat, {name}. *Od teraz droższe żarty.*'],
        domino: ['Domino. *Elegancja, której nie rozumiem.*', 'Domino, {name}. *Tylko mnie nie popychaj.*'],
      },
      nudge: [
        'Pasuje. *To jak, pakować?*', 'Leży idealnie. *Złoty guzik na dole.*', 'Patrzeć można długo. *Kupić szybko.*',
        '{name}, *bierz*, póki kotka na tym nie usiadła.',
      ],
      short: ['Trochę brakuje. *Stół czeka.*', 'Na to trzeba jeszcze *pograć*.', 'Na kredyt nie daję. *Nawet sobie.*', '{name}, brakuje *paru rozdań*.'],
      bought: [
        'Zapakowane! *Znaczy, już założone.*', 'Dobry gust. *Drogi, ale dobry.*', 'Interes życia. *Mojego.*', 'Sprzedane! *Reklamacji nie przyjmuję.*',
        'Monety poszły, *styl został*.', 'Czysty zysk. *Dla mnie i dla oczu.*',
        '{name}, *świetny wybór*. Dla mnie też.', 'Sprzedane, {name}! *Paragonu nie będzie.*',
      ],
      all: ['Cały sklepik *wykupiony!* Idę na urlop.', '{name}, *puste półki!* Idę na urlop.'],
    },
    folder: {
      hello: [
        'Zamek prowadzi księgę o każdym. *Ta strona jest twoja.*', 'Wszystko zapisane. *Nawet to, co wolisz zapomnieć.*',
        'Stuknij w odznakę, *to powiem, za co jest*.', 'Liczby nie kłamią. *Ja czasem, dla efektu.*', 'Twoja historia. *Bez cenzury.*',
        'Strona: *{name}*. Ściśle tajne.', '{name}, *tu jest cała prawda*. No, prawie.',
      ],
      fresh: [
        'Nowa odznaka! *Błyszczy, aż miło.*', 'Doszło coś nowego. *Patrz, gdzie iskrzy.*', 'Świeża odznaka! *Jeszcze ciepła.*',
        '{name}, *nowa odznaka!* Zaraz ją wypoleruję.',
      ],
      empty: [
        'Pusto jak w portfelu po weekendzie. *Zagraj coś.*', 'Czysta kartoteka. *Zaraz to zmienimy.*', 'Biała kartka. *Zapiszmy ją kartami.*',
        '{name}, na razie mamy tylko *imię*. Zagraj coś.',
      ],
      stamps: [
        'Jedna pieczątka *na dzień*, od piątej rano. Czeka przy stole.', 'Siedem pieczątek to *zdrapka ekstra*. Dni nie muszą być z rzędu.',
        'Przerwa *nic nie kasuje*. Karta poczeka.', '{name}, jedna *na dzień*. Komplet to też zdrapka.',
      ],
      sure: ['Monety, odznaki, *wszystko zniknie*. Na pewno?', '{name}, *imię też przepadnie*. Na pewno?'],
    },
    summary: {
      topWin: [
        'Bezbłędnie i z zyskiem. *Kasyno prosi o litość.*', 'Gra jak z książki, *monety jak z bajki*.', 'Nie mam się *do czego przyczepić*. Skandal.',
        '{name}, *bez jednej skazy*. I z zyskiem!',
      ],
      topLose: [
        'Gra perfekcyjna, karty podłe. *To pech, nie ty.*', 'Matma cię kocha. *Karty jeszcze nie.*', 'Zagrane na szóstkę, *karty na jedynkę*.',
        '{name}, *gra na medal*. Karty na dywanik.',
      ],
      goodWin: [
        'Dobra robota. Parę grzeszków, *ale kasa się zgadza*.', 'Solidnie. *Krupier zapamiętał twoją twarz.*', 'Głowa pracuje, *monety też*.',
        '{name}, *solidna robota*. Kasyno notuje.',
      ],
      goodLose: [
        'Grane z głową, *talia bez serca*.', 'Gra była niezła, *tylko karty nie*.', 'Wynik do kosza, *gra do pochwały*.',
        '{name}, głowa *na plus*, karty na minus.',
      ],
      midWin: [
        'Na plus, choć matma *kręci nosem*.', 'Zysk jest, *ale trochę z łaski kart*.', 'Wyszło. *Nie pytaj jak.*', '{name}, *zysk jest*. O stylu porozmawiamy.',
      ],
      badWin: [
        'Na plusie? Przy takiej grze? *Kup los na loterii.*', 'Szczęście odwaliło *całą robotę*.', 'Matma zemdlała, *portfel tańczy*.',
        '{name}, *jak?!* Tabela żąda wyjaśnień.',
      ],
      explain: {
        cost: [
          '*Cena błędów:* tyle średnio kosztują złe ruchy.', '{name}, tyle *średnio* kosztowały cię złe ruchy.',
          'Każdy zły ruch ma cenę. *Tu jest rachunek.*', '{name}, to *cena błędów*. Im mniej, tym lepiej.',
        ],
        luck: [
          'Reszta wyniku to *szczęście albo pech*. Karty, nie ty.', '{name}, reszta wyniku to *karty, nie ty*.', 'Tego się *nie wyćwiczy*. To tylko karty.',
          '{name}, na to *nikt nie ma wpływu*. Nawet kot.',
        ],
        rest: [
          'Przy grze bez błędów wychodzi się tu *na zero*.', 'Liczy się ruch, *nie wynik*. Karty nie słuchają.', 'Stuknij w niebieskie *i*, to wyjaśnię.',
          '{name}, *patrz na ruchy*, nie na wynik.',
        ],
      },
    },
    // premia za odznaki, które stół ogłasza hurtem
    premium: ['Kasyno płaci za medale. *+{total}!*', 'Za odznaki też są monety. *+{total}!*', '{name}, premia za odznaki: *+{total}!*'],
    // recepcja: gracz wpisuje imię
    hello: {
      ask: ['Siema! Jestem *Bolec*. A ciebie jak *wołają?*'],
      late: ['Tyle kart za nami, a ja dalej *nie znam imienia*.', 'Głupio pytać dopiero teraz, ale *jak masz na imię?*'],
      change: ['Nowe imię? *Paszportu nie sprawdzam.*', 'Zmieniamy? *Nikomu nie powiem.*', '{name} już się znudziło? *Pisz.*'],
      nice: [
        '{name}! *Brzmi jak ktoś, kto dobiera do 21.*', '{name}. *Ładnie.* Krupier już ćwiczy wymowę.', 'Miło mi, *{name}*. Kot też kiwnął głową.',
        '{name}, *zapisane*. Atramentem sympatycznym.',
      ],
      skip: ['Bez imienia? *Szanuję.* W kasynie to norma.', 'Tajemniczy gość. *Lubię takie historie.*'],
      known: {
        bolec: ['Bolec razy dwa? *Kasyno tego nie wytrzyma.*'], lolek: ['Lolek? *To gdzie masz swojego Bolka?*'], joker: ['Joker to *ja*. Ale dobrze, gramy na zmianę.'],
        cat: ['Imię po kotce? *Ona chce tantiem.*'], dealer: ['Krupier? *Ten drugi już się martwi o etat.*'], boss: ['Szef?! *Już sprzątam.* Ja tylko na chwilę usiadłem.'],
      },
    },
  },
  summary: {
    title: 'PODSUMOWANIE',
    ranks: { S: 'MISTRZ STRATEGII', A: 'REKIN STOŁU', B: 'STARY WYJADACZ', C: 'KUMATY GRACZ', D: 'TURYSTA', E: 'CZYSTY BAMBUS', none: 'ŚWIEŻAK' },
    hands: 'rozdania', right: 'dobre ruchy', result: 'wynik', cost: 'cena błędów', luck: 'szczęście', bad: 'pech',
    all: 'wszystkie', wrong: 'z błędem', none: 'Ani jednego błędu. Szacun!',
    better: '{move} na {sum}, lepiej {best}', insurance: 'Ubezpieczenie się nie opłaca',
    scroll: 'przewiń',
  },
  /** Sklepik Bolca. Nazwy rzeczy mają te same klucze co półki w game/wardrobe.js. */
  shop: {
    title: 'Sklepik Bolca', openLabel: 'Sklepik Bolca: ozdoby za monety z gry', priceLabel: '{name}, {price} monet',
    kinds: { cloth: 'sukno', back: 'rewers kart', coat: 'futro kotki', suit: 'strój Bolca' },
    used: 'w użyciu', tried: 'na próbę', owned: 'kupione',
    buy: 'KUP ZA {price}', short: 'BRAKUJE {left}', keep: 'ZOSTAW {n} NA GRĘ',
    items: {
      cloth: { emerald: 'SZMARAGD', burgundy: 'BURGUND', leather: 'SIODŁO', navy: 'GRANAT', plum: 'ŚLIWKA' },
      back: { velvet: 'AKSAMIT', navy: 'ATRAMENT', paws: 'ŁAPKI', harlequin: 'ARLEKIN', stars: 'NIEBO' },
      coat: { ginger: 'RUDA', black: 'CZARNA', patches: 'ŁACIATA', siamese: 'SYJAMKA', queen: 'KRÓLOWA' },
      suit: { classic: 'KLASYK', forest: 'LEŚNIK', ember: 'PŁOMIEŃ', royal: 'MAGNAT', domino: 'DOMINO' },
    },
  },
  folder: {
    openLabel: 'Księga gości: odznaki i liczby', lockedLabel: 'Jeszcze nie zdobyta',
    naturals: 'blackjacki', best: 'największy zysk', streak: 'najdłuższa passa', net: 'BILANS', now: 'dziś',
    nameless: 'bez imienia', nameLabel: 'Zmień imię',
    /** Karta gościa w teczce: co z dzisiejszą pieczątką. */
    stamps: { in: 'Na dziś już jest, kolejna od 5:00.', wait: 'Dzisiejsza czeka przy stole.', full: 'Karta pełna! Nowa od 5:00.', none: 'Zagraj choć raz, a pierwsza pieczątka będzie czekać przy stole.' },
    badges: 'ODZNAKI', earned: 'NOWA ODZNAKA', secret: ['???', 'Sekret. Tyle wolno powiedzieć.'],
    premium: 'Każda daje {sum} monet i o {extra}% większe zdrapki za rozdania. Teraz: +{now}%.',
    homework: 'DO POĆWICZENIA', spot: '{you} przeciw {up}:', drill: 'Dwa dobre ruchy w tej samej sytuacji skreślają pole z listy.',
    clean: 'Pusto. Żadnych błędów do poprawki!', unknown: 'Błędy z gry trafią tutaj, żeby było wiadomo, co ćwiczyć.',
    fair: 'CZY KASYNO OSZUKUJE?', was: 'było', due: 'powinno', mine: 'twoje BJ', house: 'BJ krupiera', broken: 'krupier: za dużo',
    few: 'Policzymy po {n} rozdaniach, jeszcze {left}.', calm: 'Wszystko w normie. Różnice robi przypadek.', odd: 'Mocno odstaje, ale to nadal przypadek. Taki trafia się raz na stu gości.',
    about: 'O GRZE',
    contact: 'NAPISZ DO AUTORA', reset: 'ZACZNIJ OD ZERA', sure: 'SKASOWAĆ WSZYSTKO?', version: 'wersja {version}',
  },
  /** [nazwa, za co] */
  badges: {
    course: ['MATURA Z BJ', 'Cały samouczek, od zera do splitu.'],
    natural: ['BLACKJACK', 'As i dycha na start. Tego się nie uczy, to się ma.'],
    cat: ['DOBRA RĘKA', 'Kotka pogłaskana {n} razy. Mruczy na sam widok.'],
    buyer: ['PIERWSZY ZAKUP', 'Coś ładnego od Bolca. Reklamacji nie przyjmuje.'],
    scratch: ['ZŁOTY PYŁ', 'Zdrapanych zdrapek: {n}. Paznokieć odrośnie.'],
    bare: ['BEZ ZABEZPIECZENIA', 'Ubezpieczenie odrzucone {n} razy. Tak trzymać.'],
    streak: ['PASSA', '{n} wygranych z rzędu. Remis passy nie psuje.'],
    pair: ['DWIE PIECZENIE', 'SPLIT, po którym wygrały wszystkie ręce.'],
    double: ['RAZY DWA', '{n} rąk wygranych po DOUBLE. Odwaga prosto z tabelki.'],
    five: ['PEŁNA GARŚĆ', 'Wygrana ręka, w której jest co najmniej {n} kart.'],
    jack: ['CZARNY WALET', 'Blackjack z czarnym waletem. Ponoć stąd nazwa gry.'],
    miracle: ['CUD', 'Wygrana, na którą było mniej niż {n}% szans.'],
    book: ['KSIĄŻKOWO', '{n} dobrych ruchów z rzędu, bez jednego błędu.'],
    top: ['NAJWYŻSZA NOTA', 'Ocena S po {n} rozdaniach albo więcej, za jednym razem.'],
    finger: ['PALEC BOLCA', 'Za ruch, na który Bolcowi zabrakło słów.'],
    comeback: ['FENIKS', 'Od pustej kieszeni do {n} monet.'],
    guest: ['STAŁY GOŚĆ', 'Pełna karta: {n} dni z nami, nie muszą być z rzędu.'],
    regular: ['SETKA', '{n} rozdań. Krzesło zna już twój kształt.'],
    thousand: ['TYSIĄC I JEDNA RĘKA', '{n} rozdań. Jak w baśni, tylko z krupierem.'],
    rich: ['GRUBA RYBA', '{n} monet w portfelu. Krupier się kłania.'],
    collector: ['CAŁA SZAFA', 'Wykupiony cały sklepik. Bolec poleciał na urlop.'],
  },
  sheet: {
    title: 'ŚCIĄGA', closeLabel: 'Schowaj ściągę i wróć do gry', back: 'WRACAM DO GRY',
    hard: 'SUMA', soft: 'Z ASEM', pair: 'PARA',
    cell: 'Masz {you}, krupier {up}: {move}', here: 'To twoja ręka na stole.', or: 'Nie da się podwoić? Wtedy {move}.',
    how: 'Wiersz to ty, kolumna to krupier.', strip: 'Nie da się podwoić? Graj kolor paska.',
    insurance: 'Ubezpieczenie? Nigdy.', never: 'Na dłuższą metę zawsze się traci.',
  },
  visit: { title: 'KARTA GOŚCIA', sub: 'pieczątka co dzień od 5:00', holder: '{name}, co dzień od 5:00' },
  ticket: { title: 'ZDRAPKA', rescue: 'na nowy start', bonus: 'za {n} rozdań', extra: 'większa o {extra}% za odznaki',
    hint: 'drap palcem', mouse: 'drap kursorem', auto: 'ZDRAP ZA MNIE', take: 'BIORĘ {total}', next: 'DRAP DALEJ', left: 'w zapasie jeszcze {n}', in: 'za {left}', wait: 'Rozdań do następnej zdrapki: {left}' },
};

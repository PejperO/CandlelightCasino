/* Wyrocznia: poker z jedną wymianą, kula zamiast ekranu. */
export const plOracle = {
  games: { oracle: 'Wyrocznia' },
  oracle: {
    table: 'kula płaci', print: ['płaci od', 'pary waletów'], held: 'ZOSTAJE', draw: 'WYMIEŃ', stand: 'ZOSTAWIAM', follow: 'JAK BOLEC', followNote: 'zatrzymaj to, co on',
    count: { 0: 'wszystkie karty', 1: 'jedną kartę', 2: 'dwie karty', 3: 'trzy karty', 4: 'cztery karty', 5: 'wszystkie pięć' },
    keepLabel: 'Zatrzymaj {card}', dropLabel: 'Oddaj {card}', view: 'Masz {cards}. Wybierz karty, które zostają.',
    hands: {
      nothing: 'nic', low: 'niska para', jacks: 'para waletów+', twoPair: 'dwie pary', trips: 'trójka', straight: 'strit', flush: 'kolor', full: 'full', quads: 'kareta', straightFlush: 'poker', royal: 'królewski',
    },
  },
  banner: { jacks: ['STAWKA', 'WRACA'], twoPair: ['DWIE PARY!'], trips: ['TRÓJKA!'], run: ['STRIT!'] },
  summary: { keep: 'lepiej zostawić {cards}', burn: 'lepiej wymienić wszystko' },
  sheet: {
    oracle: {
      title: 'ŚCIĄGA: WYROCZNIA', head: ['układ', 'wraca stawek'], plan: 'CO ZATRZYMAĆ', how: 'JAK GRAĆ',
      order: ['cztery do królewskiego', 'dwie pary i lepsze układy', 'para od waletów w górę', 'trzy do królewskiego', 'cztery do koloru', 'niższa para', 'cztery do strita z rzędu', 'same figury, a jak ich brak: nic'],
      notes: ['Klikasz karty, które zostają, reszta idzie z dymem. Wymiana jest jedna.'],
    },
  },
  badges: {
    key: ['KLUCZNIK', 'Kupiony klucz do wieży. Ciężki i wart swojej wagi.'],
    lofty: ['WYSOKIE LOTY', 'Stawka {n} przy jednym ze stołów na wieży.'],
    summit: ['NA SZCZYCIE', 'Wygrana {n} albo więcej w jednym rozdaniu na wieży.'],
    quads: ['CZWORO Z KULI', 'Kareta albo lepszy układ u wyroczni.'],
    phoenix: ['Z POPIOŁÓW', 'Wszystkie pięć kart spalone, a potem wygrana.'],
    seer: ['JASNOWIDZ', '{n} najlepszych wyborów z rzędu u wyroczni.'],
  },
  say: {
    oracle: {
      first: ['Kula daje pięć kart. *Zatrzymaj dobre*, resztę spali.', '{name}, klikaj karty, które *zostają*. Reszta idzie z dymem.'],
      hello: ['Ona widzi przyszłość. *Ja liczę karty.* Zobaczymy, kto lepszy.', 'Nie pytaj jej o pogodę. *Obrazi się na tydzień.*', 'W kuli widać *twoje karty*. I czasem mój nos.', '{name}, kula *już cię zna*. Udawaj zaskoczenie.'],
      hint: {
        ready: ['Gotowe! *Nie ruszaj ani jednej.*', 'Tego się *nie poprawia*. Zostaw wszystko.', '{name}, *komplet*. Ręce z daleka od ognia.'],
        strong: ['Mocne! Zostaw układ, *resztę spal*.', 'To zostaje, a jeszcze może *urosnąć*.', '{name}, *trzymaj układ*. Reszta to opał.'],
        pair: ['Ta para *już oddaje stawkę*. Trzymaj ją.', 'Para od waletów? *Zostaje.* Reszta w ogień.', '{name}, *para zostaje*. Szukamy trzeciej.'],
        low: ['Mała para, ale *z ambicjami*. Zostaw ją.', 'Sama nie płaci, ale *trójka już tak*.', '{name}, zostaw *tę małą parę*. Serio.'],
        flush: ['Cztery do koloru! *Spal tę jedną.*', 'Brakuje *jednej karty* do koloru. Próbujemy.', '{name}, kolor *w drodze*. Jedna do ognia.'],
        straight: ['Cztery z rzędu. *Jedna do wymiany.*', 'Strit prosi o *jedną kartę*.', '{name}, strit *prawie jest*. Jedna w ogień.'],
        royal: ['Pachnie *królewskim*. Gramy o wszystko!', 'Rzadki zapach: *poker z koroną*. Trzymaj!', '{name}, to może być *ten jeden raz*. Trzymaj!'],
        high: ['Bieda, ale *figury zostają*. {win}% na zwrot.', 'Zostaw *tylko figury*. Reszta to podpałka.', '{name}, *figury zostają*, blotki do pieca.'],
        none: ['Nic tu nie ma. *Spal wszystko.*', 'Całość *do ognia*. Gorzej nie będzie.', '{name}, *ognisko!* Wymieniamy całą piątkę.'],
      },
      lucky: ['Nie tak miało być, *a wyszło*. +{net}.', 'Matma płacze, *kula się śmieje*. +{net}.', '{name}, *+{net}* wbrew rozsądkowi.'],
      wrong: ['Nie te karty *poszły z dymem*.', 'Kula milczy. *Ja też bym milczał.*', '{name}, *żal tej wymiany*. Zajrzyj w ściągę.'],
      monster: ['*x{times}!* Kula aż zaparowała!', 'Wyrocznia *mrugnęła*. To się nie zdarza!', '{name}! *+{net}!* Tego nie widziała nawet ona.'],
      ashes: ['Spalone wszystko, a tu *+{net}*. Feniks!', 'Z popiołu *do sakiewki*. Pięknie.', '{name}, *z popiołów!* +{net}.'],
      win: ['Kula mówi: *+{net}*. Lubię tę kulę.', 'Dobre karty zostały, *monety też*. +{net}.', 'Przepowiednia się *spełniła*. +{net}.', '{name}, *+{net}*. Wróżka kiwa głową.'],
      push: ['Para *oddaje stawkę*. Oddech i dalej.', 'Na zero. *Kula ziewnęła.*', '{name}, *stawka wraca*. Zawsze to coś.'],
      lose: ['Dobry wybór, *złe karty*. Bywa.', 'Kula pokazała *figę*. Bez maku.', 'Dym i tyle. *Wybór był dobry.*', '{name}, *dobrze zagrane*. Kula ma humory.'],
    },
  },
};

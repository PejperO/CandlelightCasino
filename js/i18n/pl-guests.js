/* Co mówią goście, gdy się ich zagadnie: wspólna pula na każde piętro i kilka własnych kwestii każdej postaci. */
export const plGuests = {
  guests: { talk: 'Zagadaj: {who}', wizard: 'czarodziej', viking: 'wiking', lady: 'dama', monk: 'mnich', plague: 'doktor', merchant: 'kupiec', king: 'król', queen: 'królowa', sultan: 'sułtan', doge: 'doża', paladin: 'paladyn', masque: 'ktoś w masce' },
  say: {
    guest: {
      hall: {
        any: [
          'Jestem tu na jedną rundę. *Od wtorku.*', 'Mam system. *Nie działa*, ale mam.', 'Nie patrz mi w karty. *Ja też się boję.*', 'Ten krupier *nigdy nie mruga*. Sprawdzałem.', 'W domu myślą, że jestem *na krucjacie*.',
          'Raz wygrałem kozę. *Dobra była koza.*', 'Ktoś tu pachnie *wygraną*. Albo serem.', 'Nie tak blisko, *płoszysz szczęście*.', 'Postawiłem na czerwone. *W blackjacku.* Długa historia.', 'Kotka usiadła mi na żetonach. *Uznałem to za znak.*',
          'Jeszcze jedna runda i idę. *Mówię to od zimy.*', '{name}? *Słyszało się* to i owo.', 'Patrzysz na koło? *Ono też patrzy.*', 'Barman mówi, że mam dość. *Zmieniam barmana.*', 'Ten smok na kole to *mój dawny sąsiad*.',
          'Koń czeka przed bramą. *Oby nadal mój.*', 'Zbój przy barze oddał mi raz wszystko. *Potem zabrał.*', 'Dziś *twoja noc*, {name}. Moja była rok temu.', 'Nie pytaj, ile przegrałem. *Mam jeszcze jeden but.*', 'Te świece *nigdy się nie kończą*. Kto za to płaci?',
          'Bolec wisi mi *trzy monety i przeprosiny*.', 'Gram ostrożnie. *Dlatego stoję.*', 'Gdy wygrasz, *udawaj zdziwienie*. Tak wypada.', 'Cicho, {name}, *liczę karty*. Doszedłem do dwóch.', 'Pachnie rosołem. *Od zimy.*',
        ],
        cheers: ['Twoje zdrowie! *I twojego portfela.*', 'To piwo smakuje *jak wygrana*.', 'Kto stawia kolejkę, *ten nie stoi sam*.', '{name}! *Cała sala* zna już to imię.'],
        wizard: ['Przewidziałem wszystko. *Oprócz wyniku.*', 'Gwiazdy mówią: dobierz. *Gwiazdy nie płacą.*', 'Zamieniłem krupiera w żabę. *Rozdawała lepiej.*', '{name}... to imię *świeciło mi w kuli*.'],
        viking: ['Przepłynąłem morze dla tego stołu. *Morze było tańsze.*', 'U nas gra się *na topory*. Krócej, ale uczciwie.', 'Łódź przegrana, *rogi zostały*.', '{name}! Dobre imię. *Na wojnę i na ruletkę.*'],
        lady: ['Uśmiech przy słabych kartach. *I przy mocnych też.*', 'Drugi naszyjnik *przegrałam wczoraj*. Ten walczy.', 'Mąż stoi przy złym stole. *Nic mu nie mówię.*', '{name}, *plecy prosto*. Krupier patrzy.'],
        monk: ['Modlę się o dwadzieścia jeden. *Przychodzi dwadzieścia dwa.*', 'Zbieram na *dach klasztoru*. Od siedmiu lat.', 'Hazard to grzech. *Ktoś musi go pilnować.*', 'Pokój z tobą, {name}. *I z moim żetonem.*'],
        plague: ['Objawy? *Drżenie rąk i stawianie na zero.*', 'W dziobie mam miętę. *I dwa żetony na czarną godzinę.*', 'Zalecam przerwę. *Nikt nigdy nie słucha.*', '{name}, *trochę blado*. Więcej świec, mniej ruletki.'],
        merchant: ['Kupuję tanio, *przegrywam drogo*. Taki fach.', 'Szczęście na sprzedaż? *Akurat wyszło.*', 'Futro z wyprzedaży. *Ja po ruletce też.*', '{name}, dla ciebie *zniżka*. Na co, jeszcze nie wiem.'],
      },
      crypt: {
        any: [
          'Który mamy rok?', 'Jeszcze jedno rozdanie.', 'Wyjście? Jakie wyjście?', 'Tu się nie przegrywa. Tu się zostaje.', 'Pożycz żebro.', 'Też miałem kiedyś twarz.', 'Zimno? Przejdzie.', 'Świeca zgaśnie, gra zostanie.', 'Postawiłem duszę. Był remis.', 'On ma czas. My też.',
          'Od trzystu lat idzie mi karta.', '{name}... czekamy.', 'Miejsce obok jest wolne, {name}.', 'Rosół? Też czekam.',
        ],
        wizard: ['Tego nie przewidziałem.', 'Gwiazdy tu nie sięgają.', '{name}, w kuli było ciemno.'],
        viking: ['Walhalla miała wyglądać inaczej.', 'Topór poszedł pierwszy.', '{name}, wiosłuj, póki pora.'],
        lady: ['Perły zostały. Szyja mniej.', 'Mąż szuka mnie na górze.', '{name}, plecy prosto. Moje już muszą.'],
        monk: ['Dach klasztoru poczeka.', 'Modliłem się nie do tego.', 'Pokój z tobą, {name}. Tu go nie ma.'],
        plague: ['Diagnoza: za późno.', 'Mięta nie pomogła.', '{name}, puls w normie. Jeszcze.'],
        merchant: ['Sprzedałem wszystko. Siebie też.', 'Cena była dobra. Dla niego.', '{name}, niczego nie podpisuj.'],
      },
      tower: {
        any: [
          'Na dole grają o monety. *My gramy o ciszę.*', 'Piękny widok. *Widać stąd wszystkich dłużników.*', 'Mały ten klucz, *a ile waży w portfelu*.', 'Schodów jest trzysta. *Służba liczyła.*', 'Z okna lepiej się nie wychylać. *Ktoś już próbował.*',
          'Chmury dziś *poniżej naszego poziomu*.', 'Wino starsze niż zamek. *Zamek się obraził.*', 'Przegrałem wioskę. *Nieduża była.*', 'Ten dywan ma *własnego księcia*.', 'Przy hold\'emie nie wzdycham. *Służba wzdycha za mnie.*', 'Do gwiazd stąd blisko. *Pytałem o cenę.*',
          '{name}, prawda? *Zapowiadano nam tę wizytę.*', 'Drobne zostają *na dole*. Taki zwyczaj.', 'Poniżej tysiąca *nawet nie mrugam*.', 'Była tu dzwonnica. *Dzwon ktoś przegrał.*', 'Wyrocznia zna twoje karty. *Milczy z grzeczności.*', 'Nareszcie nowa twarz, {name}. *My swoich nie nosimy.*',
        ],
        king: ['Korona pożyczona ze skarbca. *Czyli ode mnie.*', 'Podatki? *Wolę słowo wpisowe.*', 'Królestwo za asa! *Małe królestwo.*', '{name}, można siedzieć. *Byle stawiać.*'],
        queen: ['Król myśli, że wygrywa. *Nie psujmy mu wieczoru.*', 'Dama w talii to *mój portret*. Słabo oddany.', 'Ta suknia jest cięższa *niż wygrana*.', 'Podejdź, {name}. *Bliżej już nie.*'],
        sultan: ['Przyleciałem dywanem. *Czeka za oknem.*', 'Mój rubin widzi karty. *Żartuję. Chyba.*', 'W moim pałacu ruletka ma *sto pól*. Wszystkie moje.', '{name}, dobra rada: *stawiaj cudze*.'],
        doge: ['Moje miasto stoi na wodzie. *Mój budżet też.*', 'Gondola czeka pod wieżą. *Nie pytaj, jak wpłynęła.*', 'Traktaty podpisuję *tylko po wygranej*.', '{name}, u nas *już by był portret*.'],
        paladin: ['Zbroja pozłacana. *Sumienie w naprawie.*', 'Pokonałem smoka w karty. *Miał słabszą parę.*', 'Ślubowałem ubóstwo. *Ale nie na piśmie.*', '{name}, osłonię cię tarczą. *Przed remisem.*'],
        masque: ['Kim jestem? *Sam czasem zgaduję.*', 'Maska się uśmiecha. *Ja niekoniecznie.*', 'Graliśmy już razem. *Nie powiem kiedy.*', '{name}, ładna maska. *Ach, to twarz.*'],
      },
    },
  },
};

/* Scenki: wstęp i to, co czeka za drzwiami. Tu każda kwestia ma swoje miejsce, więc nic się nie losuje. */
export const plStory = {
  hall: { exit: ['WYJŚCIE', 'tam mróz'], exitLabel: 'Drzwi na dwór' },
  story: {
    skip: 'POMIŃ', skipLabel: 'Pomiń scenkę', next: 'Dalej', knock: 'PUK!', replay: 'WSTĘP JESZCZE RAZ', replayLabel: 'Obejrzyj wstęp jeszcze raz',
    bed: {
      alive: 'Żyje! *Kotka, wisisz mi dychę.*',
      where: 'GDZIE JA JESTEM?', who: 'KIM JESTEŚ?',
      here: 'W zamku. W *najlepszym łóżku*, jakie mamy. Innych nie mamy.',
      me: 'Mów mi Bolec. *To bardziej posada niż imię.*',
      name: 'A jak masz na imię, *pamiętasz?*',
      fool: 'Byłem tu błaznem. *Potem król wstawił stoły.*',
      coat: 'Twój płaszcz jeszcze schnie, więc *zostajesz na obserwacji*.',
      soup: 'Rosół? Za gorący. *Zdążysz na jedną partyjkę.*',
      down: 'Obserwujemy na dole. *Przy stole najlepiej widać.*',
    },
    bag: 'Na dobry początek. Nie dziękuj, *zapisałem*.',
    door: {
      stay: 'ZOSTAJĘ', leave: 'WYCHODZĘ', handle: 'NACISKAM KLAMKĘ', pay: 'PŁACĘ 10 000', back: 'WRACAM DO STOŁU', mineLabel: 'Twój płaszcz', oldLabel: 'Stary płaszcz',
      first: 'Po co nam drzwi? Tam mróz, *tu rosół i blackjack*.',
      mine: 'Twój płaszcz. *Jeszcze schnie.*',
      old: 'Ten? Ktoś zostawił. *Też wpadł tylko na chwilę.*',
      more: 'Kolejny zapominalski. *Dziwne, ten sam rozmiar.*',
      stays: 'I słusznie. *Rosół sam się nie zje.*',
      bill: 'Jasne, droga wolna. *Tylko drobny rachunek.*',
      broth: 'Jak to nie było rosołu? *Pachniało.*',
      sum: 'Dziesięć tysięcy. *Życie w cenie promocyjnej.*',
      short: 'Brakuje {left}. Nic nie szkodzi, *mamy czas*.',
      paid: 'Liczyłem, że *tym razem* nie uzbierasz.',
      coat: 'Trudno. Masz, *pasuje na każdego*.',
      bye: 'Idź prosto przed siebie. *Zawsze się dochodzi.*',
      again: ['Znowu? *Rosół ledwo wystygł.*', 'Wiem, wiem. *Tylko na chwilę.*', 'Ten płaszcz zna drogę *lepiej ode mnie*.'],
      free: 'Rachunek? Zapłacony. *Nawet nie pamiętam kiedy.*',
    },
    bill: { title: 'RACHUNEK', bag: 'WOREK MONET', interest: 'ODSETKI', bed: 'NOCLEG I ROSÓŁ', coat: 'SUSZENIE PŁASZCZA', snow: 'WYCIĄGANIE Z ZASPY', life: 'URATOWANIE ŻYCIA', sum: 'RAZEM' },
    end: {
      role: 'W ROLI BOLCA', you: 'TY', fin: 'KONIEC',
      run: ['UCIEKAJ STĄD', 'NIE GRAJ TU', 'JA TO TY'], alive: 'ŻYJE! KOTKA, WISISZ MI DYCHĘ',
      joke: ['Ucieka... *ją mi najlepsze żarty!*', 'Nie graj tu... *bą po północy!*', 'Ja to ty... *le gadam, że rosół stygnie!*'],
      who: 'Kim... jesteś?',
    },
    sign: {
      title: 'WYJŚCIE', text: ['Tu kończy się historia, a zaczynają napisy.', 'Monety i odznaki zostają, a po napisach gra toczy się dalej.'],
      note: 'Za tymi drzwiami zawsze ta sama noc.', go: 'WYJDŹ', stay: 'ZOSTAŃ',
    },
    /** To, co Bolec mówi raz w życiu, gdy ktoś wraca do sali. Klucze jak w milestone() z game/talk.js. */
    once: {
      crypt: 'Pachniesz dymem. *Nie pytam. Ty też nie.*',
      tower: 'I jak na górze? *Ładnie widać drogę. Prowadzi tylko tutaj.*',
      broke: 'Pierwsze bankructwo! *Jak pierwszy ząb, tylko boli dłużej.*',
      rich: 'Dziesięć tysięcy? *Nie patrz na drzwi. Patrz na mnie.*',
      hundred: 'Setna runda! *Płaszcz dawno suchy, ale ciszej o tym.*',
      week: 'Siódmy dzień obserwacji. *Diagnoza: stały gość.*',
    },
    /** Kto jeszcze zauważył powrót zza drzwi. */
    echo: { barman: 'Rosół? *Właśnie był.* Stał przy łóżku.', oracle: 'Dzwonki słychać było już ze schodów.', devil: 'Witaj z powrotem, Bolcu.' },
    back: 'Znam to imię. *Dobrze się nosi.*', faceless: 'Znam tę twarz. *Dobrze się nosi.*',
  },
};

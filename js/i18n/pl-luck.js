/* Teksty dwóch gier, w których rządzi sam los: jednorękiego bandyty i koła fortuny. */
export const plLuck = {
  ui: {
    pull: 'POCIĄGNIJ', pullLabel: 'Pociągnij bandytę za rękę, stawka {bet}', armLabel: 'Ręka bandyty',
    wheel: 'KRĘĆ', wheelLabel: 'Zakręć kołem fortuny za {bet}',
  },
  games: { bandit: 'Jednoręki bandyta', fortune: 'Koło fortuny' },
  hall: { bandit: ['BANDYTA', 'stawki {min}-{max}'], fortune: ['KOŁO FORTUNY', 'liczby i trzy przygody'] },
  banner: {
    loot: ['ŁUP!'], jesters: ['TRZECH', 'BOLCÓW!'], herald: ['HEROLD', 'MIAŁ RACJĘ!'], joust: ['TURNIEJ!'], vault: ['SKARBIEC!'], dragon: ['SMOK ŚPI...'], woke: ['OBUDZONY!'], champion: ['MISTRZ', 'TURNIEJU!'],
  },
  bandit: {
    title: 'JEDNORĘKI BANDYTA', sign: 'ZA STAWKĘ {bet}', idle: '5 LINII', rolling: '...', nothing: 'PUSTO', back: 'STAWKA WRACA',
    symbols: { bolec: 'Bolec', skull: 'czaszka', crown: 'korona', bell: 'dzwon', swords: 'miecze', shield: 'tarcza', goblet: 'puchar', shoe: 'podkowa', web: 'pajęczyna' },
    spinning: 'Bębny się kręcą.', stopped: 'W środkowym rzędzie: {row}.', won: 'Trafione linie: {n}, wypłata {sum}.',
  },
  fortune: {
    title: 'KOŁO FORTUNY', board: 'ostatnio', bets: 'proszę obstawiać', closed: 'koniec stawek', pays: 'płaci {n} do 1', upto: 'do {n} do 1', back: 'wraca {percent}%', share: '{n} z 54 pól',
    names: { joust: 'TURNIEJ', vault: 'SKARBIEC', dragon: 'SMOK' },
    spots: { number: 'liczba {n}, płaci {n} do 1', joust: 'turniej, płaci do 25 do 1', vault: 'skarbiec, płaci do 25 do 1', dragon: 'smok, płaci do 250 do 1' },
    spinning: 'Koło się kręci.', fell: 'Koło stanęło na polu {field}.', call: 'Herold ogłasza pole {field} razy {n}.', herald: '{field} razy {n}!',
    joust: { ask: 'NA KTÓREGO RYCERZA STAWIASZ?', sides: [['CZERWONY', 'na białym koniu'], ['BŁĘKITNY', 'na gniadym koniu']], hits: 'kopie: {n} z 3' },
    vault: { ask: 'WYBIERZ SKRZYNIĘ', chest: ['SKRZYNIA {n}', 'jedna z pięciu'] },
    dragon: { ask: 'SMOK ŚPI. BIERZESZ WIĘCEJ?', more: ['SIĘGNIJ', 'po {n} do 1'], leave: ['UCIEKAJ', 'masz {n} do 1'], bag: 'w worku {n} do 1', woke: 'smok wstał, zostało {n} do 1' },
    prize: '{n} do 1', boosted: '{n} do 1 razy {times}',
  },
  summary: { lines: 'linie: {n}, x{times}', dry: 'pusto', field: '{sum} na polach: {n}' },
  sheet: {
    bandit: {
      title: 'ŚCIĄGA: BANDYTA', head: ['na linii', 'płaci', 'szansa'], pair: 'dwie od lewej', none: 'nic', one: '1 na {n}', lines: 'PIĘĆ LINII',
      how: 'JAK GRAĆ', notes: [
        'Jedna stawka gra na pięciu liniach naraz. Trzy takie same płacą, a trafione linie się sumują.',
        '{wild} zastępuje każdy znak. Pajęczyna nie płaci nigdy, i to z niej żyje bandyta.',
        'Średnio wraca {rtp}% stawki, a coś wypada w {hit} pociągnięciach na 100.',
        'Bębny nic nie pamiętają. Nie są rozgrzane, zimne ani nic ci winne.',
      ],
    },
    fortune: {
      title: 'ŚCIĄGA: KOŁO FORTUNY', head: ['pole', 'z 54', 'płaci', 'wraca'], upto: 'do {n}:1',
      how: 'JAK GRAĆ', notes: [
        'Liczba płaci tyle do jednego, ile na niej stoi. Przygoda zaczyna się, gdy na jej polu leży żeton.',
        'Po zakładach herold ogłasza jedno pole i mnożnik od 2 do 20. Trafione właśnie tam płaci tyle razy więcej.',
        'Turniej: trzy starcia, im więcej kopii, tym lepiej. Skarbiec: jedna skrzynia z pięciu.',
        'Smok: bierz, póki śpi. Każde sięgnięcie jest warte tyle samo, co ucieczka. To kwestia nerwów.',
      ],
    },
  },
  folder: { pulls: 'wygrane u bandyty', trials: 'przygody na kole' },
  badges: {
    tour: ['OBCHÓD', 'Zagrane w każdą grę, która stoi w sali.'],
    robbery: ['NAPAD NA BANDYTĘ', 'Wygrana warta {n} stawek albo więcej z jednego pociągnięcia.'],
    rows: ['TRZY PIECZENIE', 'Trzy trafione linie za jednym pociągnięciem.'],
    dry: ['PAJĘCZYNA W KIESZENI', 'Bandyta {n} razy z rzędu nie oddał nic.'],
    herald: ['GŁOS HEROLDA', 'Koło stanęło tam, gdzie zapowiedział herold, a tam twój żeton.'],
    trials: ['BŁĘDNY RYCERZ', 'Turniej, skarbiec i smok. Wszystko zaliczone.'],
    dragon: ['ZŁODZIEJ SMOKÓW', 'Wyniesione od smoka {n} do 1 albo więcej.'],
  },
  say: {
    hall: {
      first: ['Witaj w zamku! Sześć gier, *wybieraj*. Ja się dosiądę.', '{name}, witaj w zamku! Sześć gier, *wybieraj*.'],
      poke: [
        'Nie ja, *stoły!*', '*Łaskocze!*', 'Wybierz coś, *zanim zasnę*.', 'Sześć gier. *Dasz radę.*', 'Ja jestem *od gadania*. Klika się stoły.', 'Jeszcze raz, *a zmienię ci język*.',
        'Au! *To była ręka do kart.*', 'Nie macaj, *graj*.', 'Pociągnij *bandytę*, nie mnie.', '{name}, *stoły są obok*.', '{name}, *łapy!* Mam łaskotki.',
      ],
    },
    bandit: {
      first: ['Bandyta! *Pociągnij za rękę*, reszta dzieje się sama.', '{name}, *pociągnij go za rękę*. Tylko delikatnie.'],
      hello: [
        'Drugą rękę *stracił w pokera*. Tak mówi.', 'Okrada wszystkich *po równo*. Uczciwy zbój.', 'Mój portret *na bębnie*. Zgadnij, który płaci najwięcej.', 'Tu nie ma strategii. *Jest ramię.*',
        'Lufcik na brzuchu, *monety w środku*. Też tak chcę.', '{name}, on *mruga*, gdy nikt nie patrzy.',
      ],
      bolec: ['*TRZECH MNIE!* Najpiękniejsza linia świata!', 'Ja, ja i ja! *Razy {times}!* Wiedziałem, że się przydam.', '{name}! *Trzech Bolców!* Oprawiamy ten bęben.'],
      crown: ['*Razy {times}!* Bandyta sięga po własny mieszek.', '*+{net}!* Kto tu kogo okrada?', '{name}, *+{net}!* Napad stulecia.'],
      lines: ['*{lines} linie naraz!* +{net}, on tego nie planował.', 'Raz, dwa, *trzy linie*. +{net}.', '{name}, *{lines} linie!* Bębny się zagapiły.'],
      win: ['Brzęk! *+{net}* w korytku.', '*+{net}*. Bandyta udaje, że nie widzi.', 'Siadło. *+{net}*, bez jednej myśli.', 'Oddał *{net}* i jest obrażony.', '{name}, *+{net}*. Zgarniaj, zanim zmieni zdanie.'],
      even: ['Stawka *wraca do domu*. Podkowy działają.', 'Dwie podkowy: *szczęście w wersji mini*.', '{name}, *na zero*. Zbój z zasadami.'],
      near: ['Dwa były, *trzeciego brak*. Klasyka gatunku.', 'O jeden znak! *Znaczy tyle, co o dziesięć.*', 'Ostatni bęben *zawsze gra na nerwach*. Specjalnie.', '{name}, *prawie*. Prawie płaci zero.'],
      dry: ['{streak} razy pusto. *Niczego ci nie jest winien.*', 'Pajęczyny, pajęczyny. *Ktoś tu nie sprząta.*', '{streak} z rzędu. *Szansa jest dalej ta sama.*', '{name}, *{streak} pustych*. Może spacer do kominka?'],
      truth: ['Z każdej setki oddaje *średnio {percent}*. Resztę ma na zbójowanie.', 'Rozgrzane bębny? *Bajka.* Każde pociągnięcie jest nowe.', 'Coś wypada w *{hit}%* pociągnięć. Teraz akurat nie.', '{name}, tu nie ma *dobrej chwili*. Każda jest taka sama.'],
      lose: ['Pusto. *Pająk zadowolony.*', 'Schował do kieszeni. *Tej jednej.*', 'Nic. *Ale jak ładnie brzęczało.*', 'Bandyta *wykonuje swój zawód*.', 'Zbój mówi *dziękuję*. Oczami.', '{name}, *nie tym razem*. On ma wprawę.'],
    },
    fortune: {
      first: ['Koło fortuny! *Połóż żeton* na liczbie albo przygodzie i KRĘĆ.', '{name}, *połóż żeton* na liczbie albo przygodzie i KRĘĆ.'],
      hello: [
        'Fortuna kręci *jedną ręką*. Drugą pije herbatę.', 'Liczby są nudne. *Chodź na smoka.*', 'Herold ma dziś *mocny głos*. Uszy bolą.', 'Koło starsze niż zamek. *Zamek dobudowali.*',
        'Turniej, skarbiec, smok. *Zwykły wtorek.*', '{name}, *Fortuna patrzy*. Prosto na ciebie.',
      ],
      tip: {
        all: ['Wszystkie pola? *Zawsze trafisz i zwykle stracisz.*', 'Żeton wszędzie. *Zostaje sam rachunek.*', '{name}, wszystkie pola to *zero emocji*.'],
        ten: ['Dziesiątka oddaje *{back}%*. Najgorsze pole na kole.', '10 wygląda dumnie. *Ósemka jest lepsza.*', '{name}, *zejdź na ósemkę*. Zaufaj matmie.'],
        eight: ['Ósemka! *{back}%* wraca, najlepsze pole na kole.', 'Ósemka: *matma bije brawo*.', '{name}, *ósemka*. Ktoś tu czytał ściągę.'],
        trials: ['Same przygody: *{percent}%* szans. Za to jakich!', 'Rzadko siada, *ale jest co wspominać*. {percent}%.', '{name}, *po przygodę?* {percent}% szans. Popieram.'],
        small: ['Jedynki i dwójki: *często i po trochu*. {percent}%.', 'Spokojnie jak *niedzielny obiad*. {percent}% szans.', '{name}, *{percent}%*. Bezpiecznie i bez fajerwerków.'],
        mixed: ['Trafisz coś w *{percent}%* rzutów. Koszt około {cost}.', '{percent}% szans, a średnio *kosztuje {cost}*.', '{name}, *{percent}%*. Rozsądnie, jak na koło.'],
      },
      joust: {
        ask: ['Czerwony czy błękitny? *Szanse mają równe.*', 'Konie takie same, *kopie też*. Wybierz kolor.', '{name}, *który rycerz?* Moneta wie tyle co ja.'],
        champion: ['*Trzy kopie z trzech!* 25 do 1 i chusta od damy!', 'Zmiótł go trzy razy! *+{net}!*', '{name}, *mistrz turnieju!* Twój rycerz, twoje monety.'],
        mud: ['Trzy razy w błoto. *Ale {prize} do 1 i tak płaci.*', 'Rycerz leży. *Koń się śmieje.*', '{name}, *leży jak długi*. Pociecha: {prize} do 1.'],
        done: ['Kopie poszły w drzazgi. *{prize} do 1.*', 'Ładny turniej, *+{net}*. Tłum szaleje.', '{name}, *{prize} do 1*. Rycerz się kłania.'],
      },
      vault: {
        ask: ['Pięć skrzyń, *w jednej 25 do 1*. Nic nie słychać, sprawdzałem.', 'Wybierz skrzynię. *Skrzypią tak samo.*', '{name}, *która?* Ja biorę zawsze złą.'],
        best: ['*25 do 1!* Najlepsza skrzynia w zamku!', 'Złoto po brzegi! *+{net}!*', '{name}, *ta właśnie!* 25 do 1!'],
        worst: ['Skromnie: *{prize} do 1*. Dno widać.', 'Trochę złota, *dużo kurzu*. {prize} do 1.', '{name}, *{prize} do 1*. Klucznik wzdycha.'],
        done: ['Porządna skrzynia. *{prize} do 1.*', 'Wieko w górę, *+{net}* do kieszeni.', '{name}, *{prize} do 1*. Dobry nos.'],
      },
      dragon: {
        ask: ['Masz *{now} do 1*. Smok prześpi następne w {percent}%.', 'Cicho... *{percent}%*, że się nie obudzi.', '{name}, masz *{now}*. Po {more} trzeba sięgnąć: {percent}%.'],
        deeper: ['*{now} do 1* w worku. Dalej {more}, a śpi w {percent}%.', 'Chrapie. *{percent}%* na {more} do 1. Albo w nogi.', '{name}, *{now}* w garści. {percent}%, że da się jeszcze.'],
        woke: ['*Obudził się!* Zostało, co wypadło po drodze.', 'Jedno oko otwarte. *Wiejemy!*', '{name}, *biegiem!* Smok ma nasz zapach.'],
        all: ['*CAŁY SKARB!* {prize} do 1! Smok śpi dalej!', 'Pusta jaskinia, *pełny worek*. +{net}!', '{name}! *Wszystko!* Smok będzie szukał ciebie.'],
        left: ['Na palcach, *z workiem*. {prize} do 1.', '{prize} do 1 i *żadnych oparzeń*. Klasa.', '{name}, *{prize} do 1*. Smok nic nie wie.'],
      },
      boost: ['Herold miał rację! *Razy {times}*, +{net}!', '*Razy {times}!* Kocham jego trąbkę.', '{name}, *razy {times}!* Fortuna cię lubi.'],
      missed: ['Przygoda! *Ale bez twojego żetonu.* Ech.', 'Trąby grają, *a na polu pusto*.', '{name}, *przygoda poszła bez nas*.'],
      win: ['Stanęło, gdzie trzeba. *+{net}.*', 'Fortuna mrugnęła. *+{net}.*', '*+{net}*. Koło skrzypi z uznaniem.', '{name}, *+{net}*. Kręcimy dalej?'],
      partial: ['Trafione, *a i tak {net} w plecy*.', 'Coś wróciło, *reszta została na kole*.', '{name}, trafione, ale *w sumie minus {net}*.'],
      even: ['Na zero. *Koło też się zmęczyło.*', 'Tyle samo wyszło, *co weszło*.', '{name}, *na zero*. Fortuna ziewa.'],
      lose: ['Obok. *Fortuna poprawia welon.*', 'Koło pojechało *o gwóźdź za daleko*.', 'Nie tu. *Gwoździe są bez serca.*', 'Pudło. *Koło niczego nie pamięta.*', '{name}, *nie dziś to pole*. Może następne.'],
    },
  },
};

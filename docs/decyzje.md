# Dziennik decyzji

Najnowsze na górze. Każdy wpis: co i dlaczego.

## 2027-01-01: nic nie wisi w powietrzu (1.3.9)

- **Głowa na poduszce lewitowała, a autor zobaczył to na zrzucie, który miał pokazać, że już jest dobrze.** Była zamkniętą kulą rysowaną na wierzchu, jej wysokość
  liczyła się osobno od kołdry, więc na wyższych ekranach zostawała między nimi szpara, a przy oddechu podskakiwała cała. Teraz ma ramiona, leży pod kołdrą,
  jej miejsce wynika z brzegu kołdry, a oddycha kołdra (`chest` w `art/story/chamber.js`).
- **Rzeczy, które się stykają, liczą swoje miejsce jedna od drugiej**, a nie każda osobno od wysokości ekranu. Inaczej na którymś ekranie się rozjadą.
- **Pokój pokazany z drugiej strony odbija się w całości.** Okno i kotka były odbite, a szafka ze świecami stała w obu ujęciach po prawej. Teraz odbija się
  wszystko, razem ze stroną światła, a kołdra jest jasna od strony świec (`sun` w `quilt`). Wcześniej zawsze była jasna od lewej.
- Odrzucone: okno po przeciwnej stronie niż szafka. Kadr byłby bardziej wyważony, ale trudniej poznać, że to ten sam pokój.

## 2027-01-01: poduszka, którą widać od razu (1.3.8)

- **Autor musiał zapytać, co to za kształt**, a to była poduszka narysowana jako gładka elipsa, do tego wisząca nad kołdrą. Teraz ma rogi, szew i dołek od głowy,
  a jej dół chowa się pod kołdrą (`pillow` w `art/story/chamber.js`). Kształt to wysokość puchu w każdym punkcie, a kolor to światło, które na niego pada.
- **`quilt` podnosi punkty kołdry i zostawiał przy tym dziury**, przez które prześwitywało to, co pod spodem. Przy ciemnym drewnie nikt tego nie widział.
  Teraz każdy punkt maluje też ten pod sobą.

## 2026-12-31: świece w napisach (1.3.7)

- **Zgaszone świece na logo w napisach końcowych to było przeoczenie, a nie znak.** Autor zapytał, czy to celowe. `houseLogo` oddaje sam rysunek i punkty `wicks`,
  a płomienie dokłada ten, kto logo pokazuje, bo mają się ruszać. Brama to robiła, a napisy nie.

## 2026-12-31: z bliska to samo, co z daleka (1.3.6)

- **Jedno miejsce w sekrecie po kliknięciu wyglądało inaczej niż z daleka**, a do tego nie słuchało zmian ze sklepiku. Autor zapytał, czy tak ma być.
  Nie miało, to był błąd. Zasada na przyszłość: po kliknięciu widać z bliska dokładnie to, w co się kliknęło, z tymi samymi rzeczami dookoła.
- **Gra bez stołu nie ma sukna, więc sklepik nie ma tam czego przefarbować** (`tableless` w `scenes/table.js`). Bandyta działał tak od początku, ale po nazwie
  wpisanej w kod. Teraz gra sama o sobie mówi, że nie ma stołu.

## 2026-12-31: krótki adres

- **`pejpero.com/casino` mieszka w portfolio, nie w tym repo**, tak samo jak `/bj` BlackJacka. W repo PejperO.github.io jest `public/casino.html`
  z przekierowaniem i podglądem linku, a `public/404.html` łapie inne pisownie: `/Casino`, `/casino/`, `/kasyno`, `/candlelight`. Źródła leżą na gałęzi
  `ft_react`, gotowa strona na `page`, więc zmiana idzie do obu.
- **To przekierowanie, a nie drugi adres gry.** Zapis w przeglądarce jest przypisany do domeny, więc postęp jest ten sam, niezależnie od tego, którym adresem się wejdzie.

## 2026-12-31: co po testach

- **Testerzy sami decydują, czy są w napisach i pod jaką nazwą.** Pytanie poszło do nich razem z zapisem. Wpisujemy dokładnie to, co odpowiedzą.
- **Steam dopiero po zielonym świetle od wszystkich testerów i recenzenta.** Przy okazji może wersja na Google Play.
- **iOS raczej nie.** Autor nie był przekonany, a sprawdzenie zasad to potwierdziło: Apple nie przyjmuje symulowanego hazardu od osób prywatnych,
  a konto kosztuje co roku. Koszty i warunki sklepów są w `roadmapa.md`, punkt 4.

## 2026-12-31: znak na zapisie testera (1.3.4)

- **Tester nie musi grać tygodnia, żeby zobaczyć wieżę**, więc dostaje zapis z pełnym portfelem. Autor chciał, żeby było widać, że to postęp z zapisu
  dla testera, a nie własny, gdyby plik trafił dalej. Miało to być symboliczne i nie przeszkadzać w grze.
- **Srebrne monety w portfelu i pieczątka z imieniem testera w księdze gości i na rachunku.** Portfel widać na każdym zrzucie, a księgą i rachunkiem ludzie się
  chwalą. Nic nie jest zablokowane. Pieczątka mówi, czyj egzemplarz wyciekł, więc każdy tester ma własny.
  Najpierw były numery, ale autor woli imiona. Do repo ich nie wpisujemy.
- **Znak siedzi w znaku zapisu** (`mark`: `tester-<imię>-<losowe>`), więc przechodzi do każdego kolejnego pliku. Zmiana imienia go nie rusza, a znika
  dopiero z całą grą, po „Zacznij od zera”.
- **To nie jest zabezpieczenie przed kimś, kto umie programować.** Kod jest jawny, tak samo jak przy pieczęci na pliku.
- **Plików testerów ani skryptu, który je robi, nie ma w repo**, bo każdy by je stąd wyciągnął.

## 2026-12-31: sekret, który łatwiej zauważyć (1.3.3)

- **Jedno miejsce w sekrecie zdradzało się dopiero pod myszą**, a na telefonie wcale, i autor uznał, że to za mało. Teraz widać je z daleka.
  Zasada na przyszłość: wszystko, co da się kliknąć, ma wyglądać na klikalne bez najeżdżania. Podpowiedź pod myszą to tylko dodatek.

## 2026-12-31: dźwignia bandyty (1.3.2)

- **Czerwona kula zamiast żelaznej rękawicy.** Autorowi nie pasowała ręka przy grze, a miniaturka w sali tak. Teraz obie są takie same: stalowy drążek,
  złoty kołnierz i czerwona kula, a w barku mosiężna tarcza ze szczeliną.
- **Dźwignia idzie w stronę gracza**, więc w połowie drogi kula rośnie i zasłania tarczę. Przedtem ręka robiła się wtedy cienka jak nitka.
- **Ruch ma opór, zapadkę, chwilę na dole i odbicie.** Równe tempo wyglądało jak wskazówka zegara. Dźwięk zapadek jest dopasowany do tego samego czasu,
  więc `PULL` w scenie i `lever` w `js/core/audio.js` zmieniaj razem.

## 2026-12-31: krótki opis na portfolio

- **Portfolio mówi tylko, że gra jest i czym jest**: dwa krótkie akapity bez listy cech. Tak chce autor. Kogo to zaciekawi, ten ma link do gry i README.
  Nowa funkcja w grze nie jest powodem, żeby zmieniać portfolio.

## 2026-12-31: środek historii (1.3.0)

- **Trzy scenki po kilka sekund, każda raz w życiu zapisu** (`story.once`). Historia miała początek i koniec, a między nimi nic, co by o niej przypominało.
- **Nikt ich nie tłumaczy i tak ma zostać.** Sens mają dopiero dla kogoś, kto widział zakończenie. Bolec o nich nie mówi, w teczce ich nie widać i nie ma
  za nie odznaki, bo wtedy byłyby zadaniem do odhaczenia.
- **Stoją tam, gdzie gracz i tak czeka**: zamiast kurtyny między dwoma miejscami. Dzięki temu nie przerywają gry, a POMIŃ prowadzi prosto do celu.
- **Zapis sprzed 1.3.0 też je zobaczy**, bo pamięta się każdą osobno, a nie po tym, czy ktoś ma już klucz.

## 2026-12-31: więcej w sekrecie (1.2.0)

- **Sekret urósł o dwie rzeczy z listy autora.** Jakie, tego tu nie ma, tak samo jak w liście zmian. Powody i sens są w prywatnych notatkach.
- **Żadnych nowych odznak.** Jest ich sześćdziesiąt, dziesięć pełnych rzędów, i tak zostaje. W teczce wszystko, czego nie ma w sali, pojawia się dopiero,
  gdy ktoś już tego spróbował.
- **Kosztowne wzory liczą siatkę raz.** Każdy piksel pytał o te same dziewięć pól dookoła, więc sukno malowało się 40 ms. Teraz 20, a obrazek jest co do
  piksela ten sam.

## 2026-12-31: sukna na każde piętro (1.1.0)

- **Kolekcje są osobne, a nie jedno sukno wszędzie.** Tak chciał autor: każde piętro wygląda po swojemu i można je urządzić bez ruszania reszty. Kto kupił sukno
  za 65 000, dalej ma je w sali.
- **Od 13 000 do 80 000 monet.** To cel dla kogoś, kto gra już na wieży, a przy okazji cała nowa półka jest powyżej progu górnej półki, więc odznaka za zwykłą
  zostaje tym, którzy ją mają.
- **Pierwsze sukno na każdym piętrze jest za darmo** i wygląda co do punktu tak jak przedtem.

## 2026-12-31: przegląd po 1.0.0 i 1.0.x

Autor przeszedł całość i zatwierdził listę poprawek (`stan.md`). Zasady, które z niej zostają:

- **Język jest w ustawieniach**, a na ekranie tylko przy pierwszym wejściu. Po zmianie sceny malują się od nowa, a kto akurat coś mówił, mówi to w nowym języku
  albo milknie (`translated()` w scenie). Dzięki temu działa także w środku rozdania.
- **Pod otwartymi ustawieniami film stoi, a sala żyje dalej.** Film ma `film: true`, a pętla pyta o to `options.holds()`.
- **O to samo nie pyta się dwa razy.** Tabliczka przed pierwszym wyjściem przejęła pytanie, które zadawał Bolec za drzwiami, więc tam została sama klamka.
- **To, co zdarza się raz, zapisuje jedno miejsce**: `story.once(id)`. Kwestie przy progach, echa po zakończeniu i scenki korzystają z tego samego.
- **Rosół jest regułą, a nie mechaniką.** Pomysł, żeby dawał szczęście, przepadł: wtedy ktoś by go wreszcie zjadł. Kwestii o nim ma być mało i nikt go nie tłumaczy.

## 2026-12-31: 1.0.0

Autor zdecydował, że gra jest gotowa, gdy ma początek i koniec, i że to ostatni element. Od teraz idą poprawki, a nie nowe rzeczy, chyba że sam o coś poprosi.

## 2026-12-31: zakończenie

Za drzwiami na lewej krawędzi sali jest zakończenie. O tym, co się w nim dzieje, repo milczy tak samo jak o sekrecie: kto chce wiedzieć, niech wyjdzie.
Tu są tylko zasady, które za nim stoją:

- **Nic nie ginie.** Zapis po zakończeniu różni się od tego sprzed niego jednym licznikiem. Zamknięcie karty w połowie też niczego nie psuje.
- **Bolec nie jest naciągaczem.** Autor bał się, że tak to wyjdzie, więc cena wyjścia jest wymówką, a nie zarobkiem, i płaci się ją raz.
- **10 000 monet**, bo tyle zbiera się po mniej więcej stu rozdaniach: długo przed kluczem do wieży, ale nie pierwszego wieczoru.
- **Pominąć da się wszystko, ale rozdziałami.** Kto pomija napisy, i tak widzi to, co jest zaraz po nich.
- **Bez odznaki.** Mamy ich 60, równo dziesięć rzędów, a nowa zdradzałaby, że jest czego szukać.
- To, czego po każdym wyjściu przybywa, ma granicę. Ktoś może obejrzeć zakończenie tysiąc razy.
- Producentem w napisach jest firma, czyli PejperO, a producentem wykonawczym autor z imienia i nazwiska. Testerzy pojawią się z nazwiska, jeśli się zgodzą: wystarczy dopisać ich w `i18n/pl-credits.js` i `en-credits.js`.

## 2026-12-31: wstęp

Autor chciał, żeby gra miała początek i koniec. Zasady dla wszystkich scenek:

- **Pierwsza osoba.** Gracza nigdy nie widać, najwyżej brzeg kaptura. Bez rąk i bez zgadywania, kim jest.
- **Nic nowego w wyglądzie.** Te same wrota co na ekranie tytułowym, te same kamienie, dymki i Bolec, żeby scenka nie wyglądała jak z innej gry.
- **Do minuty i zawsze do pominięcia.** Pominięty wstęp i tak kończy się pytaniem o imię i workiem monet.
- Po scenkach chodzi się bez kurtyny: stary obraz rozsypuje się punkt po punkcie (`game.cut`).
- W zapisie nowy gość ma swoje 1000 monet od razu, a worek tylko pokazuje, jak wpadają. Zamknięta w połowie karta niczego nie gubi.
- W scenkach zawsze jest zima, niezależnie od daty i ozdób.

## 2026-12-31: kręte schody na wieżę

Autorowi nie podobały się proste schody nad bandytą i trudno było w nie trafić: klikały się same drzwiczki. Teraz są kręte, wokół słupa, w szybie między
bandytą a bakaratem, i klika się je całe. Lewa pochodnia przeszła nad bandytę, bo pod schodami nie dałoby się jej zgasić.

## 2026-12-30: równy rytm klatek

Autor nadal widział przycinanie: Opera, losowe momenty, najczęściej gdy dużo rusza się naraz. Przyczyną był **monitor 120 Hz**, a wszystkie wcześniejsze
pomiary szły przy 60 Hz. W ruchu gra wysyłała 120 klatek, w spokojnej chwili 30 (a przed 0.10.3 60 i 20), więc podczas jednej wygranej odstępy skakały
między 8, 17 i 33 ms.

- **Jeden rytm zamiast oszczędzania.** Co drugie odświeżenie przy 120 i 144 Hz, każde przy 60, 75 i 100. Zwalnianie w spokojnej chwili (0.10.3) było błędem:
  oszczędzało jedną czwartą pracy, ale było je widać.
- **Pomiar płynności to nie średnia, tylko odstępy między klatkami**, i trzeba go robić na ekranie, na którym ktoś naprawdę gra.
- Liczenie szans w hold'emie i u bandyty zabierało jedną do dwóch klatek naraz, więc idzie po kawałku, tak jak u wyroczni.
- Muzyka to około 16% jednego rdzenia. Wspólna obwiednia i filtr dla akordów dały z tego dwa punkty, więc nie warto było ruszać brzmienia.

## 2026-12-30: na wieży gra się też w hold'ema

Stół, przy którym goście grali między sobą, był pomyłką: dwie osoby to za mało na partię i autor od razu to zauważył. Zamiast dosadzać gości stoi tam
zwykły casino hold'em, taki sam jak w sali. Wymaga trzech stawek naraz, więc komu zostało między 500 a 1500, tego Bolec odprowadza do stołów obok,
a nie na dół.

## 2026-12-30: 0.12.0, a nie 1.0.0

Autor zostawił decyzję nam. Zawartość na 1.0.0 już jest, ale gra wciąż przycina na jego laptopie, a cena klucza czeka na kilka wieczorów grania.
Jedynka ma znaczyć „można polecić każdemu". Lista jest w `stan.md`.

## 2026-12-30: wyrocznia

- **Video poker bez ekranu**, bo autor zastrzegł, że w zamku nie ma prawa stanąć monitor. Karty wypływają z kryształowej kuli, a wymieniane płoną
  zimnym ogniem. Cała reszta to zwykły stół, ta sama tacka i ten sam Bolec.
- **Najhojniejsza znana tabela (9/6).** Przy stawkach do 5000 marża musi być uczciwa, a 0,46% stawia wyrocznię obok blackjacka.
- **Osobna gra, ale nie ósma w sali.** Odznaka za zagranie we wszystko dotyczy tylko sali (`GAMES`), a wyrocznia liczy się w księdze od pierwszego
  rozdania (`PLAYED`).
- **Przycisk „jak Bolec"** zaznacza karty, ale ich nie wymienia. Ostatnie słowo ma zawsze gracz.
- Testy w silniku Safari grają po cichu: `safari.swift` prowadzi dźwięk przez zero. Autor siedzi przy tym samym komputerze i wszystko słyszał.

## 2026-12-30: wieża na klucz

Drugie pomieszczenie, bo sala jest już pełna w sam raz: ostatnie piętro najwyższej wieży, arkady nad chmurami, dwór zamiast mieszczan.

- **Klucz kosztuje 30 000, a nie 50 000**, i kupuje się go raz. Policzone na symulacji portfela razem ze zdrapkami, zleceniami i zakupami
  w sklepiku: przy 63 rundach dziennie po 100 monet 30 tysięcy wychodzi po około 10 wieczorach, a 50 tysięcy po 14. Przy krótkiej grze
  (30 rund po 50) to 12 i 19 wieczorów, a prawie trzy tygodnie czekania na jedne drzwi to za długo.
- **Klucza nie da się kupić za ostatnie monety.** Musi zostać 5000, czyli dziesięć najniższych stawek. Z taką sumą i stawką 500 szansa na pustą
  sakiewkę w jeden wieczór to około 28%, a z 10 000 już tylko 2%.
- **Stawki 500-5000** zaczynają się tam, gdzie kończą się w sali. Dzięki temu góra nie zastępuje dołu, tylko jest następnym krokiem.
- **Bez bandyty.** Autor uznał go za mało prestiżowego i miał rację: dźwignia i owoce psują nastrój.
- **Bez ratunkowych zdrapek i bez napojów na górze.** Komu brakuje na stawkę, tego Bolec odprowadza do sali. Napoje liczone są pod stawki
  z sali i przy 5000 rozjechałyby portfel.
- **Rozdanie na górze liczy się jak każde inne**: do zdrapek, zleceń, odznak i księgi gości.
- Schody widać od razu, razem z kłódką. Drzwi z koroną nad bandytą mają kusić od pierwszego wieczoru.

## 2026-12-30: płynność

Autor zgłosił, że gra czasem przycina na laptopie przy ruchomych rewersach i drogich suknach. Zmierzone na Macu z M4, okno 1470x890 Retina:

- **Same ozdoby nic nie ważą.** Klatka z najdroższym suknem i rewersem liczy się około 0,5 ms, najdłuższa 5 ms, a budżet to 16. Pół godziny przy stole
  nie powiększa pamięci. Trwałego spadku klatek nie udało się odtworzyć ani w Chrome, ani w silniku Safari.
- **Przycinało wejście do pokoju**, bo światło świec liczyło się pięć razy, po razie na każdy odcień sali. Teraz liczy się raz (`shades` w `art/room.js`),
  a drogie sukno farbuje tylko ten odcień, który właśnie widać. Najdłuższa klatka przy wejściu: 37–80 ms przedtem, do 34 ms teraz, a na procesorze
  spowolnionym sześć razy 120–166 i 77–95 ms. 825 porównanych obrazów sal nie różni się ani jednym pikselem.
- **Odrzucone, bo pomiar nic nie dał:** wysyłanie tylko zmienionego fragmentu, WebGL z paletą na karcie graficznej i płótno bez karty graficznej.
- **Odrzucone: malowanie pokojów na zapas w sali.** Dziś praca wypada za zasuniętą kurtyną, a na zapas wypadłaby na oczach gracza.

## 2026-12-30: goście mówią

- **Jedno zdanie po kliknięciu i koniec**, jak u postaci w dawnych grach. Imiona, historie i zadania odpadły: autor nie chce, żeby goście
  stali się kolejną rzeczą do pilnowania.
- **Wspólna pula i po cztery własne kwestie na postać.** Własne wypadają mniej więcej w co drugim zdaniu, więc czarodziej brzmi jak czarodziej.
- Pole gościa leży nad stołem, przy którym stoi. To jedyne przyciski, które wolno kłaść na innych.
- Kufel widać od tyłu tylko tam, gdzie wystaje zza ciała. Dawniej ręka leżała na plecach i autor słusznie uznał to za błąd.

## 2026-12-30: wydarzenia

- **Start przy pierwszym wejściu w tygodniu, a nie w piątek.** Kto gra tylko w środy, też ma je zobaczyć. Bez serwera i tak nikt nie porówna,
  czy wszyscy mają je naraz.
- **Trzy dni i koniec po wykonaniu.** Zadanie to mniej więcej jeden dłuższy wieczór przy jednym stole, więc zdąży i ktoś, kto gra po trochu.
  Zrobione, a nieodebrane, czeka bez terminu.
- **Nie zmienia szans ani zasad.** Od tego są napoje. 1500 monet tygodniowo to około 4% tego, co i tak się zarabia.
- **W sali tylko sznurek chorągiewek przy jednym stole**, a zadanie na drugiej stronie tablicy w barze. Sala jest już pełna.
- **Nowy gracz widzi je dopiero po pierwszej zdrapce**, bo na początku ma dość nowości.
- Proporce mają kiedyś zawisnąć na ścianie trofeów.

## 2026-12-30: ustawienia

- **Suwak umie tylko ściszać.** Dziesiątka to głośność zmierzona dla całej gry. Wyżej ogranicznik zacząłby zgniatać dźwięk.
- **W rogu jest tylko zębatka.** Nuta i głośnik dublowały suwaki, więc na uwagę autora zniknęły. Zostało szybkie wyciszenie pod klawiszem M,
  a wyciszona gra ma na zębatce czerwony krzyżyk.
- **30 klatek to wybór, a nie domyślne.** Przełącznik jest dla laptopa na baterii.
- **Wyłączone ozdoby nie zabierają pory roku.** Śnieg za oknem to pogoda, a nie święto.
- **Piątka dnia odpada.** Bez serwera nie ma rankingu, oszukać jest banalnie, a powód do codziennego powrotu dają zlecenia barmana.

## 2026-12-30: zapis w pliku

- **Plik jest zaszyfrowany i zapieczętowany (HMAC-SHA256).** Autor bał się, że ktoś wrzuci go do czatu z AI i poprosi o milion monet. Sam plik
  nic takiemu komuś nie powie: nie widać w nim ani jednej liczby, a po zmianie bajtu się nie otwiera.
- **Czego to nie załatwia.** Kod gry jest jawny i działa u gracza, więc ktoś, kto przeczyta go razem z plikiem, dorobi sobie klucz. To samo da
  się zrobić dziś w narzędziach przeglądarki, bez żadnego pliku. Pewną ochronę dałby tylko serwer, a gra ma działać bez niego. Kto oszuka, oszuka
  siebie: nie ma tu tabeli wyników ani innych graczy.
- **Starszego zapisu tego samego gościa nie da się wczytać**, bo inaczej każdą przegraną cofałoby się plikiem. Poznaje to po znaku zapisu
  i liczbie rozdań. Po skasowaniu gry stary plik wchodzi, bo wtedy to kopia zapasowa, a nie sztuczka.
- **Najpierw widać, czyj to zapis i ile ma monet, a dopiero drugie stuknięcie go wczytuje.** Inaczej jeden zły plik zabrałby całą grę.

## 2026-12-30: nowe ceny w barze

- **Autor miał rację, że ceny się nie zgadzały**, choć nie wszystkie. Kufel rycerza za 150 oddawał 300, więc przy grubszej grze był
  darmowymi monetami, grzaniec dawał ponad dwa razy tyle, ile kosztował, a koniczyna opłacała się przy każdym rozdaniu hold'ema.
- **Miara: napój zwraca się przy stawkach od 250 do 450**, a najwyższa to 500. Odważny wychodzi trochę na plus, ostrożny płaci za wrażenia.
  Gdyby nie zwracał się nikomu, nikt by go nie zamówił drugi raz.
- **Miód jest wyjątkiem dla małych stawek**: dorzuca tyle samo do każdej wygranej, więc przy dziesiątkach też ma sens.
- **Przy sowiej nalewce radzą szanse, a nie tabela.** Tabela nie zna zakrytej karty, więc Bolec ganiłby za dobre ruchy. Takich ruchów
  nie ma też w polach do poćwiczenia.
- **Księżycówka nie losuje napojów do jednego stołu**, bo ktoś, kto nie gra w blackjacka, dostałby puste szkło.

## 2026-12-30: czas gry

- **Klepsydra pod pieczęcią w księdze gości**, bo tak zaproponował autor, a miejsce akurat było wolne. Do dziesięciu godzin z minutami,
  dalej same godziny.
- **Liczy się od tej wersji.** Starszy zapis nie wie, ile kto grał, a zgadywanie z liczby rozdań byłoby zmyślaniem.
- **Zostawiona gra się nie liczy**: po dwóch minutach bez dotknięcia klepsydra staje. Inaczej 100 godzin mógłby mieć ktoś, kto poszedł spać.

## 2026-12-30: klawiatura

- **Trzymany Enter gra dalej, a przy pustym stole najpierw kładzie poprzedni zakład.** Autor chciał spamować Enter u bandyty i mieć
  w ruletce skrót na powtórkę. Dwa kroki zamiast jednego, żeby przed zakręceniem było widać, co leży i za ile.
- **Bez liter na małych ikonach** przy tacce. Na 19 pikselach zasłaniały rysunek, a powtórkę i tak robi teraz Enter.

## 2026-12-30: goście

- **Goście są tłem i niczym więcej.** Autor ostrzegł, że łatwo tu zapchać ekran. Dlatego stoją tylko przy rogach stołów, nie zasłaniają kart,
  nazw ani kotki (pilnuje tego test), nie da się ich kliknąć i nic nie mówią. Kliknięcie w gościa to kliknięcie w stół.
- **Stoją po stronie graczy, tyłem do nas.** Pierwsza wersja miała ich za blatem, obok krupiera. Wyglądali tam jak jego dublerzy, co autor
  od razu zauważył. Twarz widać dopiero, gdy ktoś się obejrzy: na gracza, który najechał na stół, albo przy toaście.
- **Rano jest jeden, wieczorem trzech**, na szerokim ekranie o jednego więcej. Kto siedzi, wynika z zegara, a nie z losu: po powrocie od
  stołu zastaje się te same osoby. Każdy wymienia się o swojej porze.
- **Co kilkanaście sekund ktoś przechodzi do innego stołu**, zawsze najwyżej jeden naraz, przejściem między rzędami. Autor chciał, żeby
  sala żyła, a nie stała.
- **Kufle noszą tylko po kolejce dla sali, do rana.** Wtedy widać, na co poszło 5000 monet.
- **Reagują na dwie rzeczy**: wygraną od 500 monet przy jednym posiedzeniu i kolejkę dla sali. Częstsze brawa szybko by spowszedniały.
- **Przy ruletce nikt nie stoi**: z lewej leży koło, a z prawej siatka numerów i koło fortuny. Przy beczce stoi się przodem, bo tam nie ma
  krupiera, z którym można by gościa pomylić.

## 2026-12-30: kości

- **Beczka zamiast piątego stołu.** Cztery stoły z krupierami już wypełniają salę, a piąty cień zrobiłby z niej tłok. Beczka stoi
  w jedynym pustym miejscu, przed kominkiem, i od razu widać, że to inna gra. Krupiera spotyka się dopiero przy stole.
- **Tylko zakłady, które da się wytłumaczyć jednym zdaniem.** Prawdziwy stół ma ich kilkadziesiąt. Zostały te z najniższą marżą i pole,
  a zakłady na jeden rzut z marżą do 17% odpadły z tego samego powodu co poboczne w bakaracie.
- **Runda to cała kolejka, a nie rzut.** Zdrapki, zlecenia i passa liczą się po rozstrzygnięciu linii, inaczej jeden wieczór z kośćmi
  dawałby trzy razy więcej zdrapek niż przy innych stołach.
- **Kostki obracają się naprawdę**, promień po promieniu w trzech wymiarach, a zatrzymują się zawsze na wyniku wylosowanym wcześniej.
  Klatki rysowane ręcznie wyglądały jak migające kwadraty.
- **Nazwy pól po polsku**: linia, przeciw, dokładka, pole. Angielskie zostały w angielskiej wersji.

## 2026-12-30: bar

- **Napoje zmieniają szanse, choć sklepik nigdy tego nie robi.** Autor chciał ich od początku i sam zapytał, czy to nie za mocne. Bez
  granic byłoby: tani napój z przewagą gracza zamienia kasyno w bankomat. Granice: każdy raz dziennie, jeden naraz, efekt na jedną
  do pięciu rund, tarcza do 300 monet. Z symulacji wychodzi najwyżej kilkaset monet dziennie (`gry.md`).
- **Gra dalej mówi prawdę.** Co napój dołożył albo zabrał, widać na osobnej tabliczce, a rundy na zmienionych szansach nie wchodzą do
  statystyk, po których gracz sprawdza, czy zamek oszukuje.
- **Smocza krew jest po to, żeby się bać.** Średnio nic nie daje, więc jest najtańsza. To napój dla emocji, nie dla zysku.
- **Zlecenia wynikają z daty i są takie same dla wszystkich**, bo bez serwera inaczej się nie da, a dwie osoby mogą je porównać.
- **Zapłata za zlecenie czeka w barze, także do następnego dnia.** Nikt nie ma tracić monet dlatego, że poszedł spać.
- **Barman mówi swoim dymkiem i niższym głosem**, ale nigdy razem z Bolcem. Dwa dymki naraz to dwa razy mniej przeczytanych.

## 2026-12-30: górna półka i wspólna pula

- **Górna półka w sklepiku zamiast większego sklepiku.** Autor zakochał się w rewersie z nocnym niebem i chciał „takich, tylko droższych".
  Jest jedenaście rzeczy od 9 000 do 90 000 monet, razem 412 000, czyli cel na miesiące. Leżą za kotarą na końcu półki, żeby nowy
  gracz nie zobaczył najpierw ceny z kosmosu, a rząd próbek się zmieścił.
- **Droga rzecz musi robić coś, czego tania nie robi.** Trzy rewersy to ruchome obrazy (12 klatek), sukna mają wetkany wzór, który
  ciemnieje razem ze światłem, futro duszka jest przezroczyste, a na strojach świecą gwiazdy. Sama zmiana koloru nie jest warta 20 000.
- **Znak domu zostaje na każdym rewersie**, ale może być częścią obrazu: księżycem, rozetą albo gwiazdozbiorem.
- **Wspólna pula jednak jest**, choć wcześniej odpadła, bo ściąga przestałaby być prawdą. Rozwiązanie: ściąga liczy zwrot na żywo.
  Pula losuje się osobno od bębnów, więc tabela wypłat i jej szanse się nie zmieniły.
- **Szansa na pulę rośnie równo ze stawką.** Inaczej opłacałoby się czekać na nią najmniejszym żetonem.
- **Nikt inny nigdy nie zgarnia puli.** Byłoby bardziej realistycznie, ale kasowałoby cierpliwość gracza czymś, na co nie ma wpływu.
- **Pula może być po stronie gracza i to nie błąd.** Ile zamek dorzuca, tyle średnio można z niego wyjąć, około 2400 monet na dobę.

## 2026-12-30: bandyta i koło fortuny

- **Każda trafiona linia u bandyty płaci co najmniej całą stawkę.** Prawdziwe automaty świętują fanfarami wygrane mniejsze od stawki.
  To przegrana przebrana za wygraną i nie pasuje do gry, która mówi prawdę o szansach.
- **Na każdym bębnie jest ten sam zestaw znaków, tylko w innej kolejności**, a „prawie” zdarza się tak często, jak wypada z losu.
  Automaty potrafią przerzedzać trzeci bęben, żeby dwa takie same znaki częściej kusiły.
- **Bez kręcenia samego.** Automat, który gra sam, nie potrzebuje gracza.
- **Pola koła mają różne zwroty i ściąga to pokazuje.** Wypłata jest równa liczbie na polu, a pól jest całkowita liczba, więc nie da
  się wyrównać wszystkich. Dziesiątka jest najgorsza i Bolec o tym mówi.
- **Wybór w przygodzie nigdy nie jest lepszy ani gorszy średnio.** Gdyby był, ktoś by to policzył i zabawa zamieniłaby się w tabelkę.
- **Herold ogłasza pole po zakładach, a przed rzutem.** Wzór to mnożniki z telewizyjnych kół na żywo. Inaczej liczby byłyby tylko
  czekaniem na przygodę.
- **Przygoda zapisuje się po każdym ruchu**, więc po zamknięciu strony smok śpi dalej w tym samym miejscu.
- **Na polach, które płacą najwięcej, wolno położyć mniej.** Smok z heroldem to do 5000 razy stawka i jeden żeton nie ma prawa kupić
  całego sklepiku na zawsze.
- **Bandyta stoi między barem a bakaratem, a koło wystaje do połowy zza prawej krawędzi, na dole.** Tak chciał autor i to działa: koło
  jest największą rzeczą w sali, a zajmuje tyle co pół stołu. Stoły zwęziły się o kilkanaście pikseli, a bar jest pod klawiszem 7.
- **Bandyta gra bez krupiera, bo sam nim jest**: kaptur, chusta, ramię z dźwignią. Przy kole stoi Fortuna w stożkowym czepcu.
- **42 odznaki.** Sześć nowych to pełny rząd. Portfel rośnie w tym samym tempie co wcześniej (`tools/economy.mjs`).

## 2026-12-30: co przeszło z BlackJacka 1.5 i nowszych

- **Pory roku i święta są w całym zamku.** Pogoda wisi w obu oknach sali i pada przed bramą, zimą na murach leży śnieg, na Boże Narodzenie
  stoją choinki i świecą lampki, w Halloween dynie. Przy stołach stroją się świece i kotka. Kiedy co, mówi `game/calendar.js`, taki sam
  jak w BlackJacku.
- **Scenki przy stołach** (kotka z monetą, ćma, lokator cylindra, mysz) są przy każdym stole, ale nie wszystkie. Przy szerokich stołach
  kotka leży po lewej od krupiera, za świecami, więc moneta nie ma się gdzie toczyć, a cylinder nosi tylko krupier od blackjacka.
- **Teczka pokazuje dzisiejszą pieczątkę**, licznik do zdrapki zostaje widoczny, gdy jakaś już czeka, podsumowanie ma numery rozdań
  i niebieskie „i” przy dwóch liczbach, o które najczęściej ktoś pyta, a papiery jadą za kółkiem płynnie.
- **Powtórka z błędami nie przeszła.** To dziesięć zadań z blackjacka na ustawionych kartach i bez monet. W grze o nauce blackjacka
  ma sens, a tu byłaby drugą, bezbarwną salą obok sześciu gier. Listę pól do poćwiczenia dalej widać w teczce.
- **Paciorki z wynikami i układ na składane telefony nie przeszły**, bo kasyno jest zawsze poziome i ma na to tablice przy stołach.
- **Autor zdecydował, że zmiany wypycha się bez pytania**, tak jak w BlackJacku.

## 2026-12-30: nazwa

- **Candlelight Casino** zamiast roboczego Casino The Game. Mówi, że to kasyno, i od razu daje klimat, bo cała grafika stoi na świetle
  świec. Pixel Casino odpadło, bo gra o tej nazwie jest już na itch.io, a podobna na Steamie. Joker's Keep nie mówiło, że to kasyno.
- **Na logo CASINO jest duże, a Candlelight małe**, bo z daleka ma być widać, co to jest. Na skrajnych literach stoją dwie świece
  i zapalają się, gdy tytuł usiądzie na swoim miejscu.
- **Zapis dalej leży pod kluczami `casino-*`.** Zmiana kluczy zabrałaby postęp, a gracz i tak ich nie widzi. Pamięć na pracę bez sieci
  nazywa się za to `candlelight`, żeby nie mieszała się z tą spod starego adresu.

## 2026-12-30: start

- **Osobne repo i kopia silnika, a nie wspólna biblioteka.** BlackJack jest wydany i ma zostać, jaki jest. Kopia pozwala tu zmieniać
  wszystko bez strachu, że coś zepsuje się tam.
- **Tylko układ poziomy.** Gra jest na komputer. Na telefonie trzymanym pionowo cały obraz kładzie się na bok, więc wystarczy obrócić
  telefon. To jeden układ na scenę zamiast dwóch i dokładnie tyle troski o telefon, ile chciał autor.
- **Piksel gry liczy się dla 384x212.** Pełne HD daje wtedy równo pięciokrotne powiększenie. Na wysokich oknach gra zatrzymuje się
  na 288 pikselach wysokości, a reszta to ciemne pasy, bo sala rozciągnięta w pionie wyglądała pusto.
- **Podpowiedzi to przełącznik przy stole, osobny dla każdej gry**, i na początku są włączone. Kto zna blackjacka, nie musi znać
  bakarata.
- **Ruletka i bakarat nie mają ocen od S do E.** Tam nie ma dobrych i złych ruchów, więc litera byłaby kłamstwem. Paragon mówi
  wprost, ile było w tym szczęścia.
- **Bez zakładów pobocznych** (pary w bakaracie, bonus AA w hold'emie). Mają kilka razy większą przewagę kasyna i zaśmiecają stół.
- **Jeden portfel i jeden licznik zdrapek dla wszystkich stołów.** Rozdanie to rozdanie, wszystko jedno gdzie.
- **Zapis pod własnymi kluczami** (`casino-*`), bo na tej samej domenie leży zapis BlackJacka. Postęp stamtąd się nie przenosi: inna
  gra, inny początek.
- **Dzień zaczyna się o 5 rano**, a nie o północy: pieczątki i ratunkowe zdrapki liczą późny wieczór do dnia poprzedniego. Przeniesione
  z BlackJacka 1.5.1, bo tamten zmienił się w trakcie tej pracy.
- **Karta gościa nie wchodzi na przerwane rozdanie.** Czeka, aż się skończy, i pojawia się przed następnym.
- **Podpowiedzi przełącza klawisz W**, a nie P. P to split w blackjacku i jedno naciśnięcie robiło dwie rzeczy naraz.
- **Krupierów poznaje się po nakryciu głowy.** Bez twarzy i bez głosu to jedyny sposób, żeby cienie były różnymi osobami.
- **36 odznak, każda powiększa zdrapkę o 3%**, a nie o 5% jak w BlackJacku, gdzie jest ich 24. Pełna teczka daje prawie tyle samo, więc
  sklepik kosztuje podobną liczbę wieczorów (`tools/economy.mjs`).
- **Losowy gracz i test przycisków są rozbite na pliki.** Node puszcza pliki równolegle, więc całość trwa około 20 sekund.
- **Linie między numerami w ruletce łapie płótno, a nie przyciski.** Pól jest ponad 150 i zachodziłyby na siebie. Z klawiatury da się
  obstawić wszystkie numery i pola zewnętrzne.

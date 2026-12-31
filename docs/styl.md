# Styl

## Zasady

- Jedna siatka pikseli na całym ekranie. Żadnych obrotów, skalowania ułamkowego ani wygładzania gotowych rysunków.
- Tylko kolory z `js/gfx/palette.js`. Cień to `DARKER`, światło to `LIGHTER`, przejścia to ditering.
- **Światło z niczego nie bierze się samo.** Tło rysuje się w pełnym świetle, a potem `illuminate()` z `room.js` gasi salę
  i zostawia jasne plamy tam, gdzie stoją świece. Stół ma trzy odcienie migotania, mrok po przegranej i blask po wygranej.
- Świeca na widoku się pali. Zgaszona musi coś znaczyć, na przykład to, że zdmuchnął ją gracz.
- Mocne kolory tylko tam, gdzie ma iść wzrok: karty, żetony, przyciski, Bolec. Reszta tonie w śliwkowym mroku.
- Uwaga na święta: czerwień, zieleń i złoto obok siebie wyglądają jak Boże Narodzenie. Sukno jest głębokie i chłodne,
  wygrana złota, przegrana burgundowa albo szara.
- Kontury w `n0`, nie w czerni.
- Zwykły przedmiot poznaje się po szczegółach: rogach, szwach, zagnieceniach i po tym, na czym leży. Gładka elipsa nie jest poduszką.
- Co na czymś leży, to rzuca na to cień, a coś innego trochę je zasłania. Inaczej wisi w powietrzu.
- To samo miejsce widziane z drugiej strony odbija się całe: rzeczy, okno i strona, z której pada światło.
- **Postacie są płaskie, jak figury na kartach.** Materiał ma dwa tony, stronę światła i stronę cienia, z twardą granicą między
  nimi. Żadnego cieniowania na okrągło i połysków wzdłuż krawędzi: wygląda to jak udawanie realizmu, a nie jak pixel art.

## Paleta

Osiem ramp, od najciemniejszego: `n` śliwkowa noc, `r` burgundowy aksamit, `g` złoto, `e` szmaragdowe sukno, `w` drewno,
`i` kość słoniowa, `b` granat, `s` skóra.

## Siatka

Piksel gry to całkowita liczba pikseli ekranu. Układ jest zawsze poziomy: co najmniej 384x212 pikseli gry, najwyżej 620x288.
Pełne HD to równo pięć razy 384x216 i to jest ekran, na którym wszystko ma wyglądać najlepiej. Niepełny piksel wystaje po równo
z obu stron. Tło wchodzi pod notch, przyciski nie (`safe`).

Miejsca przy stole liczy `js/scenes/layout.js`. Blackjack ma stół na całą szerokość (`tableLayout`), a pozostałe gry oddają lewą
stronę Bolcowi i tablicy (`wideLayout`).

## Zamek

- **Brama**: noc, księżyc, dwie baszty z pochodniami i złoty napis, na którym płoną dwie świece (`houseLogo`). Po kliknięciu wrota się otwierają, a kamera wjeżdża do środka,
  gdzie widać już prawdziwą salę.
- **Sala**: kamień w rampie `n`, belki w `w`, chorągwie z karcianymi znakami. Światło dają pochodnie, żyrandol i kominek. Po lewej
  stoją bar i lada Bolca, po prawej cztery stoły na czerwonym dywanie. Między barem a stołami stoi bandyta, a z prawej na dole wystaje pół koła fortuny.
  Kości leżą na beczce pośrodku, przed kominkiem. Goście stoją po stronie graczy, przy rogach stołów (`art/patrons.js`), tyłem do nas i przodem
  do krupiera, więc od razu widać, kto tu pracuje, a kto gra. Twarz, też w cieniu, widać tylko wtedy, gdy ktoś się obejrzy.
- **Podświetlenie pod myszą jest lekkie**: stół jaśnieje o jeden stopień rampy, dostaje złoty kontur i szyld z nazwą. Żadnych
  poświat na pół ekranu.
- Każdy stół w sali ma ten sam krój co stół z bliska: półkole blackjacka, prostokąt z kołem, owal bakarata i hold'ema. Sukno ze
  sklepiku widać na wszystkich. To, co w sali nie jest stołem, nie jest nim też z bliska: po kliknięciu widać dokładnie to, w co się kliknęło.
- Kamień rysuje `stones` z `art/castle.js`. Nowe wnętrza bierz stamtąd, żeby cały zamek był z jednego kamieniołomu.

## Postacie

- **Bolec**: rozczochrany blondyn w czapce z trzema rogami, ze złotą opaską i karem na policzku. Dzwonki bujają się na sprężynach. Miny:
  idle, smug, happy, wink, shock, angry, sad, a ze środkowym palcem rude i cheeky. W sali stoi za ladą, przy stole wychyla się z lewej.
  Rysunek sięga dużo niżej niż krawędź, za którą stoi, żeby nigdzie nie było widać, gdzie się kończy.
- **Krupierzy**: cienie, widać tylko oczy, a poznaje się ich po nakryciu głowy: cylinder przy blackjacku, hełm z pióropuszem przy
  ruletce, granatowy kaptur przy bakaracie, kapelusz z piórem przy hold'emie, stożkowy czepiec
  Fortuny przy kole. Nigdy nie mówią, czasem mrugają.
- **Barman**: kaptur, wąsy i kufel, który wyciera od lat. W barze stoi na tle lustra, bo inaczej jego ciemny kontur ginie między butelkami.
- **Talia**: kotka, z natury ruda. W sali śpi przed kominkiem, przy stole na szuflerze. Tasuje, mruczy po dotknięciu.

## Bandyta i koło

- **Bandyta to mebel, który jest postacią**: zielony kaptur, czerwona chusta, dwoje oczu i żelazne ramię. Oczy śledzą bębny. Znaki mają
  gruby kontur `n0` i jeden kolor przewodni, żeby czytały się rozmazane w ruchu.
- **Koło** rysuje `drawFortune` od nowa w każdej klatce, bo gotowego obrazka nie wolno obracać. Pole ma kolor, który je znaczy, na kole i na suknie
  ten sam: kość 1, granat 2, śliwka 5, drewno 8, burgund 10, a przygody jaśniejsze i ze znakiem.
- **Przygody dzieją się na gobelinie**, który rozwija się nad stołem: haftowany brzeg, płaskie figury, żadnej perspektywy.

## Scenki

- Składają się z tego, co już jest w grze: front zamku z ekranu tytułowego, kamień, okna, świece, dymki i Bolec. Nowe rysunki trzymają te same rampy i ditering.
- Gracz to najwyżej brzeg kaptura na krawędziach ekranu. Nigdy nie widać jego twarzy ani rąk.
- Zimno jest granatowe (`b`), a wnętrze śliwkowe i ciepłe. Zimne światło na posadzce poznaje się po tym, że przebiega przez nie granat.
- Biel śniegu (`i4`) tylko tam, gdzie nie ma na niej napisów. Pod napisami śnieg schodzi do `b4`.
- Zmiana ujęcia to rozsypanie się obrazu punkt po punkcie, mrugnięcie albo ciemność. Kurtyna jest dla zwykłego chodzenia po zamku.

## Nowe stoły

- Pola do obstawiania to kontur w jaśniejszym tonie sukna i nazwa. Kolor mają tylko pola, które go znaczą: czerwone i czarne w ruletce,
  granat gracza i burgund banku w bakaracie.
- Żeton na polu jest mały i nosi kwotę. Pod myszą widać pusty złoty kwadrat tam, gdzie spadnie.
- Procenty i szanse są w kolorze sukna albo kości, nigdy nie krzyczą głośniej niż karty.

## Ozdoby ze sklepiku

- Sukno i stroje to ta sama ilustracja z podmienioną rampą, więc światło i ditering zostają. Rampa `e` w sali to wyłącznie sukno,
  a `r` i `b` na Bolcu wyłącznie ubranie: czegokolwiek innego nie wolno nimi tam malować.
- Napisy na suknie bierze się przez `dye()`, żeby pasowały do każdego koloru. Na wzorze pisze je `sew()`, z ciemną obwódką.
- Na każdym rewersie zostaje znak PejperO. Zmienia się tylko wzór wokół niego.
- Futro kotki maluje się według części ciała (pręga, futro, ucho, brzuszek), więc nowe umaszczenie to kilka kolorów, a nie nowy rysunek.

## Wzory: czucie tak, wygląd nie

| Bierzemy | Nie bierzemy |
| --- | --- |
| z Balatro: karty mają ciężar, lecą, sprężynują, lekko się unoszą | wirującego, psychodelicznego tła |
| wygrana nabija się po kolei, z rosnącym dźwiękiem | efektu starego telewizora, linii i zniekształceń |
| duże trafienie dostaje swój moment: pauza, błysk, wstrząs | ich stylu jokerów i układu ekranu |
| każde kliknięcie ma odpowiedź w obrazie i dźwięku | neonowych niebiesko-czerwonych paneli |
| ze Scritchy Scratchy: zdrapywanie folii palcem, okruchy, odgłos | automatyzacji i kupowania ulepszeń |

Nasza tożsamość: ciepły stary zamek przy świecach, aksamit, stare złoto, żywe figury na kartach i Bolec, który
wychyla się zza krawędzi ekranu.

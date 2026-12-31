# Wizja

Spisane z opisu autora gry (2026-12-30). To jest punkt odniesienia, gdy trzeba o czymś zdecydować.

## Co to jest

Gra nazywa się **Candlelight Casino**, w skrócie Candlelight. Do 2026-12-30 nosiła roboczą nazwę Casino The Game.

Całe kasyno zamiast jednego stołu. Poprzednia gra, BlackJack, udała się na tyle, że ta ma być ambitniejsza: ten sam styl, ten sam
Bolec, blackjack działający tak samo, a do tego nowe gry w jednej sali.

- **Wejście.** Ekran tytułowy „PejperO przedstawia" to brama zamku albo karczmy w klimacie średniowiecza. Klikasz, drzwi się
  otwierają, wchodzisz i widzisz kasyno. Efekt wejścia jest ważny.
- **Sala.** Widać całe kasyno: stoły do blackjacka, ruletki, bakarata i hold'ema oraz bar. Stół lekko się podświetla, gdy najedzie
  się na niego myszą, a kliknięcie do niego siada.
- **Gry na start:** blackjack, ruletka europejska, bakarat i hold'em przeciwko kasynu (casino hold'em).
- **Kości (2026-12-30):** autor uznał, że każde kasyno musi je mieć. Stoją na beczce przy kominku.
- **Dołożone potem (2026-12-30):** jednoręki bandyta przy barze i koło fortuny wystające zza prawej krawędzi, z liczbami 1, 2, 5, 8, 10
  i trzema przygodami. Mają wyglądać na średniowieczne tak samo jak reszta zamku.
- **Podpowiedzi włącza się przy samym stole.** Włączone działają jak Szkółka w BlackJacku: Bolec siedzi obok, pokazuje procenty
  i doradza. Wyłączone jak „na żywioł": Bolec wpada tylko w rzadkich chwilach.
- **Ściąga jest dostępna zawsze**, przy każdym stole i w obu trybach.
- **Bar z barmanem**: codzienne zlecenia, plotki i napoje, które na chwilę zmieniają zasady przy stole. Napoje to pomysł autora, który
  sam pytał, czy nie są za mocne. Granice, dzięki którym nie są, opisuje `decyzje.md`.
- **Wydarzenia (2026-12-30):** autor chciał, żeby trwały kilka dni raz na tydzień albo znikały po wykonaniu, i zostawił wolną rękę. Jest
  jedno i drugie.
- **Sala jest pełna w sam raz.** Autor lubi ten przepych, ale więcej już nie: nowe rzeczy idą do nowych pomieszczeń.
- **Wieża (2026-12-30):** drugi pokój to ostatnie piętro najwyższej wieży, z wejściem na klucz. Ma być ekskluzywnie i wysoko, bogato, ale bez
  przesady, z gośćmi jak z dworu i bez bandyty. Schody w sali mają od razu mówić, że prowadzą na wyższe progi.
- **Monety, zdrapki, karta gościa, odznaki, sklepik, teczka i podsumowanie** przychodzą z BlackJacka. Co by tu pasowało słabo, robimy
  od nowa, ale tak, żeby pasowało do reszty.
- **Początek i koniec (2026-12-31).** Wstęp wyjaśnia, skąd gracz wziął się w zamku, a za drzwiami na lewej krawędzi sali czeka zakończenie z długimi napisami,
  jak w dużych filmach, tylko z tymi samymi nazwiskami. Wszystko z pierwszej osoby: gracza nigdy nie widać. Scenki mają wyglądać jak reszta gry, dać się pominąć
  i niczego nie zabierać. O czym jest zakończenie, repo nie mówi.
- **Środek (2026-12-31).** Między początkiem a końcem są trzy krótkie scenki, każda raz. Nikt ich nie tłumaczy.
- **Każde piętro ma własne sukna (2026-12-31)**, kupowane i kładzione osobno.
- **Ustawienia mieszczą wszystko, co się ustawia**, także język, a otwarte zatrzymują film. Producentem w napisach jest firma, czyli PejperO.
- **Sekret.** Jest i tutaj. Tyle wolno o nim napisać.

## Dla kogo i na czym

**Najpierw komputer.** Mysz, duży ekran, najechanie jako część zabawy. Telefon może działać byle jak, byle działał: to nie jest
jego gra, na telefon jest BlackJack.

Docelowo gra ma działać **w pełni offline na komputerze**. Na razie żyje w przeglądarce, tak jak Cookie Clicker, który najpierw był
stroną, a potem trafił na Steama. Droga jest w `roadmapa.md`.

## Klimat

- Paleta **royal casino**, grafika **cosy pixel art**, światło ze świec, mrok na brzegach, **sekret w powietrzu**. Do tego kamień,
  belki, żelazo i chorągwie, bo teraz jesteśmy w zamku.
- Nowe rzeczy mają wyglądać, jakby zawsze były w tej grze. Styl opisuje `styl.md`.
- Krupierzy nie mają twarzy i nie mówią więcej niż jedno słowo naraz.
- Bolec uczy, trashtalkuje i ma słabość do kotki. Nigdy nie wiadomo, czy mówi poważnie. Środkowy palec pokazuje rzadko.
- Słownictwo kasynowe. Przebicie w blackjacku to po polsku **ZA DUŻO**, po angielsku BUST.

## Uczciwość

Losowanie z generatora kryptograficznego, talia tasowana przed każdym rozdaniem. Szanse takie jak w legalnym kasynie, bez ulg i bez
podkręcania. Pomoc przychodzi tylko spoza stołu: ze zdrapek, karty gościa i odznak. Sklepik sprzedaje wygląd, nigdy szanse.
Pusty portfel nie zatrzymuje gry: Bolec daje zdrapkę ratunkową. W blackjacku nie ma i nie będzie surrendera.

## Jak pracujemy

- Decyzje podejmuje ten, kto pisze kod, i zapisuje je z powodem w `decyzje.md`. Pytamy tylko o to, czego naprawdę nie da się
  rozstrzygnąć samemu, z gotowymi odpowiedziami do wyboru.
- Autor chce szczerych opinii, a nie potakiwania.
- Commity naturalne i przemyślane, gałęzie dowolnie.
- Testy mają wyłapać to, co może się trafić w typowym graniu. Nie próbujemy rozwalić gry na siłę.

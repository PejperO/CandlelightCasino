# Roadmapa

Wzór to Cookie Clicker: najpierw strona, w którą każdy gra za darmo, a dopiero potem wydanie na komputer.

## 1. Przeglądarka (teraz)

- Gra jako strona na GitHub Pages, pod `pejpero.com/CandlelightCasino`.
- Cztery stoły, kości, bandyta, koło fortuny, sala, bar ze zleceniami i napojami, wspólny portfel, odznaki, sklepik.
- Działa bez sieci po pierwszej wizycie (`sw.js`), da się zainstalować jak aplikację.

## 2. Rozbudowa sali

Każda rzecz osobno, dopiero gdy poprzednia dobrze działa. Pomysły, nie obietnice:

- **Na co wydawać duże monety.** Rozbudowa zamku (nowe skrzydła, które widać w sali) i własna komnata z trofeami: medale na ścianie,
  kupione rzeczy na półkach, portret Bolca nad kominkiem. Autor chce tego, ale później. Na razie górną półką rządzą bardzo drogie
  rzeczy ze sklepiku.
- **Wydarzenia wieczoru.** Autorowi się podobają, ale najpierw trzeba wymyślić, jak mają działać: czy z kalendarza (piątek z ruletką),
  czy losowane codziennie, i czy zmieniają zasady, czy tylko wystrój i zlecenia barmana. Bez serwera wszystko musi wynikać z zegara.
- **Wieża dla bogatych gości.** Piętro wyżej, po schodach: stoły ze stawkami ponad te z sali, miejsce na jeszcze jedną grę i bardziej
  królewski wystrój. W sali samej nic już nie przybywa, bo jest pełna w sam raz.
- **Video poker.** Ma prawdziwe decyzje, więc Bolec miałby co podpowiadać. Czeka, aż będzie na niego miejsce. Sic bo i keno to czysty los,
  a tego mamy już dość.

## 3. Komputer, w pełni offline

Cel: osobna aplikacja na Windows, macOS i Linuksa, bez internetu, może na Steamie.

Co już dziś robimy z myślą o tym:

- Zero serwera, kont i obcych adresów. Wszystkie rysunki, czcionki, dźwięki i muzyka powstają w kodzie.
- Zapis idzie wyłącznie przez `core/store.js`, więc wystarczy podmienić jedno miejsce, żeby trafiał do pliku.
- Ścieżki względne i brak builda, więc folder z repo da się wprost załadować do okna aplikacji (Tauri albo Electron).
- Układ poziomy, mysz i skróty klawiszowe są główną wersją, a nie dodatkiem.

Co będzie trzeba zrobić:

- okno z wyborem skali, wyjście z gry z sali, zapis na dysku z kopią zapasową,
- przeniesienie zapisu ze strony do aplikacji (plik `.candle` z księgi gości już to umie),
- osiągnięcia Steama podpięte pod `ledger.earn`, sterowanie padem, ikony i podpisane instalatory,
- decyzja autora: cena, licencja i czy strona zostaje jako darmowa wersja.

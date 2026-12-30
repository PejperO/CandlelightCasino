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
- **Wyrocznia na wieży.** Video poker bez ekranu: karty wypływają z kryształowej kuli, a wymieniane płoną zimnym ogniem. Ma prawdziwe
  decyzje, więc Bolec ma co podpowiadać. Na razie wyrocznia siedzi w niszy i mówi, że karty jeszcze śnią. Sic bo i keno to czysty los,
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

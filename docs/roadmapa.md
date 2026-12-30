# Roadmapa

Wzór to Cookie Clicker: najpierw strona, w którą każdy gra za darmo, a dopiero potem wydanie na komputer.

## 1. Przeglądarka (teraz)

- Gra jako strona na GitHub Pages, pod `pejpero.com/CandlelightCasino`.
- Cztery stoły, bandyta, koło fortuny, sala, bar za sznurem, wspólny portfel, odznaki, sklepik.
- Działa bez sieci po pierwszej wizycie (`sw.js`), da się zainstalować jak aplikację.

## 2. Rozbudowa sali

Każda rzecz osobno, dopiero gdy poprzednia dobrze działa. Pomysły, nie obietnice:

- **Bar.** Miejsce i barman już są. Kandydaci: drinki z krótkim, czysto wizualnym efektem, plotki barmana o gościach, zlecenia
  („wygraj trzy razy na czerwonym") i gry w kości przy ladzie.
- Kumulowana pula u bandyty, osobno od zwykłych wygranych i z własną ściągą.
- Nowe stoły: poker trzykartowy, kości, wojna. Dodanie stołu opisuje `architektura.md`.
- Piątka dnia, czyli te same karty dla wszystkich jednego dnia, z notatek BlackJacka.

## 3. Komputer, w pełni offline

Cel: osobna aplikacja na Windows, macOS i Linuksa, bez internetu, może na Steamie.

Co już dziś robimy z myślą o tym:

- Zero serwera, kont i obcych adresów. Wszystkie rysunki, czcionki, dźwięki i muzyka powstają w kodzie.
- Zapis idzie wyłącznie przez `core/store.js`, więc wystarczy podmienić jedno miejsce, żeby trafiał do pliku.
- Ścieżki względne i brak builda, więc folder z repo da się wprost załadować do okna aplikacji (Tauri albo Electron).
- Układ poziomy, mysz i skróty klawiszowe są główną wersją, a nie dodatkiem.

Co będzie trzeba zrobić:

- okno z pełnym ekranem i wyborem skali, wyjście z gry z sali, zapis w pliku z kopią zapasową,
- przeniesienie zapisu ze strony do aplikacji (eksport i import tekstu),
- osiągnięcia Steama podpięte pod `ledger.earn`, sterowanie padem, ikony i podpisane instalatory,
- decyzja autora: cena, licencja i czy strona zostaje jako darmowa wersja.

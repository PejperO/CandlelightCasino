# Roadmapa

Wzór to Cookie Clicker: najpierw strona, w którą każdy gra za darmo, a dopiero potem wydanie na komputer.

## 1. Przeglądarka (gotowe, 1.0.0)

- Gra jako strona na GitHub Pages, pod `pejpero.com/CandlelightCasino`.
- Cztery stoły, kości, bandyta, koło fortuny, wieża z wyrocznią, sala, bar ze zleceniami i napojami, wspólny portfel, odznaki, sklepik.
- Wstęp, zakończenie i napisy.
- Działa bez sieci po pierwszej wizycie (`sw.js`), da się zainstalować jak aplikację.

## 2. Rozbudowa sali

Każda rzecz osobno, dopiero gdy poprzednia dobrze działa. Pomysły, nie obietnice:

- **Na co wydawać duże monety.** Rozbudowa zamku (nowe skrzydła, które widać w sali) i własna komnata z trofeami: medale na ścianie,
  kupione rzeczy na półkach, portret Bolca nad kominkiem. Autor chce tego, ale później. Na razie górną półką rządzą bardzo drogie
  rzeczy ze sklepiku.
- **Kolejne gry** już nie są potrzebne. Sic bo i keno to czysty los, a tego mamy dość.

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
- decyzja autora: cena, licencja i czy strona zostaje jako darmowa wersja,
- ocena wiekowa. Od 2020 PEGI daje 18 grom, które uczą hazardu albo go upiększają, także bez prawdziwych pieniędzy, a tu Bolec uczy blackjacka i kości.
  Balatro w 2025 wywalczyło obniżkę, ale nie jest kasynem. Zasady mają się zmienić, więc przed wydaniem trzeba sprawdzić aktualne, razem z niemieckim USK i ankietą Steama.

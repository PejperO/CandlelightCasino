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

Cel: osobna aplikacja na Windows, macOS i Linuksa, bez internetu, na Steamie. Zaczynamy, gdy testerzy i recenzent dadzą zielone światło.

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

## 4. Sklepy: koszty i warunki

Sprawdzone 2026-12-31 w regulaminach sklepów. Przed wydaniem sprawdź jeszcze raz, bo to się zmienia.

| Gdzie | Opłata | Co trzeba wiedzieć |
| --- | --- | --- |
| Steam | 100 USD za grę, do odzyskania po 1000 USD przychodu, potem 30% od sprzedaży | strona „wkrótce” musi wisieć co najmniej 2 tygodnie |
| itch.io | 0, a prowizję ustala twórca, także 0% | dobre miejsce na darmową wersję albo demo |
| Google Play | 25 USD raz | nowe konto prywatne: test zamknięty z co najmniej 12 osobami przez 14 dni bez przerwy |
| App Store | 99 USD rocznie | symulowanego hazardu nie przyjmują od osób prywatnych, trzeba spółki; w praktyce odpada |
| Epic | 100 USD za grę | dopiero gdyby Steam się przyjął |

- **Mac poza App Store** też wymaga konta Apple za 99 USD rocznie, bo bez podpisu system ostrzega przed grą. Dlatego najpierw Windows.
- **Wiek:** PEGI wprost daje 18 symulacji gier, które normalnie są w kasynie. Zakładamy 18 wszędzie. Bez ankiety Steama gry nie widać w Niemczech.
- **Google Play** zakazuje symulowanego hazardu aplikacjom z reklamami prawdziwego hazardu. My reklam nie mamy i nigdzie nie odsyłamy do prawdziwych kasyn.
- **Ankieta Steama pyta o treści zrobione z pomocą AI**, które widzi gracz (rysunki, dźwięk, teksty). Wypełniamy ją zgodnie z prawdą.

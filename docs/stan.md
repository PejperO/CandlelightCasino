# Stan prac

Ostatnia aktualizacja: 2026-12-31

**Wersja 1.0.0 działa pod `pejpero.com/CandlelightCasino`.** GitHub Pages serwuje gałąź `main`, więc każdy push na `main` od razu trafia
do grających: najpierw testy, potem push.

## Następny krok

Gra jest skończona. Zostają poprawki po uwagach autora i graczy.

1. Uwagi autora po graniu na żywo. Zmiany dopisuj do `CHANGELOG.md`, a numer podnoś w `js/core/version.js`.
2. Testerzy alfa i beta w napisach końcowych: autor musi ich zapytać o zgodę na nazwisko. Miejsce czeka w `js/i18n/pl-credits.js` i `en-credits.js`.
3. Następny duży krok to aplikacja na komputer, gdy autor o nią poprosi: `roadmapa.md`, punkt 3.

## Po 1.0.0

Autor uznał grę za gotową na 1.0.0, gdy dostała początek i koniec. Dwie rzeczy nadal czekają na jego słowo:

- [ ] gra nie przycina u autora; przyczyna znaleziona w 0.13.1 (monitor 120 Hz i skaczący rytm klatek), czeka na jego potwierdzenie
- [ ] klucz za 30 000 wypada w dobrym momencie; autor musi jeszcze trochę pograć

## Zrobione

- [x] silnik, styl i Bolec przeniesione z BlackJacka, układ poziomy, dzień od 5 rano
- [x] brama zamku z wejściem do środka i recepcja z pytaniem o imię
- [x] drzwi na dwór i zakończenie z napisami, po którym gra toczy się dalej
- [x] wstęp dla nowego gościa, do pominięcia i do obejrzenia jeszcze raz z księgi
- [x] sala: cztery stoły, bandyta, koło fortuny i bar podświetlane pod myszą, lada Bolca, teczka, sklepik, kotka przy kominku
- [x] blackjack ze Szkółką jako przełącznikiem, samouczek
- [x] ruletka europejska ze wszystkimi zakładami, także na liniach i rogach
- [x] bakarat punto banco z tablicą ostatnich rozdań
- [x] casino hold'em z dokładnymi szansami po flopie
- [x] ściąga przy każdym stole, z podpowiedziami i bez
- [x] kości: linia, przeciw, dokładka, pole i numery, runda na kilka rzutów, beczka przy kominku
- [x] wspólny portfel, zdrapki, karta gościa, 60 odznak, sklepik, podsumowanie i teczka dla wszystkich gier
- [x] jednoręki bandyta i koło fortuny z trzema przygodami, z policzonymi szansami i ściągą
- [x] wieża na klucz: schody w sali, cztery stoły po 500-5000, dwór z własnymi kwestiami, proporce pod sufitem
- [x] wyrocznia na wieży: poker z jedną wymianą, dokładna rada z 32 możliwych wyborów, ściąga, sześć odznak
- [x] górna półka w sklepiku i wspólna pula u bandyty
- [x] bar: trzy zlecenia dziennie, plotki barmana i dziesięć napojów
- [x] goście odpowiadają na kliknięcie jednym zdaniem
- [x] wydarzenia: co tydzień jedno, trzy dni, zadanie w barze, chorągiewki przy stole, siedem proporców
- [x] ustawienia: głośność muzyki i dźwięków, pełny ekran, 30 klatek, ozdoby na święta
- [x] zapis do zapieczętowanego pliku i z powrotem
- [x] czas gry w księdze gości, trzymany Enter i powtórka zakładu
- [x] goście przy stołach, tylu, ilu pasuje do pory dnia
- [x] pory roku, święta i scenki przy stołach przeniesione z BlackJacka 1.5 i nowszych
- [x] dźwięki kasyna, zmierzona głośność
- [x] praca bez sieci, ikony, obrazki, README, lista zmian
- [x] testy w Node oraz w prawdziwym Chrome i silniku Safari (co i jak: koniec `architektura.md`)
- [x] strona na żywo: brama, sala, rozdanie w każdej grze i odświeżenie bez internetu
- [x] sekret, o którym repo milczy (`wizja.md`)

## Czego nie dało się sprawdzić

- Dźwięku, prawdziwego telefonu, Firefoksa i Windowsa żaden test tu nie sprawdza. Autor sprawdził je sam przy 0.12.0, więc po większej zmianie
  w dźwięku albo w układzie trzeba go o to poprosić jeszcze raz.
- Dźwięków ze scenek autor jeszcze nie oceniał. Są zmierzone (`tools/loudness.js`) i nie głośniejsze od reszty.

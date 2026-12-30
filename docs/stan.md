# Stan prac

Ostatnia aktualizacja: 2026-12-30

**Wersja 0.12.0 działa pod `pejpero.com/CandlelightCasino`.** GitHub Pages serwuje gałąź `main`, więc każdy push na `main` od razu trafia
do grających: najpierw testy, potem push.

## Następny krok

1. Uwagi autora po graniu na żywo. Zmiany dopisuj do `CHANGELOG.md`, a numer podnoś w `js/core/version.js`.
2. Pomysły odłożone na później czekają w `roadmapa.md`.

## Do 1.0.0

Zawartość jest zamknięta: osiem gier, sala, bar, wieża, wydarzenia, odznaki, ustawienia i zapis do pliku. Nowych rzeczy przed 1.0.0 już nie dokładamy.
Brakuje tylko tego, czego nie sprawdzi żaden test:

- [ ] autor przesłuchał grę i dźwięki brzmią dobrze
- [ ] gra nie przycina na laptopie autora od 0.10.3 (zgłoszone przy 0.10.1, na pomiarach nie do odtworzenia)
- [ ] jeden wieczór na prawdziwym telefonie oraz szybki rzut oka w Firefoksie i na Windowsie
- [ ] klucz za 30 000 wypada w dobrym momencie, a nie za wcześnie ani za późno

## Zrobione

- [x] silnik, styl i Bolec przeniesione z BlackJacka, układ poziomy, dzień od 5 rano
- [x] brama zamku z wejściem do środka i recepcja z pytaniem o imię
- [x] sala: cztery stoły, bandyta, koło fortuny i bar podświetlane pod myszą, lada Bolca, teczka, sklepik, kotka przy kominku
- [x] blackjack ze Szkółką jako przełącznikiem, samouczek
- [x] ruletka europejska ze wszystkimi zakładami, także na liniach i rogach
- [x] bakarat punto banco z tablicą ostatnich rozdań
- [x] casino hold'em z dokładnymi szansami po flopie
- [x] ściąga przy każdym stole, z podpowiedziami i bez
- [x] kości: linia, przeciw, dokładka, pole i numery, runda na kilka rzutów, beczka przy kominku
- [x] wspólny portfel, zdrapki, karta gościa, 60 odznak, sklepik, podsumowanie i teczka dla wszystkich gier
- [x] jednoręki bandyta i koło fortuny z trzema przygodami, z policzonymi szansami i ściągą
- [x] wieża na klucz: schody w sali, trzy stoły po 500-5000, dwór z własnymi kwestiami, proporce pod sufitem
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

- Dźwięku na ucho. Głośność jest równa, ale o tym, czy ruletka, brama, bębny i smok brzmią przyjemnie, zdecyduje autor.
- Prawdziwego telefonu. Jest za to Chrome udający telefon, na boku i pionowo.
- Windowsa i Firefoksa. Gra nie używa niczego, czego by tam nie było, ale nikt jej tam jeszcze nie uruchomił.

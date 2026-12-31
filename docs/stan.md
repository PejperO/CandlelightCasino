# Stan prac

Ostatnia aktualizacja: 2026-12-31

**Wersja 1.3.5 działa pod `pejpero.com/CandlelightCasino`, w skrócie `pejpero.com/casino`.** GitHub Pages serwuje gałąź `main`, więc każdy push na `main` od razu trafia
do grających: najpierw testy, potem push.

## Następny krok

Gra jest skończona. Zostają poprawki po uwagach autora i graczy.

0. Testerzy i recenzent autora grają od 2026-12-31. Do ich uwag nie dokładamy nowej treści, bo wtedy każdy ocenia inną grę. Pytania do nich są niżej.
   Tester może dostać zapis z pełnym portfelem. Takie pliki robi się poza repo i tu ich nie ma, a gra poznaje je po znaku (`Guest.tester`).
1. Uwagi autora po graniu na żywo. Zmiany dopisuj do `CHANGELOG.md`, a numer podnoś w `js/core/version.js`.
2. Testerzy alfa i beta w napisach końcowych: autor zapytał ich razem z zapisem, czy chcą tam być i pod jaką nazwą. Czekamy na odpowiedzi i wpisujemy
   dokładnie to, co podadzą. Do tego czasu imion nie ma nigdzie w repo. Miejsce czeka w `js/i18n/pl-credits.js` i `en-credits.js`.
3. Następny duży krok to wersja na Steama. Ruszamy, gdy testerzy i recenzent dadzą zielone światło, a potem może Google Play: `roadmapa.md`, punkty 3 i 4.

## Po 1.0.0

Autor uznał grę za gotową na 1.0.0, gdy dostała początek i koniec. Dwie rzeczy nadal czekają na jego słowo:

- [ ] gra nie przycina u autora; przyczyna znaleziona w 0.13.1 (monitor 120 Hz i skaczący rytm klatek), czeka na jego potwierdzenie
- [ ] klucz za 30 000 wypada w dobrym momencie; autor musi jeszcze trochę pograć

## Przegląd całości po 1.0.0

Autor ocenił zakończenie na 11/10, ale miał poczucie, że czegoś jeszcze brakuje. Cała gra została przejrzana od bramy do napisów, bez zmian w kodzie.
Wniosek: nie brakuje gry ani pomieszczenia, tylko spoiwa. Autor zatwierdził wszystko, co niżej (2026-12-31). Każda paczka idzie na żywo osobno.

Przyjęte:

- [x] producentem w napisach ma być firma, czyli PejperO, a nie imię i nazwisko
- [x] wstęp oglądany jeszcze raz też pyta o imię, z obecnym już wpisanym, bo i tak wolno je zmienić w każdej chwili
- [x] otwarte ustawienia zatrzymują scenkę: dziś film leci pod panelem dalej
- [x] przełącznik języka w ustawieniach, więc także przy stole; na ekranie zostaje tylko przy pierwszym wejściu
- [x] sześć jednorazowych zdań Bolca przy progach, które już są (pierwsze bankructwo, pierwsza wizyta na wieży, pierwsze 10 000, setna runda)
- [x] po zakończeniu odzywa się nie tylko Bolec, ale też inni, każdy raz
- [x] jedno zdanie o tym, czemu za drzwiami jest śnieg także w lipcu
- [x] tabliczka przed pierwszym wyjściem, jak przy kluczu do wieży: to koniec historii, na pewno? Ma mówić wprost, że nic nie przepada

Odrzucone: proponowanie wstępu komuś ze starym zapisem. Poza testerami nikt jeszcze nie grał, a oni już wiedzą.

- [x] rosół: miska przy łóżku i kilka kwestii w całej grze, w których nikt go nigdy nie je. To reguła, a nie zasada gry: nie zmienia szans i nikt jej nie wyjaśnia.
  Nie dokładać więcej takich kwestii, bo działa dlatego, że jest ich mało
- [x] sukno osobno na każde piętro, z własną kolekcją; wszystkie nowe leżą na górnej półce, więc odznaka za wykupioną zwykłą półkę się nie cofa
- [x] trzy krótkie scenki w środku historii, każda raz; pierwsza na schodach wieży, także dla kogoś, kto klucz ma od dawna
- [x] sekret urósł (`decyzje.md`)

Kolejność ma znaczenie: zakończenie działa na człowieka raz, więc to wszystko lepiej dołożyć przed testerami niż po nich.

**O co pytać testerów**, zanim powie się im cokolwiek o grze:

1. Kiedy pierwszy raz udało się zauważyć drzwi i co miało za nimi być?
2. Czy wstęp obejrzany do końca, czy pominięty?
3. O czym było zakończenie, własnymi słowami? Czy napisy się dłużyły i w którym miejscu padło POMIŃ?
4. Która gra wciągnęła, a do której nie chce się wracać?
5. Gdzie było nudno, a gdzie niejasno? Czy wieża była warta swojej ceny?
6. Komputer, przeglądarka i ekran. Czy coś przycinało?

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

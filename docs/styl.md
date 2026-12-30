# Styl

## Zasady

- Jedna siatka pikseli na całym ekranie. Żadnych obrotów, skalowania ułamkowego ani wygładzania gotowych rysunków.
- Tylko kolory z `js/gfx/palette.js`. Cień to `DARKER`, światło to `LIGHTER`, przejścia to ditering.
- **Światło z niczego nie bierze się samo.** Tło rysuje się w pełnym świetle, a potem `illuminate()` z `room.js` gasi salę
  i zostawia jasne plamy tam, gdzie stoją świece. Stół ma trzy odcienie migotania, mrok po przegranej i blask po wygranej.
- Mocne kolory tylko tam, gdzie ma iść wzrok: karty, żetony, przyciski, Bolec. Reszta tonie w śliwkowym mroku.
- Uwaga na święta: czerwień, zieleń i złoto obok siebie wyglądają jak Boże Narodzenie. Sukno jest głębokie i chłodne,
  wygrana złota, przegrana burgundowa albo szara.
- Kontury w `n0`, nie w czerni.
- **Postacie są płaskie, jak figury na kartach.** Materiał ma dwa tony, stronę światła i stronę cienia, z twardą granicą między
  nimi. Żadnego cieniowania na okrągło i połysków wzdłuż krawędzi: wygląda to jak udawanie realizmu, a nie jak pixel art.

## Paleta

Osiem ramp, od najciemniejszego: `n` śliwkowa noc, `r` burgundowy aksamit, `g` złoto, `e` szmaragdowe sukno, `w` drewno,
`i` kość słoniowa, `b` granat, `s` skóra.

## Siatka i telefon

Piksel gry to całkowita liczba pikseli ekranu. Pion: co najmniej 180x276 pikseli gry, poziom co najmniej 384x212.
Na prawie kwadratowym ekranie wygrywa ten układ, w którym piksel wychodzi większy.
Niepełny piksel wystaje po równo z obu stron. Tło wchodzi pod notch i pasek domowy, przyciski nie (`safe`).

Układ stołu w pionie liczy `js/scenes/layout.js`: najpierw to, co musi się zmieścić, a reszta miejsca idzie na krupiera
i oddech między kartami. Poniżej 318 px gry wysokości włącza się `tight`: niższe przyciski, suma ręki obok kart zamiast pod
nimi. Karty zawsze na środku ekranu.

## Postacie

- **Bolec**: rozczochrany blondyn w czapce z trzema rogami, ze złotą opaską i karem na policzku. Dzwonki bujają się na sprężynach. Miny:
  idle, smug, happy, wink, shock, angry, sad, a ze środkowym palcem rude i cheeky. W pionie wychyla się z lewej, w menu z prawej.
  Rysunek sięga dużo niżej niż krawędź, za którą stoi, żeby nigdzie nie było widać, gdzie się kończy.
- **Krupier**: cień w cylindrze, widać tylko oczy. Nigdy nie mówi, czasem mruga.
- **Talia**: kotka na szuflerze, z natury ruda. Śpi, tasuje, mruczy po dotknięciu.

## Ozdoby ze sklepiku

- Sukno i stroje to ta sama ilustracja z podmienioną rampą, więc światło i ditering zostają. Rampa `e` w sali to wyłącznie sukno,
  a `r` i `b` na Bolcu wyłącznie ubranie: czegokolwiek innego nie wolno nimi tam malować.
- Napisy na suknie bierze się przez `dye()`, żeby pasowały do każdego koloru.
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

Nasza tożsamość: ciepła królewska komnata przy świecach, aksamit, stare złoto, żywe figury na kartach i Bolec, który
wychyla się zza krawędzi ekranu.

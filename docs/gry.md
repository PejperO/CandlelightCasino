# Gry przy naszych stołach

W sali najniższa stawka to 10, karty tasowane są od nowa przed każdym rozdaniem, a los pochodzi z generatora kryptograficznego.
Przewaga kasyna to ułamek stawki, który stół zabiera średnio przy najlepszej grze.

| Gra | Najwyższa stawka | Przewaga kasyna |
| --- | --- | --- |
| Blackjack | 500 | 0,4% |
| Ruletka europejska | 500 na pole, 100 na sam numer | 2,7% na każdym zakładzie |
| Bakarat | 500 na pole | bank 1,06%, gracz 1,24%, remis 14,4% |
| Casino hold'em | 500 ante (razem z dołożeniem 1500) | około 2,2% ante |
| Kości | 500 na linii, 200 na polu i numerach, dokładka do 3 razy linia | linia 1,41%, przeciw 1,36%, dokładka 0%, numery 1,5-6,7%, pole 2,8% |
| Jednoręki bandyta | 500 | 4,3%, a ze wspólną pulą od 1% do ujemnej |
| Wyrocznia (tylko na wieży) | 5000 | 0,46% |
| Koło fortuny | 500 na 1, 2 i 5, 200 na 8 i 10, 100 na przygodę | od 2,2% na ósemce do 9,7% na dziesiątce |

Na wieży stoją blackjack, ruletka, bakarat i casino hold'em z tymi samymi zasadami i tą samą przewagą, ale stawki idą tam od 500 do 5000 (w ruletce
na sam numer do 1000). Do hold'ema trzeba mieć trzy stawki, czyli co najmniej 1500. Klucz kosztuje 30 000 raz na zawsze.

## Blackjack

Sześć talii, krupier stoi na każdych 17 i sprawdza blackjacka, blackjack płaci 3 do 2, double na dowolnych dwóch kartach, także po
splicie, split do czterech rąk, na rozdzielone asy po jednej karcie, ubezpieczenie, bez surrendera.

## Ruletka europejska

Jedno zero. Zakłady: numer 35:1, dwa numery 17:1, trzy 11:1, cztery 8:1, sześć 5:1, tuzin i kolumna 2:1, kolory, parzyste i połówki
1:1. Zero przegrywa wszystko, co nie obejmuje zera. Bez „la partage", bo wtedy zakłady proste miałyby inną przewagę niż reszta
i trudniej byłoby powiedzieć prawdę jednym zdaniem: każdy żeton kosztuje tyle samo.

## Bakarat

Osiem talii, zasady punto banco. Gracz (punto) i bank (banco) dostają po dwie karty, liczy się ostatnia cyfra sumy, as to 1, figury
i dziesiątki 0. Osiem albo dziewięć z dwóch kart kończy rozdanie. Trzecią kartę dobiera się według stałej tabeli, nikt o niczym nie
decyduje. Gracz płaci 1:1, bank 1:1 minus 5% prowizji, remis 8:1, a przy remisie zakłady na gracza i bank wracają.

Prowizja od dziesięciu monet to pół monety. Stół pamięta połówki i pobiera je, gdy zbierze się cała moneta, tak jak krupier
z pudełkiem na prowizję.

## Casino hold'em

Jedna talia. Ante, dwie karty dla gracza, dwie zakryte dla krupiera i trzy wspólne. Gracz pasuje i traci ante albo dokłada dwa razy
tyle (CALL). Potem dwie ostatnie wspólne i porównanie najlepszych piątek z siedmiu kart.

- Krupier gra od pary czwórek. Gdy jej nie ma, ante płaci według tabeli, a CALL wraca.
- Gdy krupier gra i gracz wygrywa, ante płaci według tabeli, a CALL 1:1. Remis zwraca wszystko.
- Tabela ante: poker królewski 100:1, poker 20:1, kareta 10:1, full 3:1, kolor 2:1, wszystko inne 1:1.

## Kości

Craps w wersji bankowej, dwie kostki. Runda to cała kolejka: rzut na otwarcie i tyle następnych, ile trzeba. Żeby rzucać, trzeba mieć
żeton na linii albo przeciw niej.

- **Otwarcie.** 7 i 11 wygrywa linia, 2, 3 i 12 przegrywa, a każda inna suma zostaje punktem. Przeciw jest odwrotnie, tylko 12 oddaje
  zakład.
- **Punkt.** Rzuca się, aż wypadnie on (wygrywa linia) albo siódemka (przegrywa wszystko oprócz „przeciw"). Linii nie wolno już ruszyć,
  resztę można dokładać i zdejmować między rzutami.

| Pole | Płaci | Marża do rozstrzygnięcia |
| --- | --- | --- |
| linia | 1:1 | 1,41% |
| przeciw | 1:1 | 1,36% |
| dokładka za linią | 2:1 przy 4 i 10, 3:2 przy 5 i 9, 6:5 przy 6 i 8 | 0% |
| numer 6, 8 | 7:6 | 1,52% |
| numer 5, 9 | 7:5 | 4% |
| numer 4, 10 | 9:5 | 6,67% |
| pole, jeden rzut | 2 płaci 2:1, 12 płaci 3:1, a 3, 4, 9, 10 i 11 1:1 | 2,78% |

Wygrany numer i wygrane pole wypłacają zysk od razu, a żeton leży dalej. 7 za 6 od dziesięciu monet nie wychodzi równo, więc stół
pamięta szóste części monety i dokłada całą, gdy się uzbiera, tak jak połówki w bakaracie. Nie ma zakładów „come" ani zakładów na jeden
rzut z rogu sukna: pierwsze to ta sama linia drugi raz, a drugie mają marżę do 17%.

## Jednoręki bandyta

Trzy bębny po 32 znaki, okno trzy na trzy i pięć linii: trzy poziome i dwie ukośne. Stawka jest jedna i obejmuje wszystkie linie,
a każda trafiona linia płaci wielokrotność **całej** stawki, nie jej piątej części.

| Na linii | Płaci | | Na linii | Płaci |
| --- | --- | --- | --- | --- |
| trzy Bolce | 200 | | trzy tarcze | 5 |
| trzy korony | 50 | | trzy puchary | 3 |
| trzy dzwony | 20 | | trzy podkowy | 2 |
| trzy pary mieczy | 10 | | dwie podkowy od lewej | 1 |

Bolec zastępuje każdy znak. Pajęczyna to puste miejsce. Zwraca 95,66%, a coś trafia w 40,6% pociągnięć; obie liczby wychodzą
z przejścia wszystkich 32 768 ustawień (`odds()` w `game/bandit/reels.js`) i takie same stoją na ściądze.

**Wspólna pula** (`game/bandit/pool.js`) losuje się osobno od bębnów. Zaczyna od 2000 monet i rośnie z dwóch stron: o 2% każdej stawki
gracza i o to, co dorzucają inni goście zamku. Gości udaje zegar: na każde osiem sekund wypada z góry ustalone zero, jeden albo dwa,
wieczorem częściej, razem około 100 na godzinę, najwyżej do 30 000. Gra bez serwera nie ma skąd wziąć prawdziwych ludzi, więc nigdzie
nie udajemy, że to ktoś żywy.

Szansa na całość to stawka podzielona przez 60 000, czyli 1 na 1200 przy stawce 50 i 1 na 120 przy 500. Każda moneta stawki kupuje
więc tyle samo szans, a do zwrotu dochodzi pula podzielona przez 60 000: przy świeżej 3,3%, a od około 2600 monet w puli bandyta oddaje
średnio więcej, niż bierze. To celowe, bo tyle właśnie dorzuca zamek, a ściąga pokazuje zwrot na dziś.

## Koło fortuny

54 pola. Liczba płaci tyle do jednego, ile na niej stoi. Przygoda zaczyna się, gdy koło stanie na polu, na którym leży żeton.

| Pole | Ile na kole | Płaci | Wraca |
| --- | --- | --- | --- |
| 1 | 20 | 1:1 | 93,5% |
| 2 | 13 | 2:1 | 97,5% |
| 5 | 6 | 5:1 | 95,8% |
| 8 | 4 | 8:1 | 97,8% |
| 10 | 3 | 10:1 | 90,3% |
| turniej | 3 | 3, 7, 12 albo 25:1 | 95,6% |
| skarbiec | 3 | 5, 5, 8, 10 albo 25:1 | 95,4% |
| smok | 2 | od 16 do 250:1 | 94,1% |

- **Herold.** Po zamknięciu zakładów ogłasza jedno z ośmiu pól i mnożnik: 2 (30%), 3 (25%), 5 (25%), 10 (14%) albo 20 (6%). Gdy koło
  stanie właśnie tam, wygrana rośnie tyle razy, także w przygodzie. Jest już wliczony w tabelę.
- **Turniej.** Czerwony albo niebieski rycerz, trzy starcia po pół na pół. Płaci liczba skruszonych kopii.
- **Skarbiec.** Jedna z pięciu skrzyń, a potem otwierają się wszystkie, żeby było widać, co w nich leżało.
- **Smok.** W worku jest 16. Można uciec albo sięgnąć: 25, 40, 65, 120, 250. Gdy smok się zbudzi, zostaje 5. Szansa na każdym schodku
  jest dobrana tak, że sięgnięcie i ucieczka są średnio warte tyle samo, więc to pytanie o nerwy, a nie o matematykę.

## Wyrocznia

Poker z jedną wymianą (video poker, tabela 9/6 „jacks or better"). Pięć kart z jednej talii, gracz zatrzymuje dowolne, reszta idzie do wymiany.
Wypłata to liczba stawek, które wracają, razem z postawioną: para od waletów 1, dwie pary 2, trójka 3, strit 4, kolor 6, full 9, kareta 25, poker 50,
królewski 800. Bezbłędna gra oddaje 99,54%.

- **Rada jest dokładna.** Dla każdego z 32 wyborów gra przechodzi wszystkie możliwe dobrania z 47 niewidocznych kart. To dwa i pół miliona układów,
  więc liczą się po trochu, po 2 ms na klatkę, gdy karty jeszcze lecą. Ściąga podaje krótszą listę, która prawie zawsze wskazuje to samo.
- Błąd mniejszy niż pół procenta stawki nie jest błędem, a od ćwierci stawki jest gruby.

## Napoje z baru

Każdy raz dziennie i jeden naraz. Działają przy wszystkich stołach w sali, chyba że niżej stoi inaczej. „Warte" to średni zysk z całego
napoju przy najwyższej stawce, 500, policzony z symulacji po kilka tysięcy razy. Przy mniejszych jest proporcjonalnie mniejszy, z wyjątkiem miodu.

| Napój | Cena | Co robi | Warte przy 500 |
| --- | --- | --- | --- |
| smocza krew | 80 | przez pięć rund wygrana i przegrana są o połowę większe | nic, tylko większe wahania |
| miód bartnika | 150 | przez osiem rund każda wygrana daje 40 monet ekstra | od 80 (bandyta) do 150, przy każdej stawce tyle samo |
| królewski grzaniec | 150 | w trzech rozdaniach blackjacka pierwsza karta to figura | 220 |
| księżycówka | 200 | losowo jeden z napojów, które działają przy każdym stole | około 250 |
| kufel rycerza | 250 | najbliższa przegrana wraca, najwyżej 300 monet | 270 |
| sowia nalewka | 300 | w pięciu rozdaniach blackjacka widać zakrytą kartę krupiera | 380, dla kogoś, kto umie to wykorzystać |
| wino z echem | 400 | najbliższa wygrana liczy się podwójnie, najwyżej 500 monet ekstra | 480 |
| eliksir z koniczyny | 600 | jedna runda losowana dwa razy, zostaje lepszy wynik | od 235 (ruletka) do 700 (hold'em) |
| woda ze studni | 0 | zmywa działanie innego napoju | nic |
| kolejka dla sali | 5000 | goście do rana chodzą z kuflami, szanse bez zmian | nic, i o to chodzi |

Napój zwraca się więc przy stawkach od 250 do 450. Kto wypije wszystko, co się opłaca, i zawsze stawia 500, wyjmie z baru około 400 monet
dziennie, mniej niż jedną dziesiątą tego, co i tak zarabia. Przy stawce 100 wszystko oprócz miodu kosztuje więcej, niż daje.
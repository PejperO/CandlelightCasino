# Candlelight Casino

Całe kasyno w cosy pixel arcie, w starym zamku: blackjack, ruletka europejska, bakarat, casino hold'em,
kości, jednoręki bandyta i koło fortuny, a na wieży poker z kryształowej kuli. Po sali prowadzi
Joker imieniem Bolec. Wyrosło z gry [BlackJack](https://github.com/PejperO/BlackJack) tego samego autora i trzyma ten sam styl.
Najpierw komputer, telefon ma tylko działać. Na razie w przeglądarce, docelowo także jako gra offline na komputer.

## Zaczynasz nową sesję albo słyszysz „kontynuuj"

1. Przeczytaj `docs/stan.md`: co jest zrobione, co w toku i jaki jest następny krok.
2. Zajrzyj do reszty `docs/` wtedy, gdy temat tego wymaga (tabela niżej).
3. Rób następny krok ze `stan.md`. Nie proś o ponowne tłumaczenie projektu, wszystko jest tutaj.

| Plik | Co w nim jest |
| --- | --- |
| `docs/stan.md` | stan prac, następny krok, otwarte pytania |
| `docs/wizja.md` | czego chce autor gry: kasyno, stoły, Bolec, klimat, zasady współpracy |
| `docs/roadmapa.md` | droga od strony w przeglądarce do gry offline na komputer |
| `docs/decyzje.md` | dziennik decyzji z powodami |
| `docs/gry.md` | zasady ośmiu gier w sali i na wieży, stawki, wypłaty i przewaga kasyna |
| `docs/styl.md` | paleta, siatka pikseli, wymiary, zasady rysowania |
| `docs/architektura.md` | moduły, przepływ danych, jak dodać stół, jak wymusić układ kart |

## Baza wiedzy to pamięć projektu

- Aktualizuj ją w tym samym commicie co zmiana, której dotyczy. `stan.md` po każdym skończonym etapie.
- Nowa decyzja albo uwaga autora: wpis w `decyzje.md`, a jeśli zmienia wymagania, to też w `wizja.md`.
- Zapisuj to, czego nie widać w kodzie: powody, odrzucone pomysły, pułapki. Nieaktualne usuwaj.
- Repo jest publiczne: żadnych danych prywatnych, tokenów ani ścieżek z czyjegoś komputera.
- W grze jest sekret i ma nim zostać. W README, docs, liście zmian, commitach i na zrzutach wolno najwyżej napisać, że istnieje.

## Zasady kodu

- Czysty HTML, CSS i JavaScript (moduły ES). Bez zależności i bez builda, GitHub Pages serwuje pliki wprost z repo.
- Ścieżki zawsze względne, a gra nie sięga do żadnego serwera. Dzięki temu da się ją kiedyś zapakować na komputer bez zmian.
- Nazwy w kodzie po angielsku, komentarze i teksty w grze po polsku, README i commity po angielsku.
- Zasady, szanse i sceny bez dostępu do strony przy imporcie, żeby dało się je testować w Node.
- Każdy tekst w obu językach (`js/i18n`). Kwestie Bolca bez rodzaju gramatycznego gracza.
- Testy obejmują minimum: najczęstsze sytuacje i błędy, które mają realną szansę się zdarzyć. Żadnego wymyślania egzotycznych
  przypadków ani psucia gry na siłę. Do nowej rzeczy jeden test, a przed pushem raz `node --test` i `check.mjs`.
- Po każdym skończonym etapie: testy, commit i `git push origin main` bez pytania, a potem sprawdzenie na żywej stronie.
- Układ jest zawsze poziomy. Najpierw komputer z myszą, a telefon ma być grywalny, nic więcej.
- Wszystko, co rysowane na płótnie, używa tylko kolorów z `js/gfx/palette.js` i jednej siatki pikseli.

## Polecenia

```bash
node tools/serve.mjs         # http://localhost:8022, z --lan widać też z telefonu
node --test                  # testy
node tools/browser/check.mjs # gra w prawdziwym Chrome i silniku Safari, bez otwierania okien
node tools/modules.mjs       # po dodaniu albo usunięciu pliku w js/
node tools/assets.mjs        # ikony i obrazki od nowa, po zmianie rysunków
node tools/look.mjs hall     # dowolna scena do pliku PNG, do obejrzenia bez przeglądarki
node tools/economy.mjs       # jak rośnie portfel, po zmianie nagród, cen albo zasad
```

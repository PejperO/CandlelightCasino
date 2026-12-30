# Dziennik decyzji

Najnowsze na górze. Każdy wpis: co i dlaczego.

## 2026-12-30: start

- **Osobne repo i kopia silnika, a nie wspólna biblioteka.** BlackJack jest wydany i ma zostać, jaki jest. Kopia pozwala tu zmieniać
  wszystko bez strachu, że coś zepsuje się tam.
- **Tylko układ poziomy.** Gra jest na komputer. Na telefonie trzymanym pionowo cały obraz kładzie się na bok, więc wystarczy obrócić
  telefon. To jeden układ na scenę zamiast dwóch i dokładnie tyle troski o telefon, ile chciał autor.
- **Piksel gry liczy się dla 384x212.** Pełne HD daje wtedy równo pięciokrotne powiększenie. Na wysokich oknach gra zatrzymuje się
  na 288 pikselach wysokości, a reszta to ciemne pasy, bo sala rozciągnięta w pionie wyglądała pusto.
- **Podpowiedzi to przełącznik przy stole, osobny dla każdej gry**, i na początku są włączone. Kto zna blackjacka, nie musi znać
  bakarata.
- **Ruletka i bakarat nie mają ocen od S do E.** Tam nie ma dobrych i złych ruchów, więc litera byłaby kłamstwem. Paragon mówi
  wprost, ile było w tym szczęścia.
- **Bez zakładów pobocznych** (pary w bakaracie, bonus AA w hold'emie). Mają kilka razy większą przewagę kasyna i zaśmiecają stół.
- **Jeden portfel i jeden licznik zdrapek dla wszystkich stołów.** Rozdanie to rozdanie, wszystko jedno gdzie.
- **Zapis pod własnymi kluczami** (`casino-*`), bo na tej samej domenie leży zapis BlackJacka. Postęp stamtąd się nie przenosi: inna
  gra, inny początek.

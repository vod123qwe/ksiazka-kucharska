# Książka Kucharska 2.0: plan przebudowy

Stan na 14.12.2026. Cel: ta sama książka i te same przepisy, ale nowa forma czytania i gotowania.
Przegląd przepisu jak dobra książka kucharska, a przy kuchence pełnoekranowy asystent krok po kroku z timerami.

## Decyzje (Jarek, 14.12.2026)

| Temat | Decyzja |
|---|---|
| Kierunek wizualny | Edytorski magazyn: duże zdjęcia, szeryfowe tytuły, dużo powietrza. Ewolucja obecnego kremowego stylu. |
| Tryb gotowania | Jeden krok na ekran, pełny ekran, ciemny. Stuknięcie w prawą/lewą część ekranu albo przesunięcie. |
| Timery | Zapisane w danych przepisu (nazwane, przy kroku). Czas w treści kroku też jest klikalny. |
| Telefon | iPhone (Safari / skrót na ekranie głównym). |
| Redakcja treści | Przebudowa w głosie Jarka: krok = jedna czynność z krótkim tytułem, składniki przypięte do kroku, sekrety jako wskazówki przy kroku. Diff treści do akceptacji przed zapisem. |
| Asystent w v1 | „Przygotuj stanowisko” (checklista przed startem) i „Składniki przy kroku”. Bez głosu i bez pytań do Claude. |
| Obrazy | Bez zdjęć w krokach. Zdjęcie dania tylko na okładce przepisu. |
| Zostają | Lista zakupów, ekran hasła (oba w nowej szacie). |
| Odpadają | Formularz dodawania (nowe przepisy dodajemy przez Claude, w nowym formacie), przelicznik porcji (nie w v1). |

## Inwentarz obecnej wersji i co się z nim dzieje

| Element dziś | Co dalej |
|---|---|
| Ekran hasła (gwiazdki, łacińska sentencja, ilustracja kucharza) | Zostaje, nowa typografia; sentencja i kucharz zostają jako charakter. |
| Okładka „Kolekcja przepisów / Książka Kucharska / Przepisy zbierane z pasją” | Zostaje jako okładka spisu, mocniej edytorska. |
| Formularz dodawania przepisu | Usunięty z interfejsu. API POST zostaje w serwerze (nie przeszkadza). |
| Karty przepisów (zdjęcie, kategoria, tytuł, opis, czas, porcje, trudność, liczba składników) | Spis treści jak w książce: duże karty, filtr kategorii. |
| Szczegół: meta, opis, „Stwórz listę zakupową”, „Nie wygaszaj” | Meta i opis zostają. Lista zakupów zostaje. „Nie wygaszaj” znika jako przycisk, bo tryb gotowania sam trzyma ekran. |
| „Szybka karta przepisu” (quickIngredients / quickSteps) | Zastąpiona przez „Przebieg w skrócie” liczony z tytułów kroków. Pola quick* znikają z danych. |
| Składniki w grupach | Zostają, ale każdy składnik ma id, ilość i nazwę osobno. |
| Kroki w grupach | Grupa staje się fazą („Smażenie”), krok dostaje tytuł, tekst, składniki, timery, wskazówkę. |
| Podanie (serving) | Zostaje: w przeglądzie i na ekranie „Smacznego” po ostatnim kroku. |
| Sekrety (secrets) | Przypięte do konkretnych kroków jako wskazówka; w przeglądzie zostają też jako sekcja. |
| Notatki (notes) | Zostają w przeglądzie i na ekranie końcowym. |
| Lista zakupów (panel z odhaczaniem) | Zostaje. |
| Baner offline, toast | Zostają. |
| Ilustracja kucharza w rogu | Do decyzji przy kierunku wizualnym (w trybie gotowania na pewno nie). |

## Ekrany

1. **Hasło** (bez zmian w działaniu).
2. **Spis / okładka**: tytuł książki, filtr kategorii, przepisy jako duże karty (zdjęcie, kategoria, tytuł, czas).
3. **Przepis, przegląd**: zdjęcie na całą szerokość, kategoria, tytuł, opis Jarka, meta (czas całkowity, w tym aktywny, porcje, trudność), składniki w grupach, przebieg w skrócie (fazy i tytuły kroków z czasami), sekrety, podanie, notatki. Przyklejony na dole przycisk **„Gotuj”** i obok „Lista zakupów”.
4. **Przygotuj stanowisko**: wszystkie składniki (i sprzęt, jeśli przepis go ma) do odhaczenia, licznik „7 z 10”, przycisk „Zaczynam” (można też pominąć). Ten stuk odblokowuje dźwięk na iPhonie i włącza blokadę wygaszania.
5. **Tryb gotowania, krok**: ciemny pełny ekran.
   - Góra: pasek postępu z segmentami faz, „Krok 4 z 13 · Smażenie”, zamknij.
   - Środek: tytuł kroku (duży szeryf), tekst kroku, chipy składników z ilością, przyciski timerów („Duszenie · 1 h 15 min”), wskazówka z sekretów, jeśli jest.
   - Dół: wysuwany arkusz „Wszystkie składniki”.
   - Nawigacja: stuknięcie w prawą 2/3 ekranu = dalej, w lewą 1/3 = wstecz, przesunięcie, strzałki na klawiaturze.
6. **Dock timerów**: pływająca pigułka nad treścią, widoczna na każdym kroku, wiele timerów naraz. Każdy: nazwa, odliczanie, godzina końca („gotowe o 19:42”), +1 min, pauza, usuń. Po końcu: dźwięk powtarzany do potwierdzenia, mruganie ekranu, timer przeskakuje na górę.
7. **Smacznego**: koniec przepisu, podanie i notatki.
8. **Lista zakupów**: jak dziś, w nowej szacie.

## Koniec gotowania i uwagi do przepisu (Jarek, 14.12.2026)

- Ekran „Smacznego” po ostatnim kroku: ile trwało gotowanie (od „Zaczynam” do końca), który raz gotujesz ten przepis, jedna ciekawostka „Na następny raz” (sekret albo notatka, której nie było we wskazówkach kroków), podanie, przycisk **Zakończ** i mały **Dodaj uwagę**.
- Uwaga ma typ: Poprawka, Ciekawostka albo Na co uważać. Zapisuje się w `feedback.json`, a każde ukończone gotowanie w `cooks.json` (endpointy `/api/feedback` i `/api/cooks` w `server.js`).
- Uwagi widać w przeglądzie przepisu jako sekcję „Twoje uwagi”.
- Przy każdej redakcji przepisów Claude najpierw czyta `feedback.json` i proponuje poprawki (reguła w `CLAUDE.md` projektu).
- **Do decyzji przed wdrożeniem:** dysk na Renderze (darmowy plan) nie jest trwały, więc pliki giną przy każdym wdrożeniu i restarcie. To samo dotyczy dziś dodawania przepisów przez formularz. Opcje: zapis uwag jako commit do repo przez API GitHuba (uwagi lądują w repo, Claude widzi je od razu) albo Gist, jak w Portfelu, albo płatny dysk Rendera.

## Model danych v2 (recipes.json)

```jsonc
{
  "id": "gulasz-z-lopatki",
  "title": "Gulasz z łopatki wieprzowej",
  "category": "Mięsa",
  "image": "images/gulasz.jpg",
  "description": "…głos Jarka…",
  "time": { "total": "1,5–2 h", "active": "30 min" },
  "difficulty": "łatwy",
  "portions": "4–6",
  "equipment": ["duża patelnia", "garnek z pokrywką"],
  "ingredients": [
    { "id": "lopatka", "group": "Mięso", "qty": "ok. 1,5 kg", "name": "łopatka wieprzowa" }
  ],
  "steps": [
    {
      "phase": "Duszenie",
      "title": "Duś do miękkości",
      "text": "Zmniejsz ogień do minimum i duś pod przykryciem…",
      "uses": ["woda", "ziele", "laur"],
      "timers": [{ "label": "Duszenie", "seconds": 4500, "min": true }],
      "tip": { "title": "Prostota jest pointą", "text": "…" }
    }
  ],
  "serving": [{ "name": "Kasza", "desc": "…" }],
  "notes": ["…"]
}
```

Timer: `seconds` to czas podstawowy. Zakres („3–4 min”) zapisuję jako `seconds` + `upTo`, a „minimum” jako `min: true`. Przy zakresie timer dzwoni na dolnej granicy i pokazuje „sprawdź, maks. jeszcze 1 min”.

## Timery na iPhonie: co pewne, co kruche

- **Pewne:** timery liczone od godziny końca, nie od tików, i zapisane w pamięci przeglądarki. Zablokowanie telefonu, przeładowanie albo wyjście z przepisu ich nie gubi; po powrocie widać „skończył się 3 min temu”.
- **Pewne:** w trybie gotowania ekran nie gaśnie (Wake Lock, Safari 16.4+).
- **Kruche:** zablokowany iPhone nie zadzwoni ze strony internetowej, a Safari nie obsługuje wibracji. Dlatego ekran trzymamy włączony, a przy długich timerach pokazujemy godzinę końca.
- **Dźwięk:** iPhone wymaga stuknięcia przed pierwszym dźwiękiem, więc odblokowuje go „Zaczynam”. Przełącznik wyciszenia w telefonie może wyciszyć dźwięk ze strony, więc dochodzi sygnał wizualny.

## Kierunek wizualny (do zamknięcia w fazie 1)

- Przegląd: kremowy papier, mocny szeryf do tytułów (kandydaci: Fraunces, Newsreader albo zostaje Playfair), spokojny bezszeryf do treści, rdzawy akcent z obecnej wersji (#D84315).
- Tryb gotowania: ciepła czerń zamiast zimnej, ten sam szeryf, tekst kroku min. 22 px, przyciski min. 56 px pod tłuste palce, wysoki kontrast.
## Ruch i przejścia na mobile (Jarek, 14.12.2026)

Przejścia mają być przyjemne, wizualne, delikatne i dynamiczne. Zasada: nic nie wskakuje, wszystko skądś przychodzi i dokądś odchodzi. Krótko (200–400 ms), sprężyście, bez efekciarstwa.

| Moment | Przejście |
|---|---|
| Spis → przepis | Zdjęcie z karty rozrasta się do zdjęcia na całą szerokość (wspólny element, View Transitions API, Safari 18+), tytuł płynie na swoje miejsce, reszta treści wjeżdża od dołu kaskadą. Powrót odwrotnie, do tej samej karty. |
| Przewijanie przeglądu | Zdjęcie lekko zostaje w tyle (paralaksa) i przygasa, tytuł przechodzi w mały nagłówek u góry. |
| „Gotuj” → stanowisko | Przycisk rozrasta się w pełny ekran, tło płynnie ciemnieje z kremu w ciepłą czerń. |
| Odhaczanie składnika | Kreska przekreśla nazwę od lewej, ptaszek się rysuje, licznik „7 z 10” przeskakuje cyfrą. |
| Krok → krok | Poziomy przesuw z lekkim przenikaniem; tytuł, tekst i chipy wchodzą z minimalnym opóźnieniem względem siebie. Przy przeciąganiu palcem krok idzie za palcem i ma opór na pierwszym i ostatnim kroku. Pasek postępu płynnie dopełnia segment. |
| Start timera | Przycisk timera „odlatuje” do docka i zamienia się w pigułkę odliczania. |
| Dock timerów | Pigułka rozwija się w kartę ze szczegółami i zwija z powrotem; nowy timer rozsuwa sąsiednie. |
| Koniec timera | Pigułka pulsuje i wysuwa się na górę, ekran delikatnie mruga ciepłym światłem. |
| Arkusz składników | Wysuwa się od dołu ze sprężyną, tło przygasa, można go ściągnąć palcem. |
| Ostatni krok → „Smacznego” | Krok odpływa w górę, wchodzi ekran końcowy z miękkim pojawieniem treści. |

- Szanuję systemowe „ogranicz ruch”: wtedy zostają tylko przenikania.
- Tylko transform i opacity, żeby na iPhonie było płynnie w 60 klatkach.
- Przed sondą wizualną przegląd inspiracji ruchu (recent.design, bencho.dev, filtry Motion i swipe) i 5–7 trafień do wyboru.

## Kolejność pracy

1. **Sonda wizualna i ruchu** (zrobiona 14.12, `sonda/`, http://localhost:8884/sonda/; wybrane: liczby jak licznik, stos timerów, pasek z falą; do porównania przesuw i stos kart, przełącznik fontów): inspiracje ruchu do wyboru, potem dwa ekrany na prawdziwym przepisie (przegląd Gulaszu i tryb gotowania z przejściem między krokami i jednym timerem), do akceptacji kierunku, fontów i charakteru ruchu.
2. **Redakcja przepisów**: wszystkie 6 do formatu v2. Pokazuję diff treści (przed i po) do akceptacji, potem zapis. Kopia starego `recipes.json` w repo zostaje w historii gita.
3. **Spis i przegląd przepisu.**
4. **Tryb gotowania**: stanowisko, kroki, składniki przy kroku, dock timerów, ekran końcowy.
5. **Lista zakupów i hasło** w nowej szacie.
6. **Weryfikacja**: inwentarz odhaczony, stress test (długi tytuł, krok bez timera, 3 timery naraz, zakres czasu, przeładowanie w trakcie, zablokowanie ekranu), zrzuty obok obecnej wersji, test Jarka na iPhonie.
7. **Wdrożenie**: commit i push na Render tylko na wyraźną zgodę.

## Technicznie

- Zostaje Node + `server.js` + Render. Strona dzielona na `index.html`, `styles.css`, `app.js` bez narzędzi do budowania.
- Stary `ksiazka_kucharska.html` zostaje pod dotychczasowym adresem do czasu akceptacji nowej wersji.
- Lokalnie: launch `ksiazka-kucharska`, port 8884.

## Poza v1 (na później)

Sterowanie głosem („dalej”, „start timer”), pytania do Claude w trakcie gotowania, przelicznik porcji, zdjęcia kroków.

## Inspiracje (Mobbin)

- Crouton, pływający timer +1/+5: https://mobbin.com/screens/d4f7df3b-0b48-4401-b10a-81fa1514dcff
- HelloFresh, nazwane timery pod krokiem: https://mobbin.com/screens/a8ce2bb8-cecc-423b-aaaf-53e3e00e333a
- Kitchen Stories, klikalny czas w treści i składniki kroku: https://mobbin.com/screens/85a4ace6-390e-40b5-a231-14f134af1752
- Julienne, edytorski krok ze wskazówką: https://mobbin.com/screens/274aecd2-a4b3-48a1-8d14-51623f388221
- CREME, ciemny tryb kuchenny: https://mobbin.com/screens/805d87ef-7066-46e0-9421-fd36a5694189
- Blue Apron, tytuł kroku nad treścią: https://mobbin.com/screens/efd46517-8af3-4395-a301-7dfa97375ec2

# Książka Kucharska

Prywatna książka kucharska Jarka. Node (`server.js`) + `recipes.json`, wdrożenie na Render z push na `main` (tylko na wyraźną zgodę).
Przebudowa 2.0 w toku: plan i decyzje w `PLAN-REDESIGN.md`, aplikacja w `app/` (lokalnie http://localhost:8884/, online https://ksiazka-kucharska.onrender.com/). Stara wersja (ksiazka_kucharska.html) usunięta 14.12.2026.

## Uwagi z gotowania: zawsze najpierw

Zanim dodasz, poprawisz albo przeredagujesz przepis, przeczytaj `feedback.json` (uwagi Jarka zapisane po gotowaniu: Poprawka, Ciekawostka, Na co uważać).
Dla każdej uwagi dotyczącej przepisu zaproponuj konkretną zmianę w treści (krok, składnik, wskazówka, notatka) i pokaż ją Jarkowi do akceptacji. Nie zmieniaj przepisu bez zgody.
Po wprowadzeniu zmiany oznacz uwagę w `feedback.json` polem `"applied": "<data>"`, zamiast ją kasować.
`cooks.json` to dziennik gotowania (ile razy, ile trwało); nie edytuj go ręcznie.

## Format przepisu

Nowe przepisy dodajemy do `recipes.json` z pełnym formatem v2 w polu `v2` (kroki z tytułem, `uses`, `timers`, `tip`; składniki z `id`, `qty`, `name`). Pola v1 obok (`ingredients`/`steps` w grupach, `quick*`) zostają dla zgodności. Wzór: przepis `losos-maslo-czosnek-makaron`. Zdjęcie: `images/<slug>.jpg`.

// Gulasz z łopatki w formacie v2 (szkic redakcji do sondy, treść z recipes.json)
window.GULASZ_V2 = {
  id: 'gulasz-z-lopatki',
  title: 'Gulasz z łopatki wieprzowej',
  category: 'Mięsa',
  image: 'images/gulasz.jpg',
  description: 'Prosty gulasz, w którym chodzi o mięso, nie o przyprawy. Łopatka dobrze oczyszczona, solidnie przypalona na patelni, duszona z cebulą, aż się rozpuści. Ciemny sos robi się sam z tego, co zostaje na dnie.',
  time: { total: '1,5–2 h' },
  difficulty: 'łatwy',
  portions: '4–6',
  equipment: ['duża patelnia', 'garnek z pokrywką'],
  ingredients: [
    { id: 'lopatka', group: 'Mięso', qty: 'ok. 1,5 kg', name: 'łopatka wieprzowa' },
    { id: 'olej', group: 'Mięso', qty: '', name: 'olej', note: 'do marynaty i smażenia' },
    { id: 'sol', group: 'Marynata', qty: '2 płaskie łyżeczki', name: 'sól' },
    { id: 'pieprz', group: 'Marynata', qty: '', name: 'pieprz' },
    { id: 'papryka', group: 'Marynata', qty: '', name: 'słodka papryka' },
    { id: 'cebula', group: 'Do duszenia', qty: '2–3', name: 'cebule' },
    { id: 'czosnek', group: 'Do duszenia', qty: '3 ząbki', name: 'czosnek' },
    { id: 'woda', group: 'Do duszenia', qty: 'do poziomu mięsa', name: 'woda lub bulion' },
    { id: 'ziele', group: 'Do duszenia', qty: '4–5 ziarenek', name: 'ziele angielskie' },
    { id: 'laur', group: 'Do duszenia', qty: '3–4', name: 'liście laurowe' },
    { id: 'kminek', group: 'Do duszenia', qty: '2 łyżeczki', name: 'kminek' },
    { id: 'worcester', group: 'Do duszenia', qty: '3 łyżki', name: 'sos Worcestershire', note: 'opcjonalnie' },
    { id: 'maslo', group: 'Do duszenia', qty: 'kawałek', name: 'masło', note: 'opcjonalnie' }
  ],
  steps: [
    { phase: 'Przygotowanie', title: 'Oczyść łopatkę', text: 'Usuń żyłki, błony i tłuszcz. Im dokładniej, tym mniejsza szansa na ciągnące się kawałki na talerzu.', uses: ['lopatka'],
      tip: { title: 'Czyszczenie mięsa', text: 'Łopatka ma żyłki i błony. Warto poświęcić czas na ich usunięcie przed gotowaniem. Jak trafisz ciągnący kawałek na talerzu, robi się nieprzyjemnie.' } },
    { phase: 'Przygotowanie', title: 'Pokrój w duże kawałki', text: 'Kawałki 3–8 cm. Nie mniejsze niż 3–4 cm, bo mięso kurczy się podczas smażenia.', uses: ['lopatka'] },
    { phase: 'Przygotowanie', title: 'Zamarynuj', text: 'Wymieszaj mięso z solą, pieprzem, słodką papryką i odrobiną oleju. Odstaw na chwilę.', uses: ['sol', 'pieprz', 'papryka', 'olej'] },
    { phase: 'Smażenie', title: 'Rozgrzej patelnię', text: 'Olej na patelnię i bardzo mocny ogień.', uses: ['olej'] },
    { phase: 'Smażenie', title: 'Smaż partiami', text: 'Nie wrzucaj wszystkiego naraz. Każdy kawałek ma się dobrze przypalić z każdej strony.', uses: ['lopatka'] },
    { phase: 'Smażenie', title: 'Zostaw ciemne dno', text: 'Nie przejmuj się ciemnym dnem patelni, to jest cel. Im więcej przypalonego, tym ciemniejszy i bardziej aromatyczny sos.', uses: [],
      tip: { title: 'Przypalenie to nie błąd', text: 'Ciemne dno patelni po smażeniu mięsa to baza sosu. Nie czyść go. Cebula i płyn zbiorą to wszystko i zamienią w aromat.' } },
    { phase: 'Cebula', title: 'Dodaj cebulę', text: 'Smaż chwilę razem z mięsem. Cebula zacznie zbierać to, co przypaliło się na dnie.', uses: ['cebula'] },
    { phase: 'Cebula', title: 'Dodaj czosnek', text: 'Gdy cebula się podsmaży, dodaj czosnek, przeciśnięty albo drobno posiekany. Smaż jeszcze chwilę.', uses: ['czosnek'] },
    { phase: 'Cebula', title: 'Masło, jeśli chcesz', text: 'Kawałek masła podkręca smak, ale nie jest konieczny.', uses: ['maslo'] },
    { phase: 'Duszenie', title: 'Zalej płynem', text: 'Woda albo bulion, tyle żeby płyn sięgał poziomu mięsa i niemal je przykrywał.', uses: ['woda'],
      tip: { title: 'Bulion czy woda', text: 'Bulion warzywny daje wyraźnie mocniejszy smak, ale woda też działa.' } },
    { phase: 'Duszenie', title: 'Dodaj przyprawy', text: 'Ziele angielskie i liście laurowe.', uses: ['ziele', 'laur'] },
    { phase: 'Duszenie', title: 'Duś do miękkości', text: 'Zmniejsz ogień do minimum i duś pod przykryciem.', uses: [],
      timers: [{ label: 'Duszenie', seconds: 4500, min: true, more: 900 }],
      tip: { title: 'Duże kawałki dłużej', text: 'Czas duszenia zależy od wielkości kawałków. Przy dużych (6–8 cm) może być potrzebne nawet 1,5–2 h.' } },
    { phase: 'Duszenie', title: 'Sprawdź widelcem', text: 'Sos ma ciemnieć i gęstnieć, a cebula praktycznie się rozpuścić. Gotowe, gdy mięso odpada pod delikatnym naciskiem widelca.', uses: [] }
  ],
  secrets: [
    { title: 'Przypalenie to nie błąd', text: 'Ciemne dno patelni po smażeniu mięsa to baza sosu. Nie czyść go. Cebula i płyn zbiorą to wszystko i zamienią w aromat.' },
    { title: 'Czyszczenie mięsa', text: 'Łopatka ma żyłki i błony. Warto poświęcić czas na ich usunięcie przed gotowaniem.' },
    { title: 'Prostota jest pointą', text: 'Ten przepis celowo ma mało przypraw. Chodzi o smak mięsa, nie o skomplikowaną kompozycję. Możesz dodawać, ale nie musisz.' }
  ],
  serving: [
    { name: 'Kasza', desc: 'Gryczana lub jaglana, dobrze zbiera ciemny sos.' },
    { name: 'Ziemniaki', desc: 'Gotowane lub puree, klasyczny wybór.' },
    { name: 'Chleb', desc: 'Do maczania w sosie.' }
  ],
  notes: [
    'Bulion warzywny zamiast wody daje wyraźnie mocniejszy smak, ale woda też działa.',
    'Masło i bulion są opcjonalne. Dodają kalorii, ale też głębi.',
    'Czas duszenia zależy od wielkości kawałków. Przy dużych (6–8 cm) może być potrzebne nawet 1,5–2 h.'
  ]
};

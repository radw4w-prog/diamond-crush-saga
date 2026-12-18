# Economia pe server: laborator izolat, v17

**Nu este economia jocului și nu este disponibilă în producție.** `LabWallet`, `LabInventory` și `LabTransaction` sunt tabele separate pentru experimente. Jocul nu le citește și nu le folosește; `User.coins`, monedele locale, viețile, zilnicul, realizările și boosterele din interfață rămân în fluxurile lor vechi. Soldurile pot diverge. Nu transferați sau reconciliați manual date reale pe baza acestui laborator.

Endpointurile sunt autentificate, dezactivate implicit și răspund 404 când `NODE_ENV=production` chiar dacă `ECONOMY_LAB_ENABLED=true`. Într-o bază de test izolată, în afara producției, setați flagul și folosiți:

- `POST /api/economy-lab/initialize` cu `{}`: creează o singură dată portofelul de test cu un instantaneu al `User.coins` existent pe server. Nu citește localStorage. Repetarea nu adaugă sold. Un instantaneu nu înseamnă sincronizare, iar soldul existent poate proveni din victoriile neverificate ale vechiului API.
- `GET /api/economy-lab`: propriul sold de laborator, inventarul și ultimele 25 de înregistrări.
- `POST /api/economy-lab/purchase` cu `{ "item": "hammer" }` și header `Idempotency-Key` de 16–80 caractere alfanumerice, `_` sau `-`. Articolele sunt `hammer`, `lava`, `laser`, `nova`. Prețul este stabilit numai de server: 40, 85, 70, respectiv 100 de monede virtuale. Cheia este unică pe utilizator și nu trebuie reutilizată pentru un alt articol.

Crearea chitanței, debitul condiționat (fără descoperit) și incrementarea inventarului au loc în aceeași tranzacție. Retrimiterea aceleiași chei returnează chitanța originală, cu soldul și cantitatea **de la acea operație**, nu neapărat soldul curent; obțineți soldul curent prin GET. O cerere eșuată pentru fonduri insuficiente nu creează chitanță. Rate limit este în memorie per instanță. Testele PostgreSQL verifică retry-uri simultane și cumpărături concurente cu sold insuficient. Nu există încă utilizarea/consumul obiectelor, acordări de monede, tranzacții de replay, idempotency pentru celelalte operații, restaurare sau economie sincronizată.

Nu există plăți reale și nu sunt integrate reclame. Pentru migrarea spre economia reală a jocului sunt necesare: reconcilierea explicită a soldurilor și progresului, sursă unică de adevăr, ledger complet și verificabil, inventar consumat atomic la acțiuni verificate, sesiuni/recompense server-side, limitare distribuită, audit, securizarea autentificării, protecție la abuz, tratarea conturilor guest/offline și o procedură de rollout/rollback. Nu folosiți `LabWallet` ca sold de producție prin simpla activare a unui flag.

Migrațiile SQLite/PostgreSQL adaugă doar tabele/indexuri/relații, dar Render le va aplica la deploy chiar dacă laboratorul rămâne dezactivat. Faceți backup înainte și verificați restaurarea. Nu sunt incluse date de utilizatori în arhivă.

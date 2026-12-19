# V50 — prima etapă: căderea pietrelor

Această versiune este doar prima etapă a proiectului cerut, NU include încă eliminarea animăluțelor, resetarea conturilor, cele cinci lumi sau schimbarea dificultății.

Pietrele nou-create sunt aliniate într-o coloană deasupra tablei, în ordinea lor finală; căderea este decalată pe rânduri și coloane, cu conducerea de către pietrele de jos și aterizare graduală. Durata căderii și durata fazei de așezare sunt sincronizate. Schimbarea este exclusiv vizuală; nu schimbă regulile sau replay-urile. Preferința de mișcare redusă este respectată. Cache PWA v36.

Verificare: build reușit; 117 teste unitare reușite; trei teste browser focalizate, inclusiv o combinație urmată de folosirea Fulgerului. Suita E2E integrală nu a fost rulată pentru V50; aspectul mișcării nu a fost încă validat pe telefoane fizice. Nu s-a publicat cod și nu s-a resetat baza de date.

Planul convenit: eliminarea definitivă a animăluțelor din versiunea activă, cinci lumi tematice de câte 30 de niveluri, prima lume accesibilă și creștere graduală a dificultății în lumile ulterioare. Conturile și progresul de test pot fi resetate; resetarea efectivă a bazei live nu este efectuată de această actualizare.

## Actualizare și push
Arhiva `actualizare` este cumulativă începând cu baza proiectului; copiați conținutul peste repository-ul existent, verificați `git status` și diferențele. Nu adăugați fișiere cu secrete sau `New Text Document.txt`. Rulați `npm ci`, `npm test` și `npm run build`, apoi `git add -A`, verificați din nou `git status`, `git commit -m "Improve gem fall animation"` și `git push`. Arhiva completă poate fi folosită pentru a vedea întregul proiect. Actualizarea nu șterge automat fișiere dintr-un repository existent.

# V53 — Golful Safirelor și companionul de cristal

- Lumea 2 are hartă tematică, nivelurile 31–60, 27–25 mutări, obiective graduale și reguli versiunea 8; configurațiile înghețate mai vechi rămân înțelese de motorul de replay. Lumea 3 nu este încă disponibilă.
- Lumea 2 se deblochează când toate nivelurile 1–30 au cel puțin o stea și progresul permite nivelul ales. Pentru conturi, și endpointul obișnuit de sesiune verifică existența celor 30 de rezultate în baza serverului; acesta nu reprezintă anti-cheat, scorul fiind declarat de client. Progresul vechi nu este șters: un jucător vechi care are nivel mare dar îi lipsesc victorii trebuie să le completeze.
- După victoria la 30, butonul de pe ecranul de rezultat pornește tranziția cu portal spre lumea 2; jucătorul apasă apoi pentru a vedea noua hartă. Mișcarea redusă este respectată. La victorie pe frontieră, revenirea pe hartă animă companionul de la nivelul completat la următorul, dacă ambele sunt în aceeași lume; trecerea dintre lumi este reprezentată prin portal.
- Personajul-cristal este gratuit, doar pe hartă, nu ca piesă sau mecanică de salvare. Garderoba are clasic și fular gratuite, pelerină 100 monede, ochelari 150 monede; selecția și posesiile sunt locale pe dispozitiv. Plata este simulată cu monede locale de test, fără bani reali, fără protecție antifraudă și fără sincronizare de inventar. Reautentificarea sau schimbarea dispozitivului poate înlocui soldul; nu promiteți păstrarea ori rambursarea cumpărăturilor. Pentru o economie reală este necesară implementare server-side, sincronizare, recuperare și verificare distinctă.
- Deblocarea și victoria locală pot diferi de server dacă sincronizarea eșuează sau există progres vechi incomplet; trebuie verificată conectivitatea și reluate nivelurile lipsă. Nu au fost resetate conturi, progres sau baze de date. Override-urile administrative pentru nivelurile 1–60 sunt ignorate în jocul activ, dar nu sunt șterse.

## Verificări
Build reușit; 124 teste unitare; teste API pe SQLite izolată 46 trecute/7 omise, inclusiv poarta de acces server. Teste browser focalizate: 7 pentru lumea 2, garderobă, tranziție la nivelul 30 în condiții controlate, săritură, mișcare redusă și ecran mobil; 8 scenarii anterioare au fost rulate anterior, dar suita E2E completă nu este certificată. Simulare cu mutări aleatoare la 30 seed-uri pentru fiecare nivel 31–60: 25–30 victorii din 30, fără erori; nu dovedește solvabilitate, dificultate monotonă sau echilibru uman. Nu am testat dispozitive fizice sau migrarea PostgreSQL reală.

## Deploy pentru repository-ul actualizat la V52
Copiați conținutul arhivei de actualizare peste repository, apoi în CMD rulați separat:

```cmd
npm ci
npm test
npm run build
git status
git add -A
git status
git commit -m "Add Sapphire Cove and crystal companion"
git push origin main
```

Verificați lista înainte de commit, fără secrete și fără `New Text Document.txt`. Vercel și Render trebuie actualizate ambele; push-ul pornește deploy automat doar dacă este configurat. Arhiva este cumulativă. Dacă veniți dinainte de V51, extragerea arhivei nu șterge fișiere vechi: urmați `docs/FARA_ANIMALE_V51.md`. Nu se resetează baza de date cu comenzile de mai sus.

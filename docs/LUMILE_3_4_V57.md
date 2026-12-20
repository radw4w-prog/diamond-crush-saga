# V57 — trasee corectate și două lumi noi

## Hartă
Marcajele au fost repoziționate manual urmărind centrul cărărilor din ilustrațiile fiecărei lumi, nu în zigzag generic. Există câte o panoramă continuă pe lume. Lumea 3 este **Culmile Rubinelor** (61–90), iar lumea 4 este **Pădurea Smaraldelor** (91–120). Pozițiile depind de ilustrație și pot fi rafinate după observații pe dispozitive reale. Ilustrațiile sunt generate pentru joc; lumea 3 reutilizează geometria de traseu a grădinii, cu peisaj și paletă diferite, iar lumea 4 are un traseu propriu.

Toate cele patru lumi conțin câte 30 de niveluri. Lumea 3 cere cel puțin o stea la fiecare nivel 1–60; lumea 4 cere cel puțin o stea la fiecare nivel 1–90. Deblocarea se verifică în aplicație și în API pentru sesiuni și pornirea replay-urilor experimentale. La frontieră se păstrează butonul de nivel următor, care respectă aceste condiții. După nivelul 120 lumea următoare rămâne indisponibilă: cea de-a cincea lume nu este încă implementată.

## Niveluri și compatibilitate
Cele 60 de niveluri noi sunt generate determinist, cu obiective de scor, colectare și obstacole; sunt configurații inițiale de test, nu niveluri calibrate individual prin joc uman. Lumea 3 folosește versiunea de reguli 13, lumea 4 versiunea 14, cu gravitația și fuziunile V55. Configurațiile/replay-urile înghețate ale versiunilor anterioare nu sunt rescrise. Puterile/costurile și economia de test rămân neschimbate; nu există animale în jocul activ.

Configurațiile speciale de administrator deja stocate pentru 61–120 sunt păstrate de API, nu șterse. Clientul acceptă configurația serverului doar dacă are versiunea curentă potrivită (13 sau 14), altfel folosește configurația locală nouă; verificați explicit eventualele personalizări înainte de lansare. Nu s-au modificat date sau rânduri de nivel pe server și nu este necesară o migrare nouă de bază de date.

## Verificări
- Build reușit, 148 teste unitare; API SQLite de test: 47 trecute și 7 omise.
- 11 teste browser focalizate trecute pentru hărți, acces, harta veche și lumea 2; ulterior, 2 teste dedicate au verificat din nou deschiderea și câte o mutare pe nivelurile 61 și 91. Browserul a folosit fallback local deoarece API-ul nu rula în acel test; API-ul a fost testat separat. Întreaga suită E2E, PostgreSQL și dispozitivele fizice nu au fost testate.
- 10 simulări aleatoare per nivel nou, 600 în total: zero excepții și 510 victorii. Această politică nu demonstrează că fiecare nivel este rezolvabil, echilibrat sau potrivit pentru jucători; este necesar playtesting, mai ales pentru nivelurile târzii.

## Instalare și deploy
Arhivele sunt cumulative și includ V55/V56. Copiați arhiva de actualizare peste proiectul existent; ZIP-ul nu șterge fișiere, iar pentru versiuni dinainte de V51 urmați `docs/FARA_ANIMALE_V51.md`.

```cmd
npm ci
npm test
npm run build
git status
git add -A
git status
git commit -m "Adauga lumile 3 si 4 si corecteaza traseele"
git push origin main
```

Verificați înainte de commit să nu includeți secrete sau fișiere personale. Publicați și API-ul și frontendul; serviciile trebuie să fie ambele actualizate înaintea testelor de progres. Dacă Vercel și Render sunt legate la `main`, pot porni automat deploy-ul; altfel trebuie pornit manual. Service worker-ul folosește `diamond-shell-v43`. Nu au fost făcute push, deploy sau resetare.

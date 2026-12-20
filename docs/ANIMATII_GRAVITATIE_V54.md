# V54 — Praf de stele auriu și gravitație verticală

Varianta 1 aleasă este aplicată efectelor obișnuite: lumină caldă, particule aurii, mici sclipiri și aterizare controlată. Pietrele cad pe coloană în valuri și se opresc fără să se deplaseze înapoi în sus; pentru accesibilitate se respectă preferința de mișcare redusă. Efectele puterilor speciale rămân distincte.

## Cum funcționează căderea
Pentru nivelurile active ale primelor două lumi, piesele fixe (gheață, cușcă sau celulă goală/blocată) rămân pe poziție. Locurile disponibile de pe coloană sunt umplute mai întâi cu pietrele existente de deasupra, în ordinea lor; în cele mai înalte poziții disponibile apar pietre noi, animate de la marginea superioară. În timpul desenării, piesele care trec de un obstacol sunt mascate în spatele acestuia, nu îl acoperă. Nu se generează o piatră nouă separat sub fiecare obstacol.

Aceasta modifică și **regulile de joc**, nu este doar o schimbare grafică; cascadele și scorurile pot diferi de versiunile anterioare. Regulile vechi ale replay-urilor rămân disponibile, iar noile niveluri folosesc versiunea 9 pentru lumea 1 și versiunea 10 pentru lumea 2. Regula este transmisă jocului, puterilor și motoarelor de replay; backendul acceptă ambele versiuni noi. Costurile puterilor nu s-au schimbat.

## Verificări
- Build reușit; 130 teste unitare, inclusiv obstacole multiple, gheață, cuști, celule goale, puterea Fulger și comportamentul vechi; 46 teste API trecute și 7 omise pe SQLite izolată.
- 9 teste browser focalizate trecute, inclusiv o mutare pe nivelul 16 cu piatră care coboară peste un obstacol, putere după cascadă și regresii pentru lumea 2. Suita E2E completă, dispozitivele fizice și PostgreSQL real nu au fost testate.
- O simulare cu câte 10 seed-uri per nivel pentru 1–60 nu a produs erori; politica aleatoare nu garantează solvabilitatea sau echilibrul pentru oameni. Configurațiile progresului și conturile nu au fost resetate.

## Instalare și publicare
Arhiva de actualizare este cumulativă și include și lumea 2 / companionul V53. Copiați-o peste repository-ul existent. În CMD din rădăcina proiectului, rulați fiecare comandă separat:

```cmd
npm ci
npm test
npm run build
git status
git add -A
git status
git commit -m "Polish golden effects and vertical gravity"
git push origin main
```

Verificați să nu includeți secrete sau `New Text Document.txt`. Sunt necesare deploy atât pentru frontend, cât și pentru API; așteptați ca ambele să fie gata înainte de testarea sincronizării. Configurația mai veche de server poate fi temporar diferită până la finalizarea deployului. Dacă veniți de la o versiune anterioară V51, fișierele vechi ale animalelor trebuie eliminate conform instrucțiunilor V51. Nu s-a făcut push/deploy sau resetare.

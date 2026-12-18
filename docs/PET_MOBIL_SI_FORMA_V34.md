# V34 — pet mobil și prima tablă cu formă diferită

## Reguli

În noile încercări cu pet, acesta poate fi glisat într-o celulă vecină dacă diamantul mutat în locul lui formează o combinație de cel puțin 3. Petul nu este diamant și nu intră în combinație. Schimbul invalid se anulează fără a consuma o mutare. Petul continuă să coboare și prin gravitație; trebuie adus la baza tablei pentru salvare.

În nivelurile cu pet începând de la nivelul 9, colțurile de sus sunt decupate în trepte: acestea sunt celule inexistente, nu obstacole și nu pot fi selectate, umplute, amestecate sau lovite. Toate coloanele rămân deschise până la ieșirile de jos. Nivelurile 4 și 7 rămân pătrate, dar primesc regula de deplasare a petului. Deocamdată este implementată o singură formă nouă, nu o colecție de forme.

Regulile noi sunt versionate v5; replay-urile cu configurații vechi rămân pe regulile lor. API-ul adaptează la citire configurațiile standard istorice recunoscute (până la nivelul 50 pentru noile niveluri cu pet), fără a rescrie baza; override-urile personalizate diferite de un default istoric rămân neschimbate. O personalizare identică unui default nu poate fi distinsă de acesta. Variația formei și deplasarea petului pot afecta dificultatea și rezultatul jocului; soldurile nu se resetează intenționat.

## Testare și limite

Build trecut; 80 teste unitare; API SQLite: 40 trecute, 7 omise; E2E complet 63/63, urmat de test focalizat de glisare și mutare invalidă trecut. Verificat că celulele lipsă persistă în 100 de seed-uri cu cascade și amestecare, iar replay-urile sunt deterministe. Nu am verificat toate tablele pentru solvabilitate sau dispozitive fizice. Formele multiple și nivelurile cu 2–4 peturi care apar treptat nu sunt incluse încă.

## Publicare

Actualizarea este cumulativă de la commitul v31 `f6d31ae` și include v32 și v33. Suprapuneți arhiva peste proiectul Git, verificați `git status`, faceți commit și push fără force, apoi redeployați ambele servicii, frontend și API. Păstrați variabilele de mediu, faceți backup bazei; startul API aplică migrațiile configurate. Nu publicați `New Text Document.txt`. Cache PWA v20; după deployment poate fi necesară reîncărcarea aplicației pentru a primi versiunea nouă.

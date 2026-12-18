# V33: primii pași pentru echilibrare și mobil

Actualizarea include schimbările v32 și este destinată suprapunerii peste v31, commit `f6d31ae`.

## Ce s-a schimbat

- Nivelurile cu pet primesc 8 mutări suplimentare. Celelalte setări, limita de timp, obiectivele și recompensele configurate nu sunt schimbate. Mai multe mutări pot modifica stelele, scorul și bonusul de victorie obținute în practică; acesta nu este un reset de solduri. Nivelul 7 rămâne limitat și la 120 secunde.
- Încercările vechi cu configurații înghețate își păstrează mutările. API-ul adaptează la citire valorile standard istorice recunoscute, până la nivelul 50 pentru nivelurile suplimentare; override-urile diferite rămân neschimbate. Un override identic cu un default vechi nu poate fi deosebit de acesta. Nu se rescriu rândurile sau conturile.
- La touch, eliberarea unui deget secundar nu mai anulează gestul principal. Cache PWA v19. Teste mobile automate pe viewporturi, ținte tactile și gesturi; nu sunt măsurători pe dispozitive fizice.

## Diagnostic (100 seeduri pe nivel)

Comparație între politica aleatoare și o politică lacomă cu vedere la o mutare. Rezultate înainte/după pentru politica lacomă: nivel 4: 35/100 → 53/100; 7: 27/100 → 24/100; 9: 48/100 → 55/100; 12: 47/100 → 52/100. Niciuna dintre politici nu este un jucător uman. Schimbarea numărului inițial de mutări schimbă și seedul de rezolvare al cascadelor, deci rezultatele per seed nu sunt direct monotone. Cronometrul nu este simulat, astfel nivelul 7 poate fi mai dificil în practică. Rezultate brute în fișierele `diagnostic-niveluri-v32.txt` și `diagnostic-niveluri-dupa.txt`.

Reproducere: `npx tsx scripts/compare-level-policies.ts 100` sau `npx tsx scripts/compare-level-policies.ts --case 4 12345`. Simulatorul nu dovedește solvabilitatea și nu validează dificultatea percepută. Se recomandă continuarea echilibrării prin strategii mai bune și testare cu oameni.

## Verificări

Build trecut; 77 teste unitare trecute; API SQLite 40 trecute, 7 omise. Suita E2E a avut 61/62 trecute, testul rămas eșuând deoarece API-ul local nu era pornit; acesta a trecut la reluare cu API-ul de test pornit. Ulterior 9 teste focalizate pentru mobil, pet și seed au trecut. Nu afirmăm că suita completă a trecut într-o singură rulare. Browserul mobil emulat nu este un telefon fizic și nu oferă date reale FPS, autonomie sau temperatură.

## Publicare

Arhiva de actualizare se suprapune peste v31 (include v32). Arhiva completă conține codul proiectului, fără `.git`, dependențe instalate, secrete sau baze de date. Nu publicați `New Text Document.txt`. Verificați `git status`, creați un commit și faceți push fără force. Redeployați frontend și API; păstrați variabilele de mediu. Backup-ul bazei este recomandat, deoarece comanda de start API aplică migrațiile configurate.

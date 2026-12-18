# V37 — loading nou și eliminarea selectorului de pet

- A fost eliminat selectorul din introducerea nivelurilor. Peturile sunt atribuite aleator cosmetic, stabil pe durata încercării, conform regulilor v36. Dacă imaginile animalelor 3D lipsesc, vechiul portret salvat poate fi folosit intern ca rezervă, dar nu mai există un selector vizibil.
- Ecranul de încărcare a fost redesenat cu sigla regală existentă, decor, diamante și efecte animate. Bara reflectă ponderat pregătirea diamantelor și a imaginilor peturilor; finalizarea poate include folosirea imaginilor de rezervă când un fișier nu este disponibil. Nu este un indicator al tuturor descărcărilor, cum ar fi modelele 3D încărcate mai târziu. Include variantă fără animații pentru setarea redusă și text alternativ pentru logo indisponibil.
- PWA folosește cache v23. Nu au fost resetate intenționat conturi, solduri sau progres. Nicio modificare a economiei sau regulilor jocului.

## Teste

Build trecut; 88 teste unitare; 71 teste E2E trecute, inclusiv lipsa selectorului, încărcarea pe ecrane 320×568, 844×390, 1440×900, reduced-motion și logo lipsă. API SQLite: 41 trecute și 7 omise. Telefoanele fizice și performanța lor nu au fost măsurate. Problemele de audit ale dependențelor indicate în documentația v36 nu au fost remediate în acest update.

## Publicare

Arhiva de actualizare este cumulativă de la v31 commit f6d31ae și include v32–v36. Suprapuneți peste proiect, verificați `git status`, adăugați și `package-lock.json`, faceți commit/push fără force și redeployați frontendul și API-ul. Păstrați variabilele de mediu și faceți backup; startul API aplică migrațiile configurate. Nu publicați `New Text Document.txt`. După deployment acceptați notificarea de actualizare/reîncărcați aplicația; dacă o filă mai veche rămâne deschisă, poate continua să folosească vechiul service worker până este închisă și redeschisă.

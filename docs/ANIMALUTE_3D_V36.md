# V36 — animăluțe aleatorii și animație 3D la salvare

Modelele Fox, ShibaInu, Husky și Deer sunt cele furnizate din Google Drive. Fișierul de licență original este la `apps/web/public/pets-3d/LICENSE.txt` și indică CC0 1.0; autorul este Quaternius.

## Cum funcționează

- Fiecare pet primește o specie cosmetică calculată din seedul încercării și identificatorul piesei. Selecția rămâne stabilă la mutări și undo; altă încercare poate alege alte specii. Sunt permise repetiții, nu garantăm că toate speciile diferă. Nu schimbă motorul, economia sau obiectivele.
- Pe tabla Canvas se folosesc imagini 2D pre-randate din modelele 3D, nu modele 3D animate în timp real pe fiecare celulă. Această soluție este mai ușoară pentru browser. Portretul ales anterior în introducere este acum doar imagine de rezervă dacă portretele noi nu pot fi încărcate.
- La salvare, un model glTF 3D este afișat pentru scurt timp deasupra tablei și rulează animația Jump_ToIdle, când WebGL și modelul sunt disponibile. Sunt folosite un singur context și un singur model pe eveniment; dacă se salvează mai multe simultan, este afișat primul și numărul total. Animația nu blochează jocul. Preferința reduced-motion dezactivează animația de săritură. Dacă WebGL sau modelul nu sunt disponibile, se afișează imaginea 2D de rezervă. Nu există încă o scenă comună cu toate animăluțele la ecranul final.
- Fiecare model are 2,9–3,3 MB; modelele și biblioteca 3D se încarcă la prima salvare, nu toate odată. PNG-urile mici sunt incluse în cache-ul PWA v22; modelele se memorează doar după ce au fost descărcate. Nu garantăm offline la prima utilizare.

## Verificări și limite

Build trecut; 88 de teste unitare trecute; API SQLite 41 trecute/7 omise; 67 de teste E2E trecute, inclusiv model 3D încărcat și fallback fără WebGL. Nu am măsurat performanța pe telefoane fizice; aspectul modelelor este low-poly, nu același cu portretele ilustrate premium precedente. Dificultatea nivelurilor cu peturi nu a fost reechilibrată aici. Nu a fost resetat intenționat progresul sau soldul.

`npm audit --omit=dev` a raportat trei probleme în dependențe: una moderată, una ridicată și una critică (Vite, esbuild și Zod). Nu au fost aplicate upgrade-uri majore forțate; necesită analiză separată înainte de utilizare în producție.

## Publicare

Actualizarea este cumulativă de la v31 commit `f6d31ae`; conține și v32–v35. Suprapuneți peste proiectul Git, verificați `git status`, adăugați inclusiv `package-lock.json`, faceți commit și push fără force. Redeployați frontendul și API-ul. Păstrați variabilele de mediu și backupul bazei; startul API aplică migrațiile configurate. Nu publicați `New Text Document.txt`. Este posibil să trebuiască reîncărcată aplicația pentru cache-ul nou.

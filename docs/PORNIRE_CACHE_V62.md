# V62 — încărcarea jocului și cache-ul

În testele de acces la site-ul public V61 pe desktop și mobil simulate, pagina s-a deschis normal; cauza exactă a paginii albe raportate nu a putut fi reprodusă. O cauză posibilă este vechiul service worker cache-first: acesta putea afișa întâi HTML vechi după un deploy, iar acel HTML putea cere fișiere JavaScript cu nume care nu mai sunt disponibile.

V62 folosește network-first pentru navigări: primește întâi pagina curentă de pe server și folosește copia salvată doar la eșec. Asset-urile sunt căutate după URL exact. La activare sunt gestionate doar cache-urile `diamond-shell-v...`, nu cache-uri ale altor aplicații; se păstrează și versiunea anterioară. Butonul de actualizare așteaptă schimbarea service workerului înainte de refresh. Un ecran HTML minimal, independent de JavaScript-ul aplicației, afișează încărcarea și un buton de reîncercare dacă aplicația nu a pornit după 12 secunde. Nu elimină toate cauzele posibile ale unei pagini albe.

Build și 158 teste unitare trecute. 7 teste browser focalizate trecute, inclusiv navigare după schimbarea conținutului serverului, fallback offline, cache al altei aplicații, script blocat, prompt de instalare și sticlă. Testul de cache simulează deploy local; nu garantează că a fost identificată cauza pe dispozitivul utilizatorului. Nu s-a testat dispozitivul fizic. Testele au folosit API offline/fallback local.

## Instalare/deploy
Extrageți arhiva peste proiect și rulați `npm ci`, `npm test`, `npm run build`, verificați `git status`, apoi commit și push. Actualizați aplicația după deploy. Un service worker vechi poate servi încă o dată versiunea veche înainte de activarea noii versiuni: închideți toate taburile jocului și redeschideți sau apăsați actualizarea oferită. Dacă este nevoie, faceți un refresh. NU ștergeți datele site-ului sau dezinstalați aplicația fără să verificați mai întâi progresul: progresul de invitat poate exista doar local. Service worker `diamond-shell-v48`.

Nu s-a făcut push, deploy sau resetare. Sincronizarea progresului rămâne de implementat separat.

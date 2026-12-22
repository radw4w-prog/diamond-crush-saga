# V63 — versiune de test: obiective pe lumi și cristale speciale

## Ce s-a schimbat
- Regulile curente pentru nivelurile 1–120 sunt versionate 19–22. Țintele de scor cresc cu 3,5% / 7% / 10,5% / 14% față de V58 pe lumi; de la nivelul 15 există cu o mutare mai puțin, cu minimum 24. Celelalte valori de bază sunt păstrate. Aceste alegeri sunt inițiale, nu o garanție că fiecare nivel a devenit mai dificil sau este echilibrat.
- Lumea 1 păstrează puncte, colectare și sticlă; lumea 2 adaugă în mod constant misiuni cu sigilii acolo unde există obstacole; lumea 3 adaugă ocazional obiective de cascadă; lumea 4 include ocazional colectarea unei a doua culori sau cascade. Sunt combinații și utilizări noi ale obiectivelor existente, nu mecanici complet noi sau niveluri create manual individual.
- În versiunile 19–22, cristalele speciale activate și cele șase tipuri de fuziuni sparg sticla celulelor atinse. Loviturile puterilor regale singure nu sparg sticla, dar pot declanșa cristale speciale care o sparg. Costurile rămân Coroană 100, Fulger 75 și Alchimie 100; utilizarea lor nu este cerută explicit de vreun obiectiv. Un mesaj de început explică formarea cristalelor speciale.
- La trecerea nivelurilor 30, 60 și 90, butonul de nivel următor duce printr-un ecran corespunzător noii lumi, apoi la hartă. Deblocarea existentă și progresul nu sunt resetate. Lumea 5 rămâne neimplementată.
- Nu s-au introdus animăluțe; se păstrează mascota-cristal. Configurațiile și regulile de replay V58 (15–18) sunt păstrate separat prin `levelForV58`.

## Verificări și limite
Build; 173 teste unitare; 47 teste API SQLite trecute și 7 omise; 9 teste browser focalizate trecute. Testele includ cele șase fuziuni, cinci tipuri de cristal special, replay comparat, trei treceri de lume (cu niveluri mock simplificate), sticlă și cache. Testele browser au folosit API offline/fallback local și/sau configurații mock, nu un server public. Nu au fost rulate toate testele E2E, PostgreSQL sau teste pe telefon fizic.

10 simulări automate de mutări aleatoare pe fiecare nivel, fără puteri cumpărate: lumea 1 285/300 victorii, lumea 2 250/300, lumile 3–4 337/600; zero excepții. Politica automată nu reflectă un jucător și nu demonstrează că orice nivel este rezolvabil fără puteri, că dificultatea crește constant sau că este moderată. Nivelul 111 a câștigat 1/10 în această mostră. Este nevoie de playtesting și calibrare, mai ales pentru ultimele lumi.

Override-urile de server deja existente pentru 61–120 sunt păstrate și pot avea versiuni vechi; clientul acceptă un override doar cu versiunea curentă corespunzătoare. Serverul și frontendul trebuie actualizate împreună, iar personalizările trebuie revizuite. Nu s-a efectuat migrare sau reset de date.

## Instalare
Faceți backup și testați întâi separat. Extrageți actualizarea peste proiect, apoi `npm ci`, `npm test`, `npm run build` și verificați `git status` înainte de commit/push. ZIP-ul nu șterge fișiere istorice; vedeți `docs/FARA_ANIMALE_V51.md` pentru proiectele vechi. Publicați API și frontend împreună. Service worker `diamond-shell-v49`. Nu am efectuat push, deploy sau reset.

# V24 — Bijuterii speciale și timeline

Etapă livrată: păstrează cele șase diamante V23 și generează în cache câte cinci variante pentru fiecare: laser orizontal și vertical, bombă, burst (intersecție), nova. Formele sunt compuse 2D din imaginile originale, nu modele 3D; în absența unei texturi se folosesc randările de rezervă. Schema regulilor existente nu a fost modificată.

Secvența de impact și așezare a cascadelor este planificată printr-un timeline separat, cu anulare la schimbarea rundei și temporizări reduse pentru preferința de mișcare redusă. Swap-ul folosește aceeași preferință. Nu este încă un motor general de animație pentru toate ecranele și acțiunile.

Verificări: build TypeScript/Vite și 56 teste unitare trecute. Playwright: 38 din 39 trecute; testul de autentificare nu s-a putut executa deoarece API-ul local nu era pornit (ECONNREFUSED). Texturile au fost inspectate vizual în browser; performanța pe dispozitive fizice nu a fost măsurată.

Nu sunt implementate în această etapă cele 100–200 niveluri manuale sau validarea solvabilității pe mii de seed-uri, obstacolele noi cerute, teme/pietre suplimentare, muzică originală, SFX înregistrate și sistemele complete de evenimente, misiuni, clasamente săptămânale și cufere. Funcțiile preexistente nu trebuie confundate cu acestea. Nu s-au schimbat intenționat economia, salvările, baza de date sau progresul și nu există migrare nouă.

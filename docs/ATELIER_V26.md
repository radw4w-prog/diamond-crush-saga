# V26 — acces la centrul de aventură și animație

Autentificarea, continuarea contului sau alegerea jocului ca invitat duc mai întâi în centrul de aventură; de acolo se deschide harta. Fără un nivel pornit, centrul oferă acces la hartă, iar închiderea magazinului/realizărilor revine în meniu. Meniul are particule și mișcări decorative; preferința „reduce motion” le dezactivează. Nu sunt modificate autentificarea, sincronizarea sau datele contului.

Pe tablă, etapele de cădere a cascadelor sunt aliniate cu durata deplasării diamantelor, pentru a evita întreruperea animației de către următorul cadru. Obiectivele existente au indicatoare de progres și nume accesibile. Regulile și obiectivele nu au fost schimbate; nu s-a demonstrat solvabilitatea nivelurilor. Diamantele 4/5/6 folosesc variantele V24.

Misiunile noi, animalele de coborât, blocajele proiectate, formele noi ale tablei, pachetele de magazin și un set de niveluri manuale validate nu sunt încă implementate. Cadoul zilnic și realizările sunt cele preexistente, locale. Nu există migrare, schimbare intenționată de economie sau resetare.

Testare: build; 56 teste unitare; 46 teste Playwright, inclusiv autentificare prin API local SQLite izolat și autentificare simulată, navigație, mobil, mutare, ecrane și preferința de mișcare redusă. Nu s-a testat pe telefoane fizice și nu s-a măsurat performanța sau autonomia acestora.

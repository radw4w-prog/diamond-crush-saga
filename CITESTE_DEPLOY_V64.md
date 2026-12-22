# V64 experimental — instrucțiuni importante

Aceasta este arhiva completă a codului sursă din GitHub `main` la commitul `bd13ea30fa98c4156f4e33007d2c7df32185696c`, cu fișierele experimentale V64 adăugate. Nu include `.git`, dependențe, secrete sau baze de date. Nu suprascrie modificări mai noi: verifică mai întâi starea repository-ului și fă o copie de siguranță.

**Funcția de sincronizare NU este integrată în joc și NU este disponibilă jucătorilor.** Nu activa `PROGRESS_SNAPSHOT_EXPERIMENTAL`; dacă există în Render, elimină variabila sau seteaz-o la `false`. Coada, dialogul și copia localStorage sunt prototipuri, nu backup durabil și restaurabil.

**Atenție: deploy-ul backendului aplică automat migrarea PostgreSQL**, chiar cu flag-ul dezactivat, deoarece comanda Render rulează `prisma migrate deploy`. Migrarea a fost testată pe SQLite de test, nu și pe PostgreSQL real. Înainte de deploy, fă și verifică un backup restaurabil al bazei de date, testează migrarea pe o clonă/staging PostgreSQL și verifică istoricul migrărilor. Nu șterge date sau volume și nu executa resetări.

Pentru publicare manuală, aplică modificările într-o clonă curată a aceluiași commit; verifică diferențele înainte de commit și push. Comenzile de build și start existente ale proiectului nu au fost schimbate. Dacă `main` a avansat între timp, integrează atent, fără suprascriere globală. Nu include secrete, baze de date sau `node_modules` în commit. Apoi urmărește deploy-urile și verifică `/api/health` și încărcarea jocului, fără a șterge datele locale ale jucătorilor.

Documentație tehnică și limitări: `docs/SINCRONIZARE_V64_LAB.md`. Pachet pregătit fără push sau deploy.

Verificarea pachetului: `npm ci --include=dev`, generare Prisma pentru SQLite, build complet și 190 teste unitare trecute; generare Prisma pentru PostgreSQL și build API trecute. Generarea clientului Prisma este necesară înainte de build-ul API. Aceasta nu înlocuiește testarea migrării pe PostgreSQL real.

# V64 — actualizare experimentală, NU sincronizare livrată

Pachetul este o actualizare, nu proiectul complet. Baza exactă: commitul GitHub `6e1930cfd591baca2c767e5cd9fc834fbc80ca9c`. Aplică-l numai peste o clonă curată la acest commit; dacă baza este alta, nu suprascrie fișierele fără reconciliere. Pachetul nu conține parole, tokenuri sau baze de date.

Conține corecția validării stelelor pentru nivelurile 10–119, adaptorul de citire a progresului și transportul HTTP experimentale, împreună cu teste și documentație. Adaptoarele nu sunt conectate la joc; acestea NU oferă sincronizare, backup restaurabil sau alegerea utilizatorului.

Build complet și 200 teste unitare trecute pe o copie curată a bazei cu acest update; generarea Prisma PostgreSQL și build-ul API au trecut. Pe SQLite izolat au trecut 8 teste API focalizate, 1 PostgreSQL omis. PostgreSQL real nu a fost testat.

Păstrează `PROGRESS_SNAPSHOT_EXPERIMENTAL` absent sau `false`. Render poate rula migrări la deploy chiar cu flag-ul oprit: verifică istoricul și un backup restaurabil și testează pe staging PostgreSQL înainte de push. Nu reseta baza de date. Conectarea actuală a jocului poate înlocui progresul local; funcția de alegere nu este încă activă.

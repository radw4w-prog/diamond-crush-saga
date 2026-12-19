# V47 — Facebook Login: integrare pentru testare

## Ce este inclus
Conectare OAuth pe server, cu state legat de cookie HttpOnly/SameSite, tentativă cu expirare și un cod de schimb de unică folosință legat de browserul inițiator. App Secret nu este inclus în aplicația web sau în arhivă. Identitatea Facebook este stocată separat și nu este asociată automat cu un cont existent pe baza adresei de email. Profilul utilizat conține ID-ul și numele; permisiunea email nu este cerută de această implementare. Starea de conectare a jocului folosește mecanismul JWT existent.

În ecranul de conectare, butonul este ascuns cât timp serverul nu are configurația necesară. La utilizarea butonului, utilizatorul poate renunța; dacă acceptă, i se explică faptul că progresul de invitat nu este transferat automat. După autentificare și înaintea înlocuirii progresului, o copie a stării principale de invitat este salvată local în browser, fără token. Nu există încă interfață de restaurare a acestei copii, iar datele stocate separat (cum ar fi misiunile locale) nu sunt incluse. Nu este implementată îmbinarea conturilor sau transferul progresului. Autentificarea istorică prin email are propriul comportament existent.

## Configurare server — numai pentru testare
În Render, pe serviciul API, adăugați în Environment valorile:
- `FACEBOOK_APP_ID` = App ID-ul public din Meta.
- `FACEBOOK_APP_SECRET` = App Secret, introdus numai direct în Render; nu în Git, Vercel, capturi sau chat.
- `FACEBOOK_REDIRECT_URI` = `https://diamond-crush-saga.onrender.com/api/auth/facebook/callback`.
- `FACEBOOK_FRONTEND_ORIGIN` = `https://diamond-crush-saga.vercel.app`.

Adresa callback trebuie să corespundă exact în setările Meta. Restart/deploy API după salvare. În Meta aplicația rămâne nepublicată; testarea reală este posibilă numai cu utilizatorii autorizați conform regulilor Meta. Dacă schimbul OAuth eșuează, autentificarea nu este acordată.

## Migrare și limite
Această versiune adaugă tabelele FacebookIdentity și FacebookLoginAttempt atât în SQLite, cât și PostgreSQL; nu există instrucțiuni care șterg conturile sau progresul. Faceți backup înainte de `prisma migrate deploy`. Migrarea PostgreSQL trebuie rulată prin procesul de deploy existent; nu a fost executată pe baza reală. Tabelele de tentative expirate sunt curățate când începe o nouă autentificare.

Build complet și 3 teste API cu Meta simulat trecute; alte teste API SQLite 41 trecute și 7 omise; 3 teste browser focalizate cu răspunsuri simulate. Schema PostgreSQL validată, dar migrarea PostgreSQL și fluxul real cu Meta nu au fost testate. Nu există confirmare că Meta acceptă toate setările până la testarea reală. Nu s-a făcut push/deploy.

**Nu publicați încă aplicația Meta:** politica publică de confidențialitate și procedura funcțională de ștergere a datelor nu sunt create; cerințele de verificare și App Review afișate de Meta trebuie îndeplinite. Politica trebuie să descrie datele reale, operatorul, contactul, serviciile de publicitate și opțiunile de ștergere. Este necesară verificare juridică și tehnică înainte de lansare.

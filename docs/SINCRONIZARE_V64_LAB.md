# Salvare V64 — etapă experimentală, NU este integrare în joc

## Stare
Această etapă adaugă exclusiv o fundație server izolată pentru copii ale progresului. Este dezactivată implicit; jocul nu o apelează. Nu constituie sincronizare activă, nu mută progresul de invitat, nu afișează dialoguri de alegere și nu înlocuiește `/api/sessions`. Nu publicați această etapă ca funcție completă.

Datele de cont, monedele, `LevelProgress`, misiunile și rezultatele existente nu sunt modificate de endpointul experimental. O copie salvată prin acesta **nu devine** progresul real al contului și nu repară diferențele cu sistemul existent. Alegerile utilizatorului rămân: afișarea celor două versiuni și confirmarea explicită a celei alese, iar conflictele offline necesită o alegere, fără suprascriere automată. Aceste ecrane și proceduri nu sunt încă implementate.

## Model experimental
Migrațiile aditive SQLite și PostgreSQL adaugă `ProgressSnapshot` (copie JSON validată și revizie per utilizator) și `ProgressSnapshotOp` (jurnal idempotent durabil). Sunt separate de economia curentă. Snapshotul acceptă un set limitat de date de joc și misiuni, fără parole sau token; schema trebuie revizuită înaintea migrării datelor reale, inclusiv pentru conturile vechi care pot avea valori în afara limitelor.

Doar cu `PROGRESS_SNAPSHOT_EXPERIMENTAL=true`, apelurile autentificate `/api/progress-snapshot` sunt disponibile. Nu activați în producție.

- `GET /api/progress-snapshot`: revizia curentă și copia, sau revizia 0 și `null`.
- `PUT /api/progress-snapshot`: `{ expectedRevision, operationId, snapshot }`. O scriere este condiționată de revizia citită. O cerere cu revizie depășită primește 409 și versiunea serverului; aceasta nu este un consimțământ pentru înlocuire.
- Un retry cu aceeași operație și aceleași date primește același număr de revizie fără scriere repetată, chiar dacă au urmat alte scrieri. Reutilizarea ID-ului cu alte date este respinsă. Jurnalul este pe utilizator, nu global.
- Limitarea actuală a ratei este în memoria fiecărei instanțe. Jurnalul nu are încă politică de retenție; este nevoie de limite și mecanism sigur de curățare, fără a pierde garanțiile de retry.

La implementarea reală, serverul are nevoie de o politică coerentă pentru recompense și economie: în prezent victoria și soldul pot fi declarate de client. Snapshoturile nu verifică autenticitatea partidelor, nu previn frauda și nu trebuie utilizate ca fundament pentru bunuri reale.

## Verificări
- `npm run build`: reușit. `npm test`: 185/185 teste unitare.
- Migrarea nouă a fost aplicată doar pe SQLite izolat `diamond_api_test.db`; nu s-a atins vreo bază live. Schema și baza SQLite au fost comparate: fără diferențe.
- Suite API SQLite: 56 trecute, 8 omise. Testele noi verifică flag-ul, autentificarea, izolarea utilizatorilor, validarea, idempotenta, conflictul și faptul că datele contului existente nu sunt modificate.
- Schema PostgreSQL trece `prisma validate`, dar migrarea și testul concurent PostgreSQL sunt **netestate**. Nu s-a verificat un restart real al serverului. Testele nu dovedesc corectitudinea în toate situațiile concurente sau de rețea.

## Coada client experimentală
S-au adăugat `progress-sync-queue.ts` și `progress-sync-coordinator.ts`, neimportate de aplicația activă. Operațiile sunt stocate separat per ID de cont, fără token. Revizia și ID-ul operației sunt salvate înainte de trimitere, astfel încât un timeout sau o confirmare pierdută să poată fi retrimise idempotent. La conflict, ambele versiuni sunt păstrate în datele cozii; alegerea necesită confirmare explicită și salvează copiile local înainte de schimbare. Sunt necesare limite de stocare și o interfață de backup/restaurare înainte de utilizare.

Coordonatorul experimental folosește Web Locks pentru serializarea operațiilor între taburile de pe aceeași origine și același profil. Dacă API-ul de blocare lipsește, refuză funcționarea, nu folosește o alternativă nesigură. Toate operațiile trebuie să treacă prin coordonator; folosirea directă a cozii din mai multe taburi nu este sigură. Adaptorul real pentru rețea, timeout/retry, autentificare, stocarea persistentă, pornirea și interfața utilizatorului **nu sunt implementate**. Un lock ținut pe durata unei cereri necesită timeout și recuperare atent testate.

Teste suplimentare: 9 teste unitare ale cozii, 3 ale coordonatorului și 2 teste în memorie care leagă coada de API + SQLite. Acestea verifică respingerea altui cont, lipsa tokenului din stocare, eșecul salvării locale, răspuns pierdut, conflict, confirmare și copii. Un test Chromium folosește două taburi și Web Locks reale; încă 3 teste browser focalizate au trecut pentru cache și sticlă. Aceste teste nu sunt teste complete ale jocului sau ale sincronizării de pe telefoane.

## De făcut înainte de pachet/deploy
1. Test PostgreSQL real izolat, inclusiv migrare, rollback și concurență; plan de backup/restaurare și migrare a conturilor existente. Pornirea Render execută deja `prisma migrate deploy`, chiar dacă flag-ul este oprit: migrarea trebuie revizuită înainte de orice deploy.
2. Stabilirea sursei de adevăr pentru fiecare câmp, cu o singură cale coerentă pentru recompense, cheltuieli, progres și garderobă; reconciliere cu `/api/sessions`, fără duble recompense.
3. Dialog de alegere/confirmare și backup restaurabil pentru invitat la conectarea prin email sau Facebook. Gestionarea lipsei spațiului local și a conectării eșuate.
4. Coadă offline persistentă per cont, retry idempotent și interfață care prezintă conflictul și păstrează ambele copii până la alegere; cazuri de expirare a sesiunii, două taburi, două dispozitive și comutare între conturi.
5. Indicatoare de stare corecte, teste browser-la-API și pe dispozitive, fluxuri de upgrade/deploy/rollback și documentarea limitelor. Protecția datelor și testele de acces cross-account trebuie revizuite.

Nu s-au făcut push, deploy, resetare sau modificări ale bazei live. Nu există încă pachet V64 pentru publicare.

### Dialog și tranzacția de alegere — prototip izolat
Fixture-ul Vite al dialogului a fost reparat (lipsea preambulul React Fast Refresh). Patru teste Chromium acoperă alegerea și confirmarea, anularea/Escape, eșecul cu reîncercare și confirmarea în așteptare; fixture-ul verifică și copia celor două versiuni în localStorage. Acesta este un mediu de test, nu jocul.

`progress-choice-transaction.ts` este un experiment separat: verifică identitatea transmisă de apelant, confirmarea și forma salvărilor, salvează ambele versiuni înainte de apelul de aplicare și refuză continuarea când scrierea nu se confirmă. Conflictul sau eroarea nu șterg copia; ID-ul operației nu poate fi reutilizat pentru altă alegere. Cinci teste unitare acoperă aceste cazuri. Acest modul NU implementează restaurarea, autentificarea, lock-ul, controlul atomic al reviziei sau stocarea durabilă a copiilor: acestea rămân responsabilitățile apelantului și nu sunt conectate în joc. localStorage poate fi șters, evacuat sau inaccesibil și nu constituie backup durabil; nu îl utilizați ca protecție unică a progresului. Nu înlocuiți progresul real până când backup-ul restaurabil și întregul flux nu sunt implementate și verificate.

Ultima verificare: build complet trecut, 190 teste unitare trecute, 4 teste Chromium pentru dialogul izolat trecute. Testele API SQLite 56 trecute/8 omise reprezintă verificarea anterioară, nu au fost rerulate la această etapă. PostgreSQL real rămâne netestat. Fără deploy sau reset.

### Pregătirea legăturii cu starea reală a jocului
S-a adăugat `progress-game-snapshot.ts`, un adaptor exclusiv de citire, încă neconectat la interfață sau rețea. El extrage câmpurile de joc și misiuni fără token/nume, cu copii independente, și refuză datele incompatibile în loc să le reducă sau să le șteargă. Valorile vechi lipsă pentru haine folosesc aceleași valori implicite ca jocul. Corecție importantă: validarea stelelor pe client și pe server respingea accidental nivelurile 10–119 din cauza expresiei regulate; acum acceptă cheile canonice 1–120 și respinge 0, 01, 121 și alte forme invalide. Testul API rulează pe SQLite izolat și folosește o revizie învechită ca să confirme validarea fără a salva date.

În continuare nu este o sincronizare integrată. Autentificarea email existentă face `hydrate` automat din `/api/me`, iar Facebook face backup local incomplet și apoi hydrate; nu aplică încă alegerea cerută. Atenție: conectarea existentă poate înlocui progresul activ local. Nu recomanda conectarea drept metodă sigură de transfer până la implementarea și verificarea backup-ului restaurabil și a alegerii explicite. Nu șterge datele locale.

Verificări: build complet trecut, 195 teste unitare trecute, teste API SQLite focalizate 8 trecute/1 omis (PostgreSQL). Nu s-a făcut push/deploy sau modificare a bazei live în această etapă. Versiunea online anterioară poate conține încă problema validării nivelurilor până la publicarea ulterioară a corecției.

### Adaptor HTTP separat
S-a adăugat `progress-sync-http.ts`: transport experimental neconectat la joc, cu timeout, validare răspunsuri, identificarea autentificării expirate și a flag-ului oprit, plus tratarea conflictului. Nu face retry automat și nu modifică stocarea sau datele jocului; coada este responsabilă de același ID la retrimitere. Sunt 5 teste unitare pentru transport; verificarea cumulativă a trecut build-ul și 200 teste unitare. Nu constituie sincronizare completă și nu se activează în producție.

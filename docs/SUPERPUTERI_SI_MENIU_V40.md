# V40 — superputeri regale și meniu pauză

## Reguli și economie confirmate

- Coroana Astrală costă 100 de monede. Jucătorul alege un diamant; toate diamantele de aceeași culoare sunt eliminate, inclusiv prin gheață și lacăt. Peturile și celulele absente sunt protejate; speciale atinse se activează. Animație aurie/mov către ținte.
- Fulgerul de Ametist costă 75 de monede. Jucătorul alege o piesă; linia și coloana primesc câte o lovitură, care reduce gheața cu un nivel sau elimină lacătul. Peturile sunt protejate. Animație cu fascicul purpuriu în cruce.
- Alchimia Regală costă 100 de monede. După alegerea unui diamant, până la cinci diamante obișnuite neblocate sunt transformate în lasere sau bombe și sunt adăugate două mutări. Dacă nu există niciun diamant eligibil, nu se percepe prețul. Animație cu particule și transformare. Numărul este limitat de piesele eligibile existente.
- Costul este perceput doar la folosirea validă; puterile nu consumă o mutare. Undo revine asupra tablei și mutărilor, dar nu rambursează prețul. La nivelurile cronometrate rămân aplicabile ambele limite: timpul nu crește.
- Aceste prețuri schimbă economia jocului numai prin introducerea noilor achiziții confirmate; nu se resetează solduri, conturi sau progres. Se păstrează celelalte patru puteri, disponibile prin glisarea orizontală a barei pe ecranele înguste.

Meniul jocului este o fereastră semitransparentă cu audio, vibrații, meniu principal și înapoi la joc; cronometrul se oprește cât este deschis. Preferința de vibrații este salvată local. Modul Survival a fost păstrat la Setări în meniul principal. Fereastra de obiective revine înaintea pornirii nivelului curent, inclusiv din butonul Joacă. Stilul este inspirat de referință, dar grafica și iconurile nu sunt copii exacte ale imaginii.

Regulile replay-urilor istorice nu sunt modificate intenționat; utilizarea puterilor anulează sesiunea shadow experimentală, la fel ca celelalte boostere nesuportate. Sincronizarea shadow nu este verificare anti-cheat. Configurațiile și bazele existente nu sunt resetate intenționat.

## Testare și limite
Build a trecut, 91 teste unitare au trecut, inclusiv regresii replay și trei teste pentru puteri; 8 teste E2E focalizate au trecut pentru cost, utilizare, undo, setări, pauza temporizatorului și încadrări 320×568 / 844×390. Nu s-a rulat toată suita E2E în V40: unele teste istorice se referă la vechiul meniu lateral și la pornirea fără introducere și trebuie adaptate la noul flux. Nu au fost testate dispozitive fizice. Auditul vechi al dependențelor nu a fost remediat în această versiune.

Cache PWA v26. Arhiva de actualizare este cumulativă de la v31, commit f6d31ae. Verificați `git status` după suprapunere, nu publicați New Text Document.txt și faceți backup înainte de deploy. Nu s-a făcut push sau deploy. La publicare, anunțați schimbarea economică de mai sus. Pe dispozitivele cu service worker vechi poate fi necesară reîncărcarea/redeschiderea aplicației.

# V41 — ferestre premium și trei superputeri

- Fereastra dinaintea nivelului a fost reconstruită cu ramă aurie, cristale la colțuri, emblemă de ametist cu aripi, titlu de lume, obiective și butoane reale. Rama și emblema sunt asseturi generate inspirate de referință; nu reprezintă o copie pixel cu pixel. Conținutul, numărul nivelului, obiectivele și resursele rămân dinamice. La înălțime mică se poate derula.
- Sunt afișate doar Coroana Astrală, Fulgerul de Ametist și Alchimia Regală, cu pictograme decupate din imaginea icon-superputeri furnizată. Vechea funcție `activateBooster` din pachetul shared rămâne internă pentru compatibilitate cu acțiunile/replay-urile istorice, dar puterile Impact/Lavă/Rază/Nova nu mai pot fi alese din joc. Piesele speciale obținute din potriviri de 4/5/6 rămân în joc.
- Ecranul de rezultat este redesenat în temă, cu stelele reale, scor, recompensă efectivă, următorul nivel, rejucare, hartă și meniu. Rejucarea unui nivel deja câștigat afișează +0 monede, corespunzător economiei existente. Nu există buton de reclamă sau multiplicare fictivă. Nu se avansează automat.
- Fără modificări ale prețurilor, nivelurilor, bazei de date sau intenții de resetare a progresului. Cache PWA v27. Nu s-a făcut push sau deploy.

## Verificări
Build și 91 teste unitare au trecut; 8 teste E2E ale puterilor și 6 teste E2E focalizate pe dialoguri au trecut, inclusiv rejucare fără recompensă duplicată și ecrane 320×568, 390×844, 844×390 și 1440×900. Suita E2E completă nu a fost rulată; unele teste istorice necesită adaptare, deoarece se referă la vechiul meniu lateral, la vechile boostere și la pornirea fără introducere. Nu s-au făcut teste pe dispozitive fizice. Problemele de audit ale dependențelor rămân de analizat.

Actualizarea este cumulativă de la v31 commit f6d31ae; verificați modificările cu git status, nu includeți New Text Document.txt, și faceți backup înainte de deploy. Dacă un service worker vechi persistă, reîncărcați/redeschideți aplicația.

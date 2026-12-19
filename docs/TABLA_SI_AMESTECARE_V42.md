# V42 — tabla regală și amestecarea automată

- Decorul este un fundal generat inspirat de imaginea de referință, cu sală de ametist, chenar auriu, HUD compact, indicator de mutări deasupra tablei și cele trei puteri în partea de jos. Tabla rămâne un joc interactiv Canvas, nu o imagine statică. Diamantele și animațiile existente sunt păstrate.
- Butoanele de anulare, amestecare manuală și indiciu au fost eliminate din footer. Textul din magazin nu mai oferă amestecare manuală contra 50 monede. Amestecarea automată este gratuită și nu consumă o mutare: aceasta este modificarea economică cerută. Costurile celor trei puteri nu s-au schimbat.
- După rezolvarea unei mutări sau a unei superputeri, dacă nu mai există mutări legale, se folosește algoritmul existent, deterministic, cu același seed ca înainte în fluxul de mutări/replay. Se păstrează peturile, golurile, obstacolele și piesele speciale. Pentru puteri, tabla amestecată este acum afișată efectiv.
- Dacă algoritmul nu găsește o rearanjare validă în limita sa de încercări, nu pretinde că a reușit și nu șterge obstacole sau peturi: afișează opțiunea de reluare a nivelului fără scăderea unei vieți sau întoarcere în meniu. Această situație nu dovedește matematic că nu există nicio rearanjare posibilă.
- Regulile replay-urilor istorice și schema lor nu au fost modificate. Utilizarea puterilor continuă să anuleze sesiunea shadow experimentală, deoarece acestea nu sunt reprezentate acolo. Nu au fost resetate intenționat solduri, conturi sau progres. Cache PWA v28.

## Verificări

Build și 95 teste unitare au trecut. Au trecut 27 de teste browser focalizate: tablă la 320×568, 390×844, 844×390 și 1440×900, gesturi tactile, pet glisabil, chenar/peturi multiple, ferestre, puteri și amestecare gratuită după mutare și după superputere. Două teste au eșuat într-o rulare inițială fiindcă interacționau înainte de dispariția ferestrei de introducere; au fost sincronizate cu închiderea acesteia, repetate de 3 ori și apoi toate cele 27 au trecut împreună. Suita E2E completă nu a fost rulată; unele teste istorice se referă la controale eliminate și necesită adaptare. Nu au fost testate telefoane fizice. Problemele de audit ale dependențelor raportate anterior necesită analiză separată.

Actualizarea este cumulativă de la v31 commit f6d31ae. Verificați git status înainte de commit, nu publicați New Text Document.txt și faceți backup înainte de deploy. Nu s-a făcut push/deployment; după publicare reîncărcați aplicația pentru cache-ul nou.

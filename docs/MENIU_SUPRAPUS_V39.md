# V39 — joc direct și ferestre suprapuse

- Joacă pornește direct tabla ultimului nivel deblocat, fără fereastra de introducere, cu verificarea vieților și seed nou. Harta rămâne disponibilă într-o fereastră peste meniu și permite rejucarea nivelurilor deblocate; nivelurile selectate din hartă își păstrează introducerea.
- Harta, magazinul, realizările, cadoul, misiunile, peturile și setările se deschid în panouri peste fundal, dimensionate la ecran, cu revenire în meniul principal. Harta folosește în continuare componenta originală, cu scroll și căutare. Fundalul panoului este semitransparent; conținutul hărții are decor propriu opac pentru lizibilitate.
- Pictogramele sunt imagini generate separat inspirate de referința primită; butonul românesc Meniu principal utilizează imaginea furnizată. Peturile afișează explicații, nu o colecție care nu este încă implementată. Cadoul și misiunile își păstrează datele și recompensele existente. Setările suplimentare sunt disponibile din meniul jocului.
- Cache PWA v25. Nicio schimbare intenționată de economie sau ștergere de progres. Nu s-a realizat push/deploy.

Verificări: build și 88 teste unitare trecute; teste E2E focalizate pentru ferestre, joc direct, mapă, cadou, misiuni și joc, inclusiv dimensiuni 320×568, 390×844, 844×390, 1440×900. Un test E2E vechi privind închiderea magazinului a eșuat inițial deoarece navigarea s-a schimbat; a fost actualizat și apoi a trecut. Nu a fost rulată întreaga suită după modificări și nu s-a testat pe telefoane fizice. Problemele de audit ale dependențelor semnalate anterior nu sunt remediate în această versiune.

Arhiva de actualizare este cumulativă de la v31 f6d31ae; suprapuneți peste proiectul actual, verificați git status și nu publicați New Text Document.txt. După publicare, reîncărcați aplicația pentru actualizarea cache-ului.

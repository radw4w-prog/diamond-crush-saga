# Etapa 2: centrul de aventură

Meniul principal este accesibil din ferestrele de început și rezultat și din meniul jocului, după intrarea într-un nivel. Are legături către hartă, revenirea la joc, realizările și magazinul existente. Include acces la cadoul zilnic preexistent (50 monede) folosind aceeași acțiune și același marcaj ca înainte, fără recompensă nouă. Este păstrat local, nu sincronizat; ziua este calculată în UTC de mecanismul preexistent. Nu există plăți reale.

Misiunile zilnice/săptămânale sunt afișate ca indisponibile, nu sunt implementate. Magazinul nu oferă încă pachete noi; deschide panoul anterior. Pet-ul, schimbarea blocajelor, alte forme de tablă, niveluri noi și refacerea suplimentară a pieselor 4/5/6 rămân de făcut. Nu există migrare și nu s-au schimbat regulile economice sau structura progresului.

Validare: build, 56 teste unitare și 4 teste browser pentru hub/întoarcere, cadou o singură dată, magazin și afișarea misiunilor indisponibile. Captură a hub-ului în browser mobil 390x844 inspectată. Nu s-a rulat toată suita E2E în această etapă și nu a fost testat pe telefon fizic.

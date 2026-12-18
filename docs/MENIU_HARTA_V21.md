> Actualizare v22: harta este acum continuă și derulabilă, nu paginată. Vezi [Luminous Isles](LUMINOUS_ISLES_V22.md).

# Meniu și harta aventurii — v21

La deschiderea aplicației apare ecranul de bun venit. Se poate alege limba română sau engleză, apoi continuarea ca invitat, autentificarea sau crearea unui cont. Dacă există deja un cont în sesiunea locală, butonul de continuare încearcă să încarce progresul contului din `/api/me`; în cazul unui eșec, jucătorul poate alege explicit datele locale offline. Reîncărcarea contului actualizează monedele, nivelul și stelele, fără să reseteze viețile locale.

După intrare se afișează harta verticală, cu grupuri de 12 niveluri. Butoanele permit revenirea la grupul anterior sau la primul grup, respectiv navigarea înainte. Nivelurile până la nivelul deblocat pot fi rejucate; cele viitoare sunt dezactivate în interfață. La alegerea unui nivel apare introducerea, apoi tabla. Din joc, opțiunea Harta nivelurilor revine la aceeași hartă, iar butonul X permite întoarcerea la partida deschisă. Pagina este limitată la 1.000.000, limita existentă a API-ului.

Avatarul este unul dintre șase simboluri predefinite, ales de utilizator; este afișat pe nivelul curent și salvat local în `diamond-crush-avatar-v1`. Nu este o fotografie încărcată și nu este sincronizat între dispozitive sau conturi. Ilustrația hărții este generată cu AI, nu o resursă preluată din imaginile de referință.

## Progres și limitări

- Progresul guest rămâne local. Autentificarea încarcă datele contului și înlocuiește progresul local; **transferul guest → cont nu este implementat**. Ecranul de conectare avertizează explicit. Dacă încărcarea contului eșuează, loginul din ecranul de bun venit nu înlocuiește progresul guest.
- Dacă un utilizator deja conectat alege invitat, i se cere confirmarea deconectării; ca în implementarea anterioară, aceasta resetează starea locală a jocului. Progresul deja salvat pe server nu este șters, dar acțiunile locale nesincronizate pot fi pierdute.
- Nivelurile anterioare și stelele sunt determinate de datele locale sau de răspunsul serverului. Blocarea din interfață nu securizează scorurile: rezultatele vechi rămân declarate de client, iar replay/economia server sunt experimentale. Nu există migrare DB nouă.
- Interfețele au fost testate în browser cu dimensiuni mobile emulate, nu pe telefoane fizice. Harta este paginată, nu o lume infinită desenată manual. Imaginile și avatarul sunt puncte de plecare pentru iterații viitoare.

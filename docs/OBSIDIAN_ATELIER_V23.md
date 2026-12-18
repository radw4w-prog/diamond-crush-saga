# Obsidian Atelier — redesenare v23

Interfața de joc nu mai folosește panoul turcoaz: fundal nou, compoziție întunecată indigo/ametist, tablă direct pe scenă, HUD compact, superputeri circulare cu simboluri distincte și un meniu tip foaie afișat peste partea de jos a jocului. Poate fi închis prin X sau prin atingerea zonei întunecate. Ecranele de bun venit și hartă folosesc aceeași paletă; harta își păstrează traseul existent, cu imagine recolorată pentru a păstra alinierea nivelurilor.

Cele șase imagini originale ale bijuteriilor și fundalul camerei au fost generate cu AI și sunt incluse local. Bijuteriile sunt imagini 2D pre-randate, nu modele 3D interactive. Au forme diferite și folosesc animațiile de swap, cădere, reflexii și efectele speciale existente. Nu există animație continuă a bijuteriilor în repaus. Dacă o imagine nu poate fi încărcată, piesa folosește rendererul procedural de rezervă.

Obstacolele afișate înainte ca funii sunt redesenate ca sigilii metalice cu lacăt și contor. Aceasta este o schimbare vizuală: piesele rămân blocate, iar regulile și câmpul intern `ice` nu au fost modificate. Funcționarea și costurile superputerilor rămân neschimbate.

Pe telefoane tactile care suportă Fullscreen API, aplicația încearcă să solicite ecran complet direct din gestul utilizatorului la intrarea ca guest, continuarea unui cont sau alegerea unui nivel. Browserul poate refuza sau nu suportă această funcție; interfața rămâne încadrată în ecranul disponibil. Pe iPhone/iPad, Safari poate limita Fullscreen API; instalarea pe ecranul principal folosește modul standalone acolo unde este suportat. Nu se poate garanta ascunderea barelor browserului pe toate dispozitivele.

Testele automate verifică viewporturi mobile și peisaj emulat, glisare tactilă, refuzul cererii fullscreen, meniul suprapus, fallback-ul imaginii și piesele blocate. Nu au fost măsurate FPS, consumul de baterie, sunetul sau fullscreen-ul pe dispozitive fizice. Nu a fost modificată baza de date, economia, salvarea, autentificarea sau implementarea experimentală de replay. Transferul guest la cont și validarea serverului rămân incomplete.

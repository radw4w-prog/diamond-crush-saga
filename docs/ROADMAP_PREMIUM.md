# Diamond Crush — ce mai lipsește pentru un joc premium

Această versiune este un prototip avansat, nu un produs final. Folosește ilustrații originale de bijuterii, statice în repaus, randate pe tabla Canvas 2D; dacă fișierele nu se încarcă, folosește desenul Canvas de rezervă. Nu necesită WebGL. Nu este încă o scenă 3D completă cu simulare fizică sau materiale finale de studio.

## Direcții de dezvoltare

1. **Direcție artistică unitară:** modele și materiale 3D create de artist, iluminare și reflexii calibrate, forme mai variate, seturi de decoruri originale, iconuri, UI și animații de personaje. Actualul decor este o singură ilustrație, cu variații de culoare; aspectul nu este încă finisat la nivel comercial.
2. **Motor de animație:** timeline dedicat cu priorități și sincronizare pentru swap, squash/stretch, spargere, gravitație, combo, efecte 4/5/6, camere, vibrații și sunet; măsurători FPS și profilare pe Android real. Efectele curente sunt straturi Canvas și interpolare, nu un motor VFX complet.
3. **Niveluri și puzzle design:** forme neregulate de tablă, blocatoare pe celule, drop, cuști, tutoriale, obiective cu adevărat distincte, editor și validare de solvabilitate; reglaj statistic și niveluri speciale realizate manual. Generatorul este determinist, dar nu demonstrează că fiecare nivel este solvabil. API limitează numărul nivelului la 1.000.000; nu există o mecanică nouă pentru fiecare nivel.
4. **Progresie și economie:** inventar, vieți și recompense calculate și stocate server-side, sincronizare completă, protecție împotriva manipulării ceasului și a monedelor, misiuni/achievements, magazin fără plăți reale și echilibrare.
5. **Conturi și corectitudine:** transfer guest sigur, reconciliere offline, reexecutarea mutărilor pe server, tokenuri protejate, clasamente validate și prevenirea abuzurilor. În prezent scorul este declarat de client, iar costurile boosterelor sunt locale.
6. **Admin și operațiuni:** panou complet CRUD, preview niveluri, feature flags aplicate efectiv, analytics și audit, exporturi, backup, migrații PostgreSQL și observabilitate.
7. **Conținut audio:** compoziții originale, mixer muzică/SFX, sunete unice pentru fiecare acțiune, ducking și testare pe difuzoare mobile; acum sunt tonuri sintetizate simple.
8. **Calitate și lansare:** teste pentru mii de seed-uri și performanță, accesibilitate completă și navigare, audit securitate, testare pe telefoane reale, PWA/update robust, packaging Capacitor și publicare. Nu sunt garantate 60 FPS pe toate dispozitivele.

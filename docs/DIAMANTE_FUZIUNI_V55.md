# V55 — diamante Super, Mega și Astral

## Ce este nou
Atlasul pentru cele șase culori și cele trei niveluri a fost decupat din imaginea de referință furnizată. Super (4 pe un rând/o coloană) lovește rândul sau coloana; Mega (5 în linie sau grup de 5 în L/T) lovește zona 3×3 și trimite două fulgere; Astral (6+ în linie sau grup complex de 6+) lovește culoarea proprie și eliberează lacătele de pe țintele acelei culori. O lovitură obișnuită scade cel mult un strat de gheață; o cușcă este deschisă separat. Obstacolele împiedică eliminarea pietrei în aceeași lovitură, cu excepția deblocării specifice Astral.

La schimbul dintre două speciale, se afișează numele și o previzualizare luminoasă a zonei/țintelor principale, apoi:

| Combinație | Efect |
| --- | --- |
| Super + Super — Cruce Astrală | rândul și coloana prin destinația schimbului |
| Super + Mega — Triplă Rază | trei rânduri, trei coloane și un fulger |
| Mega + Mega — Supernova | pătrat 5×5 și trei fulgere |
| Super + Astral — Furtună de Raze | pietrele obișnuite de culoarea Super devin Super și se activează |
| Mega + Astral — Reacție în Lanț | pietrele obișnuite de culoarea Mega devin Mega și se activează |
| Astral + Astral — Eclipsa Supremă | toate celulele eligibile, cu maximum o lovitură per obstacol în acea etapă |

Efectele atinse pot declanșa alte speciale; căderea și cascadele se rezolvă după prima etapă, deci o cascadă ulterioară poate lovi din nou un obstacol. O piesă specială este activată cel mult o dată pe etapă; există și limita de 50 de cascade. Direcția Super-urilor transformate este alternată determinist după coordonate. Culoarea pentru o fuziune cu un singur Astral este culoarea celeilalte piese. Centrul este destinația schimbului. Sunt excluse celulele vide și animalele din țintirea noilor efecte; jocul activ nu are animale.

Fulgerele preferă obstacolele când mai există un obiectiv de obstacole, apoi culorile obiectivelor de colectare neîndeplinite, apoi alte celule eligibile. În fiecare categorie alegerea este deterministă: distanță Manhattan față de sursă, apoi rând și coloană. Dacă există mai puține ținte eligibile decât fulgere, sunt folosite doar cele disponibile. Pentru rezolvările fără stare de obiective (de exemplu unele efecte automate de final), obstacolele au prioritate implicită. Previzualizarea arată zona de bază și țintele principale, nu calculează toate cascadele ulterioare.

Puterile Coroană 100, Fulger 75, Alchimie 100 și efectele lor proprii rămân; Alchimia oferă în continuare două mutări. Când o putere declanșează o piesă specială, acea piesă folosește regulile nivelului curent. Reclamele rămân simulate. Nu s-au adăugat animale.

## Compatibilitate
Lumea 1 folosește regulile 11, lumea 2 regulile 12. Versiunile 9/10 și cele mai vechi nu sunt rescrise; un replay înghețat le folosește în continuare. Frontendul și API-ul trebuie actualizate împreună. Efectele sunt deterministe și în motoarele de replay; replay-urile mai vechi își păstrează rezultatele, dar imaginile utilizate de interfața curentă pot fi noi. Cache-ul aplicației este `diamond-shell-v41`.

## Verificări și limite
Build, teste unitare și API pe SQLite izolată; testele motorului acoperă toate cele șase planuri, creații în linie/L, obstacole, ținte, determinism și un replay real terminat cu Eclipsa Supremă. Testul browser dedicat creează speciale cu Alchimia, verifică previzualizarea cu nume și execută o combinație; nu testează în browser toate cele șase animații. Testele browser de regresie acoperă și gravitația/lumea 2. Nu s-au testat toate E2E, dispozitive fizice, PostgreSQL sau conturi reale. Simulările aleatoare per nivel sunt un smoke test, nu o garanție a echilibrului sau solvabilității.

## Instalare
Arhiva **actualizare** este cumulativă; copiați-o peste proiectul existent. ZIP-ul nu poate șterge fișiere dintr-o versiune veche: dacă mai există animalele, urmați `docs/FARA_ANIMALE_V51.md` și rulați scriptul de eliminare indicat acolo înainte de `git add -A`. Arhiva **complet** conține proiectul întreg fără dependențe instalate sau secrete.

```cmd
npm ci
npm test
npm run build
git status
git add -A
git status
git commit -m "Add special gem fusions"
git push origin main
```

Nu includeți secrete sau `New Text Document.txt`. Publicați API-ul și frontendul împreună și așteptați ambele deploy-uri înainte de teste. Nu s-a făcut reset, push sau deploy automat. Faceți backup înaintea oricărei operațiuni asupra datelor.

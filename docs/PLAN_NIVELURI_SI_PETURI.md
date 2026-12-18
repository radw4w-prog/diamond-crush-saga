# Plan: cele șase etape și noua mecanică pet

Acesta este un plan de lucru, nu o descriere a unor funcții deja livrate.

1. Echilibrare și verificări automate: diagnostic cu mai multe politici de joc, cazuri reproduse prin seed, verificarea obiectivelor, apoi ajustări cu teste de regresie. Un simulator nu dovedește solvabilitatea și nu înlocuiește testele cu jucători.
2. Optimizare mobilă: teste viewport, gesturi, ținte tactile, animații și performanță pe dispozitive fizice.
3. Progres: proiectare transfer invitat–cont cu previzualizare și confirmare, fără pierderea progresului, plus sincronizarea misiunilor; migrare, teste de concurență și backup.
4. Niveluri: măști de celule pentru forme variate, traiectorii explicite pentru gravitație și ieșiri accesibile. Obiectiv de 1–4 peturi; unele pot fi prezente inițial, altele apar de sus pe parcurs. Distribuția timp/mutări să fie variată și reproductibilă. Toate animăluțele cerute trebuie salvate pentru victorie.
5. Peturi expresive: mișcări distincte pentru salvare, victorie și eșec, cu variantă redusă pentru accesibilitate și performanță.
6. Reclame cu recompensă și clasament: doar opționale, fără plăți reale. Necesită integrare reală, verificare recompense pe server, protecții, politici de confidențialitate și testarea serviciilor externe; nu se vor afișa ca funcționale până nu sunt integrate și testate.

## Regula de deplasare cerută

Petul cade prin gravitație după eliminarea diamantelor de sub el. Jucătorul poate și glisa un pet în locul unui diamant vecin doar dacă diamantul mutat astfel formează o combinație validă de cel puțin trei. O mutare invalidă se anulează fără consum; petul nu este considerat diamant și nu intră în potrivire. Nu se pot schimba două peturi între ele sau piese blocate. Comportamentul trebuie sincronizat între motor, interfață, indicii, replay și server.

## Siguranță și compatibilitate

Noile reguli și forma tablei necesită versionare explicită: replay-urile vechi trebuie să păstreze comportamentul inițial. Trebuie modelate reproducibil apariția peturilor, starea lor, gravitația, ieșirile, amestecarea, undo, bonusurile și cascada. Trebuie testate peturi multiple, apariții târzii, coloane fără ieșire, lipsa mutărilor și victoria numai după îndeplinirea tuturor obiectivelor. Nu se resetează intenționat conturi sau progres; modificările economice vor fi comunicate înainte de publicare.

## Diagnostic inițial

Rulați `npx tsx scripts/compare-level-policies.ts 100`. Rezultatele sunt salvate în `docs/diagnostic-niveluri-v32.txt`. Sunt 100 de seed-uri pe nivel, pentru o politică aleatoare și una lacomă, simplificată; cronometrul și reacția unui om nu sunt simulate. Cazurile cu pet ies semnificativ mai greu decât multe alte niveluri; rezultatul justifică investigarea, nu stabilește singur cât de dificile sunt pentru jucători.

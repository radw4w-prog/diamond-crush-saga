# V59 — corecții animații

În timpul căderii pe pași, piesele folosesc progres uniform, fără întârzierea și oprirea/squash-ul repetat la fiecare celulă; durata desenării este sincronizată cu durata pasului de 140 ms și nu se mai limitează artificial la 30 FPS pe ecrane rapide. Mișcarea în L în jurul obstacolelor rămâne pe traseul din regulile V58. Sunetele repetate la fiecare pas de gravitație au fost eliminate.

Când o combinație sparge sticla, deasupra celulei se afișează fisuri și cioburi translucide. Efectul se bazează pe diferența dintre tabla de dinainte și cea de după impact; loviturile care nu sparg sticla nu declanșează efectul. Cu preferința de mișcare redusă, animația este redusă. Regulile și progresul nu au fost modificate.

Build și 156 teste unitare trecute; 2 teste browser focalizate trecute pentru sticlă și gravitație, cu API offline și fallback local. Testele nu garantează fluiditatea pe fiecare telefon/browser; performanța trebuie verificată pe dispozitive reale. Limitele funcționale și de echilibrare V58 din `STICLA_DIFICULTATE_V58.md` se păstrează.

Extrageți pachetul de actualizare peste proiect, rulați `npm ci`, `npm test`, `npm run build`, verificați `git status` și publicați schimbările doar după testare. ZIP-ul nu șterge fișiere vechi; pentru proiecte anterioare V51 urmați `docs/FARA_ANIMALE_V51.md`. Service worker actualizat la `diamond-shell-v45`. Nu s-au efectuat push, deploy sau resetare.

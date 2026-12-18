# Crystal Isles — etapă vizuală v20

Această etapă este un prim pas vizual, nu un pachet grafic de studio sau implementarea completă a celor patru direcții premium.

- Fundal original generat cu AI, în nuanțe de noapte, cu zona tablei păstrată întunecată; resursa este locală și inclusă în cache-ul PWA. Cadrul tablei, suprafețele, meniul și harta au accente de șampanie și albastru închis.
- Interpolare separată pentru schimbări și căderi; o ușoară deformare la aterizare este pur vizuală. Nu afectează motorul și se oprește la repaus. Piesele nu au animație continuă.
- Semnale diferite la crearea pieselor speciale: linii pentru laser, raze pentru bombă/explozie și raze rotative pentru nova. Sunetele sunt sintetizate local, fără biblioteci audio noi sau fișiere externe; setarea existentă de sunet este respectată.
- Suportul `prefers-reduced-motion` este păstrat. Testele automate verifică și funcționarea într-un viewport cu mișcare redusă și pe dimensiuni mobile emulate. Acest lucru nu înlocuiește profilarea pe telefoane fizice.

Nu au fost modificate regulile, economia, salvările, autentificarea sau baza de date. Nu este garantat 60 FPS pe dispozitive reale. Diamantele sunt ilustrații faceted 2D cu aspect de sticlă, nu modele 3D cu fizică. Nu există încă muzică de fundal originală, interfață pentru vibrații, sistem VFX complet, ilustrații de lumi multiple, personaje sau nivel de finisare comercială. Sunt necesare iterații de artă, animații, sunet, accesibilitate și testare pe mobil.

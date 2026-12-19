# V52 — Lumea 1: Grădina Cristalelor

Prima dintre cele 5 lumi este disponibilă în interfață: hartă tematică cu nivelurile 1–30, poziția jucătorului și căutare. Trei segmente folosesc aceeași ilustrație tematică. Nivelurile neatinse sunt blocate în funcție de progresul existent. După nivelul 30, următoarea lume nu este încă disponibilă; butonul următor este dezactivat. Această limită este deocamdată de interfață, nu o regulă de securitate server-side.

Nivelurile 1–30 au ținte crescătoare, 32 până la 27 de mutări, fără cronometru și fără animăluțe. Încep cu scor; colecția de culori apare de la nivelul 5, obstacolele de la nivelul 9, iar un obiectiv de obstacole de la nivelul 16. Este o primă calibrare, nu o garanție că fiecare nivel este subiectiv mai greu decât precedentul.

Noile reguli au versiunea 7, iar configurațiile înghețate vechi rămân interpretate după regulile lor. Pentru a asigura aceeași versiune pe client și API, configurațiile administrative ale nivelurilor 1–30 sunt ignorate temporar la citire, fără a fi șterse din baza de date. Pentru aceste niveluri clientul folosește configurația locală V52 dacă API-ul răspunde cu un format mai vechi. Nu s-a făcut resetarea conturilor, a progresului sau a bazei de date. Progresul peste 30 rămâne în date, dar interfața oferă doar lumea 1 în această etapă. Se va defini separat deblocarea strictă a lumii 2 după ce există celelalte lumi și s-a decis resetarea efectivă.

## Verificări
- Build reușit; 120 teste unitare; API SQLite izolată: 45 trecute, 7 omise.
- Teste browser focalizate: 8 scenarii distincte trecute, inclusiv obținerea victoriei la nivelul 1 într-un scenariu controlat și deblocarea nivelului 2, mapă la două dimensiuni, animația și lipsa animăluțelor. Suita integrală nu a fost rulată.
- Generare tablă și mutări valide pentru fiecare nivel și 30 de seed-uri; simulare separată de 30 de încercări pe fiecare nivel cu mutări aleatoare: 26–30 victorii din 30, fără erori. Nu dovedește solvabilitate pentru toate seed-urile, dificultate umană sau monotonicitate; trebuie testeri pe dispozitive reale. Script: `npx tsx scripts/check-world-one.ts 30`.
- Migrarea PostgreSQL reală, fluxurile reale Facebook, PWA instalat și dispozitivele fizice nu au fost testate. Nu a fost făcut deploy.

## Actualizare și deploy
Copiați conținutul arhivei cumulative peste repository. Dacă veniți de la V50 sau mai vechi, rulați scriptul de eliminare a fișierelor animalelor, deoarece extragerea nu șterge automat fișierele vechi:

```bash
bash scripts/elimina-animale-v51.sh
npm ci
npm test
npm run build
git status
git add -A
git status
git commit -m "Add Crystal Garden beginner world"
git push origin main
```

Verificați să nu adăugați secrete sau `New Text Document.txt`. Vercel și Render trebuie ambele să facă deploy pentru noua versiune; push-ul face acest lucru numai dacă sunt configurate corespunzător. Nu se resetează baza de date prin aceste comenzi.

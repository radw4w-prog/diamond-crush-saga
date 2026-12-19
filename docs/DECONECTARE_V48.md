# V48 — deconectare explicită

Butonul Deconectare apare în meniul principal când există o sesiune și în ecranul de întâmpinare; fluxul vechi de trecere la invitat și panoul de cont folosesc aceeași confirmare. Anularea păstrează sesiunea. Înainte de deconectare, aplicația salvează pe acest dispozitiv o copie a stării locale principale fără token; dacă salvarea eșuează, deconectarea este oprită. După confirmare se resetează starea locală activă pentru un nou invitat. Copia nu conține datele stocate separat, cum sunt misiunile, și nu există încă funcție de restaurare în interfață. Nu se garantează că progresul nesincronizat a fost salvat pe server.

Deconectarea elimină tokenul din starea activă a jocului pe acest browser. Nu deconectează utilizatorul din Facebook, nu revocă sesiunile de pe alte dispozitive și nu invalidează anticipat JWT-ul pe server; tokenurile emise rămân valabile până la expirarea lor. Nu se șterg conturi sau date pe server.

Verificare: build și cinci teste browser focalizate trecute, cu profil și Facebook simulate; testate confirmarea, anularea, backup fără token și ascunderea butonului când utilizatorul nu este conectat. Fluxul real Meta și dispozitivele fizice nu au fost testate. Cache PWA v34. Niciun push/deploy nu a fost făcut.

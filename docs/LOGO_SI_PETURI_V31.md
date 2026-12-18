# V31 — logo și portrete oferite de utilizator

Logo-ul trimis de utilizator este folosit în pagina de intrare și pe panoul principal, cu alternativă textuală dacă fișierul lipsește. Din imaginea cu pet-uri au fost decupate zece portrete: pisică, cățel, dragon, iepuraș, bufniță, ursuleț, panda roșu, unicorn, pinguin și vulpiță.

În fereastra de început a unui nivel cu obiectiv de salvare, butonul „Schimbă” permite alegerea portretului. Selecția este strict cosmetică și se salvează local, pe browser/dispozitiv (`diamond-royal-pet-v1`); nu este sincronizată cu contul și este comună utilizatorilor aceluiași browser. Toate cele zece variante sunt disponibile fără plată. Nu s-a schimbat numărul de pet-uri ori nivelurile cu pet: rămân 4 și 7 în configurația predefinită. Nu s-au schimbat mecanica, seed-ul, economia, scorurile, salvările sau structura bazei de date.

Portretele sunt imagini statice decupate, nu personaje 3D sau animații individuale; deplasarea și salvarea folosesc animația existentă a tablei. Dacă încărcarea imaginilor eșuează, se folosește pet-ul vectorial anterior. Service worker `diamond-shell-v17` preîncarcă logo-ul și pet-urile; dacă instalarea cache-ului eșuează, versiunea veche a workerului poate rămâne activă. La actualizare poate fi necesară reîncărcarea aplicației.

Verificări: build, 68 teste unitare, 56 teste Playwright trecute, inclusiv selectare/persistență, fallbacks, salvarea pet-ului și încadrarea pe mobil. În browser s-a verificat că trei resurse reprezentative au fost puse în cache de worker; nu s-a testat întregul joc offline sau pe telefon fizic. Capturile ecranelor de intrare, meniu, alegere și tablă au fost inspectate la 390×844, iar selectorul și butonul de joc la 320×568.

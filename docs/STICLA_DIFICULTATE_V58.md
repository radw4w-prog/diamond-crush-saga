# V58 — sticlă și dificultate progresivă

## Noutăți
Nivelurile 1–120 folosesc configurații și versiuni de reguli noi 15–18. Dificultatea și țintele cresc în general cu nivelul; sticla începe la nivelul 5. Acestea sunt valori inițiale, necalibrate prin joc uman. A cincea lume nu este implementată.

Sticla este fixată pe celulă, nu pe diamant; este eliminată când celula participă la o combinație obișnuită. O lovitură de putere sau fuziune, singură, nu elimină sticla. Cascada folosește mai întâi căderea în jos, apoi mișcări laterale pentru a ocoli blocajele. Obstacolele generate pentru regulile noi nu ocupă rândul de sus și nu sunt alăturate orizontal. Pozițiile complet izolate pot rămâne goale; traseele pentru toate configurațiile posibile și toate combinațiile de puteri nu sunt demonstrate. Versiunile istorice de reguli se păstrează pentru replay-uri; nu s-au modificat intenționat costurile puterilor sau datele conturilor.

## Verificări și limite
- Build final reușit; 156 teste unitare trecute. API cu SQLite de test: 47 trecute, 7 omise. Nu s-a testat PostgreSQL real.
- Cinci teste browser focalizate trecute: sticlă, gravitație, fuziuni și pornirea lumilor 3/4. Browserul a folosit configurație locală când API-ul nu rula; API-ul a fost verificat separat. Nu s-a rulat întreaga suită E2E și nu s-au verificat toate animațiile sau dispozitive fizice.
- 10 simulări automate pe nivel, fără excepții: lumea 1: 267/300 victorii, lumea 2: 218/300, lumile 3–4: 265/600. O politică automată nu dovedește rezolvabilitatea sau echilibrul; nivelurile târzii necesită în special playtesting și ajustare.
- Testele acoperă generarea a 120 niveluri cu trei seeduri, sticlă la schimb și amestec, match vs. lovitură de putere, obstacole și replay determinist. Nu demonstrează funcționarea tuturor fuziunilor/puterilor cu sticlă și a tuturor replay-urilor istorice.
- Override-urile de nivel existente pe server nu sunt șterse. Clientul acceptă configurații de server doar când versiunea lor de reguli corespunde; revizuiți personalizările înainte de lansare. Verificați compatibilitatea sesiunilor în curs și testați client și server actualizate împreună.

## Instalare
Faceți backup și testați întâi într-un mediu de test. Extrageți arhiva de actualizare peste proiectul existent. ZIP-ul nu șterge fișiere vechi: pentru proiecte anterioare V51 consultați `docs/FARA_ANIMALE_V51.md` și rulați scriptul indicat acolo. Nu includeți secrete la commit.

```sh
npm ci
npm test
npm run build
git status
```

După verificare, comiteți și publicați frontendul și API-ul împreună conform instrucțiunilor de hosting existente. Dacă serviciile sunt legate la ramura principală, un push poate declanșa deploy automat. Service worker: `diamond-shell-v44`. Nu am făcut push, deploy sau resetare.

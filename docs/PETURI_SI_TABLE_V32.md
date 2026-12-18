# V32 — peturi și table variate

- Pet obligatoriu la nivelurile 4, 7 și 9, 12, 15, 18 etc. La nivelurile cu pet, acesta trebuie adus la ieșirea din partea de jos.
- Fiecare încercare generează un seed nou pentru a varia tabla, inclusiv la nivelul 1. Seed-ul rămâne stabil în timpul încercării; replay-ul shadow folosește seed-ul trimis de server. Două table generate independent pot, teoretic, să coincidă.
- Regulile noi folosesc versiunea 4 pentru nivelurile suplimentare; regulile vechi rămân disponibile pentru replay. Configurațiile vechi cunoscute ale API sunt adaptate la citire până la nivelul 50; override-urile personalizate sunt păstrate când pot fi distinse de valorile istorice.
- Nu se schimbă intenționat economia sau progresul și nu se șterg conturi. Se recomandă backup înainte de publicare; startul API aplică migrațiile configurate.

## Verificări și limite

Build trecut; 75 teste unitare trecute; teste API SQLite: 39 trecute și 7 omise. Generarea a fost verificată pe 1.200 de combinații pentru mutări disponibile, lipsa potrivirilor inițiale și lipsa gheții pe pet. O mutare disponibilă nu garantează că nivelul poate fi câștigat; simulările cu mutări aleatoare au câștigat rar nivelurile cu pet.

În rularea E2E anterioară au trecut 57 din 58; singurul eșec a vizat încadrarea selectorului pet pe ecran mic. După corecție testul a trecut de trei ori. O reluare completă ulterioară a fost întreruptă la limita de timp; au trecut 48 dintre primele 49, inclusiv selectorul corectat și testele noi, dar primul test a eșuat în condițiile rulării simultane a altor teste. O a doua rulare simultană, de asemenea întreruptă, a avut un timeout. Nu considerăm suita E2E complet validată după corecție. Dispozitivele fizice nu au fost testate.

## Publicare

Arhiva de actualizare se suprapune peste proiectul Git deja actualizat la v31 (commit f6d31ae). Arhiva completă conține sursele întregului proiect, fără dependențe instalate, baze de date, secrete sau directorul Git. Nu publicați `New Text Document.txt`. După copiere verificați `git status`, apoi adăugați fișierele necesare, faceți commit și push fără force. Frontendul și API-ul trebuie redeployate împreună. Păstrați variabilele de mediu și configurația platformelor existente.

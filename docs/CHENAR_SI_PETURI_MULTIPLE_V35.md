# V35 — chenar adaptat și mai multe animăluțe

## Funcții

- Chenarul este calculat pe conturul celulelor existente, astfel încât urmărește treptele tablei decupate. Tabla pătrată păstrează chenarul anterior. Testat în browser emulat portret și landscape; nu pe dispozitive fizice.
- Nivelurile cu pet din 4, 7 și 9 păstrează un singur animăluț. Începând cu nivelul 12, obiectivul variază: 12 = 2, 15 = 3, 18 = 4, 21 = 2 și așa mai departe, din trei în trei. Pe nivelurile cu trei sau patru există două la început; la cele cu două este unul la început. Cele rămase apar câte unul din partea superioară a tablei după salvări. Dacă în locurile superioare nu există o celulă disponibilă, este folosită prima celulă eligibilă mai jos. Toate trebuie salvate pentru victorie; se poate în continuare glisa un pet numai pentru a forma o combinație de cel puțin trei diamante.
- Momentan toate peturile din același nivel folosesc portretul selectat de jucător; nu sunt personaje diferite simultan. Este o singură formă decupată, nu o colecție de forme.
- Regulile v6 păstrează numărul peturilor rămase de introdus în starea tablei; undo și replay îl restaurează. Replay-urile v5 și anterioare rămân pe configurațiile lor vechi. API-ul recunoaște exact valorile standard v34 și anterioare până la nivelul 50, fără a rescrie rânduri; setările personalizate diferite sunt păstrate. Un override identic cu un default istoric nu poate fi deosebit de acesta. Nu se resetează intenționat soldurile sau progresul.

## Verificări și limitări

Build trecut; 86 teste unitare; API SQLite 41 trecute și 7 omise; E2E 65/65 trecute, inclusiv salvare parțială/undo și contur în viewporturi portret și landscape. Testele verifică conservarea numărului de peturi în 60 de combinații de nivel și seed prin salvare, cascade și shuffle. Nu s-au testat telefoane fizice și nu există dovadă a solvabilității pentru toate tablele.

Diagnostic cu 100 de seeduri pentru nivelul 12 cu două peturi: 2 victorii cu politică aleatoare și 30 cu politică lacomă simplă. Aceste politici nu reprezintă jucători reali și nu simulează cronometru; rezultatele indică necesitatea echilibrării suplimentare, nu garantează dificultatea percepută. Vezi `diagnostic-niveluri-v35.txt`.

## Publicare

Arhiva de actualizare este cumulativă față de v31 commit `f6d31ae`, incluzând v32–v34. Se suprapune peste proiect, se verifică modificările cu git status, se face commit/push fără force și se redeployează frontendul și API-ul. Faceți backup înainte de publicare: startul API aplică migrațiile configurate. Nu publicați `New Text Document.txt`. Service worker cache v21; poate fi necesară reîncărcarea aplicației după deployment.

# Publicarea pe GitHub — Windows

Acest document descrie publicarea manuală. Arhiva nu creează automat un repository și nu se conectează la contul tău.

## Înainte de încărcare

- Instalează Git for Windows și autentifică-te pe GitHub prin browser sau Git Credential Manager. Nu introduce parole sau tokenuri în fișiere sau în chat.
- Verifică fișierele înainte de commit. `.gitignore` exclude `node_modules`, fișierele `.env`, bazele de date și logurile, dar **nu înlocuiește verificarea manuală**. `.env.example` este un șablon și este inclus intenționat; nu pune secrete în el.
- Aplicația este un prototip; scorurile nu sunt validate server-side și contul demo are o parolă publică de test. Nu publica o instalare accesibilă publicului fără consolidare de securitate.

## GitHub Desktop — cea mai simplă metodă

1. Deschide GitHub Desktop și autentifică-te.
2. Alege **File → Add local repository** și selectează folderul proiectului. Dacă spune că nu este un repository, alege **Create a repository** pentru acel folder; verifică numele și că folderul indicat este cel corect.
3. În lista Changes verifică să nu apară `.env`, `*.db`, `node_modules` sau credențiale. Dacă apar, **nu face commit** până când nu sunt eliminate și ignorate.
4. Scrie `Initial version` și apasă **Commit to main**.
5. Apasă **Publish repository**, alege un nume și dacă să fie privat, apoi confirmă.

## Alternativă: Command Prompt și Git

1. Creează pe https://github.com/new un repository **gol** (fără README, `.gitignore` sau licență inițială) și copiază URL-ul HTTPS afișat de GitHub.
2. În Command Prompt, în folderul unde ai dezarhivat proiectul:

```cmd
cd /d E:\test\diamond-crush-saga
git init -b main
git add .
git status --short
```

3. Verifică atent lista. Dacă vezi fișiere `.env`, baze de date, tokenuri sau alte date personale, nu continua până nu le scoți din index și nu verifici regulile de ignorare. Nu face commit cu secrete.
4. Înlocuiește URL-ul de mai jos cu URL-ul repository-ului tău real:

```cmd
git commit -m "Initial version"
git remote add origin https://github.com/CONTUL_TAU/diamond-crush-saga.git
git push -u origin main
```

Dacă Git cere numele și emailul autorului, configurează-le cu `git config --global user.name "Numele tău"` și `git config --global user.email "adresa-ta"`, apoi repetă commit-ul. GitHub poate cere autentificarea prin browser. Nu trimite tokenuri în chat. URL-ul de mai sus este un exemplu, nu un repository creat de aplicație.

Workflow-ul `.github/workflows/ci.yml` rulează automat build-ul și testele după push. Acesta nu publică jocul pe internet; pentru un site live ai nevoie separat de hosting pentru frontend și backend și de o configurație sigură.

Dacă un secret a fost deja comis, ignorarea ulterioară nu îl elimină din istoricul Git: revocă/rotește secretul și tratează istoricul în mod corespunzător.

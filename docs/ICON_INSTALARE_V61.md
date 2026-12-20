# V61 — icon și instalare aplicație web

Imaginea încărcată de utilizator este folosită pentru iconul din tab, iconul PWA Android/desktop, iconul Apple și iconul Android maskable. Rama este decupată și încadrată pe fundal mov închis; nu este o imagine regenerată. `manifest.webmanifest` folosește display standalone, start URL `/` și id `/`.

Pe browserele care emit `beforeinstallprompt`, este afișată o invitație neintruzivă; dialogul sistemului se deschide doar la apăsarea butonului. După `appinstalled`, invitația este ascunsă în pagina curentă. În modul standalone/fullscreen sau în modul standalone iOS nu este afișată. O închidere manuală a invitației o ascunde pentru sesiunea tabului. Pe Safari iOS se arată instrucțiuni manuale Partajare → Adaugă pe ecranul principal.

## Limitări importante
- Aceasta este o aplicație web instalabilă (PWA), nu un APK Android generat sau semnat. În repository nu există un proiect Android nativ. Pictogramele pot fi folosite ulterior la construirea unui APK, dar APK-ul nu a fost modificat sau creat.
- Un site deschis în browser nu poate detecta în mod universal și sigur dacă aceeași aplicație este deja instalată în alt browser/profil, pe iOS sau ca APK separat. În modul aplicației instalate promptul este ascuns; în browser depinde de semnalele oferite de sistem. Pe iOS, instrucțiunea poate reapărea în browser chiar dacă există o pictogramă pe ecranul principal. Nu pretindeți detectare universală.
- Nu toate browserele emit `beforeinstallprompt`; unde nu este disponibil și browserul nu este Safari iOS, invitația nu apare. Instalarea depinde și de HTTPS, manifest, service worker și regulile browserului. O închidere a promptului nativ poate cere reîncărcarea paginii înaintea unei noi încercări.
- Sistemele de operare pot păstra o pictogramă veche în cache după actualizare; uneori e necesară repornirea sau reinstalarea aplicației web. Înainte de ștergerea datelor site-ului sau reinstalare, asigurați-vă că progresul este salvat: progresul invitat poate fi doar local. Actualizarea aceasta nu adaugă sincronizarea progresului.

## Teste
Build și 158 teste unitare trecute; 4 teste browser focalizate simulează promptul, modul instalat și Safari iOS, plus verificarea manifestului și imaginilor. 2 teste de regresie pentru sticlă și gravitație trecute. În Chromium headless, buildul de producție a înregistrat service workerul și nu a raportat erori de instalabilitate. Fluxul real de instalare pe un telefon Android/iPhone, detectarea unei aplicații native și actualizarea pictogramei pe dispozitive existente nu au fost testate. Testele browser au folosit API offline/fallback local.

## Instalare/deploy
Copiați pachetul cumulativ peste proiect, rulați `npm ci`, `npm test`, `npm run build`, verificați `git status`, apoi commit și push. Service worker `diamond-shell-v47`. Pentru proiectele mai vechi, vedeți și `docs/FARA_ANIMALE_V51.md`. Nu s-au făcut push, deploy sau resetare. Backup înainte de orice operație care șterge date locale.

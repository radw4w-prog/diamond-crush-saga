# 💎 Diamond Crush Saga

Prototip jucabil match-3, cu interfață în română și engleză, React + TypeScript + Canvas, ilustrații de bijuterii statice și backend Express/Prisma. **Nu este implementarea completă a specificației M1–M8 și nu este pregătit pentru producție.** Lista diferențelor este în [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

![Ecran desktop](docs/media/desktop.png)
![Ecran mobil](docs/media/mobile.png)

**Etapă vizuală v20:** [Crystal Isles premium](docs/VIZUAL_PREMIUM_V20.md).

**Redesenare v23:** [Obsidian Atelier](docs/OBSIDIAN_ATELIER_V23.md).

**Noua direcție vizuală v22:** [Luminous Isles](docs/LUMINOUS_ISLES_V22.md).

**Meniu, autentificare și hartă v21:** [MENIU_HARTA_V21](docs/MENIU_HARTA_V21.md). Progresul guest nu este încă transferat la cont.

## Ce funcționează

- Joc guest pe dispozitiv: tablă 7–9, swap, potrivire, cascade, scor, stele, nivele generate din seed, indicii, undo, shuffle contra monede, sigilii de funie și piese speciale: 4 în linie = laser orizontal/vertical, 5 = bombă 3×3, 6+ = nova de culoare, L/T = explozie în cruce. Două piese speciale schimbate între ele declanșează ambele efecte.
- Obiective variate: scor, colectarea unei culori, dezlegarea funiilor și cascade; nivelurile hard combină obiectivele. Ecran introductiv pentru fiecare nivel nou și indicator de progres.
- Ecran de încărcare, tablă cu șase ilustrații de pietre cu forme distincte, statice până la mutare (cu fallback desenat dacă imaginile nu se încarcă), tranziții între niveluri, explozii, raze și efecte speciale la crearea și activarea puterilor. Efecte sonore Howler. Mișcarea și compoziția tablei sunt 2D.
- Patru super puteri țintite: Impact/ciocan (40 monede, o piesă), Lavă (85, zona 3×3), Rază (70, un rând), Nova (100, culoarea aleasă). Alege butonul, apoi piatra. Nu consumă o mutare; Undo nu rambursează monedele. Costurile sunt locale în această versiune, nu sincronizate cu serverul. Hartă, magazin demonstrativ, setări, interfață adaptabilă, touch, taste săgeată și Enter, fullscreen.
- Interfață Midnight VIP pe ecranul disponibil, meniu suprapus, glisare tactilă pe direcție sau selectare prin două atingeri, suport portret/peisaj și randare și efecte adaptate pentru ecrane mici. Performanța trebuie verificată și pe telefoane reale.
- Piesele legate nu pot fi schimbate și rămân fixe până când sigiliul este desfăcut; au fost adăugate harta cu potecă și meniul suprapus. Reclamele cu recompensă nu sunt activate; consultați [ghidul de integrare](docs/RECLAME_CU_RECOMPENSA.md).
- Patru realizări locale cu recompense unice, plus ghid de joc integrat.
- Survival local: 15 mutări inițiale; o mutare care elimină cel puțin 6 pietre oferă una înapoi. Recordul rămâne local. Viețile locale se regenerează la 30 de minute; recompensa zilnică oferă 50 de monede (zi UTC). Aceste mecanisme nu sunt sincronizate cu serverul.
- Cont email/parolă, salvare sesiuni și progres de bază în SQLite, clasament global după XP, API admin minimal și niveluri configurabile prin API.
- Manifest și service worker, Docker Compose, schemă/migrare Prisma, seed pentru 50 niveluri, 1 admin și 1 demo, teste unitare și smoke test.

**Securitate:** recompensa server se acordă o singură dată pe nivel, dar victoriile și scorurile sunt în continuare declarate de client și pot fi falsificate. Clasamentul nu este verificat. Detalii și limite: [securitatea sesiunilor](docs/SECURITATE_SESIUNI.md).

**Replay extins:** endpointuri experimentale izolate, fără recompense și blocate în producție: [REPLAY_ACTIUNI_LAB](docs/REPLAY_ACTIUNI_LAB.md).

**Decontare replay în laborator:** [TRANZACTII_REPLAY_LAB](docs/TRANZACTII_REPLAY_LAB.md), fără impact asupra monedelor jocului.

**Economie:** portofelul și inventarul de laborator sunt izolate și blocate în producție; jocul încă nu folosește o economie sincronizată. Consultați [ECONOMIE_LAB](docs/ECONOMIE_LAB.md).

## Pornire locală (Node 20+, npm)

```bash
npm install
cp .env.example apps/api/.env
# În apps/api/.env schimbă JWT_SECRET; opțional setează ADMIN_PASSWORD.
cd apps/api
npx prisma generate
npx prisma migrate deploy
npm run seed
cd ../..
npm run dev
```

Deschide http://localhost:5173. API: http://localhost:3001/api/health; Swagger demonstrativ: http://localhost:3001/api/docs. La prima rulare seed-ul afișează parola generată pentru `admin@diamond.local` **o singură dată**; salveaz-o. Alternativ setează `ADMIN_PASSWORD` înainte de seed. Contul demonstrativ local: `demo@diamond.local` / `Demo12345!` — nu îl folosi într-o instalare publică. La seed-ul ulterior parola admin nu se resetează.

Opțional, pnpm poate fi instalat separat și folosit pentru `pnpm install` și `pnpm dev`; fluxul verificat aici este cu npm. După modificarea schemei folosește Prisma Migrate, nu modifica manual baza.

## Docker Compose

```bash
cp .env.example .env
# Editează .env și setează JWT_SECRET la o valoare lungă, aleatoare.
docker compose up --build
```

Accesează http://localhost:8080. Migrarea și seed-ul rulează la pornirea API; parola generată apare în logurile API la prima pornire. Baza este păstrată în volumul `diamond_data`. Docker nu a fost disponibil în mediul de dezvoltare, deci această cale nu a fost testată aici. Folosește `.env` privat; nu îl publica.

## Teste

```bash
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Testele automate acoperă generatorul, mecanica pieselor speciale și câteva fluxuri UI smoke, nu întregul joc. Pentru testare izolată E2E, pornește mai întâi API-ul dacă dorești să verifici autentificarea; testul inclus verifică guest.

## PWA și actualizare

Pe Android, deschide aplicația prin HTTPS în Chrome, apoi meniul browserului → „Instalează aplicația” / „Adaugă la ecranul principal”, dacă browserul consideră aplicația instalabilă. `localhost` este acceptat pentru dezvoltare. Service worker-ul folosește cache stale-while-revalidate pentru resurse same-origin, fără răspunsuri API. Un banner apare dacă există un worker în așteptare sau versiunea API diferă de client; apasă „Reîncarcă”. Instalarea și actualizarea pe un dispozitiv Android real nu au fost verificate. Nu există suport offline complet pentru build-uri noi.

## Capacitor (experimental)

Configurarea de bază se află în `apps/web/capacitor.config.ts`. Trebuie instalate versiuni compatibile `@capacitor/core`, `@capacitor/cli` și `@capacitor/android`, apoi rulate din `apps/web`: `npm run build`, `npx cap add android`, `npx cap sync android`, `npx cap open android`. Android Studio și SDK-ul Android sunt necesare. Un APK nu este inclus și API-ul remote/CORS trebuie configurat explicit pentru aplicația nativă.

## Securitate și limitări

Proiectul folosește JWT, bcrypt, helmet, CORS, rate limiting pentru auth și Zod, însă scorurile sunt declarate de client, nu verificate pe server. Tokenul este stocat local, nu într-un cookie HttpOnly. Dependențele au avertizări `npm audit`; rulează un audit și actualizează-le înainte de deploy. Funcțiile lipsă și limitările sunt listate în [arhitectură](docs/ARCHITECTURE.md). Nu există plăți reale.

## Actualizare față de arhiva anterioară

Dezarhivează într-un folder nou, apoi repetă pașii de instalare. Pe Windows CMD, din rădăcina proiectului: `copy .env.example apps\api\.env`, urmat de comenzile Prisma de mai sus. Nu copia din greșeală un fișier `.env` sau o bază de date peste unul pe care dorești să-l păstrezi; pentru migrarea datelor consultă secțiunea de mai jos. Progresul guest este stocat în browser, pe origine; fă o copie de siguranță înainte de a șterge datele site-ului. Dacă browserul arată versiunea veche, reîncarcă, apoi acceptă bannerul de actualizare PWA.

## Păstrarea datelor la actualizare

Oprește serverele și fă o copie de siguranță a vechiului `apps/api/.env` și `apps/api/prisma/dev.db`. În folderul noii versiuni, după `npm install`, poți copia aceste două fișiere în aceleași locații, apoi rulează `npx prisma generate`, `npx prisma migrate deploy` și `npm run seed` din `apps/api`. Păstrează secretele private. Dacă ai modificat `DATABASE_URL`, baza poate fi în altă locație: consultă fișierul `.env` înainte să copiezi. Nu șterge fișierele vechi până nu verifici conturile. Progresul guest rămâne în localStorage-ul browserului pentru aceeași origine; nu este în baza SQLite.

Nivelurile sunt generate procedural: seed-ul, obiectivele, obstacolele, scorul, mutările și tema lumii variază. Nu există încă o mecanică complet nouă creată manual pentru fiecare nivel.

## Către versiunea premium

[Componentele rămase și limitările actuale](docs/ROADMAP_PREMIUM.md) descriu munca necesară pentru un joc finisat, inclusiv nivelurile, animația, economia, securitatea și testarea pe mobil.

## Tema Crystal Isles

Această versiune folosește un decor original luminos și șase ilustrații de pietre. Nu necesită Three.js sau WebGL. Pentru explicații despre obiective și puteri, folosește butonul „?” din bara de sus. Butonul cu controler activează modul de joc, care ascunde panourile neesențiale. Dacă instalezi peste o versiune anterioară, rulează `npm install` din rădăcina proiectului și repornește serverele.

## GitHub

[Pași pentru publicarea manuală pe GitHub](docs/GITHUB.md). Fișierele `.env`, bazele de date și dependențele sunt excluse din Git; verifică lista înainte de primul commit.

### Sigilii de funie

Funiile încrucișate marchează un cristal protejat; numărul indică loviturile rămase. O potrivire sau un efect special lovește sigiliul, iar un combo îl poate lovi din nou. Cristalul și funia se deplasează împreună. Contorul obiectivului crește când sigiliul este complet desfăcut. Reprezentarea înlocuiește vizual gheața anterioară; nu este încă un obstacol fix sau o cușcă separată.

## Publicare de test pe Vercel și Render

Urmează [ghidul complet de deploy](docs/DEPLOY_RENDER_VERCEL.md). Producția de test folosește o schemă Prisma PostgreSQL separată și o bază găzduită; SQLite rămâne opțiunea de dezvoltare locală. Deploy-ul nu a fost executat automat din acest proiect, iar aplicația nu este pregătită pentru utilizare publică fără audit de securitate.

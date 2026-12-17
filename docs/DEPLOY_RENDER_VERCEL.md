# Vercel + Render: publicare de test

**Atenție:** implementarea de conturi și clasament este un prototip, nu este securizată pentru utilizare publică largă: scorurile sunt trimise de client, tokenul este în localStorage, economia și viețile nu se sincronizează complet. Evită date reale/sensibile și testează într-un mediu restrâns. Nu există plăți reale. Nu publica secrete în Git sau în chat.

## 0. Actualizează GitHub

Această versiune conține modificări necesare pentru PostgreSQL și URL-ul API. Copiază fișierele noi în proiect, păstrează separat `.env` și baza locală, rulează `npm install`, apoi:

```cmd
git add .
git status --short
git commit -m "Pregatire Render PostgreSQL si Vercel"
git push
```

Verifică să nu fie incluse `.env`, fișiere `.db` sau chei. Nu modifica manual `package-lock.json` și nu urca parole.

## 1. PostgreSQL pe Render

1. În Render, **New → Postgres**. Alege un nume și o regiune apropiată de utilizatori. Verifică planul și termenii de facturare înainte de confirmare.
2. Din pagina bazei, copiază **Internal Database URL**, care va fi folosit numai în Render pentru serviciul din aceeași regiune. Nu o pune în GitHub, Vercel sau chat. Baza online începe goală: conturile și datele SQLite locale NU sunt migrate automat.
3. Planul Postgres Free Render expiră după 30 de zile; verifică pagina Render pentru limitele și prețurile curente. Folosește altă bază PostgreSQL găzduită sau un plan persistent dacă datele trebuie păstrate. Fă backup.

## 2. Web Service API pe Render

1. **New → Web Service** și conectează același repo GitHub; alege ramura `main`.
2. Runtime **Node**, **Root Directory gol** (rădăcina repo-ului), Node 20 sau mai nou. API-ul folosește și `packages/shared` din monorepo.
3. Build Command:

```sh
npm ci --include=dev && npx prisma generate --schema=apps/api/prisma-postgres/schema.prisma && npm run build -w @diamond/api
```

4. Start Command (migrările se rulează la pornire, deoarece planul gratuit nu oferă pre-deploy):

```sh
npx prisma migrate deploy --schema=apps/api/prisma-postgres/schema.prisma && npm run seed -w @diamond/api && npm run start -w @diamond/api
```

5. Environment Variables în Render:

| Cheie | Valoare |
| --- | --- |
| `DATABASE_URL` | Internal Database URL copiată din Render Postgres, secretă |
| `NODE_ENV` | `production` |
| `JWT_SECRET` | șir aleator secret de minimum 32 caractere; păstrează-l stabil între deploy-uri |
| `ADMIN_PASSWORD` | parolă secretă de minimum 12 caractere pentru prima inițializare |
| `CORS_ORIGIN` | URL-ul exact al frontendului Vercel, de ex. `https://numele-tau.vercel.app` — fără slash final |
| `TRUST_PROXY_HOPS` | `1` pentru un singur reverse proxy de încredere; verificați configurația proxy înainte de producție |

Nu seta `PORT`: Render îl furnizează. Poți genera un secret local cu `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Nu copia secretul în chat. Administratorul inițial este `admin@diamond.local`; parola din `ADMIN_PASSWORD` este folosită numai la crearea contului, nu este afișată și nu este resetată la fiecare deploy. Contul demo cu parola fixă este creat doar în dezvoltare, nu și în producție.

6. Apasă **Deploy Web Service**. Verifică logurile fără a partaja secretele. După deploy, deschide `https://ADRESA-API.onrender.com/api/health`; trebuie să afișeze `{"ok":true}`. Aceasta verifică procesul HTTP, nu și baza. Verifică și `.../api/version` care interoghează baza, plus autentificarea.

## 3. Vercel

1. Importă același repo, Root Directory `apps/web`, preset Vite; lasă disponibil codul din afara root-ului pentru `packages/shared`.
2. În **Settings → Environment Variables**, adaugă `VITE_API_BASE_URL` cu URL-ul serviciului Render, de exemplu `https://ADRESA-API.onrender.com`, fără `/api` și fără slash final. Este o variabilă publică, inclusă în codul browserului — nu adăuga parole aici.
3. Redeploy, fiindcă variabilele `VITE_` sunt citite la build.
4. În Render, setează `CORS_ORIGIN` la URL-ul exact al site-ului Vercel și redeploy/restart. Pentru mai multe origini de încredere, separă-le cu virgulă. Domeniile temporare Preview nu sunt permise automat; adaugă-le explicit dacă ai nevoie.
5. Testează `/api/health`, `/api/version`, înregistrarea unui cont de test, logarea, finalizarea unui nivel și logarea de pe alt dispozitiv. Dacă prima cerere durează, serviciul Render Free poate porni din starea de repaus. În aplicație, în cazul în care nivelul nu răspunde în 8 secunde, se folosește generatorul local; salvarea pe server poate eșua și va afișa notificare.

## Important despre progres

Progresul guest este în browser, iar datele locale `localhost` nu sunt migrate automat. La logare, datele de bază ale contului de pe server înlocuiesc progresul local; realizările, viețile, monedele cheltuite pe boostere și Survival nu sunt sincronizate complet. O sesiune care nu se salvează pe server este semnalată, dar nu este pusă într-o coadă de retry.

Fiecare dintre cele două scheme Prisma (`prisma/` SQLite și `prisma-postgres/` PostgreSQL) are propriile migrații. Pentru local rulează `npx prisma generate` și `npx prisma migrate deploy` din `apps/api` folosind schema SQLite; pentru Render folosește explicit schema PostgreSQL de mai sus. Schimbările viitoare de model necesită migrații pentru ambele baze. Nu suprascrie și nu migra datele existente fără backup.

# Replay extins: laborator izolat v18

Acest pas extinde **experimental** sesiunile persistente cu motorul existent de simulare a acțiunilor. Nu înlocuiește salvarea veche și nu este o soluție anti-cheat sau de economie. Nu este conectat la clientul de joc. Cele patru direcții (validare completă, economie reală, migrare guest și consolidare conturi/backup) rămân în lucru.

## Testare izolată

Doar într-un mediu neproductiv cu bază de test dedicată: `PERSISTENT_REPLAY_ENABLED=true` și `EXTENDED_REPLAY_LAB_ENABLED=true`. Cele două endpointuri noi sunt blocate când `NODE_ENV=production`, indiferent de flag. Necesită utilizator autentificat, un nivel deblocat și fără cronometru. Nu activați flagurile pentru a securiza jocul public.

- `POST /api/replay-runs/start-actions` cu `{ "level": 1 }` creează o încercare experimentală v2 cu configurație și seed de tablă emise de server, termen de expirare și `rewardsEnabled: false`.
- `POST /api/replay-runs/{id}/finish-actions` primește `actions`, maximum 100 de obiecte strict validate: `{"type":"swap","from":{"r":0,"c":0},"to":{"r":0,"c":1}}`, `{"type":"booster","booster":"hammer","target":{"r":0,"c":0}}` (boostere `hammer`, `lava`, `laser`, `nova`), `{"type":"shuffle","seed":123}` sau `{"type":"undo"}`. Serverul reexecută secvența și acceptă finalizarea numai când motorul o consideră terminată. Un răspuns acceptat include `simulatedCoinsSpent`; aceasta este doar o valoare calculată, **nu o plată**.
- Sesiunile sunt proprii utilizatorului; finalizarea este condiționată atomic de status, expirare și cont activ. V1 și v2 resping reciproc endpointul de finalizare nepotrivit. GET/cancel existente funcționează și pentru v2. Nu există retry idempotent al finalizării: o a doua cerere primește 409.

## Limite esențiale

Clientul furnizează seed-ul de shuffle, iar serverul nu verifică fonduri, inventar, autenticitatea acțiunilor sau durata; acțiunile în sine nu sunt stocate. Replay verifică doar consistența unei secvențe în simulator. Nu garantează că un om a jucat sau că jucătorul avea dreptul să folosească boostere. Motorul nu este arhivat pe versiuni: înainte de a schimba implementarea, păstrați codul versiunii vechi sau respingeți sesiunile incompatibile. Vechile victorii și clasamente rămân neverificate, iar `/api/sessions` acceptă în continuare rezultate declarate de client.

Pentru pasul următor: protocol server-authoritative pentru shuffle și disponibilitatea acțiunilor, inventar și debit atomic, stocare/reluare și idempotency, economie și acordare de recompense în tranzacție, teste de concurență și eșec, reconcilierea progresului guest, întărirea conturilor și proceduri de backup/restaurare. Nu se copiază soldurile de laborator în soldurile reale.

Nu există migrare nouă de bază în v18. Deploy-ul nu atinge soldurile prin acest experiment; totuși backup-urile și verificarea lor rămân necesare înainte de modificări operaționale.

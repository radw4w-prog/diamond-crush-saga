# Replay + economie: test izolat v19

v19 verifică o tranzacție între rezultatul unui replay extins și portofelul/inventarul de **laborator**, nu economia reală. Nu este integrat în joc și nu acordă XP, monede, progres sau recompense. Codul este blocat în producție și are nevoie de `PERSISTENT_REPLAY_ENABLED=true`, `EXTENDED_REPLAY_LAB_ENABLED=true` și `ECONOMY_LAB_ENABLED=true`, exclusiv într-un mediu de test separat. Nu activați flaguri pe serverul public.

Pentru un utilizator autentificat, creați `LabWallet` prin `/api/economy-lab/initialize`, achiziționați boostere în laborator prin `/api/economy-lab/purchase`, apoi porniți sesiunea cu `/api/replay-runs/start-actions`. Trimiteți o secvență terminală de acțiuni la `POST /api/replay-runs/{id}/settle-economy-lab`; formatul este același din `REPLAY_ACTIUNI_LAB.md`. Endpointul validează și reexecută acțiunile cu motorul v2.

Într-o singură tranzacție, dacă sunt disponibile, se consumă din inventarul lab câte un obiect per booster folosit, se taxează 50 de monede lab per shuffle, se marchează partida ca terminată și se adaugă înregistrări în istoricul lab. Un undo nu restituie resursele. Dacă portofelul, fondurile ori inventarul nu sunt suficiente sau sesiunea nu mai este deschisă, toată tranzacția este anulată, inclusiv închiderea partidei. Testele PostgreSQL includ cereri simultane pentru aceeași partidă și competiția între două partide pentru un singur booster. O cerere repetată după finalizare răspunde 409, nu este retry idempotent.

`LabTransaction` are o înregistrare `replay:settlement` cu debitul de shuffle și numărul de shuffle-uri în `quantityAfter`, plus câte una `consume:<item>` pentru fiecare tip consumat, cu cantitatea rămasă. Schema actuală NU stochează cantitatea consumată în mod explicit, secvența, sau un ledger contabil complet; aceste date nu sunt o bază pentru audit sau reconciliere a producției.

## Limitări obligatorii

- Acțiunile sunt trimise doar la final, deci nu există rezervare sau debit la folosire; o partidă abandonată nu consumă resurse. Clientul poate alege seed-ul de shuffle. Nu se dovedește că un om a jucat. Durata nu este verificată. Nu utilizați rezultatul pentru recompense reale.
- Vechiul endpoint `finish-actions` rămâne un simulator separat, fără taxare. Statusul FINISHED singur nu dovedește că o partidă a fost decontată; nicio cale reală de recompensă nu trebuie să se bazeze pe el.
- Laboratorul poate fi inițializat printr-un instantaneu al `User.coins` deja neverificat. Soldurile lab și soldurile din joc nu se sincronizează. Nu modificați, nu transferați și nu reconciliați manual solduri pe baza acestui test.
- `User.coins`, progresul, viețile, XP, guest și conturile reale rămân neschimbate. Nu există resetare de solduri și nici migrare nouă în v19.
- Lipsesc un protocol server-authoritative pe acțiune, stocarea acțiunilor, gestionarea offline, drepturi/rezervări și antifraudă, integrarea în client, recompense atomice, migrarea guest, întărirea autentificării și procedurile operaționale verificate.

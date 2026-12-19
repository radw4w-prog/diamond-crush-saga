# V49 — English implicit, română opțional

- Engleza este limba implicită pentru o instalare sau stare locală fără preferință salvată. Ordinea selectorului este EN, RO; alegerea se păstrează la reîncărcare.
- Preferințele de limbă deja salvate, inclusiv româna, nu sunt suprascrise; utilizatorul poate selecta EN. Conturile, monedele și progresul nu sunt resetate.
- Ecranul de încărcare, simularea publicității, mesajele Facebook și eticheta tablei folosesc limba selectată, iar atributul HTML lang o reflectă. Traducerea întregii aplicații și textele incluse în imagini nu au fost auditate exhaustiv.
- Build și 115 teste unitare trecute; două teste browser focalizate verifică limba implicită, prima parte a jocului, selectorul, persistența și progresul. Suita E2E completă nu a fost rulată; unele teste mai vechi presupun româna ca limbă implicită. Cache PWA v35. Nu s-a făcut push/deploy.

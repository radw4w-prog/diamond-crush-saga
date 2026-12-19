# V45 — animații și recompense simulate

## Implementat
- Mișcare vizuală de cădere cu accelerație și o revenire discretă la aterizare; nu schimbă regulile, generarea sau replay-ul. Se respectă opțiunea sistemului pentru reducerea mișcării.
- Sunete sintetizate local pentru cădere, aterizare și primirea unei recompense, pe lângă sunetele existente. Respectă setarea de sunet; nu au fost testate auditiv pe dispozitive fizice.
- La prima victorie cu recompensă pozitivă apare o simulare opțională: după finalizare se adaugă încă o dată recompensa de bază. Un singur bonus pentru ecranul rezultatului; anularea nu plătește. Rejucarea fără recompensă de bază nu oferă dublare.
- După o înfrângere, dacă jucătorul a rămas fără vieți, o simulare opțională oferă o viață și se poate reîncerca. Regenerarea existentă este păstrată.
- Fereastra marchează explicit modul TEST: nu este livrată nicio reclamă, nu există venituri și recompensa este locală pe dispozitiv. Nu există validare de la furnizor.

## Limite importante pentru economia reală
Economia completă sincronizată și securizată NU este implementată. Aplicația are deja două surse parțial independente: starea locală și contul de pe server. Bonusul de test, viețile și cheltuielile locale nu sunt validate sau contabilizate ca tranzacții server-side și pot fi pierdute la hidratarea contului; nu trebuie folosite pentru o lansare cu reclame reale. O reluare/închidere în timpul simulării nu promite recuperarea bonusului. Nu am resetat conturile sau progresul.

Pentru lansare sunt necesare alegerea unei rețele compatibile cu web/PWA sau integrarea Android nativă, consimțământul și politicile de confidențialitate, callback verificabil server-to-server, identificatori unici de recompensă, tranzacții atomice/idempotente, jurnal contabil, limitări și sincronizare coerentă pentru recompense, cheltuieli și vieți. Nu activați premiile pe baza unui simplu timer de browser în producție.

## Valori curente (nu constituie un echilibru validat)
250 monede inițial, 50 pentru prima victorie normală și 100 pentru un nivel dificil; Coroana 100, Fulgerul 75 și Alchimia 100. Cadou zilnic local 50, maxim cinci vieți cu regenerare la 30 de minute. Bonusul de test la reclamă dublează doar recompensa de bază primită efectiv. Verificarea echilibrului necesită simulări și date reale de joc.

## Teste
Build complet, 115 teste unitare; șase teste browser focalizate pentru recompensa la victorie, anulare, viață după eșec, variantele speciale și fallback. Simulările au fost testate la 320×568; nu au fost testate reclame reale, sincronizarea bonusului la server, întreaga suită E2E sau dispozitive fizice. Cache PWA v31. Nu s-a făcut push/deploy.

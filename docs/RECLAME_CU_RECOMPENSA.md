# Reclame cu recompensă — integrare viitoare

Versiunea actuală NU încarcă reclame și NU acordă recompense pentru reclame. Butonul din magazin este dezactivat intenționat. Nu există un provider, cont de reclame sau unitate de publicitate configurată; alegerea lor depinde de platformă (site web sau aplicație Android/iOS) și de eligibilitate.

Pentru implementarea reală trebuie alese un furnizor și SDK-ul său aprobat pentru platforma respectivă, configurate unitățile de test și, unde sunt necesare, consimțământul și opțiunile de confidențialitate. Experiența trebuie să respecte politicile furnizorului și cerințele pentru vârsta utilizatorilor. Folosiți inițial reclame de test, nu afișări/clickuri de producție.

Recompensa (de exemplu un ciocan) trebuie să fie acordată numai după dovada validată a finalizării. Este necesar un inventar pe server și, dacă furnizorul permite, verificarea server-to-server a evenimentului, identificatori unici și idempotentă împotriva dublării, rate limiting și protecție la reluare; niciodată nu aveți încredere exclusiv în callback-ul JavaScript. Evenimentele incomplete, eșecul încărcării sau închiderea reclamei nu dau recompense. Stocarea locală actuală și economia existentă nu sunt suficiente pentru o integrare securizată. Pentru un furnizor fără verificare server-side, stabiliți explicit limitele de securitate înainte de lansare.

Nu există achiziții reale: superputerile actuale se folosesc cu monede locale. Reclamele nu sunt ocolite, simulate sau pornite automat.

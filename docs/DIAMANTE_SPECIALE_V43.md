# V43 — Diamante speciale regale

- Referința furnizată a fost decupată într-un atlas: șase culori și trei modele pentru combinații de 4, 5 și 6+ diamante. Piesele obișnuite rămân neschimbate.
- Regulile nu au fost schimbate: 4 creează laser orizontal/vertical, 5 bombă, 6+ nova; intersectările creează burst. Marcajele aurii diferențiază orientarea și tipul.
- Efectele de creare și activare folosesc culoarea piesei, raze și elemente orbitale. Dacă atlasul nu poate fi încărcat, rămân disponibile modelele generate procedural. Cache PWA actualizat.
- Atlasul este decupat din imaginea de referință de rezoluție limitată; medalioanele includ fundalul original și nu sunt resurse vectoriale sau imagini refăcute la rezoluție înaltă.
- Verificări: build, 115 teste unitare și 4 teste browser focalizate, inclusiv crearea reală a laserului și a bombei, încărcarea celor 18 variante și fallback. Nova și efectele de activare nu au fost verificate integral într-un scenariu E2E; dispozitivele fizice și suita E2E completă nu au fost testate.
- Nu s-au resetat intenționat conturi sau progres. Faceți backup înainte de deploy și migrații; această arhivă nu reprezintă un deploy efectuat.

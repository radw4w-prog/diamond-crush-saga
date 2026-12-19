# V51 — eliminarea animăluțelor din jocul activ

- Nivelurile active nu mai creează animăluțe sau obiective de salvare. Răspunsurile vechi ale API-ului și configurațiile personalizate cu reguli pentru animale sunt adaptate pentru jocul activ. Nivelurile și configurațiile vechi nu sunt șterse fizic din baza de date.
- Butonul din meniu, alegerea animalului, imaginile, modelele, componenta 3D și dependențele Three.js au fost eliminate; avatarurile hărții sunt simboluri non-animale. La accesarea aplicației, opțiunea locală de animal și avatarul vechi animal sunt eliminate de pe dispozitivul respectiv când este disponibil localStorage. Copiile vechi ale aplicației, cache-urile de pe alte dispozitive și backupurile nu pot fi șterse de aici.
- Codul regulilor istorice și testele pentru replay-uri vechi rămân pentru compatibilitate. Animăluțele nu trebuie să apară în jocul activ. Conturile și progresul nu au fost resetate; se va pregăti o procedură separată pentru baza de date de test/producție înainte de resetare.
- Nu au fost implementate încă lumile, nivelurile mai ușoare sau noua curbă de dificultate.

## Instalare și deploy din arhiva de actualizare
1. Copiați conținutul arhivei de actualizare în rădăcina repository-ului, suprascriind fișierele existente.
2. Rulați următoarele în Git Bash/terminal din rădăcina repository-ului. Scriptul elimină doar fișierele și dosarele enumerate în el; puteți citi scriptul înainte de a-l rula. Este necesar deoarece suprascrierea unei arhive nu șterge automat fișierele vechi.

```bash
bash scripts/elimina-animale-v51.sh
npm ci
npm test
npm run build
git status
git add -A
git status
git commit -m "Remove pets from active game"
git push origin main
```

Înainte de commit verificați lista de fișiere; nu adăugați secrete sau `New Text Document.txt`. Vercel și Render vor face deploy automat numai dacă sunt configurate pentru deploy pe push în `main`. API-ul și frontendul trebuie ambele actualizate. Aceste comenzi nu resetează baza de date.

## Verificări
Build reușit; 117 teste unitare; API SQLite izolată 44 trecute/7 omise; patru teste browser focalizate trecute, inclusiv răspuns API vechi cu animale, meniu fără Pets și avataruri. Testele unitare acoperă 150 de niveluri și 3 seed-uri fiecare, fără piese/obiective cu animale. Nu reprezintă testarea tuturor posibilităților, a PostgreSQL în producție sau a întregii suite E2E. Codul nu a fost publicat de asistent.

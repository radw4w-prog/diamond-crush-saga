# V56 — hartă continuă și nivelul următor

## Modificări
- Fiecare dintre primele două lumi are o panoramă verticală proprie, afișată o singură dată pe lume, fără reluarea aceleiași imagini la fiecare 10 niveluri. Cele 30 de niveluri ale fiecărei lumi sunt așezate pe traseul ilustrat; nu au fost adăugate niveluri noi.
- Păstrate căutarea, butonul de centrare, încuietorile, stelele, schimbarea lumii și personajul cristal. Fundalul lateral pe desktop este o versiune estompată, nu o nouă secțiune de traseu.
- După câștig apare **Joacă nivelul următor**, care deschide introducerea nivelului imediat următor dacă acesta este deblocat. Opțiunile de hartă și rejucare rămân. Finalul nivelului 30 oferă și tranziția în lumea 2, dar numai dacă toate cele 30 de niveluri sunt finalizate; nivelul 60 nu trimite la o lume neimplementată. Pornirea verifică și viețile disponibile.
- Nu au fost schimbate regulile de joc, recompensele sau progresul. Cache-ul este `diamond-shell-v42`.

## Teste
Build reușit, 145 teste unitare, 13 teste browser focalizate (hărți, ecran mic/orientare peisaj, victoria la nivelul 1 și deschiderea directă a nivelului 2, deblocarea lumii 2 și tranziția la nivelul 30). Nu au fost testate toate browserele, toate nivelurile sau dispozitive fizice. Imaginile sunt elemente grafice generate pentru joc și pot fi rafinate ulterior.

## Instalare
Copiați conținutul arhivei de actualizare cumulative peste repository. Dacă veniți de dinainte de V51 și există încă fișiere de animale, urmați `docs/FARA_ANIMALE_V51.md`; un ZIP nu poate șterge fișiere vechi. Apoi, din rădăcina repository-ului, în CMD:

```cmd
npm ci
npm test
npm run build
git status
git add -A
git status
git commit -m "Harta continua si nivelul urmator"
git push origin main
```

Examinați lista înainte de commit și nu adăugați secrete sau fișiere personale. Dacă V55 nu este încă publicat, actualizați și API-ul, și frontendul, întrucât arhiva include și regulile V55. Deploy-ul automat depinde de configurarea Vercel/Render. Nu s-au făcut push, deploy sau resetare.

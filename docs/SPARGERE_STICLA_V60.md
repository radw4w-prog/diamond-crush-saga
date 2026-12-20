# V60 — spargerea vizibilă a sticlei

Corecția V59 producea particule prea mici și prea scurte, iar efectele combinației le puteau acoperi. În V60 placa este ascunsă doar vizual pe durata impactului; este desenată din fragmente de sticlă translucide, cu fisuri, care se despart și se rotesc. Efectul se desenează peste celelalte efecte, durează 700 ms și apare numai pentru plăcile efectiv eliminate de combinație. Nu se schimbă regulile, scorul sau replay-urile. Mișcarea redusă dezactivează animația.

Verificat în browser: captură în timpul spargerii și test al conținutului canvas-ului la două momente diferite. Alte verificări: build reușit, 158 teste unitare, 2 teste browser focalizate pentru sticlă și gravitație. Browserul a folosit fallback local, API offline. Nu s-a verificat pe dispozitive fizice și se păstrează limitele V58/V59.

Actualizare cumulativă: extrageți peste proiect, rulați `npm ci`, `npm test`, `npm run build`, apoi verificați `git status` înainte de commit și push. Pentru proiecte vechi consultați `docs/FARA_ANIMALE_V51.md`; arhiva nu șterge automat fișiere. Service worker: `diamond-shell-v46`. După deploy, acceptați actualizarea aplicației sau închideți toate taburile jocului și redeschideți; dacă este nevoie, reîmprospătați și ștergeți datele de site doar după ce progresul este salvat, deoarece acestea pot include progres local.

Nu s-au făcut push, deploy sau resetare.

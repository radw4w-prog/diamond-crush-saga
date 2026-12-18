> Actualizare v23: tema de joc a fost înlocuită cu [Obsidian Atelier](OBSIDIAN_ATELIER_V23.md).

# Luminous Isles — direcție vizuală v22

Noua direcție vizuală folosește turcoaz, coral, crem și aur. Fundalurile de meniu și hartă sunt ilustrații originale generate cu AI, incluse local; imaginea trimisă ca referință nu este inclusă sau copiată în joc.

Harta folosește propriile platforme din ilustrație pentru poziționarea nivelurilor. Se navighează prin derulare, fără butoane „Înapoi/Înainte”; lupa permite găsirea unui nivel, iar butonul de poziție recentrează avatarul. Nodurile din viitor rămân blocate, cele anterioare pot fi rejucate. Imaginea se repetă pe segmente: este o hartă procedurală, nu o lume infinită desenată manual. Pentru performanță se păstrează în DOM cel mult cinci segmente la derularea normală; limita existentă este nivelul 1.000.000.

Tabla folosește șase siluete de bijuterii desenate cu Canvas și pre-randate local, cu forme, reflexii și culori distincte, fără animație perpetuă în repaus. Mișcarea, căderea și efectele speciale existente sunt păstrate și completate cu o reflexie scurtă în timpul deplasării. Nu sunt modele 3D fizice. Bara superioară conține progresul scorului și stele decorative, nivelul/mutările și toate obiectivele; numărul de stele acordat efectiv la final este calculat după mutările rămase, conform regulilor existente. Superputerile rămân sub tablă.

Setarea de reducere a mișcării este respectată; testele includ derulare, căutare, deblocare, glisare și ecrane mobile emulate. Testele nu substituie măsurarea performanței pe telefoane fizice sau validarea artistică la scară mare. Nu există migrare DB; regulile, salvările, economia și conturile nu sunt schimbate în această etapă. Progresul guest nu este transferat la autentificare, iar replay și economia pe server rămân experimentale.

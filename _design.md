# Ossidiana — Tattoo Studio, Pescara (demo)
Direzione: "liquid glass" caldo. Lastre di vetro sopra la luce della foto della hero.
Font (OFL, locali): Newsreader 200-300 per i titoli, Hanken Grotesk per i testi. Niente maiuscoletti spaziati.
Palette: taupe #1E1916 (sfondo), #2F2720 (superfici), crema #F5ECDF (testo), sabbia #DCCFBD (testo secondario), bronzo #CFA06C / #DDB184 (accento), #1B1511 (testo su crema e bronzo).
Hero: luci ambra in movimento, schegge di ossidiana (_strumenti/schegge.py), ornamento fine line (_strumenti/ornamento.py). Hero e manifesto stanno in .apertura, con un solo cielo dietro.
Firma: lastre di vetro (variabili --vetro-* in :root) e filo di bronzo che scende tra le sezioni. Logo: "O" a linea continua.
Regole:
- backdrop-filter solo sulle lastre grandi, mai sulle celle dentro. Telefono 12px, computer 22px.
- Mai opacity < 1 su un contenitore che ha dentro una lastra (spegne la sfocatura).
- Barra fissa del telefono: sfondo pieno, senza backdrop-filter.
- Sfondo: assets/hero/ambiente.webp, già sfocata nel file.
- Animazioni solo transform, opacity, clip-path. Puntatore normale.
- Dati e testi solo in config.js. Se cambi CSS o JS, alza ?v= in tutte le pagine.

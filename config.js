/* =====================================================================
   OSSIDIANA — TATTOO STUDIO · CONFIGURAZIONE DEL SITO
   ---------------------------------------------------------------------
   Per adattare il sito a uno studio vero si cambia SOLO questo file.
   Le righe con  // SEGNAPOSTO  vanno sostituite con i dati veri.
   Testi, tatuatori, stili, orari, contatti e disponibilità stanno qui.
   ===================================================================== */

window.CONFIG = {

  demo: true, // true = scritte "Progetto dimostrativo", "Foto di esempio", "Disponibilità dimostrativa". Cliente vero: false

  /* ---------- LO STUDIO ---------- */
  studio: {
    nome: "Ossidiana",
    tipo: "Tattoo Studio",
    citta: "Pescara",
    frase: "Linee che ti somigliano.",
    sottotitolo: "Dal realistico al fine line: ogni stile, disegnato solo per te.",
    telefono: "000 000 0000",            // SEGNAPOSTO · come si legge
    telefonoLink: "+390000000000",       // SEGNAPOSTO · come si compone
    whatsapp: "390000000000",            // SEGNAPOSTO · solo cifre, con 39 davanti
    email: "info@esempio.it",            // SEGNAPOSTO
    instagram: "",                        // SEGNAPOSTO · link completo al profilo. Vuoto = il pulsante non compare
    // Indirizzo: lat e lng servono alla mappa (si leggono su openstreetmap.org).
    // Nella demo la mappa punta al centro di Pescara ed è scritto che la posizione è indicativa.
    indirizzo: { via: "Via e numero civico da inserire", cap: "65100", citta: "Pescara", provincia: "PE", lat: 42.4648, lng: 14.2143, indicativo: true }, // SEGNAPOSTO
    url: "https://carestiadavide2004-cmd.github.io/demo-tatuaggi-glass/"
  },

  /* ---------- DATI LEGALI (footer e privacy) ---------- */
  legale: {
    ragioneSociale: "Nome attività S.r.l.",   // SEGNAPOSTO
    piva: "00000000000",                      // SEGNAPOSTO
    sede: "Sede legale da inserire, Pescara", // SEGNAPOSTO
    emailPrivacy: "privacy@esempio.it",       // SEGNAPOSTO
    aggiornamentoPrivacy: "22 dicembre 2026"
  },

  /* ---------- ORARI DELLO STUDIO (per "Aperto ora / Chiuso") ----------
     0 = domenica, 1 = lunedì ... 6 = sabato.  [] = chiuso.  */
  orari: {
    1: [],
    2: [["10:30", "19:30"]],
    3: [["10:30", "19:30"]],
    4: [["10:30", "19:30"]],
    5: [["10:30", "19:30"]],
    6: [["10:30", "19:30"]],
    0: []
  },
  // Chiusure straordinarie dello studio (ferie, festività): "AAAA-MM-GG"
  chiusure: ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06", "2027-04-05"],

  /* ---------- I TATUATORI ----------
     id: senza spazi · stili: id degli stili qui sotto · foto: file in assets/img (senza -640.webp)
     giorni: orari in studio di ciascuno (stesso formato degli orari dello studio)
     lavori: 3 foto mostrate nel suo pannello
     telefono / whatsapp: il numero diretto, se il tatuatore vuole essere chiamato (altrimenti quello dello studio)
     agendoSlug: vedi la parte AGENDO più sotto.  */
  tatuatori: [
    {
      id: "nora", nome: "Nora",
      specialita: "Realistico, ritratti, black & grey",
      stili: ["realistico", "black-grey"],
      bio: "Guarda i volti come altri guardano i paesaggi. Lavora con aghi sottilissimi e sfumature lente: un ritratto, per lei, si costruisce strato dopo strato, in più sedute.",
      foto: "nora", fotoPos: "50% 30%",
      lavori: ["realistico", "black-grey", "black-grey-2"],
      giorni: { 2: [["11:00", "19:00"]], 3: [["11:00", "19:00"]], 4: [["11:00", "19:00"]], 5: [["11:00", "19:00"]] },
      telefono: "000 000 0001", telefonoLink: "+390000000001", whatsapp: "390000000001", // SEGNAPOSTO
      agendoSlug: ""
    },
    {
      id: "elia", nome: "Elia",
      specialita: "Giapponese, neo-traditional, colore",
      stili: ["giapponese", "neo-traditional", "acquerello"],
      bio: "Ama i progetti grandi: maniche, schiene, pezzi che seguono il movimento del corpo. Studia le stampe giapponesi e i loro simboli, poi li ridisegna con un tratto deciso e colori pieni.",
      foto: "elia", fotoPos: "50% 30%",
      lavori: ["giapponese", "neo-traditional", "acquerello"],
      giorni: { 3: [["11:00", "19:00"]], 4: [["11:00", "19:00"]], 5: [["11:00", "19:00"]], 6: [["11:00", "19:00"]] },
      telefono: "000 000 0002", telefonoLink: "+390000000002", whatsapp: "390000000002", // SEGNAPOSTO
      agendoSlug: ""
    },
    {
      id: "irene", nome: "Irene",
      specialita: "Fine line, micro-realismo, floreale, lettering",
      stili: ["fine-line", "lettering"],
      bio: "Linee sottili come un capello, fiori disegnati dal vero, scritte calibrate lettera per lettera. È la persona giusta per il primo tatuaggio e per i pezzi piccoli che devono restare puliti.",
      foto: "irene", fotoPos: "50% 35%",
      lavori: ["fine-line", "micro", "lettering"],
      giorni: { 2: [["11:00", "19:00"]], 4: [["11:00", "19:00"]], 5: [["11:00", "19:00"]], 6: [["11:00", "19:00"]] },
      telefono: "000 000 0003", telefonoLink: "+390000000003", whatsapp: "390000000003", // SEGNAPOSTO
      agendoSlug: ""
    },
    {
      id: "bruno", nome: "Bruno",
      specialita: "Old school, blackwork, dotwork e geometrico, cover-up",
      stili: ["old-school", "blackwork", "dotwork", "cover-up"],
      bio: "Nero pieno, contorni sicuri, punti messi uno a uno. È lui a cui portare un vecchio tatuaggio da coprire: prima lo studia, poi disegna qualcosa che lo trasformi.",
      foto: "bruno", fotoPos: "50% 25%",
      lavori: ["old-school", "geometrico", "cover-up"],
      giorni: { 2: [["11:00", "19:00"]], 3: [["11:00", "19:00"]], 5: [["11:00", "19:00"]], 6: [["11:00", "19:00"]] },
      telefono: "000 000 0004", telefonoLink: "+390000000004", whatsapp: "390000000004", // SEGNAPOSTO
      agendoSlug: ""
    }
  ],

  /* ---------- GLI STILI (scena "Stili") ----------
     perChi: due righe · tatuatori: id di chi lo fa · foto: sfondo · pos: punto della foto da tenere al centro  */
  stili: [
    { id: "realistico", nome: "Realistico", tatuatori: ["nora"], foto: "realistico", pos: "50% 40%",
      perChi: ["Per chi vuole un volto, un animale o un ricordo che sembri una fotografia.", "Serve spazio e pazienza: di solito più sedute."] },
    { id: "black-grey", nome: "Black & Grey", tatuatori: ["nora"], foto: "black-grey", pos: "45% 50%",
      perChi: ["Per chi ama le sfumature morbide, solo nero e grigi.", "Elegante e senza tempo: nessun colore da scegliere."] },
    { id: "fine-line", nome: "Fine line", tatuatori: ["irene"], foto: "fine-line-2", pos: "55% 50%",
      perChi: ["Per chi cerca un segno delicato: linee sottili, pochi centimetri.", "Spesso è la scelta giusta per il primo tatuaggio."] },
    { id: "giapponese", nome: "Giapponese", tatuatori: ["elia"], foto: "giapponese", pos: "55% 50%",
      perChi: ["Per chi pensa in grande: maniche, schiene, gambe.", "Onde, carpe, peonie e draghi, ognuno con il suo significato."] },
    { id: "old-school", nome: "Old school", tatuatori: ["bruno"], foto: "old-school", pos: "60% 45%",
      perChi: ["Per chi ama i classici: rose, rondini, ancore, pugnali.", "Contorni spessi e colori pieni, leggibili anche da lontano."] },
    { id: "neo-traditional", nome: "Neo-traditional", tatuatori: ["elia"], foto: "neo-traditional", pos: "50% 50%",
      perChi: ["Per chi vuole la forza dell'old school, con più dettaglio.", "Palette ricche, ornamenti, ritratti di animali."] },
    { id: "lettering", nome: "Lettering", tatuatori: ["irene"], foto: "lettering", pos: "50% 55%",
      perChi: ["Per chi vuole portare con sé una parola, una data, un nome.", "Ogni lettera disegnata a mano, non un carattere del computer."] },
    { id: "dotwork", nome: "Dotwork e geometrico", tatuatori: ["bruno"], foto: "geometrico", pos: "50% 45%",
      perChi: ["Per chi ama simmetrie, mandala e figure precise.", "Le sfumature nascono punto dopo punto."] },
    { id: "acquerello", nome: "Acquerello", tatuatori: ["elia"], foto: "acquerello", pos: "50% 40%",
      perChi: ["Per chi vuole un colore che sfuma come sulla carta.", "Pennellate e trasparenze, spesso con un contorno leggero."] },
    { id: "blackwork", nome: "Blackwork", tatuatori: ["bruno"], foto: "blackwork", pos: "50% 50%",
      perChi: ["Per chi vuole il nero pieno: deciso, grafico.", "Grandi campiture, ornamenti, forme forti."] },
    { id: "cover-up", nome: "Cover-up", tatuatori: ["bruno"], foto: "cover-up", pos: "50% 40%",
      perChi: ["Per chi ha un vecchio tatuaggio che non sente più suo.", "Lo studiamo insieme e lo trasformiamo in un disegno nuovo."] }
  ],

  /* ---------- I LAVORI (galleria) ----------
     foto: file in assets/img · stile: id dello stile · tatuatore: id · sedute: numero · zona: testo
     w e h: proporzioni della foto · scena: true = compare anche nella sequenza scenica (6 al massimo)  */
  lavori: [
    { foto: "schiena", stile: "fine-line", tatuatore: "irene", sedute: 3, zona: "Schiena", w: 3, h: 2, alt: "Schiena con tatuaggio botanico fine line: rami, felci e puntini" },
    { foto: "giapponese", stile: "giapponese", tatuatore: "elia", sedute: 6, zona: "Manica", w: 3, h: 2, scena: true, alt: "Manica in stile giapponese con onde, fiori di ciliegio e carpa, colori verde acqua e bianco" },
    { foto: "realistico", stile: "realistico", tatuatore: "nora", sedute: 3, zona: "Braccio", w: 2, h: 3.17, scena: true, alt: "Ritratto femminile realistico con fiori sulla parte alta del braccio" },
    { foto: "fine-line", stile: "fine-line", tatuatore: "irene", sedute: 1, zona: "Avambraccio", w: 2, h: 3.53, scena: true, alt: "Rametto fine line con foglie sottili sull'avambraccio" },
    { foto: "old-school", stile: "old-school", tatuatore: "bruno", sedute: 1, zona: "Avambraccio", w: 2, h: 3, scena: true, alt: "Teschio old school sull'avambraccio, davanti a una parete di flash incorniciati" },
    { foto: "cover-up", stile: "cover-up", tatuatore: "bruno", sedute: 5, zona: "Schiena", w: 2, h: 3, scena: true, alt: "Schiena coperta da un grande disegno ornamentale nero, in studio" },
    { foto: "neo-traditional", stile: "neo-traditional", tatuatore: "elia", sedute: 3, zona: "Gamba", w: 2, h: 3, scena: true, alt: "Dettaglio a colori con fiori rossi e volute su fondo scuro" },
    { foto: "black-grey", stile: "black-grey", tatuatore: "nora", sedute: 4, zona: "Braccio", w: 3, h: 2, alt: "Tatuatore al lavoro su una manica in bianco e nero" },
    { foto: "black-grey-2", stile: "black-grey", tatuatore: "nora", sedute: 1, zona: "Braccio", w: 2, h: 3, alt: "Disegno a linea nera di una figura con la testa grande, sulla spalla" },
    { foto: "fine-line-2", stile: "fine-line", tatuatore: "irene", sedute: 2, zona: "Avambraccio", w: 3, h: 2, alt: "Peonia fine line sull'avambraccio di una ragazza seduta" },
    { foto: "micro", stile: "fine-line", tatuatore: "irene", sedute: 1, zona: "Viso", w: 2, h: 3, alt: "Piccolo fiore tatuato accanto all'occhio" },
    { foto: "fine-line-3", stile: "fine-line", tatuatore: "irene", sedute: 1, zona: "Braccio", w: 2, h: 3, alt: "Corona d'alloro sottile sul braccio" },
    { foto: "lettering", stile: "lettering", tatuatore: "irene", sedute: 1, zona: "Polsi", w: 3, h: 2, alt: "Due polsi con scritte a mano, mani che fanno il segno shaka" },
    { foto: "giapponese-2", stile: "giapponese", tatuatore: "elia", sedute: 5, zona: "Manica", w: 3, h: 2, alt: "Manica giapponese a colori con carpe, onde e foglie d'acero" },
    { foto: "giapponese-3", stile: "giapponese", tatuatore: "elia", sedute: 4, zona: "Gamba", w: 2, h: 3, alt: "Gamba tatuata a colori con nuvole, fiori e piume in stile giapponese" },
    { foto: "colore", stile: "giapponese", tatuatore: "elia", sedute: 8, zona: "Braccia e petto", w: 3, h: 2, alt: "Petto e braccia coperti da tatuaggi giapponesi a colori" },
    { foto: "acquerello", stile: "acquerello", tatuatore: "elia", sedute: 3, zona: "Manica", w: 2, h: 3, alt: "Manica a colori con labbra, scritte e macchie di colore" },
    { foto: "old-school-2", stile: "old-school", tatuatore: "bruno", sedute: 1, zona: "Braccio", w: 3, h: 2, alt: "Mani con guanti neri che tatuano un disegno a colori sul braccio" },
    { foto: "old-school-3", stile: "old-school", tatuatore: "bruno", sedute: 2, zona: "Braccio", w: 3, h: 2, alt: "Scheletro di pesce in stile tradizionale nero sul braccio" },
    { foto: "blackwork", stile: "blackwork", tatuatore: "bruno", sedute: 2, zona: "Avambraccio", w: 2, h: 3, alt: "Teschio ornamentale nero pieno sull'avambraccio, appena tatuato" },
    { foto: "geometrico", stile: "dotwork", tatuatore: "bruno", sedute: 2, zona: "Avambraccio", w: 2, h: 3.53, alt: "Composizione geometrica con figura umana e cerchi sull'avambraccio" }
  ],

  /* ---------- PRENOTAZIONE ----------
     Tipi di appuntamento: durata in minuti. inizi: orari di partenza possibili (se manca: ogni "intervallo").  */
  appuntamenti: [
    { id: "consulenza", nome: "Consulenza gratuita", durata: 30, nota: "Mezz'ora per guardare idea, zona e misura. Gratuita e senza impegno." },
    { id: "mezza", nome: "Seduta di mezza giornata", durata: 240, inizi: ["11:00", "15:00"], nota: "Circa 4 ore, per pezzi medi o una parte di un progetto grande." },
    { id: "intera", nome: "Seduta di giornata intera", durata: 420, inizi: ["11:00"], nota: "Circa 7 ore con le pause, per maniche, schiene e pezzi grandi." },
    { id: "ritocco", nome: "Ritocco", durata: 60, nota: "Per sistemare un tatuaggio fatto da noi, a guarigione avvenuta." }
  ],
  prenotazione: {
    settimane: 6,           // quante settimane si vedono nel calendario
    intervallo: 30,         // orari ogni 30 minuti
    anticipoOre: 24,        // si prenota almeno 24 ore prima
    quasiPieno: 0.4,        // sotto il 40% di orari liberi il giorno è "quasi pieno"
    /* Solo per la demo (demo: true e Agendo spento): disponibilità dimostrativa, uguale a ogni visita.
       pieni: giorni pieni di esempio, contati da oggi (0 = oggi, 1 = domani...). Il resto si riempie in modo fisso dalla data. */
    esempi: { nora: [1, 2, 9, 16, 23], elia: [2, 3, 10, 17, 31], irene: [1, 4, 8, 15, 29], bruno: [3, 5, 11, 18, 25] }
  },

  /* ---------- IL TUO PROGETTO (passo 4) ---------- */
  progetto: {
    zone: ["Braccio", "Avambraccio", "Polso", "Mano e dita", "Spalla", "Petto", "Costole e fianco", "Schiena", "Collo e nuca", "Coscia", "Polpaccio", "Caviglia e piede", "Altro (lo spiego su WhatsApp)"],
    misure: [
      { id: "S", cm: "fino a 5 cm" },
      { id: "M", cm: "da 5 a 12 cm" },
      { id: "L", cm: "da 12 a 25 cm" },
      { id: "XL", cm: "oltre 25 cm, manica o schiena" }
    ],
    maxIdea: 500
  },

  /* ---------- REGOLE PER SPOSTARE O ANNULLARE ----------
     ESEMPI DA ADATTARE: ogni studio decide le sue.  */
  regole: {
    esempio: true,
    preavvisoOre: 48,
    acconto: "50 €",
    testi: [
      "Per spostare o annullare un appuntamento avvisa almeno 48 ore prima.",
      "Le sedute si fissano con un acconto di 50 €, che si scala dal prezzo finale.",
      "Con un preavviso più breve l'acconto non si restituisce, ma si può usare per una nuova data.",
      "La consulenza è gratuita: se non puoi venire, basta un messaggio."
    ]
  },

  /* ---------- TESTI DELLE SEZIONI ---------- */
  testi: {
    manifesto: [
      "L'ossidiana è vetro nato dal fuoco.",
      "Da millenni l'uomo la usa per incidere, con un filo sottilissimo.",
      "Noi facciamo lo stesso con le linee. Prima su carta, poi su di te.",
      "Nessun disegno preso dal muro: ogni tatuaggio nasce per una persona sola."
    ],
    processo: [
      { titolo: "Idea", testo: "Una parola, una foto, un ricordo. Anche solo una sensazione: si parte da lì. Mandaci i riferimenti su WhatsApp." },
      { titolo: "Consulenza gratuita", testo: "Mezz'ora in studio con il tatuatore: zona, misura, stile, tempi e preventivo. Senza impegno." },
      { titolo: "Disegno su misura", testo: "Il tatuatore disegna il tuo pezzo, solo per te. Lo vedi prima della seduta e si sistema insieme." },
      { titolo: "Seduta e consigli dopo", testo: "Il giorno della seduta prendiamo il tempo che serve. Alla fine ricevi le indicazioni scritte per la cura." }
    ],
    studio: "Luce bassa, musica al volume giusto, postazioni separate. Si entra su appuntamento: così ogni persona ha il suo tempo e il tatuatore la sua concentrazione."
  },

  /* ---------- PRIMA E DOPO L'AGO (domande frequenti) ----------
     Solo consigli pratici e generali. Per la cura vale sempre ciò che indica il tatuatore.  */
  faq: [
    { d: "Come mi preparo alla seduta?", r: "Dormi bene la notte prima, mangia qualcosa prima di venire e porta una bottiglia d'acqua. Vesti comodo, con abiti che lascino libera la zona da tatuare. Se hai dubbi sulla tua salute, parlane prima con il tatuatore, di persona." },
    { d: "Quanto dura una seduta?", r: "Dipende da misura e dettaglio. Un pezzo piccolo può richiedere meno di un'ora; la mezza giornata è di circa 4 ore e la giornata intera di circa 7, con le pause. I progetti grandi si dividono in più sedute." },
    { d: "Com'è la consulenza?", r: "È gratuita e dura circa mezz'ora. Porti idee e foto di riferimento, guardate insieme zona e misura e il tatuatore ti dice tempi e preventivo. Il disegno lo vedi prima della seduta." },
    { d: "Perché chiedete un acconto?", r: "Per fissare la data: il tatuatore prepara un disegno solo per te. L'acconto si scala dal prezzo finale. Le regole precise sono nella sezione \"Hai già un appuntamento?\" (nella demo sono un esempio da adattare)." },
    { d: "Potete coprire un vecchio tatuaggio?", r: "Spesso sì, ma dipende da quanto è scuro e grande. Serve vederlo: manda una foto su WhatsApp o vieni in consulenza. A volte il disegno nuovo deve essere un po' più grande o più scuro del vecchio." },
    { d: "Posso portare un disegno trovato online?", r: "Come riferimento sì, è utilissimo. Ma il disegno finale lo ridisegniamo per te: niente copie, nessun disegno preso dal muro." },
    { d: "Come lo curo dopo?", r: "Alla fine della seduta il tatuatore ti spiega come prenderti cura del tatuaggio e ti lascia le indicazioni per iscritto. Seguile e, per qualsiasi dubbio, scrivigli: è la persona giusta a cui chiedere." }
  ],

  /* ---------- AGENDO (disponibilità vere dall'agenda) ----------
     attivo: false = disponibilità dimostrativa (demo) o calcolata dagli orari (cliente vero).
     attivo: true  = il calendario legge da Agendo i giorni e gli orari liberi di ogni tatuatore.
       · slug: la parte finale del link pubblico di Agendo dello studio (…/prenota/<slug>).
       · Agendo gestisce più operatori: basta UNA attività per lo studio, con un operatore per
         tatuatore. Il sito abbina i tatuatori agli operatori per nome (Nora = "Nora").
       · agendoSlug di un tatuatore: se lavora con un'attività Agendo sua, scrivi qui il suo slug
         (il sito legge la sua agenda). Vuoto = usa l'attività dello studio.
       · I tipi di appuntamento si abbinano ai servizi di Agendo per nome
         ("Consulenza gratuita", "Seduta di mezza giornata", ...).
     La richiesta parte sempre su WhatsApp: il tatuatore conferma rispondendo.
     Se Agendo non risponde entro 12 secondi, il calendario passa da solo agli orari settimanali
     e lo scrive, e la richiesta resta su WhatsApp.
     La configurazione Firebase qui sotto è pubblica per natura: non contiene password. */
  agendo: {
    attivo: false,
    slug: "",
    appCheckSiteKey: "6LcaP_otAAAAACYeT1E2h0CFvpEplZ8cIaGfg1vC",
    firebase: {
      apiKey: "AIzaSyCby7n0tVroB-t5s4NDCI-EyORJXj6LaxU",
      authDomain: "app-prenotazioni-dbe8b.firebaseapp.com",
      projectId: "app-prenotazioni-dbe8b",
      storageBucket: "app-prenotazioni-dbe8b.firebasestorage.app",
      messagingSenderId: "545925371307",
      appId: "1:545925371307:web:8dd60ff727b644ba4c2eee"
    }
  }
};

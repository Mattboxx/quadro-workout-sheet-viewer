# Quadro · Lettore fogli

Quadro è pubblicato su [GitHub Pages](https://mattboxx.github.io/scheda-palestra/fogli/). Apre file Excel, copie da link Google Fogli e fogli Google collegati tramite l'accesso facoltativo. Il sito è statico e il browser conserva l'ultima copia e le modifiche locali sul dispositivo.

## Utilizzo

1. Tocca **Apri foglio** e scegli un file .xlsx o .xlsm oppure incolla un link Google Fogli consultabile da chiunque lo abbia. Usa **Collega Google Fogli** per leggere e scrivere sul foglio autorizzato.
2. Usa **⋯** per cambiare scheda o cercarla per nome nelle cartelle con molte linguette. Per nascondere le lettere delle colonne e i numeri delle righe, disattiva **Coordinate della griglia**. Quadro ricorda la preferenza nel browser. Tocca un link interno per raggiungere la cella di destinazione e usa **Indietro** per tornare alla posizione precedente.
3. Tocca un campo per scrivere il valore o scegliere dal menu. Quadro riconosce le celle con convalida o sbloccate nel foglio. Restano protetti gli avvisi gialli privi di regole di input e le serie rese grigie dalla formattazione condizionale. In **⋯ → Impostazioni → Campi modificabili** puoi cambiare criterio.
4. Su Excel o sui file aperti da link, tocca **⋯ → Scarica copia**. La copia chiede a Excel di ricalcolare all'apertura. Su un foglio Google collegato, usa **Salva** e attendi **Salvato in Google Fogli**. I risultati visibili vengono riletti. **Aggiorna da Google** ricarica anche struttura e convalide.
5. In **⋯ → Impostazioni → Scheda iniziale** scegli la linguetta e salva con **Applica**. Nello stesso browser, Quadro ci torna al primo accesso di ogni nuova giornata e quando scolleghi Google. Durante il resto della giornata riapre l’ultima scheda usata. Da un’altra linguetta, tocca la casetta per tornarci subito.
6. Tocca il simbolo del timer accanto a una durata indicata nel foglio, ad esempio **3:00** accanto a «Pausa 3:00». Puoi mettere il timer in pausa, riprenderlo o chiuderlo. Il conto alla rovescia continua tra una scheda e l'altra.

Su iPhone, in **⋯ → Impostazioni → Timer delle pause**, puoi scegliere **Timer iPhone** e seguire la configurazione di **Timer Quadro** in Comandi Rapidi. Usa **Prova 5 secondi** e poi **Applica**. Da quel momento il tocco sulla durata passa i secondi al timer di Orologio. Quadro può inviare la durata al comando, mentre la creazione del comando avviene in iOS.

Le formule, le relative celle di espansione, i collegamenti e le celle protette sono esclusi dall'editing. I menu supportano liste testuali, intervalli espliciti e intervalli denominati semplici. I menu dinamici non risolvibili e le convalide Excel basate su formule richiedono il file originale. Il limite di importazione da file e link è 20 MB. Per i fogli collegati si applica il limite di 10 MB dell'export Drive.

## Se Google chiede di consentire i cookie

Apri l’indirizzo di Quadro direttamente in Safari o Chrome, in una scheda normale. Dopo l’accesso, **Scegli un foglio Google** mostra i fogli già autorizzati dal tuo account. Per autorizzare un nuovo foglio usa **Scegli da Drive**. Excel sul dispositivo e i link pubblici si aprono anche senza accesso Google.

Quadro riusa il token temporaneo tra riaperture nello stesso browser. Alla scadenza prova a rinnovarlo senza mostrare schermate di accesso. Se Google richiede di intervenire, la copia rimane leggibile. **Disconnetti Google** interrompe il collegamento nel browser.

## Avvio locale

Dalla radice del repository avvia `python -m http.server 8769 --bind 127.0.0.1` e apri `http://127.0.0.1:8769/fogli/`. Il primo avvio mostra **Apri foglio**. I dati dei fogli caricati restano nel browser.

Il test `test/quadro-mobile.mjs` usa Playwright WebKit. Imposta `QUADRO_XLSX` per usare un modello di collaudo, `QUADRO_PUBLIC_TEST=1` per leggere un campione Google pubblico e `QUADRO_LIVE_TEST=1` per collaudare la scrittura con API simulate. Il test locale `test/quadro-layout.mjs` verifica una cartella privata, i riferimenti Google e tutte le schede in quattro dimensioni del viewport. Usa `QUADRO_XLSX` e `QUADRO_NATIVE` per indicare i dati di collaudo. Il pacchetto incluso `fflate` 0.8.2 è distribuito con la sua licenza.

# Quadro · Lettore fogli

Quadro è pubblicato su [GitHub Pages](https://mattboxx.github.io/scheda-palestra/fogli/). Apre file Excel, copie da link Google Fogli e fogli Google collegati tramite l'accesso facoltativo. Il sito è statico e il browser conserva l'ultima copia e le modifiche locali sul dispositivo.

## Utilizzo

1. Tocca **⋯ → Apri foglio** e scegli un file .xlsx o .xlsm oppure incolla un link Google Fogli consultabile da chiunque lo abbia. Usa **Collega Google Fogli** per leggere e scrivere sul foglio autorizzato.
2. Scorri la griglia completa a schermo intero. Usa **⋯** per cambiare scheda. Tocca un link interno per raggiungere la cella di destinazione e usa **Indietro** per tornare alla posizione precedente.
3. Tocca un campo per scrivere il valore o scegliere dal menu. Per impostazione iniziale sono modificabili le celle con sfondo giallo. Dal pulsante **Celle gialle** puoi usare un colore specifico, le convalide o la modalità di sola lettura.
4. Su Excel o sui file aperti da link, tocca **⋯ → Scarica copia**. La copia chiede a Excel di ricalcolare all'apertura. Su un foglio Google collegato, usa **Salva** e attendi **Salvato in Google Fogli**. I risultati visibili vengono riletti. **Aggiorna da Google** ricarica anche struttura e convalide.

Le formule, le relative celle di espansione, i collegamenti e le celle protette sono esclusi dall'editing. I menu supportano liste testuali, intervalli espliciti e intervalli denominati semplici. I menu dinamici non risolvibili e le convalide Excel basate su formule richiedono il file originale. Il limite di importazione da file e link è 20 MB. Per i fogli collegati si applica il limite di 10 MB dell'export Drive.

## Se Google chiede di consentire i cookie

Apri l’indirizzo di Quadro direttamente in Safari o Chrome, in una scheda normale. Dopo l’accesso, **Scegli un foglio Google** mostra i fogli già autorizzati dal tuo account. Per autorizzare un nuovo foglio usa **Scegli da Drive**. Excel sul dispositivo e i link pubblici si aprono anche senza accesso Google.

## Avvio locale

Dalla radice del repository avvia `python -m http.server 8769 --bind 127.0.0.1` e apri `http://127.0.0.1:8769/fogli/`. Il sito include una scheda di esempio sintetica. Nessun foglio dell'utente fa parte del sito o del repository.

Il test `test/quadro-mobile.mjs` usa Playwright WebKit. Imposta `QUADRO_XLSX` per usare un modello di collaudo, `QUADRO_PUBLIC_TEST=1` per leggere un campione Google pubblico e `QUADRO_LIVE_TEST=1` per collaudare la scrittura con API simulate. Il pacchetto incluso `fflate` 0.8.2 è distribuito con la sua licenza.

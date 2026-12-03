# Quadro · Lettore fogli

Quadro è pubblicato su [GitHub Pages](https://mattboxx.github.io/quadro-workout-sheet-viewer/fogli/). Apre file Excel, copie da link Google Fogli e fogli Google collegati tramite l'accesso facoltativo. Il sito è statico e il browser conserva l'ultima copia e le modifiche locali sul dispositivo.

## Utilizzo

1. Tocca **Apri foglio** e scegli un file .xlsx o .xlsm oppure incolla un link Google Fogli consultabile da chiunque lo abbia. Usa **Collega Google Fogli** per leggere e scrivere sul foglio autorizzato.
2. Usa **⋯** per cambiare scheda o cercarla per nome nelle cartelle con molte linguette. L’icona **Riordina** a sinistra di **Fogli** permette di trascinare le schede dalla maniglia o spostarle con le frecce. Tocca la spunta **Fatto** per tornare all’elenco. Quadro ricorda l’ordine per ogni file sul dispositivo. Per vedere lettere e numeri della griglia, attiva **Coordinate della griglia** in **Impostazioni** e tocca **Applica**. Tocca un link interno per raggiungere la cella di destinazione e usa **Indietro** per tornare alla posizione precedente.
3. Tocca un campo per scrivere il valore o scegliere dal menu. Sul telefono, nei campi numerici si apre il tastierino. Usa l’icona della tastiera per mostrare tutti i tasti e l’icona del tastierino per tornare ai numeri. Quadro riconosce le celle con convalida o sbloccate nel foglio. Restano protetti gli avvisi gialli privi di regole di input e le serie rese grigie dalla formattazione condizionale. In **⋯ → Impostazioni → Campi modificabili** puoi cambiare criterio.
4. Su un foglio Google, Quadro evidenzia la cella che stai modificando. Il suo indirizzo compare se hai attivato **Coordinate della griglia**. Tocca un’altra cella o la **spunta** per confermare il valore in bozza. La **×** chiude e annulla la modifica in corso. Per cancellare un valore usa **Svuota**. Se lasci il campo vuoto, Quadro conserva il valore precedente. Le modifiche confermate vengono inviate insieme dopo una breve pausa. Usa **Salva modifiche** per inviare subito anche il valore valido ancora aperto. Il contatore si aggiorna quando Google conferma. Su Excel o sui file aperti da link, tocca **⋯ → Scarica copia** per esportare le modifiche.
5. In **⋯ → Impostazioni → Scheda iniziale** scegli la linguetta e salva con **Applica**. Nello stesso browser, Quadro ci torna al primo accesso di ogni nuova giornata e quando scolleghi Google. Durante il resto della giornata riapre l’ultima scheda usata. Da un’altra linguetta, tocca la casetta per tornarci subito.
6. Tocca il simbolo del timer accanto a una durata indicata nel foglio, ad esempio **3:00** accanto a «Pausa 3:00». Puoi mettere il timer in pausa, riprenderlo o chiuderlo. Il conto alla rovescia continua tra una scheda e l'altra.

Su iPhone, **Timer di Quadro** avvia il conto alla rovescia dentro la scheda. **Timer iPhone** passa da Comandi Rapidi e avvisa anche a schermo bloccato. Installa **Timer Quadro** dal link nelle impostazioni. Se usi Quadro come web app dalla schermata Home, imposta l’azione **Apri URL** del comando su `webapp://mattboxx.github.io/quadro-workout-sheet-viewer/fogli/`.

Le formule, le relative celle di espansione, i collegamenti e le celle protette sono esclusi dall'editing. I menu supportano liste testuali, intervalli espliciti e intervalli denominati semplici. I menu dinamici non risolvibili e le convalide Excel basate su formule richiedono il file originale. Il limite di importazione da file e link è 20 MB. Per i fogli collegati si applica il limite di 10 MB dell'export Drive.

## Se Google chiede di consentire i cookie

Apri l’indirizzo di Quadro direttamente in Safari o Chrome, in una scheda normale. Dopo l’accesso, **Scegli un foglio Google** mostra i fogli già autorizzati dal tuo account. Per autorizzare un nuovo foglio usa **Scegli da Drive**. Excel sul dispositivo e i link pubblici si aprono anche senza accesso Google.

Quadro riusa il permesso temporaneo nello stesso browser e prova a rinnovarlo all’apertura quando è in scadenza. Puoi continuare a compilare la bozza dopo una disconnessione. Il browser conserva le modifiche del file e Quadro ritenta l’invio quando riapri la scheda o tocchi **Ricollega Google**. Se una cella è cambiata in Google Fogli, apri il contatore **Da rivedere** per confermare il tuo valore o rimuoverlo dalla bozza. L’invio del blocco riprende dopo la correzione.

## Avvio locale

Dalla radice del repository avvia `python -m http.server 8769 --bind 127.0.0.1` e apri `http://127.0.0.1:8769/fogli/`. Il primo avvio mostra **Apri foglio**. I dati dei fogli caricati restano nel browser.

Il test `test/quadro-mobile.mjs` usa Playwright WebKit. Imposta `QUADRO_XLSX` per usare un modello di collaudo, `QUADRO_PUBLIC_TEST=1` per leggere un campione Google pubblico e `QUADRO_LIVE_TEST=1` per collaudare la scrittura con API simulate. Il test locale `test/quadro-layout.mjs` verifica una cartella privata, i riferimenti Google e tutte le schede in quattro dimensioni del viewport. Usa `QUADRO_XLSX` e `QUADRO_NATIVE` per indicare i dati di collaudo. Il pacchetto incluso `fflate` 0.8.2 è distribuito con la sua licenza.

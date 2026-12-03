# Quadro · Lettore fogli

Quadro è pubblicato su [GitHub Pages](https://mattboxx.github.io/scheda-palestra/fogli/). Apre file Excel, copie da link Google Fogli e fogli Google collegati tramite l'accesso facoltativo. Il sito è statico e il browser conserva l'ultima copia e le modifiche locali sul dispositivo.

## Utilizzo

1. Tocca **Apri foglio** e scegli un file .xlsx o .xlsm oppure incolla un link Google Fogli consultabile da chiunque lo abbia. Usa **Collega Google Fogli** per leggere e scrivere sul foglio autorizzato.
2. Usa **⋯** per cambiare scheda o cercarla per nome nelle cartelle con molte linguette. L’icona **Riordina** a sinistra di **Fogli** permette di trascinare le schede dalla maniglia o spostarle con le frecce. Tocca la spunta **Fatto** per tornare all’elenco. Quadro ricorda l’ordine per ogni file sul dispositivo. Per vedere lettere e numeri della griglia, attiva **Coordinate della griglia** in **Impostazioni** e tocca **Applica**. Tocca un link interno per raggiungere la cella di destinazione e usa **Indietro** per tornare alla posizione precedente.
3. Tocca un campo per scrivere il valore o scegliere dal menu. Sul telefono, nei campi numerici si apre il tastierino. Tocca **Tastiera completa** per usare anche gli altri tasti. Quadro riconosce le celle con convalida o sbloccate nel foglio. Restano protetti gli avvisi gialli privi di regole di input e le serie rese grigie dalla formattazione condizionale. In **⋯ → Impostazioni → Campi modificabili** puoi cambiare criterio.
4. Su Excel o sui file aperti da link, tocca **⋯ → Scarica copia**. La copia chiede a Excel di ricalcolare all'apertura. Su un foglio Google collegato, usa **Salva** e attendi **Salvato in Google Fogli**. I risultati visibili vengono riletti. **Aggiorna da Google** ricarica anche struttura e convalide.
5. In **⋯ → Impostazioni → Scheda iniziale** scegli la linguetta e salva con **Applica**. Nello stesso browser, Quadro ci torna al primo accesso di ogni nuova giornata e quando scolleghi Google. Durante il resto della giornata riapre l’ultima scheda usata. Da un’altra linguetta, tocca la casetta per tornarci subito.
6. Tocca il simbolo del timer accanto a una durata indicata nel foglio, ad esempio **3:00** accanto a «Pausa 3:00». Puoi mettere il timer in pausa, riprenderlo o chiuderlo. Il conto alla rovescia continua tra una scheda e l'altra.

Su iPhone, **Timer di Quadro** avvia il conto alla rovescia dentro la scheda. Per l’avviso a schermo bloccato, **Timer di Quadro + pulsante Orologio** permette di inviare i secondi rimanenti a Orologio dall’icona nel timer. **Orologio al tocco** lo avvia subito dalla durata. Installa prima **Timer Quadro** dal link iCloud se ti serve. L’avvio di Orologio passa da Comandi Rapidi. Quadro chiede il ritorno al browser in Safari e Chrome e tenta il ritorno alla web app installata tramite `webapp://`. Se resti in Comandi Rapidi, aggiungi l’azione **Apri URL** dopo **Avvia timer** nel comando e incolla l’indirizzo mostrato nelle impostazioni. Il rientro nella web app dipende dalla versione di iOS.

Le formule, le relative celle di espansione, i collegamenti e le celle protette sono esclusi dall'editing. I menu supportano liste testuali, intervalli espliciti e intervalli denominati semplici. I menu dinamici non risolvibili e le convalide Excel basate su formule richiedono il file originale. Il limite di importazione da file e link è 20 MB. Per i fogli collegati si applica il limite di 10 MB dell'export Drive.

## Se Google chiede di consentire i cookie

Apri l’indirizzo di Quadro direttamente in Safari o Chrome, in una scheda normale. Dopo l’accesso, **Scegli un foglio Google** mostra i fogli già autorizzati dal tuo account. Per autorizzare un nuovo foglio usa **Scegli da Drive**. Excel sul dispositivo e i link pubblici si aprono anche senza accesso Google.

Quadro riusa il permesso temporaneo nello stesso browser e prova a rinnovarlo all’apertura quando è in scadenza. La barra **Google scollegato** offre **Ricollega Google**. Se stavi compilando una cella, il ricollegamento conserva il valore come bozza. Conferma la bozza con **Salva** o tocca di nuovo la voce della tendina. **Disconnetti Google** interrompe il collegamento nel browser.

## Avvio locale

Dalla radice del repository avvia `python -m http.server 8769 --bind 127.0.0.1` e apri `http://127.0.0.1:8769/fogli/`. Il primo avvio mostra **Apri foglio**. I dati dei fogli caricati restano nel browser.

Il test `test/quadro-mobile.mjs` usa Playwright WebKit. Imposta `QUADRO_XLSX` per usare un modello di collaudo, `QUADRO_PUBLIC_TEST=1` per leggere un campione Google pubblico e `QUADRO_LIVE_TEST=1` per collaudare la scrittura con API simulate. Il test locale `test/quadro-layout.mjs` verifica una cartella privata, i riferimenti Google e tutte le schede in quattro dimensioni del viewport. Usa `QUADRO_XLSX` e `QUADRO_NATIVE` per indicare i dati di collaudo. Il pacchetto incluso `fflate` 0.8.2 è distribuito con la sua licenza.

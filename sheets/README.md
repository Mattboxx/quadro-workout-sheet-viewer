<p align="center"><img src="../icon-180.png" width="88" alt="Quadro"></p>

<p align="center"><strong>Italiano</strong> · <a href="README.en.md">English</a> · <a href="../README.md">Progetto</a></p>

# Quadro · Lettore fogli

## 🧭 Crea la tua scheda con l'IA

Non serve usare una scheda particolare: puoi creare un programma da zero, adattare il modello evoluto oppure mantenere il tuo foglio attuale.

**[Copia il prompt universale](../README.md#prompt-universale)**. Per progettare la struttura esatta di una scheda, fai leggere all'agente la [specifica di authoring per Quadro](../QUADRO-AUTHORING.md). Se desideri progressione e autoregolazione già integrate, valuta il [modello evoluto](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy). Il modello è facoltativo e funziona in una normale copia Google Fogli.

Per far creare o adattare direttamente il foglio all'IA, collega Google Drive e Google Fogli all'assistente, se dispone delle relative integrazioni, e verifica che supporti la modifica. Questo accesso è separato dal collegamento a Quadro.

Quando hai il tuo foglio, apri Quadro → **Apri foglio → Collega Google Fogli** e selezionalo. Nessuna configurazione di script è necessaria.

## 📱 Il lettore

Quadro è pubblicato su [GitHub Pages](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/). Apre file Excel, copie da link Google Fogli e fogli Google collegati tramite l'accesso facoltativo. Il sito è statico e il browser conserva l'ultima copia e le modifiche locali sul dispositivo.

Quadro segue la lingua del dispositivo se è italiano o inglese. Per scegliere una lingua manualmente, apri **Impostazioni → Lingua** e tocca **Applica**. I dati e i nomi delle schede restano nella lingua del foglio originale.

## Vista adattiva
Per le condizioni tecniche esatte, gli esempi di struttura delle celle e il collaudo, consulta [QUADRO-AUTHORING.md](../QUADRO-AUTHORING.md).

La visualizzazione **Adattiva** (predefinita) su schermi piccoli valorizza i campi modificabili e riconosce le pagine brevi di navigazione: righe a larghezza intera, almeno due collegamenti e nessun campo da compilare. Distribuisce le righe nello spazio disponibile senza nascondere informazioni; due righe di testo in un link diventano titolo e sottotitolo. Funziona con qualsiasi cartella, senza nomi obbligatori, durate o schemi di programmazione prestabiliti. La **Griglia classica**, disponibile in Impostazioni → Visualizzazione, e le coordinate mantengono la vista tradizionale. Nessuna formula o convalida viene modificata. La vista adattiva distingue anche i blocchi di una scheda con titolo a riga intera, descrizione e campi compilabili: conserva i colori, i valori, i timer e le coordinate originali, aggiungendo card, spaziature, gerarchia tipografica e input più leggibili. Quando una riga contiene coppie complete etichetta/input, le etichette vengono visualizzate sopra i controlli; ogni input mantiene il proprio indirizzo. I riepiloghi esplicitamente separati da punti medi o a capo diventano riquadri di prescrizione, e il conteggio dei campi compilati non modifica né sostituisce le regole di completamento del foglio. I controlli adattivi condividono dimensioni, raggi, ombre e stati di pressione/focus. Nei menu a card, gli stati espliciti del testo sorgente (ad esempio Completata o Prossima seduta) ricevono una gerarchia visiva; non vengono dedotti progressi né cambiati i collegamenti. I collegamenti della vista adattiva sono riconoscibili tramite una sottolineatura sottile, la superficie del controllo e il feedback alla pressione, senza frecce o didascalie aggiuntive; i testi del foglio restano invariati. Le pagine non riconosciute conservano la griglia.

## 📲 Aggiungi Quadro alla Home

Apri [Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) nel browser che userai in palestra. Su iPhone, in Safari, scegli **Condividi → Aggiungi alla schermata Home**, attivando Apri come app web se presente. Su Android, in Chrome, usa **⋮ → Installa app** oppure **Aggiungi alla schermata Home**, se disponibile. Apri l'icona appena creata e collega il foglio in quell'installazione. Se preferisci puoi continuare nel browser.

## Utilizzo

1. Da **Apri foglio**, scegli **Collega Google Fogli** per salvare direttamente nella scheda. Puoi anche incollare un link Google pubblico per aprirne una copia. Per importare un .xlsx o .xlsm, espandi **File Excel**.
2. Usa **⋯** per cambiare scheda o cercarla per nome nelle cartelle con molte linguette. L’icona **Riordina** a sinistra di **Fogli** permette di trascinare le schede dalla maniglia o spostarle con le frecce. Tocca la spunta **Fatto** per tornare all’elenco. Quadro ricorda l’ordine per ogni file sul dispositivo. Per vedere lettere e numeri della griglia, attiva **Coordinate della griglia** in **Impostazioni** e tocca **Applica**. Tocca un link interno per raggiungere la cella di destinazione e usa **Indietro** per tornare alla posizione precedente.
3. Tocca una cella con un menu per vedere subito le opzioni e tocca la voce che vuoi usare. Scorri l’elenco se è lungo. Se vuoi lasciare la cella com’è, chiudi con **×**. Per cancellare un valore selezionato, tocca **Svuota** quando il foglio consente di lasciare la cella vuota. Nei campi numerici si apre il tastierino. Le icone permettono di passare alla tastiera completa e tornare ai numeri. In **⋯ → Impostazioni → Campi modificabili** puoi cambiare il criterio di riconoscimento degli input.
4. Su un foglio Google, Quadro evidenzia la cella che stai modificando. Il suo indirizzo compare se hai attivato **Coordinate della griglia**. Tocca un’altra cella o la **spunta** per confermare il valore in bozza. La **×** chiude e annulla la modifica in corso. Per cancellare un valore usa **Svuota**. Se lasci il campo vuoto, Quadro conserva il valore precedente. Le modifiche confermate vengono inviate insieme dopo una breve pausa. Usa **Salva modifiche** per inviare subito anche il valore valido ancora aperto. Il contatore si aggiorna quando Google conferma. Su Excel o sui file aperti da link, tocca **⋯ → Apri foglio → File Excel → Scarica copia** per esportare le modifiche.
5. In **⋯ → Impostazioni → Scheda iniziale** scegli la linguetta e salva con **Applica**. Nello stesso browser, Quadro ci torna al primo accesso di ogni nuova giornata e quando scolleghi Google. Durante il resto della giornata riapre l’ultima scheda usata. Da un’altra linguetta, tocca la casetta per tornarci subito.
6. Tocca il simbolo del timer accanto a una durata indicata nel foglio, ad esempio **3:00** accanto a «Pausa 3:00». Puoi mettere il timer in pausa, riprenderlo o chiuderlo. Il conto alla rovescia continua tra una scheda e l'altra.

Per usare il timer di sistema, scegli **Timer iPhone** nelle impostazioni di Quadro. Apri **Aggiungi Timer Quadro** e tocca **Aggiungi comando rapido** in Comandi Rapidi. Torna nelle impostazioni di Quadro, tocca **Prova 5 secondi** e poi **Applica** per salvare la preferenza.

Se dopo il passaggio a `/sheets/` il comando apre un’altra web app, aggiungi Quadro alla schermata Home partendo dal nuovo indirizzo e riprova. Prima di rimuovere un’installazione precedente, verifica che le eventuali bozze siano state inviate.

Le formule, le relative celle di espansione, i collegamenti e le celle protette sono esclusi dall'editing. I menu supportano liste testuali, intervalli espliciti e intervalli denominati semplici. I menu dinamici non risolvibili e le convalide Excel basate su formule richiedono il file originale. Il limite di importazione da file e link è 20 MB. Per i fogli collegati si applica il limite di 10 MB dell'export Drive.

## Allenarsi offline

Apri il foglio una prima volta online, nello stesso browser o nella stessa web app che userai in palestra. Quando nel menu **⋯** leggi **Disponibile offline**, Quadro ha salvato una copia locale. Puoi riaprirla senza rete, navigare tra le schede e compilare i campi.

Con Excel puoi anche scaricare la copia aggiornata senza rete. Con Google Fogli il contatore **sul dispositivo** indica che le modifiche sono ancora da inviare. Quadro riprova quando il collegamento torna disponibile e la pagina è aperta. Se la sessione Google è scaduta, tocca **Ricollega Google**. I calcoli di Google si aggiornano alla sincronizzazione.

## Se Google chiede di consentire i cookie

Apri l’indirizzo di Quadro direttamente in Safari o Chrome, in una scheda normale. Dopo l’accesso, **Scegli un foglio Google** mostra i fogli già autorizzati dal tuo account. Per autorizzare un nuovo foglio usa **Scegli da Drive**. Excel sul dispositivo e i link pubblici si aprono anche senza accesso Google.

Quadro riusa il permesso temporaneo nello stesso browser. Se scade, puoi continuare a compilare la copia e usare **Ricollega Google** quando hai rete. Se una cella è cambiata in Google Fogli, apri il contatore **Da rivedere** per confermare il tuo valore o rimuoverlo dalla bozza. L’invio del blocco riprende dopo la correzione.

## Avvio locale

Dalla radice del repository avvia `python -m http.server 8769 --bind 127.0.0.1` e apri `http://127.0.0.1:8769/sheets/`. Il primo avvio mostra **Apri foglio**. I dati dei fogli caricati restano nel browser.

Il test `test/quadro-mobile.mjs` usa Playwright WebKit. Imposta `QUADRO_XLSX` per usare un modello di collaudo, `QUADRO_PUBLIC_TEST=1` per leggere un campione Google pubblico e `QUADRO_LIVE_TEST=1` per collaudare la scrittura con API simulate. Il test locale `test/quadro-layout.mjs` verifica una cartella di prova locale, i riferimenti Google e tutte le schede in quattro dimensioni del viewport. Usa `QUADRO_XLSX` e `QUADRO_NATIVE` per indicare i dati di collaudo. Il pacchetto incluso `fflate` 0.8.2 è distribuito con la sua licenza.

[English version](README.en.md) · [README del progetto](../README.md)
